// Головні цифри (assets/headlines.js) поза браузером: для тестів і тексту дня.
// Підставляє window з data/*.js так, як їх бачить сторінка.
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
export const DATA_FILES = ['data/data.js', 'data/npz.js', 'data/recruit.js', 'data/tyl.js', 'data/nbu.js', 'data/wallet.js'];

export function loadData() {
  const window = {};
  for (const f of DATA_FILES) vm.runInNewContext(read(f), { window });
  return window;
}

/* mutate(w) — змінити копію даних перед розрахунком (для тестів) */
export function headlines(mutate = () => {}) {
  const w = structuredClone(loadData());
  mutate(w);
  const ctx = { window: w, document: { documentElement: { style: { setProperty() {} } } }, Date, Math, Intl };
  vm.runInNewContext(read('assets/years.js'), ctx);
  vm.runInNewContext(read('assets/headlines.js'), ctx);
  return w.PEREMOGIUM_HEADLINES;
}
