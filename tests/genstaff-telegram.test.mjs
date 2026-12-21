// Розбір ранкового зведення Генштабу з Telegram (scripts/lib/genstaff-telegram.mjs).
// Нічого не качає з мережі: зразок — справжній пост за 21.12.2026 у тому вигляді, як його віддає t.me/s/.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { parseChannel, parseSummary, checkAgainst, kyivToday } from '../scripts/lib/genstaff-telegram.mjs';

const POST = `Загальні бойові втрати противника від початку повномасштабного вторгнення станом на <br/>21 грудня 2026 року<br/><br/>Особовий склад:<br/> * близько 1&nbsp;698&nbsp;574 (+1 950) осіб<br/><br/>Озброєння та військова техніка:<br/> * Танки: 12 568 (+1)<br/> * Бойові броньовані машини: 26 372 (+6)<br/> * Артилерійські системи: 53 832 (+25)<br/> * РСЗВ: 2 362 (+1)<br/> * Засоби ППО: 1 822 (+2)<br/> * Літаки: 457<br/> * Гелікоптери: 356<br/><br/>Безпілотні системи та ракети:<br/> * Наземні робототехнічні комплекси: 3 413 (+5)<br/> * БпЛА оперативно-тактичного рівня: 650 874 (+972)<br/> * Крилаті ракети: 5 360<br/><br/>Морська техніка:<br/> * Кораблі та катери: 36<br/> * Підводні човни: 2<br/><br/>Техніка забезпечення:<br/> * Автомобільна техніка та автоцистерни: 192 683 (+353)<br/> * Спеціальна техніка: 5 051 (+5)<br/><br/>У дужках зазначено втрати за минулу добу.`;
const PAGE = `<div class="tgme_widget_message_text js-message_text" dir="auto">Оперативна інформація станом на 08.00 21.12.2026</div>
<div class="tgme_widget_message_text js-message_text" dir="auto">${POST}</div>`;

// Ті самі цифри в архіві russianwarship.rip
const ARCHIVE_21 = { personnel_units: 1698574, tanks: 12568, armoured_fighting_vehicles: 26372, artillery_systems: 53832, mlrs: 2362, aa_warfare_systems: 1822, planes: 457, helicopters: 356, atgm_srbm_systems: 3413, uav_systems: 650874, cruise_missiles: 5360, warships_cutters: 36, submarines: 2, vehicles_fuel_tanks: 192683, special_military_equip: 5051 };
const ARCHIVE_20 = { ...ARCHIVE_21, personnel_units: 1696624, tanks: 12567, armoured_fighting_vehicles: 26366, artillery_systems: 53807, mlrs: 2361, aa_warfare_systems: 1820, atgm_srbm_systems: 3408, uav_systems: 649902, vehicles_fuel_tanks: 192330, special_military_equip: 5046 };

test('зі сторінки каналу береться лише зведення втрат, цифри як в архіві', () => {
  const list = parseChannel(PAGE);
  assert.equal(list.length, 1);
  assert.equal(list[0].date, '2026-12-21');
  assert.deepEqual(list[0].stats, ARCHIVE_21);
  assert.equal(list[0].increase.personnel_units, 1950);
  assert.equal(list[0].increase.planes, 0);
});

test('звірка з учорашнім зведенням', () => {
  const s = parseSummary(POST.replace(/<br\/>/g, '\n').replace(/&nbsp;/g, ' '));
  assert.equal(checkAgainst(s, ARCHIVE_20, '2026-12-20'), null);
  assert.match(checkAgainst(s, { ...ARCHIVE_20, tanks: 12560 }, '2026-12-20'), /Танки/);
  assert.match(checkAgainst(s, ARCHIVE_20, '2026-12-19'), /не за 2026-12-20/);
});

test('пост без якогось показника не приймається', () => {
  assert.equal(parseSummary(POST.replace(/ \* РСЗВ[^<]*<br\/>/, '').replace(/<br\/>/g, '\n')), null);
});

test('дата за Києвом, а не за UTC', () => {
  assert.equal(kyivToday(new Date('2026-12-21T22:30:00Z')), '2026-12-22');   // 00:30 за Києвом
  assert.equal(kyivToday(new Date('2026-07-01T21:30:00Z')), '2026-07-02');   // літній час, UTC+3
});
