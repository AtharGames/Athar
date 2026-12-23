// قواعد «فيها ملح»: node khabsa/tests/salt.test.js
const C = require('../core.js'), L = require('../games/salt.js'), A = require('assert'), cr = require('crypto');
A.equal(L.sha('خبصة'.replace(/./g, 'a')).map((v) => v.toString(16).padStart(8, '0')).join(''), cr.createHash('sha256').update('aaaa').digest('hex'));
const rnd = C.rng('salt'), N = (n) => Math.floor(rnd() * n), sec = (c) => ({ c, a: N(1e6), b: N(1e6), d: N(1e6), e: N(1e6) });
const S = (n, i = 0) => ({ act: [...Array(n)].map((_, k) => 'p' + k).join(','), seed: 's' + i, k: '1-0-0' });
// جولة مكتوبة: سعد ملّح كوب 1، ومحمد شربه. ومن سُبق على كوب يأخذ غيره، والختم المزوّر لا يُحسب
{ const s = S(2), o = sec(1), a = { p0: { s: { 0: L.seal(s, 'p0', 0, 0, o), 2: { c: 0, t: 9000 }, 3: o }, f: { o: 1, n: 0, t: 0, d: 0 } }, p1: { s: { 2: { c: 1, t: 9100 } }, f: { o: 1, n: 0, t: 0, d: 0 } } };
  A.deepEqual(L.salts(s, a, 0), { 1: ['p0'] }); A.deepEqual(L.drinks(s, a, 0), { p0: 0, p1: 1 }); const q = L.sip(s, a, 0); A.equal(q.p0.pts, 3); A.equal(q.p1.pts, 0); A.deepEqual(q.p1.bad, ['p0']);
  const r = L.rank(s, a); A.equal(r.ord[0], 'p0'); A.deepEqual(r.ok, { p0: 1, p1: 0 }); A.equal(r.n.p0, 3);
  const z = JSON.parse(JSON.stringify(a)); z.p0.s[3].c = 0; A.deepEqual(L.salts(s, z, 0), {}); // غيّر رأيه بعد القفل
  z.p1.s[2] = { c: 0, t: 8000 }; const d = L.drinks(s, z, 0); A.equal(d.p1, 0); A(d.p0 !== 0 && d.p0 < 4); // الأسبق يأخذ الكوب
  const own = JSON.parse(JSON.stringify(a)); own.p0.s[2].c = 1; own.p1.s[2].c = 0; A.equal(L.sip(s, own, 0).p0.pts, 0); } // شرب ملحه بنفسه
// الخط الزمني: كل الأوقات داخل الجولة ومتسلسلة
{ let was = ''; const seq = []; for (let t = 0; t < L.TIME; t += 50) { const n = L.at(t); A(n.u >= 0 && n.r >= 0 && n.r < 4); if (n.ph + n.r !== was) { was = n.ph + n.r; seq.push(was); } } A.deepEqual(seq, ['lead0', 'salt0', 'pick0', 'sip0', 'salt1', 'pick1', 'sip1', 'salt2', 'pick2', 'sip2', 'salt3', 'pick3', 'sip3', 'end3']); }
// آلاف الجولات بعشوائي: لا كوب لاثنين، وكل القيم مقبولة في قواعد القاعدة، والنقاط متوازنة
const st = [];
for (let n = 2; n <= 10; n++) { let sum = 0, bad = 0, sips = 0, ties = 0; const M = 250;
  for (let m = 0; m < M; m++) { const s = S(n, n * 1e4 + m), ids = C.actOf(s), K = L.cupsFor(n), a = {}; ids.forEach((i) => { a[i] = { s: {}, f: { o: 1, n: 0, t: 0, d: 0 } }; });
    for (let r = 0; r < 4; r++) { const own = {}; ids.forEach((i) => { own[i] = C.shuffle([...Array(K).keys()], rnd).slice(0, L.many(n, r)); own[i].forEach((c, q) => { const o = sec(c); a[i].s[r * 10 + q] = L.seal(s, i, r, q, o); a[i].s[r * 10 + 3 + q] = o; }); });
      ids.forEach((i) => { const f = [...Array(K).keys()].filter((c) => !own[i].includes(c)); a[i].s[r * 10 + 2] = { c: f[N(f.length)], t: 7000 + N(6000) }; }); }
    ids.forEach((i) => Object.values(a[i].s).forEach((v) => Object.values(v).forEach((x) => A(Number.isInteger(x) && x >= 0 && x <= 1e6))));
    for (let r = 0; r < 4; r++) { const d = Object.values(L.drinks(s, a, r)); A.equal(new Set(d).size, n); A(d.every((c) => c >= 0 && c < K)); }
    const T = L.tally(s, a), R = L.rank(s, a); ids.forEach((i) => { sum += T[i].p; bad += T[i].z; sips += 4; A(R.n[i] <= 9999); }); A.equal(R.place[R.ord[0]], 0); A.equal(R.ok[R.ord[0]], 1); if (R.place[R.ord[1]] === 0) ties++; }
  st.push({ لاعبون: n, 'متوسط النقاط': (sum / M / n).toFixed(1), 'شربات مالحة٪': Math.round(bad / sips * 100), 'تعادل الأول٪': Math.round(ties / M * 100) }); }
console.table(st); console.log('كل فحوص الملح نجحت');
