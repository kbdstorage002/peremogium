// «Наш тил»: чи працює наш бік. Дані, які не тягнуться автоматично, оновлюються вручну.
// Курс, інфляція й резерви — автоматично з НБУ (data/nbu.js, scripts/update-nbu.mjs).
//
// Три види цифр, як і на інших сторінках:
//   fact     — опубліковано в джерелі як є (звіт ВАКС, НАБУ, Держстат, АМПУ);
//   estimate — оцінка дослідників чи громадських організацій (Kiel Institute, TI Ukraine);
//   derived  — наш розрахунок із чужих цифр.
//
// Як оновлювати:
//   • ВАКС — після «Аналізу здійснення судочинства» (court.gov.ua/hcac, двічі на рік: лютий і серпень);
//   • НАБУ і САП — після піврічного звіту (лютий і серпень);
//   • ВВП — після оцінки Держстату (приблизно через 5 тижнів після кварталу);
//   • порти — щомісяця, дані АМПУ;
//   • Kiel — після кожного випуску Ukraine Support Tracker (раз на 1–2 місяці).
window.TYL_DATA = {
  asOf: '2026-12-29',
  refresh: { every: 'раз на 1–2 місяці', maxDays: 75 },   // мітка свіжості на сторінці й нагадування в Actions

  // ================= Антикорупційний лічильник =================
  hacc: {
    // Вироки ВАКС за календарний рік (обвинувальні + виправдувальні). Звіти ВАКС, TI Ukraine.
    verdicts: {
      2023: { total: 65, guilty: 61, acquit: 4, kind: 'fact' },
      2024: { total: 77, guilty: 68, acquit: 9, kind: 'fact' },
      2025: { total: 109, kind: 'fact', note: 'найбільше за всю історію суду' },
    },
    // Перше півріччя: порівняння однакових періодів
    h1: { 2025: 52, 2026: 65, convicted2026: 82, acquitted2026: 8 },
    // Поточний рік до публікації звіту ВАКС: підрахунок журналістів, тому окремо від verdicts
    ytd: { year: 2026, total: 131, plea: 61, acquit: 7, asOf: '21 грудня', who: '«Главком»', kind: 'estimate' },
    // З вересня 2019 по вересень 2026
    sinceStart: { verdicts: 431, guilty: 398, acquit: 33, persons: 601, plea: 211, asOf: 'вересень 2026' },
    // Справи, що чекають розгляду (залишок на кінець періоду)
    backlog: [
      { label: '2019', v: 149 },
      { label: '2025', v: 327 },
      { label: 'I пів. 2026', v: 322 },
    ],
    // Позови про цивільну конфіскацію необґрунтованих активів (TI Ukraine)
    civilConfiscation: { 2023: 7, 2024: 16, 2025: 45 },
    civilConfiscationTotal: { persons: 48, uah: 230e6 },
    plea12m: { now: 72, before: 58, shareNow: 62, shareBefore: 66 },   // вироки за угодами за 12 міс. до 30.06.2026
    statuteFreed: { before: 13, now: 22 },                              // звільнені через строки давності, рік до року
    realTermsInPleaCases: 3,
    topConvicted: ['Роман Насіров (ексголова ДФС)', 'Всеволод Князєв (ексголова Верховного Суду)', 'Микола Чаус (екссуддя)', 'Анатолій Гунько (нардеп)', 'Дмитро Сус (експрокурор ГПУ)'],
  },
  nabu: {
    period: 'I півріччя 2026',
    investigations: 360,
    suspects: 107,
    indictments: 56,
    indictedPersons: 106,
    mps: 4,                          // нардепів серед обвинувачених, чиї справи пішли до суду
    finalVerdicts: 55,
    finalPersons: 76,
    effectUAH: 2.06e9,               // «економічний ефект» за звітом НАБУ — сума різнорідна, див. «Чесно»
  },

  // ================= Економіка =================
  // Реальний ВВП, % до того самого кварталу торік (оперативна оцінка Держстату, може уточнюватися)
  gdp: [
    { q: 'I кв. 2025', v: 0.9 },
    { q: 'II кв. 2025', v: 0.8 },
    { q: 'III кв. 2025', v: 2.1 },
    { q: 'IV кв. 2025', v: 3.0 },
    { q: 'I кв. 2026', v: -0.6 },
    { q: 'II кв. 2026', v: 0.4 },
    { q: 'III кв. 2026', v: -0.8 },
  ],
  gdpYear: { 2025: 1.8 },
  gdpNote: 'III кв. 2026 — уточнена оцінка Держстату від 10 грудня 2026 (спершу було −0,7%). II кв. 2026 у різних публікаціях 0,4% і 0,6%.',

  // Морські порти (АМПУ)
  ports: {
    h1: { 2026: 42.4, changePct: 6 },                    // млн т, січень–червень; % — до січня–червня 2025
    grainH1_2026: 23.6, grainH1ChangePct: 20,
    corridorTotal: 200, corridorSince: 'серпень 2023', corridorAsOf: 'червень 2026',   // млн т через порти Великої Одеси
    attacksEveryDays: 5,
  },

  // ================= Підтримка партнерів (Kiel Institute, Ukraine Support Tracker) =================
  aid: {
    release: 'Випуск 32, дані на 31 жовтня 2026',
    total: 400,          // млрд €, виділено (allocated) з січня 2022: військова + фінансова + гуманітарна
    military: 196,       // млрд € з них — військова
    prevRelease: { label: 'на 31 серпня 2026', total: 383 },
    sepOctUpPct: 66,     // виділення у вересні–жовтні 2026 проти тих самих місяців 2025, у реальних цінах (≈ «на дві третини»)
    energyRecord: 1.5,   // млрд € на енергосистему — рекорд за два місяці перед зимою
    chooseOwnWeapons: 'Понад половину військової допомоги у 2026-му Україна обирала сама — купівля, а не те, що лишилося на складах.',
  },

  sources: [
    { title: 'ВАКС: Аналіз здійснення судочинства у 2024 році', url: 'https://court.gov.ua/storage/portal/hcac/statistics/analyses/justice_2024.pdf' },
    { title: 'ВАКС: Аналіз здійснення судочинства у I півріччі 2026 року', url: 'https://court.gov.ua/storage/portal/hcac/statistics/analyses/justice_2026_1.pdf' },
    { title: 'ZN.ua, А. Боровик (TI Ukraine): «ВАКС набирає темп» — 7 років суду, угоди, строки давності', url: 'https://zn.ua/ukr/anticorruption/vaks-nabiraje-temp-shcho-dopomozhe-zakripiti-prohres.html' },
    { title: 'Українська правда: ВАКСу — сім років', url: 'https://www.pravda.com.ua/columns/2026/09/05/8051776/' },
    { title: 'НАБУ і САП: підсумки I півріччя 2026 (переказ звіту)', url: 'https://www.okremadumka.com/2026/08/10/%D0%BD%D0%B0%D0%B1%D1%83-%D1%96-%D1%81%D0%B0%D0%BF-%D0%BF%D1%96%D0%B4%D0%B1%D0%B8%D0%BB%D0%B8-%D0%BF%D1%96%D0%B4%D1%81%D1%83%D0%BC%D0%BA%D0%B8-%D0%BF%D0%B5%D1%80%D1%88%D0%BE%D0%B3%D0%BE-%D0%BF%D1%96/' },
    { title: 'Forbes.ua: ВВП України в IV кварталі 2025 зріс на 3,0% (Держстат)', url: 'https://forbes.ua/news/vvp-ukraini-u-chetvertomu-kvartali-2025-roku-zris-na-30-derzhstat-04022026-36064' },
    { title: 'Forbes.ua: ВВП у III кварталі 2025 зріс на 2,1% (Держстат)', url: 'https://forbes.ua/news/realniy-vvp-ukraini-zris-na-21-u-tretomu-kvartali-za-9-misyatsiv-na-13-10122025-34747' },
    { title: 'Інтерфакс-Україна: ВВП у II кварталі 2025 — 0,8%', url: 'https://interfax.com.ua/news/economic/1106055.html' },
    { title: 'Інтерфакс-Україна: ВВП у III кварталі 2026 — уточнено до −0,8% (Держстат)', url: 'https://interfax.com.ua/news/economic/1250476.html' },
    { title: 'Главком: 131 вирок ВАКС у 2026 році станом на 21 грудня', url: 'https://glavcom.ua/country/criminal/polovina-virokiv-za-uhodami-i-bez-realnikh-posadok-koho-i-jak-sudiv-antikoruptsijnij-sud-u-2026-rotsi-1164433.html' },
    { title: 'Forbes.ua: порти за пів року збільшили перевалку на 6% — 42,4 млн т (АМПУ)', url: 'https://forbes.ua/news/ukrainski-porti-za-piv-roku-zbilshili-obsyagi-obrobki-vantazhiv-na-6-do-424-mln-tonn-popri-ataki-rf-16072026-40493' },
    { title: 'Interfax-Україна: морським коридором з 2023 року перевезено 200 млн т', url: 'https://interfax.com.ua/news/economic/1173605.html' },
    { title: 'Kiel Institute: Ukraine Support Tracker', url: 'https://www.kielinstitut.de/research/topics/war-against-ukraine/ukraine-support-tracker/' },
    { title: 'Kiel Institute: військова допомога — Україна сама обирає більшість озброєння', url: 'https://www.kielinstitut.de/media/news/ukraine-support-tracker-military-aid-ukraine-now-chooses-most-of-the-weapons-it-receives/' },
  ],
};
