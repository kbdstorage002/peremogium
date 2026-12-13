// Закріплене меню: коли основне меню сторінки прокручене за верхній край,
// згори з'являється тонка смужка з логотипом і тими самими вкладками.
// Вкладки беруться з <nav class="tabs"> сторінки, тож нові розділи додаються лише туди.
(() => {
  const nav = document.querySelector('nav.tabs');
  if (!nav) return;

  // «Фронт» — одна вкладка на три погляди на ті самі дані (рік проти попереднього, рік проти всієї війни, календар).
  // На цих сторінках під меню з'являється перемикач. Пари років будуються з даних (assets/years.js):
  // у 2027-му з'явиться «2027 проти 2026», а «2026 проти 2025» залишиться поруч.
  const Y = window.PEREMOGIUM_YEARS;
  const page = location.pathname.split('/').pop() || 'index.html';
  const FRONT = ['year.html', 'war.html', 'calendar.html'];
  const front = nav.querySelector('a[href="year.html"]');
  if (front && FRONT.includes(page)) {
    front.classList.add('on');
    const pairs = Y?.pairs?.length ? Y.pairs : [new Date().getFullYear()];
    const qy = +new URLSearchParams(location.search).get('y') || pairs[0];
    const subs = [
      ...pairs.map((y, i) => ({ href: i === 0 ? 'year.html' : 'year.html?y=' + y, text: `${y} проти ${y - 1}`, on: page === 'year.html' && y === qy })),
      { href: 'war.html', text: `${window.PEREMOGIUM_WAR_YEAR ?? Y?.latest ?? pairs[0]} проти всієї війни`, on: page === 'war.html' },
      { href: 'calendar.html', text: 'Календар втрат', on: page === 'calendar.html' },
    ];
    nav.insertAdjacentHTML('afterend', `<nav class="subtabs" aria-label="Фронт: оберіть погляд">${subs.map(s =>
      `<a href="${s.href}"${s.on ? ' class="on" aria-current="page"' : ''}>${s.text}</a>`).join('')}</nav>`);
  }

  // Підтримка проєкту: посилання в хедері (після «Експеримент…») і рядок у футері.
  // Адреса тут єдина — коли запрацює Монобаза, міняємо лише SUPPORT.
  const SUPPORT = { url: 'https://send.monobank.ua/jar/6nbs82CfwP', name: 'банку monobank' };
  const supportLink = (text, cls) =>
    `<a class="${cls}" href="${SUPPORT.url}" target="_blank" rel="noopener">${text}</a>`;
  document.querySelector('.brand-row .pill')?.insertAdjacentHTML('beforeend',
    supportLink('<img class="support-ico" src="assets/monobank.svg" alt="" width="16" height="16">Підтримати проєкт', 'support-link'));
  // На мобілці замість рядка під плашкою — кнопка-контур праворуч від логотипа (ховається на десктопі в nav.css)
  document.querySelector('.brand-row .logo')?.insertAdjacentHTML('afterend',
    supportLink('<img class="support-ico" src="assets/monobank.svg" alt="" width="16" height="16">Підтримати', 'support-btn'));
  // nav.js підключається останнім, тож текст футера сторінка вже записала
  document.getElementById('footer')?.insertAdjacentHTML('beforeend',
    `<p class="support-note">Перемогіум — некомерційний проєкт без реклами. Якщо він вам корисний, можна підтримати його через ${supportLink(SUPPORT.name, '')}. ` +
    `Ці гроші йдуть на сайт, а не на ЗСУ: армії краще донатити перевіреним фондам.</p>`);

  // Кнопка «Мене накрило» — на кожній сторінці, поруч із плашкою «Експеримент»
  const row = nav.closest('.brand-row');
  // На головній вона вже є в блоці «Велика картина» — другу не ставимо
  if (row && page !== 'nakrylo.html' && !document.querySelector('.verdict:not([hidden])')) {
    row.querySelector('.pill')?.insertAdjacentHTML('afterend', '<a class="calm-btn" href="nakrylo.html">Мене накрило <span aria-hidden="true">→</span></a>');
  } else {
    // Без кнопки третя колонка сітки порожня, але проміжок перед нею лишається — плашка не доходить до краю лінії
    row?.classList.add('no-calm');
  }

  // На мобілці «Мене накрило» не в шапці, а плаваючою кнопкою знизу: з'являється разом із закріпленим меню
  let calmFloat = null;
  if (page !== 'nakrylo.html') {
    calmFloat = document.createElement('a');
    calmFloat.className = 'calm-float';
    calmFloat.href = 'nakrylo.html';
    calmFloat.innerHTML = 'Мене накрило <span aria-hidden="true">→</span>';
    document.body.appendChild(calmFloat);
  }

  const bar = document.createElement('div');
  bar.className = 'stickybar';
  bar.setAttribute('aria-hidden', 'true'); // для читачів екрана вже є основне меню
  const logo = document.querySelector('.logo svg');
  bar.innerHTML = `<div class="stickybar-in">
      <a class="stickybar-logo" href="./" tabindex="-1"><span class="word">${logo ? logo.outerHTML : 'Перемогіум'}</span><img class="mark" src="assets/favicon.svg" alt=""></a>
      <div class="stickybar-tabs"></div>
      <a class="stickybar-support" href="${SUPPORT.url}" target="_blank" rel="noopener" tabindex="-1"><img class="support-ico" src="assets/monobank.svg" alt="" width="16" height="16"><span>Підтримати<span class="long"> проєкт</span></span></a>
    </div>`;
  const tabs = bar.querySelector('.stickybar-tabs');
  nav.querySelectorAll('a').forEach(a => {
    const c = a.cloneNode(true);
    c.tabIndex = -1;
    c.removeAttribute('aria-current');
    tabs.appendChild(c);
  });
  document.body.appendChild(bar);

  // Активна вкладка завжди в полі зору, навіть якщо розділів багато і смужка прокручується вбік
  const showActive = () => {
    const on = tabs.querySelector('a.on');
    if (on) tabs.scrollLeft = on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;
  };

  // Тінь-підказка «є ще вкладки» з того боку, куди можна прокрутити
  const edges = () => {
    bar.classList.toggle('more-left', tabs.scrollLeft > 4);
    bar.classList.toggle('more-right', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
  };
  tabs.addEventListener('scroll', edges, { passive: true });
  addEventListener('resize', edges);

  new IntersectionObserver(([e]) => {
    const show = !e.isIntersecting && e.boundingClientRect.top < 0;
    bar.classList.toggle('show', show);
    calmFloat?.classList.toggle('show', show);
    if (show) { showActive(); edges(); }
  }).observe(nav);
})();
