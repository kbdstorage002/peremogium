#!/usr/bin/env node
// Текст дня для соцмереж (щоранку о 9:30): ті самі цифри, що на сайті, найсильніші — першими.
// Порядок — з НОТАТКИ.md: «на початку найкращі цифри: ціну кілометра, темп захоплення».
//   node scripts/daily-text.mjs            — надрукувати
//   node scripts/daily-text.mjs файл.txt   — записати у файл (Actions кладе його на сайт як daily.txt)
import fs from 'node:fs';
import { headlines } from './lib/headlines-node.mjs';

const SITE = 'https://calmnessuniverse.art/peremogium/';
const ORDER = ['price', 'pace', 'week', 'losses', 'npz', 'oil', 'fnb', 'deficit', 'recruit', 'hacc', 'reserves', 'ports', 'aid'];
const GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

const H = headlines();
const [y, m, d] = H.asOf.split('-').map(Number);
const good = ORDER.map(id => H.byId[id]).filter(h => h && h.tone === 'good');
const honest = H.list.filter(h => h.tone === 'honest');
const line = h => `• ${h.big} ${h.unit}. ${h.text}`;

const text = [
  `Перемогіум, ${d} ${GEN[m - 1]} ${y}`,
  '',
  H.verdict,
  '',
  ...good.map(line),
  ...(honest.length ? ['', 'Що не так добре:', ...honest.map(line)] : []),
  '',
  `Усі цифри й джерела: ${SITE}`,
].join('\n');

if (process.argv[2]) fs.writeFileSync(process.argv[2], text + '\n'); else console.log(text);
