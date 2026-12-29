// Головні цифри Перемогіуму: по одній на розділ, щодня з тих самих даних, що й сторінки.
// Спільні для головної (речення-висновок), «Мене накрило» (крок за кроком) і картинок для сторіз (share.html).
//
// Підключати після data/*.js, які потрібні (кожен необов'язковий: чого немає — того розділу й не буде).
// Результат: window.PEREMOGIUM_HEADLINES = { list, byId, verdict, verdictFrom: pick?.id, asOf }.
//
// Кожна цифра: { id, section, href, big, unit, text, tone, color, src }
//   tone: 'good' — на нашу користь; 'honest' — правда, яка не тішить (показуємо однаково).
//   Усі цифри правдиві; з кількох чесних порівнянь беремо найбільш наочне, база завжди названа в тексті.
(() => {
  const D = window.PEREMOGIUM_DATA, NPZ = window.NPZ_DATA, RC = window.RECRUIT_DATA,
    TY = window.TYL_DATA, NB = window.NBU_DATA, WL = window.WALLET_DATA;
  const MGEN = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
  const MLOC = ['січні','лютому','березні','квітні','травні','червні','липні','серпні','вересні','жовтні','листопаді','грудні'];
  const sp = n => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
  const dec = (n, d = 1) => n.toFixed(d).replace('.', ',');
  const sum = a => a.reduce((s, x) => s + (x ?? 0), 0);
  const plural = (n, [one, few, many]) => { n = Math.abs(Math.round(n)) % 100; const d = n % 10; return n > 10 && n < 20 ? many : d === 1 ? one : d >= 2 && d <= 4 ? few : many; };
  const times = r => r >= 10 ? `у ${Math.round(r)} ${plural(r, ['раз', 'рази', 'разів'])}` : `у ${dec(r)} раза`;
  const dim = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const dm = iso => { const d = new Date(iso.slice(0, 10) + 'T00:00:00Z'); return `${d.getUTCDate()} ${MGEN[d.getUTCMonth()]}`; };
  const list = [];
  const add = h => h && list.push(h);
  const C = { front: '#1f4fd1', npz: '#c2643f', rec: '#a43b33', oil: '#8a6fb0', wallet: '#8a6fb0', tyl: '#2e7d4f', aid: '#c08a1a' };

  let CUR = new Date(Date.now() + 2 * 3600e3).getUTCFullYear(), PREV = CUR - 1;

  // ================= ФРОНТ (Генштаб ЗСУ, DeepState) =================
  if (D) {
    const years = window.PEREMOGIUM_YEARS?.pairs || [CUR];
    CUR = years.find(y => D.personnel.monthly[y]?.length || D.personnel.partial?.[y]) ?? CUR;
    PREV = CUR - 1;
    const t0 = Date.parse(D.personnel.daily.start + 'T00:00:00Z');
    const daily = D.personnel.daily.values.map((v, i) => ({ d: new Date(t0 + i * 864e5).toISOString().slice(0, 10), v }));
    const dayVal = new Map(daily.map(x => [x.d, x.v]));
    const NF = Math.min(D.territory.monthly[CUR]?.length || 0, D.personnel.monthly[CUR]?.length || 0);
    const tp = D.territory.partial?.[CUR];
    const ppDays = []; for (let d = 1; d <= 31; d++) { const v = dayVal.get(`${CUR}-${String(NF + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`); if (v == null) break; ppDays.push(v); }
    const HAS_P = !!(tp && tp.month === NF + 1 && ppDays.length);

    // Ціна 1 км²: втрати рф ÷ захоплене (як на головній і сторінці всієї війни)
    const price = yr => {
      const pm = [...(D.personnel.monthly[yr] || [])], gm = [...(D.territory.gained?.[yr] || [])];
      if (yr === CUR) { pm.length = gm.length = NF; if (HAS_P) { pm.push(sum(ppDays)); gm.push(D.territory.partialGained?.[CUR]?.value ?? null); } }
      const g = sum(gm), p = sum(pm.map((v, m) => gm[m] == null ? 0 : v));
      return g > 0 ? p / g : null;
    };
    const pc = price(CUR), pp = price(PREV);
    if (pc && pp) add({
      id: 'price', section: 'Фронт', href: 'war.html', color: C.front, tone: pc > pp ? 'good' : 'honest', ratio: pc / pp,
      say: pc > pp ? `Цього року рф платить за кожен км² ${times(pc / pp)} дорожче, ніж торік.` : null,
      big: sp(pc), unit: 'свинособак за км²',
      text: pc > pp ? `Стільки рф втрачає вбитими й пораненими за кожен захоплений км² у ${CUR}-му — ${times(pc / pp)} більше, ніж торік (${sp(pp)}).`
        : `Стільки рф втрачає за кожен захоплений км² у ${CUR}-му. Торік — ${sp(pp)}.`,
      src: 'Генштаб ЗСУ, DeepState',
    });

    // Темп просування, км² на добу (чисте: захоплене мінус звільнене)
    const terr = y => D.territory.monthly[y] || [];
    const days = (y, n) => sum(Array.from({ length: n }, (_, m) => dim(y, m)));
    const curKm = sum(terr(CUR).slice(0, NF)) + (HAS_P ? tp.value : 0), curD = days(CUR, NF) + (HAS_P ? new Date(tp.asOf).getUTCDate() : 0);
    const NP = terr(PREV).length, prevKm = sum(terr(PREV)), prevD = days(PREV, NP);
    const rc = curKm / (curD || 1), rp = prevKm / (prevD || 1);
    if (curD && prevD) {
      if (rc < rp) add({
        id: 'pace', section: 'Фронт', href: 'year.html', color: C.front, tone: 'good',
        say: rc > 0 && rp / rc >= 1.3 ? `Цього року рф наступає ${times(rp / rc)} повільніше, ніж торік.` : rc <= 0 ? `Цього року сили оборони звільняють більше, ніж рф захоплює.` : null,
        big: dec(Math.max(rc, 0)), unit: 'км² на добу',
        text: `Так повільно просувається рф у ${CUR}-му (захоплене мінус звільнене). Торік було ${dec(rp)} км² на добу — ${rc <= 0 ? 'тепер вона загалом не просувається' : `тепер на ${Math.round((1 - rc / rp) * 100)}% повільніше`}.`,
        src: 'DeepState',
      });
      // Чесно: все одно просувається
      if (curKm > 0) add({
        id: 'honest-front', section: 'Фронт', href: 'year.html', color: '#a8741a', tone: 'honest',
        big: sp(curKm), unit: 'км²',
        text: `На стільки зросла окупована площа з початку ${CUR}-го (захоплене мінус звільнене). Повільніше, ніж торік, але це більше за площу Києва.`,
        src: 'DeepState',
      });
    }

    // Останній тиждень: звільнили більше, ніж втратили?
    const LW = D.territory.lastWeek;
    if (LW && LW.liberated > LW.gained && LW.liberated >= 5) add({
      id: 'week', section: 'Фронт', href: 'year.html', color: C.tyl, tone: 'good',
      say: `За останній тиждень сили оборони звільнили більше землі, ніж рф захопила.`,
      big: '+' + dec(LW.liberated - LW.gained), unit: 'км² на нашу користь',
      text: `За тиждень ${dm(LW.from)} – ${dm(LW.to)} сили оборони звільнили ${dec(LW.liberated)} км², а рф захопила ${dec(LW.gained)}.`,
      src: 'DeepState',
    });

    // Втрати рф з 1 січня проти того самого періоду торік
    const lossCur = sum(D.personnel.monthly[CUR] || []) + (D.personnel.partial?.[CUR]?.value || 0);
    const lastD = daily.at(-1).d, lyTo = `${PREV}${lastD.slice(4)}`;
    const lossPrevSame = sum(daily.filter(x => x.d >= `${PREV}-01-01` && x.d <= lyTo).map(x => x.v));
    if (lossCur && lossPrevSame) add({
      id: 'losses', section: 'Втрати рф', href: 'calendar.html', color: C.front, tone: lossCur >= lossPrevSame ? 'good' : 'honest',
      big: sp(lossCur), unit: 'свинособак з 1 січня',
      text: `Убиті й поранені військові рф з початку ${CUR}-го — ${lossCur >= lossPrevSame ? `на ${Math.round((lossCur / lossPrevSame - 1) * 100)}% більше` : `на ${Math.round((1 - lossCur / lossPrevSame) * 100)}% менше`}, ніж за той самий час торік. Від початку вторгнення — ${sp(D.personnel.totalSinceInvasion)}.`,
      src: 'Генштаб ЗСУ',
    });

    // Нафтогаз
    const OG = D.oilGas;
    if (OG?.year === CUR && OG.changePct) add({
      id: 'oil', section: 'Гаманець рф', href: 'wallet.html', color: C.oil, tone: OG.changePct < 0 ? 'good' : 'honest',
      say: OG.changePct <= -10 ? `Нафтогазові доходи рф упали на ${Math.abs(OG.changePct)}% проти торішніх.` : null,
      big: `${OG.changePct < 0 ? '−' : '+'}${Math.abs(OG.changePct)}%`, unit: 'нафтогазові доходи',
      text: `Стільки рф ${OG.changePct < 0 ? 'недоотримала' : 'отримала більше'} від нафти й газу за ${OG.period} ${CUR}-го проти торішнього. Мінфін рф урізав річний план з ${dec(OG.planOld, 2)} до ${dec(OG.planNew, 2)} трлн ₽.`,
      src: 'Мінфін рф',
    });
  }

  // Ручні ряди (НПЗ, набір, бюджет, ВАКС, порти) у січні ще показують минулий рік: рік беремо з самих даних.
  // «торік» — лише коли порівнюємо з роком перед поточним, інакше пишемо рік числом.
  const than = y => y === CUR - 1 ? 'торік' : `у ${y}-му`;

  // ================= НПЗдець =================
  if (NPZ?.strikes?.length) {
    const NY = Math.max(...NPZ.strikes.map(s => +s.date.slice(0, 4))), asOf = NPZ.asOf.startsWith(String(NY)) ? NPZ.asOf : `${NY}-12-31`;
    const s26 = NPZ.strikes.filter(s => s.date.startsWith(NY + '-') && s.date <= asOf);
    const s25 = NPZ.strikes.filter(s => s.date.startsWith(NY - 1 + '-') && s.date <= asOf.replace(/^\d{4}/, NY - 1));
    const plants = new Set(s26.map(s => s.id)).size;
    if (s26.length) add({
      id: 'npz', section: 'НПЗдець', href: 'npz.html', color: C.npz, tone: 'good',
      say: s25.length && s26.length / s25.length >= 1.2 ? `${NY === CUR ? 'Цього року дрони влучають' : `У ${NY}-му дрони влучали`} по НПЗ рф ${times(s26.length / s25.length)} частіше, ніж ${than(NY - 1)}.` : null,
      big: String(s26.length), unit: `${plural(s26.length, ['влучання', 'влучання', 'влучань'])} по НПЗ рф у ${NY}`,
      text: `${plants} ${plural(plants, ['завод', 'заводи', 'заводів'])} уражено ${NY === CUR ? 'цього року' : `у ${NY}-му`}${s25.length && s26.length > s25.length ? `, а влучань ${times(s26.length / s25.length)} більше, ніж за той самий час ${NY === CUR ? 'торік' : `${NY - 1}-го`}` : ''}.`,
      src: 'Вікіпедія, відкриті джерела',
    });
  }

  // ================= срекрутинг =================
  if (RC?.kluge && D) {
    const K = RC.kluge, c = RC.cur, p = RC.prev;
    const loss = y => sum((D.personnel.monthly[y] || []).slice(0, K.months));
    const cov = y => K['y' + y] / loss(y) * 100;
    if (loss(c) && loss(p)) add({
      id: 'recruit', section: 'срекрутинг', href: 'recruit.html', color: C.rec, tone: cov(c) < cov(p) ? 'good' : 'honest',
      say: cov(c) < 90 && cov(c) < cov(p) ? `Набір в армію рф покриває лише ${Math.round(cov(c))}% її втрат.` : null,
      big: Math.round(cov(c)) + '%', unit: 'втрат покриває набір',
      text: `За ${K.period} ${c}-го рф набрала в армію ${sp(K['y' + c] / 1000)} тис., а втратила ${sp(loss(c) / 1000)} тис. ${p === CUR - 1 ? 'Торік' : `У ${p}-му`} набір покривав ${Math.round(cov(p))}%.`,
      src: 'оцінка Я. Клюге, Генштаб ЗСУ',
    });
  }

  // ================= Гаманець рф =================
  if (WL) {
    const L = WL.fnb.liquid, first = L[0], last = L.at(-1);
    add({
      id: 'fnb', section: 'Гаманець рф', href: 'wallet.html', color: C.wallet, tone: 'good', drop: Math.round((1 - last.v / first.v) * 100),
      say: `«Подушка» рф схудла на ${Math.round((1 - last.v / first.v) * 100)}% з початку 2022-го.`,
      big: dec(last.v, 2), unit: 'трлн ₽ у «подушці»',
      text: `Стільки лишилося в ліквідній частині ФНБ на ${WL.fnb.asOf} — на ${Math.round((1 - last.v / first.v) * 100)}% менше, ніж на початку 2022-го (${dec(first.v, 2)} трлн). Це ${dec(WL.fnb.liquidPctGdp)}% ВВП рф.`,
      src: 'Мінфін рф',
    });
    const df = WL.deficit, dr = df.ytd[WL.cur] / df.ytd[WL.prev], dpct = Math.round(Math.abs(dr - 1) * 100);
    add({
      id: 'deficit', section: 'Гаманець рф', href: 'wallet.html', color: C.wallet, tone: dr >= 1 ? 'good' : 'honest',
      say: dr >= 1.1 ? `Діра в бюджеті рф на ${dpct}% більша, ніж ${than(WL.prev)}.` : null,
      big: dec(df.ytd[WL.cur], 1), unit: 'трлн ₽ дефіциту',
      text: `Діра в бюджеті рф за ${df.period} ${WL.cur}-го — ${dpct === 0 ? 'приблизно така сама, як' : `на ${dpct}% ${dr >= 1 ? 'більша' : 'менша'}, ніж`} ${than(WL.prev)} (${dec(df.ytd[WL.prev], 1)} трлн). А 2025-й рф закінчила з дефіцитом ${dec(df.year2025.v, 1)} трлн, хоча планувала ${dec(df.year2025.planOriginal, 1)}.`,
      src: 'Мінфін рф',
    });
  }

  // ================= Наш тил =================
  if (TY) {
    const H = TY.hacc, yrs = Object.keys(H.verdicts).map(Number).sort(), ly = yrs.at(-1);
    const hy = Math.max(...Object.keys(H.h1).filter(k => /^\d+$/.test(k)).map(Number)), hr = H.h1[hy] / H.h1[hy - 1], hpct = Math.round(Math.abs(hr - 1) * 100);
    const h1Txt = !(hr > 0) ? '' : hr >= 1
      ? ` У першому півріччі ${hy}-го — ${hpct ? `ще на ${hpct}% більше` : 'стільки ж'}, ніж ${than(hy - 1)}: ${H.h1[hy]} проти ${H.h1[hy - 1]}.`
      : ` У першому півріччі ${hy}-го — ${H.h1[hy]} проти ${H.h1[hy - 1]} ${than(hy - 1)}.`;
    add({
      id: 'hacc', section: 'Наш тил', href: 'tyl.html', color: C.tyl, tone: 'good',
      big: String(H.verdicts[ly].total), unit: `вироків ВАКС за ${ly}`,
      text: `Найбільше за всю історію антикорупційного суду.${h1Txt} Скандали — це коли систему ловлять.`,
      src: 'ВАКС, TI Ukraine',
    });
    const A = TY.aid;
    add({
      id: 'aid', section: 'Наш тил', href: 'tyl.html#aid', color: C.aid, tone: 'good',
      big: `≈€${A.total}`, unit: 'млрд допомоги',
      text: `Стільки партнери виділили Україні з 2022 року, з них €${A.military} млрд — військова. У вересні–жовтні 2026-го виділення були приблизно на дві третини більші, ніж рік тому.`,
      src: 'Kiel Institute',
    });
  }
  if (NB?.reserves) {
    const R = NB.reserves, ks = Object.keys(R), lastK = ks.at(-1), v = R[lastK];
    const yAgoK = `${+lastK.slice(0, 4) - 1}${lastK.slice(4)}`, ya = R[yAgoK];
    const pre = R['2022-02-01'] ?? R['2022-01-01'];
    const d = new Date(lastK + 'T00:00:00Z');
    add({
      id: 'reserves', section: 'Наш тил', href: 'tyl.html#economy', color: C.tyl, tone: 'good',
      big: '$' + dec(v / 1000, 1), unit: 'млрд резервів НБУ',
      text: `Міжнародні резерви на ${d.getUTCDate()} ${MGEN[d.getUTCMonth()]} ${d.getUTCFullYear()}${ya ? ` — ${v >= ya ? 'більше' : 'менше'}, ніж рік тому ($${dec(ya / 1000, 1)} млрд)` : ''}${pre ? `, і ${v > pre ? 'значно більше' : 'менше'}, ніж перед вторгненням ($${dec(pre / 1000, 1)} млрд)` : ''}.`,
      src: 'НБУ',
    });
  }
  if (TY?.ports) {
    const P = TY.ports, pc = P.h1.changePct, py = Math.max(...Object.keys(P.h1).filter(k => /^\d+$/.test(k)).map(Number));
    add({
      id: 'ports', section: 'Наш тил', href: 'tyl.html#economy', color: C.tyl, tone: pc >= 0 ? 'good' : 'honest',
      big: dec(P.h1[py], 1), unit: 'млн т через порти',
      text: `Стільки вантажів обробили наші морські порти за перше півріччя ${py}-го — ${pc ? `на ${Math.abs(pc)}% ${pc > 0 ? 'більше' : 'менше'}, ніж` : 'стільки ж, як'} ${than(py - 1)}, попри атаки в середньому раз на ${P.attacksEveryDays} днів.`,
      src: 'АМПУ',
    });
  }

  // ================= Речення-висновок для головної =================
  // Один короткий факт — найяскравіший на сьогодні. Кандидати — цифри з полем say
  // (кожна має поріг, нижче якого факт не вражає і не потрапляє в набір).
  // Щодня — наступний: індекс від дати даних, тож головна, «Поділитись» і «Мене накрило» показують те саме.
  const byId = Object.fromEntries(list.map(h => [h.id, h]));
  const pool = list.filter(h => h.tone === 'good' && h.say);
  const dayN = Math.floor(Date.parse((D?.generatedAt || new Date().toISOString()).slice(0, 10)) / 864e5);
  const pick = pool.length ? pool[dayN % pool.length] : null;
  const verdict = pick ? pick.say : '';

  window.PEREMOGIUM_HEADLINES = { list, byId, verdict, verdictFrom: pick?.id, asOf: D?.generatedAt?.slice(0, 10), cur: CUR };
})();
