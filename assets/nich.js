// «Нічна зміна» — спільна частина всіх сторінок: шапка, футер, тема, підказки, примітиви SVG-графіків,
// поява графіків під час прокрутки, «набігання» цифр, типограф і сітка за клавішею G.
// Сторінка описує графіки через NZ.chart(селектор, функція) і наприкінці викликає NZ.done().
(() => {
  const root = document.documentElement;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ================= Довідники й формати ================= */
  const MON = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
  const MONF = ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'];
  const GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  const LOC = ['січні', 'лютому', 'березні', 'квітні', 'травні', 'червні', 'липні', 'серпні', 'вересні', 'жовтні', 'листопаді', 'грудні'];
  const nf = (v, d = 0) => (+v).toLocaleString('uk-UA', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length;
  const plural = (n, [one, few, many]) => { n = Math.abs(Math.round(n)) % 100; const d = n % 10; return n > 10 && n < 20 ? many : d === 1 ? one : d >= 2 && d <= 4 ? few : many; };
  const dateUA = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${GEN[m - 1]} ${y}`; };
  const dateShort = iso => { const [y, m, d] = iso.split('-').map(Number); return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`; };
  /* «у N раза більше» / «на N% більше» / «на N% менше» — завжди з базою, без голого × */
  const ratio = (a, b) => { const k = a / b; return k >= 1.95 ? `у ${nf(k, 1)} раза більше` : k >= 1 ? `на ${Math.round((k - 1) * 100)}% більше` : `на ${Math.round((1 - k) * 100)}% менше`; };

  /* ================= Тема ================= */
  const savedTheme = (() => { try { return localStorage.getItem('pm-theme'); } catch { return null; } })();
  root.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';

  /* ================= Кольори з CSS ================= */
  const C = {};
  const rgb = s => { s = s.trim(); if (s[0] === '#') { let h = s.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); return h.match(/../g).map(x => parseInt(x, 16)); } return (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); };
  const mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v * k + rgb(b)[i] * (1 - k)).toString(16).padStart(2, '0')).join('');
  function readC(el = root) {
    const cs = getComputedStyle(el), g = n => cs.getPropertyValue('--' + n).trim();
    ['ink', 'ink2', 'ink3', 'grid', 'axis', 'card', 'card2', 'stroke', 'stroke2', 'prev', 'blue', 'orange', 'lime', 'yellow', 'pink', 'violet', 'green', 'red', 'bg', 'on'].forEach(k => C[k] = g(k));
  }

  /* ================= Примітиви SVG ================= */
  const f1 = n => Math.round(n * 10) / 10;
  const open = (W, H, aria) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">`;
  const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.fs || 12}" font-weight="${o.fw || 500}" fill="${o.fill || C.ink2}" text-anchor="${o.a || 'start'}"${o.cls ? ` class="${o.cls}"` : ''}${o.halo ? ` stroke="${o.halo}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"` : ''}>${esc(s)}</text>`;
  const L = (x1, y1, x2, y2, c, o = {}) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${o.w || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
  /* вертикальний стовпчик від базової лінії; заокруглений лише дальній від неї кінець */
  function vbar(x, yb, ye, w, r = 3) {
    const h = Math.abs(ye - yb); if (h < .5) return '';
    r = Math.min(r, h, w / 2); const s = ye < yb ? 1 : -1;
    return `M${f1(x)},${f1(yb)}V${f1(ye + s * r)}Q${f1(x)},${f1(ye)} ${f1(x + r)},${f1(ye)}H${f1(x + w - r)}Q${f1(x + w)},${f1(ye)} ${f1(x + w)},${f1(ye + s * r)}V${f1(yb)}Z`;
  }
  function hbar(x, y, w, h, r = 4) { if (w < .5) return ''; r = Math.min(r, w, h / 2); return `M${f1(x)},${f1(y)}H${f1(x + w - r)}Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)}V${f1(y + h - r)}Q${f1(x + w)},${f1(y + h)} ${f1(x + w - r)},${f1(y + h)}H${f1(x)}Z`; }
  const poly = (pts, c, o = {}) => pts.length < 2 ? '' : `<path class="${o.cls ?? (o.dash ? 'fade' : 'ln')}"${o.dash ? '' : ' pathLength="1"'} d="M${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${o.w || 2}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
  /* підпис-виноска: крапка на значенні, коротка лінія, текст з «ореолом» кольору картки */
  function note(x, y, lines, o = {}) {
    const dx = o.dx ?? 0, dy = o.dy ?? -28, a = o.a || 'middle', c = o.c || C.ink;
    let s = `<g class="fade">`;
    if (o.dot !== false) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="${c}" stroke="${C.card}" stroke-width="2"/>`;
    s += L(x, y + (dy < 0 ? -6 : 6), x + dx, y + dy + (dy < 0 ? 4 : -14), c, { op: .6 });
    lines.forEach((t, i) => s += T(x + dx + (a === 'start' ? 4 : a === 'end' ? -4 : 0), y + dy - (lines.length - 1 - i) * 15, t, { fs: i === 0 ? 13 : 12, fw: i === 0 ? 700 : 500, fill: i === 0 ? C.ink : C.ink2, a, halo: C.card }));
    return s + '</g>';
  }
  const hit = (x, y, w, h, html) => `<rect class="hit" x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(1, w))}" height="${f1(h)}" rx="4" data-tip="${esc(html)}"/>`;
  /* частка фарби в клітинці теплокарти: без середини, де ні темний, ні світлий підпис не читається */
  const tone = k => k > .5 ? .66 + (k - .5) * .68 : k * .56;
  const tw = (s, fs) => String(s).length * fs * .56;
  const tipRow = (c, v, name, line) => `<div><span class="k" style="background:${c};${line ? 'height:2px;width:12px;vertical-align:3px' : ''}"></span><b>${v}</b> ${name}</div>`;
  const tipH = s => `<div class="h">${esc(s)}</div>`;
  /* «круглі» поділки осі */
  function ticks(max, n = 4) {
    const raw = max / n, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= raw);
    const cnt = Math.max(1, Math.ceil(max / st - 1e-9));   // вісь закінчується на першій поділці над максимумом
    return { step: st, max: st * cnt, list: Array.from({ length: cnt + 1 }, (_, i) => i * st) };
  }
  /* ковзне середнє за k точок */
  const ma = (a, k = 3, skip = () => false) => a.map((_, i) => i < k - 1 || skip(i) ? null : mean(a.slice(i - k + 1, i + 1)));
  /* лінійний тренд (найменші квадрати) */
  function linreg(ys) { const xs = ys.map((_, i) => i), mx = mean(xs), my = mean(ys); const k = sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / sum(xs.map(x => (x - mx) ** 2)); return { k, b: my - k * mx }; }

  /* ================= Шапка й футер ================= */
  const LOGO = `<svg viewBox="6.5 -76.7 903.9 78.4" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.50-75L87.80-75L87.80 0L64.50 0L64.50-54.40L29.80-54.40L29.80 0L6.50 0L6.50-75ZM129.20-45.70L170.30-45.70L170.30-29.30L129.20-29.30L127.40-18.60L173.80-18.60L173.80 0L102.70 0L108.30-37.50L102.70-75L173.30-75L173.30-56.40L127.40-56.40L129.20-45.70ZM189.10-75L232.00-75Q241.80-75 248.85-71.70Q255.90-68.40 259.60-62.45Q263.30-56.50 263.30-48.40L263.30-48.40Q263.30-40.40 259.60-34.40Q255.90-28.40 248.85-25.10Q241.80-21.80 232.00-21.80L232.00-21.80L212.40-21.80L212.40 0L189.10 0L189.10-75ZM212.40-56.60L212.40-40.20L230.50-40.20Q234.90-40.20 237.35-42.40Q239.80-44.60 239.80-48.40L239.80-48.40Q239.80-52.40 237.35-54.50Q234.90-56.60 230.50-56.60L230.50-56.60L212.40-56.60ZM300-45.70L341.10-45.70L341.10-29.30L300-29.30L298.20-18.60L344.60-18.60L344.60 0L273.50 0L279.10-37.50L273.50-75L344.10-75L344.10-56.40L298.20-56.40L300-45.70ZM436.50-75L472.50-75L472.50 0L450.30 0L450.30-54.70L427.80 0L404.60 0L382.00-54.60L382.00 0L359.90 0L359.90-75L395.80-75L416.20-23.10L436.50-75ZM531.40 1.70L531.40 1.70Q517.90 1.70 507.75-3.20Q497.60-8.10 491.95-16.90Q486.30-25.70 486.30-37.50L486.30-37.50Q486.30-49.30 491.95-58.10Q497.60-66.90 507.75-71.80Q517.90-76.70 531.40-76.70L531.40-76.70Q544.90-76.70 555.05-71.80Q565.20-66.90 570.85-58.10Q576.50-49.30 576.50-37.50L576.50-37.50Q576.50-25.70 570.85-16.90Q565.20-8.10 555.05-3.20Q544.90 1.70 531.40 1.70ZM531.40-19L531.40-19Q538.10-19 542.95-21.25Q547.80-23.50 550.40-27.65Q553-31.80 553-37.50L553-37.50Q553-43.20 550.40-47.35Q547.80-51.50 542.95-53.75Q538.10-56 531.40-56L531.40-56Q524.70-56 519.85-53.75Q515-51.50 512.40-47.35Q509.80-43.20 509.80-37.50L509.80-37.50Q509.80-31.80 512.40-27.65Q515-23.50 519.85-21.25Q524.70-19 531.40-19ZM590.40-75L648.90-75L648.90-54.30L613.70-54.30L613.70 0L590.40 0L590.40-75ZM661.40 0L661.40-75L684.70-75L684.70 0L661.40 0ZM744.60 0L719.50 0L728.90-16.50L695.30-75L720.90-75L741.70-38.50L762.30-75L787.40-75L744.60 0ZM874.40-75L910.40-75L910.40 0L888.20 0L888.20-54.70L865.70 0L842.50 0L819.90-54.60L819.90 0L797.80 0L797.80-75L833.70-75L854.10-23.10L874.40-75Z"/></svg>`;
  const NAV = [['./', 'Головна'], ['korotko.html', 'Коротко'], ['year.html', 'Фронт'], ['tyl.html', 'Наш тил'], ['vpershe.html', 'Вперше'], ['npz.html', 'НПЗдець'], ['mist.html', 'Міст'], ['recruit.html', 'срекрутинг'], ['wallet.html', 'Гаманець рф']];
  const SUPPORT = { url: 'https://send.monobank.ua/jar/6nbs82CfwP', name: 'банку monobank' };
  const page = location.pathname.split('/').pop() || 'index.html';
  const FRONT = ['year.html', 'war.html', 'calendar.html'];
  const isOn = href => href === './' ? page === 'index.html' || page === '' : href === page || (href === 'year.html' && FRONT.includes(page));
  const navHTML = NAV.map(([h, t]) => `<a href="${h}"${isOn(h) ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('');

  const head = $('header.top');
  if (head) head.innerHTML = `<div class="wrap">
      <div class="brand"><span data-cu-home></span><a class="logo" href="./" aria-label="Перемогіум — на головну">${LOGO}</a></div>
      <nav class="nav" aria-label="Розділи">${navHTML}</nav>
      <div class="tr">
        <a class="tbtn sup" href="${SUPPORT.url}" target="_blank" rel="noopener" title="Підтримати проєкт"><img src="assets/monobank.svg" alt="" width="16" height="16"><span>Підтримати</span></a>
        <button class="tbtn th" id="theme" type="button" aria-label="Змінити тему" title="Змінити тему"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg><span>${root.dataset.theme === 'light' ? 'Темна тема' : 'Світла тема'}</span></button>
      </div>
    </div>
    <nav class="mnav" aria-label="Розділи">${navHTML}</nav>`;

  /* кнопку «на головну» (/home.js, defer) переносимо з кута сторінки до логотипа */
  const seatHome = () => { const b = $('.cu-home'), slot = $('[data-cu-home]'); if (b && slot && !slot.contains(b)) slot.append(b); };
  if (document.readyState === 'complete') seatHome(); else { document.addEventListener('DOMContentLoaded', seatHome); addEventListener('load', seatHome); }

  /* підвкладки «Фронту»: пари років будуються з даних (assets/years.js) */
  const sub = $('[data-subtabs]');
  if (sub && FRONT.includes(page)) {
    const Y = window.PEREMOGIUM_YEARS, pairs = Y?.pairs?.length ? Y.pairs : [new Date().getFullYear()];
    const qy = +new URLSearchParams(location.search).get('y') || pairs[0];
    sub.innerHTML = [
      ...pairs.map((y, i) => [i === 0 ? 'year.html' : 'year.html?y=' + y, `${y} проти ${y - 1}`, page === 'year.html' && y === qy]),
      ['war.html', `${window.PEREMOGIUM_WAR_YEAR ?? Y?.latest ?? pairs[0]} проти всієї війни`, page === 'war.html'],
      ['calendar.html', 'Календар втрат', page === 'calendar.html'],
    ].map(([h, t, on]) => `<a href="${h}"${on ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('');
  }

  const foot = $('footer.foot');
  function renderFoot(o = {}) {
    if (!foot) return;
    foot.innerHTML = `<div class="wrap g12">
      <div class="flogo">${LOGO}<p>Некомерційний проєкт без реклами. Експеримент, не офіційне джерело.</p></div>
      <div class="fsrc"><b>Джерела</b><p>${o.src || 'Генштаб ЗСУ, DeepState, Мінфін рф, Вікіпедія, ВАКС, НБУ, оцінки Я. Клюге. Посилання — у розділах.'}</p>${o.asOf ? `<p>Дані на ${o.asOf}, ${o.refresh ? `оновлюються вручну: ${esc(o.refresh.every)}` : 'оновлюються щодня'}.</p>` : ''}</div>
      <div class="fsup"><b>Підтримати</b><p>Якщо Перемогіум вам корисний, можна підтримати його через <a href="${SUPPORT.url}" target="_blank" rel="noopener">${SUPPORT.name}</a>. Ці гроші йдуть на сайт, а не на ЗСУ: армії краще донатити перевіреним фондам.</p></div>
    </div>`;
  }

  /* ================= Живий лічильник (на «Коротко»; смужку сьогоднішнього дня малює й головна) ================= */
  const P = window.PEREMOGIUM_DATA?.personnel;
  const perSec = P?.daily?.values?.length ? P.daily.values.at(-1) / 86400 : 0;
  const kyivSec = () => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()); const g = k => +p.find(x => x.type === k).value; return g('hour') * 3600 + g('minute') * 60 + g('second'); };
  const liveNow = () => Math.floor(kyivSec() * perSec);
  if (perSec) {
    $$('.live').forEach(e => e.hidden = false);
    const step = () => $$('[data-tick]').forEach(e => e.textContent = nf(liveNow()));
    step(); setInterval(step, 1000);
  }

  /* ================= Підказка ================= */
  const tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { tip.style.opacity = 0; return; }
    tip.innerHTML = t.getAttribute('data-tip');
    tip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 14) + 'px'; tip.style.opacity = 1;
  });
  document.addEventListener('scroll', () => tip.style.opacity = 0, { passive: true });

  /* ================= Графіки: реєстр і перемальовування ================= */
  const charts = [], hooks = { before: [], after: [] };   // before — сторінка вже все записала; after(el) — графік щойно намальовано
  const chart = (sel, fn) => charts.push([sel, fn]);
  function renderCharts() {
    readC();
    // кольори беремо з самого елемента: на плакаті (assets/ink.js) вони інші, ніж на сторінці
    charts.forEach(([sel, fn]) => $$(sel).forEach(el => { if (el.clientWidth) { readC(el); fn(el); hooks.after.forEach(f => f(el)); } }));
    readC();
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(renderCharts, 120); });

  /* поява під час прокрутки */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  const animIO = reduce ? null : new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); animIO.unobserve(e.target); } }), { threshold: .2 });
  const observeAnim = (scope = document) => scope.querySelectorAll('.anim:not(.in)').forEach(e => reduce ? e.classList.add('in') : animIO.observe(e));
  /* великі цифри «набігають» */
  const countIO = reduce ? null : new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; countIO.unobserve(e.target);
    // міняємо лише перший текстовий вузол із цифрами — підписи <small> поруч лишаються
    const w = document.createTreeWalker(e.target, NodeFilter.SHOW_TEXT); let node; while ((node = w.nextNode()) && !/\d/.test(node.nodeValue));
    if (!node) return;
    const raw = node.nodeValue, m = raw.match(/\d[\d\s\u00a0]*(,\d+)?/); if (!m) return;
    const target = parseFloat(m[0].replace(/[\s\u00a0]/g, '').replace(',', '.')), d = m[1] ? m[1].length - 1 : 0, t0 = performance.now();
    const f = now => { const k = Math.min(1, (now - t0) / 900), v = target * (1 - Math.pow(1 - k, 3)); node.nodeValue = raw.replace(m[0], nf(v, d)); if (k < 1) requestAnimationFrame(f); else node.nodeValue = raw; };
    requestAnimationFrame(f);
  }), { threshold: .6 });
  const observeCount = (scope = document) => countIO && scope.querySelectorAll('[data-count]').forEach(el => countIO.observe(el));

  /* стрічка плиток на мобілці: крапки-індикатор */
  function facts() {
    $$('.facts').forEach(f => {
      const dots = f.nextElementSibling?.classList.contains('dots') ? f.nextElementSibling : null; if (!dots) return;
      const tiles = [...f.children]; dots.innerHTML = tiles.map(() => '<i></i>').join('');
      const mark = () => { const w = tiles[0].offsetWidth + 12, k = Math.round(f.scrollLeft / w); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); };
      f.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); mark();
    });
  }

  /* ================= Типограф: нерозривні пробіли ================= */
  function typograph(scope = document.body) {
    const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('script,style,svg,button,textarea') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const ns = []; while (w.nextNode()) ns.push(w.currentNode);
    ns.forEach(n => n.nodeValue = n.nodeValue
      .replace(/(^|[\s(«])(у|в|і|й|з|а|та|не|до|по|на|за|що|як|ще|чи|бо|от|із|зі|від|без|для|про|під|над|при|рф)\s/giu, '$1$2\u00a0')
      .replace(/(\d)\s(?=\d{3}(\D|$))/g, '$1\u00a0')
      .replace(/(\d)\s(?=(км|%|₽|\$|трлн|млрд|млн|тис|раза|разів|осіб|свинособак|влучан|удар|завод|вирок|контракт|т\b))/g, '$1\u00a0')
      .replace(/(^|\s)(I|II)\s(?=пів)/g, '$1$2\u00a0')
      .replace(/(\d)-(?=[а-яіїєґ])/g, '$1\u2011')
      .replace(/\s—\s/g, '\u00a0— '));
  }

  /* ================= Тема й сітка ================= */
  document.addEventListener('click', e => {
    if (!e.target.closest('#theme')) return;
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('pm-theme', root.dataset.theme); } catch {}
    $('#theme span').textContent = root.dataset.theme === 'light' ? 'Темна тема' : 'Світла тема';
    renderCharts(); dispatchEvent(new Event('nz-theme'));
  });
  const gov = document.createElement('div'); gov.className = 'gridov'; gov.setAttribute('aria-hidden', 'true');
  gov.innerHTML = `<div class="wrap"><div class="g12">${'<i></i>'.repeat(12)}</div></div>`; document.body.appendChild(gov);
  document.addEventListener('keydown', e => { if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName)) document.body.classList.toggle('show-grid'); });

  /* ================= Свіжість ручних даних ================= */
  /* Сторінкам, які оновлюються вручну, чесно показуємо, коли це було востаннє (refresh у файлі даних). */
  const daysSince = iso => Math.floor((Date.now() - new Date(iso + 'T12:00:00Z')) / 864e5);
  function freshness(o) {
    const r = o.refresh, iso = o.asOfISO; if (!r || !iso) return;
    const n = daysSince(iso), stale = r.maxDays && n > r.maxDays;
    const ago = n <= 0 ? 'сьогодні' : n === 1 ? 'вчора' : `${n} ${plural(n, ['день', 'дні', 'днів'])} тому`;
    const el = document.createElement('p'); el.className = 'fresh' + (stale ? ' stale' : '');
    el.innerHTML = `<i></i>Оновлюємо вручну, ${esc(r.every)}. Востаннє — ${dateUA(iso)} (${ago})${stale ? '. Можливо, вже є новіші цифри — ми їх перевіряємо' : ''}.`;
    const at = $('.phead .lede'); at && at.after(el);
  }

  /* ================= Завершення: сторінка все записала ================= */
  function done(o = {}) {
    renderFoot(o);
    freshness(o);
    typograph();
    hooks.before.forEach(f => f());
    renderCharts();
    observeAnim(); observeCount(); facts();
    document.fonts && document.fonts.ready.then(renderCharts);
  }

  /* міні-порівняння для плиток: дві-три смужки з підписами (rows: [{l, v, on}]) */
  function pair(el, rows, fmt, o = {}) {
    const W = el.clientWidth, acc = getComputedStyle(el).color, soft = mix(acc, C.card, .32), bh = o.bh || 22, gap = 12;
    const lw = o.lw || Math.max(...rows.map(r => tw(r.l, 12))) + 12, vw = Math.max(...rows.map(r => tw(fmt(r.v), 14))) + 12, bw = Math.max(20, W - lw - vw);
    const H = rows.length * bh + (rows.length - 1) * gap + 8, max = o.max || Math.max(...rows.map(r => Math.abs(r.v)), 1e-9);
    let s = open(W, H, o.aria || rows.map(r => r.l + ': ' + fmt(r.v)).join(', ')) + '<g class="gl">';
    rows.forEach((r, i) => { const y = 4 + i * (bh + gap); s += `<path d="${hbar(lw, y, Math.max(3, Math.abs(r.v) / max * bw), bh, 5)}" fill="${r.on ? acc : soft}"/>`; });
    s += '</g>';
    rows.forEach((r, i) => { const y = 4 + i * (bh + gap), w = Math.max(3, Math.abs(r.v) / max * bw); s += T(0, y + bh / 2 + 4, r.l, { fs: 12, fw: 600, fill: r.on ? C.ink : C.ink2 }) + T(lw + w + 8, y + bh / 2 + 5, fmt(r.v), { fs: 14, fw: 700, fill: r.on ? C.ink : C.ink2 }); });
    return s + '</svg>';
  }

  window.NZ = { hooks, pair, $, $$, MON, MONF, GEN, LOC, nf, esc, sum, mean, plural, dateUA, dateShort, ratio, C, readC, mix, f1, open, T, L, vbar, hbar, poly, note, hit, tw, tipRow, tipH, ticks, ma, tone, linreg, chart, renderCharts, observeAnim, observeCount, typograph, done, liveNow, page };
})();
