/* =========================================================
   أعلام الدول | القواعد: منطق صرف بلا واجهة
   تستعمله اللعبة (app.js) والمحاكاة (tests/sim.js) بالحساب نفسه، فما تقيسه المحاكاة هو ما يُلعب فعلًا.

   مراحل الدور:  ask سؤال ← pick اختيار علم ← answer قولوا اسم الدولة (١٥ ثانية) ← result النتيجة ← الدور التالي
   حالة العلم:   up مرفوع في الساحة، won على سارية فريق، down انطوى بعد أن أخطأت فيه كل الفرق
   ========================================================= */
(function (root, make) {
  const R = make(typeof module === 'object' && module.exports ? require('./flags.js') : root.AalamFlags);
  if (typeof module === 'object' && module.exports) module.exports = R; else root.AalamRules = R;
})(typeof self !== 'undefined' ? self : this, (D) => {
  'use strict';
  const SIZES = [12, 24, 36], TIME = 15, SHORT = 8, MIX = [0.4, 0.35, 0.25];
  // النقاط بالعشرات. السهل غالبًا ٢٠–٦٠، والمتوسط ٥٠–١٠٠، والصعب ٩٠–١٥٠، ومفاجأة صغيرة أحيانًا
  const POINTS = { 1: [20, 30, 40, 50, 60, 30, 40, 50, 80], 2: [50, 60, 70, 80, 90, 100, 70, 80, 120], 3: [90, 100, 110, 120, 130, 140, 150, 120, 70] };
  const shuffle = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- اختيار الأعلام ---------- */
  const families = (groups) => D.TWINS.map((f) => f.c.filter((c) => groups.includes(D.BY[c].g))).filter((f) => f.length > 1);
  function pool(groups, twins) { return twins ? families(groups).flat() : D.LIST.filter((f) => groups.includes(f.g)).map((f) => f.c); }
  const sizesFor = (groups, twins) => { const n = pool(groups, twins).length; return SIZES.filter((s) => s <= n); };

  function deal(n, groups, twins, r) {
    let l = [];
    if (twins) { // من كل مجموعة اثنان فأكثر، فلا يدخل علم بلا شبيهه
      for (let go = 0; go < 300 && l.length !== n; go++) {
        l = []; for (const f of shuffle(families(groups), r)) { const left = n - l.length; if (left < 2) break; let k = Math.min(f.length, left); if (left - k === 1) k--; if (k > 1) l.push(...shuffle(f, r).slice(0, k)); }
      }
    } else { // خليط المستويات، وما نقص من مستوى يُكمَّل من أقرب مستوى
      const by = [1, 2, 3].map((v) => shuffle(D.LIST.filter((f) => groups.includes(f.g) && f.lv === v).map((f) => f.c), r)), want = [Math.round(n * MIX[0]), Math.round(n * MIX[1])]; want.push(n - want[0] - want[1]);
      want.forEach((w, i) => { l.push(...by[i].splice(0, w)); }); [1, 0, 2].forEach((i) => { l.push(...by[i].splice(0, Math.max(0, n - l.length))); });
    }
    // المتشابه يرتفع مستوى واحدًا، فتزيد نقاطه
    const bag = {}, pts = (v) => { if (!bag[v] || !bag[v].length) bag[v] = shuffle(POINTS[v], r); return bag[v].pop(); };
    return shuffle(l, r).map((c) => { const lv = Math.min(3, D.BY[c].lv + (twins ? 1 : 0)); return { c, lv, pts: pts(lv), st: 'up', by: -1, miss: [] }; });
  }

  /* ---------- مباراة جديدة ---------- */
  function create({ teams, n = 24, groups = Object.keys(D.GROUPS), twins = false, ask = false, rnd = Math.random }) {
    const G = { teams: teams.map((t) => ({ name: t.name, color: t.color, score: 0, block: -1, got: [] })), n, groups: groups.slice(), twins, ask, flags: deal(n, groups, twins, rnd), turn: 0, turns: 0, round: 0, cur: -1, phase: 'pick', time: TIME, last: null, dry: 0, skip: [], order: teams.map((_, i) => i), at: 0, over: false };
    G.phase = ask ? 'ask' : 'pick'; return G;
  }
  const up = (G) => G.flags.map((f, i) => (f.st === 'up' ? i : -1)).filter((i) => i >= 0);
  const can = (G, i, t = G.turn) => !!G.flags[i] && G.flags[i].st === 'up' && G.teams[t].block !== i;
  const open = (G, t = G.turn) => up(G).filter((i) => can(G, i, t));

  // الجواب الغلط في سؤال ما قبل الدور: يختارون علمهم لكن بثوانٍ أقل
  function answered(G, right) { if (G.phase !== 'ask') return; G.time = right ? TIME : SHORT; G.phase = 'pick'; }
  function pick(G, i) { if (G.phase !== 'pick' || !can(G, i)) return false; G.cur = i; G.phase = 'answer'; return true; }
  // رجعوا عن العلم قبل ما يجاوبون (ضغطة بالغلط)
  function unpick(G) { if (G.phase !== 'answer') return false; G.cur = -1; G.phase = 'pick'; return true; }

  // حكم المقدّم
  function judge(G, ok) {
    if (G.phase !== 'answer') return null; const f = G.flags[G.cur], t = G.teams[G.turn], L = { i: G.cur, by: G.turn, k: 'miss', v: 0, before: t.score };
    t.block = -1;
    if (ok) { f.st = 'won'; f.by = G.turn; t.got.push(G.cur); t.score += f.pts; L.k = 'won'; L.v = f.pts; G.dry = 0; }
    else { if (!f.miss.includes(G.turn)) f.miss.push(G.turn); G.dry++; if (f.miss.length >= G.teams.length) { f.st = 'down'; L.k = 'down'; } else t.block = G.cur; }
    G.last = L; G.phase = 'result'; return L;
  }
  // الجولة الأولى بترتيب الفرق، وبعدها كل جولة يبدأها الأقل نقاطًا (والمتعادلان: من تأخر دوره يتقدم).
  // بغير هذا يفوز أول فريق في ٥٦٪ من مباريات الفريقين و٢٨٪ من مباريات الستة: يختار قبل غيره، ويلحق دورًا زائدًا في الآخر (tests/sim.js)
  function step(G) {
    if (++G.at >= G.order.length) { const was = G.order; G.at = 0; G.round++; G.order = was.slice().sort((a, b) => G.teams[a].score - G.teams[b].score || was.indexOf(b) - was.indexOf(a)); }
    G.turn = G.order[G.at];
  }
  // الدور التالي. من لم يبقَ له إلا العلم الذي أخطأ فيه يُتجاوز، ثم يحق له بعدها
  function next(G) {
    if (G.phase !== 'result') return; G.cur = -1; G.time = TIME; G.turns++; G.skip = [];
    if (!up(G).length) { G.over = true; G.phase = 'over'; return; }
    // أقصى ما يلزم جولتان: من تُجووز مرة يحق له بعدها
    for (let k = 0; k < G.teams.length * 2; k++) { step(G); if (open(G).length) break; G.skip.push(G.turn); G.teams[G.turn].block = -1; }
    G.phase = G.ask ? 'ask' : 'pick';
  }
  // لفّ الدور على الكل وما أحد عرف: نعرض على المقدّم إنزال الباقي (اختياري)
  const dried = (G) => G.dry >= Math.max(4, G.teams.length) && up(G).length > 0;
  // تراجعوا بعد ما انكشفت نقاط علم: نقاط الأعلام الباقية من المستوى نفسه تُخلط، فلا يستفيد أحد
  function remix(G, rnd = Math.random) { [1, 2, 3].forEach((v) => { const at = up(G).filter((i) => G.flags[i].lv === v), p = shuffle(at.map((i) => G.flags[i].pts), rnd); at.forEach((i, k) => { G.flags[i].pts = p[k]; }); }); }
  return { SIZES, TIME, SHORT, POINTS, pool, sizesFor, families, create, up, can, open, answered, pick, unpick, judge, next, dried, remix, shuffle };
});
