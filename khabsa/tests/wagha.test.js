// ساحة الوغى بلا مشهد: معارك كاملة بآليين والحكم من السجل. node khabsa/tests/wagha.test.js [مرات]
const fs = require('fs'), path = require('path'), A = require('assert'), D = path.join(__dirname, '..') + '/'; global.window = global; global.self = global; global.Core = require(D + 'core.js'); global.addEventListener = () => {}; global.matchMedia = () => ({ matches: false }); global.Live = { track: () => ({ push() {}, at: () => null }) }; global.W3 = { ok: () => false }; global.Cast = { svg: () => '' }; global.Snd = { play() {} };
for (const f of ['realm', 'wagha']) (0, eval)(fs.readFileSync(D + 'worlds/' + f + '.js', 'utf8'));
const G = Core.list.wagha, W0 = G.T, K = +process.argv[2] || 4, T = [];
let clock = 0; const real = Date.now; Date.now = () => clock;
for (const gs of ['wagha', 'wagha.1']) for (const n of [2, 3, 4, 6, 8, 10]) { let kos = 0, sw = 0, ar = 0, bl = 0, storm = 0, heal = 0, ev = 0, top = 0, cr = 0;
  for (let q = 0; q < K; q++) { const p = {}; for (let i = 0; i < n; i++) p['bot0000' + i] = { n: 'ل' + i, av: '00', j: i, on: true, b: true }; let s = Core.next(Core.start(Core.lobby('bot00000', 3, 0, 'seed' + q, gs), p, 0, true), p, {}, 0); s.t0 = 0; clock = 1e6; const t0 = clock, a = {}, w = {}, mem = {};
    const num = (v) => Object.keys(v).forEach((k) => A(typeof v[k] === 'number' && isFinite(v[k]) && v[k] >= -1e5 && v[k] <= 1e6, k + ' ' + v[k]));
    const c = { s, p, a, get w() { return w; }, me: null, tv: true, now: () => clock - t0, boss: () => true, onTimeout() {}, live(i, m) { num(m); (a[i] = a[i] || {}).m = m; return true; }, put(i, k, v) { num(v); const o = a[i] = a[i] || {}; if (k.startsWith('s/')) { const j = +k.slice(2); A(j < 1000); o.s = o.s || {}; A(!o.s[j], 'خانة مكررة'); o.s[j] = v; } else { A(!o[k]); o[k] = v; } }, share(i, e) { if (w[i]) return Promise.resolve(false); w[i] = Object.assign({}, e); return Promise.resolve(true); } };
    const X = W0.engine(c); X.ids.forEach((i) => { A(X.M.free(...W0.start(s, i).slice(0, 2), .5), 'بداية مسدودة'); });
    for (let t = 0; t < W0.TIME + 700; t += 50) { clock = t0 + t; X.sync(); if (t % 200 === 0) X.ids.forEach((i) => X.drive(i, mem[i] = mem[i] || {})); X.tick({ x: 0, y: 0 }, t); X.ids.forEach((i) => { const b = X.unit(i).B; A(Math.hypot(b.x, b.z) <= W0.R0 + .2 && isFinite(b.a), 'خرج من الساحة'); const h = X.st.hp[i]; A(h > 0 && h <= 100, 'دم ' + h); }); }
    X.ids.forEach((i) => { const f = a[i] && a[i].f; A(f && [f.o, f.n, f.t, f.d].every(Number.isInteger) && f.n <= 9999 && f.t <= 99999, 'نتيجة ' + JSON.stringify(f)); });
    const z = W0.replay(s, a, w), z2 = W0.replay(s, JSON.parse(JSON.stringify(a)), w); A.equal(JSON.stringify(z), JSON.stringify(z2)); X.ids.forEach((i) => A.equal(z.n[i], a[i].f.n, 'الحكم يطابق المكتوب'));
    const r = G.rank(s, a); A.equal(r.ord.length, n); A.equal(r.ok[r.ord[0]], 1); A.equal(r.place[r.ord[0]], 0);
    X.ids.forEach((i) => Object.values(a[i].s || {}).forEach((e) => { ev++; if (e.k === 1) { e.b ? bl++ : e.w === 1 ? sw++ : ar++; } if (e.k === 3) storm++; })); kos += z.ko.length; heal += Object.keys(w).length; cr += z.ko.filter((k) => k.crown && k.by).length; top += Math.max(...Object.values(z.n)); }
  const m = (v) => +(v / K).toFixed(1); T.push({ المكان: gs, اللاعبون: n, طيحات: m(kos), 'أعلى نقاط': m(top), 'إصابات سيف': m(sw), 'إصابات سهم': m(ar), صدّات: m(bl), عاصفة: m(storm), ماء: m(heal), راية: m(cr), سجلات: m(ev) }); }
Date.now = real; console.table(T);
// الحكم: الحماية بعد الرجوع، والراية بنقطتين، والميت لا يضرب
{ const s = { act: 'aaaaaaaa,bbbbbbbb,cccccccc', seed: 'x', k: '1' }, h = (t, j, d) => ({ k: 1, t, j, d, w: 1, i: 0, b: 0, a: 0 }); const a = { aaaaaaaa: { s: { 0: h(5000, 1, 60), 1: h(5400, 1, 60), 2: h(6000, 1, 60), 3: h(9000, 1, 60), 4: h(11000, 1, 100) } }, bbbbbbbb: { s: { 0: h(5500, 0, 100) } }, cccccccc: { s: { 0: h(12000, 0, 100) } } }, z = W0.replay(s, a, {});
  A.equal(z.ko.length, 3); A.equal(z.n.aaaaaaaa, 2, 'طيحتان'); A.equal(z.falls.bbbbbbbb, 2); A.equal(z.n.bbbbbbbb, 0, 'الميت لا يضرب'); A.equal(z.n.cccccccc, 2, 'إسقاط صاحب الراية بنقطتين'); A.equal(z.dealt.aaaaaaaa, 200); }
console.log('نجحت');
