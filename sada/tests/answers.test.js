/* صدى | سلامة إجابات الأسئلة الستين: العدد والنقاط والمطابقة. node sada/tests/answers.test.js */
const B = require('../answers.js'), Q = require('../questions.js'), M = require('../match.js'), C = require('../core.js'); let bad = 0, n = 0;
const no = (id, m) => { bad++; console.log('✗', id, m); };
if (B.length !== 67 || Q.list.some((x, i) => x.q !== B[i].q)) no('-', 'الأسئلة لا تطابق المعتمد');
B.forEach((x) => {
  const L = x.answers, s = L.reduce((a, b) => a + b.p, 0), seen = new Map();
  const own = x.id[0] === 'd'; // أسئلة ملف محمد كما كتبها
  if (L.length < (own ? 4 : 7)) no(x.id, 'أجوبة قليلة'); if (s < 90 || s > (own ? 100 : 98)) no(x.id, `المجموع ${s}`);
  L.forEach((a, i) => { if (i && a.p > L[i - 1].p) no(x.id, `ترتيب «${a.t}»`); if (!Number.isInteger(a.p) || a.p < 1) no(x.id, `نقاط «${a.t}»`); if (a.t.length > 21) no(x.id, `طويل: ${a.t}`); });
  L.forEach((a, i) => [a.t, ...a.syn].forEach((w) => {
    n++; const k = M.tokens(w).join(' '); if (seen.has(k) && seen.get(k) !== i) no(x.id, `«${w}» في جوابين`); seen.set(k, i);
    const m = M.match(w, C.ranked(x)); if (m.kind !== 'hit' || m.rank !== i) no(x.id, `«${w}» ← ${m.kind} ${m.rank == null ? '' : L[m.rank].t} (المقصود ${a.t})`);
  }));
});
// ملف المقدّم من البنك نفسه: إن تغيّرت الأجوبة يُعاد توليده
{ const h = require('crypto').createHash('sha1').update(require('fs').readFileSync(__dirname + '/../answers.js')).digest('hex').slice(0, 12), f = __dirname + '/../host/bank.sha'; if (!require('fs').existsSync(f) || require('fs').readFileSync(f, 'utf8').trim() !== h) no('host.pdf', 'أقدم من answers.js: شغّل host/make.py'); }
console.log(bad ? `\n${bad} مشكلة` : `\nسليم: ${B.length} سؤالًا، ${B.reduce((a, x) => a + x.answers.length, 0)} جوابًا، ${n} صيغة`); process.exit(bad ? 1 : 0);
