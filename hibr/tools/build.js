/* يبني ملفات فئات «حِبْر» الخاصة من hibr/tools/src إلى hibr/cats
   node hibr/tools/build.js        (يحتاج: npm i quran-json flag-icons في أي مجلد، ومساره في NM)
   صيغة الملفات النصية: المستوى|السؤال|الصحيح|خطأ|خطأ|خطأ */
const fs = require('fs'), path = require('path');
const S = path.join(__dirname, 'src'), H = path.join(__dirname, '..'), NM = process.env.NM || '/home/claude/src/node_modules';
const Q = JSON.parse(fs.readFileSync(NM + '/quran-json/dist/quran.json', 'utf8'));
const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuf = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lines = (f) => fs.readFileSync(path.join(S, f), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
const C = {}; const add = (id, l, x) => { (C[id] = C[id] || [[], [], []])[+l].push(x); };

// ---------- الفئات النصية والترتيب والتمثيل ----------
for (const f of ['ksa.txt', 'gen.txt', 'gen2.txt', 'gen3.txt']) {
  let id = null, kind = '';
  for (const l of lines(f)) {
    if (/^[@#]/.test(l)) { kind = l[0]; id = l.slice(1).trim(); continue; }
    const p = l.split('|');
    if (kind === '@') add(id, p[0], { q: p[1], o: p.slice(2, 6) });
    else if (id.startsWith('tarteeb')) add(id, p[0], { t: 'seq', q: p[1], o: p.slice(2, 6) });
    else p.slice(1).forEach((w) => add(id, p[0], { t: 'act', o: [w] }));
  }
}
for (const l of lines('rebus.txt')) { const p = l.split('|'); add('rebus', p[0], { t: 'rebus', q: 'اجمعوا الصورتين… وش الكلمة؟', m: p[1], o: p.slice(2, 6) }); }
for (const l of lines('sound.txt')) { const p = l.split('|'); add('sound', p[0], { t: 'snd', q: 'وش هذا الصوت؟', m: p[1], o: p.slice(2, 6) }); }
lines('rev.txt').forEach((l, i) => { const p = l.split('|'); add('rev', p[0], { t: 'rev', q: 'الكلمة مقلوبة… وش أصلها؟', m: 'r' + String(i).padStart(2, '0'), o: [p[1], ...p.slice(3, 6)] }); });
if (fs.existsSync(path.join(S, 'zoom.txt'))) for (const l of lines('zoom.txt')) { const p = l.split('|'); add('zoom', p[0], { t: 'zoom', q: 'قرّبنا الصورة كثير… وش هذا؟', m: p[1], o: p.slice(2, 6) }); }
const FIX = { 'الإنفطار': 'الانفطار', 'الإنشقاق': 'الانشقاق', 'النبإ': 'النبأ', 'الانسان': 'الإنسان' }; Q.forEach((s) => { s.name = FIX[s.name] || s.name; });
const SUR = Object.fromEntries(Q.map((s) => [s.id, s]));
lines('qari.txt').forEach((l, i) => { const p = l.split('|'), s = +p[6].slice(0, 3), a = +p[6].slice(3); add('qari', p[0], { t: 'qari', q: 'من القارئ؟', m: 'q' + String(i).padStart(2, '0'), o: p.slice(2, 6), c: `سورة ${SUR[s].name}، الآية ${ar(a)}` }); });

// ---------- حروف: من بنك «أسئلة الحروف» نفسه ----------
global.window = {}; require(path.join(H, '../hex/abjad.js'));
const AB = {}; Object.entries(window.HEX_ABJAD).forEach(([k, v]) => v.forEach((x) => { AB[x[0].replace('ABJAD-', '')] = [k, x]; }));
for (const l of lines('letters.txt')) { const [lv, ...ids] = l.split(' '); ids.forEach((id) => { const [k, x] = AB[id]; add('letters', lv, { t: 'let', l: k, q: x[1].replace(/\s+؟/g, '؟').replace(/؟+$/, '؟').replace(/\s*\(\s*/g, ' (').trim(), o: [x[2].replace(/\s*\(\d+\)\s*آية/, '').trim()] }); }); }

// ---------- دول ----------
const W = require('./src/countries.js').map((x) => ({ iso: x.i, n: x.n, cap: x.c, reg: x.r, f: x.f, c: x.k, m: x.m }));
const near = (x, key, lv) => { const L = W.filter((y) => y !== x && y[lv] !== '-' && y[key] !== x[key]); const a = shuf(L.filter((y) => y.reg === x.reg && Math.abs(+y[lv] - +x[lv]) <= 1)), b = shuf(L.filter((y) => y.reg === x.reg && !a.includes(y))), c = shuf(L.filter((y) => y.reg !== x.reg && y[lv] === x[lv])); return [...a, ...b, ...c].slice(0, 3).map((y) => y[key]); };
W.forEach((x, i) => {
  if (x.f !== '-') add('flags', x.f, { t: 'img', q: 'علم أي دولة هذا؟', m: 'flags/' + x.iso, o: [x.n, ...near(x, 'n', 'f')] });
  if (x.c !== '-') add('awasem', x.c, i % 3 ? { q: `ما عاصمة ${x.n}؟`, o: [x.cap, ...near(x, 'cap', 'c')] } : { q: `«${x.cap}» عاصمة أي دولة؟`, o: [x.n, ...near(x, 'n', 'c')] });
  if (x.m !== '-') add('maps', x.m, { t: 'img', q: 'ما الدولة الملوّنة بالأحمر؟', m: 'maps/' + x.iso, o: [x.n, ...near(x, 'n', 'm')] });
});
const FC = { 0: 'ae #00843d أخضر,kw #000001 أسود,qa #8d1b3d عنابي,eg #ce1126 أحمر,ps #ed2e38 أحمر,jp #bc002d أحمر,tr #e30a17 أحمر,dz #006233 أخضر,pk #01411c أخضر,fr #002654 أزرق', 1: 'iq #ce1126 أحمر,ye #000001 أسود,jo #007a3d أخضر,sd #007229 أخضر,ma #006233 أخضر,so #40a6ff سماوي,de #ffce00 أصفر,it #009246 أخضر,cn #ff0 أصفر,in #f93 برتقالي', 2: 'ie #ff883e برتقالي,sn #00853f أخضر,co #003087 أزرق,ro #002b7f أزرق,nl #21468b أزرق,be #ffd90c أصفر,ar #74acdf سماوي,th #2d2a4a أزرق,hu #477050 أخضر,ng #008753 أخضر' };
const COL = ['أحمر', 'أخضر', 'أزرق', 'أصفر', 'أسود', 'برتقالي', 'عنابي', 'سماوي', 'بنفسجي'], CLOSE = { 'أحمر': ['عنابي', 'برتقالي'], 'عنابي': ['أحمر', 'بنفسجي'], 'سماوي': ['أزرق'], 'أزرق': ['سماوي', 'بنفسجي'], 'أصفر': ['برتقالي'], 'برتقالي': ['أصفر', 'أحمر'] };
fs.mkdirSync(H + '/tools/tmp', { recursive: true });
Object.entries(FC).forEach(([lv, s]) => s.split(',').forEach((e) => {
  const [iso, hex, col] = e.split(' '), n = W.find((x) => x.iso === iso); let svg = fs.readFileSync(`${NM}/flag-icons/flags/4x3/${iso}.svg`, 'utf8');
  if (!svg.includes(hex)) throw Error(iso + hex);
  const m = svg.match(/viewBox="0 0 (\d+)/), z = +m[1] / 26;
  svg = svg.replaceAll(hex, 'url(#hx)').replace(/(<svg[^>]*>)/, `$1<defs><pattern id="hx" width="${z}" height="${z}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${z}" height="${z}" fill="#cfc8bb"/><rect width="${z / 2}" height="${z}" fill="#a79f90"/></pattern></defs>`);
  fs.writeFileSync(`${H}/tools/tmp/${iso}.svg`, svg);
  add('flagcolor', lv, { t: 'img', q: `ما اللون المخفي في علم ${n.n}؟`, m: 'flagc/' + iso, r: 'flags/' + iso, o: [col, ...shuf(COL.filter((c) => c !== col && !(CLOSE[col] || []).includes(c))).slice(0, 3)] });
}));

// ---------- القرآن: النص كما هو من quran-json، والخيارات آيات حقيقية ----------
const bare = (t) => t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/\s+/g, ' ').trim();
const seen = {}; Q.forEach((s) => s.verses.forEach((v) => { const b = bare(v.text); seen[b] = (seen[b] || 0) + 1; }));
const uniq = (v) => seen[bare(v.text)] === 1 && !SKIP.test(bare(v.text)), len = (v) => bare(v.text).length, NQ = (s) => SUR[s].name;
const muq = (v) => len(v) < 9;
const SKIP = /كواعب|مني يمنى/;   // لا يناسب عرضها سؤالًا للأصغر سنًا
function quran(id, from, to, plan) {
  const all = []; for (let s = from; s <= to; s++) all.push(s);
  const nearS = (s, k) => shuf(all.filter((x) => x !== s && Math.abs(x - s) <= k)).slice(0, 3).map(NQ);
  const used = new Set();
  const which = (lv, list, n, lo, hi, k, max) => { let c = 0; for (const s of shuf(list.flatMap((s) => shuf(SUR[s].verses.filter((v) => !max || v.id <= max)).slice(0, 4).map((v) => [s, v])))) { const [x, v] = s; if (c >= n) break; if (!uniq(v) || len(v) < lo || len(v) > hi || used.has(x + ':' + v.id) || bare(v.text).includes(bare(NQ(x)))) continue; used.add(x + ':' + v.id); c++; add(id, lv, { q: 'من أي سورة هذه الآية؟', y: v.text, o: [NQ(x), ...nearS(x, k)], c: `سورة ${NQ(x)}، الآية ${ar(v.id)}` }); } };
  const nxt = (lv, list, n, lo, hi) => { let c = 0; for (const [s, i] of shuf(list.flatMap((s) => SUR[s].verses.slice(0, -1).map((v, i) => [s, i])))) { if (c >= n) break; const v = SUR[s].verses[i], w = SUR[s].verses[i + 1]; if (!uniq(v) || !uniq(w) || muq(v) || len(v) > 90 || len(w) < lo || len(w) > hi || used.has('n' + s) && rnd() < 0.7) continue;
    const O = shuf(list.flatMap((z) => SUR[z].verses.filter((x) => uniq(x) && x !== v && x !== w && Math.abs(len(x) - len(w)) <= 9 && bare(x.text).slice(-1) === bare(w.text).slice(-1)).map((x) => [z, x]))).sort((a, b) => (a[0] === s ? 0 : 1) - (b[0] === s ? 0 : 1)).slice(0, 3).map((x) => x[1].text); if (O.length < 3) continue; used.add('n' + s); c++; add(id, lv, { q: 'ما الآية التي بعدها؟', y: v.text, o: [w.text, ...O], oy: 1, c: `سورة ${NQ(s)}، الآيتان ${ar(v.id)} و${ar(w.id)}` }); } };
  const count = (lv, list, n) => shuf(list).slice(0, n).forEach((s) => { const k = SUR[s].verses.length, d = shuf([-4, -3, -2, 2, 3, 4, 5, 6].filter((z) => k + z > 2)).slice(0, 3); add(id, lv, { q: `كم عدد آيات سورة ${NQ(s)}؟`, o: [k, ...d.map((z) => k + z)].map((z) => ar(z)), c: 'بالعدّ الكوفي، وهو عدّ مصحف المدينة' }); });
  const order = (lv, list, n, dir) => shuf(list).slice(0, n).forEach((s) => add(id, lv, { q: dir > 0 ? `ما السورة التي بعد سورة ${NQ(s)} في المصحف؟` : `ما السورة التي قبل سورة ${NQ(s)} في المصحف؟`, o: [NQ(s + dir), ...shuf(all.filter((x) => x !== s && x !== s + dir && Math.abs(x - s) <= 5)).slice(0, 3).map(NQ)] }));
  plan({ which, nxt, count, order, R: (a, b) => all.filter((s) => s >= a && s <= b) });
}
quran('amma', 78, 114, ({ which, nxt, count, order, R }) => { which(0, R(93, 114), 10, 10, 70, 6); order(0, R(99, 113), 5, 1); which(1, R(78, 92), 7, 14, 80, 5); nxt(1, R(87, 108), 8, 9, 60); order(1, R(82, 98), 3, -1); nxt(2, R(78, 86), 9, 9, 60); count(2, R(78, 98), 5); });
quran('tabarak', 67, 77, ({ which, nxt, count, order, R }) => { which(0, R(67, 77), 10, 14, 95, 5, 4); order(0, R(67, 76), 5, 1); which(1, R(67, 77), 11, 18, 100, 5); order(1, R(68, 77), 4, -1); nxt(2, R(68, 77), 11, 12, 75); count(2, R(67, 77), 6); });

// ---------- الكتابة ----------
const meta = {}; let bad = 0;
for (const [id, L] of Object.entries(C)) {
  meta[id] = L.map((x) => x.length);
  L.forEach((l, i) => { if (l.length < 10) console.log('قليل', id, i, l.length); l.forEach((x) => { if (new Set(x.o).size !== x.o.length || (!['act', 'let', 'seq'].includes(x.t) && x.o.length !== 4)) { bad++; console.log('خطأ', id, JSON.stringify(x)); } }); });
  fs.writeFileSync(`${H}/cats/${id}.js`, `window.HibrCats.add('${id}', ${JSON.stringify(L).replace(/\},\{/g, '},\n{').replace(/\],\[\{/g, '],\n[{')});\n`);
}
fs.writeFileSync(H + '/cats/index.js', `/* عدد أسئلة كل فئة خاصة بـ«حِبْر» (سهل، متوسط، صعب). مولّد من hibr/tools/build.js */\nwindow.HibrCats = { n: ${JSON.stringify(meta)}, d: {}, add(id, l) { this.d[id] = l; } };\n`);
console.log(Object.entries(meta).map(([k, v]) => k + ':' + v).join('  '), 'أخطاء', bad, 'مجموع', Object.values(meta).flat().reduce((a, b) => a + b, 0));
