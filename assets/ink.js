// «Туш» — намальовані графіки на кольорових плакатах. Підключати після nich.js.
// INK.poster(ціль, [{ id, bg, ink, wide, title, href, cap, fact, src, draw }]) вставляє плакати й реєструє графіки в NZ.chart.
// draw(p) отримує «перо» p: розміри, кольори, примітиви й p.art — живі деталі; повертає { h, aria, under, ink, live, top }:
// висоту, опис, рухоме під тушшю, туш, рухоме над тушшю й підписи.
(() => {
  const { f1, esc, mix, chart } = NZ;
  const FILTER = (id, k) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${k}"/></filter>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${FILTER('ink', 5)}${FILTER('ink-soft', 2.5)}</defs></svg>`);

  /* штрих: косий — звичайні стовпчики, ґрати — вертикальні прути */
  const hatch = (id, c, o = {}) => `<pattern id="${id}" width="${o.step || 6}" height="6" patternUnits="userSpaceOnUse"${o.grate ? '' : ' patternTransform="rotate(38)"'}><path d="M${(o.w || 2.4) / 2},0V6" stroke="${c}" stroke-width="${o.w || 2.4}"/></pattern>`;

  /* ---------- Живі деталі ---------- */
  /* Кожна малюється від точки (x, y) у масштабі k: c — туш, bg — тло. Рух — класи lv-* в ink.css, кроками, як у мальованій анімації. */
  const at = (x, y, k, body, flip) => `<g transform="translate(${f1(x)},${f1(y)}) scale(${k},${flip ? -k : k})" filter="url(#ink-soft)">${body}</g>`;
  const st = (c, w = 3) => `stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const man = c => `<path d="M-5,0L0,-14L5,0M0,-14V-28" ${st(c)}/><circle cy="-34" r="5" fill="${c}"/>`;
  const ART = {
    /* із прапорцем; flip — висить догори ногами */
    flagman: (c, bg, x, y, k = 1, flip) => at(x, y, k, man(c) + `<path d="M0,-24L-12,-30M-12,-16V-58" ${st(c)}/><g class="lv-flag"><path d="M-12,-58l-20,6l20,6z" fill="${c}"/></g>`, flip),
    /* офіцер у кашкеті з рупором */
    officer: (c, bg, x, y, k = 1) => at(x, y, k, man(c) + `<path d="M-8,-37h15M-6,-41h13" ${st(c, 4)}/><path d="M0,-24L-10,-29M0,-24L9,-17" ${st(c)}/><path d="M-9,-31l-13,-6v14l13,-5z" fill="${c}"/><g class="lv-shout"><path d="M-28,-36l-8,-4M-29,-30h-9M-28,-24l-8,4" ${st(c, 2.5)}/></g>`),
    /* вартовий зі списом */
    guard: (c, bg, x, y, k = 1) => at(x, y, k, man(c) + `<path d="M0,-24L-12,-26M0,-24L8,-16M-12,0V-52" ${st(c)}/><path d="M-12,-62l5,12h-10z" fill="${c}"/>`),
    flame: (c, bg, x, y, k = 1, hollow) => `<g transform="translate(${f1(x)},${f1(y)}) scale(${k})"><g class="lv-flame"><path d="M0,-34q13,17 0,26q-13,-9 0,-26z" fill="${hollow ? 'none' : c}" stroke="${c}" stroke-width="2.5"/></g></g>`,
    /* патьоки воску й ґнотик на свічці завширшки w */
    wax: (c, bg, x, y, w, k = 1) => `<path d="M${f1(x - w / 2)},${f1(y)}h${f1(w)}v${f1(12 * k)}q${f1(-3 * k)},${f1(8 * k)} ${f1(-w * .16)},0t${f1(-w * .2)},${f1(2 * k)}q-2,${f1(22 * k)} ${f1(-w * .2)},${f1(2 * k)}t${f1(-w * .22)},${f1(-4 * k)}q${f1(-3 * k)},${f1(12 * k)} ${f1(-w * .22)},${f1(-2 * k)}z" fill="${c}"/><path d="M${f1(x)},${f1(y)}v${f1(-9 * k)}" stroke="${c}" stroke-width="${3 * k}"/>`,
    /* дим уздовж ламаної: клуби більшають до кінця; повертає { still, live } — нерухомі клуби й ті, що дихають */
    smoke: (c, bg, pts, k = 1) => { let still = '', live = '', n = 0; const N = (pts.length - 1) * 5;
      for (let j = 1; j < pts.length; j++) for (let u = 0; u < 1; u += .2, n++) { const R = (3 + n / N * 20) * k, X = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * u + Math.sin(n * 2.3) * R * .4, Y = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * u + Math.cos(n * 1.7) * R * .4, o = `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(R)}" fill="${c}"/>`;
        still += o; if (n % 3 === 0) live += `<g class="lv-puff" style="animation-delay:${-(n % 5) * .37}s">${o}</g>`; }
      const e = pts.at(-1); return { still: still + `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(21 * k)}" fill="${c}"/>`, live }; },
    refinery: (c, bg, x, y, k = 1) => `<path transform="translate(${f1(x)},${f1(y)}) scale(${k})" d="M4,0v-44h9V0M20,0v-28h20V0z" fill="${c}"/>`,
    /* дрон летить ліворуч униз */
    drone: (c, bg, x, y, k = 1) => `<g class="lv-drone">${at(x, y, k, `<g transform="rotate(-28)"><path d="M-22,0q4,-4 12,-4h22v8h-22q-8,0 -12,-4zM-4,0L10,-18h6L10,0zM-4,0L10,18h6L10,0z" fill="${c}"/><path d="M15,-7V7" ${st(c, 2)}/><path d="M24,-4h10M26,4h14" ${st(c, 2)}/></g>`)}</g>`,
    bird: (c, bg, x, y, k = 1) => `<g transform="translate(${f1(x)},${f1(y)}) scale(${k})"><g class="lv-bird"><path d="M-11,-5q7,-4 11,4q4,-8 11,-4" ${st(c, 2.5)}/></g></g>`,
    /* очі в темряві: малюються кольором тла */
    eyes: (c, bg, x, y, d = 0) => `<g class="lv-blink" style="animation-delay:-${d}s"><circle cx="${f1(x - 6)}" cy="${f1(y)}" r="4.5" fill="${bg}"/><circle cx="${f1(x + 6)}" cy="${f1(y)}" r="4.5" fill="${bg}"/><circle cx="${f1(x - 5)}" cy="${f1(y + 1)}" r="1.8" fill="${c}"/><circle cx="${f1(x + 7)}" cy="${f1(y + 1)}" r="1.8" fill="${c}"/></g>`,
    /* кран на боці бочки, крапля падає на d пікселів у калюжу */
    tap: (c, bg, x, y, d, k = 1) => `<path d="M${f1(x)},${f1(y)}h${f1(10 * k)}v${f1(7 * k)}M${f1(x + 5 * k)},${f1(y)}v${f1(-6 * k)}m${f1(-4 * k)},0h${f1(8 * k)}" ${st(c, 3 * k)}/><g class="lv-drip" style="--d:${f1(d - 16)}px"><path d="M${f1(x + 10 * k)},${f1(y + 9 * k)}q5,8 0,9q-5,-1 0,-9z" fill="${c}"/></g><ellipse cx="${f1(x + 8 * k)}" cy="${f1(y + d)}" rx="${f1(12 * k)}" ry="4" fill="${c}"/>`,
    /* равлик повзе праворуч */
    snail: (c, bg, x, y, k = 1) => `<g class="lv-crawl">${at(x, y, k, `<path d="M-30,-1H14q9,0 9,-16M23,-17l-5,-10M23,-17l6,-9" ${st(c, 4)}/><circle cx="-6" cy="-17" r="14" fill="${c}"/><path d="M-6,-17q5,-1 4,4q-3,6 -9,2q-6,-7 1,-12q9,-5 14,4" ${st(bg, 2.5)}/>`)}</g>`,
    /* міль над порожнім гаманцем */
    moth: (c, bg, x, y, k = 1) => `<g class="lv-puff"><g transform="translate(${f1(x)},${f1(y)}) scale(${k}) rotate(-12)"><g class="lv-bird"><path d="M0,0q-14,-17 -18,-4q-1,11 18,7zM0,0q14,-17 18,-4q1,11 -18,7z" fill="${c}"/></g><path d="M0,-3V9M0,-3l-4,-6M0,-3l4,-6" ${st(c, 2)}/></g></g>`,
    purse: (c, bg, x, y, k = 1) => at(x, y, k, `<path d="M-26,-2h52v-24h-52zM-26,-26l7,-9h46l-1,9M9,-19h17v10h-17z" ${st(c)}/>`),
    /* суддівський молоток */
    gavel: (c, bg, x, y, k = 1) => at(x, y, k, `<path d="M-26,0h30" ${st(c, 5)}/><g class="lv-gavel"><g transform="translate(-10,-17) rotate(24)"><path d="M0,0H36" ${st(c, 4.5)}/><path d="M-8,-14h16v28h-16z" fill="${c}"/></g></g>`),
    bulb: (c, bg, x, y, k = 1) => at(x, y, k, `<path d="M-5,-9q-10,-7 -9,-17q2,-12 14,-12q12,0 14,12q1,10 -9,17zM-5,-4h10M-3,1h6M-4,-12l-2,-11l6,5l6,-5l-2,11" ${st(c, 2.5)}/><g class="lv-shout"><path d="M-22,-26h-8M22,-26h8M-16,-42l-6,-6M16,-42l6,-6M0,-47v-8" ${st(c, 2.5)}/></g>`),
    /* ножиці ріжуть праворуч */
    scissors: (c, bg, x, y, k = 1) => at(x, y, k, `<g class="lv-snip"><path d="M-10,-5L24,10M-10,5L24,-10" ${st(c, 3.5)}/><circle cx="-17" cy="-9" r="6.5" fill="none" stroke="${c}" stroke-width="3"/><circle cx="-17" cy="9" r="6.5" fill="none" stroke="${c}" stroke-width="3"/></g>`),
    coin: (c, bg, x, y, k = 1, d = 0, usd) => `<g class="lv-coin" style="animation-delay:-${d}s">${at(x, y, k, `<circle r="11" ${st(c, 2.5)}/><path d="${usd ? 'M4,-4q-8,-3 -8,0t8,4t-8,4M0,-7V7' : 'M-2,6V-6h3q5,0 5,4t-5,4h-6'}" ${st(c, 2)}/>`)}</g>`,
    balloon: (c, bg, x, y, k = 1) => `<g class="lv-puff">${at(x, y, k, `<path d="M0,0q-15,-9 -14,-22q2,-13 14,-13q12,0 14,13q1,13 -14,22z" fill="${c}"/><path d="M0,0q7,10 0,18t2,16" ${st(c, 2)}/>`)}</g>`,
    /* обірваний міст над водою */
    bridge: (c, bg, x, y, k = 1) => at(x, y, k, `<path d="M-84,-26h56l9,10M84,-26H22l-5,7M-72,-26V-3M-42,-26V-3M72,-26V-3M40,-26V-3" ${st(c, 4)}/><path d="M-5,-14l6,9M6,-20l3,7" ${st(c, 3)}/><g class="lv-crawl"><path d="M-84,1q7,-6 14,0t14,0t14,0t14,0t14,0t14,0t14,0t14,0t14,0t14,0t14,0" ${st(c, 2.5)}/></g>`),
    /* обличчя за ґратами, кулаки на прутах */
    prisoner: (c, bg, x, y, k = 1) => at(x, y, k, `<path d="M-19,-30h38v62h-38z" fill="${bg}"/><path d="M-19,32q0,-16 19,-17q19,1 19,17" ${st(c, 2.5)}/><circle r="15" fill="${bg}" stroke="${c}" stroke-width="2.5"/><g class="lv-blink"><circle cx="-4.5" cy="-2" r="2" fill="${c}"/><circle cx="4.5" cy="-2" r="2" fill="${c}"/></g><path d="M-5,8q5,-5 10,0M-10,-32V34M10,-32V34" ${st(c, 2.5)}/><circle cx="-10" cy="21" r="5" fill="${bg}" stroke="${c}" stroke-width="2.5"/><circle cx="10" cy="21" r="5" fill="${bg}" stroke="${c}" stroke-width="2.5"/>`),
  };

  function pen(el, q) {
    const W = el.clientWidth, sm = W < 420, c = q.ink, bg = q.bg, uid = 'ink-' + q.id;
    const text = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.fs || 14}" font-weight="${o.fw || 500}" fill="${o.c || c}" text-anchor="${o.a || 'start'}">${esc(s)}</text>`;
    const lines = (x, y, a, o = {}) => a.map((s, i) => text(x, y + i * 18, s, { a: o.a, fs: i ? 14 : o.fs || 16, fw: i ? 500 : 700 })).join('');
    const rect = (x, y, w, h, fill, o = '') => h > 0 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fill}" ${o}/>` : '';
    const line = (p, w, col = c) => `<path d="M${p.map(z => z.map(f1).join(',')).join('L')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const arrow = (x1, y1, x2, y2, b = .25) => { const mx = (x1 + x2) / 2 - (y2 - y1) * b, my = (y1 + y2) / 2 + (x2 - x1) * b, a = Math.atan2(y2 - my, x2 - mx), h = d => `${f1(x2 - 8 * Math.cos(a + d))},${f1(y2 - 8 * Math.sin(a + d))}`;
      return `<path d="M${f1(x1)},${f1(y1)}Q${f1(mx)},${f1(my)} ${f1(x2)},${f1(y2)}M${h(.5)}L${f1(x2)},${f1(y2)}L${h(-.5)}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`; };
    return { W, sm, c, bg, text, lines, rect, line, arrow, dim: mix(c, bg, .45), hat: `url(#${uid}-h)`, grate: `url(#${uid}-g)`,
      box: (x, y, w, h, solid, fill) => rect(x, y, w, h, solid ? c : fill || `url(#${uid}-h)`, `stroke="${c}" stroke-width="2.5"`),
      ground: y => `<path d="M0,${f1(y)}H${W}" stroke="${c}" stroke-width="2.5"/>`,
      hit: (x, y, w, h, html) => rect(x, y, w, h, 'transparent', `data-tip="${esc(html)}"`),
      art: Object.fromEntries(Object.entries(ART).map(([k, f]) => [k, (...a) => f(c, bg, ...a)])),
      defs: hatch(uid + '-h', c) + hatch(uid + '-g', c, { grate: 1, step: 10, w: 3 }) };
  }

  function poster(target, list) {
    const root = document.querySelector(target);
    root.innerHTML = list.map(q => `<article class="poster anim${q.wide ? ' wide' : ''}" style="--pb:${q.bg};--pi:${q.ink}"><div class="ph"><span>${q.title}</span><a href="${q.href}" aria-label="${esc(q.title)}: детальніше">Детальніше →</a></div><div class="draw" id="ink-${q.id}"></div><p class="cap">${q.cap}</p><p class="fact">${q.fact}</p><p class="psrc">${q.src}</p></article>`).join('');
    list.forEach(q => chart('#ink-' + q.id, el => {
      const p = pen(el, q), r = q.draw(p);
      el.innerHTML = `<svg width="${p.W}" height="${r.h}" viewBox="0 0 ${p.W} ${r.h}" role="img" aria-label="${esc(r.aria)}"><defs>${p.defs}</defs>${r.under || ''}<g filter="url(#ink)">${r.ink}</g>${r.live || ''}${r.top}</svg>`;
    }));
    rest(target + ' .poster');
  }
  /* ---------- Плакати з готових карток ----------
     Кожна картка з графіком (.card із .chart) стає плакатом: суцільний колір показника або темне тло з його кольором.
     Самі графіки лишаються ті самі, бо беруть кольори зі змінних картки; бліді заливки після малювання стають штрихом. */
  const PAL = { blue: '#5a92ff', orange: '#ff6d2e', lime: '#c6f135', yellow: '#ffd60a', pink: '#ff5fa8', violet: '#a47dff', green: '#3ddc97', red: '#ff6d5a' };
  const BLACK = '#111114', NIGHT = '#1b1c23';
  const accent = el => { for (let e = el; e; e = e.parentElement) { const m = getComputedStyle(e).getPropertyValue('--c').trim(); if (m) { const cs = getComputedStyle(document.documentElement); return Object.keys(PAL).find(k => cs.getPropertyValue('--' + k).trim() === m) || 'blue'; } } return 'blue'; };
  function paper(card, name, night) {
    const bg = night ? NIGHT : PAL[name], ink = night ? PAL[name] : BLACK, V = { bg, card: bg, card2: mix(ink, bg, .1), ink, ink2: ink, ink3: mix(ink, bg, .82), grid: mix(ink, bg, .16), axis: ink, stroke: mix(ink, bg, .28), stroke2: mix(ink, bg, .5), prev: mix(ink, bg, .3), on: bg, c: ink };
    Object.keys(PAL).forEach(k => V[k] = k === name ? ink : mix(ink, bg, .72));
    Object.entries(V).forEach(([k, v]) => card.style.setProperty('--' + k, v));
    card.classList.add('paper'); card.dataset.ink = ink;
  }
  /* хто сидить на картці з головною цифрою сторінки */
  const PERCH = {
    'year.html': a => a.snail(50, 0, 1.2), 'war.html': a => a.flame(20, 2, .9) + a.flame(48, 2, 1.2) + a.flame(76, 2, .8), 'calendar.html': a => a.bird(20, -44, 1.3) + a.bird(62, -20, 1.6),
    'npz.html': a => { const s = a.smoke([[14, -50], [-14, -66], [-52, -70]], .5); return a.refinery(6, 0, 1) + s.still + s.live; },
    'recruit.html': a => a.officer(60, 0, 1.3), 'wallet.html': a => a.purse(60, 0, 1.2) + a.moth(20, -56, 1), 'tyl.html': a => a.bulb(56, -4, 1.3), 'vpershe.html': a => a.flagman(66, 0, 1.3), 'mist.html': a => a.bridge(0, -6, 1.15),
  };
  const papers = () => {
    document.querySelectorAll('.card, [data-paper]').forEach(c => { if (c.dataset.paper === 'no' || !(c.matches('[data-paper]') || c.querySelector('.chart, .heatw, .cnt, .stackbar, .tech'))) return;
      const sec = c.closest('.sec') || document.body, k = [...sec.querySelectorAll('.paper')].length, name = c.dataset.paper || accent(c);
      paper(c, name, c.dataset.night != null || (c.dataset.day == null && k % 2 === 1));
      // заголовок картки стає підписом під малюнком, як під карикатурою
      const h = c.querySelector(':scope > h3'), at = c.querySelector(':scope > .aha, :scope > .lkey, :scope > details, :scope > .src');
      if (h && at) { h.classList.add('cap'); at.before(h); } });
    document.querySelectorAll('.phead .kcard').forEach(k => { const name = accent(k), f = PERCH[NZ.page]; k.style.setProperty('--perch', getComputedStyle(k).getPropertyValue('--c')); paper(k, name, false);
      if (f) k.insertAdjacentHTML('afterbegin', `<svg class="perch" width="200" height="90" viewBox="-100 -88 200 90" aria-hidden="true">${f(new Proxy(ART, { get: (o, n) => (...a) => o[n]('currentColor', 'var(--page)', ...a) }))}</svg>`); });
    document.querySelectorAll('.tile').forEach(t => t.classList.add('inked'));
    rest('.paper, .tile');
  };
  let uid = 0;
  /* туш поверх готового SVG: бліді заливки → штрих з обвідкою, лінії → нерівні */
  function wash(el) {
    const svg = el.querySelector('svg'), box = el.closest('.paper, .tile'); if (!svg || !box || el.closest('[data-raw]')) return;
    const ink = box.dataset.ink || getComputedStyle(el).color, hex = mix(ink, ink, 1), id = 'w' + uid++, bg = getComputedStyle(box).getPropertyValue('--card').trim();
    const d = NZ.mix, dist = c => { const p = h => h.slice(1).match(/../g).map(x => parseInt(x, 16)), a = p(d(c, c, 1)), b = p(hex); return a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0); };
    const span = dist(bg) || 1; let used = false;
    const loose = [...svg.querySelectorAll('rect.fade')], bars = [...svg.querySelectorAll('.gb > *, .gl > *, .gt > *'), ...(loose.length <= 14 ? loose : [])];
    bars.forEach(p => { if (p.dataset.solid != null) return; if (loose.includes(p)) p.setAttribute('filter', 'url(#ink-soft)'); const f = p.getAttribute('fill'); if (!f || f === 'none') return;
      const pat = f.startsWith('url'), k = pat ? .5 : dist(f) / span; if (!pat && k < .06) return;
      p.setAttribute('fill', `url(#${id}-${!pat && k < .45 ? 'd' : 'h'})`); p.setAttribute('stroke', hex); p.setAttribute('stroke-width', box.matches('.tile') ? 1.5 : 2); used = true; });
    svg.querySelectorAll('path.fade[opacity]').forEach(p => { if (+p.getAttribute('opacity') <= .2 && p.getAttribute('fill') !== 'none') { p.setAttribute('fill', `url(#${id}-h)`); p.setAttribute('opacity', .55); p.setAttribute('filter', 'url(#ink-soft)'); used = true; } });
    if (box.matches('.paper')) svg.querySelectorAll('path.ln').forEach(p => { const b = p.getBBox(); if (b.width > 8 && b.height > 8) p.setAttribute('filter', 'url(#ink-soft)'); p.setAttribute('stroke-width', Math.max(2, +p.getAttribute('stroke-width') * 1.3)); if (dist(p.getAttribute('stroke')) / span > .06) p.setAttribute('stroke-opacity', .5); });
    if (used) svg.insertAdjacentHTML('afterbegin', `<defs>${hatch(id + '-h', hex, { w: 2, step: 6 })}${hatch(id + '-d', hex, { w: 3.6, step: 6 })}</defs>`);
    const leg = box.querySelector('#c-heat, #c-cpi') ? [] : box.querySelectorAll('.leg i:not(.ln):not(.dash):not(.dot)');
    leg.forEach(i => { if (i.dataset.w) return; const c = getComputedStyle(i).backgroundColor; if (!/^rgb\(/.test(c)) return; const k = dist(c) / span; i.dataset.w = 1; if (k > .06) i.style.background = `repeating-linear-gradient(128deg, ${hex} 0 ${k < .45 ? 2.4 : 1.5}px, transparent 0 4px)`, i.style.boxShadow = `inset 0 0 0 1px ${hex}`; });
  }
  /* живі деталі для звичайних графіків: LIVE.push([селектор, (art, g) => розмітка]), g — помічники з розмірами й координатами фігур */
  const LIVE = [];
  function enliven(el) {
    const svg = el.querySelector('svg'), box = el.closest('.paper, .tile'); if (!svg || !box) return;
    const ink = box.dataset.ink || getComputedStyle(el).color, bg = getComputedStyle(box).getPropertyValue('--card').trim();
    LIVE.forEach(([sel, f]) => { if (!el.matches(sel)) return;
      const art = Object.fromEntries(Object.entries(ART).map(([k, fn]) => [k, (...a) => fn(ink, bg, ...a)]));
      const bars = [...svg.querySelectorAll('.gb > *, .gl > *')].map(p => { const b = p.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height, cx: b.x + b.width / 2, r: b.x + b.width, b: b.y + b.height }; });
      const lines = [...svg.querySelectorAll('path.ln')].map(p => p.getAttribute('d').slice(1).split('L').map(q => q.split(',').map(Number)));
      const html = f(art, { W: +svg.getAttribute('width'), H: +svg.getAttribute('height'), bars, lines, el, svg });
      if (html) svg.insertAdjacentHTML('beforeend', `<g class="fade" pointer-events="none">${html}</g>`); });
  }
  const last = a => a.at(-1), top = a => a.reduce((x, y) => y.y < x.y ? y : x);
  LIVE.push(
    ['#c-terr', (a, g) => { const p = g.lines.length && last(last(g.lines)); return p && a.snail(p[0] - 6, p[1] - 3, .8); }],
    ['#c-pers', (a, g) => { const t = g.bars.length && top(g.bars); return t && a.officer(t.cx, t.y - 2, .8); }],
    ['#c-area', (a, g) => a.bird(g.W * .62, 66, 1.1) + a.bird(g.W * .72, 50, .9)],
    ['#c-cum', (a, g) => g.W > 480 && a.drone(g.W * .3, 52, 1)],
    ['#c-cap', (a, g) => g.bars.filter(b => b.h > 40 && b.y > top(g.bars).y + 6).slice(-6).map((b, i) => a.flame(b.cx, b.y, Math.min(.8, b.w / 14) * (i % 2 ? .8 : 1))).join('')],
    ['#c-fed', (a, g) => a.officer(g.W - 40, g.H - 30, 1)],
    ['#c-bonus', (a, g) => a.coin(g.bars[0].cx, g.bars[0].y - 50, 1.2) + a.coin(g.bars[0].cx + 34, g.bars[0].y - 72, 1, .4)],
    ['#c-life', (a, g) => { const b = [...g.svg.querySelectorAll('rect[data-solid]')].slice(-3).map(q => q.getBBox()), y = b[0].y - 2, x = b[2].x + b[2].width - 34, z = g.W < 560 ? .8 : 1.1;   // гаманець стоїть на найбільшій виплаті, монети вилітають
      return a.purse(x, y, z) + a.coin(x - 14 * z, y - 46 * z, z * .9) + a.coin(x + 12 * z, y - 62 * z, z * .8, .4) + a.coin(x - 24 * z, y - 78 * z, z * .7, .8); }],
    ['#c-sign', (a, g) => { const l = g.svg.querySelector('line[stroke-width="3"]'), v = k => +l.getAttribute(k); return l && a.scissors((v('x1') + v('x2')) / 2, v('y1'), .7); }],
    ['#c-fnb', (a, g) => a.moth(g.W * .55, 34, 1) + a.moth(g.W * .72, 20, .7)],
    ['#c-oil', (a, g) => { const b = g.bars[0]; return a.tap(b.r, b.y + b.h * .4, b.h * .6 - 3, 1); }],
    ['#c-infl', (a, g) => a.balloon(g.W - 8, last(g.bars).b - 6, .7)],
    ['#c-verd', (a, g) => a.gavel(g.bars[0].cx + 14, g.bars[0].y - 34, 1)],
    ['#c-res', (a, g) => a.coin(g.W * .36, 44, 1.1, 0, 1) + a.coin(g.W * .44, 26, .9, .4, 1)],
    ['#c-gdp', (a, g) => a.bulb(g.W * .74, 58, .9)],
    ['#run-c', (a, g) => { const p = g.lines[0][2]; return a.flagman(p[0], p[1] - 5, 1); }],
    ['#road', (a, g) => g.W > 640 && a.snail(g.W / 2 - 8, 56, .9)],
    ['#path-c', (a, g) => { const l = g.lines[0], p = l[Math.floor(l.length * .55)]; return a.snail(p[0], p[1] - 3, 1.2); }],
    ['#turn-c', (a, g) => a.flagman(g.W - 110, 23, .9)],
  );
  if (!document.documentElement.hasAttribute('data-plain')) { NZ.hooks.before.push(papers); NZ.hooks.after.push(wash, enliven); }

  /* поза екраном малюнки завмирають, щоб не гріти телефон */
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('still', !e.isIntersecting)), { rootMargin: '100px' });
  const rest = sel => io && document.querySelectorAll(sel).forEach(el => io.observe(el));
  window.INK = { poster, hatch, ART, LIVE, paper, rest };
})();
