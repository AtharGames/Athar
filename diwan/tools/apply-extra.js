/* يضيف الأسئلة المكمّلة (extra.json) إلى ديوان، حتى لا يقل أي ديوان عن ١٠ أسئلة في كل مستوى.
   شغّله من جذر المستودع بعد كل توليد جديد لبيانات ديوان: node diwan/tools/apply-extra.js
   لا يكرّر سؤالًا موجودًا، فتشغيله مرتين لا يضر. d الديوان، s القسم، l المستوى، k رقم الإجابة، c العزو. */
const fs = require('fs'), F = 'diwan/data.js';
const src = fs.readFileSync(F, 'utf8'), a = src.indexOf('{', src.indexOf('window.')), b = src.lastIndexOf('}') + 1, D = JSON.parse(src.slice(a, b));
const have = new Set(D.questions.map((q) => q[3])); let n = 0;
for (const x of JSON.parse(fs.readFileSync('diwan/tools/extra.json', 'utf8'))) {
  if (have.has(x.q)) continue;
  const i = D.diwans.findIndex((d) => d.id === x.d), W = D.diwans[i]; if (!W || !W.sections[x.s]) throw new Error('قسم غير موجود: ' + x.q);
  const no = Math.max(...D.questions.filter((q) => q[0] === i).map((q) => q[7])) + 1;
  // يدخل بعد آخر سؤال من قسمه ومستواه أو ما دونه، فيبقى الترتيب من السهل إلى الصعب
  let at = -1; D.questions.forEach((q, k) => { if (q[0] === i && (q[1] < x.s || (q[1] === x.s && q[2] <= x.l))) at = k; });
  if (at < 0) at = D.questions.findIndex((q) => q[0] === i) - 1;
  D.questions.splice(at + 1, 0, [i, x.s, x.l, x.q, x.o, x.k, x.c, no]); W.count++; W.sections[x.s].count++; n++;
}
const S = D.diwans.find((d) => d.id === 'sumait'); if (!S.source.includes('الجزيرة')) S.source += '، ومعه موسوعة الجزيرة نت وإسلام أون لاين';
fs.writeFileSync(F, src.slice(0, a) + JSON.stringify(D) + src.slice(b)); console.log('أُضيف', n, 'والمجموع', D.questions.length);
