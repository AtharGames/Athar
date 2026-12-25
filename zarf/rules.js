/* =========================================================
   الظرف السري | القواعد: منطق صرف بلا واجهة
   تستعمله اللعبة (app.js) والمحاكاة (tests/sim.js) بالحساب نفسه، فما تقيسه المحاكاة هو ما يُلعب فعلًا.

   أنواع الظروف:  plus زيادة، minus خصم، dbl دبل للدور القادم، swap تبديل نقاط، empty فاضي
   مراحل الدور:   ask سؤال ← pick اختيار ظرف ← advise شور المشاور ← sealed القرار اتُّخذ والختم سليم
                  ← swap اختيار من نبدّل معه (للتبديل فقط) ← result النتيجة ← الدور التالي
   ========================================================= */
(function (root, make) {
  const R = make();
  if (typeof module === 'object' && module.exports) module.exports = R; else root.ZarfRules = R;
})(typeof self !== 'undefined' ? self : this, () => {
  'use strict';
  const SIZES = [16, 24, 36];
  // الظروف الخاصة قليلة، والباقي ٦٠٪ زيادة و٤٠٪ خصم
  const SPECIAL = { 16: { dbl: 1, swap: 1, empty: 1 }, 24: { dbl: 2, swap: 1, empty: 1 }, 36: { dbl: 2, swap: 2, empty: 2 } };
  // قيم تتكرر بالترتيب، فكل مباراة فيها الصغير والكبير بنفس النسبة تقريبًا
  const PLUS = [100, 200, 150, 50, 300, 100, 200, 150, 250, 50, 150, 100], MINUS = [100, 200, 50, 150, 300, 100, 150, 200, 50, 250, 100, 150];
  const LIE = 1 / 3, LATE_DBL = 100;
  // حركات المشاور: كل مباراة تتوزع عليها ثلاث درجات دلالة. الاحتمالات: عند المناورة، وعند الصدق
  const TELLS = ['shemagh', 'beard', 'coffee'], POWER = { strong: [0.42, 0.04], mid: [0.24, 0.08], weak: [0.1, 0.12] };

  const shuffle = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const POINTS = (e) => e.k === 'plus' || e.k === 'minus';

  function plan(n) { const s = SPECIAL[n], p = n - s.dbl - s.swap - s.empty, plus = Math.round(p * 0.6); return { plus, minus: p - plus, dbl: s.dbl, swap: s.swap, empty: s.empty }; }
  // أدوار متساوية لكل فريق: ما زاد عن القسمة يبقى مقفولًا على الرف ويُكشف آخر المباراة
  const roundsFor = (n, teams) => Math.floor(n / teams);

  function tellMap(r) { const [a, b, c] = shuffle(TELLS, r); return { strong: a, mid: b, weak: c }; }
  function tellFor(lie, map, r) { let x = r(); for (const k of ['strong', 'mid', 'weak']) { const p = POWER[k][lie ? 0 : 1]; if (x < p) return map[k]; x -= p; } return ''; }

  function build(n, r, map) {
    const p = plan(n), l = [];
    const p0 = Math.floor(r() * PLUS.length), m0 = Math.floor(r() * MINUS.length);
    for (let i = 0; i < p.plus; i++) l.push({ k: 'plus', v: PLUS[(p0 + i) % PLUS.length] });
    for (let i = 0; i < p.minus; i++) l.push({ k: 'minus', v: MINUS[(m0 + i) % MINUS.length] });
    ['dbl', 'swap', 'empty'].forEach((k) => { for (let i = 0; i < p[k]; i++) l.push({ k, v: 0 }); });
    // عدد المناورات ثلث الظروف، يزيد أو ينقص واحدًا حتى لا يُحسب بالعدّ. ويخف نصيب ظرف التبديل منها: أثره أكبر من كل ما سواه،
    // ولولا هذا لكان «خذوا كل شي ولا تسمعون له» أنفع من سماع شوره (tests/sim.js)
    const lies = Math.round(n * LIE) + Math.floor(r() * 3) - 1, sly = l.map((e, i) => [i, r() * (e.k === 'swap' ? 0.45 : 1)]).sort((a, b) => b[1] - a[1]).slice(0, lies).map((x) => x[0]);
    l.forEach((e, i) => { e.lie = sly.includes(i); });
    return shuffle(l, r).map((e) => ({ k: e.k, v: e.v, lie: e.lie, tell: tellFor(e.lie, map, r), coin: r() < 0.5, open: false, by: -1, to: -1 }));
  }

  /* ---------- مباراة جديدة ---------- */
  function create({ teams, n, ask = false, advisor = 'auto', rnd = Math.random }) {
    const tells = tellMap(rnd);
    return {
      teams: teams.map((t) => ({ name: t.name, color: t.color, score: 0, dbl: false })), n, env: build(n, rnd, tells), tells, advisor, ask,
      rounds: roundsFor(n, teams.length), round: 0, turn: 0, phase: ask ? 'ask' : 'pick', cur: -1, to: -1, mute: false, say: null, last: null, over: false,
      used: { take: [], give: [] }, stat: { honest: 0, sly: 0 }
    };
  }
  const turnsLeft = (G, t) => G.rounds - 1 - G.round + (t > G.turn ? 1 : 0);

  // هل أخذ الظرف هو القرار الأنفع للفريق؟ (الفاضي ما له أنفع، فشوره عشوائي)
  const good = (e) => (e.k === 'empty' ? e.coin : e.k !== 'minus');

  // lines: عدد الجمل في كل اتجاه. تُختار الجملة من اتجاه الشور فقط، فلا علاقة لصياغتها بصدقه
  function pick(G, i, { lines = { take: 1, give: 1 }, rnd = Math.random } = {}) {
    const e = G.env[i]; if (G.phase !== 'pick' || !e || e.open) return false;
    G.cur = i; G.phase = 'advise'; G.to = -1;
    if (G.advisor !== 'auto' || G.mute) { G.say = null; return true; }
    const dir = good(e) !== e.lie ? 'take' : 'give'; let free = Array.from({ length: lines[dir] }, (_, k) => k).filter((k) => !G.used[dir].includes(k));
    if (!free.length) { G.used[dir] = []; free = Array.from({ length: lines[dir] }, (_, k) => k); }
    const line = free[Math.floor(rnd() * free.length)]; G.used[dir].push(line); G.say = { dir, line, tell: e.tell }; return true;
  }
  // الجواب الغلط: يختارون ظرفهم لكن بلا شور
  function answered(G, right) { if (G.phase !== 'ask') return; G.mute = !right; G.phase = 'pick'; }

  function decide(G, to) { if (G.phase !== 'advise' || !G.teams[to]) return false; G.to = to; G.phase = 'sealed'; return true; }

  // كسر الختم: تُحسب النتيجة فورًا وتُحفظ، ثم تلحقها الحركة
  function open(G) {
    if (G.phase !== 'sealed') return null; const e = G.env[G.cur], me = G.teams[G.turn], t = G.teams[G.to];
    e.open = true; e.by = G.turn; e.to = G.to;
    const L = { env: G.cur, by: G.turn, to: G.to, k: e.k, v: 0, x2: false, before: t.score, sly: null };
    if (POINTS(e)) { L.x2 = me.dbl; me.dbl = false; L.v = (e.k === 'plus' ? 1 : -1) * e.v * (L.x2 ? 2 : 1); t.score += L.v; }
    else if (e.k === 'dbl') { if (turnsLeft(G, G.to) > 0) t.dbl = true; else { L.late = true; L.v = LATE_DBL; t.score += LATE_DBL; } }
    if (G.say && e.k !== 'empty') { L.sly = e.lie; G.stat[e.lie ? 'sly' : 'honest']++; }
    G.last = L; G.phase = e.k === 'swap' ? 'swap' : 'result'; return L;
  }
  // with = -1: يبقون على نقاطهم
  function swap(G, w) {
    if (G.phase !== 'swap' || w === G.to) return false; const a = G.teams[G.to], b = G.teams[w];
    G.last.with = b ? w : -1; if (b) { [a.score, b.score] = [b.score, a.score]; G.last.v = a.score - b.score; } G.phase = 'result'; return true;
  }
  function next(G) {
    if (G.phase !== 'result') return; G.cur = -1; G.to = -1; G.say = null; G.mute = false; G.turn++;
    if (G.turn >= G.teams.length) { G.turn = 0; G.round++; }
    if (G.round >= G.rounds) { G.over = true; G.phase = 'over'; G.turn = 0; } else G.phase = G.ask ? 'ask' : 'pick';
  }
  // بعد التراجع إلى الاختيار: ما شافوه أو سمعوا شوره يُخلط مع بقية المقفول، فلا يستفيد منه أحد
  function reshuffle(G, rnd = Math.random) { const at = G.env.map((e, i) => (e.open ? -1 : i)).filter((i) => i >= 0), l = shuffle(at.map((i) => G.env[i]), rnd); at.forEach((i, k) => { G.env[i] = l[k]; }); }

  return { SIZES, TELLS, LATE_DBL, plan, roundsFor, create, pick, answered, decide, open, swap, next, reshuffle, turnsLeft, good, POINTS };
});
