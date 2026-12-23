const C = require('../core.js'), G = require('../games/golf-sim.js'), A = require('assert');
C.reg(G); C.reg(Object.assign({}, G, { id: 'two' })); C.reg(Object.assign({}, G, { id: 'three' }));
const P = (n, off = []) => Object.fromEntries([...Array(n)].map((_, i) => ['p' + i, { n: 'ل' + i, av: '0' + i, j: i, on: !off.includes('p' + i) }]));
const f = (o, n, t, d) => ({ s: {}, f: { o, n, t, d } });
// ترتيب القولف: الضربات ثم القرب، والتساوي يتقاسم المركز
{ const s = { act: 'a,b,c,d,e' }, r = G.rank(s, { a: f(1, 3, 9000, 0), b: f(1, 2, 20000, 0), c: f(1, 3, 8000, 0), d: f(0, 6, 1, 50) });
  A.equal(r.ord[0], 'b'); A.equal(r.place.a, 1); A.equal(r.place.c, 1); A.equal(r.place.d, 3); A.deepEqual(r.ok, { a: 1, b: 1, c: 1, d: 0, e: 0 });
  A.deepEqual(C.rankPts(r, ['a', 'b', 'c', 'd', 'e', 'z'], [5, 3, 2], 1), { a: 3, b: 5, c: 3, d: 1, e: 1, z: 1 }); }
// كرة تصدم كرة ساكنة فتتحرك من مكانها، ومن ترتد إلى الماء يرجع لمكانه قبل الضربة
{ const L = G.build(Object.assign({}, G.HOLES[8], { round: [], tun: [], river: [], stone: [], sandy: [], hole: [40, 40] }), 'x'), E = G.engine(L, ['a', 'b']); G.apply(E, { id: 'b', k: 300, a: 0, b: 0, h: 0, x0: -1, y0: -1, x1: 180, y1: 300 }); const W = [null]; E.i = 0; const r = G.record(E, 'a', { a: 0, b: -400, k: 400 }); G.apply(E, r); const E0 = { ...E }; G.advance(E, E.ready, []); A(E.balls.b.y < 280, 'المصدومة تحركت ' + E.balls.b.y); A(Math.abs(E.balls.a.y - 300) < 40, 'الصادمة توقفت قربها ' + E.balls.a.y); }
// «ارجع شاغب»: الرمية تُحسب مرة ولو أصابت اثنين، وثلاث إصابات بنقطة لمن خرج فقط، ولا تتجاوز 10
{ C.reg(Object.assign({}, G, { id: 'mis', mis: true, rank: (s) => { const o = C.actOf(s); return { ord: o, place: Object.fromEntries(o.map((i, k) => [i, k])), ok: Object.fromEntries(o.map((i, k) => [i, k ? 0 : 1])), n: {} }; } }));
  const h = (j, i) => ({ t: 1, j, i }), s = { v: 1, ph: 'play', act: 'p0,p1,p2,p3', g: 'mis', gs: 'mis', gm: 1, r: 0, R: 5, sc: { p0: 0, p1: 0, p2: 0, p3: 0 } }, a = { p0: { s: { 0: { t: 5, x: 1, y: 1 }, 750: h(3, 0), 751: h(3, 1), 752: h(2, 0) }, f: { o: 1, n: 0, t: 0, d: 0 } }, p1: { s: { 750: h(3, 1), 751: h(3, 2), 752: h(2, 1) }, f: { o: 0, n: 0, t: 0, d: 0 } }, p2: { s: { 500: { t: 1, x: 0, y: 0, j: 0 }, 750: h(2, 5) }, f: { o: 0, n: 0, t: 0, d: 0 } }, p3: { f: { o: 0, n: 0, t: 0, d: 0 } } };
  A.deepEqual(C.mischief(s, a), { p2: 2, p3: 3 }); let r = C.next(s, P(4), a, 0); A.deepEqual(r.res.gain, { p0: 5, p1: 1, p2: 1, p3: 2 });
  a.p0.f.o = 0; [0, 1, 2].forEach((i) => { a.p3.s = Object.assign({}, a.p3.s, { [750 + i]: h(0, i) }); }); r = C.next(Object.assign({}, s, { r: 4 }), P(4), a, 0); A.equal(r.res.gain.p0, 10); A.equal(r.res.gain.p3, 3);
  r = C.next(Object.assign({}, s, { r: 4, act: 'p0,p3', duel: { i: 0, need: { p0: 1, p3: 1 } } }), P(4), a, 0); A(r.res.gain.p3 <= 2); }
