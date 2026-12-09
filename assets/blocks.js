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
  function heat(cells, { years, color, fmt, ink, months = ['с','л','б','к','т','ч','л','с','в','ж','л','г'] }) {
    const head = `<span></span>${months.map(m => `<span class="mh">${m}</span>`).join('')}`;
    const body = years.map(y => `<span class="yl">${y}</span>` + months.map((_, i) => {
      const k = `${y}-${String(i + 1).padStart(2, '0')}`, v = cells[k];
      return v == null ? '<span class="c empty"></span>' : `<span class="c" style="background:${color(v)}${ink ? `;color:${ink(v)}` : ''}" title="${k}: ${fmt(v)}">${fmt(v)}</span>`;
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
  function spark(values, { color = '#5ab0ff', h = 90, labels = [] } = {}) {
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
  function steps(rows, { fmt = v => v, color = '#e3b14f' } = {}) {
    const mx = Math.max(...rows.map(r => r.v));
    return `<div class="steps">${rows.map((r, i) => `${i ? '<span class="arr">→</span>' : ''}<div class="st${r.dim ? ' dim' : ''}" style="--c:${r.c || color}">
      <b>${r.txt ?? fmt(r.v)}</b><div class="col"><i style="height:${r.v / mx * 100}%"></i></div><span>${r.l}</span></div>`).join('')}</div>`;
  }

  // Батарейка: скільки лишилося від початкового запасу. marks — попередні рівні (тонкі риски з підписами).
  function battery(v, max, { label = '', color = '#e6a23c', marks = [] } = {}) {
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
    ctx.save(); ctx.strokeStyle = o.color || '#7d879b'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(a.left, py); ctx.lineTo(a.right, py); ctx.stroke();
    if (o.label) { ctx.setLineDash([]); ctx.font = '500 11px JetBrains Mono, monospace'; ctx.fillStyle = o.color || '#a9b2c3';
      ctx.textBaseline = 'bottom'; ctx.fillText(o.label, a.left + 6, py - 4); }
    ctx.restore();
  } };

  window.PB = { more, dots, heat, diverge, spark, steps, big, battery, refLine };
})();
