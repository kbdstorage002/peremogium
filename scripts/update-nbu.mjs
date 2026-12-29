#!/usr/bin/env node
// Оновлює data/nbu.json і data/nbu.js для сторінки «Наш тил»: відкриті дані Національного банку України.
//
//   • Курс гривні до долара й євро — офіційний курс НБУ, щодня (bank.gov.ua/NBU_Exchange)
//   • Інфляція (ІСЦ, % до того самого місяця торік) — щомісяця (NBUStatService, statdirectory/inflation)
//   • Міжнародні резерви — на 1-ше число місяця, млн дол. (NBUStatService, statdirectory/res)
//
// Особливість ІСЦ: запис з датою dt=РРРРММ01 — це значення за ПОПЕРЕДНІЙ місяць
// (dt=20260101 → грудень 2025). Перевірено на відомих значеннях Держстату (травень 2025 — 15,9%).
// Діапазону дат ця ручка не приймає, тож тягнемо по місяцю; уже відомі місяці беремо з data/nbu.json,
// а останні три перезапитуємо (НБУ інколи уточнює).
//
// Запуск: npm run update:nbu

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'nbu.json');
const UA = 'Mozilla/5.0 (compatible; peremogium-updater/1.0)';
const FROM_YEAR = 2022;
const log = (...a) => console.log('·', ...a);
const pad = n => String(n).padStart(2, '0');

async function getJSON(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw new Error(`${url}: ${e.message}`);
      await new Promise(res => setTimeout(res, 1500 * i));
    }
  }
}

// dd.mm.yyyy → yyyy-mm-dd
const isoOf = s => { const [d, m, y] = s.split('.'); return `${y}-${m}-${d}`; };

async function rates(cc, today) {
  const end = today.replace(/-/g, '');
  const rows = await getJSON(`https://bank.gov.ua/NBU_Exchange/exchange_site?start=${FROM_YEAR}0101&end=${end}&valcode=${cc}&sort=exchangedate&order=asc&json`);
  const daily = rows.map(r => ({ d: isoOf(r.exchangedate), v: r.rate_per_unit ?? r.rate })).filter(r => r.v > 0);
  const byM = {};
  for (const r of daily) (byM[r.d.slice(0, 7)] ??= []).push(r.v);
  const monthly = Object.fromEntries(Object.entries(byM).map(([m, a]) => [m, +(a.reduce((s, x) => s + x, 0) / a.length).toFixed(4)]));
  const last = daily.at(-1);
  // Той самий день торік (або найближчий раніше)
  const lyD = `${+last.d.slice(0, 4) - 1}${last.d.slice(4)}`;
  const ly = [...daily].reverse().find(r => r.d <= lyD);
  return { last, yearAgo: ly, monthly, daily30: daily.slice(-30) };
}

async function cpi(prev, today) {
  const out = { ...(prev || {}) };
  const [ty, tm] = today.split('-').map(Number);
  const months = [];
  for (let y = FROM_YEAR; y <= ty; y++) for (let m = 1; m <= 12; m++) {
    if (y === ty && m > tm) break;
    months.push(`${y}-${pad(m)}`);
  }
  // dt-місяць → значення за попередній місяць
  const refresh = new Set(months.slice(-4));
  for (const dt of months) {
    const [y, m] = dt.split('-').map(Number);
    const forM = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`;
    if (out[forM] != null && !refresh.has(dt)) continue;
    let rows;
    try { rows = await getJSON(`https://bank.gov.ua/NBUStatService/v1/statdirectory/inflation?period=m&date=${y}${pad(m)}&json`); }
    catch (e) { log('ІСЦ', dt, e.message); continue; }
    const r = rows.find(x => x.ku == null && x.mcrd081 === 'Total' && x.tzep === 'PCCM_' && /^Індекс споживчих цін/.test(x.txt));
    if (r) out[forM] = r.value;
  }
  return Object.fromEntries(Object.entries(out).filter(([k]) => k >= `${FROM_YEAR - 1}-12`).sort());
}

async function reserves() {
  const rows = await getJSON('https://bank.gov.ua/NBUStatService/v1/statdirectory/res?json');
  const out = {};
  for (const r of rows) {
    if (r.id_api !== 'RES_OffReserveAssets' || r.freq !== 'M') continue;
    const d = `${r.dt.slice(0, 4)}-${r.dt.slice(4, 6)}-01`;
    if (d >= `${FROM_YEAR - 1}-12-01`) out[d] = r.value;          // млн дол. на 1-ше число
  }
  return Object.fromEntries(Object.entries(out).sort());
}

async function main() {
  const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
  let prev = null;
  try { prev = JSON.parse(await fs.readFile(OUT, 'utf8')); } catch {}
  const usd = await rates('usd', today); log('USD', usd.last.d, usd.last.v);
  const eur = await rates('eur', today); log('EUR', eur.last.d, eur.last.v);
  const inflation = await cpi(prev?.cpi, today); log('ІСЦ до', Object.keys(inflation).at(-1), Object.values(inflation).at(-1));
  const res = await reserves(); log('Резерви на', Object.keys(res).at(-1), Object.values(res).at(-1));
  const data = {
    generatedAt: new Date().toISOString(),
    source: 'Національний банк України (bank.gov.ua), відкриті дані',
    usd, eur: { last: eur.last, yearAgo: eur.yearAgo },
    cpi: inflation,                 // РРРР-ММ → % до того самого місяця торік
    reserves: res,                  // РРРР-ММ-01 → млн дол.
  };
  await fs.writeFile(OUT, JSON.stringify(data, null, 2));
  await fs.writeFile(path.join(ROOT, 'data', 'nbu.js'), `// Згенеровано scripts/update-nbu.mjs — не редагувати вручну\nwindow.NBU_DATA = ${JSON.stringify(data)};\n`);
  log('Записано data/nbu.json і data/nbu.js');
}

main().catch(e => { console.error(e); process.exit(1); });
