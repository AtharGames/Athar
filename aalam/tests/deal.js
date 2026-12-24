/* أعلام الدول | فحص التوزيع: العدد صحيح، ولا تكرار، والأقسام كما اختيرت، ولا شبيه بلا شبيهه، والنقاط بين ٢٠ و١٥٠ وفي مدى مستواها غالبًا */
'use strict';
const R = require('../rules.js'), D = require('../flags.js'), fs = require('fs'), path = require('path'); let bad = 0, seen = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }; const RANGE = { 1: [20, 60], 2: [50, 100], 3: [90, 150] };
const no = (c, t) => { if (!c) { bad++; if (bad < 9) console.log('✗', t); } };
D.LIST.forEach((f) => no(fs.existsSync(path.join(__dirname, '../../hibr/media/flags', f.c + '.webp')), 'صورة ' + f.n)); no(new Set(D.LIST.map((f) => f.n)).size === D.LIST.length, 'اسم مكرر');
const G3 = ['gulf', 'arab', 'islam'], sets = [1, 2, 3, 4, 5, 6, 7].map((m) => G3.filter((_, i) => m & (1 << i)));
for (const twins of [false, true]) for (const g of sets) {
  const z = R.sizesFor(g, twins); console.log(twins ? 'متشابهة' : 'عادية', g.map((x) => D.GROUPS[x]).join('+'), R.pool(g, twins).length, 'علمًا، والأحجام', z.join('/') || 'لا تكفي');
  for (const n of z) for (let k = 0; k < 300; k++) {
    const G = R.create({ teams: [{}, {}, {}], n, groups: g, twins }), c = G.flags.map((f) => f.c); no(c.length === n, `العدد ${c.length} بدل ${n}`); no(new Set(c).size === c.length, 'علم مكرر'); no(c.every((x) => g.includes(D.BY[x].g)), 'قسم غير مختار');
    if (twins) c.forEach((x) => no(D.TWINS.find((q) => q.c.includes(x)).c.some((q) => q !== x && c.includes(q)), 'شبيه وحيد ' + x));
    G.flags.forEach((f) => { no(f.pts >= 20 && f.pts <= 150 && f.pts % 10 === 0, 'نقاط ' + f.pts); const [a, b] = RANGE[f.lv]; seen[f.lv][0]++; if (f.pts >= a && f.pts <= b) seen[f.lv][1]++; });
  }
}
console.log('داخل مدى المستوى:', ['سهل', 'متوسط', 'صعب'].map((t, i) => `${t} ${(seen[i + 1][1] / seen[i + 1][0] * 100).toFixed(0)}٪`).join('، ')); console.log(bad ? `${bad} مشكلة` : 'التوزيع سليم'); process.exit(bad ? 1 : 0);
