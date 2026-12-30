/* يبني ملفات فئات «حِبْر» الخاصة من hibr/tools/src إلى hibr/cats
   node hibr/tools/build.js        (يحتاج: npm i quran-json flag-icons في أي مجلد، ومساره في NM)
   text.txt: المستوى|السؤال|الصحيح|خطأ|خطأ|خطأ|المصدر (كل سؤال طُوبق نصه مع مصدره)
   tahaddi.txt: ألغاز «تحدي الصور»، ورسومها من tools/tahaddi_art.py
   logos.json و pics.json من tools/logos.py و tools/pics.py ، و gharib.* من «السراج في بيان غريب القرآن» */
const fs = require('fs'), path = require('path');
const S = path.join(__dirname, 'src'), H = path.join(__dirname, '..'), NM = process.env.NM || '/home/claude/src/node_modules';
const Q = JSON.parse(fs.readFileSync(NM + '/quran-json/dist/quran.json', 'utf8'));
const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuf = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lines = (f) => fs.readFileSync(path.join(S, f), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('# '));
const C = {}; const add = (id, l, x) => { (C[id] = C[id] || [[], [], []])[+l].push(x); };

// ---------- الفئات النصية والترتيب والتمثيل ----------
{ let id = null, kind = '';
  for (const l of [...lines('text.txt'), ...lines('act.txt')]) {
    if (/^[@#]/.test(l)) { kind = l[0]; id = l.slice(1).trim(); continue; }
    const p = l.split('|'), o = p.slice(2, 6), c = p[6];
    if (kind === '@') add(id, p[0], { q: p[1], o, c });
    else if (id.startsWith('tarteeb')) add(id, p[0], { t: 'seq', q: p[1], o, c });
    else p.slice(1).forEach((w) => add(id, p[0], { t: 'act', o: [w] }));
  } }
// ---------- الشعارات الحقيقية والصور ----------
for (const x of JSON.parse(fs.readFileSync(path.join(S, 'logos.json'), 'utf8'))) add(x.cat, x.lv, { t: 'logo', q: x.q, m: x.m, r: x.r || undefined, o: x.o });
for (const x of JSON.parse(fs.readFileSync(path.join(S, 'pics.json'), 'utf8'))) add(x.cat, x.lv, { t: 'img', q: x.q, m: x.m, o: x.o });
for (const l of lines('rebus.txt')) { const p = l.split('|'); add('rebus', p[0], { t: 'rebus', q: 'اجمعوا الصور… وش الكلمة؟', m: p[1], o: p.slice(2, 6) }); }
for (const l of lines('sound.txt')) { const p = l.split('|'); add('sound', p[0], { t: 'snd', q: 'وش هذا الصوت؟', m: p[1], o: p.slice(2, 6) }); }
// ---------- تحدي الصور: القطع تُنطق فتصير الجواب، ونطقها يُطابق مع الجواب حرفًا حرفًا ----------
{ const MD = path.join(H, 'media'), AD = path.join(H, '../assets/art'), sq = (t) => t.replace(/[\u064B-\u0652\u0640\s!؟]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ت').replace(/ى/g, 'ي').replace(/[ءئؤ]/g, '');
  const LOOSE = new Set(['القط له سبع أرواح', 'طهران', 'ثلاجة', 'خسوف القمر', 'ألف ليلة وليلة', 'شباب وأثر', 'برمائي', 'درج كهربائي', 'مؤذن', 'عريكة', 'الكاميرون', 'شاورما', 'صلاح الدين', 'دولفين', 'سلطعون', 'شوكولاتة', 'سلاطين', 'الدار البيضاء', 'خميس مشيط', 'حفر الباطن', 'شاحن متنقل', 'جمل', 'البحرين', 'المدينة المنورة', 'قمر صناعي', 'البحر الأحمر', 'سمك القرش', 'البحر الميت', 'الربع الخالي', 'رأس المال', 'رأس الخيمة', 'مهد الذهب', 'جبل الفيل', 'جبل النور', 'لسان العصفور', 'كرسي متحرك', 'أم أربعة وأربعين', 'قطرة', 'ورق عنب']);   // فيها «ال» أو نطق قريب
  for (const l of lines('tahaddi.txt')) {
    const p = l.split('|'), ph = p[6].includes(' ~ '), snd = [], m = p[6].split(/ [+~] /).map((z) => {
      let [, a, b] = z.match(/^(?:([^«]+?)=)?(.+)$/), k = {}; const tx = b.match(/^«(.+)»$/);
      if (a) {   // EN:Car:كار اسمها بالإنجليزي، ⟲ مقلوبة تُقرأ بالعكس، −ق حرف مشطوب يُحذف
        const en = a.match(/^EN:(\w+):(.+)$/); if (en) { k.e = en[1]; a = en[2]; } if (a.endsWith('⟲')) { k.r = 1; a = a.slice(0, -1); }
        const x = a.match(/^(.+)−(.)$/); if (x) { a = x[1]; k.x = x[2]; const u = a.replace(/[\u064B-\u0652]/g, ''); k.s = u.lastIndexOf(k.x); if (k.s < 0) throw Error('الحرف ليس في الكلمة: ' + z); a = u; }
      }
      const u = (a || (tx ? tx[1] : '')).replace(/[\u064B-\u0652]/g, ''), cut = !k.x ? u : u.slice(0, k.s) + u.slice(k.s + 1); if (k.r) k.v = [...cut].reverse().join(''); snd.push(k.v || cut); const o = Object.keys(k).length ? [k] : [];
      if (tx) return ['', tx[1], a || '', ...o];
      const f = b.startsWith('f:') ? ['media/flags/' + b.slice(2), MD + '/flags/' + b.slice(2)] : fs.existsSync(`${MD}/tah/${b}.webp`) ? ['media/tah/' + b, `${MD}/tah/${b}`] : ['../assets/art/' + b, `${AD}/${b}`];
      if (!a || !fs.existsSync(f[1] + '.webp')) throw Error('صورة ناقصة: ' + z); return [f[0], a, ...(o.length ? ['', k] : [])]; });
    const say = sq(snd.join('')), word = sq(p[1]); if (!ph && say !== word && !LOOSE.has(p[1])) console.log('تركيب لا يطابق', p[1], say, word);
    add('tahaddi', p[0], { t: 'mix', q: ph ? 'وش الجملة اللي تقولها الصور؟' : m.length > 1 ? 'ركّبوا الصور… وش يطلع لكم؟' : 'وش تقول الصورة؟', m, ph: ph ? 1 : undefined, h: p[5] === '-' ? undefined : p[5], o: p.slice(1, 5) });
  } }
lines('rev.txt').forEach((l, i) => { const p = l.split('|'); add('rev', p[0], { t: 'rev', q: 'الكلمة مقلوبة… وش أصلها؟', m: 'r' + String(i).padStart(2, '0'), o: [p[1], ...p.slice(3, 6)] }); });
if (fs.existsSync(path.join(S, 'zoom.txt'))) for (const l of lines('zoom.txt')) { const p = l.split('|'); add('zoom', p[0], { t: 'zoom', q: 'قرّبنا الصورة كثير… وش هذا؟', m: p[1], o: p.slice(2, 6) }); }
const FIX = { 'ابراهيم': 'إبراهيم', 'الإنفطار': 'الانفطار', 'الإنشقاق': 'الانشقاق', 'النبإ': 'النبأ', 'الانسان': 'الإنسان' }; Q.forEach((s) => { s.name = FIX[s.name] || s.name; });
const SUR = Object.fromEntries(Q.map((s) => [s.id, s]));
lines('qari.txt').forEach((l) => { const p = l.split('|'), [, s, a, b] = p[6].match(/^(\d+):(\d+)(?:-(\d+))?$/); if (!fs.existsSync(path.join(H, `media/qari/${p[1]}.mp3`))) throw Error('تلاوة ناقصة: ' + p[1]); add('qari', p[0], { t: 'qari', q: 'من القارئ؟', m: p[1], o: p.slice(2, 6), c: `سورة ${SUR[+s].name}، ${b ? `الآيات ${ar(a)}–${ar(b)}` : `الآية ${ar(a)}`}` }); });

// ---------- حروف: من بنك «أسئلة الحروف» نفسه ----------
global.window = {}; require(path.join(H, '../hex/abjad.js'));
const LFX = JSON.parse(fs.readFileSync(path.join(S, 'letters_fix.json'), 'utf8'));   // أسئلة حروف أصلحها التدقيق قبل بنك الحروف المشترك
const AB = {}; Object.entries(window.HEX_ABJAD).forEach(([k, v]) => v.forEach((x) => { AB[x[0].replace('ABJAD-', '')] = [k, x]; }));
for (const l of lines('letters.txt')) { const [lv, ...ids] = l.split(' '); ids.forEach((id) => { const [k, y] = AB[id], x = LFX[id] ? [y[0], ...LFX[id]] : y; add('letters', lv, { t: 'let', l: k, q: x[1].replace(/\s+؟/g, '؟').replace(/؟+$/, '؟').replace(/\s*\(\s*/g, ' (').trim(), o: [x[2].replace(/\s*\(\d+\)\s*آية/, '').trim()] }); }); }

// ---------- دول ----------
const W = require('./src/countries.js').map((x) => ({ iso: x.i, n: x.n, cap: x.c, reg: x.r, f: x.f, c: x.k, m: x.m }));
const near = (x, key, lv) => { const L = W.filter((y) => y !== x && y[lv] !== '-' && y[key] !== x[key]); const a = shuf(L.filter((y) => y.reg === x.reg && Math.abs(+y[lv] - +x[lv]) <= 1)), b = shuf(L.filter((y) => y.reg === x.reg && !a.includes(y))), c = shuf(L.filter((y) => y.reg !== x.reg && y[lv] === x[lv])); return [...a, ...b, ...c].slice(0, 3).map((y) => y[key]); };
W.forEach((x, i) => {
  if (x.f !== '-') add('flags', x.f, { t: 'img', q: 'علم أي دولة هذا؟', m: 'flags/' + x.iso, o: [x.n, ...near(x, 'n', 'f')] });
  if (x.c !== '-') add('awasem', x.c, i % 3 ? { q: `ما عاصمة ${x.n}؟`, o: [x.cap, ...near(x, 'cap', 'c')] } : { q: `«${x.cap}» عاصمة أي دولة؟`, o: [x.n, ...near(x, 'n', 'c')] });
  if (x.m !== '-') add('maps', x.m, { t: 'img', q: 'ما الدولة الملوّنة بالأحمر؟', m: 'maps/' + x.iso, o: [x.n, ...near(x, 'n', 'm')] });
});
const FC = { 0: 'ae #00843d أخضر,kw #000001 أسود,qa #8d1b3d عنابي,eg #ce1126 أحمر,ps #ed2e38 أحمر,jp #bc002d أحمر,tr #e30a17 أحمر,dz #006233 أخضر,pk #01411c أخضر,fr #002654 أزرق,lb #00a850 أخضر,bh #ce1126 أحمر,om #009025 أخضر,br #f8e509 أصفر,ru #0039a6 أزرق,tn #e70013 أحمر', 1: 'iq #ce1126 أحمر,ye #000001 أسود,jo #007a3d أخضر,sd #007229 أخضر,ma #006233 أخضر,so #40a6ff سماوي,de #ffce00 أصفر,it #009246 أخضر,cn #ff0 أصفر,in #f93 برتقالي,ly #000001 أسود,bd #006a4e أخضر,ua gold أصفر,mr #d01c1f أحمر,my #006 أزرق,id #e70011 أحمر', 2: 'ie #ff883e برتقالي,sn #00853f أخضر,co #003087 أزرق,ro #002b7f أزرق,nl #21468b أزرق,be #ffd90c أصفر,ar #74acdf سماوي,th #2d2a4a أزرق,hu #477050 أخضر,ng #008753 أخضر,lk #8d2029 عنابي,kz #00abc2 سماوي,ne #e05206 برتقالي,gh #000001 أسود,bg #00966e أخضر,bn #f7e017 أصفر' };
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

// ---------- معاني جزء عمّ وتبارك: المعنى من «السراج في بيان غريب القرآن»، ونص الآية من quran-json ----------
const bare = (t) => t.replace(/ى\u0670/g, 'ا').replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g, '').replace(/\u0670/g, 'ا').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ|ئ|ء/g, '').replace(/اا/g, 'ا').trim();
const sk = (t) => bare(t).replace(/[اوي]/g, '');   // هيكل الكلمة: الرسم العثماني يحذف الألف
const GH = JSON.parse(fs.readFileSync(path.join(S, 'gharib.json'), 'utf8')), ONLY = { 454: 'أغطش', 356: 'أسرهم', 134: 'للشوى', 65: 'بالعراء', 305: 'التراقي', 148: 'مهطعين' };
{ let id = '';
  for (const l of lines('gharib.txt')) {
    if (l[0] === '@') { id = l.slice(1); continue; }
    const p = l.split('|'), g = GH[p[1]], v = SUR[g.s].verses.find((x) => x.id === g.a), W = v.text.split(' ');
    const all = g.w.split(/\s+/), T = ONLY[p[1]] ? all.filter((w) => sk(w).includes(sk(ONLY[p[1]]).slice(-3))) : all; let i = -1;
    for (let k = 0; k <= W.length - T.length && i < 0; k++) if (T.every((w, j) => sk(W[k + j]) === sk(w))) i = k;
    if (i < 0) for (let k = 0; k <= W.length - T.length && i < 0; k++) if (T.every((w, j) => sk(W[k + j]).includes(sk(w)) || (sk(w).includes(sk(W[k + j])) && sk(W[k + j]).length > 2))) i = k;
    if (i < 0) { console.log('لم أجد الكلمة', p[1], g.w, '|', v.text); continue; }
    let A = Math.max(0, i - 9), Z = Math.min(W.length, i + T.length + 9); if (W.length <= 22) { A = 0; Z = W.length; }
    const y = [...W.slice(A, i), '⟦' + W.slice(i, i + T.length).join(' ') + '⟧', ...W.slice(i + T.length, Z)].join(' ');
    add(id, p[0], { q: `ما معنى «${T.join(' ').replace(/[،.:؛]/g, '')}»؟`, y: (A ? '… ' : '') + y + (Z < W.length ? ' …' : ''), o: p.slice(2, 6), c: `السراج في بيان غريب القرآن، ص ${ar(g.p)} · سورة ${SUR[g.s].name}: ${ar(g.a)}` });
  } }

// ---------- الكتابة ----------
const meta = {}; let bad = 0;
for (const [id, L] of Object.entries(C)) {
  meta[id] = L.map((x) => x.length);
  L.forEach((l, i) => { if (l.length < 10) console.log('قليل', id, i, l.length); l.forEach((x) => { if (new Set(x.o).size !== x.o.length || (!['act', 'let', 'seq'].includes(x.t) && x.o.length !== 4)) { bad++; console.log('خطأ', id, JSON.stringify(x)); } }); });
  fs.writeFileSync(`${H}/cats/${id}.js`, `window.HibrCats.add('${id}', ${JSON.stringify(L).replace(/\},\{/g, '},\n{').replace(/\],\[\{/g, '],\n[{')});\n`);
}
fs.writeFileSync(H + '/cats/index.js', `/* عدد أسئلة كل فئة خاصة بـ«حِبْر» (سهل، متوسط، صعب). مولّد من hibr/tools/build.js */\nwindow.HibrCats = { n: ${JSON.stringify(meta)}, d: {}, add(id, l) { this.d[id] = l; } };\n`);
console.log(Object.entries(meta).map(([k, v]) => k + ':' + v).join('  '), 'أخطاء', bad, 'مجموع', Object.values(meta).flat().reduce((a, b) => a + b, 0));
