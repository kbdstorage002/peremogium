// Спільні візуальні блоки розділів (v2): висновок → візуалізація → 1–2 речення → «нюанси».
// Кожна функція повертає HTML-рядок; стилі — у assets/section.css («Блоки v2»).
(() => {
  const esc = s => String(s);

  // Згорнуті нюанси: деталі й застереження, які не мають заважати головній думці.
  const more = (html, label = 'Нюанси') => `<details class="more"><summary>${label}</summary><div>${html}</div></details>`;

  // Крапкова діаграма: кожна крапка — одна одиниця (вирок, удар…), згруповані по 10.
  // rows: [{ l: 'мітка', v: число, c: 'колір', dim: bool }]
  function dots(rows) {
    return `<div class="dots">${rows.map(r => {
      const full = Math.floor(r.v / 10), rest = r.v % 10;
      const ten = n => `<span class="ten">${'<i></i>'.repeat(n)}</span>`;
      return `<div class="dotrow${r.dim ? ' dim' : ''}" style="color:${r.c}"><span>${esc(r.l)}</span>
        <div class="ds">${Array.from({ length: full }, () => ten(10)).join('')}${rest ? ten(rest) : ''}</div><b>${r.v}</b></div>`;
    }).join('')}</div>`;
  }

  // Теплокарта «рік × місяць». cells: { 'YYYY-MM': число }, color(v) → css-колір, fmt(v) → текст, ink(v) → колір тексту (необов'язково).
  // Колір цифр на кольоровому тлі: білий на темному, чорнило на світлому — за відносною яскравістю тла (WCAG)
  const _cx = document.createElement('canvas').getContext('2d');
  function inkOn(bg) {
    _cx.fillStyle = '#000'; _cx.fillStyle = bg;
    const m = String(_cx.fillStyle).match(/^#(..)(..)(..)$/) || String(_cx.fillStyle).match(/(\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return '#17191e';
    const ch = (x, hex) => { const v = (hex ? parseInt(x, 16) : +x) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const hex = m[0][0] === '#', L = .2126 * ch(m[1], hex) + .7152 * ch(m[2], hex) + .0722 * ch(m[3], hex);
    // контраст із білим vs із чорнилом (#17191e, L≈.01): що більший, той і беремо
    return (1.05 / (L + .05)) >= ((L + .05) / .06) ? '#fff' : '#17191e';
  }
  function heat(cells, { years, color, fmt, months = ['с','л','б','к','т','ч','л','с','в','ж','л','г'] }) {
    const head = `<span></span>${months.map(m => `<span class="mh">${m}</span>`).join('')}`;
    const body = years.map(y => `<span class="yl">${y}</span>` + months.map((_, i) => {
      const k = `${y}-${String(i + 1).padStart(2, '0')}`, v = cells[k];
      return v == null ? '<span class="c empty"></span>' : `<span class="c" style="background:${color(v)};color:${inkOn(color(v))}" title="${k}: ${fmt(v)}">${fmt(v)}</span>`;
    }).join('')).join('');
    return `<div class="heat">${head}${body}</div>`;
  }

  // Розбіжні стовпці навколо нуля. rows: [{ l, v }], min/max — межі шкали.
  function diverge(rows, { min, max, fmt, pos = 'var(--good)', neg = 'var(--warn)' }) {
    const span = max - min, z = -min / span * 100;
    return `<div class="dv" style="--z:${z}%">${rows.map(r => {
      const w = Math.abs(r.v) / span * 100, left = r.v >= 0 ? z : z - w;
      return `<div class="dvr"><span>${esc(r.l)}</span><div class="ax"><i style="left:${left}%;width:${w}%;background:${r.v >= 0 ? pos : neg}"></i></div><b style="color:${r.v >= 0 ? pos : neg}">${fmt(r.v)}</b></div>`;
    }).join('')}</div>`;
  }

  // Міні-графік (sparkline) як SVG. values — масив чисел.
  function spark(values, { color = '#1f4fd1', h = 90, labels = [] } = {}) {
    const w = 300, pad = 4, mn = Math.min(...values), mx = Math.max(...values), n = values.length - 1;
    const x = i => pad + i / n * (w - 2 * pad), y = v => pad + (1 - (v - mn) / (mx - mn || 1)) * (h - 2 * pad);
    const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="${x(0)},${h} ${pts} ${x(n)},${h}" fill="${color}" opacity=".10"/>
      <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    </svg>${labels.length ? `<div class="spark-x">${labels.map(l => `<span>${l}</span>`).join('')}</div>` : ''}`;
  }

  // Сходинки значень: коротка послідовність «було → стало» (2–4 точки), висота — пропорційна значенню.
  // rows: [{ l, v, txt, c, dim }]
  function steps(rows, { fmt = v => v, color = '#1f4fd1' } = {}) {
    const mx = Math.max(...rows.map(r => r.v));
    return `<div class="steps">${rows.map((r, i) => `${i ? '<span class="arr">→</span>' : ''}<div class="st${r.dim ? ' dim' : ''}" style="--c:${r.c || color}">
      <b>${r.txt ?? fmt(r.v)}</b><div class="col"><i style="height:${r.v / mx * 100}%"></i></div><span>${r.l}</span></div>`).join('')}</div>`;
  }

  // Батарейка: скільки лишилося від початкового запасу. marks — попередні рівні (тонкі риски з підписами).
  function battery(v, max, { label = '', color = '#a8741a', marks = [] } = {}) {
    const p = v / max * 100;
    return `<div class="batt"><div class="batt-body"><i style="width:${p}%;background:${color}"></i>
      ${marks.map(m => `<em style="left:${m.v / max * 100}%"><span>${m.l}</span></em>`).join('')}
      <b>${label}</b></div><div class="batt-cap"></div></div>`;
  }

  // Великий показник: число, підпис, рядок порівнянь.
  const big = (val, unit, vs = []) => `<div class="bignum">${val}<small>${unit}</small></div>${vs.length ? `<div class="vs">${vs.map(v => `<span>${v}</span>`).join('')}</div>` : ''}`;

  // Горизонтальна опорна лінія для Chart.js: options.plugins.refLine = { y, label, color }
  const refLine = { id: 'refLine', afterDatasetsDraw(chart, _, o) {
    if (o?.y == null) return;
    const { ctx, chartArea: a, scales: { y } } = chart, py = y.getPixelForValue(o.y);
    ctx.save(); ctx.strokeStyle = o.color || '#6c6f76'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(a.left, py); ctx.lineTo(a.right, py); ctx.stroke();
    if (o.label) { ctx.setLineDash([]); ctx.font = '500 11px Inter, system-ui, sans-serif'; ctx.fillStyle = o.color || '#4a4e57';
      ctx.textBaseline = 'bottom'; ctx.fillText(o.label, a.left + 6, py - 4); }
    ctx.restore();
  } };

  // Шкала «Газети» для інфляції та подібних «чим більше, тим гірше»: прив'язана до цілі.
  // До цілі — спокійна бірюза, вище — пісок → вохра → теракота → бордо. Повертає { bg, ink }.
  const RAMP_STOPS = goal => [[0, '#5e9e8c'], [goal, '#cfe0d4'], [goal * 1.4, '#ecdcae'], [goal * 2, '#e3ad5b'], [goal * 3, '#cd6f43'], [goal * 4.2, '#a43b33'], [goal * 5.4, '#6e1f2a']];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function rampColor(v, { goal = 5 } = {}) {
    const S = RAMP_STOPS(goal);
    for (let k = 1; k < S.length; k++) {
      const [v0, c0] = S[k - 1], [v1, c1] = S[k];
      if (v <= v1 || k === S.length - 1) {
        const t = Math.max(0, Math.min(1, (v - v0) / (v1 - v0))), a = hex(c0), b = hex(c1);
        const rgb = a.map((x, n) => Math.round(x + (b[n] - x) * t));
        return { bg: `rgb(${rgb})`, ink: (rgb[0] * .3 + rgb[1] * .59 + rgb[2] * .11) < 140 ? '#fbf8f2' : '#2a2c31' };
      }
    }
  }
  // Легенда до шкали: смужка з поділками, ціль позначено чорнилом
  function rampKey({ goal = 5, max = 27, label = `ціль ${goal}%`, ticks = [10, 15, 20] } = {}) {
    const S = RAMP_STOPS(goal).filter(([v]) => v <= max), pos = v => Math.min(100, v / max * 100);
    const grad = S.map(([v, c]) => `${c} ${pos(v)}%`).join(', ');
    return `<div class="ramp-key"><div class="ramp" style="background:linear-gradient(90deg, ${grad})"></div><div class="ticks">
      <span style="left:0">0</span><span class="goal" style="left:${pos(goal)}%">${label}</span>
      ${ticks.filter(t => t < max).map(t => `<span style="left:${pos(t)}%">${t}</span>`).join('')}<span style="left:100%">${max}%</span></div></div>`;
  }

  window.PB = { inkOn, more, dots, heat, diverge, spark, steps, big, battery, refLine, rampColor, rampKey };
})();