// مباراة كاملة بالدور على كل ملعب: تنتهي، والأجهزة تتفق، ولا ضربات زائدة
for (let i = 0; i < G.HOLES.length; i++) for (const n of [2, 4, 8, 10]) { const L = G.build(G.HOLES[i], "q", G.grow(n)), act = [...Array(n)].map((_, j) => 'p' + j), s = { act: act.join(','), seed: 'g' + i, gm: 1, r: 0 }, ord = G.turns(s), E = G.engine(L, act), D = G.engine(G.build(G.HOLES[i], 'q', G.grow(n)), act), W = [], r = C.rng('tt' + i + n); let id, g = 0, clack = 0, min = 0;
  while ((id = G.whose(E, ord, () => true))) { A(++g <= n * E.max, 'أدوار زائدة'); const T = E.ready + 60; G.advance(E, T, W); G.place(E, id); if (!G.quiet(E.balls[id])) G.advance(E, T + 200, W); if (r() < .06) W.push(G.record(E, id, null)); else W.push(G.record(E, id, G.think(L, E.balls[id], E.k, 5, 1.6, r))); G.advance(E, E.k + 1, W, (a, e) => { if (e === 'clack') clack++; }); G.advance(E, E.ready, W, (a, e) => { if (e === 'clack') clack++; }); if (g % 3 === 0) G.advance(D, E.k, W); }
  G.advance(D, E.k, W); act.forEach((k) => { const a = E.balls[k], b = D.balls[k]; A.equal(!!a.in, !!b.in, 'اختلاف في الحفرة ' + i); if (!a.in) A(Math.hypot(a.x - b.x, a.y - b.y) < .02, `اختلاف ${i} ${n} ${a.x},${a.y} ${b.x},${b.y}`); A.equal(E.n[k], D.n[k]); const F = G.final(E, k); A(F.n <= E.max && F.d >= 0 && F.d <= 999); });
  if (n > 2) (globalThis.tt = globalThis.tt || []).push([G.HOLES[i].n, n, 'أدوار ' + g, 'صدمات ' + clack, 'دخلت ' + act.filter((k) => E.balls[k].in).length, 'ثوانٍ ' + Math.round(E.k / 120)]); }
