#!/usr/bin/env node
// Чекає, поки з'явиться сьогоднішнє (за Києвом) зведення Генштабу — в архіві russianwarship.rip
// або в Telegram-каналі Генштабу. Для ранкового запуску о 7:00: зазвичай зведення вже є
// (Генштаб публікує о ~6:30), але якщо запізнюється — краще почекати кілька хвилин,
// ніж залити вчорашні цифри й наступну спробу чекати годину.
// Завжди завершується з кодом 0: не дочекалися — оновлення піде з тим, що є.
//
// Запуск: node scripts/wait-genstaff.mjs [хвилин, типово 45]
import { fetchChannel, kyivToday } from './lib/genstaff-telegram.mjs';

const UA = 'Mozilla/5.0 (compatible; peremogium-updater/1.0)';
const MAX_MIN = Number(process.argv[2] || 45);
const STEP_MIN = 2;

async function inArchive(today) {
  const r = await fetch('https://russianwarship.rip/api/v2/statistics/latest', { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()).data?.date === today;
}

const started = Date.now();
for (;;) {
  const today = kyivToday();
  const [a, t] = await Promise.allSettled([inArchive(today), fetchChannel(UA).then(l => l.some(s => s.date === today))]);
  if (a.value || t.value) {
    console.log(`Зведення за ${today} є: ${a.value ? 'в архіві' : 'в Telegram (архів ще не підхопив)'}`);
    break;
  }
  const waited = (Date.now() - started) / 60e3;
  if (waited + STEP_MIN > MAX_MIN) {
    console.log(`::warning::Зведення за ${today} не з'явилося за ${Math.round(waited)} хв — оновлюю з тим, що є`);
    break;
  }
  const why = [a, t].map(x => x.status === 'rejected' ? x.reason.message : 'ще немає').join(' / ');
  console.log(`Зведення за ${today} ще немає (архів / Telegram: ${why}) — чекаю ${STEP_MIN} хв`);
  await new Promise(r => setTimeout(r, STEP_MIN * 60e3));
}
