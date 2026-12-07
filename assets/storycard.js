// Картинка для сторіз (1080×1920) чи посту (1080×1080) з однієї головної цифри (assets/headlines.js).
// Спільна для share.html і «Мене накрило» (nakrylo.html). Логотип береться з .logo svg path на сторінці.
//
// window.PEREMOGIUM_STORY = {
//   draw(canvas, item, { format, date })  — намалювати;
//   ready                                 — Promise: шрифти завантажені (інакше канва малює системним);
//   file(item, { format, date })          — Promise<File> PNG;
//   share(item, { format, date })         — поділитися (телефон: картинка в Instagram/Telegram; комп'ютер: зберегти PNG і скопіювати текст).
//     Повертає 'shared' | 'saved' | 'cancelled'.
// }
(() => {
  const SITE = 'calmnessuniverse.art/peremogium';
  const LOGO_VB = { x: 6.5, y: -76.7, w: 903.9, h: 78.4 };
  const SIZE = { story: [1080, 1920], square: [1080, 1080] };
  const MONO = '"JetBrains Mono", monospace', SANS = 'Inter, system-ui, sans-serif';
  let logoPath = null;
  const logo = () => logoPath ??= new Path2D(document.querySelector('.logo svg path')?.getAttribute('d') || '');

  const ready = document.fonts
    ? Promise.all(['600 100px "JetBrains Mono"', '500 40px "JetBrains Mono"', '400 40px Inter', '500 40px Inter', '700 40px Inter'].map(f => document.fonts.load(f))).catch(() => {})
    : Promise.resolve();

  function wrap(ctx, text, maxW) {
    const words = text.split(/\s+/), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    return lines;
  }
  function fitFont(ctx, text, weight, family, maxPx, maxW) {
    let px = maxPx; ctx.font = `${weight} ${px}px ${family}`;
    while (ctx.measureText(text).width > maxW && px > 40) { px -= 6; ctx.font = `${weight} ${px}px ${family}`; }
    return px;
  }

  function draw(cv, it, { format = 'story', date = '' } = {}) {
    const [W, H] = SIZE[format]; cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d'), sq = format === 'square';
    // Фон: колір розділу згори, синій знизу
    ctx.fillStyle = '#080a0f'; ctx.fillRect(0, 0, W, H);
    const g1 = ctx.createRadialGradient(W * .5, -H * .05, 0, W * .5, -H * .05, H * .7); g1.addColorStop(0, it.color + '55'); g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(W * .5, H * 1.1, 0, W * .5, H * 1.1, H * .65); g2.addColorStop(0, 'rgba(57,135,229,.28)'); g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    const PAD = 90, top = sq ? 90 : 270, bottom = sq ? H - 80 : H - 250;   // безпечні зони сторіз (інтерфейс Instagram)
    const lw = sq ? 380 : 460, s = lw / LOGO_VB.w;
    ctx.save(); ctx.translate(PAD - LOGO_VB.x * s, top - LOGO_VB.y * s); ctx.scale(s, s); ctx.fillStyle = '#e8ecf3'; ctx.fill(logo()); ctx.restore();
    ctx.font = `500 ${sq ? 28 : 32}px ${MONO}`; ctx.fillStyle = '#7d879b'; ctx.textBaseline = 'top';
    ctx.fillText(date, PAD, top + LOGO_VB.h * s + 22);

    let y = sq ? top + 200 : top + 360;
    ctx.font = `600 ${sq ? 30 : 36}px ${MONO}`; ctx.fillStyle = it.color;
    ctx.fillText((it.tone === 'honest' ? 'Чесно · ' : '') + it.section.toUpperCase(), PAD, y);
    y += sq ? 64 : 90;

    if (it.verdict) {
      ctx.font = `700 ${sq ? 60 : 78}px ${SANS}`; ctx.fillStyle = '#ffffff';
      const lh = sq ? 74 : 98;
      wrap(ctx, it.verdict, W - PAD * 2).forEach((l, k) => ctx.fillText(l, PAD, y + k * lh));
    } else {
      const px = fitFont(ctx, it.big, 600, MONO, sq ? 220 : 280, W - PAD * 2);
      ctx.fillStyle = it.color; ctx.fillText(it.big, PAD - px * .04, y);
      y += px * 1.05;
      ctx.font = `500 ${sq ? 40 : 50}px ${SANS}`; ctx.fillStyle = '#a9b2c3';
      wrap(ctx, it.unit, W - PAD * 2).forEach((l, k) => ctx.fillText(l, PAD, y + k * 62));
      y += sq ? 90 : 120;
      ctx.font = `400 ${sq ? 36 : 46}px ${SANS}`; ctx.fillStyle = '#e8ecf3';
      const lh = sq ? 50 : 66, maxLines = sq ? 5 : 9;
      wrap(ctx, it.text, W - PAD * 2).slice(0, maxLines).forEach((l, k) => ctx.fillText(l, PAD, y + k * lh));
    }
    ctx.font = `400 ${sq ? 24 : 30}px ${MONO}`; ctx.fillStyle = '#7d879b';
    ctx.fillText(`Джерело: ${it.src}`, PAD, bottom - (sq ? 80 : 100));
    ctx.font = `600 ${sq ? 30 : 38}px ${MONO}`; ctx.fillStyle = '#e8ecf3';
    ctx.fillText(SITE, PAD, bottom - (sq ? 36 : 44));
    ctx.fillStyle = it.color; ctx.fillRect(PAD, bottom - (sq ? 112 : 140), 80, 6);
  }

  const asOf = () => window.PEREMOGIUM_HEADLINES?.asOf || new Date().toISOString().slice(0, 10);
  const fname = (it, format) => `peremogium-${asOf()}-${it.file || it.id || 'kartyna'}${format === 'square' ? '-post' : ''}.png`;
  const textOf = it => `${it.verdict || `${it.big} ${it.unit}. ${it.text}`}\nhttps://${SITE}/`;

  async function file(it, opts = {}) {
    await ready;
    const cv = document.createElement('canvas');
    draw(cv, it, opts);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    return new File([blob], fname(it, opts.format), { type: 'image/png' });
  }
  async function share(it, opts = {}) {
    const f = await file(it, opts);
    if (navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f], text: textOf(it) }); return 'shared'; }
      catch (e) { return e?.name === 'AbortError' ? 'cancelled' : save(f, it); }
    }
    return save(f, it);
  }
  async function save(f, it) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    try { await navigator.clipboard.writeText(textOf(it)); } catch {}
    return 'saved';
  }

  window.PEREMOGIUM_STORY = { draw, ready, file, share, save, SIZE, SITE };
})();
