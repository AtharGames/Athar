// رمز شخصية العباءة: يُحفظ بخانتين تقبلهما قاعدة البيانات، ويرجع كما كان. node khabsa/tests/cast.test.js
const fs = require('fs'), path = require('path'), A = require('assert'); global.window = global; (0, eval)(fs.readFileSync(path.join(__dirname, '..', 'cast.js'), 'utf8'));
const R = new RegExp(fs.readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8').match(/\/(\^\[0-7\]\[0-7\][^/]*)\//)[1]), seen = new Set();
for (let c = 0; c < 8; c++) for (let v = 0; v < Cast.VEILS.length; v++) for (let w = 0; w < Cast.WRAPS.length; w++) { const a = '8' + c + v + w, k = Cast.pack(a); A(Cast.valid(a)); A(R.test(k), 'القاعدة ترفض ' + k); A.equal(Cast.open(k), a); A(!seen.has(k)); seen.add(k); A.equal(Cast.dye(a, Cast.COL[3]), '83' + v + w); A.equal(Cast.htOf(a), 0); A.equal(Cast.mkOf(a), 8 + v); for (const m of ['idle', 'happy', 'shock', 'dizzy', 'sleep']) A(!/undefined|NaN/.test(Cast.svg(a, m) + Cast.svg(a, m, false))); A(!/undefined|NaN/.test(Cast.face('idle', 60, 54, 16, 1, 8 + v))); }
// بقية الشخصيات كما هي
for (const a of ['0000', '3140', '7774']) { A(Cast.valid(a)); A.equal(Cast.pack(a), a); A.equal(Cast.open(a), a); A.equal(Cast.dye(a, Cast.COL[2]), a[0] + '2'); A.equal(Cast.mkOf(a), +a[2]); A.equal(Cast.htOf(a), +a[3]); }
A.equal(Cast.open(undefined), undefined); A(!Cast.valid('8840') && !Cast.valid('8042') && !Cast.valid('0005') && !Cast.valid(''));
console.log('نجح');
