const K = require('../core.js'), W = require('../words.js'), A = require('assert');
// كل لاعب يسأل ويُسأل بالتساوي
for (let n = 3; n <= 10; n++) for (let q = 1; q <= 3; q++) for (let t = 0; t < 60; t++) {
  const e = K.laps(n, q).split(',').map((x) => x.split('>').map(Number)), a = Array(n).fill(0), b = Array(n).fill(0);
  e.forEach(([x, y], i) => { A.notStrictEqual(x, y); a[x]++; b[y]++; if (i) A.strictEqual(e[i - 1][1], x); });
  A.ok(a.every((x) => x === q) && b.every((x) => x === q));
}
// العدّ والتعادل
A.deepStrictEqual(K.tally({ 0: 1, 1: 0, 2: 1 }, 3).one, 1); A.ok(K.tally({ 0: 1, 1: 0 }, 3).tie); A.strictEqual(K.tally({}, 3).one, null);
A.strictEqual(K.tally({ 0: 1, 1: 2, 2: 0 }, 3).one, null);
// النقاط
A.deepStrictEqual(K.score({ n: 4, f: 1, votes: { 0: 1, 1: 0, 2: 1, 3: 2 }, x: 'gno' }), { 0: 2, 1: 0, 2: 2, 3: 1 });
A.deepStrictEqual(K.score({ n: 3, f: 2, votes: {}, x: 'esc' }), { 0: 0, 1: 0, 2: 3 });
A.deepStrictEqual(K.score({ n: 3, f: 2, votes: {}, x: 'gok' }), { 0: 0, 1: 0, 2: 2 });
A.deepStrictEqual(K.score({ n: 4, f: 1, votes: { 0: 1 }, x: 'gno', out: [3] }), { 0: 2, 1: 0, 2: 1 });
// الخيارات: ستة مختلفة فيها الكلمة، وأغلبها من مجموعتها
W.cats.forEach((c) => c.w.forEach((_, w) => { const o = K.options(c.w, w, []); A.strictEqual(new Set(o).size, 6); A.ok(o.includes(w)); A.ok(o.filter((i) => c.w[i].g === c.w[w].g).length === 6); }));
// لا تتكرر كلمة: ٤٠ جولة تستهلك الفئة كاملة
const c = W.cats[0]; let used = []; while (used.length < 40) { const p = K.pool(c.w, '123', used); const w = p[K.rnd(p.length)]; A.ok(!used.includes(w)); used.push(w); } A.strictEqual(K.pool(c.w, '123', used).length, 0);
// عدالة التوزيع: ٣٠ ألف سحبة لخمسة لاعبين
const h = Array(5).fill(0); for (let i = 0; i < 30000; i++) h[K.mix({ 0: K.seed(), 1: K.seed(), 2: K.seed(), 3: K.seed(), 4: K.seed() }, 5)]++;
A.ok(h.every((x) => x > 5700 && x < 6300), h.join());
console.log('المحرك سليم. توزيع المزيف على ٥ لاعبين في ٣٠ ألف جولة:', h.join(' / '));
