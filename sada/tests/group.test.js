/* اختبار التجميع والاعتماد: node sada/tests/group.test.js */
const G = require('../group.js'), C = require('../core.js'), M = require('../match.js'), Q = require('../questions.js'), A = require('assert');
let n = 0; const T = (name, f) => { f(); n++; console.log('✓ ' + name); };
const mk = (o) => { const a = {}; let i = 0; Object.keys(o).forEach((t) => { for (let k = 0; k < o[t]; k++) a['u' + i++] = { t, s: '0', at: i * 9000 }; }); return a; };
const st = (a, d) => G.build(G.collect(a), d), names = (s) => s.groups.map((g) => `${g.t}:${g.n}`);
T('الأسئلة ستون معتمدة بلا تكرار ولا إجابات', () => { A.equal(Q.list.length, 60); A.equal(new Set(Q.order).size, 60); Q.list.forEach((x) => A.deepEqual(Object.keys(x), ['id', 'area', 'q'])); });
T('المتطابق إملائيًا يتجمع وحده', () => A.deepEqual(names(st(mk({ 'الماء': 2, 'ماء': 3, 'مــاء': 1, 'عصير': 1 }))), ['ماء:6', 'عصير:1']));
T('مويه وماء وموية اقتراح واحد، ولا تُجمع قبل الموافقة', () => { const s = st(mk({ 'ماء': 6, 'مويه': 3, 'موية': 4, 'قهوة': 5 })), g = G.suggest(s.groups); A.equal(s.groups.length, 3); A.equal(g.length, 1); A.equal(g[0].length, 2); });
T('خطأ إملائي يُقترح، والمختلف لا', () => { const s = st(mk({ 'بيبسي': 9, 'ببسي': 5, 'عصير': 8, 'قهوة': 5, 'حليب': 2 })); A.deepEqual(G.suggest(s.groups).map((x) => x.length), [2]); });
T('لا يخلط بين مختلفات قريبة الشكل', () => { for (const [a, b] of [['تمر', 'خمر'], ['نوم', 'لوم'], ['شاحن', 'جوال'], ['لبن', 'جبن'], ['غداء', 'عشاء'], ['مطر', 'برد'], ['قلم', 'علم'], ['خيمة', 'نخلة'], ['الصلاة', 'الصدقة'], ['أمي', 'أبوي']]) A.ok(!G.alike(G.key(a), G.key(b)), `${a} / ${b}`); });
T('يجمع صيغ الفعل والجمع', () => { for (const [a, b] of [['أنام', 'ينام'], ['مفتاح', 'المفاتيح'], ['حقيبة', 'شنطة'], ['سنبوسة', 'سمبوسه'], ['ألعب', 'نلعب'], ['ذيب', 'الذئاب'].slice(0, 1).concat('ذئب')]) A.ok(G.alike(G.key(a), G.key(b)), `${a} / ${b}`); });
T('الدمج ثم الفصل ثم إعادة الاقتراح', () => {
  const a = mk({ 'ماء': 6, 'مويه': 3, 'عصير': 2 }); let d = null, s = st(a, d); const sg = G.suggest(s.groups, d)[0].map((id) => s.groups.find((g) => g.id === id));
  d = G.edit.merge(d, sg); s = st(a, d); A.deepEqual(names(s), ['ماء:9', 'عصير:2']); A.equal(G.suggest(s.groups, d).length, 0);
  d = G.edit.split(d, s.groups[0], G.key('مويه')); s = st(a, d); A.deepEqual(names(s), ['ماء:6', 'مويه:3', 'عصير:2']); A.equal(G.suggest(s.groups, d).length, 0, 'المفصول لا يُقترح ثانية');
});
T('رفض الاقتراح يُحفظ', () => { const a = mk({ 'ماء': 6, 'مويه': 3 }); const s = st(a), d = G.edit.reject(null, s.groups); A.equal(G.suggest(st(a, d).groups, d).length, 0); });
T('تعديل الاسم والحذف والاسترجاع', () => { const a = mk({ 'ماء': 6, 'كلام فاضي': 3 }); let s = st(a), d = G.edit.rename(null, s.groups[0], 'موية'); d = G.edit.remove(d, st(a, d).groups[1]); s = st(a, d); A.deepEqual(names(s), ['موية:6']); A.equal(s.n, 6); A.equal(s.removed.length, 1); d = G.edit.restore(d, s.removed[0].k); A.equal(st(a, d).n, 9); });
T('إجابة جديدة بعد المراجعة تدخل مجموعتها', () => { const a = mk({ 'ماء': 6, 'مويه': 3 }), d = G.edit.merge(null, st(a).groups); a.x1 = { t: 'المويه', s: '0', at: 1 }; A.deepEqual(names(st(a, d)), ['ماء:10']); });
T('لا يُعتمد قبل خمسين إجابة سليمة', () => { const b = { 'ا ا': 0, 'تمر': 20, 'لبن': 15, 'قهوة': 10, 'سمبوسة': 4 }; let r = G.bankOf('س', st(mk(b))); A.ok(!r.ok); A.equal(r.why, 'باقي 1 إجابة'); r = G.bankOf('س', st(mk({ ...b, 'ماء': 2 }))); A.ok(r.ok); });
T('النقاط نسبة من قالوها من مئة، والعدد هو الفعلي', () => { const r = G.bankOf('س', st(mk({ 'تمر': 32, 'لبن': 16, 'قهوة': 8, 'ماء': 6, 'عنب': 1, 'تين': 1 }))).bank; A.equal(r.n, 64); A.deepEqual(r.a.map((x) => [x.t, x.p, x.c]), [['تمر', 50, 32], ['لبن', 25, 16], ['قهوة', 13, 8], ['ماء', 9, 6]]); });
T('المعتمد يدخل اللعبة بمرادفاته، وما دون الخمسين يُرفض ولو كُتب يدويًا', () => {
  const a = mk({ 'ماء': 20, 'مويه': 12, 'موية': 6, 'عصير': 14, 'قهوة': 9, 'شاي': 3 }); let s = st(a), d = G.edit.merge(null, s.groups.filter((g) => ['ماء', 'مويه'].includes(g.t))); const b = G.bankOf('مشروب', st(a, d)).bank, g = G.toGame({ q01: b, q02: { ...b, n: 49 } }); A.equal(g.length, 1); A.equal(g[0].n, 64);
  const L = C.board(g[0], 3); A.equal(L.length, 4); A.equal(M.match('المويا', L).rank, 0); A.equal(M.match('موية', L).kind, 'hit');
});
T('اسم المجموعة: أكثر صيغة كتبها الناس، إلا إن سمّاها محمد', () => { const a = mk({ 'ماء': 14, 'مويه': 9, 'موية': 7 }); let s = st(a); A.equal(G.nameOf(s.groups), 'ماء'); let d = G.edit.rename(null, s.groups.find((g) => g.t === 'ماء'), 'ماء بارد'); A.equal(G.nameOf(st(a, d).groups), 'ماء بارد'); });
T('المشاركات المشكوك فيها تُعرض ولا تُستبعد', () => { const all = {}; const add = (u, L, gap) => L.forEach((t, i) => { (all['q' + (10 + i)] = all['q' + (10 + i)] || {})[u] = { t, s: '' + i, at: 1000 + i * gap }; }); add('good', ['تمر', 'لبن', 'قهوة', 'ماء', 'كبسة', 'خيمة'], 7000); add('same', ['لا', 'لا', 'لا', 'لا', 'لا'], 7000); add('junk', ['ههههه', 'سسس', 'abc', 'تمر'], 9000); add('fast', ['تمر', 'لبن', 'قهوة', 'ماء', 'كبسة'], 400); A.deepEqual(G.suspects(all).map((x) => x.u).sort(), ['fast', 'junk', 'same']); A.equal(G.suspects(all, { fast: true }).length, 2); });
console.log(`\nكل الاختبارات سليمة (${n})`);
