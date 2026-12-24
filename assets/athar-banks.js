/* =========================================================
   بنوك أسئلة أثَر: دمج «بنك أثر» و«ديوان» لكل الألعاب
   يحتاج قبله: ../bank/meta.js (الفهرس وعيّنة من كل موضوع) و ../diwan/data.js (DIWAN_DATA)
   - اللعبة تفتح بالعيّنة فورًا، والموضوعات المختارة تُحمَّل بعدها في الخلفية من ../bank/parts/<id>.js
     ATHAR_BANKS.need([ids])   يطلب موضوعات · ATHAR_BANKS.ready([ids]) وعد يكتمل بوصولها
     ATHAR_BANKS.count(id, levels) عدد أسئلة الموضوع كاملًا حتى قبل تحميله
     والحدث athar-bank على window عند وصول كل موضوع. ويعمل كذلك مع ../bank/data.js الكامل
   - يحوّل window.DIWAN_DATA إلى بيانات مدموجة بنفس الشكل، فتقرؤها الألعاب كما هي:
     diwans: موضوعات بنك أثر أولًا ثم دواوين ديوان، ولكل واحد bank: 'athar' أو 'diwan'
     questions: [الفئة، القسم، المستوى، النص، الخيارات، رقم الإجابة، العزو، الرقم الثابت]
   - ديوان يبقى بنكًا منفصلًا بصفحته وبياناته الأصلية (window.DIWAN_ONLY)
   - الاختيار الافتراضي في الألعاب: موضوعات بنك أثر (ATHAR_DEFAULT_CATS)
   ========================================================= */
(() => {
  'use strict';
  const AB = window.ATHAR_BANK || { diwans: [], questions: [] };
  const DW = window.DIWAN_DATA && !window.DIWAN_DATA.merged ? window.DIWAN_DATA : (window.DIWAN_ONLY || { diwans: [], questions: [] });
  window.DIWAN_ONLY = DW;

  // الأرقام كلها عربية في الأسئلة والخيارات (رموز مثل 3R و H2O تبقى كما هي)
  const digits = (s) => String(s).replace(/[A-Za-z0-9.-]*[A-Za-z][A-Za-z0-9.-]*|\d/g, (m) => (/^\d$/.test(m) ? '٠١٢٣٤٥٦٧٨٩'[m] : m));
  const neat = (q) => {
    if (!/\d/.test(q[3]) && !(Array.isArray(q[4]) && q[4].some((o) => /\d/.test(o)))) return q;
    const c = q.slice(); c[3] = digits(c[3]); if (Array.isArray(c[4])) c[4] = c[4].map(digits); return c;
  };

  const diwans = [], questions = [];
  AB.diwans.forEach((d) => diwans.push(Object.assign({}, d, { bank: 'athar', short: d.title })));
  const off = diwans.length;
  DW.diwans.forEach((d) => diwans.push(Object.assign({}, d, { bank: 'diwan', short: d.title, title: 'ديوان · ' + d.title })));
  AB.questions.forEach((q) => questions.push(neat(q)));
  DW.questions.forEach((q) => { const c = neat(q).slice(); c[0] = q[0] + off; questions.push(c); });

  window.DIWAN_DATA = { merged: true, diwans, questions };
  window.ATHAR_DEFAULT_CATS = diwans.filter((d) => d.bank === 'athar').map((d) => d.id);
  window.ATHAR_BANKS = {
    athar: { name: 'بنك أثر', count: AB.total || AB.questions.length },
    diwan: { name: 'ديوان', count: DW.questions.length }
  };

  // ---------- تحميل الموضوعات عند الحاجة ----------
  const BASE = new URL('../bank/parts/', (document.currentScript && document.currentScript.src) || location.href).href;
  const idx = new Map(diwans.map((d, i) => [d.id, i]));
  const got = new Set(AB.lazy ? [] : diwans.map((d) => d.id));
  diwans.forEach((d) => { if (d.bank === 'diwan') got.add(d.id); });
  const wait = new Map();   // id ← { p, done }
  let queue = [], busy = 0;
  // اتصال بطيء أو توفير بيانات: خمسة موضوعات عشوائية من المختار تكفي السهرة
  const net = navigator.connection || {}, thrifty = !!net.saveData || /2g/.test(net.effectiveType || '');

  window.ATHAR_PART = (id, list) => {
    if (got.has(id)) return; const qs = list.map(neat);
    const i = idx.get(id); if (i == null) return;
    got.add(id);
    // نستبدل العيّنة بالموضوع كاملًا في المصفوفة نفسها
    const rest = questions.filter((q) => q[0] !== i);
    questions.length = 0; rest.forEach((q) => questions.push(q)); qs.forEach((q) => questions.push(q));
    window.dispatchEvent(new CustomEvent('athar-bank', { detail: { id, i, q: qs } }));
  };
  function pump() {
    while (busy < 3 && queue.length) {
      const id = queue.shift(), w = wait.get(id), s = document.createElement('script');
      busy++;
      s.src = BASE + id + '.js'; s.async = true;
      s.onload = s.onerror = () => { busy--; s.remove(); if (!got.has(id)) wait.delete(id); w.done(); pump(); };
      document.head.append(s);
    }
  }
  function need(ids) {
    let list = (ids || []).filter((id) => idx.has(id) && !got.has(id) && !wait.has(id));
    if (thrifty) { const have = [...wait.keys()].length; list = list.sort(() => Math.random() - 0.5).slice(0, Math.max(0, 5 - have)); }
    list.forEach((id) => { const w = {}; w.p = new Promise((r) => { w.done = r; }); wait.set(id, w); queue.push(id); });
    if (list.length) pump();
  }
  const ready = (ids) => { need(ids); return Promise.all((ids || []).map((id) => (wait.get(id) || {}).p).filter(Boolean)).then(() => {}); };
  const all = [0, 1, 2];
  const count = (id, lv) => {
    const d = diwans[idx.get(id)]; if (!d) return 0;
    if (d.n) return (lv || all).reduce((n, l) => n + (d.n[l] || 0), 0);
    return questions.filter((q) => q[0] === idx.get(id) && Array.isArray(q[4]) && q[4].length >= 2 && (lv || all).includes(q[2])).length;
  };
  Object.assign(window.ATHAR_BANKS, { need, ready, count, loaded: (id) => got.has(id) });
})();
