/* =========================================================
   حِبْر | الفئات الخاصة وأنواع الأسئلة
   window.HibrKinds:
     info(id) اسم الفئة   count(id, [مستويات])   need/ready(ids)   draw(id, مستوى, المستعمل)
     media(q, C, مكشوف)   ما يظهر فوق نص السؤال (صورة، صوت، مشهد، تمثيل، ترتيب، حرف، آية)
     play(q, عند_الانتهاء) / playFwd / stop       الصوت، ويتبع زر الكتم
   ملفات الأسئلة في cats/ تُحمَّل عند اختيار الفئة فقط (تُولَّد من tools/build.js)
   ========================================================= */
window.HibrKinds = (() => {
  'use strict';
  const D = window.HibrCats || { n: {}, d: {} }, KS = 'athar-hibr-seen';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const rnd = (n) => Math.floor(Math.random() * n), pick = (a) => a[rnd(a.length)];
  const shuffle = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAMES = {
    islami: 'إسلامي', amma: 'جزء عمّ', tabarak: 'جزء تبارك', qari: 'من القارئ؟', tarteeb_i: 'ترتيب إسلامي', adhkar: 'أذكار وأدعية', aqsa: 'الأقصى وفلسطين',
    haramain: 'الحرمين', shiarat_sa: 'شعارات سعودية', matam: 'مطاعم السعودية', supermarket: 'سوبرماركت', hala: 'حلا وقهوة', aklat: 'أكلات المناطق', barr: 'بَرّ وكشتة', majd: 'قناة المجد',
    nahw: 'نحو وإعراب', shir: 'عالم الشعر', english: 'إنجليزي', man: 'سيرة ذاتية', tech: 'تكنولوجيا', apps: 'تطبيقات', logos: 'شعارات عالمية', otoor_ar: 'عطور عربية', otoor_w: 'عطور عالمية', cars: 'سيارات', tarteeb: 'ترتيب',
    awasem: 'عواصم', flags: 'أعلام', flagcolor: 'لون العلم', maps: 'خرائط',
    mathal: 'لغز ومثل', yajma: 'وش يجمعهم؟', ghalat: 'وش الغلط؟', hisba: 'حسبة سريعة', rakkez: 'ركّز شوي', tahaddi: 'تحدي الصور', rebus: 'خمّن الصورة', sound: 'خمّن الصوت', zoom: 'زووم', rev: 'كلمات معكوسة',
    letters: 'حروف', word: 'ولا كلمة', wordg: 'ولا كلمة عامة'
  };
  const OK = (id) => id === 'rakkez' || !!D.n[id];
  const info = (id) => (NAMES[id] && OK(id) ? { id, short: NAMES[id], name: NAMES[id], bank: 'hibr' } : null);
  const count = (id, lv = [0, 1, 2]) => (id === 'rakkez' ? 999 : lv.reduce((a, l) => a + ((D.n[id] || [])[l] || 0), 0));

  // ---------- التحميل ----------
  const BASE = new URL('.', document.baseURI).href, wait = {};
  const need = (ids) => ids.filter((id) => NAMES[id] && id !== 'rakkez' && !D.d[id] && !wait[id]).forEach((id) => { wait[id] = new Promise((res) => { const s = document.createElement('script'); s.src = `${BASE}cats/${id}.js`; s.onload = () => res(); s.onerror = () => { delete wait[id]; s.remove(); res(); }; document.head.append(s); }); });
  const ready = (ids) => { need(ids); return Promise.all(ids.map((id) => wait[id])); };
  const loaded = (id) => id === 'rakkez' || !!D.d[id];

  // ---------- مشاهد «ركّز شوي»: تتولّد كل مرة، فلا تُحفظ إجاباتها ----------
  const ART = { apple: 'التفاحة', banana: 'الموزة', camel: 'الجمل', car: 'السيارة', cat: 'القطة', candle: 'الشمعة', key: 'المفتاح', lion: 'الأسد', owl: 'البومة', fish: 'السمكة', bee: 'النحلة', butterfly: 'الفراشة', umbrella: 'المظلة', tree: 'الشجرة', tent: 'الخيمة', rocket: 'الصاروخ', robot: 'الروبوت', train: 'القطار', plane: 'الطائرة', bike: 'الدراجة', strawberry: 'الفراولة', lemon: 'الليمونة', carrot: 'الجزرة', watermelon: 'البطيخة', tomato: 'الطماطم', turtle: 'السلحفاة', elephant: 'الفيل', horse: 'الحصان', rabbit: 'الأرنب', penguin: 'البطريق', shark: 'القرش', falcon: 'الصقر', spider: 'العنكبوت', hammer: 'المطرقة', scissors: 'المقص', palm: 'النخلة', mosque: 'المسجد', hourglass: 'الساعة الرملية', football: 'الكرة', gift: 'الهدية', lock: 'القفل', giraffe: 'الزرافة', cow: 'البقرة', rooster: 'الديك', crab: 'السلطعون', whale: 'الحوت', snowflake: 'ندفة الثلج', glasses: 'النظارة' };
  const LOOK = [8, 9, 10];
  function scene(l) {
    const cols = [3, 3, 4][l], n = [6, 9, 12][l], pool = shuffle(Object.keys(ART)); let it = pool.slice(0, n), q, a, w, hi = [];
    const kind = pick([['miss', 'count', 'corner'], ['right', 'below', 'count', 'miss'], ['right', 'below', 'count', 'between']][l]);
    const others = (t) => shuffle(it.filter((x) => x !== t)).slice(0, 3).map((x) => ART[x]);
    if (kind === 'count') {
      const k = 2 + rnd(l + 2), t = it[0]; it = shuffle([...Array(k).fill(t), ...it.slice(1, n - k + 1)]);
      q = `كم مرة ظهرت صورة ${ART[t]}؟`; a = ar(k); w = shuffle([1, 2, 3, 4, 5].filter((x) => x !== k && Math.abs(x - k) <= 3)).slice(0, 3).sort().map(ar); hi = it.map((x, i) => (x === t ? i : -1)).filter((i) => i >= 0);
    } else if (kind === 'miss') { a = ART[pool[n]]; q = 'أي واحد من هذي ما ظهر في المشهد؟'; w = shuffle(it).slice(0, 3).map((x) => ART[x]); }
    else if (kind === 'corner') { const c = pick([[0, 'فوق يمين'], [cols - 1, 'فوق يسار'], [n - cols, 'تحت يمين'], [n - 1, 'تحت يسار']]); q = `وش كان في الزاوية ${c[1]}؟`; a = ART[it[c[0]]]; w = others(it[c[0]]); hi = [c[0]]; }
    else if (kind === 'right') { const i = pick(it.map((_, i) => i).filter((i) => i % cols > 0)); q = `وش كان على يمين ${ART[it[i]]}؟`; a = ART[it[i - 1]]; w = shuffle(it.filter((x, k) => k !== i && k !== i - 1)).slice(0, 3).map((x) => ART[x]); hi = [i - 1]; }
    else if (kind === 'below') { const i = rnd(n - cols); q = `وش كان تحت ${ART[it[i]]}؟`; a = ART[it[i + cols]]; w = shuffle(it.filter((x, k) => k !== i && k !== i + cols)).slice(0, 3).map((x) => ART[x]); hi = [i + cols]; }
    else { const i = pick(it.map((_, i) => i).filter((i) => i % cols > 0 && i % cols < cols - 1)); q = `وش كان بين ${ART[it[i - 1]]} و${ART[it[i + 1]]}؟`; a = ART[it[i]]; w = shuffle(it.filter((x, k) => Math.abs(k - i) > 1)).slice(0, 3).map((x) => ART[x]); hi = [i]; }
    const o = shuffle([a, ...w]);
    return { t: 'scene', q, o, k: o.indexOf(a), a, cite: '', s: { cols, it, hi, sec: LOOK[l] } };
  }

  // ---------- سحب سؤال: ما لعبته الأجهزة من قبل يتأخر حتى يخلص الباقي ----------
  const seenAll = () => { try { return JSON.parse(localStorage.getItem(KS)) || {}; } catch { return {}; } };
  function draw(id, l, used) {
    if (id === 'rakkez') return scene(l);
    const L = (D.d[id] || [])[l]; if (!L) return null;
    const S = seenAll(), key = `${id}${l}`, free = L.map((_, i) => i).filter((i) => !used.includes(`${id}:${l}:${i}`)); if (!free.length) return null;
    let from = free.filter((i) => !(S[key] || []).includes(i)); if (!from.length) { S[key] = []; from = free; }
    const i = pick(from), x = L[i]; (S[key] = S[key] || []).push(i); used.push(`${id}:${l}:${i}`);
    try { localStorage.setItem(KS, JSON.stringify(S)); } catch { /* تجاهل */ }
    const q = { q: x.q || '', t: x.t || '', m: x.m || '', r: x.r || '', y: x.y || '', oy: !!x.oy, ph: !!x.ph, h: x.h || '', l: x.l || '', cite: x.c || '', a: x.o[0], o: null, k: -1 };
    if (q.t === 'act') q.q = 'مثّلوها بلا كلام ولا صوت، وفريقكم يخمّن';
    else if (q.t === 'seq') { let p; do p = shuffle([0, 1, 2, 3]); while (p.every((v, k) => v === k)); q.p = p; q.it = x.o; q.a = x.o.join('، ثم '); }
    else if (q.t !== 'let') { q.o = shuffle(x.o); q.k = q.o.indexOf(x.o[0]); }
    return q;
  }

  // ---------- الصوت ----------
  let au = null, ctx = null, node = null, tok = 0; const raw = {};
  const on = () => !!(window.AtharSound && window.AtharSound.on);
  const file = (q) => `${BASE}media/${q.t === 'qari' ? 'qari' : 'snd'}/${q.m}.mp3`;
  function stop() { tok++; if (au) { au.onended = au.onerror = null; au.pause(); au = null; } if (node) { try { node.onended = null; node.stop(); } catch { /* انتهى */ } node = null; } document.querySelectorAll('.q-play.on').forEach((b) => b.classList.remove('on')); }
  function play(q, done, fwd) {
    stop(); const my = tok; const end = (err) => { if (my !== tok) return; stop(); done(err); };
    if (q.t === 'rev' && !fwd) {
      try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch { end(true); return; }
      raw[q.m] = raw[q.m] || fetch(file(q)).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).then((b) => { const z = ctx.createBuffer(b.numberOfChannels, b.length, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), d = z.getChannelData(c); for (let i = 0, n = s.length; i < n; i++) d[i] = s[n - 1 - i]; } return z; });
      raw[q.m].then((b) => { if (my !== tok) return; if (!on()) { end(); return; } node = ctx.createBufferSource(); node.buffer = b; node.playbackRate.value = 0.94; node.connect(ctx.destination); node.onended = () => end(); node.start(); }).catch(() => { delete raw[q.m]; end(true); });
      return;
    }
    au = new Audio(file(q)); au.onended = () => end(); au.onerror = () => end(true); au.play().catch(() => end(true));
  }

  // ---------- رسم ما فوق السؤال ----------
  const IMG = (src, c = '', alt = '') => `<img class="${c}" src="${src}" alt="${alt}" decoding="async">`;
  const wavy = Array.from({ length: 17 }, (_, i) => `<i style="--k:${i}"></i>`).join('');
  const playBtn = (a, t) => `<button type="button" class="q-play" data-a="${a}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L20 12 7 20Z"/></svg><b>${t}</b><span class="wv" aria-hidden="true">${wavy}</span></button>`;
  const grid = (s, big) => `<div class="scn ${big ? '' : 'mini'}" style="--c:${s.cols}">${s.it.map((x, i) => `<span class="${!big && s.hi.includes(i) ? 'hit' : ''}">${IMG(`../assets/art/${x}.webp`, '', big ? '' : ART[x])}</span>`).join('')}</div>`;
  const qr = (w) => { try { const z = window.qrcode(0, 'M'); z.addData(`${BASE}word.html#${code(w)}`); z.make(); return z.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: 'رمز يفتح الكلمة على جوال الممثّل' }); } catch { return ''; } };
  const code = (w) => btoa(String.fromCharCode(...new TextEncoder().encode([...w].reverse().join('')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function media(q, C, open) {
    if (q.y) return `<p class="aya">﴿${esc(q.y).replace('⟦', '<mark>').replace('⟧', '</mark>')}﴾</p>`;   // الكلمة المسؤول عنها مميّزة
    if (q.t === 'logo') return `<figure class="q-media logo">${IMG(`media/${open && q.r ? q.r : q.m}.webp`)}</figure>`;
    if (q.t === 'img') return `<figure class="q-media">${IMG(`media/${open && q.r ? q.r : q.m}.webp`)}</figure>`;
    if (q.t === 'zoom') return `<figure class="q-media ${open ? '' : 'zm'}">${IMG(`media/zoom/${q.m}${open ? '' : '-z'}.webp`)}</figure>`;
    if (q.t === 'rebus') return `<div class="q-rebus">${q.m.split('+').map((x) => `<span>${IMG(`../assets/art/${x}.webp`)}</span>`).join('<b aria-hidden="true">+</b>')}</div>`;
    if (q.t === 'mix') {   // تحدي الصور: صور وحروف بينها «+»، وعند الجواب يظهر نطق كل قطعة
      const w = q.a.split(' ').length, n = w > 1 ? (w === 2 ? 'كلمتين' : w > 10 ? `${ar(w)} كلمة` : `${ar(w)} كلمات`) : `${ar(q.a.length)} حروف`;
      const K = q.m.map((z) => z[3] || {}), rule = [[K.some((k) => k.r), '⟲ المقلوبة تُقرأ بالعكس'], [K.some((k) => k.x), '✕ الحرف المشطوب يُحذف'], [K.some((k) => k.e), 'EN اسمها بالإنجليزي']].filter((r) => r[0]);
      const tell = (z, k) => {   // نطق القطعة بعد الجواب: المحذوف مشطوب، والمقلوب بعد السهم
        const t = z[0] ? z[1] : z[2] || '', w = !k.x ? esc(t) : `${esc(t.slice(0, k.s))}<s>${esc(k.x)}</s>${esc(t.slice(k.s + 1))}`;
        return `${k.e ? `<i dir="ltr">${k.e}</i> ` : ''}${w}${k.r ? ` ← ${esc(k.v)}` : ''}`;
      };
      const pic = (z, k) => `<span class="pc ${k.r ? 'fl' : ''}">${z[0] ? IMG(`${z[0]}.webp`) : `<b>${esc(z[1])}</b>`}${k.r ? '<em class="bd">⟲</em>' : ''}${k.e ? '<em class="bd en">EN</em>' : ''}${k.x ? `<em class="cx">${esc(k.x === 'ه' ? 'هـ' : k.x)}</em>` : ''}</span>`;
      return `<div class="q-mix n${q.m.length}">${q.m.map((z, i) => `${i && !q.ph ? '<b class="pl" aria-hidden="true">+</b>' : ''}<span class="${z[0] ? 'im' : 'lt'}${q.ph && !z[0] && z[1].length < 2 ? ' sg' : ''}" style="--i:${i};--n:${Math.max(1, z[1].replace('ـ', '').length)}">${pic(z, K[i])}${open ? `<small>${tell(z, K[i])}</small>` : ''}</span>`).join('')}</div>${open ? '' : `<p class="mix-h">${q.h ? `<span>${esc(q.h)}</span>` : ''}<span>${n}</span>${rule.map((r) => `<span class="ru">${r[1]}</span>`).join('')}</p>`}`;
    }
    if (q.t === 'let') return `<div class="q-let">${esc(q.l === 'ه' ? 'هـ' : q.l === 'ا' ? 'أ' : q.l)}</div>`;
    if (['snd', 'rev', 'qari'].includes(q.t)) return `<div class="q-aud">${playBtn('play', on() ? (C.heard ? 'اسمعوها مرة ثانية' : 'شغّل الصوت') : 'الصوت مكتوم… شغّله واسمعوا')}${open && q.t === 'rev' ? playBtn('fwd', 'اسمعوها صح') : ''}</div>`;
    if (q.t === 'scene') {
      if (open) return grid(q.s, false);
      if (C.prep === 'scene') return C.look ? `${grid(q.s, true)}<div class="scn-t"><i style="animation-duration:${q.s.sec}s"></i></div>` : '<button type="button" class="btn btn-big btn-primary q-go" data-a="look">ورّونا المشهد</button>';
      return '<div class="scn-gone"><img src="img/cats/rakkez.webp" alt=""><span>اختفى المشهد!</span></div>';
    }
    if (q.t === 'act') {
      if (open) return '';
      if (C.prep !== 'act') return '<div class="act-now"><img src="img/cats/word.webp" alt=""><span>ولا كلمة… التمثيل بدأ!</span></div>';
      return `<div class="act"><div class="act-qr">${qr(q.a)}</div><div class="act-tx"><p><b>١</b> واحد منكم يمسح الرمز بجواله ويشوف الكلمة لحاله</p><p><b>٢</b> ما معه جوال؟ غمّضوا كلكم، ويضغط هنا مطوّلًا</p><button type="button" class="btn act-peek" data-peek><span>اضغط مطوّلًا وشوفها</span><em>${esc(q.a)}</em></button><button type="button" class="btn btn-primary" data-a="go">جاهز! شغّلوا الوقت</button></div></div>`;
    }
    if (q.t === 'seq') {
      if (open) return `<ol class="seq ans">${q.it.map((x, i) => `<li style="--i:${i}"><b>${ar(i + 1)}</b><span>${esc(x)}</span></li>`).join('')}</ol>`;
      const o = C.ord || [];
      return `<div class="seq">${q.p.map((p) => { const n = o.indexOf(p); return `<button type="button" class="${n >= 0 ? 'on' : ''}" data-s="${p}"><b>${n >= 0 ? ar(n + 1) : ''}</b><span>${esc(q.it[p])}</span></button>`; }).join('')}</div>${o.length === 4 ? '<button type="button" class="btn btn-primary q-go" data-a="ord">هذا ترتيبنا</button>' : '<p class="seq-tip">اضغطوها بالترتيب، من الأول إلى الأخير</p>'}`;
    }
    return '';
  }
  return { playing: () => !!(au || node), NAMES, info, count, need, ready, loaded, draw, media, play, stop, on, scene };
})();
