// Тести головних цифр (assets/headlines.js) і самих файлів даних.
// Запуск: npm test. Нічого не качає з мережі — бере те, що лежить у data/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { loadData, headlines } from '../scripts/lib/headlines-node.mjs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const texts = h => [h.big, h.unit, h.text, h.say].filter(Boolean);

/* Типові «тихі» помилки, які на сторінці виглядають як нормальний текст */
function assertClean(H) {
  for (const h of H.list) for (const t of texts(h)) {
    assert.doesNotMatch(t, /NaN|undefined|Infinity|null/, `${h.id}: «${t}»`);
    assert.doesNotMatch(t, /на\s*[−-]\s*\d+\s*%/, `${h.id}: відʼємний відсоток у тексті «${t}»`);
    assert.doesNotMatch(t, /на 0% (більш|менш)/, `${h.id}: «на 0%» у тексті «${t}»`);
    assert.doesNotMatch(t, /\d\s*×/, `${h.id}: голе × замість «у N раза» у «${t}»`);
  }
}

test('на сьогоднішніх даних є всі розділи й немає зламаних текстів', () => {
  const H = headlines();
  const ids = H.list.map(h => h.id);
  for (const id of ['price', 'losses', 'npz', 'recruit', 'fnb', 'deficit', 'hacc', 'aid', 'reserves', 'ports']) assert.ok(ids.includes(id), `немає цифри «${id}»`);
  assert.equal(new Set(ids).size, ids.length, 'id повторюються');
  for (const h of H.list) {
    assert.ok(['good', 'honest'].includes(h.tone), `${h.id}: tone`);
    assert.ok(h.href && h.src && h.big && h.text, `${h.id}: не всі поля`);
  }
  assertClean(H);
});

test('речення-висновок береться з хороших фактів і щодня однакове для всіх сторінок', () => {
  const H = headlines();
  assert.ok(H.verdict, 'немає висновку');
  const from = H.byId[H.verdictFrom];
  assert.equal(from.tone, 'good');
  assert.equal(from.say, H.verdict);
  assert.equal(headlines().verdict, H.verdict, 'другий запуск дав інший висновок');
});

test('без будь-якого файлу даних головна все одно рахується (розділ просто зникає)', () => {
  for (const [key, ids] of [['NPZ_DATA', ['npz']], ['RECRUIT_DATA', ['recruit']], ['TYL_DATA', ['hacc', 'aid', 'ports']], ['NBU_DATA', ['reserves']], ['WALLET_DATA', ['fnb', 'deficit']]]) {
    const H = headlines(w => { delete w[key]; });
    for (const id of ids) assert.ok(!H.byId[id], `${key} відсутній, а «${id}» є`);
    assertClean(H);
  }
});

test('коли новина погана, текст чесний: тон «honest» і правильне слово', () => {
  // дефіцит рф цього року менший, ніж торік
  let H = headlines(w => { const y = w.WALLET_DATA.deficit.ytd; y[w.WALLET_DATA.cur] = y[w.WALLET_DATA.prev] * 0.8; });
  assert.equal(H.byId.deficit.tone, 'honest');
  assert.match(H.byId.deficit.text, /на 20% менша/);
  assert.equal(H.byId.deficit.say, null);
  // нафтогаз рф зріс
  H = headlines(w => { w.PEREMOGIUM_DATA.oilGas.changePct = 7; });
  if (H.byId.oil) { assert.equal(H.byId.oil.tone, 'honest'); assert.match(H.byId.oil.big, /^\+7%$/); }
  // порти й ВАКС гірше, ніж торік
  H = headlines(w => { w.TYL_DATA.ports.h1.changePct = -12; const h1 = w.TYL_DATA.hacc.h1, c = Math.max(...Object.keys(h1).map(Number).filter(Number.isFinite)); h1[c] = Math.round(h1[c - 1] * 0.9); });
  assertClean(H);
});

