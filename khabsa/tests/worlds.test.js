// العالمان بلا مشهد: جولات كاملة بآليين. node tests/worlds.test.js [مرات]
const fs = require('fs'), path = require('path'), A = require('assert'), D = path.join(__dirname, '..') + '/'; global.window = global; global.self = global; global.Core = require(D + 'core.js'); global.addEventListener = () => {}; global.Live = { track: () => ({ push() {}, at: () => null }) }; global.W3 = { ok: () => false }; global.Cast = { svg: () => '' }; global.Snd = { play() {} };
for (const f of ['realm', 'farm', 'imam', 'habsha', 'thalj']) (0, eval)(fs.readFileSync(D + 'worlds/' + f + '.js', 'utf8'));
const K = +process.argv[2] || 6, T = [];
for (const gs of ['habsha', 'habsha.1', 'thalj', 'thalj.1']) for (let n = 2; n <= 10; n++) { let wins = 0, sum = 0; const g = Core.names(gs)[0], G = Core.list[g];
  for (let q = 0; q < K; q++) { const p = {}; for (let i = 0; i < n; i++) p['b' + i] = { n: 'ل' + i, av: '00', j: i, on: true, b: true }; let s = Core.next(Core.start(Core.lobby('b0', 3, 0, 'seed' + q, gs), p, 0, true), p, {}, 0), t = 0; const a = {}, w = {}, d = s.d; s.t0 = 0;
    const c = { s, p, a, get w() { return w; }, me: null, tv: true, now: () => t, boss: () => true, onTimeout() {}, live(i, m) { (a[i] = a[i] || {}).m = m; return true; }, put(i, k, v) { (a[i] = a[i] || {})[k] = v; }, share(i, e) { A(!w[i]); w[i] = Object.assign({}, e); return Promise.resolve(true); } }, box = { innerHTML: '', isConnected: true, querySelector: () => box };
    Realm.play(c, box, G.T.R); const X = Realm.cur, M = X.M;
    for (; t < d + 400 && !X.ids.every((i) => a[i] && a[i].f); t += 200) { X.sync(); X.ids.forEach((i) => { if (!(a[i] && a[i].f)) X.drive(i, t >= d - 400); const b = X.bots[i].B; A(Math.abs(b.x) <= M.S && Math.abs(b.z) <= M.S, 'خرج من العالم'); }); }
    X.ids.forEach((i) => { const f = a[i].f; A(f && [f.o, f.n, f.t, f.d].every(Number.isInteger) && f.n <= 9999 && f.t <= 99999, 'نتيجة ' + JSON.stringify(f)); });
    const L = Object.keys(w).map((k) => w[k]), z = G.T.replay(s, L), r = G.rank(s, a); A.deepEqual(JSON.stringify(z.n), JSON.stringify(X.st.n)); A.equal(r.ord.length, n); A(Object.values(r.ok).some(Boolean), 'بلا فائز'); if (X.st.over) wins++; sum += t; Realm.stop(); }
  T.push([G.name + (gs.includes('.') ? ' (الجامعة)' : ''), n, 'فاز الصائدون ' + wins + '/' + K, 'ثوانٍ ' + Math.round(sum / K / 1000)]); }
console.table(T);
// خيار الملعب داخل قائمة الألعاب
{ const s = { gs: 'golf.74,tile', seed: 'x', gm: 1, r: 0 }; A.deepEqual(Core.names(s.gs), ['golf', 'tile']); A.equal(Core.opt(s, 'golf'), 256); A.equal(Core.opt(s, 'tile'), 0); }
// خريطة سكن الجامعة: كل المعالم موجودة في كل المقاسات، والأماكن كلها متصلة بالدوّار
for (const [g, hide] of [['habsha', true], ['thalj', false]]) for (let n = 2; n <= 10; n++) for (let q = 0; q < 40; q++) {
  const l = [...Array(n)].map((_, i) => 'p' + i), s = { seed: 'm' + q, gm: 1, r: 0, act: l.join(','), gs: g + '.1' }, R = Core.list[g].T.R || { map: Core.list[g].T.map }, M = R.map(s), at = M.at, tag = `${g} ${n} ${q}`;
  A.equal(M.mosque.length, 3, tag); A(M.tower.length >= 2 && M.villa.length >= 3 && M.old.length >= 2, `${tag} عمارات ${M.tower.length} فلل ${M.villa.length} قديم ${M.old.length}`); if (hide) A(M.shade.length && M.prop.length > 20 && M.npc.length > 8, tag);
  const S = M.solid, box = (o) => (o.r ? [o.x - o.r, o.x + o.r, o.z - o.r, o.z + o.r] : [o.x - o.w / 2, o.x + o.w / 2, o.z - o.d / 2, o.z + o.d / 2]), big = S.filter((o) => (o.h || 0) >= 3 && !o.r && o.w > 2 && o.d > 2); for (const a of big) for (const b of S) { if (a === b) continue; const u = box(a), v = box(b); A(!(u[0] < v[1] - .05 && u[1] > v[0] + .05 && u[2] < v[3] - .05 && u[3] > v[2] + .05), `${tag} تداخل ${JSON.stringify([a, b])}`); }
  const goal = { pitch: at.pitch, court: at.court, garden: { x: at.garden.x - at.garden.w * .4, z: at.garden.z }, plaza: { x: at.plaza.x - at.plaza.w / 2 + .9, z: at.plaza.z }, nursery: M.zone.find((z) => z.p === 'nurs') }; const H = M.S | 0, W = H * 2 + 1, seen = new Uint8Array(W * W), Q = [[Math.round(at.hub[0]), Math.round(at.hub[1] + 4)]], fr = (x, z) => M.free(x, z, .62); while (Q.length) { const [x, z] = Q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = z + b, k = (v + H) * W + u + H; if (Math.abs(u) > H || Math.abs(v) > H || seen[k] || !fr(u, v) || !fr(x + a / 2, z + b / 2)) continue; seen[k] = 1; Q.push([u, v]); } }
  let lost = 0; for (let z = -H; z <= H; z++) for (let x = -H; x <= H; x++) if (fr(x, z) && !seen[(z + H) * W + x + H]) lost++; A(lost < 90, `${tag} جيوب مغلقة ${lost}`);
  for (const k in goal) { const e = goal[k]; let hit = 0; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (seen[(Math.round(e.z) + b + H) * W + Math.round(e.x) + a + H]) hit++; A(hit, `${tag} لا طريق إلى ${k}`); }
  if (R.start) l.forEach((i) => { const p = R.start(s, i); A(M.free(p[0], p[1], .6), `${tag} بداية مسدودة`); }); }
console.log('نجحت');
