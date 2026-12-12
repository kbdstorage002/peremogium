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
  // «Газета»: антиква для того, що читають, гротеск для апарату; папір і чорнило, колір — лише в цифрі
  const SERIF = '"Source Serif 4", Georgia, serif', SANS = 'Inter, system-ui, sans-serif';
  const PAPER = '#f5f2ec', INK = '#17191e', INK2 = '#4a4e57', GREY = '#6c6f76';
  let logoPath = null;
  const logo = () => logoPath ??= new Path2D(document.querySelector('.logo svg path')?.getAttribute('d') || '');

  const ready = document.fonts
    ? Promise.all(['600 100px "Source Serif 4"', '400 40px "Source Serif 4"', '400 40px Inter', '600 40px Inter'].map(f => document.fonts.load(f))).catch(() => {})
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
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);

    const PAD = 90, top = sq ? 90 : 270, bottom = sq ? H - 80 : H - 250;   // безпечні зони сторіз (інтерфейс Instagram)
    const lw = sq ? 380 : 460, s = lw / LOGO_VB.w;
    ctx.save(); ctx.translate(PAD - LOGO_VB.x * s, top - LOGO_VB.y * s); ctx.scale(s, s); ctx.fillStyle = INK; ctx.fill(logo()); ctx.restore();
    ctx.textBaseline = 'top';
    ctx.font = `400 ${sq ? 28 : 32}px ${SANS}`; ctx.fillStyle = GREY;
    ctx.fillText(date, PAD, top + LOGO_VB.h * s + 22);

    // Товста лінійка відкриває «шпальту»
    let y = sq ? top + 170 : top + 320;
    ctx.fillStyle = INK; ctx.fillRect(PAD, y, W - PAD * 2, 6);
    y += sq ? 36 : 48;
    ctx.font = `600 ${sq ? 30 : 36}px ${SANS}`; ctx.fillStyle = INK2;
    ctx.fillText((it.tone === 'honest' ? 'Чесно · ' : '') + it.section, PAD, y);
    y += sq ? 70 : 96;

    if (it.verdict) {
      ctx.font = `600 ${sq ? 62 : 80}px ${SERIF}`; ctx.fillStyle = INK;
      const lh = sq ? 74 : 96;
      wrap(ctx, it.verdict, W - PAD * 2).forEach((l, k) => ctx.fillText(l, PAD, y + k * lh));
    } else {
      const px = fitFont(ctx, it.big, 600, SERIF, sq ? 230 : 300, W - PAD * 2);
      ctx.fillStyle = it.color; ctx.fillText(it.big, PAD - px * .03, y);
      y += px * 1.02;
      ctx.font = `400 ${sq ? 38 : 48}px ${SANS}`; ctx.fillStyle = GREY;
      wrap(ctx, it.unit, W - PAD * 2).forEach((l, k) => ctx.fillText(l, PAD, y + k * 60));
      y += sq ? 90 : 120;
      ctx.font = `400 ${sq ? 40 : 50}px ${SERIF}`; ctx.fillStyle = INK;
      const lh = sq ? 54 : 70, maxLines = sq ? 5 : 9;
      wrap(ctx, it.text, W - PAD * 2).slice(0, maxLines).forEach((l, k) => ctx.fillText(l, PAD, y + k * lh));
    }
    ctx.fillStyle = INK; ctx.fillRect(PAD, bottom - (sq ? 120 : 150), W - PAD * 2, 2);
    ctx.font = `400 ${sq ? 24 : 30}px ${SANS}`; ctx.fillStyle = GREY;
    ctx.fillText(`Джерело: ${it.src}`, PAD, bottom - (sq ? 90 : 112));
    ctx.font = `600 ${sq ? 30 : 38}px ${SANS}`; ctx.fillStyle = INK;
    ctx.fillText(SITE, PAD, bottom - (sq ? 44 : 54));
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
