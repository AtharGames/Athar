// قواعد «دوس وأنا ألف»: node khabsa/tests/duo.test.js
const C = require('../core.js'), L = require('../games/duo.js'), A = require('assert');
const S = (n, i = 0, o = {}) => Object.assign({ act: [...Array(n)].map((_, k) => 'p' + k).join(','), seed: 's' + i, k: '1-0-0' }, o), P = (n, bots = 0) => Object.fromEntries([...Array(n)].map((_, k) => ['p' + k, { b: k >= n - bots }]));
// الفرق: كل لاعب في سيارة واحدة، والبشر مع بعض، والفردي معه آلي
for (let n = 2; n <= 10; n++) for (let b = 0; b < n; b++) for (let i = 0; i < 20; i++) { const s = S(n, i), p = P(n, b), T = L.teams(s, p), all = T.flatMap((t) => t.ids).filter(Boolean); A.equal(new Set(all).size, n); A.equal(T.length, Math.ceil(n / 2)); A(T.filter((t) => t.ids.filter(Boolean).length === 1).length === n % 2); const mix = T.filter((t) => t.ids[0] && t.ids[1] && p[t.ids[0]].b !== p[t.ids[1]].b).length; A(mix <= 1); }
{ const T = L.teams(S(2, 1, { duel: { i: 0, need: {} } }), P(2)); A.equal(T.length, 2); A(T.every((t) => t.ids.filter(Boolean).length === 1)); }
// الخطوات ثابتة على الساعة: جهاز سريع وجهاز بطيء يصلان إلى الحال نفسه
{ const c = L.course('x1'), run = (dt) => { const B = L.body(0, 0), q = (t) => ({ g: t % 4000 < 3000 ? 1 : 0, i: Math.floor(t / 1600) % 2 ? .4 : -.4 }); for (let t = 0; t <= 24000; t += dt) L.step(B, c, t, q(Math.floor(t / 480) * 480), [], () => {}); return B; }, a = run(16), b = run(48), d = run(96); A(Math.abs(a.y - b.y) < 1.2 && Math.abs(a.y - d.y) < 2.5, `${a.y} ${b.y} ${d.y}`); }
// التبديل: السيارات واقفة أثناءه، وكل القيم مقبولة في القاعدة
{ const c = L.course('x2'), B = L.body(0, 0); let y0 = 0; for (let t = 0; t <= L.SWAP + L.HOP; t += 16) { L.step(B, c, t, { g: 1, i: 0 }, [], () => {}); if (t <= L.SWAP) y0 = B.y; A(Number.isFinite(B.y + B.x + B.v + B.z + B.w) && Math.abs(B.x) <= L.W); } A(B.y - y0 < .5); }
// راس الطعس: السرعة وحدها تقرر. الهادي لا يخسر، والمستعجل يخسر أكثر كلما أسرع
for (let i = 0; i < 40; i++) { const c = L.course('c' + i); c.D.forEach((d) => { let was = 7; [4, 5, 6.7, 8.3, 10.5].forEach((v, k) => { const B = L.body(c.cx(d.top - .3), 4000); Object.assign(B, { y: d.top - .3, v, z: c.H(d.top - .3), w: c.slope(d.top - .3) * v }); const c2 = Object.assign({}, c, { O: [], cargo: 0 }); for (let t = 4000; t < 7000; t += 16) L.step(B, c2, t, { g: 0, i: 0 }, [], () => {}); A(B.b <= was); if (k < 2) A.equal(B.b, L.LOAD); if (k === 4) A(B.b <= 3); was = B.b; }); }); }
// الممر مفتوح: حول كل عثرة مساحة لسيارة
for (let i = 0; i < 200; i++) { const c = L.course('o' + i); c.O.forEach((o) => { const right = L.W - (o.x + o.r + .72), left = o.x - o.r - .72 + L.W; A(Math.max(right, left) > 2.2); A(o.y > 12 && o.y < c.L); }); A(c.L > 300 && c.L < 380, c.L); }
// الترتيب: الاثنان بمركز واحد، وثلاث ثوانٍ لكل قطعة، ومن لم يصل بعد الواصلين
{ const s = S(6, 3), p = P(6), T = L.teams(s, p), a = {}; L.know(s, p); const put = (k, e, m) => T[k].ids.forEach((i) => { a[i] = { s: e ? { 9: e } : {}, m, f: { o: e ? 1 : 0, n: 0, t: 0, d: 0 } }; }); put(0, { t: 50000, b: 6 }); put(1, { t: 45000, b: 4 }); put(2, null, { c: 1, t: 60000, y: 200, b: 5 });
  const r = L.rank(s, a); T[0].ids.forEach((i) => { A.equal(r.place[i], 0); A.equal(r.ok[i], 1); }); T[1].ids.forEach((i) => A.equal(r.place[i], 1)); T[2].ids.forEach((i) => { A.equal(r.place[i], 2); A.equal(r.ok[i], 0); }); A.equal(r.ord.length, 6); }
// لاعبان: سيارة واحدة أمام سيارتين آليتين تصلان دائمًا، وفي وقت قريب
const g = [[], []]; for (let i = 0; i < 60; i++) { const s = S(2, i); [0, 1].forEach((k) => { const x = L.ghost(s, k); A(x.end, 'الآلي لم يصل'); g[k].push(L.cost({ t: x.end, b: x.b }) / 1000); A.equal(L.ghost(s, k), x); }); const e = { t: 40000, b: 6 }, r = L.rank(s, { p0: { s: { 9: e } }, p1: { s: { 9: e } } }); A.equal(r.place.p0, r.place.p1); A(r.place.p0 <= 2); }
const md = (l) => l.sort((x, y) => x - y)[l.length >> 1]; console.log('زمن الآليين مع الجزاء', md(g[0]).toFixed(1), md(g[1]).toFixed(1)); console.log('كل فحوص السيارة نجحت');
