/* =========================================================
   صفحات الأسئلة المكتوبة لنتائج البحث: node tools/asila.js
   يكتب asila/ (الفهرس وصفحة لكل موضوع) من bank/data.js، ويضيف روابطها إلى sitemap.xml.
   node tools/asila.js --check يتأكد أن الصفحات توافق البنك (يستعمله tests/run.py).
   هذه الصفحات يصل إليها الناس من البحث فقط: لا تُضف لها رابطًا في الرئيسية ولا الألعاب (قرار صاحب المشروع).
   ========================================================= */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = 'https://athar-games.com/', CHECK = process.argv.includes('--check');
global.window = {}; require('../bank/data.js');
const { diwans, questions } = window.ATHAR_BANK;
const LEVELS = [['سهلة', 15], ['متوسطة', 15], ['صعبة', 10]];

// لا تُعرض هنا: مكررة المعنى، أو محل خلاف، أو نسبتها غير محققة، أو لا تناسب صفحة عامة. وهي باقية في البنك كما هي
const SKIP = new Set([89, 4026, 4027, 5740, 293, 1262, 1036, 6814, 2868, 4698, 7205, 2269, 6301, 5002, 2779, 68, 7068, 2253, 49, 1039, 5576, 5125, 5115, 2753, 5298, 5843, 4056, 7354, 1179, 902705, 902804, 900504, 901403, 900606, 8351]);

