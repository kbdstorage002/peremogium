// Картинка для сторіз (1080×1920) чи посту (1080×1080) з однієї головної цифри (assets/headlines.js).
// Спільна для share.html, «Мене накрило» (nakrylo.html) і «Вперше» (vpershe.html). Логотип береться з .logo svg path на сторінці.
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
  const SIZE = { story: [1080, 1920], square: [1080, 1080], og: [1200, 630] };   // og — прев'ю посилання (og.html, Actions)
  // «Нічна зміна»: темне тло, Fixel Display для головної цифри, Onest для тексту; колір — лише на цифрі
  const DISP = '"Fixel Display", Onest, system-ui, sans-serif', SANS = 'Onest, system-ui, sans-serif';
  const BG = '#0a0a0d', STROKE = '#24262f', INK = '#f4f4f7', INK2 = '#a6a9b7', INK3 = '#6f7383';
  // акцент розділу — за сторінкою, куди веде цифра (палітра темної теми)
  const ACC = { 'war.html': '#5a92ff', 'year.html': '#5a92ff', 'calendar.html': '#ff6d2e', 'wallet.html': '#a47dff', 'npz.html': '#ffd60a', 'recruit.html': '#c6f135', 'tyl.html': '#ff5fa8' };
  const accOf = it => ACC[(it.href || '').split('#')[0]] || it.color || '#5a92ff';
  let logoPath = null;
  const logo = () => logoPath ??= new Path2D(document.querySelector('.logo svg path')?.getAttribute('d') || '');

  const ready = document.fonts
    // з текстом-зразком: інакше браузер вантажить лише латинську частину шрифту, а кирилиця малюється запасним
    ? Promise.all(['800 100px "Fixel Display"', '400 40px Onest', '500 40px Onest', '600 40px Onest', '700 40px Onest'].map(f => document.fonts.load(f, 'Аа Її Єє Ґґ 0123456789 ₽ €'))).catch(() => {})
    : Promise.resolve();

  /* нерозривні пробіли, щоб «у 4,6 раза» чи «8,43 трлн» не розривало між рядками */
  const nb = s => String(s).replace(/(^|\s)(у|в|і|й|з|а|та|не|до|по|на|за|що|як|ще|від|без|для|про|під|при|рф) /giu, '$1$2\u00a0').replace(/(\d) (?=(раза|разів|рази|трлн|млрд|млн|тис|км|%))/g, '$1\u00a0');
  function wrap(ctx, text, maxW) {
    const words = nb(text).split(/ +/), lines = []; let line = '';   // ділимо лише за звичайними пробілами
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    return lines;
  }
  function fitFont(ctx, text, weight, family, maxPx, maxW) {
    let px = maxPx; ctx.font = `${weight} ${px}px ${family}`;
    while (ctx.measureText(text).width > maxW && px > 40) { px -= 6; ctx.font = `${weight} ${px}px ${family}`; }
    return px;
  }

  /* Прев'ю посилання 1200×630: цифра ліворуч великим, текст під нею; без безпечних зон сторіз */
  function drawOg(ctx, it, W, H, date, acc) {
    const PAD = 64, s = 250 / LOGO_VB.w;
    ctx.save(); ctx.translate(PAD - LOGO_VB.x * s, 56 - LOGO_VB.y * s); ctx.scale(s, s); ctx.fillStyle = INK; ctx.fill(logo()); ctx.restore();
    ctx.textBaseline = 'top';
    ctx.font = `500 22px ${SANS}`; ctx.fillStyle = INK3; ctx.textAlign = 'right'; ctx.fillText(date, W - PAD, 56); ctx.textAlign = 'left';
    let y = 124;
    ctx.fillStyle = acc; ctx.beginPath(); ctx.roundRect(PAD, y + 5, 14, 14, 3); ctx.fill();
    ctx.font = `700 24px ${SANS}`; ctx.fillStyle = INK2;
    ctx.fillText((it.tone === 'honest' ? 'Що не так добре · ' : '') + it.section, PAD + 28, y);
    y += 56;
    if (it.verdict) {
      ctx.font = `800 64px ${DISP}`; ctx.fillStyle = INK;
      wrap(ctx, it.verdict, W - PAD * 2).slice(0, 4).forEach((l, k) => ctx.fillText(l, PAD, y + k * 76));
    } else {
      const px = fitFont(ctx, it.big, 800, DISP, 168, W - PAD * 2);
      ctx.fillStyle = acc; ctx.fillText(it.big, PAD - px * .03, y);
      y += px * 1.06;
      ctx.font = `600 32px ${SANS}`; ctx.fillStyle = INK2; ctx.fillText(it.unit, PAD, y);
      y += 54;
      ctx.font = `400 26px ${SANS}`; ctx.fillStyle = INK;
      const lines = wrap(ctx, it.text, W - PAD * 2), max = Math.max(1, Math.floor((H - 110 - y) / 36));
      lines.slice(0, max).forEach((l, k) => ctx.fillText(k === max - 1 && lines.length > max ? l.replace(/\s+\S*$/, '') + '…' : l, PAD, y + k * 36));
    }
    ctx.fillStyle = STROKE; ctx.fillRect(PAD, H - 84, W - PAD * 2, 2);
    ctx.font = `400 20px ${SANS}`; ctx.fillStyle = INK3; ctx.fillText(`Джерело: ${it.src}`, PAD, H - 58);
    ctx.font = `700 22px ${SANS}`; ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(SITE, W - PAD, H - 60); ctx.textAlign = 'left';
  }

  function draw(cv, it, { format = 'story', date = '' } = {}) {
    const [W, H] = SIZE[format]; cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d'), sq = format === 'square', acc = accOf(it);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    // м'яке світіння кольору розділу зверху
    const g = ctx.createRadialGradient(W / 2, -H * .05, 0, W / 2, -H * .05, H * .6);
    g.addColorStop(0, acc + '2e'); g.addColorStop(1, acc + '00');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (format === 'og') return drawOg(ctx, it, W, H, date, acc);

    const PAD = 90, top = sq ? 90 : 270, bottom = sq ? H - 80 : H - 250;   // безпечні зони сторіз (інтерфейс Instagram)
    const lw = sq ? 380 : 460, s = lw / LOGO_VB.w;
    ctx.save(); ctx.translate(PAD - LOGO_VB.x * s, top - LOGO_VB.y * s); ctx.scale(s, s); ctx.fillStyle = INK; ctx.fill(logo()); ctx.restore();
    ctx.textBaseline = 'top';
    ctx.font = `500 ${sq ? 28 : 32}px ${SANS}`; ctx.fillStyle = INK3;
    ctx.fillText(date, PAD, top + LOGO_VB.h * s + 22);

    // розділ: квадратик кольору + назва
    let y = sq ? top + 170 : top + 320;
    const fs = sq ? 30 : 36, sqz = sq ? 16 : 20;
    ctx.fillStyle = acc; ctx.beginPath(); ctx.roundRect(PAD, y + (fs - sqz) / 2 + 2, sqz, sqz, 4); ctx.fill();
    ctx.font = `700 ${fs}px ${SANS}`; ctx.fillStyle = INK2;
    ctx.fillText((it.tone === 'honest' ? 'Що не так добре · ' : '') + it.section, PAD + sqz + 18, y);
    y += sq ? 80 : 110;

    if (it.verdict) {
      ctx.font = `800 ${sq ? 66 : 84}px ${DISP}`; ctx.fillStyle = INK;
      const lh = sq ? 76 : 98;
      wrap(ctx, it.verdict, W - PAD * 2).forEach((l, k) => ctx.fillText(l, PAD, y + k * lh));
    } else {
      const px = fitFont(ctx, it.big, 800, DISP, sq ? 240 : 320, W - PAD * 2);
      ctx.fillStyle = acc; ctx.fillText(it.big, PAD - px * .03, y);
      y += px * 1.0;
      ctx.font = `500 ${sq ? 38 : 48}px ${SANS}`; ctx.fillStyle = INK2;
      wrap(ctx, it.unit, W - PAD * 2).forEach((l, k) => ctx.fillText(l, PAD, y + k * 60));
      y += sq ? 90 : 130;
      ctx.font = `400 ${sq ? 40 : 50}px ${SANS}`; ctx.fillStyle = INK;
      const lh = sq ? 56 : 72, maxLines = sq ? 5 : 9;
      wrap(ctx, it.text, W - PAD * 2).slice(0, maxLines).forEach((l, k) => ctx.fillText(l, PAD, y + k * lh));
    }
    ctx.fillStyle = STROKE; ctx.fillRect(PAD, bottom - (sq ? 120 : 150), W - PAD * 2, 2);
    ctx.font = `400 ${sq ? 24 : 30}px ${SANS}`; ctx.fillStyle = INK3;
    ctx.fillText(`Джерело: ${it.src}`, PAD, bottom - (sq ? 90 : 112));
    ctx.font = `700 ${sq ? 30 : 38}px ${SANS}`; ctx.fillStyle = INK;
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