console.table(globalThis.tt);
A.deepEqual(C.squeeze({ a: 20, b: 9, c: 17 }), { a: 20, b: 12, c: 17 });
for (let i = 0; i < 4000; i++) { const sc = {}; for (let j = 0; j < 2 + i % 9; j++) sc['p' + j] = Math.random() * 40 | 0; const o = C.squeeze(sc), k = Object.keys(sc), m = Math.max(...Object.values(sc)); k.forEach((a) => { A(o[a] >= sc[a] && o[a] - sc[a] <= C.LIFT); if (m - sc[a] <= C.GAP) A.equal(o[a], sc[a]); k.forEach((b) => { if (sc[a] > sc[b]) A(o[a] > o[b], 'لحق من كان أمامه'); if (sc[a] === sc[b]) A.equal(o[a], o[b]); }); }); }
// الفيزياء: النتيجة نفسها عند الإعادة من الحدث (كما يفعل جهاز آخر)
for (let i = 0; i < G.HOLES.length; i++) for (let m = 0; m < 30; m++) { const mk = () => G.build(G.HOLES[i], 's' + m), L = mk(), b = G.ball(...G.HOLES[i].tee), sh = G.think(L, b, 300, 5, 3, C.rng('r' + m)), go = (L) => { const q = G.ball(...G.HOLES[i].tee); G.hit(q, sh); let k = sh.k; for (let j = 0; j < 1500; j++) G.step(q, L, k++); return [q.x, q.y, q.in]; }; A.deepEqual(go(L), go(mk())); }
// لا كرة تخرج من الملعب أو تعلق داخل كرتونة
for (let i = 0; i < G.HOLES.length; i++) { const L = G.build(G.HOLES[i], "x", 1 + (i % 4) * .25), r = C.rng('esc' + i); for (let m = 0; m < 400; m++) { const b = G.ball(...G.HOLES[i].tee); let k = r() * 900 | 0; for (let q = 0; q < 4 && !b.in; q++) { const a = r() * 6.283; G.hit(b, G.shot(b, Math.cos(a), Math.sin(a), .3 + r() * .7, k)); let g = 0; while (!b.in && !G.quiet(b)) { G.step(b, L, k++); A(++g < 4000, 'علقت ' + i); A(b.x > 9 && b.x < 351 && b.y > 9 && b.y < 471, 'خرجت ' + i); } if (!b.in) A(!L.water[(b.y | 0) * 360 + (b.x | 0)]); } } }
// مباريات كاملة بمهارات مختلفة
const st = {};
for (let n = 2; n <= 8; n++) for (const [R, gs] of [[3, 'golf'], [5, 'golf,two,three'], [10, 'golf,two']]) { let last = 0, lead = 0, tie = 0, bestW = 0; const N = 1500;
  for (let m = 0; m < N; m++) {
    const p = P(n), sk = Object.fromEntries(Object.keys(p).map((k) => [k, Math.random()])); let s = C.start(C.lobby('p0', R, 0, 'm' + m + n + R, gs), p, 0, true), i = 0, L, B; const seen = [], demos = [];
    while (s.ph !== 'end') { A(++i < 200); let a = {};
      if (s.ph === 'demo') demos.push(s.g); if (s.ph === 'play') { seen.push(s.g); C.actOf(s).forEach((k) => { const v = Math.random() + sk[k] * .5, o = v > .35 ? 1 : 0; a[k] = f(o, o ? 1 + Math.floor((1.5 - v) * 4) : 6, Math.random() * 40000 | 0, Math.random() * 300 | 0); }); }
      if (s.ph === 'board' && s.r === R - 2) { const o = Object.keys(s.sc).sort((x, y) => s.sc[y] - s.sc[x] || Math.random() - .5); L = o[0]; B = o[n - 1]; }
      const v = s.v; s = C.next(s, p, a, i); A.equal(s.v, v + 1); }
    A.equal(new Set(demos).size, demos.length); A(seen.every((g) => demos.includes(g))); const k = gs.split(',').length; A.equal(new Set(seen.slice(0, k)).size, Math.min(k, seen.length));
    A(s.win); const w = s.win.split(','); if (w.length > 1) tie++; else { if (w[0] === L) lead++; if (w[0] === B) last++; if (w[0] === Object.keys(sk).sort((x, y) => sk[y] - sk[x])[0]) bestW++; } }
  st[n + '/' + R] = { متصدر: (100 * lead / N).toFixed(0), أخير: (100 * last / N).toFixed(0), الأمهر: (100 * bestW / N).toFixed(0), مشترك: (100 * tie / N).toFixed(0) }; }
console.table(st);
{ let p = P(2), s = C.start(C.lobby('p0', 5, 0, 'z'), p, 0, true); s = C.next(s, p, {}, 1); s = C.next(s, p, {}, 2); s = C.next(s, p, {}, 3); p.p1.on = false; s = C.next(s, p, {}, 4); A.equal(s.ph, 'wait'); A(!C.ready(s, p)); p.p1.on = true; A(C.ready(s, p)); s = C.next(s, p, {}, 5); A.equal(s.ph, 'play'); A.equal(s.r, 1); }
{ const p = P(2); let s = C.start(C.lobby('p0', 2, 0, 'z'), p, 0, true); s = C.next(s, p, {}, 1); s = C.next(s, p, {}, 2); p.p1.on = false; s = C.next(s, p, {}, 3); s = C.next(s, p, {}, 4); A.equal(s.ph, 'last'); s = C.next(s, p, {}, 5); A.equal(s.ph, 'wait'); p.p1.on = true; s = C.next(s, p, {}, 6); A.equal(s.ph, 'play'); A(s.duel); }
A.deepEqual(C.seats({ sc: { p0: 9, p1: 4 } }, P(3)), { p0: 9, p1: 4, p2: 4 });
console.log('كل الفحوص نجحت');
