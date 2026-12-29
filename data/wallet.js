// «Гаманець рф»: скільки ще протягне бюджет рф. Оновлюється вручну раз на місяць.
// Нафтогазові доходи — у data/manual.json (вони вже на головній і сторінці року), сторінка бере їх з data/data.js.
// Сайт ЦБ рф (cbr.ru) не відповідає на запити з-за кордону, тож ставку й інфляцію теж вписуємо вручну.
//
// Як оновлювати (разом з нафтогазом, 5–12 числа):
//   • fnb.liquid — Мінфін рф публікує обсяг ФНБ на 1-ше число місяця (зазвичай 7–10 числа);
//   • deficit — попередня оцінка виконання бюджету за місяці з початку року (Мінфін рф, ~10 числа);
//   • inflation — Росстат за місяць (~середина наступного місяця), keyRate — після засідання ЦБ.
window.WALLET_DATA = {
  asOf: '2026-12-29',
  refresh: { every: 'раз на місяць', maxDays: 40 },   // мітка свіжості на сторінці й нагадування в Actions
  cur: 2026,
  prev: 2025,

  // Ліквідна частина Фонду національного добробуту («подушка»): гроші на рахунках у ЦБ — юані, золото, рублі.
  // трлн ₽ на 1-ше число. Решта ФНБ — акції, облігації, депозити: швидко витратити їх не можна.
  fnb: {
    liquid: [
      { d: '2022-01-01', v: 8.43, label: 'січ 2022' },
      { d: '2024-01-01', v: 5.8, label: 'січ 2024' },
      { d: '2025-01-01', v: 3.81, label: 'січ 2025' },
      { d: '2026-01-01', v: 4.085, label: 'січ 2026' },
      { d: '2026-10-01', v: 3.8, label: 'жов 2026' },
      { d: '2026-11-01', v: 3.578, label: 'лис 2026' },
      { d: '2026-12-01', v: 3.484, label: 'гру 2026' },
    ],
    liquidPctGdp: 1.5,          // на 1 грудня 2026
    total: 12.889,              // увесь ФНБ на 1 грудня 2026, трлн ₽
    totalPctGdp: 5.5,
    asOf: '1 грудня 2026',
    // Обіцянка, а не факт: у ряд liquid не додаємо, доки Мінфін рф не опублікує обсяг на 1 січня 2027
    expected: { v: 4.4, when: 'на кінець 2026-го', who: 'міністр фінансів рф', said: '28 грудня' },
  },

  // Дефіцит федерального бюджету, трлн ₽
  deficit: {
    period: 'січ–лис',
    ytd: { 2025: 4.276, 2026: 4.721 },
    ytdPctGdp: { 2025: 2.0, 2026: 2.0 },
    year2025: { v: 5.645, pctGdp: 2.6, planOriginal: 1.173, planOriginalPctGdp: 0.5 },
    expected2026PctGdp: 2.7,     // Силуанов, 28.12.2026 (у вересні чекали 3,2%)
    expected2026Text: '2,7% ВВП (оцінка на 28 грудня)',
    revenueYtdChangePct: 12.3, spendingYtdChangePct: 12.9,
    oilGasYtdChangePct: -10.2, nonOilYtdChangePct: 19.6,
  },

  // Ключова ставка ЦБ рф, % річних
  keyRate: {
    now: 14, lastDecision: '18 грудня 2026 — без змін, утретє поспіль; ЦБ допустив підвищення', next: '12 лютого 2027',
    peak: 21, peakWhen: 'жовтень 2024 — червень 2025',
    forecast2027: '12,5–13,5',
  },

  // Інфляція в рф, % до того самого місяця торік (Росстат); ціль ЦБ — 4%
  inflation: {
    last: { m: 'листопад 2026', v: 7.29 }, prevMonth: { m: 'жовтень 2026', v: 6.87 },
    estimate: { m: 'на 21 грудня', v: 7.82, who: 'Мінекономрозвитку рф' },
    target: 4,
  },

  sources: [
    { title: 'Interfax: ФНБ на 1 грудня 2026 — 12,89 трлн ₽, ліквідна частина 3,484 трлн', url: 'https://www.interfax.ru/business/1134036' },
    { title: 'The Moscow Times: ліквідні резерви рф трохи скоротилися в листопаді', url: 'https://ru.themoscowtimes.com/2026/12/08/likvidnye-rezervy-rf-nemnogo-sokratilis-v-noyabre-a813832' },
    { title: 'Interfax: ліквідні активи ФНБ на початок 2026 — 4,085 трлн ₽', url: 'https://www.interfax.ru/business/1068516' },
    { title: 'The Moscow Times: ліквідна частина ФНБ у 2024-му скоротилася на третину (2022 — 8,43 трлн)', url: 'https://ru.themoscowtimes.com/2025/01/16/likvidnaya-chast-fnb-rf-sokratilas-v-24g-esche-na-tret-a152482' },
    { title: 'ПРАЙМ: дефіцит за січень–листопад 2026 — 4,721 трлн ₽', url: 'https://1prime.ru/20261211/defitsit-875952554.html' },
    { title: 'Мінфін рф: попередня оцінка виконання бюджету за січень–листопад 2026', url: 'https://minfin.gov.ru/ru/press-center/?id_4=40820-predvaritelnaya_otsenka_ispolneniya_federalnogo_byudzheta_za_yanvar-noyabr_2026_goda' },
    { title: 'Interfax: дефіцит за січень–листопад 2025 — 4,276 трлн ₽, 2% ВВП', url: 'https://www.interfax.ru/business/1062212' },
    { title: 'The Moscow Times: 2025 рік — рекордний дефіцит 5,65 трлн ₽', url: 'https://ru.themoscowtimes.com/2026/01/19/byudzhet-rf-zavershil-2025g-s-rekordnym-defitsitom-565-trln-r-a184859' },
    { title: 'ПРАЙМ: дефіцит 2026 року очікують на рівні 2,7% ВВП (28.12.2026)', url: 'https://1prime.ru/20261228/siluanov-876427454.html' },
    { title: 'РИА Новости: ліквідна частина ФНБ на кінець року — 4,4 трлн ₽, очікування (28.12.2026)', url: 'https://ria.ru/20261228/fnb-2142039535.html' },
    { title: 'RB.ru: ЦБ утретє поспіль зберіг ставку 14% і допустив підвищення', url: 'https://rb.ru/news/bank-rossii-tretij-raz-podryad-sohranil-klyuchevuyu-stavku-na-urovne-14-regulyator-dopustil-eyo-dalnejshee-povyshenie/' },
    { title: 'Банк Росії: календар рішень щодо ключової ставки', url: 'https://www.cbr.ru/DKP/cal_mp/' },
    { title: 'Interfax: інфляція в рф у листопаді 2026 — 7,29% річних', url: 'https://www.interfax.ru/business/1136080' },
    { title: 'Frank Media: річна інфляція на 21 грудня 2026 — 7,82%', url: 'https://frankmedia.ru/323359' },
  ],
};
