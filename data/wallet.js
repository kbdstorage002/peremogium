// «Гаманець рф»: скільки ще протягне бюджет рф. Оновлюється вручну раз на місяць.
// Нафтогазові доходи — у data/manual.json (вони вже на головній і сторінці року), сторінка бере їх з data/data.js.
// Сайт ЦБ рф (cbr.ru) не відповідає на запити з-за кордону, тож ставку й інфляцію теж вписуємо вручну.
//
// Як оновлювати (разом з нафтогазом, 5–12 числа):
//   • fnb.liquid — Мінфін рф публікує обсяг ФНБ на 1-ше число місяця (зазвичай 7–10 числа);
//   • deficit — попередня оцінка виконання бюджету за місяці з початку року (Мінфін рф, ~10 числа);
//   • inflation — Росстат за місяць (~середина наступного місяця), keyRate — після засідання ЦБ.
window.WALLET_DATA = {
  asOf: '2026-12-07',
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
    ],
    liquidPctGdp: 1.5,          // на 1 листопада 2026
    total: 13.055,              // увесь ФНБ на 1 листопада 2026, трлн ₽
    totalPctGdp: 5.6,
    asOf: '1 листопада 2026',
  },

  // Дефіцит федерального бюджету, трлн ₽
  deficit: {
    period: 'січ–жов',
    ytd: { 2025: 4.19, 2026: 5.234 },
    ytdPctGdp: { 2025: 1.9, 2026: 2.3 },
    year2025: { v: 5.645, pctGdp: 2.6, planOriginal: 1.173, planOriginalPctGdp: 0.5 },
    expected2026PctGdp: 3.2,     // очікування Мінфіну рф на весь 2026 рік
    revenueYtdChangePct: 10.8, spendingYtdChangePct: 13.4,
    oilGasYtdChangePct: -14.1, nonOilYtdChangePct: 19.1,
  },

  // Ключова ставка ЦБ рф, % річних
  keyRate: {
    now: 14, lastDecision: '23 жовтня 2026 — без змін, удруге поспіль', next: '18 грудня 2026',
    peak: 21, peakWhen: 'жовтень 2024 — червень 2025',
    forecast2027: '12,5–13,5',
  },

  // Інфляція в рф, % до того самого місяця торік (Росстат); ціль ЦБ — 4%
  inflation: {
    last: { m: 'жовтень 2026', v: 6.87 }, prevMonth: { m: 'вересень 2026', v: 6.35 },
    estimate: { m: 'на 30 листопада', v: 7.26, who: 'Мінекономрозвитку рф' },
    target: 4,
  },

  sources: [
    { title: 'Interfax: ФНБ у жовтні 2026 — 13,055 трлн ₽, ліквідна частина 1,5% ВВП', url: 'https://www.interfax.ru/business/1127888' },
    { title: 'The Moscow Times: ліквідні резерви рф у жовтні скоротилися до 1,5% ВВП', url: 'https://ru.themoscowtimes.com/2026/11/09/likvidnye-rezervy-rf-sokratilis-v-oktyabre-do-15-vvp-a210829' },
    { title: 'Interfax: ліквідні активи ФНБ на початок 2026 — 4,085 трлн ₽', url: 'https://www.interfax.ru/business/1068516' },
    { title: 'The Moscow Times: ліквідна частина ФНБ у 2024-му скоротилася на третину (2022 — 8,43 трлн)', url: 'https://ru.themoscowtimes.com/2025/01/16/likvidnaya-chast-fnb-rf-sokratilas-v-24g-esche-na-tret-a152482' },
    { title: 'Ведомости: дефіцит бюджету за 10 місяців 2026 — 5,2 трлн ₽', url: 'https://www.vedomosti.ru/economics/news/2026/11/10/1244181-defitsit-byudzheta' },
    { title: 'ПРАЙМ: дефіцит за січень–жовтень 2026 — 2,3% ВВП', url: 'https://1prime.ru/20261110/minfin-875083477.html' },
    { title: 'The Moscow Times: дефіцит за січень–жовтень 2025 — 4,2 трлн ₽, 1,9% ВВП', url: 'https://ru.themoscowtimes.com/2025/11/11/defitsit-byudzheta-rf-za-yanvar-oktyabr-sostavil-42-trln-rubley-ili-19-vvp-minfin-a179714' },
    { title: 'The Moscow Times: 2025 рік — рекордний дефіцит 5,65 трлн ₽', url: 'https://ru.themoscowtimes.com/2026/01/19/byudzhet-rf-zavershil-2025g-s-rekordnym-defitsitom-565-trln-r-a184859' },
    { title: 'Фонтанка: очікуваний дефіцит 2026 року — оцінка Мінфіну', url: 'https://www.fontanka.ru/2026/11/10/76756944/' },
    { title: 'РБК: ЦБ удруге поспіль зберіг ставку 14%', url: 'https://www.rbc.ru/finances/23/10/2026/6ad9c2b70c9f3ab561c8f2ad' },
    { title: 'Эксперт: річна інфляція в рф у жовтні 2026 — 6,87%', url: 'https://expert.ru/news/godovaya-inflyatsiya-v-rossii-v-oktyabre-sostavila-687' },
  ],
};
