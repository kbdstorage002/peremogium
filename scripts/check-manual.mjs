#!/usr/bin/env node
// Чи не застаріли дані, які оновлюються вручну.
// Кожен ручний файл має asOf (дата останнього оновлення) і refresh.maxDays (скільки днів це нормально).
// Ті самі поля показують мітку свіжості на сторінці (assets/nich.js), тож строки задаються в одному місці.
//
//   node scripts/check-manual.mjs            — надрукувати стан
//   node scripts/check-manual.mjs --markdown — те саме Markdown-ом (для тексту issue в Actions)
// Код виходу: 0 — усе свіже, 2 — щось прострочене.
import fs from 'node:fs';
import vm from 'node:vm';

const FILES = [
  { file: 'data/manual.json', name: 'Нафтогазові доходи рф (головна, «Гаманець рф»)', how: 'Мінфін рф, 3–5 числа: oilGas у data/manual.json' },
  { file: 'data/wallet.js', name: '«Гаманець рф»: ФНБ, дефіцит, ставка, інфляція', how: 'Мінфін рф і ЦБ рф, 5–12 числа' },
  { file: 'data/tyl.js', name: '«Наш тил»: ВАКС, НАБУ, ВВП, порти, Kiel', how: 'див. коментар на початку data/tyl.js' },
  { file: 'data/recruit.js', name: '«срекрутинг»: оцінки Клюге й «Важных историй»', how: 'janiskluge.substack.com, istories.media' },
];

function load(file) {
  const src = fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  if (file.endsWith('.json')) return JSON.parse(src);
  const window = {};
  vm.runInNewContext(src, { window });
  return Object.values(window)[0];
}

const today = new Date();
const rows = FILES.map(f => {
  const d = load(f.file);
  const days = Math.floor((today - new Date(d.asOf + 'T12:00:00Z')) / 864e5);
  const max = d.refresh?.maxDays;
  return { ...f, asOf: d.asOf, days, max, stale: max != null && days > max };
});

const md = process.argv.includes('--markdown');
if (md) {
  console.log('Ці дані оновлюються вручну, і строк уже минув. Після оновлення змініть `asOf` у файлі — issue закриється сам при наступному запуску.\n');
  console.log('| Дані | Файл | Оновлено | Днів | Норма | Звідки |\n|---|---|---|---|---|---|');
  for (const r of rows) console.log(`| ${r.stale ? '⚠️ ' : ''}${r.name} | \`${r.file}\` | ${r.asOf} | ${r.days} | ≤ ${r.max} | ${r.how} |`);
} else {
  for (const r of rows) console.log(`${r.stale ? '!' : '·'} ${r.file.padEnd(17)} ${r.asOf}  ${String(r.days).padStart(3)} дн. (норма ≤ ${r.max})  ${r.name}`);
}
process.exit(rows.some(r => r.stale) ? 2 : 0);
