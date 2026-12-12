#!/usr/bin/env node
// Чи змінилися дані по суті — порівняно з останнім комітом.
// Мітку часу generatedAt скрипти пишуть при кожному запуску, тож її не враховуємо:
// інакше кожен ранковий запуск (їх кілька) комітив би й заливав ті самі цифри.
// Код виходу: 0 — дані змінилися, 1 — ні.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const strip = s => s.replace(/"generatedAt"\s*:\s*"[^"]*"/g, '"generatedAt":""');
const files = execFileSync('git', ['ls-files', '--modified', '--others', '--exclude-standard', 'data/'], { encoding: 'utf8' })
  .split('\n').filter(Boolean);

const changed = files.filter(f => {
  let before = '';
  try { before = execFileSync('git', ['show', `HEAD:${f}`], { encoding: 'utf8', maxBuffer: 1 << 28 }); } catch { return true; } // новий файл
  return strip(before) !== strip(fs.readFileSync(f, 'utf8'));
});

if (changed.length) { console.log('Змінилися:', changed.join(', ')); process.exit(0); }
console.log('Цифри ті самі (змінилася лише мітка часу)');
process.exit(1);