// slug، والكلمة في العنوان، والمقدمة، واللعبة المناسبة [المجلد، الاسم، الوصف]
const T = {
  a01: ['quran', 'عن القرآن الكريم', 'أسئلة في أسماء السور وفضائلها، ونزول القرآن وجمعه، وأحكام التجويد، وقصص القرآن. تصلح لحلقات التحفيظ والبرامج الرمضانية.', 'hibr'],
  a02: ['maani-quran', 'في معاني كلمات القرآن', 'كلمات تمر علينا في التلاوة ونسأل عن معناها، وأغلبها من جزء عمّ وتبارك والذاريات والمجادلة.', 'hibr', 'أسئلة معاني كلمات القرآن'],
  a03: ['hadith', 'في الحديث النبوي', 'أكمل الحديث، وما ورد في فضائل الأعمال، ومصطلحات من علم الحديث. تصلح للمدارس والحلقات ومجالس العائلة.', 'telephone'],
  a04: ['aqida', 'في العقيدة والتوحيد', 'أسئلة في أركان الإيمان وأقسام التوحيد وأسماء الله الحسنى واليوم الآخر، بصياغة قصيرة تناسب الطلاب.', 'telephone'],
  a05: ['fiqh', 'في الفقه والعبادات', 'أسئلة في الطهارة والصلاة والصيام والزكاة والحج. وُضعت للمسابقات والمراجعة، ومن عنده مسألة تخصّه فليسأل أهل العلم.', 'telephone', 'أسئلة فقهية'],
  a06: ['seerah', 'عن السيرة النبوية', 'من مولد النبي ﷺ إلى وفاته: العهد المكي والهجرة والغزوات وأمهات المؤمنين وآل البيت.', 'tarabee'],
  a07: ['anbiya', 'عن قصص الأنبياء', 'أسئلة عن الأنبياء عليهم السلام وأقوامهم ومعجزاتهم كما وردت في القرآن والسنة. أغلبها سهل ويناسب الصغار.', 'tarabee'],
  a08: ['sahaba', 'عن الصحابة والخلفاء الراشدين', 'ألقاب الصحابة ومناقبهم ومواقفهم، والخلفاء الراشدون الأربعة، والصحابيات رضي الله عنهم جميعًا.', 'tarabee', 'أسئلة عن الصحابة'],
  a09: ['tarikh-islami', 'في التاريخ الإسلامي', 'الفتوحات والمعارك الفاصلة، والدولة الأموية والعباسية والعثمانية، والأندلس والحروب الصليبية.', 'fleet'],
  a10: ['ulama', 'عن الأئمة والعلماء', 'الأئمة الأربعة ومحنة الإمام أحمد، وابن تيمية وابن القيم وابن كثير، ومن ألّف أشهر الكتب.', 'telephone', 'أسئلة عن العلماء المسلمين'],
  a11: ['lugha', 'في اللغة العربية والأدب', 'أكمل المثل، وأكمل البيت، ومعاني الكلمات، وألقاب الشعراء، ولمحات من النحو والمعاجم.', 'hex', 'أسئلة في اللغة العربية'],
  a12: ['man-alqael', 'من القائل؟', 'آية أو مقولة أو بيت شعر، والسؤال: من قائلها؟ من أمتع الفقرات في المسابقات لأن الجميع سمع العبارة، والقليل يعرف صاحبها.', 'telephone', 'أسئلة من القائل'],
  a13: ['saudia', 'عن السعودية', 'أسئلة عن المملكة العربية السعودية: تاريخها وملوكها ومدنها ومعالمها ورؤيتها. تصلح لليوم الوطني ويوم التأسيس والفعاليات المدرسية.', 'sahm'],
  a14: ['jughrafia', 'في الجغرافيا', 'عواصم ودول وأنهار وبحار وعملات، وأسماء قديمة لمدن وبلدان نعرفها اليوم.', 'aalam', 'أسئلة جغرافيا'],
  a15: ['tarikh', 'في التاريخ العام', 'ممالك قديمة وألقاب ملوك، والحربان العالميتان، واختراعات غيّرت حياة الناس، وأحداث من تاريخ العرب الحديث.', 'maarek', 'أسئلة تاريخية'],
  a16: ['ulum', 'في العلوم', 'جسم الإنسان والفلك والكيمياء والنبات والطب، وعلماء مسلمون سبقوا عصرهم.', 'mines', 'أسئلة علمية'],
  a19: ['hayawanat', 'عن الحيوانات', 'أصوات الحيوانات وأسماء صغارها وإناثها وبيوتها، ومعلومات عنها. من أحب الأسئلة إلى الأطفال.', 'snakes'],
  a20: ['biaa', 'عن البيئة', 'السلاسل الغذائية والغلاف الجوي والتلوث وحماية البيئة، وفيها أسئلة عن بيئة المملكة.', 'mines'],
  a17: ['thaqafa-aama', 'ثقافة عامة', 'معلومات متنوعة لا يجمعها موضوع واحد: كلمات وأمثال ومقاييس وجامعات وتراث خليجي.', 'snakes', 'أسئلة ثقافة عامة'],
  a18: ['alghaz', 'ألغاز وأسئلة ذكاء', 'ألغاز خفيفة تحتاج تفكيرًا لا حفظًا. أعطوا كل فريق نصف دقيقة قبل كشف الحل.', 'qafla', 'ألغاز وأسئلة ذكاء'],
  a21: ['huroof', 'خلية الحروف', 'أسئلة جواب كل واحد منها يبدأ بحرفه، مرتبة من الألف إلى الياء. تصلح لخلية الحروف ولأي مسابقة بالحروف.', 'hex', 'أسئلة خلية الحروف'],
};
const GROUPS = [['أسئلة إسلامية', ['a01', 'a02', 'a03', 'a04', 'a05', 'a06', 'a07', 'a08', 'a09', 'a10']], ['أسئلة ثقافية وعلمية', ['a17', 'a11', 'a12', 'a13', 'a14', 'a15', 'a16', 'a19', 'a20']], ['ألغاز وحروف', ['a18', 'a21']]];
const GAMES = {
  hibr: ['حِبْر', 'لوحة فئات للفرق: اختاروا الخانة وجاوبوا قبل ما يجف الحبر.'], telephone: ['من سيربح التيلفون', 'أسئلة بسُلّم نقاط تصاعدي ووسائل مساعدة.'],
  tarabee: ['ترابيع', 'جاوب صح واحتل المربعات.'], fleet: ['الأسطول البحري', 'كل جواب صحيح ضربة على أسطول الخصم.'], hex: ['حروف', 'خلية من ٢٥ حرفًا، وكل خلية سؤال جوابه يبدأ بحرفها.'],
  sahm: ['سهمك الصاعد', 'جاوب صح واشترِ أسهم المدن.'], aalam: ['أعلام الدول', 'أعلام ترفرف، وقولوا اسم الدولة قبل ١٥ ثانية.'], maarek: ['معارك', 'حملة على خريطة، وكل معركة تحسمها إجابات فريقك.'],
  mines: ['حقل الألغام', 'احفروا المربعات واكسبوا النقاط وانتبهوا للقنابل.'], snakes: ['السلم والثعبان', 'اطلعوا السلالم وانتبهوا من الثعابين.'], qafla: ['قَفْلة', 'نقاط ومربعات على دفتر، واللي يقفل المربع يجاوب وياخذه.'],
};
const title = (id) => T[id][4] || 'أسئلة ' + T[id][1];
const answersWord = (id) => (id === 'a18' ? 'مع الحل' : 'مع الأجوبة');

const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const digits = (t) => String(t).replace(/[A-Za-z0-9.-]*[A-Za-z][A-Za-z0-9.-]*|\d/g, (m) => (/^\d$/.test(m) ? ar(m) : m));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clean = (s) => digits(s).replace(/\s+/g, ' ').replace(/ ([؟?،.:])/g, '$1').replace(/ و ا/g, ' وا').trim();
const count = (n) => (n >= 11 && n <= 99 ? `${ar(n)} سؤالًا` : n >= 3 && n <= 10 ? `${ar(n)} أسئلة` : `${ar(n)} سؤال`);

