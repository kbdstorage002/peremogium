#!/usr/bin/env node
// Прев'ю посилань 1200×630 для кожної сторінки з сьогоднішньою цифрою розділу.
// Піднімає локальний сервер, відкриває og.html?page=<сторінка> безголовим Chrome і зберігає скриншот.
//   node scripts/build-og.mjs [тека]   — за замовчуванням assets/og
// У GitHub Actions Chrome уже встановлено (google-chrome); на Mac береться звичайний Google Chrome.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(ROOT, process.argv[2] || 'assets/og');
const PORT = 8790 + Math.floor(Math.random() * 100);
export const PAGES = ['index.html', 'korotko.html', 'year.html', 'war.html', 'calendar.html', 'npz.html', 'recruit.html', 'wallet.html', 'tyl.html', 'nakrylo.html', 'share.html'];

const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'google-chrome', 'google-chrome-stable', 'chromium']
  .find(c => { if (!c) return false; try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return true; } catch { return false; } });
if (!CHROME) { console.error('Не знайшов Chrome (можна вказати шлях у змінній CHROME)'); process.exit(1); }

fs.mkdirSync(OUT, { recursive: true });
const server = spawn(process.execPath, [path.join(ROOT, 'scripts/serve.mjs'), String(PORT)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 600));

let failed = 0;
try {
  for (const page of PAGES) {
    const file = path.join(OUT, page.replace('.html', '.png')), tmp = file + '.tmp.png';
    fs.rmSync(tmp, { force: true });
    try {
      execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-sandbox', '--force-device-scale-factor=1',
        '--window-size=1200,630', '--virtual-time-budget=10000', `--screenshot=${tmp}`, `http://127.0.0.1:${PORT}/og.html?page=${page}`], { stdio: 'ignore', timeout: 60000 });
    } catch {}
    // невдалий знімок не затирає попередню картинку (у Actions там лежить запасна assets/og.png)
    const ok = fs.existsSync(tmp) && fs.statSync(tmp).size > 10000;
    if (ok) fs.renameSync(tmp, file); else { fs.rmSync(tmp, { force: true }); failed++; }
    console.log(`${ok ? '·' : '!'} ${path.relative(ROOT, file)}`);
  }
} finally { server.kill(); }
process.exit(failed ? 1 : 0);
