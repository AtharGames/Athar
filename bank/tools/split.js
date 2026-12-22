/* =========================================================
   تقسيم بنك أثر للألعاب:  node bank/tools/split.js
   يقرأ bank/data.js (النسخة الكاملة، وتبقى لصفحة البنك) ويكتب:
     bank/meta.js        الموضوعات وأعدادها + عيّنة قليلة من كل موضوع تبدأ بها اللعبة فورًا
     bank/parts/<id>.js  أسئلة الموضوع كاملة، تُحمَّل عند الحاجة فقط (assets/athar-banks.js)
   شغّله بعد أي تغيير في bank/data.js. الاختبار الآلي (tests/) ينبّه إذا نُسي.
   مع --check يقارن فقط ولا يكتب.
   ========================================================= */
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..'), check = process.argv.includes('--check');
global.window = {};
require(path.join(dir, 'data.js'));
const B = window.ATHAR_BANK, PER = 3;
// الألعاب تستعمل الأسئلة ذات الخيارات فقط
const ok = (q) => Array.isArray(q[4]) && q[4].length >= 2;
const out = {}, starter = [];
const diwans = B.diwans.map((d, i) => {
  const qs = B.questions.filter((q) => q[0] === i && ok(q));
  const n = [0, 1, 2].map((l) => qs.filter((q) => q[2] === l).length);
  // العيّنة: من كل مستوى، موزّعة على طول الموضوع حتى تتنوع أقسامه
  [0, 1, 2].forEach((l) => { const a = qs.filter((q) => q[2] === l), s = Math.max(1, Math.floor(a.length / PER)); for (let k = 0; k < PER && k * s < a.length; k++) starter.push(a[k * s]); });
  out[`parts/${d.id}.js`] = `ATHAR_PART(${JSON.stringify(d.id)},${JSON.stringify(qs)});\n`;
  const { sections, ...rest } = d;
  return Object.assign(rest, { n, sections: sections.map((x) => ({ name: x.name })) });
});
out['meta.js'] = `/* فهرس بنك أثر للألعاب: مولّد بأداة bank/tools/split.js، لا تعدّله يدويًا */\nwindow.ATHAR_BANK=${JSON.stringify({ lazy: true, total: B.questions.length, diwans, questions: starter })};\n`;
let diff = [];
for (const f in out) {
  const p = path.join(dir, f), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (old === out[f]) continue;
  diff.push(f);
  if (!check) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, out[f]); }
}
if (check && diff.length) { console.error('ملفات التقسيم قديمة، شغّل: node bank/tools/split.js\n' + diff.join('\n')); process.exit(1); }
console.log(check ? 'ملفات التقسيم مطابقة' : `كُتب ${diff.length} ملفًا، والعيّنة ${starter.length} سؤالًا`);