test('ціна км² і темп: «у N раза», а не голе ×', () => {
  const H = headlines();
  if (H.byId.price?.ratio > 1) assert.match(H.byId.price.text, /у \d+(,\d)? раза|у \d+ раз/);
});

/* ================= Файли даних ================= */

test('ручні файли: asOf — справжня дата не з майбутнього, refresh задано', () => {
  const w = loadData();
  const manual = JSON.parse(read('data/manual.json'));
  for (const [name, d] of [['wallet', w.WALLET_DATA], ['tyl', w.TYL_DATA], ['recruit', w.RECRUIT_DATA], ['manual.json', manual]]) {
    assert.match(d.asOf, /^\d{4}-\d{2}-\d{2}$/, `${name}.asOf`);
    assert.ok(Date.parse(d.asOf) <= Date.now() + 864e5, `${name}.asOf у майбутньому`);
    assert.ok(d.refresh?.every && d.refresh?.maxDays > 0, `${name}.refresh`);
  }
});

test('«Гаманець рф»: ряд ФНБ іде за датами, джерела — https', () => {
  const W = loadData().WALLET_DATA;
  const ds = W.fnb.liquid.map(r => r.d);
  assert.equal(JSON.stringify([...ds].sort()), JSON.stringify(ds), 'дати ФНБ не за порядком');
  assert.ok(W.fnb.liquid.every(r => r.v > 0 && r.v < 20), 'дивне значення ФНБ');
  for (const s of W.sources) assert.match(s.url, /^https:\/\//, s.title);
  assert.ok(W.deficit.ytd[W.cur] > 0 && W.deficit.ytd[W.prev] > 0);
});

test('нафтогаз: кількість місяців збігається з періодом', () => {
  const og = JSON.parse(read('data/manual.json')).oilGas;
  const MON = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
  const end = og.period.split('–').at(-1);
  assert.equal(MON.indexOf(end) + 1, og.months, `period «${og.period}» і months ${og.months} не збігаються`);
  for (const s of og.sources) assert.match(s.url, /^https:\/\//);
});

test('автодані: накопичені втрати сходяться з добовими', () => {
  const D = loadData().PEREMOGIUM_DATA;
  const sumDaily = D.personnel.daily.values.reduce((a, b) => a + b, 0);
  // добовий ряд починається з 25.02.2022, а загальний лічильник Генштабу — з 24.02: різниця — лише перший день
  assert.ok(Math.abs(D.personnel.totalSinceInvasion - sumDaily) < 3000, `сума добових ${sumDaily} ≠ ${D.personnel.totalSinceInvasion}`);
  assert.ok(D.personnel.daily.values.every(v => v >= 0), 'відʼємні добові втрати');
});

test('початок нового року: ручні ряди ще за минулий рік, а тексти цілі й нічого не падає', () => {
  const H = headlines(w => {
    const D = w.PEREMOGIUM_DATA, P = D.personnel, T = D.territory, y = Math.max(...D.years), n = y + 1;
    while (new Date(Date.parse(P.daily.start) + (P.daily.values.length - 1) * 864e5).getUTCFullYear() < n || P.daily.values.length % 5) P.daily.values.push(1500);
    D.years.push(n);
    P.monthly[y][11] ??= 50000; P.monthly[n] = []; P.partial = { [n]: { month: 1, value: 7500, asOf: `${n}-01-06` } }; P.asOf = `${n}-01-06`;
    for (const k of ['monthly', 'gained', 'liberated']) { T[k][y][11] ??= 50; T[k][n] = []; }
    for (const k of ['partial', 'partialGained', 'partialLiberated']) T[k] = { [n]: { month: 1, value: 10, asOf: `${n}-01-05` } };
    w.PEREMOGIUM_YEARS = undefined;
  });
  for (const id of ['npz', 'recruit', 'deficit', 'hacc', 'ports']) assert.ok(H.byId[id], `немає цифри «${id}»`);
  assertClean(H);
});
