// العالمان بلا مشهد: جولات كاملة بآليين. node tests/worlds.test.js [مرات]
const fs = require('fs'), path = require('path'), A = require('assert'), D = path.join(__dirname, '..') + '/'; global.window = global; global.self = global; global.Core = require(D + 'core.js'); global.addEventListener = () => {}; global.Live = { track: () => ({ push() {}, at: () => null }) }; global.W3 = { ok: () => false }; global.Cast = { svg: () => '' }; global.Snd = { play() {} };
for (const f of ['realm', 'farm', 'habsha', 'thalj']) (0, eval)(fs.readFileSync(D + 'worlds/' + f + '.js', 'utf8'));
const K = +process.argv[2] || 6, T = [];
for (const g of ['habsha', 'thalj']) for (let n = 2; n <= 10; n++) { let wins = 0, sum = 0; const G = Core.list[g];
  for (let q = 0; q < K; q++) { const p = {}; for (let i = 0; i < n; i++) p['b' + i] = { n: 'ل' + i, av: '00', j: i, on: true, b: true }; let s = Core.next(Core.start(Core.lobby('b0', 3, 0, 'seed' + q, g), p, 0, true), p, {}, 0), t = 0; const a = {}, w = {}, d = s.d; s.t0 = 0;
    const c = { s, p, a, get w() { return w; }, me: null, tv: true, now: () => t, boss: () => true, onTimeout() {}, live(i, m) { (a[i] = a[i] || {}).m = m; return true; }, put(i, k, v) { (a[i] = a[i] || {})[k] = v; }, share(i, e) { A(!w[i]); w[i] = Object.assign({}, e); return Promise.resolve(true); } }, box = { innerHTML: '', isConnected: true, querySelector: () => box };
    Realm.play(c, box, G.T.R); const X = Realm.cur, M = X.M;
    for (; t < d + 400 && !X.ids.every((i) => a[i] && a[i].f); t += 200) { X.sync(); X.ids.forEach((i) => { if (!(a[i] && a[i].f)) X.drive(i, t >= d - 400); const b = X.bots[i].B; A(Math.abs(b.x) <= M.S && Math.abs(b.z) <= M.S, 'خرج من العالم'); }); }
    X.ids.forEach((i) => { const f = a[i].f; A(f && [f.o, f.n, f.t, f.d].every(Number.isInteger) && f.n <= 9999 && f.t <= 99999, 'نتيجة ' + JSON.stringify(f)); });
    const L = Object.keys(w).map((k) => w[k]), z = G.T.replay(s, L), r = G.rank(s, a); A.deepEqual(JSON.stringify(z.n), JSON.stringify(X.st.n)); A.equal(r.ord.length, n); A(Object.values(r.ok).some(Boolean), 'بلا فائز'); if (X.st.over) wins++; sum += t; Realm.stop(); }
  T.push([G.name, n, 'فاز الصائدون ' + wins + '/' + K, 'ثوانٍ ' + Math.round(sum / K / 1000)]); }
console.table(T);
// خيار الملعب داخل قائمة الألعاب
{ const s = { gs: 'golf.74,tile', seed: 'x', gm: 1, r: 0 }; A.deepEqual(Core.names(s.gs), ['golf', 'tile']); A.equal(Core.opt(s, 'golf'), 256); A.equal(Core.opt(s, 'tile'), 0); }
console.log('نجحت');
