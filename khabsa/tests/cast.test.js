// رمز الكراتين: يُحفظ بأربع خانات تقبلها قاعدة البيانات، وتتمّته في كسر وقت الدخول، ويرجع كما كان. node khabsa/tests/cast.test.js
const fs = require('fs'), path = require('path'), A = require('assert'), dir = path.join(__dirname, '..'); global.window = global; (0, eval)(fs.readFileSync(path.join(dir, 'cast.js'), 'utf8')); const Core = require('../core.js');
const R = new RegExp(fs.readFileSync(path.join(dir, 'database.rules.json'), 'utf8').match(/\/(\^\[0-7\]\[0-7\][^/]*)\//)[1]), S = '0123456789abcdef', H = Cast.HEADS.map((x) => x[0]), bad = /undefined|NaN|null/;
A.equal(S.length, Cast.n); A.equal(new Set(H).size, H.length); A(!H.includes('5'), 'قبعة الشرطي لا تُختار'); A.equal(H.length, Cast.HATS.length - 1);

// كل شكل ولون ووجه ورأس، مع كل فريق: ذهاب وإياب كما يكتبها app.js ويقرؤها، والوقت من خادم حقيقي (13 رقمًا)
const T0 = 1798329600123, seen = new Map(); let n = 0;
for (const s of S) for (let c = 0; c < 8; c++) for (let m = 0; m < 8; m++) for (const h of H) { const a = s + c + m + h, [k, e] = Cast.pack(a); A(Cast.valid(a), a); A(R.test(k), 'القاعدة ترفض ' + k); A(Number.isInteger(e) && e >= 0 && e < 80); const id = k + '|' + e; A(!seen.has(id), 'رمزان بحفظ واحد ' + a + ' ' + seen.get(id)); seen.set(id, a);
  for (const t of [-1, 0, 1]) for (const ms of [T0 + (n % 977), 3]) { // الشكل ثم الفريق، والفريق ثم الشكل، وبعد مرور الرقم على JSON
    const x = t < 0 ? Core.withExtra(ms, e) : Core.withSide(Core.withExtra(ms, e), t), y = t < 0 ? x : Core.withExtra(Core.withSide(ms, t), e), j = JSON.parse(JSON.stringify(x));
    A.equal(x, y); A.equal(Core.flag({ j }), t); A.equal(Core.extra(j), e); A.equal(Math.floor(j), ms); A.equal(Cast.open(k, Core.extra(j)), a); if (t >= 0) { A.equal(Core.flag({ j: Core.withSide(j, 1 - t) }), 1 - t); A.equal(Core.extra(Core.withSide(j, 1 - t)), e); } A.equal(Core.extra(Core.withExtra(j, 7)), 7); A.equal(Core.flag({ j: Core.withExtra(j, 7) }), t); n++; }
  const lost = Cast.open(k, 0); A(Cast.valid(lost) || lost[3] === '5', lost); A(S.indexOf(lost[0]) < 8 && lost[1] === a[1] && lost[2] === a[2]); } // ضاع الكسر: كرتون صالح من الثمانية
// الترتيب بوقت الدخول لا يتأثر بالكسر
{ const p = {}; ['zz', 'bb', 'aa', 'cc'].forEach((i, k) => { p[i] = { j: Core.withExtra(T0 + (k > 1 ? 1 : k), 79 - k * 9), av: '0000' }; }); A.deepEqual(Core.ids(p), ['zz', 'aa', 'bb', 'cc']); const q = Core.sides(p); A.deepEqual([q.zz, q.aa, q.bb, q.cc], [0, 1, 0, 1]); p.zz.j = Core.withSide(p.zz.j, 1); A.deepEqual(Core.ids(p), ['zz', 'aa', 'bb', 'cc']); A.equal(Core.sides(p).zz, 1); }
// أرقام دخول قبل هذا التحديث: بلا كسر أو بكسر الفريق وحده
for (const [j, t] of [[T0, -1], [T0 + .25, 0], [T0 + .5, 1], [2, -1], [2.25, 0], [undefined, -1]]) { A.equal(Core.extra(j), 0); if (j) A.equal(Core.flag({ j }), t); }
// الرموز القديمة: عباءة بخانتين في الغرف، وما حفظته أجهزة اللاعبين، والرمز التالف
for (let v = 0; v < 8; v++) for (let c = 0; c < 8; c++) { const a = Cast.open('' + v + c, 0); A(Cast.valid(a) && Cast.isAba(a)); A.equal(a[1], '' + c); A.equal(Cast.part(a, 3), 8 + v); A.equal(Cast.old('8' + c + (v >> 1) + (v & 1)), a); }
for (const a of ['0000', '3140', '7774']) { A.equal(Cast.old(a), a); A.equal(Cast.open(a), a); } A.equal(Cast.old('31'), '3100'); for (const x of ['', null, undefined, 'zz', '9999', '88', '8842']) A.equal(Cast.old(x), ''); for (const x of ['', undefined, 'abcd', '88']) A.equal(Cast.open(x, 3), '0000'); A(Cast.valid(Cast.open('7774', 79))); A(Cast.valid(Cast.open('0000', 79)));
for (const x of ['0005', 'g000', '0800', '0080', '000l', '000', '']) A(!Cast.valid(x), x); for (let i = 0; i < 400; i++) A(Cast.valid(Cast.rand()));
// تغيير اللون يبقي الشكل وما يلبسه، والقولف يفرّق بين القبعة والنقاب
A.equal(Cast.dye('d14k', Cast.COL[3]), 'd34k'); A.equal(Cast.dye('02', Cast.COL[5]), '0500'); A.equal(Cast.mkOf('214e'), 11); A.equal(Cast.htOf('214e'), 0); A.equal(Cast.mkOf('214h'), 4); A.equal(Cast.htOf('214h'), 17);
// الرسم المسطّح: كل شكل مع كل غطاء، وكل تعبير، بلا قيم ناقصة
for (const s of S) for (const h of [...H, '5']) for (const legs of [true, false]) { const x = Cast.svg(s + '14' + h, 'happy', legs); A(!bad.test(x), s + h); A.equal((x.match(/<svg/g) || []).length, 1); }
for (const m of ['idle', 'sly', 'happy', 'shock', 'dizzy', 'sour', 'wink', 'angry', 'think', 'sleep', 'x']) for (let k = 0; k < 12; k++) { A(!bad.test(Cast.svg('a' + (k % 8) + (k % 8) + '0', m) + Cast.face(m, 60, 54, 16, 1, k))); const p = Cast.face2(m, 60, 54, 16, k % 8); A(p.length === 2 && p[0] && !bad.test(p.join(''))); }
console.log('نجح: ' + seen.size + ' رمزًا، و' + n + ' قراءة وكتابة');
