/* يطبّق صياغات الخيارات المنقّحة (options.json) على بنك أثر وديوان، حتى لا يكشف طول الخيار الجواب.
   شغّله من جذر المستودع بعد كل توليد جديد للبيانات: node bank/tools/apply-options.js
   القاعدة: السؤال والإجابة الأصلية يحدّدان السؤال، وmap يبدّل نص الخيار فقط. رقم الإجابة لا يتغيّر. */
const fs = require('fs');
const rules = new Map(JSON.parse(fs.readFileSync('bank/tools/options.json', 'utf8')).map((r) => [r.q + '\n' + r.a, r.map]));
for (const f of ['bank/data.js', 'diwan/data.js']) {
  const s = fs.readFileSync(f, 'utf8'), a = s.indexOf('{', s.indexOf('window.')), b = s.lastIndexOf('}') + 1;
  const D = JSON.parse(s.slice(a, b)); let n = 0;
  D.questions.forEach((x) => {
    if (!Array.isArray(x[4])) return;
    const m = rules.get(x[3] + '\n' + x[4][x[5]]); if (!m) return;
    x[4] = x[4].map((o) => m[o] || o); n++;
    if (new Set(x[4]).size !== x[4].length) throw new Error('خياران متطابقان: ' + x[3]);
  });
  fs.writeFileSync(f, s.slice(0, a) + JSON.stringify(D) + s.slice(b)); console.log(f, n);
}
