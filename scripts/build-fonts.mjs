#!/usr/bin/env node
// Шрифт Onest на власному хостингу: копіює woff2 з @fontsource/onest в assets/fonts і збирає assets/fonts/onest.css.
// Лише потрібні накреслення (400–800) і набори символів (кирилиця, латиниця).
// Оновити шрифт: npm i -D @fontsource/onest@latest && npm run fonts
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'node_modules/@fontsource/onest');
const OUT = path.join(ROOT, 'assets/fonts');
const WEIGHTS = [400, 500, 600, 700, 800], SUBSETS = ['cyrillic', 'cyrillic-ext', 'latin', 'latin-ext'];

fs.mkdirSync(OUT, { recursive: true });
const out = ['/* Onest (OFL), з пакета @fontsource/onest — власний хостинг замість Google Fonts.\n   Оновити: npm i -D @fontsource/onest@latest && npm run fonts */'];
for (const w of WEIGHTS) {
  const css = fs.readFileSync(path.join(SRC, `${w}.css`), 'utf8');
  for (const [, name, body] of css.matchAll(/\/\* (onest-[a-z-]+-\d+-normal) \*\/\n(@font-face \{[\s\S]*?\})/g)) {
    const subset = name.split('-').slice(1, -2).join('-');
    if (!SUBSETS.includes(subset)) continue;
    const file = body.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
    fs.copyFileSync(path.join(SRC, 'files', file), path.join(OUT, file));
    out.push(`/* ${name} */\n` + body.replace(/src: url\(\.\/files\/([^)]+\.woff2)\) format\('woff2'\), url\([^)]+\) format\('woff'\);/, "src: url($1) format('woff2');"));
  }
}
fs.writeFileSync(path.join(OUT, 'onest.css'), out.join('\n') + '\n');
console.log(`assets/fonts: ${out.length - 1} @font-face`);