// الأعلى تقييمًا أولًا، بالتناوب بين أقسام الموضوع، وبلا أكثر من سؤالين لهما الجواب نفسه
function pick(d) {
  const used = {}, mine = questions.filter((q) => q[0] === d && Array.isArray(q[4]) && q[4].length > 1 && !SKIP.has(q[7]));
  return LEVELS.map(([, n], l) => {
    const seen = {};
    return mine.filter((q) => q[2] === l).sort((a, b) => b[8] - a[8]).map((q) => [q, (seen[q[1]] = (seen[q[1]] || 0) + 1)])
      .sort((a, b) => b[0][8] - a[0][8] || a[1] - b[1]).map(([q]) => q)
      .filter((q) => { const a = q[4][q[5]]; return (used[a] || 0) < 2 && (used[a] = (used[a] || 0) + 1); }).slice(0, n);
  });
}
// أسئلة الحروف: خمسة لكل حرف، قصيرة ومباشرة
const NOT = /في الألغاز|استعطرت|للإعدام|الطلاق|انفصال شرعي|بين رجل وامرأة|إزهاق|عن طريق الفم|المعاهد الذي|أثناء النوم|العبيد|جريمة|حيض|الجماع|عورة|خمر|الزنا|النكاح|بول/;
const letters = () => diwans[20].sections.map((s, k) => [s.name, questions.filter((q) => q[0] === 20 && q[1] === k && !SKIP.has(q[7]) && !NOT.test(q[3]) && q[3].length > 14 && q[3].length < 105 && !/\.\.|…|\(أو/.test(q[3] + q[4][0])).slice(0, 5)]);

const head = (t, d, url, up, crumbs) => `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(t)}</title>
<meta name="description" content="${esc(d)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" href="${up}favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="${up}icon-192.png">
<link rel="icon" type="image/svg+xml" href="${up}assets/athar-icon.svg">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="أثَر للألعاب">
<meta property="og:locale" content="ar_SA">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(d)}">
<meta property="og:image" content="${SITE}assets/og-image.jpg?v=2">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A2463">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })}</script>
<script>(function(){var t=null;try{t=localStorage.getItem('athar-theme')}catch(e){}if(['light','navy','blue'].indexOf(t)<0)t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'navy':'light';document.documentElement.setAttribute('data-theme',t)})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}assets/athar.css">
<link rel="stylesheet" href="${up}asila/style.css">
<script src="${up}assets/athar-analytics.js" defer></script>
<script src="${up}asila/app.js" defer></script>
</head>
<body>
<header class="top">
  <a class="brand" href="${up}"><img class="logo-main" src="${up}assets/athar-mark.png" alt="" width="52" height="60"><img class="logo-rev" src="${up}assets/athar-mark-reversed.png" alt="" width="52" height="60"><span>أثَر للألعاب</span></a>
  <div class="theme-switch" role="group" aria-label="ألوان الصفحة">
    <button class="theme-dot" data-set-theme="light" aria-label="الفاتح"></button><button class="theme-dot" data-set-theme="navy" aria-label="الكحلي"></button><button class="theme-dot" data-set-theme="blue" aria-label="الأزرق"></button>
  </div>
</header>
`;
const foot = (up) => `<footer class="foot"><p><a href="${up}">أثَر للألعاب</a> · منصة ألعاب ومسابقات وبرامج ثقافية</p></footer>
</body>
</html>
`;
const item = (q, n) => {
  const o = q[4].length > 1 ? `<ul class="op">${q[4].map((x) => `<li>${esc(clean(x))}</li>`).join('')}</ul>` : '';
  return `<li class="q" data-n="${ar(n)}"><h3>${esc(clean(q[3]))}</h3>${o}<p class="an"><b>الجواب:</b> <span>${esc(clean(q[4][q[5]]))}</span></p></li>`;
};
const play = (g) => `<aside class="play"><div><h2>حوّلوها إلى مسابقة</h2><p><b>${GAMES[g][0]}</b>: ${GAMES[g][1]} الأسئلة جاهزة فيها، والنقاط عليها.</p></div><p class="go"><a class="btn main" href="../../${g}/">العبوا ${GAMES[g][0]}</a><a class="btn" href="../../bank/">كل أسئلة البنك</a></p></aside>`;

const out = {}, urls = ['asila/'];
diwans.forEach((d, i) => {
  const id = d.id, [slug, , intro, game] = T[id], up = '../../', url = `${SITE}asila/${slug}/`, name = title(id);
  const parts = id === 'a21' ? letters().map(([n, qs], k) => [n, qs, 'h' + (k + 1)]) : pick(i).map((qs, l) => [`أسئلة ${LEVELS[l][0]}`, qs, ['sahl', 'mutawassit', 'saab'][l]]);
  const n = parts.reduce((s, p) => s + p[1].length, 0); if (id === 'a18') parts.forEach((p, l) => { p[0] = `ألغاز ${LEVELS[l][0]}`; });
  const h1 = `${name} ${answersWord(id)}`;
  const desc = `${count(n)} ${id === 'a21' ? 'بالحروف من الألف إلى الياء' : 'بالخيارات والأجوبة، سهلة ومتوسطة وصعبة'}. ${intro}`;
  let k = 0;
  const body = parts.map(([t, qs, a]) => { const h = `<section id="${a}"><h2>${t}</h2><ol start="${k + 1}">\n${qs.map((q, j) => item(q, k + j + 1)).join('\n')}\n</ol></section>`; k += qs.length; return h; });
  body.splice(id === 'a21' ? 10 : 1, 0, play(game));
  const group = GROUPS.find((g) => g[1].includes(id))[1], more = [...group, ...GROUPS.flatMap((g) => g[1])].filter((x, j, a) => x !== id && a.indexOf(x) === j).slice(0, 8);
  out[`asila/${slug}/index.html`] = head(`${h1} | أثَر للألعاب`, desc, url, up, [['أسئلة مسابقات', SITE + 'asila/'], [name, url]]) + `<main>
<p class="crumb"><a href="../">أسئلة مسابقات</a></p>
<h1>${h1}</h1>
<p class="lead">${esc(intro)}</p>
<div class="bar"><nav class="jump" aria-label="الأقسام">${parts.map(([t, , a]) => `<a href="#${a}">${t.replace(/^(أسئلة|ألغاز) |^حرف /, '')}</a>`).join('')}</nav><button class="btn" id="hide" type="button" aria-pressed="false" hidden>إخفاء الأجوبة</button><button class="btn" id="print" type="button" hidden>طباعة</button></div>
${body.join('\n')}
<section class="more"><h2>مواضيع أخرى</h2><ul>${more.map((x) => `<li><a href="../${T[x][0]}/">${title(x)}</a></li>`).join('')}</ul></section>
</main>
` + foot(up);
  urls.push(`asila/${slug}/`); T[id].n = n;
});
const total = Object.values(T).reduce((s, t) => s + t.n, 0);
out['asila/index.html'] = head('أسئلة مسابقات ثقافية ودينية مع الأجوبة | أثَر للألعاب', `أسئلة مسابقات جاهزة بالخيارات والأجوبة في ${ar(Object.keys(T).length)} موضوعًا: القرآن والسيرة والصحابة والفقه، واللغة والجغرافيا والعلوم، وألغاز وأسئلة خلية الحروف. للمدارس والعائلات والبرامج.`, SITE + 'asila/', '../', [['أسئلة مسابقات', SITE + 'asila/']]) + `<main>
<h1>أسئلة مسابقات ثقافية ودينية مع الأجوبة</h1>
<p class="lead">اختاروا الموضوع، وتجدون فيه أسئلة مرتبة من السهل إلى الصعب مع خياراتها وأجوبتها. تقرؤونها أو تطبعونها أو تخفون الأجوبة وتختبرون أنفسكم.</p>
${GROUPS.map(([g, ids]) => `<section><h2>${g}</h2><ul class="cards">${ids.map((id) => `<li><a href="${T[id][0]}/"><b>${title(id)}</b><span>${count(T[id].n)}</span></a></li>`).join('')}</ul></section>`).join('\n')}
<aside class="play"><div><h2>تبغونها بنقاط وفرق؟</h2><p>هذه مختارات من بنك أثر، وفيه آلاف الأسئلة الأخرى، وتسحب منه ألعاب أثَر أسئلتها.</p></div><p class="go"><a class="btn main" href="../">اختاروا لعبة</a><a class="btn" href="../bank/">افتحوا البنك</a></p></aside>
</main>
` + foot('../');

const map = path.join(ROOT, 'sitemap.xml'), sm = fs.readFileSync(map, 'utf8').replace(/  <url><loc>[^<]*\/asila\/[^\n]*\n/g, '').replace('</urlset>', urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>\n`).join('') + '</urlset>');
out['sitemap.xml'] = sm;
let old = 0;
for (const [f, s] of Object.entries(out)) {
  const p = path.join(ROOT, f);
  if (CHECK) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) old++; } else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
}
if (CHECK) { if (old) console.log(`${old} صفحات أسئلة قديمة`); process.exit(old ? 1 : 0); }
console.log(`${urls.length} صفحة، ${total} سؤالًا`);
