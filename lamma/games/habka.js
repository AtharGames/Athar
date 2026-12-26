/* =========================================================
   حَبْكَة | مشغل حياكة بالليل: كل إجابة بكرة لابسة بشت، والذهبية وحدها هي الصحيحة
   يختار صاحب الدور الفئة ← كلٌّ يحبك جوابًا يخدع ← تختلط بالصحيحة ويصوّتون ← تنفتح البشوت
   النقاط: نقطتان لمن صاد الصحيحة، ونقطة عن كل من خدعته (تتغير من الإعدادات)
   السرية (انظر lamma/tools/make-rules.js): الإجابات في خانات عشوائية بلا أسماء، ولا يعرف أحد من كتب ماذا حتى يُغلق التصويت.
   بنك الأسئلة لا يُحمَّل إلا على جهاز من يسحب السؤال (المشرف)
   الحركة المميزة: البشت ينقفل على الإجابة ثم ينفتح عن صاحبها
   ========================================================= */
(() => {
  'use strict';
  const U = window.LUI, { $, $$, ar, esc, plus, pick, sleep, snd, av, M, K, C, ls } = U;
  const INK = '#150A28', VOTE = 20000, LETTERS = 'abcdefghijkmnpqrstuvwxyz23456789';

  // ---------- البطل: ثلاث بكرات بالبشوت (بلا ملامح) ----------
  const spool = (c, d, k, cls) => `<g class="sp ${cls}"><ellipse cy="2" rx="92" ry="11" fill="#000" opacity=".3"/><g class="bd"><rect x="-46" y="-150" width="92" height="142" fill="${c}" stroke="${INK}" stroke-width="7"/><path d="M-46-140q46 9 92 0M-46-126q46 9 92 0M-46-112q46 9 92 0M-46-98q46 9 92 0M-46-84q46 9 92 0M-46-70q46 9 92 0M-46-56q46 9 92 0M-46-42q46 9 92 0M-46-28q46 9 92 0" stroke="${d}" stroke-width="5" fill="none"/>
    <path d="M-62-186h124q8 0 6 9l-7 27H-61l-7-27q-2-9 6-9z" fill="#E0A76C" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><ellipse cy="-184" rx="52" ry="11" fill="#F3CC9A" stroke="${INK}" stroke-width="5"/><ellipse cy="-184" rx="13" ry="4.5" fill="${INK}"/>
    <g class="fl l"><path d="M-52-122Q-84-104-92 0H-1V-108Z" fill="${k}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M-52-120L-7-107V-6" fill="none" stroke="#F5B83D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g><g class="fl r"><path d="M52-122Q84-104 92 0H1V-108Z" fill="${k}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M52-120L7-107V-6" fill="none" stroke="#F5B83D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>`;
  const SPOOLS = (cls = '') => `<svg class="spools ${cls}" viewBox="0 0 460 262" aria-hidden="true"><g transform="translate(92 234) scale(.88)">${spool('#EF5A5F', '#C2343A', '#5B4636', 'a')}</g><g transform="translate(368 234) scale(.88)">${spool('#8E63E8', '#6A3FC4', '#5B4636', 'b')}</g><g transform="translate(230 248) scale(1.18)">${spool('#F5B83D', '#C98A14', '#2E3E5C', 'g')}</g></svg>`;
  const NEEDLE = `<svg class="ndl" viewBox="0 0 120 26" aria-hidden="true"><path d="M4 13L98 5q18 0 18 8t-18 8z" fill="#E9EDF5" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M92 13h14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg>`;
  const hero = () => `<div class="loom"><div class="patch"><h1>حَبْكَة</h1><svg class="runs" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M298 10Q230 1 150 10T2 10" pathLength="100"/></svg>${NEEDLE}</div>${SPOOLS('live')}</div>`;

  // =========================================================
  // الأسئلة: «غرائب حَبْكَة» + موضوعات عامة من بنك أثر
  // حَبْكَة تطلب تأليف إجابات غير صحيحة، فاستُبعدت موضوعات القرآن والحديث والعقيدة والفقه والسيرة
  // وقصص الأنبياء والصحابة حتى ما يُؤلَّف فيها كلام غير صحيح ولو على سبيل اللعب
  // =========================================================
  const CATS = [['hbk', 'غرائب حَبْكَة'], ['a09', 'التاريخ الإسلامي'], ['a10', 'الأئمة والعلماء'], ['a11', 'اللغة العربية والأدب'], ['a12', 'من القائل؟'], ['a13', 'السعودية'], ['a14', 'الجغرافيا'], ['a15', 'التاريخ العام'], ['a16', 'العلوم والطبيعة'], ['a17', 'ثقافة عامة'], ['a18', 'ألغاز وذكاء']]; // نفس أسماء bank/meta.js (يتأكد منها core.test.js)
  const catName = (id) => (CATS.find((c) => c[0] === id) || CATS[0])[1], ids = (s) => { const l = String(s || '').split(',').filter((x) => CATS.some((c) => c[0] === x)); return l.length ? l : ['hbk']; };
  const FILES = ['../habka/weird.js', '../assets/account-config.js', '../assets/athar-account.js', '../bank/meta.js', '../assets/athar-banks.js', '../assets/athar-quiz.js'];
  let loading = null;
  const add = (src) => new Promise((r) => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = () => r(); document.head.append(s); });
  // تُحمَّل بالترتيب عند المشرف فقط. وإن تأخرت الموضوعات نبدأ بالغرائب
  function warm(cats) { loading = loading || FILES.reduce((p, f) => p.then(() => add(f)), Promise.resolve()); return loading.then(() => { if (window.ATHAR_BANKS && ATHAR_BANKS.need) ATHAR_BANKS.need(ids(cats).filter((x) => x !== 'hbk')); }); }

  // توحيد النص للمقارنة: بلا تشكيل ولا تطويل، وتوحيد الألف والياء والتاء المربوطة والأرقام
  const norm = (s) => String(s || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase().slice(0, 60);
  const BAD = /مما يلي|التالي|الآتي|أي من|أيّ من|ما سبق|جميع ما|كل ما ذكر|صح أم|صواب أم/;
  const HOLY = /رضي الله|عليهما? السلام|عليها السلام|ﷺ|صلى الله|النبي|نبي الله|الرسول|رسول الله|القرآن|سورة|الآية|الحديث الشريف|حديث نبوي|الصحاب|صحابي|أم المؤمنين|الخلفاء الراشد|الفقه|فريضة|المسجد الأقصى|المسجد الحرام|المسجد النبوي|الكعبة|الأنبياء|الإسراء|المعراج|الزكاة|الوضوء|صلاة|الحج(?![\u0621-\u064A])|رمضان/; // ولو جاء السؤال في موضوع عام
  const PICK = /هؤلاء|(أي|من|بين|ما) (من )?(بين )?هذه|أي (هاتين|هذين)/; // «أيّ هؤلاء…» يحتاج خيارات، ولا خيارات وقت الكتابة
  const bare = (s) => String(s).replace(/[\u064B-\u065F\u0670]/g, ''); // بلا تشكيل حتى لا يفلت سؤال بسببه
  const OKQ = (x) => !BAD.test(bare(x[3])) && !PICK.test(bare(x[3])) && !HOLY.test(bare(x[3] + ' ' + x[4].join(' '))) && String(x[3]).length <= 280 && x[4].every((o) => String(o).length <= 30 && norm(o)) && !BAD.test(x[4].join(' '));
  function weird(seen) {
    const W = window.HABKA_WEIRD || []; if (!W.length) return null; let used = ls.get('habka-weird-used', []) || [], left = W.map((_, i) => i).filter((i) => !used.includes(i) && !seen.includes(W[i].q));
    if (!left.length) { used = []; left = W.map((_, i) => i).filter((i) => !seen.includes(W[i].q)); if (!left.length) left = W.map((_, i) => i); }
    const i = left[K.rnd(left.length)]; ls.set('habka-weird-used', used.concat(i)); return { q: W[i].q, answer: W[i].a[0], wrong: W[i].a.slice(1) };
  }
  async function draw(cat, lv, seen) {
    await Promise.race([warm(cat), sleep(5000)]); const Q = window.AtharQuiz; let q = null;
    if (cat !== 'hbk' && Q) for (let t = 0; t < 6 && (!q || seen.includes(q.q)); t++) q = Q.next({ cats: [cat], levels: String(lv).split('').map(Number) }, { filter: OKQ }) || Q.next({ cats: [cat], levels: [0, 1, 2] }, { filter: OKQ });
    if (q) return { q: q.q, answer: q.answer, wrong: q.opts.filter((_, i) => i !== q.correct), cat };
    q = weird(seen); return q && Object.assign(q, { cat: 'hbk' });
  }
  const code5 = (not) => { let s; do { s = Array.from({ length: 5 }, () => LETTERS[K.rnd(LETTERS.length)]).join(''); } while (not.includes(s)); return s; };

  // =========================================================
  // المشرف: ينظّم المراحل. يكتب الصحيحة في خانة عشوائية، وبعدها لا فرق بينها وبين غيرها
  // =========================================================
  const demoQ = {}; // للآليين في وضع التجربة فقط
  async function deal(X, { r, k, l }) {
    // الترتيب بالدخول حتى يدور اختيار الفئة على الجميع
    l = [...l].sort((a, b) => a.j - b.j || (a.id < b.id ? -1 : 1)); const u = {}, i = {}; l.forEach((p, n) => { u[p.id] = n; i[n] = p.id; });
    const cats = ids(X.set.hc), rd = { n: l.length, g: 'habka', cat: 'hbk', pool: '-', u, i }; warm(X.set.hc).catch(() => {});
    if (cats.length === 1) return ask(X, cats[0], { r, k, rd });
    const three = (cats.includes('hbk') ? ['hbk'] : []).concat(K.shuffle(cats.filter((x) => x !== 'hbk'))).slice(0, 3);
    await X.net.update(X.code + '/pub', { [`rd/${r}`]: rd, [`hc/${r}`]: { l: three.join(','), i: (k - 1) % l.length }, st: { ph: 'hc', r, k, ends: X.now() + 12000 } });
  }
  async function ask(X, cat, { r, k, rd } = {}) {
    r = r || X.r; k = k || X.st.k; const seen = K.vals(X.all('hq')).map((q) => q.q), q = await draw(cat, X.set.hl, seen); if (!q) throw Object.assign(new Error('bank'), { msg: 'ما وصلت الأسئلة، شيّك على النت وأعد' });
    if (!rd && (X.r !== r || X.st.ph !== 'hc')) return; // تغيّر شيء ونحن نحمّل
    const nA = norm(q.answer), wrong = K.shuffle(q.wrong).filter((w, i, a) => norm(w) !== nA && a.findIndex((y) => norm(y) === norm(w)) === i).slice(0, 3), used = [], s = () => { const x = code5(used); used.push(x); return x; }, t = s(), z = {}; wrong.forEach((w, i) => { z[i] = { s: s(), t: String(w).slice(0, 60), n: norm(w) }; });
    const dbl = X.set.hd && k >= X.rounds ? 2 : 1, up = { [`sec/${r}/h/${t}`]: { t: String(q.answer).slice(0, 60), n: nA }, [`sec/${r}/ht`]: t, [`sec/${r}/hz`]: z, [`pub/hq/${r}`]: { q: q.q, c: catName(q.cat), w: Math.min(20, String(q.answer).trim().split(/\s+/).length), x: dbl }, 'pub/st': { ph: 'hw', r, k, ends: X.now() + X.set.hk * 1000 + 600 } };
    if (rd) up[`pub/rd/${r}`] = rd; if (X.demo) demoQ[X.code + r] = { t, wrong: wrong.concat(K.shuffle(pool(cat)).filter((w) => norm(w) !== nA && !wrong.includes(w)).slice(0, 4)) };
    await X.net.update(X.code, up);
  }
  // إجابات أسئلة أخرى من نفس الفئة: تمويهات احتياطية للآليين
  const pool = (cat) => { if (cat === 'hbk' || !window.AtharQuiz) return (window.HABKA_WEIRD || []).slice(0, 40).map((w) => w.a[0]); const c = AtharQuiz.cats.find((y) => y.id === cat); return c ? c.q.filter(OKQ).slice(0, 40).map((x) => x[4][x[5]]) : []; };

  async function step(X, { late, away, setSt }) {
    const ph = X.st.ph, r = X.r, all = [...Array(X.n).keys()], N = X.net, base = `${X.code}/sec/${r}/`;
    if (ph === 'hc') { const c = X.node('hc') || { l: 'hbk', i: 0 }, p = X.node('hp'); if (p == null && !late && !away(c.i)) return; const l = c.l.split(','); return ask(X, l[p == null ? K.rnd(l.length) : p] || l[0]); }
    if (ph === 'hw') { if (late || all.every((i) => X.flag('hd', i) || away(i))) await setSt('hm', 6000); return; }
    if (ph === 'hm') { // تمويهات اللعبة تكمّل الخيارات إلى أربعة على الأقل
      const [h, z] = await Promise.all([N.get(base + 'h'), N.get(base + 'hz')]), n = new Set(K.vals(h).map((x) => x.n)), up = {}; for (const d of K.vals(z)) { if (n.size >= 4) break; if (n.has(d.n)) continue; n.add(d.n); up[`sec/${r}/h/${d.s}`] = { t: d.t, n: d.n }; }
      up['pub/st'] = { ph: 'hv', r, k: X.st.k, ends: X.now() + VOTE + 700 }; await sleep(M.reduced() ? 100 : 700); return N.update(X.code, up);
    }
    if (ph === 'hv') { if (!late && !all.every((i) => X.flag('vd', i))) return; if (!(X.node('op') || {}).h) await N.set(`${X.code}/pub/op/${r}/h`, true); const o = await open(X); return setSt('hr', 2600 + o.hit.length * 1900 + 2600); }
    if (ph === 'hr' && late) { const o = await open(X); if (!X.res) await N.set(`${X.code}/pub/res/${r}`, { g: 'habka', cat: 'hbk', w: 0, t: o.truth.t, x: 'hb', d: score(o, X) }); return setSt('end'); }
  }

  // ---------- قراءة الخيارات والكشف ----------
  const mem = {};
  const once = (k, f) => { if (!mem[k]) mem[k] = f().catch((e) => { delete mem[k]; throw e; }); return mem[k]; };
  // المتطابقة تُجمع في خيار واحد، والترتيب بالخانات العشوائية فيتطابق على كل الأجهزة
  const group = (h) => { const g = []; Object.keys(h || {}).sort().forEach((s) => { const x = h[s], f = g.find((y) => y.n === x.n); if (f) f.all.push(s); else g.push({ s, t: x.t, n: x.n, all: [s] }); }); return g; };
  const options = (X) => once('o' + X.code + X.r, () => X.net.get(`${X.code}/sec/${X.r}/h`).then((h) => { const g = group(h); if (g.length < 2) throw new Error('empty'); return g; }));
  const arr = (o) => { const a = {}; Object.keys(o || {}).forEach((k) => { if (o[k] != null) a[k] = o[k]; }); return a; };
  const open = (X) => once('r' + X.code + X.r, async () => {
    const b = `${X.code}/sec/${X.r}/`, [h, hs, ht, hv] = await Promise.all(['h', 'hs', 'ht', 'hv'].map((k) => X.net.get(b + k))), g = group(h), at = (s) => g.find((x) => x.all.includes(s)); g.forEach((x) => { x.own = []; x.by = []; });
    Object.entries(arr(hs)).forEach(([i, s]) => { const x = at(s); if (x) x.own.push(+i); }); Object.entries(arr(hv)).forEach(([i, s]) => { const x = at(s); if (x) x.by.push(+i); }); const truth = at(ht); if (!truth) throw new Error('truth');
    return { g, truth, votes: arr(hv), at, hit: g.filter((x) => x !== truth && x.by.length).sort((a, c) => a.by.length - c.by.length) };
  });
  const mul = (X) => (X.node('hq') || {}).x || 1;
  function score(o, X) { const d = {}, p = X.set.pts, m = mul(X), give = (i, n) => { const u = X.rd.i[i]; if (n) d[u] = (d[u] || 0) + n * m; }; o.truth.by.forEach((i) => give(i, p.s)); o.hit.forEach((g) => g.by.forEach((i) => g.own.forEach((w) => { if (w !== i) give(w, p.l); }))); return d; }

  // =========================================================
  // المشاهد
  // =========================================================
  const qCard = (X, big) => { const q = X.node('hq') || { q: '…', c: '' }; return `<div class="card hq${big ? ' big' : ''}"><small>${esc(q.c)}${q.x === 2 ? ' · نقاط هالجولة مضاعفة' : ''}</small><p>${esc(q.q)}</p>${big && q.w ? `<i>الجواب ${q.w === 1 ? 'كلمة وحدة' : q.w === 2 ? 'كلمتين' : ar(q.w) + (q.w < 11 ? ' كلمات' : ' كلمة')}</i>` : ''}</div>`; };
  const waitBox = (t, s) => `<div class="hwait"><div class="spin">${SPOOLS('live')}</div><p class="big">${t}</p>${s ? `<p class="muted">${s}</p>` : ''}</div>`;
  const sent = (X) => X.me != null && X.flag('hd', X.me);

  const scenes = {
    hc: (X) => {
      const c = X.node('hc') || { l: 'hbk', i: 0 }, mine = X.me === c.i, l = c.l.split(',');
      return {
        html: `<section class="scene center"><div style="width:5.5rem">${av(X.P(c.i), 1)}</div><h2 class="big">${mine ? 'الدور عليك، اختر الفئة' : `${esc(X.P(c.i).n)} يختار الفئة…`}</h2>${U.bar()}<div class="hcats" style="width:100%">${l.map((x, i) => `<button type="button" class="opt" data-i="${i}" ${mine ? '' : 'disabled'} aria-pressed="false"><span>${esc(catName(x))}</span></button>`).join('')}</div></section>`,
        on(sc) { M.word($('h2', sc)); M.stagger($$('.opt', sc), M.land, { y: 46, scale: 0.72 }); snd('deal', { vol: 0.6 }); if (!mine) return; $('.hcats', sc).onclick = (e) => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; $$('.opt', sc).forEach((x) => { x.disabled = true; }); b.setAttribute('aria-pressed', 'true'); M.pop(b, 1.05); snd('stamp', { vol: 0.6 }); X.net.set(`${X.code}/pub/hp/${X.r}`, +b.dataset.i).catch(() => { $$('.opt', sc).forEach((x) => { x.disabled = false; }); }); }; },
        patch(sc) { const p = X.node('hp'); if (p != null) $$('.opt', sc).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === p))); }, tick(sc) { U.setBar($('#bar', sc), X.left(), 12000); }
      };
    },
    hw: (X) => {
      const total = () => X.set.hk * 1000, cnt = (sc) => { $('#cnt', sc).textContent = `حبكوا ${ar(X.count('hd'))} من ${ar(X.n)}`; }, tick = (sc) => U.setBar($('#bar', sc), X.left() - 600, total());
      if (X.me == null || sent(X)) return { html: `<section class="scene center">${qCard(X, true)}${U.bar()}${waitBox(X.me == null ? 'الكل يحبك جوابه…' : 'انحبكت! ننتظر الباقين')}<p class="muted" id="cnt"></p>${X.me == null ? '' : U.rxBar(X)}</section>`, on(sc) { M.land($('.hwait', sc)); U.bindRx(sc, X); }, patch: cnt, tick };
      return {
        html: `<section class="scene center">${qCard(X, true)}${U.bar()}<form id="hf" autocomplete="off" novalidate style="width:100%;display:grid;gap:.75rem"><input class="field" id="hi" maxlength="40" placeholder="اكتب جواب يبان صحيح" enterkeyhint="send" aria-label="جوابك المموّه"><p class="err" id="er" role="alert"></p><button class="btn main wide" id="hb">احبكها</button></form><p class="muted" id="cnt"></p></section>`,
        on(sc) {
          M.land($('.hq', sc)); M.words($('.hq p', sc)); const t = $('#hi', sc), er = $('#er', sc), b = $('#hb', sc), no = (x) => { er.textContent = x; M.shake(t); snd('tap2', { rate: 0.7 }); };
          if (matchMedia('(min-width:700px)').matches) setTimeout(() => { if (t.isConnected) t.focus({ preventScroll: true }); }, 350);
          $('#hf', sc).onsubmit = async (e) => {
            e.preventDefault(); if (b.disabled) return; const v = t.value.trim().replace(/\s+/g, ' ').slice(0, 40), n = norm(v); if (!v) return no('اكتب جوابك أول'); if (!n) return no('اكتب كلمة نقدر نقراها'); if (U.rude(v)) return no('خلّها مؤدبة، غيّر الكلمة');
            b.disabled = true; er.textContent = ''; const s = code5([]), r = X.r;
            try { if (X.net.local && X.net.isTruth(X.code, r, n)) throw new Error('same'); await X.net.update(X.code, { [`sec/${r}/h/${s}`]: { t: v, n }, [`sec/${r}/hs/${X.me}`]: s, [`pub/hd/${r}/${X.me}`]: true }); ls.set('habka-mine', { [X.code + r]: n }); snd('pencil', { vol: 0.8 }); }
            catch { if (!t.isConnected) return; b.disabled = false; if (X.st.ph === 'hw' && X.r === r) no(X.net.local || navigator.onLine !== false ? 'هذي الصحيحة نفسها! احبك غيرها' : 'النت مقطوع، أعد المحاولة'); }
          };
        }, patch: cnt, tick
      };
    },
    hm: () => ({ html: `<section class="scene center">${waitBox('نلبّسها البشوت ونخلطها…')}</section>`, on(sc) { M.word($('.big', sc)); snd('cloth'); }, patch() {} }),
    hv: (X) => {
      let my = null;
      return {
        html: `<section class="scene center">${qCard(X)}<h2 class="big">وين الصحيحة؟</h2>${U.bar()}<div class="hopts" id="ho"></div><p class="muted" id="cnt"></p><div id="rxw" style="width:100%"></div></section>`,
        on(sc) {
          M.word($('h2', sc)); const box = $('#ho', sc), can = X.me != null, lock = (s) => { my = s; $$('.hop', box).forEach((b) => { b.disabled = true; b.setAttribute('aria-pressed', String(b.dataset.s === s)); }); if (can) { $('#rxw', sc).innerHTML = U.rxBar(X); U.bindRx(sc, X); } };
          const own = (ls.get('habka-mine', {}) || {})[X.code + X.r]; // جهاز اللاعب يتذكر حبكته ليعطّل زرها، والقاعدة ترفض التصويت لها في كل الأحوال
          const load = () => options(X).then((g) => {
            if (!sc.isConnected) return; box.className = 'hopts' + fit(g); box.innerHTML = g.map((o) => { const me = own && o.n === own; return `<button type="button" class="hop" data-s="${o.s}" ${can && !me ? '' : 'disabled'} aria-pressed="false">${FLAPS}<b>${esc(o.t)}</b>${me ? '<small>حبكتك</small>' : ''}</button>`; }).join('');
            M.stagger($$('.hop', box), M.land, { y: 46, scale: 0.74, dur: 540 }); snd('cloth', { vol: 0.8 }); if (can && X.flag('vd', X.me)) lock((ls.get('habka-vote', {}) || {})[X.code + X.r] || null);
          }).catch(() => { if (sc.isConnected && X.st.ph === 'hv') setTimeout(load, 500); }); load();
          box.onclick = (e) => {
            const b = e.target.closest('.hop'); if (!b || b.disabled || my) return; const s = b.dataset.s, r = X.r; lock(s); M.pop(b, 1.05); snd('stamp', { vol: 0.7 }); ls.set('habka-vote', { [X.code + r]: s });
            X.net.update(X.code, { [`sec/${r}/hv/${X.me}`]: s, [`pub/vd/${r}/${X.me}`]: true }).catch(() => { if (!sc.isConnected || X.st.ph !== 'hv') return; my = null; $('#rxw', sc).innerHTML = ''; $$('.hop', box).forEach((x) => { x.disabled = !!$('small', x); x.setAttribute('aria-pressed', 'false'); }); U.toast('ما وصل صوتك، أعد'); });
          };
        },
        patch(sc) { $('#cnt', sc).textContent = `صوّتوا ${ar(X.count('vd'))} من ${ar(X.n)}`; }, tick(sc) { U.setBar($('#bar', sc), X.left() - 700, VOTE); }
      };
    },
    hr: (X) => ({
      html: `<section class="scene center">${qCard(X)}<div class="hopts rv" id="ho"></div>${X.host ? '<button class="btn link" id="sk">تخطّي</button>' : ''}${X.me == null ? '' : U.rxBar(X)}</section>`,
      on(sc) { if (X.host) $('#sk', sc).onclick = (e) => { e.currentTarget.disabled = true; X.act.hurry(); }; U.bindRx(sc, X); const go = () => open(X).then((o) => { if (sc.isConnected) reveal(sc, X, o); }).catch(() => { if (sc.isConnected && X.st.ph === 'hr') setTimeout(go, 500); }); go(); }, patch() {}
    }),
    end: (X) => {
      const R = X.res, last = X.st.k >= X.rounds, q = X.node('hq');
      return {
        html: `<section class="scene center">${q ? `<p class="muted">${esc(q.q)}</p>` : ''}<p class="word">${esc(R ? R.t : '')}</p><div class="hver" id="hv"></div><div id="rk" style="width:100%"></div>${U.endDock(X, last)}</section>`,
        on(sc) {
          M.word($('.word', sc)); snd('flare', { vol: 0.7 }); if (R && R.d && R.d[X.meId]) M.confetti($('#confetti'), { count: 60, dur: 1800 });
          open(X).then((o) => { const b = $('#hv', sc); if (!b) return; b.innerHTML = verdict(X, o).map((t) => `<p>${t}</p>`).join(''); M.stagger([...b.children], M.land, { y: 24, scale: 0.9 }); }).catch(() => {});
          U.rankShow($('#rk', sc), X.ranking(true), X.ranking(), X.meId); U.bindEnd(sc, X, last);
        }, patch() {}
      };
    }
  };
  // حصيلتي في الجولة، أو ملخصها لشاشة العرض
  const names = (X, l) => l.map((i) => esc(X.P(i).n)).join(' و');
  function verdict(X, o) {
    const p = X.set.pts, m = mul(X), me = X.me; if (me == null) return [o.truth.by.length ? `صادها ${names(X, o.truth.by)}` : 'ما صادها أحد!'];
    const g = o.at(o.votes[me]), t = [], fooled = o.hit.filter((x) => x.own.includes(me)).reduce((n, x) => n + x.by.filter((i) => i !== me).length, 0);
    t.push(!g ? 'ما صوّتت هالجولة' : g === o.truth ? `صدتها! ${plus(p.s * m)}` : g.own.length ? `انخدعت بحبكة ${names(X, g.own)}` : 'انخدعت بتمويه اللعبة'); if (fooled) t.push(`وخدعت ${ar(fooled)}! ${plus(fooled * p.l * m)}`); return t;
  }

  // ---------- الكشف: البشت ينقفل ثم ينفتح عن صاحب الإجابة ----------
  const fit = (g) => (g.length > 6 ? ' many' : g.length > 4 ? ' mid' : g.length === 4 ? ' quad' : '');
  const FLAPS = '<i class="bf l"></i><i class="bf r"></i>';
  async function reveal(sc, X, o) {
    const rd = M.reduced(), box = $('#ho', sc), p = X.set.pts, m = mul(X), on = () => sc.isConnected, mine = X.me != null ? o.at(o.votes[X.me]) : null, who = (i, mood) => `<span class="hw">${av(X.P(i), mood)}<em>${esc(X.P(i).n)}</em></span>`;
    box.className = 'hopts rv' + fit(o.g); box.innerHTML = o.g.map((g, k) => `<div class="hop${g === mine ? ' sel' : ''}" data-k="${k}">${FLAPS}<b>${esc(g.t)}</b><div class="mt"></div></div>`).join(''); const card = (g) => $(`[data-k="${o.g.indexOf(g)}"]`, box);
    M.stagger($$('.hop', box), M.land, { y: 30, scale: 0.86 }); await sleep(rd ? 500 : 1000); if (!on()) return;
    const meta = (g, c) => { const t = g === o.truth; $('.mt', c).innerHTML = (t ? (g.by.length ? 'صادها ' : 'ما صادها أحد!') : (g.own.length ? 'حبكها ' + g.own.map((i) => who(i, g.by.length ? 2 : 5)).join('') : 'تمويه من اللعبة') + (g.by.length ? ' وانخدع ' : '')) + g.by.map((i) => who(i, t ? 6 : 4)).join(''); };
    const close = async (c, ms) => { c.classList.add('shut'); snd('cloth', { vol: 0.7, rate: 1.1 }); if (c.scrollIntoView) { const q = c.getBoundingClientRect(); if (q.bottom > innerHeight - 90 || q.top < 60) c.scrollIntoView({ block: 'center', behavior: rd ? 'auto' : 'smooth' }); } await sleep(rd ? 60 : ms); };
    for (const g of o.hit) {
      const c = card(g); await close(c, 520); if (!on()) return; c.classList.add('fake'); meta(g, c); stamp(c, 'تمويه'); c.classList.remove('shut'); snd('thud', { vol: 0.6 }); M.shake(c); const q = c.getBoundingClientRect(), n = g.by.filter((i) => !g.own.includes(i)).length; if (g.own.length && n) M.float(q.left + q.width / 2, q.top + 6, '+' + ar(n * p.l * m), 'var(--bad)'); await sleep(rd ? 500 : 1350); if (!on()) return;
    }
    o.g.forEach((g) => { if (g !== o.truth && !g.by.length) { const c = card(g); c.classList.add('dim'); meta(g, c); } }); await sleep(rd ? 200 : 500); if (!on()) return;
    const c = card(o.truth); await close(c, 900); if (!on()) return; c.classList.add('true'); meta(o.truth, c); stamp(c, 'الصحيحة'); c.classList.remove('shut'); const q = c.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; M.pop(c, 1.06); M.ring(x, y, 'var(--in)', 220); M.sparks(x, y, ['#F5B83D', '#fff', '#FFD27A'], 18, 120); if (o.truth.by.length) M.float(x, q.top + 6, '+' + ar(p.s * m)); snd('flare', { vol: 0.9 });
  }
  const stamp = (c, t) => { const s = document.createElement('strong'); s.className = 'hst'; s.textContent = t; c.append(s); M.stamp(s); };

  LammaGames.habka = {
    id: 'habka', n: 'حَبْكَة', s: 'جوابك المموّه يخدعهم', min: 2, max: 12, own: true, away: true, CATS, OKQ, tag: 'سؤال غريب، وكل واحد يحبك له جواب مقنع. تختلط بالصحيح… وصوّتوا وين الحقيقة.', hero, pic: () => SPOOLS('live'), wait: () => SPOOLS('live'), SPOOLS, FLAPS, deal, step, warm, norm, group, score,
    pts: [['s', 'صاد الصحيحة'], ['l', 'عن كل واحد خدعته']],
    key: (X) => (X.st.ph === 'hw' ? ':' + sent(X) : ''), noStrip: (X) => X.st.ph === 'hm', done: (X, i) => (X.st.ph === 'hw' ? X.flag('hd', i) : X.st.ph === 'hv' && X.flag('vd', i)), turn: (X) => (X.st.ph === 'hc' ? (X.node('hc') || {}).i : null),
    scenes,
    bot(X, { i, id, B, h, after, r }) {
      const ph = X.st.ph, Q = demoQ[X.code + r];
      if (ph === 'hc' && (X.node('hc') || {}).i === i && X.node('hp') == null) after('c', 1800, () => B.set(`${X.code}/pub/hp/${r}`, h % X.node('hc').l.split(',').length));
      if (ph === 'hw' && !X.flag('hd', i)) after('w' + i, 2500 + h % 5000, () => { const l = Q && Q.wrong.length ? Q.wrong : ['ما أدري', 'سبعة', 'الصحراء', 'في القمر'], t = String(l[(i + X.n - 1) % l.length]).slice(0, 40), s = code5([]); if (B.isTruth(X.code, r, norm(t))) return; B.update(X.code, { [`sec/${r}/h/${s}`]: { t, n: norm(t) }, [`sec/${r}/hs/${i}`]: s, [`pub/hd/${r}/${i}`]: true }); });
      // واحد من الآليين يطلع من الصفحة شوي في الجولة الثانية حتى تشوفون شكله
      if (ph === 'hw' && X.st.k === 2 && i === X.n - 1) { after('aw', 1500, () => B.update(`${X.code}/pub/p/${id}`, { aw: 1, awn: true })); after('ak', 6500, () => B.update(`${X.code}/pub/p/${id}`, { awn: false })); }
      if (ph === 'hv' && !X.flag('vd', i)) after('v' + i, 1800 + h % 4200, async () => { const S = await B.get(`${X.code}/sec/${r}/h`), g = group(S), my = await B.mine(X.code, r, i), ok = g.filter((o) => !o.all.includes(my)); const t = Q && ok.find((o) => o.all.includes(Q.t)); B.update(X.code, { [`sec/${r}/hv/${i}`]: (t && h % 100 < 42 ? t : pick(ok)).s, [`pub/vd/${r}/${i}`]: true }); });
    }
  };
})();
