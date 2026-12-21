// Ранкове зведення Генштабу прямо з його Telegram-каналу (публічна сторінка t.me/s/…).
// Навіщо: Генштаб публікує втрати о ~6:30 за Києвом, а архів russianwarship.rip
// інколи підхоплює їх лише після 8-ї. Щоб о 8:00 на сайті вже були сьогоднішні цифри,
// update-data.mjs бере сьогоднішній день звідси — і лише якщо цифри зійшлися з учорашнім
// зведенням (див. checkAgainst). Наступний запуск перезапише їх тими самими цифрами з архіву.

export const CHANNEL_URL = 'https://t.me/s/GeneralStaffZSU';

// Підпис у зведенні → ключ, як в архіві russianwarship.rip
const LABELS = [
  ['Особовий склад', 'personnel_units'],
  ['Танки', 'tanks'],
  ['Бойові броньовані машини', 'armoured_fighting_vehicles'],
  ['Артилерійські системи', 'artillery_systems'],
  ['РСЗВ', 'mlrs'],
  ['Засоби ППО', 'aa_warfare_systems'],
  ['Літаки', 'planes'],
  ['Гелікоптери', 'helicopters'],
  ['Наземні робототехнічні комплекси', 'atgm_srbm_systems'], // в архіві лишилася стара назва ключа
  ['БпЛА оперативно-тактичного рівня', 'uav_systems'],
  ['Крилаті ракети', 'cruise_missiles'],
  ['Кораблі та катери', 'warships_cutters'],
  ['Підводні човни', 'submarines'],
  ['Автомобільна техніка та автоцистерни', 'vehicles_fuel_tanks'],
  ['Спеціальна техніка', 'special_military_equip'],
];
const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

const pad = n => String(n).padStart(2, '0');
const num = s => Number(s.replace(/[\s\u00a0\u202f]/g, ''));

/* Сьогоднішня дата за Києвом, YYYY-MM-DD (з урахуванням літнього часу) */
export function kyivToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(now);
}

const decode = s => s
  .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* Текст одного зведення → { date, stats, increase } або null, якщо це не зведення втрат */
export function parseSummary(text) {
  const t = text.replace(/[\u00a0\u202f]/g, ' ');
  const d = t.match(/бойові втрати противника[\s\S]{0,120}?станом на\s+(\d{1,2})\s+([а-яіїєґ']+)\s+(\d{4})/i);
  if (!d) return null;
  const m = MONTHS.indexOf(d[2].toLowerCase());
  if (m < 0) return null;
  const date = `${d[3]}-${pad(m + 1)}-${pad(+d[1])}`;
  const stats = {}, increase = {};
  for (const [label, key] of LABELS) {
    // «Танки: 12 568 (+1)», «Особовий склад:\n * близько 1 698 574 (+1 950) осіб»
    const r = t.match(new RegExp(label + '[^\\d\\n]*(?:\\n[^\\d\\n]*)?(\\d[\\d ]*)(?:\\(\\+\\s*(\\d[\\d ]*)\\))?'));
    if (!r) return null;
    stats[key] = num(r[1]);
    increase[key] = r[2] ? num(r[2]) : 0;
  }
  return { date, stats, increase };
}

/* Усі зведення втрат зі сторінки каналу (найновіше — останнє) */
export function parseChannel(html) {
  const out = [];
  for (const m of html.matchAll(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/g)) {
    const s = parseSummary(decode(m[1]));
    if (s) out.push(s);
  }
  return out;
}

export async function fetchChannel(ua) {
  const r = await fetch(CHANNEL_URL, { headers: { 'User-Agent': ua, 'Accept-Language': 'uk' } });
  if (!r.ok) throw new Error(`${CHANNEL_URL}: HTTP ${r.status}`);
  return parseChannel(await r.text());
}

/* Чи можна довіряти зведенню: попереднє зведення (prev, дата prevDate) мусить бути вчорашнім,
   і для кожного показника сьогодні = вчора + приріст у дужках. Повертає текст проблеми або null. */
export function checkAgainst(s, prev, prevDate) {
  const yest = new Date(Date.parse(s.date + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10);
  if (prevDate !== yest) return `попереднє зведення в архіві за ${prevDate}, а не за ${yest}`;
  for (const [label, key] of LABELS) {
    if (prev[key] == null) continue;   // показника не було в архіві — нема з чим звіряти
    if (s.stats[key] !== prev[key] + s.increase[key]) {
      return `${label}: ${s.stats[key]} ≠ ${prev[key]} + ${s.increase[key]}`;
    }
  }
  return null;
}
