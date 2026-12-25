/* =========================================================
   كشتة القروم | القواعد: منطق صرف بلا واجهة
   تستعمله اللعبة (app.js) والمحاكاة (tests/sim.js) بالحساب نفسه، فما تقيسه المحاكاة هو ما يُلعب فعلًا.

   المراحل:  ask سؤال (اختياري) ← pick الشراء أو التمرير ← … ٨ أدوار لكل فريق ← judge تقييم أبو صالح ← over
   البداية في كل جولة تنتقل للفريق التالي، حتى لا يسبق أول فريق غيره إلى أحسن البضاعة دائمًا.
   نقاط الشراء تنضاف فورًا، ثم تقييم أبو صالح من ٢٥٠ بستة بنود لكل بند سبب مكتوب.
   ========================================================= */
(function (root, make) {
  const R = make(typeof module === 'object' && module.exports ? require('./data.js') : root.KashtaData);
  if (typeof module === 'object' && module.exports) module.exports = R; else root.KashtaRules = R;
})(typeof self !== 'undefined' ? self : this, (D) => {
  'use strict';
  const BY = D.BY, START = 3000, TURNS = 8, TIME = 25, SHORT = 12, FN = ['seat', 'warm', 'light', 'food', 'drink'], WOOD = ['samr', 'rimth'];
  const shuffle = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const has = (x, ...t) => x.k === 'g' && t.some((q) => x.tg.includes(q) || x.fn.includes(q)), is = (x, ...ids) => ids.includes(x.id);

  /* ---------- طلب أبو صالح: مكان وجو ومزاج، وأمنية مخفية لها تلميحات ---------- */
  const ASK = {
    place: [
      { n: 'الثمامة', f: (x) => has(x, 'k', 'm') }, { n: 'روضة خريم', f: (x) => has(x, 'seat') || x.k === 's' }, { n: 'نفود الثويرات', f: (x) => has(x, 'k', 'fire') }, { n: 'الدهناء', f: (x) => has(x, 't') }, { n: 'الصمان', f: (x) => has(x, 'light', 'care') || x.k === 's' }],
    sky: [
      { n: 'ليلة باردة', f: (x) => has(x, 'warm') }, { n: 'هوا قوي', f: (x) => has(x, 'wind', 'home') || is(x, 'battan', 'farwa') }, { n: 'ليلة بلا قمر', f: (x) => has(x, 'light') }, { n: 'عصرية ربيع', f: (x) => has(x, 'drink') }],
    mood: [
      { n: 'جلسة هادية وقهوة زينة', f: (x) => has(x, 'q') || is(x, 'mihmas'), no: 'gen' }, { n: 'عزيمة كبيرة تكفي الجماعة', f: (x) => has(x, 'g') }, { n: 'كشتة مثل كشتات أول', f: (x) => has(x, 't'), no: 'm' }, { n: 'سمر وسوالف لآخر الليل', f: (x) => has(x, 'fire', 'seat') }, { n: 'الحلال حولنا', f: (x) => x.k === 's' || has(x, 'care') }]
  };
  const WHY = { 'الثمامة': 'الأغراض الخفيفة والعصرية', 'روضة خريم': 'الجلسة والحلال', 'نفود الثويرات': 'الخفيف والنار', 'الدهناء': 'الأغراض التراثية', 'الصمان': 'النور والحلال' };
  const WISH = [
    { n: 'حليب ناقة', f: (x) => x.x === 'milk', hint: ['يا زين شي أبيض ودافي آخر الليل…', 'فيه شي ما ينشرى من البقالة، ينحلب بس!'] },
    { n: 'ريحة البن', f: (x) => is(x, 'bun', 'mihmas'), hint: ['أحيانًا الريحة أحلى من الفنجال نفسه…', 'أحب أسمع الصوت وهو ينحمس…'] },
    { n: 'شي يدفّي كتوفي', f: (x) => is(x, 'farwa', 'battan'), hint: ['كتوفي ما عادت تتحمل مثل أول…', 'النار تدفّي وجهي، وظهري من له؟'] },
    { n: 'نور مثل أول', f: (x) => is(x, 'fanous', 'etrik'), hint: ['نور هالأيام يعوّر العين…', 'كنا نقعد على ضوّ صغير يرقص…'] },
    { n: 'حبة تمر', f: (x) => is(x, 'tamr'), hint: ['وش يجي قبل الفنجال؟ خلوني ساكت…', 'أحب أبدأ بشي حالي…'] },
    { n: 'شي يسند ظهري', f: (x) => is(x, 'marka', 'jalsa', 'mkhad'), hint: ['ظهري ما عاد يشيلني مثل أول…', 'القعدة الطويلة تبي لها شي وراك…'] },
    { n: 'حلال نجدي مثل حلال أبوي', f: (x) => x.br === 'najdi', hint: ['أبوي كان عنده حلال أسود، وروسه بيض…', 'اشتقت لحلال طويل وآذانه نازلة…'] },
    { n: 'خبز صاج', f: (x) => is(x, 'saj'), hint: ['شي حار ورقيق من على النار… ما أقول أكثر', 'العجين جاهز معي، باقي عليكم الباقي…'] }
  ];
  const request = (r) => { const p = (l) => Math.floor(r() * l.length), w = p(WISH); return { place: p(ASK.place), sky: p(ASK.sky), mood: p(ASK.mood), wish: w, hint: p(WISH[w].hint) }; };
  const ask = (q) => ({ place: ASK.place[q.place], sky: ASK.sky[q.sky], mood: ASK.mood[q.mood], wish: WISH[q.wish], hint: WISH[q.wish].hint[q.hint] });
  const askText = (q) => { const A = ask(q); return `${A.sky.n} في ${A.place.n}، وأبي ${A.mood.n}`; };

  /* ---------- الأطقم والتعارض ---------- */
  const SETS = [
    { n: 'طقم القهوة', a: ['dallah'], b: ['bun', 'mihmas'] }, { n: 'التمر مع القهوة', a: ['tamr'], b: ['dallah', 'thermos', 'ezba'] }, { n: 'الحطب مع المنقل', a: WOOD, b: ['mangal'] }, { n: 'شاي على النار', a: ['shai'], b: [...WOOD, 'mangal'] }, { n: 'كبسة البر', a: ['rice'], b: ['qidr', 'ezba'] }, { n: 'الشوي على الجمر', a: ['grill', 'saj'], b: [...WOOD, 'mangal'] },
    { n: 'الجلسة الأرضية مع المسند', a: ['sadu', 'madda'], b: ['marka', 'mkhad'] }, { n: 'المجلس المفروش', a: ['byt', 'khaima'], b: ['sadu', 'zoliya', 'jalsa'] }, { n: 'الكهرب شغّال', a: ['gen', 'batt'], b: ['cooler', 'lamps'] }, { n: 'الكشتة الخفيفة', a: ['quick'], b: ['chairs', 'thermos', 'kashaf'] }, { n: 'سهرة أول', a: ['fanous', 'etrik'], b: ['farwa', 'byt'] }
  ];
  const CLASH = [
    { t: 'الكهربائيات بدون كهرب', f: (c) => c('cooler', 'lamps') && !c('gen', 'batt') }, { t: 'الطبخ بدون نار', f: (c) => c('qidr', 'saj', 'grill') && !c(...WOOD, 'mangal') }, { t: 'أكثر من بيت في مخيم واحد', f: (c) => ['byt', 'khaima', 'quick'].filter((i) => c(i)).length > 1 }, { t: 'الكراسي وسط جلسة أرضية', f: (c) => c('chairs') && c('sadu', 'jalsa', 'marka') }, { t: 'المولّد يخرّب الهدوء', f: (c, A) => c('gen') && A.mood.no === 'gen' }
  ];
  // ما يكمّل الغرض: يظهر قبل الشراء
  const mates = (id) => { const o = new Set(); SETS.forEach((s) => { if (s.a.includes(id)) s.b.forEach((i) => o.add(i)); if (s.b.includes(id)) s.a.forEach((i) => o.add(i)); }); return [...o]; };

  /* ---------- السوق بحسب عدد الفرق: مع فرق أقل تنزل بضاعة أقل، ولكل ركن قطع تكفي ---------- */
  function market(T, r) {
    const want = Math.round(D.GEAR.length * { 2: 0.7, 3: 0.75, 4: 0.85, 5: 0.95, 6: 1 }[T]), must = [...WOOD, 'shabak', 'alaf', 'hod'], l = shuffle(D.GEAR.filter((x) => !must.includes(x.id)), r), pick = D.GEAR.filter((x) => must.includes(x.id));
    FN.forEach((f) => { while (pick.filter((x) => x.fn.includes(f)).reduce((a, x) => a + x.q, 0) < T + 1) { const i = l.findIndex((x) => x.fn.includes(f)); if (i < 0) break; pick.push(...l.splice(i, 1)); } }); while (pick.length < want && l.length) pick.push(l.pop());
    const Z = { 2: 2, 3: 3, 4: 4, 5: 4, 6: 4 }[T], ord = { 2: 6, 3: 7, 4: 8, 5: 10, 6: 12 }[T], S = [...shuffle(D.STOCK.filter((x) => x.br !== 'zain'), r).slice(0, ord), ...shuffle(D.STOCK.filter((x) => x.br === 'zain'), r).slice(0, Z)];
    const m = {}; pick.forEach((x) => { m[x.id] = Math.max(1, Math.min(x.q, x.q === 1 ? 1 : Math.ceil(x.q * T / 5))); }); S.forEach((x) => { m[x.id] = 1; }); return m;
  }

  /* ---------- الزين: خمس صفات تُرسم فعلًا، كل صفة من ٠ إلى ٢، ومجموعها الدرجة من ١٠ ----------
     الراس كبير، الرقبة طويلة، البرطم منهدل، السنام والغارب مرتفعان، الوقفة (ظهر قصير وأيدٍ طويلة) */
  const TRAITS = [{ n: 'راسها كبير', no: 'راسها صغير' }, { n: 'رقبتها طويلة', no: 'رقبتها قصيرة' }, { n: 'برطمها نازل', no: 'برطمها قصير' }, { n: 'سنامها مليان وغاربها بارز', no: 'سنامها صغير' }, { n: 'وقفتها عالية', no: 'وقفتها قصيرة' }];
  function zain(r) {
    const d = shuffle([9, 7, 5, 4], r), o = {};
    ['safra', 'shala', 'malha', 'wadha'].forEach((id, k) => { const t = [0, 0, 0, 0, 0]; let left = d[k]; while (left) { const i = Math.floor(r() * 5); if (t[i] < 2) { t[i]++; left--; } } o[id] = { d: d[k], t }; });
    return o;
  }

  /* ---------- تقييم أبو صالح: ستة بنود، ٢٥٠ نقطة ---------- */
  const BANDS = [{ id: 'system', n: 'المنظومة كاملة', max: 70 }, { id: 'ask', n: 'على الطلب', max: 60 }, { id: 'gear', n: 'الأغراض وتناسقها', max: 40 }, { id: 'stock', n: 'الحلال وزينه ورعايته', max: 40 }, { id: 'wish', n: 'الأمنية المخفية', max: 20 }, { id: 'thrift', n: 'حسن التدبير', max: 20 }];
  const STEP = [0, 5, 12, 20], matched = (X, f) => X.filter(f);
  function evaluate(items, q, Z, money) {
    const A = q.mood.f ? q : ask(q), X = items.map((i) => BY[i]), c = (...ids) => ids.some((i) => items.includes(i)), G = X.filter((x) => x.k === 'g'), S = X.filter((x) => x.k === 's'), R = {};
    const cov = FN.filter((f) => G.some((x) => x.fn.includes(f))).length; R.system = cov * 10 + (cov === 5 ? 20 : 0);
    const part = (f) => STEP[Math.min(3, matched(X, f).length)]; R.ask = part(A.place.f) + part(A.sky.f) + part(A.mood.f); if (A.mood.no === 'm' && G.filter((x) => x.tg.includes('m')).length > 1) R.ask = Math.max(0, R.ask - 6);
    const sets = SETS.filter((s) => c(...s.a) && c(...s.b)).length, clash = CLASH.filter((s) => s.f(c, A)).length; R.gear = G.length ? Math.max(0, [0, 14, 28, 40][Math.min(3, sets)] - clash * 10) : 0;
    if (S.length) { const best = Math.max(0, ...S.filter((x) => x.br === 'zain').map((x) => Z[x.id].d)) * 2, br = new Set(S.map((x) => x.br)).size; R.stock = Math.min(20, Math.max(best, br * 5)) + (c('shabak') ? 7 : 0) + (c('alaf') ? 7 : 0) + (c('hod', 'tank') ? 6 : 0); } else R.stock = 0;
    R.wish = X.some(A.wish.f) ? 20 : 0;
    R.thrift = (money >= 50 && money <= 400 ? 10 : 0) + (items.length >= 5 && FN.every((f) => G.filter((x) => x.fn.includes(f)).length <= 3) ? 10 : 0);
    R.total = R.system + R.ask + R.gear + R.stock + R.wish + R.thrift; return R;
  }

  /* ---------- كلام أبو صالح: لكل بند ما أعجبه (ok) وما نقصه (no)، من البضاعة نفسها ---------- */
  const and = (l) => l.join(' و');
  function reasons(items, q, Z, money, ar = String) {
    const A = ask(q), X = items.map((i) => BY[i]), c = (...ids) => ids.some((i) => items.includes(i)), G = X.filter((x) => x.k === 'g'), S = X.filter((x) => x.k === 's'), R = {}, nm = (l, n = 2) => and(l.slice(0, n).map((x) => x.n));
    const on = FN.filter((f) => G.some((x) => x.fn.includes(f))), off = FN.filter((f) => !on.includes(f)), w = (l) => and(l.map((f) => D.FN[f]));
    R.system = { ok: on.length === 5 ? 'جلسة ودفا ونور وأكل وشرب… ما نقصهم شي!' : on.length ? `عندهم ${w(on)}` : '', no: off.length === 5 ? 'المكان فاضي، ما لقيت جلسة ولا أكل' : off.length ? `ناقصهم ${w(off)}` : '' };
    const parts = [[A.sky, matched(X, A.sky.f)], [A.place, matched(X, A.place.f)], [A.mood, matched(X, A.mood.f)]].map(([o, l]) => ({ o, l })), top = parts.slice().sort((a, b) => b.l.length - a.l.length)[0], low = parts.slice().sort((a, b) => a.l.length - b.l.length)[0], modern = A.mood.no === 'm' && G.filter((x) => x.tg.includes('m')).length > 1;
    R.ask = { ok: top.l.length ? `على «${top.o.n}» جابوا ${nm(top.l)}` : '', no: modern ? 'طلبت كشتة مثل أول، وجابوا أغراض عصرية' : low.l.length < 3 ? (low.l.length ? `«${low.o.n}» تبي أكثر من كذا` : `ما لقيت شي على «${low.o.n}»`) : '' };
    const sets = SETS.filter((s) => c(...s.a) && c(...s.b)), cl = CLASH.filter((s) => s.f(c, A));
    R.gear = { ok: sets.length ? `عجبني ${and(sets.slice(0, 2).map((s) => s.n))}` : '', no: cl.length ? `بس ${cl[0].t}!` : !G.length ? 'ولا غرض واحد؟' : sets.length < 3 ? (sets.length ? 'وباقي أغراضهم كل واحد لحاله' : 'كل غرض لحاله، ما كمّلوا بعض') : '' };
    const z = S.filter((x) => x.br === 'zain').sort((a, b) => Z[b.id].d - Z[a.id].d)[0], care = [['shabak', 'شبك'], ['alaf', 'علف']].filter(([i]) => c(i)).map((q2) => q2[1]).concat(c('hod', 'tank') ? ['ماء'] : []), miss = ['شبك', 'علف', 'ماء'].filter((t) => !care.includes(t)), br = [...new Set(S.map((x) => D.BR[x.br]))];
    const zt = z ? `${z.n} زينها ${ar(Z[z.id].d)} من ${ar(10)}: ${and(TRAITS.filter((_, i) => Z[z.id].t[i] === 2).slice(0, 2).map((t) => t.n)) || 'زين وسط'}` : '';
    R.stock = { ok: S.length ? (zt || `عندهم ${and(br)}`) + (care.length === 3 ? '، والرعاية كاملة' : '') : '', no: !S.length ? (care.length ? `عندهم ${and(care)}، بس وين الحلال؟` : 'ما عندهم حلال') : miss.length ? `حلالهم يبي له ${and(miss)}` : '' };
    const wi = X.filter(A.wish.f); R.wish = { ok: wi.length ? `كان بخاطري ${A.wish.n}… ولقيت عندهم ${wi[0].n}!` : '', no: wi.length ? '' : `كان بخاطري ${A.wish.n}، وما لقيته` };
    const pile = FN.filter((f) => G.filter((x) => x.fn.includes(f)).length > 3), left = money > 400 ? `رجعوا ومعهم ${ar(money)} ريال ما استفادوا منها` : money < 50 ? 'خلّصوا فلوسهم كلها، ولا خلّوا شي للطريق' : '';
    R.thrift = { ok: left ? (items.length >= 5 && !pile.length ? 'وزّعوا مشترياتهم زين' : '') : `بقى معهم ${ar(money)} ريال، احتياط زين`, no: left || (pile.length ? `وكدّسوا أغراض ${w(pile.slice(0, 1))}` : items.length < 5 ? 'شروا قليل' : '') };
    return R;
  }

  /* ---------- المباراة ---------- */
  function create(o) {
    const r = o.rnd || Math.random, T = o.teams.length;
    const G = { v: 1, teams: o.teams.map((t) => ({ name: t.name, color: t.color, score: 0, money: START, items: [] })), mkt: market(T, r), req: request(r), zain: zain(r), ask: !!o.ask, human: !!o.human, round: 0, k: 0, turn: 0, time: TIME, phase: 'pick', skip: [], j: null, over: false };
    G.phase = G.ask ? 'ask' : 'pick'; return G;
  }
  const canBuy = (G, id, t = G.turn) => { const x = BY[id], q = G.teams[t]; return G.mkt[id] > 0 && x.p <= q.money && !q.items.includes(id); };
  const open = (G, t = G.turn) => Object.keys(G.mkt).filter((i) => canBuy(G, i, t));
  const answered = (G, ok) => { G.phase = 'pick'; G.time = ok ? TIME : SHORT; };
  function buy(G, id) { if (G.phase !== 'pick' || !canBuy(G, id)) return false; const t = G.teams[G.turn], x = BY[id]; G.mkt[id]--; t.money -= x.p; t.score += x.v; t.items.push(id); return true; }
  // الدور التالي: البداية تدور مع الجولات، ومن ما بقي له شي يقدر عليه يتجاوزه الدور
  function next(G) {
    const T = G.teams.length; G.skip = [];
    for (;;) {
      if (++G.k >= T) { G.k = 0; G.round++; } if (G.round >= TURNS) { G.phase = 'judge'; G.j = { at: 0, step: 0, r: G.teams.map(() => null) }; return; }
      G.turn = (G.round + G.k) % T; if (open(G).length) break; if (!G.skip.includes(G.turn)) G.skip.push(G.turn);
    }
    G.phase = G.ask ? 'ask' : 'pick'; G.time = TIME;
  }
  const judgeOf = (G, t) => { const q = G.teams[t], e = evaluate(q.items, G.req, G.zain, q.money); delete e.total; return e; };
  // «أبو صالح منّا»: لكل بند من ٠ إلى ٥ فناجيل
  const cups = (band, n) => Math.round(BANDS.find((b) => b.id === band).max * n / 5);
  const sum = (e) => (e ? BANDS.reduce((a, b) => a + (e[b.id] || 0), 0) : 0), total = (G, t) => G.teams[t].score + sum(G.j && G.j.r[t]);
  return { D, BY, START, TURNS, TIME, SHORT, FN, WOOD, ASK, WHY, WISH, SETS, CLASH, TRAITS, BANDS, shuffle, request, ask, askText, mates, market, zain, evaluate, reasons, create, canBuy, open, answered, buy, next, judgeOf, cups, sum, total };
});
