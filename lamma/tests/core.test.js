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
// المشتقات الواضحة ممنوعة، والتلميحات العادية مسموحة
for (const [w, x] of [['خبز', 'خباز'], ['مخبز', 'خباز'], ['الأسد', 'أسد'], ['طبخ', 'طباخ'], ['مطبخ', 'طباخ'], ['ساعة', 'ساعة يد'], ['الساعات', 'ساعة يد'], ['قِطّة', 'قطة'], ['سباحة', 'سباح'], ['مكتبات', 'مكتبة'], ['آيس', 'آيس كريم']]) A.ok(K.near(w, x), w + ' / ' + x);
for (const [w, x] of [['غابة', 'أسد'], ['فرن', 'خباز'], ['عجين', 'خباز'], ['صحراء', 'جمل'], ['وقت', 'ساعة يد'], ['بارد', 'آيس كريم'], ['حليب', 'لبن'], ['سيف', 'درع'], ['كتب', 'مدرسة'], ['بحر', 'قرش'], ['نوم', 'كنبة']]) A.ok(!K.near(w, x), w + ' / ' + x);
// السلاسل: لا أحد يعود لسلسلة، وكل السلاسل تدور معًا، والحد ٨
for (let n = 4; n <= 12; n++) for (let t = 0; t < 80; t++) { const { L, h } = K.chains(n); A.strictEqual(L, Math.min(n, 8)); h.forEach((r) => A.strictEqual(new Set(r).size, n)); for (let p = 0; p < n; p++) A.strictEqual(new Set(h.map((r) => r[p])).size, L); A.ok(h[0].every((c, p) => c === p)); }
// حَبْكَة: أسماء الفئات مثل بنك أثر، ولا موضوع شرعي ولا سؤال عن القرآن والنبي ﷺ والصحابة، والنص يُقارن بلا تشكيل
{
  const fs = require('fs'), P = require('path'), up = (f) => P.join(__dirname, '../..', f), ls = { get: (k, d) => d, set() {} }; global.window = global; global.LUI = { ls, K }; global.LammaGames = {}; const run = (f) => (0, eval)(fs.readFileSync(up(f), 'utf8'));
  run('lamma/games/habka.js'); run('bank/data.js'); const H = LammaGames.habka, D = ATHAR_BANK.diwans; H.CATS.filter((c) => c[0] !== 'hbk').forEach(([id, n]) => { const d = D.find((x) => x.id === id); A.ok(d, id); A.strictEqual(d.title, n); });
  for (const t of ['القرآن', 'الحديث', 'العقيدة', 'الفقه', 'السيرة', 'الأنبياء', 'الصحاب']) A.ok(!H.CATS.some((c) => c[1].includes(t)), t);
  H.CATS.slice(1).forEach(([id]) => { const i = D.findIndex((x) => x.id === id), q = ATHAR_BANK.questions.filter((x) => x[0] === i && Array.isArray(x[4]) && x[4].length > 1 && H.OKQ(x)); A.ok(q.length >= 60, id + ' ' + q.length); q.forEach((x) => A.ok(!/هؤلاء|أي هذه|من هذه|بين هذه|أي من /.test(x[3].replace(/[\u064B-\u065F]/g, '')), 'سؤال يحتاج خيارات: ' + x[3])); q.forEach((x) => A.ok(!/النبي|الصحاب|القرآن|المسجد الأقصى|الكعبة/.test(x[3]), x[3])); });
  A.strictEqual(H.norm('الكَاتْشَب!'), H.norm('الكاتشب')); A.strictEqual(H.norm('أسامة ٣'), H.norm('اسامه 3')); A.notStrictEqual(H.norm('قط'), H.norm('قطة'));
  // المتطابق خيار واحد، ونقطتان لمن صاد، ونقطة عن كل من انخدع
  const g = H.group({ bbb: { t: 'أ', n: 'ا' }, aaa: { t: 'ب', n: 'ب' }, ccc: { t: 'ا', n: 'ا' } }); A.strictEqual(g.length, 2); A.deepStrictEqual(g.find((x) => x.n === 'ا').all, ['bbb', 'ccc']);
  const tr = { own: [], by: [0, 3] }, f = { own: [1], by: [2, 4] }, X = (x) => ({ rd: { i: { 0: 'a', 1: 'b', 2: 'c', 3: 'd', 4: 'e' } }, set: { pts: { s: 2, l: 1 } }, node: () => ({ x }) }); A.deepStrictEqual(H.score({ truth: tr, hit: [f] }, X(1)), { a: 2, d: 2, b: 2 }); A.deepStrictEqual(H.score({ truth: tr, hit: [f] }, X(2)), { a: 4, d: 4, b: 4 });
}
console.log('المحرك سليم. توزيع المزيف على ٥ لاعبين في ٣٠ ألف جولة:', h.join(' / '));
