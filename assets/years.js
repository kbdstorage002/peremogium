// Роки Перемогіуму: з 2022-го до останнього року в даних (новий рік з'являється сам 1 січня).
// Кольори років задаються тут, щоб усі сторінки фарбували той самий рік однаково.
// Підключати в <head> після data/data.js (якщо сторінка його використовує).
(() => {
  // Палітра «Газети»: колір прив'язаний до віку року, а не до номера. Найсвіжіший рік завжди чорнильно-синій,
  // попередній — вохра, далі теракота, лаванда, шавлія; ще старіші — приглушені тони з EXTRA.
  // Так «поточний рік = синій» на всіх сторінках і в 2027-му, і далі.
  const BY_AGE = ['#1f4fd1', '#c08a1a', '#c2643f', '#8a6fb0', '#5f8f6e'];
  const EXTRA = ['#7f9a5a', '#b5677d', '#4f8fa3', '#9a7a52'];
  const kyivYear = new Date(Date.now() + 2 * 3600e3).getUTCFullYear();
  const D = window.PEREMOGIUM_DATA;
  const latest = D?.years?.length ? Math.max(...D.years) : kyivYear;
  const color = y => { const age = latest - y; return age >= 0 && age < BY_AGE.length ? BY_AGE[age] : EXTRA[Math.abs(age - BY_AGE.length) % EXTRA.length]; };
  const all = [];
  for (let y = 2022; y <= latest; y++) all.push(y);
  const root = document.documentElement;
  for (const y of all) root.style.setProperty('--y' + y, color(y));
  // Сторінки «рік проти попереднього»: з 2026 проти 2025 до останнього року, новіші — першими.
  const pairs = all.filter(y => y >= 2026).reverse();
  window.PEREMOGIUM_YEARS = { all, latest, color, pairs };
})();
