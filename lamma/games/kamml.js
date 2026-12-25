/* =========================================================
   كمّلها | مطبعة قصص مصوّرة: عبارة ← رسمة ← تخمين ← رسمة…
   كل لاعب يبدأ عبارة، ثم تدور السلاسل كلها معًا. لا يعود أحد إلى سلسلة مرّ بها، والحد ٨ خطوات
   المحتوى في sec/<الجولة>/k/<السلسلة>/<الخطوة>: {y: t نص، d رسمة، x محذوفة، v, u} ولا يراه إلا صاحب الخطوة التالية حتى العرض
   الحركة المميزة: الصفحة تُقلب وتنكشف لوحة بعد لوحة
   ========================================================= */
(() => {
  'use strict';
  const U = window.LUI, D = window.LammaDraw, { $, $$, ar, esc, plus, pick, snd, av, M, K, ss } = U;
  const LIMIT = 48000, KW = 45;
  const PH = `قطة تسوق شاحنة في الصحراء|جمل يطلب قهوة من الشباك|جدة تلعب بلايستيشن وتفوز|ثلاجة هربت من المطبخ|دجاجة تعلّم الأسد السباحة|رجل إطفاء يطفي شمعة عيد|خروف متنكر بشماغ|أخطبوط يعزم ثمانية على كبسة|رائد فضاء ضيّع جزمته بالقمر|سمكة تركب مصعد|ضب يحضر زواج|مدرّس يشرح لصف كله قطط|شايب يتزلج على بطيخة|سلحفاة عليها مخالفة سرعة|موزة خايفة من القرد|دب نايم في سيارة أجرة|طيارة ورقية تصيد سمك|مكيف يحس بالبرد|بقرة تبيع لبن في السوق|نملة شايلة كنبة|حوت يستحم في كوب شاي|شرطي يوقف سحابة|فيل يتخبى ورا نخلة|بطريق يبيع مثلجات بالربع الخالي|تمساح عند طبيب الأسنان|جوال يهرب من صاحبه|زرافة تدور ملابس على مقاسها|ولد يطيّر جدّه بدل الطيارة|طباخ يطارد بصلة تبكي|أسد يكوي شعره قبل الدوام|نعامة تسابق دراجة توصيل|خيمة داخل خيمة داخل خيمة|حلاق يقص شعر الخروف|صقر يخاف من المرتفعات|بيضة تفقس بيتزا|جربوع يحفر نفق للمدرسة|دلة قهوة عندها زكام|عريس نسي وين الزواج|قنفذ يشتري بالونات|رجل ثلج يشوي بالبر|وحش تحت السرير يخاف من الولد|كلاب بحر تلعب كرة طائرة|مظلة تمطر من تحت|ساعة تركض لأنها متأخرة|بومة تشرب قهوة وما تنام|شنطة سفر تسافر لحالها|ديك يصحّي الشمس بالجوال|برتقالة تلبس نظارة شمسية|فريق كرة كله بطاريق|نخلة تمشي للبحر|ملعقة تتضارب مع شوكة|سائق باص ركّابه خرفان|عنكبوت يخيّط ثوب العيد|قرصان ضيّع خريطة بيته|ماعز فوق برج المملكة|بائع يبيع هواء معلّب|ضفدع يمتحن نهائي|أرنب يسحب ساحر من القبعة|كبسة طارت مع الهواء|مصوّر يصوّر جبل يبتسم|طفل يقود سفينة من ورق|نحلة تضيّع خليّتها|جمل ينفخ إطارات سيارة|رياضي يرفع ريشة ويتعب|سحابة نايمة على سطح بيت|ثعلب يشرح للدجاج الأمان|سوبرماركت كله تمر|كيكة تنفخ شموع الناس|حصان يركب خيّال|مكنسة تطير فوق الحارة|ذئب يعدّ خرفان عشان ينام|غواص لقى باب في قاع البحر`.split('|');
  const sug = (used = []) => { const l = PH.filter((x) => !used.includes(x)); return pick(l.length ? l : PH); };

  const PRESS = (cls = '') => `<svg class="press ${cls}" viewBox="0 0 300 250" aria-hidden="true"><defs><pattern id="ht" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2.3" fill="#18A7E0"/></pattern></defs>
    <g class="pg"><path d="M62 96h176v146H62z" fill="#fff" stroke="#16130F" stroke-width="5"/><path d="M74 108h72v58H74zM154 108h72v58h-72zM74 174h72v58H74z" fill="#FFD400" stroke="#16130F" stroke-width="4"/><path d="M154 108h72v58h-72z" fill="url(#ht)"/><path d="M74 174h72v58H74z" fill="#F4A3C8"/><path d="M154 174h72v58h-72z" fill="none" stroke="#16130F" stroke-width="4" stroke-dasharray="9 8"/>
      <circle cx="110" cy="132" r="13" fill="#fff" stroke="#16130F" stroke-width="4"/><path d="M104 134q6 7 12 0M98 158q12-14 24 0" stroke="#16130F" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M168 156l18-28 12 16 8-10 12 22z" fill="#fff" stroke="#16130F" stroke-width="4" stroke-linejoin="round"/><path d="M84 218q14-32 26-14t26-12" stroke="#16130F" stroke-width="5" fill="none" stroke-linecap="round"/><text x="190" y="216" font-size="38" font-weight="700" text-anchor="middle" fill="#D60B6B" font-family="inherit">؟</text></g>
    <path d="M24 30h252v66H24z" fill="#D60B6B" stroke="#16130F" stroke-width="6" stroke-linejoin="round"/><path d="M40 86h220v18H40z" fill="#16130F"/><g class="rl"><circle cx="66" cy="60" r="19" fill="#FFD400" stroke="#16130F" stroke-width="5"/><path d="M66 44v32M50 60h32" stroke="#16130F" stroke-width="4"/></g><g class="rl"><circle cx="234" cy="60" r="19" fill="#18A7E0" stroke="#16130F" stroke-width="5"/><path d="M234 44v32M218 60h32" stroke="#16130F" stroke-width="4"/></g><path d="M100 44h100M100 58h100M100 72h64" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M90 30V12h120v18" fill="#fff" stroke="#16130F" stroke-width="5"/></svg>`.replace(/(\d)\.(\d)00/g, '$1.$2');
  const hero = () => `<div class="mat"><h1>كمّلها</h1>${PRESS('run')}</div>`;

  // ---------- أدوات القراءة ----------
  const stp = (X) => +(X.st.i || 0), chainAt = (X, k, uid) => { const h = X.rd.h[k]; return h ? h[uid] : null; };
  const author = (X, c, k) => { const h = X.rd.h[k] || {}; return Object.keys(h).find((u) => h[u] === String(c)); };
  const flag = (X, k, i) => { const o = X.node('kf'); const a = o && o[k]; return !!(a && a[i]); };
  const bank = {}; // المحتوى المفتوح للعرض: مفتاحه الغرفة والجولة والسلسلة
  async function story(X, c, fresh) { const key = X.code + ':' + X.r + ':' + c; if (!bank[key] || fresh) bank[key] = X.net.get(`${X.code}/sec/${X.r}/k/${c}`).then((v) => [...Array(X.rd.L).keys()].map((k) => (v && v[k]) || { y: 'x' })).catch((e) => { delete bank[key]; throw e; }); const l = await bank[key], kx = X.node('kx') || {}; return l.map((s, k) => (kx[c + '_' + k] ? { y: 'x' } : s)); }
  const ops = (s) => D.dec(s.v);
  // محتوى لوحة: نص في فقاعة، أو رسمة
  const body = (s, big) => (s.y === 't' ? `<div class="bub${big ? ' big' : ''}"><p>${esc(s.v)}</p></div>` : s.y === 'd' ? `<canvas width="${big ? 800 : 240}" height="${big ? 800 : 240}"></canvas>` : '<div class="bub cut"><p>صفحة ناقصة…<br>المشرف شالها</p></div>');
  function fill(el, s, anim, alive) { const c = $('canvas', el); if (!c || s.y !== 'd') return Promise.resolve(); const o = ops(s); if (c.width < 800) { D.thumb(c, o); return Promise.resolve(); } if (!anim || M.reduced()) { const x = c.getContext('2d', { willReadFrequently: true }); D.render(x, o); return Promise.resolve(); } const T = Math.max(40, Math.min(260, 2200 / Math.max(1, o.length))); return D.play(c, o, { ms: () => T, gap: 0, alive }); }

  // =========================================================
  // المشرف: دوران السلاسل
  // =========================================================
  async function deal(X, { r, k, u, i, l }) {
    const { L, h } = K.chains(l.length), H = {}, nx = {}; h.forEach((row, s) => { H[s] = {}; row.forEach((c, p) => { H[s][l[p].id] = String(c); }); nx[s] = String(s + 1); });
    await X.net.update(X.code + '/pub', { [`rd/${r}`]: { n: l.length, g: 'kamml', cat: '-', pool: '-', u, i, L, h: H, nx }, st: { ph: 'kw', r, k, i: '0', ends: X.now() + KW * 1000 + 800 } });
  }
  const put = (X, ph, ms, i) => { const s = { ph, r: X.r, k: X.st.k, i: String(i == null ? stp(X) : i) }; if (ms != null) s.ends = X.now() + ms; return X.net.set(X.code + '/pub/st', s); };
  async function step(X, { away }) {
    const ph = X.st.ph, s = stp(X), all = [...Array(X.n).keys()], N = X.net, base = `${X.code}/pub/`, over = X.now() > (X.st.ends || 0) + 2600;
    if (/^k[wdg]$/.test(ph)) {
      const miss = all.filter((i) => !flag(X, s, i)); if (miss.length && !over && !miss.every(away)) return;
      for (const i of miss) { // من غاب أو تأخر: تكمّل المطبعة عنه حتى ما تنقطع السلسلة
        const uid = X.rd.i[i], c = chainAt(X, s, uid), y = s % 2 ? 'd' : 't'; await N.set(`${X.code}/sec/${X.r}/k/${c}/${s}`, { y, v: y === 't' ? sug() : '', u: uid, b: true }).catch(() => {}); await N.set(`${base}kf/${X.r}/${s}/${i}`, true).catch(() => {});
      }
      if (s + 1 < X.rd.L) await put(X, (s + 1) % 2 ? 'kd' : 'kg', X.set[(s + 1) % 2 ? 'kd' : 'kg'] * 1000 + 900, s + 1); else await put(X, 'krev', 120000); return;
    }
    if (ph === 'krev' && X.now() > (X.st.ends || 0)) return show(X);
    if (ph === 'kvote') { const v = X.node('kv') || {}; if (X.now() > (X.st.ends || 0) || all.every((i) => v[i] || away(i))) return finish(X); }
  }
  async function show(X) { const op = X.node('op') || {}; if (!op.k) await X.net.set(`${X.code}/pub/op/${X.r}/k`, true); await X.net.set(`${X.code}/pub/ka/${X.r}`, { c: 0, k: -1 }); await put(X, 'kshow'); }
  async function finish(X) {
    const v = K.vals(X.node('kv')), top = (f) => { const c = {}; v.forEach((x) => { if (x[f] != null) c[x[f]] = (c[x[f]] || 0) + 1; }); const m = Math.max(0, ...Object.values(c)); return Object.keys(c).filter((x) => c[x] === m); }, m = top('m'), a = top('a'), d = {}; Object.values(X.rd.i).forEach((u) => { d[u] = 0; });
    m.forEach((x) => { const [c, k] = x.split('_').map(Number); d[author(X, c, k)] += X.set.pts.m; }); a.forEach((c) => { d[author(X, +c, 0)] += X.set.pts.a; }); Object.keys(d).forEach((u) => { d[u] = Math.min(9, d[u]); });
    const R = { g: 'kamml', cat: '-', w: 0, t: 'كمّلها', x: 'km', d }; if (m[0]) { R.m = m[0]; R.f = author(X, ...m[0].split('_').map(Number)); } if (a[0]) R.a = a[0]; if (!X.res) await X.net.set(`${X.code}/pub/res/${X.r}`, R); await put(X, 'end');
  }

  // =========================================================
  // الإرسال: مرة واحدة لكل خطوة
  // =========================================================
  async function submit(X, y, v) { const s = stp(X), c = chainAt(X, s, X.meId); await X.net.update(X.code, { [`sec/${X.r}/k/${c}/${s}`]: { y, v, u: X.meId }, [`pub/kf/${X.r}/${s}/${X.me}`]: true }); ss.set('lamma-draft', null); }
  const count = (X) => [...Array(X.n).keys()].filter((i) => flag(X, stp(X), i)).length;
  const waitHTML = (t) => `<section class="scene center"><div style="width:min(62vw,250px)">${PRESS('run')}</div><h2 class="big">${t}</h2><p class="muted" id="cnt"></p>${U.bar()}</section>`;
  const waiting = (X, t) => ({ html: waitHTML(t), on(sc) { M.word($('h2', sc)); }, patch(sc) { $('#cnt', sc).textContent = `خلّصوا ${ar(count(X))} من ${ar(X.n)}`; }, tick(sc) { U.setBar($('#bar', sc), X.left() - 800, total(X)); } });
  const total = (X) => (X.st.ph === 'kw' ? KW : X.set[X.st.ph]) * 1000;
  async function previous(X, sc) { const s = stp(X), c = chainAt(X, s, X.meId); for (let t = 0; t < 12; t++) { try { const v = await X.net.get(`${X.code}/sec/${X.r}/k/${c}/${s - 1}`); if (v) return v; } catch { /* لم تفتح الخطوة بعد */ } if (!sc.isConnected) return null; await U.sleep(350); } return { y: 't', v: sug() }; }

  // ---------- شاشة كتابة (بداية أو تخمين) ----------
  function writer(X, { title, ph, top, tip }) {
    let sent = false;
    return {
      html: `<section class="scene center">${top}<h2 class="big">${title}</h2>${U.bar()}<form id="kf" style="width:100%;display:grid;gap:10px"><textarea class="field say" id="kt" maxlength="60" rows="2" placeholder="${ph}" aria-label="${title}" enterkeyhint="send"></textarea><p class="err" id="ke" role="alert"></p>${tip ? '<button type="button" class="btn wide" id="ks">ما عندي فكرة، اقترح لي</button>' : ''}<div class="dock"><button class="btn main wide">${tip ? 'اطبعها' : 'هذا هو!'}</button></div></form></section>`,
      on(sc) {
        const t = $('#kt', sc), er = $('#ke', sc); M.word($('h2', sc)); if (matchMedia('(min-width:700px)').matches) t.focus(); const d = ss.get('lamma-draft', null); if (d && d.k === X.code + X.r + X.st.i && d.t) t.value = d.t; t.oninput = () => ss.set('lamma-draft', { k: X.code + X.r + X.st.i, t: t.value });
        t.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#kf', sc).requestSubmit(); } }; let last = []; if (tip) $('#ks', sc).onclick = () => { const x = sug(last); last.push(x); t.value = x; t.oninput(); M.pop(t, 1.03); snd('card', { vol: 0.5 }); };
        const send = async (v) => { if (sent) return; sent = true; $$('#kf button', sc).forEach((b) => { b.disabled = true; }); snd('stamp', { vol: 0.8 }); try { await submit(X, 't', v.slice(0, 60)); } catch { sent = false; $$('#kf button', sc).forEach((b) => { b.disabled = false; }); er.textContent = 'ما وصلت، أعد'; } };
        $('#kf', sc).onsubmit = (e) => { e.preventDefault(); const v = t.value.trim().replace(/\s+/g, ' '); if (v.length < 2) { er.textContent = 'اكتب شي أول'; M.shake(t); return; } if (U.rude(v)) { er.textContent = 'خلّها مؤدبة شوي'; M.shake(t); return; } send(v); };
        this.last = () => { const v = t.value.trim().replace(/\s+/g, ' '); send(v.length >= 2 && !U.rude(v) ? v : tip ? sug() : 'ما عرفت وش هذا'); };
      },
      patch() {}, tick(sc) { const l = X.left() - 800; U.setBar($('#bar', sc), l, total(X)); if (l <= 0 && !sent && this.last) this.last(); }
    };
  }

  // =========================================================
  // لوحة الرسم بكل أدواتها
  // =========================================================
  const COL = [['#16130F', 'أسود'], ['#E5402E', 'أحمر'], ['#F28C28', 'برتقالي'], ['#F7CB2D', 'أصفر'], ['#2FA84F', 'أخضر'], ['#2B6FE0', 'أزرق'], ['#8A5430', 'بني'], ['#F08FB4', 'وردي']];
  const SZ = { p: [6, 14, 30], m: [20, 36, 60], e: [22, 46, 84] };
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ICO = { p: ic('M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4'), m: ic('M9 14l-3 3v3h5l2-2M9 14l7-10 5 4-8 10zM3 21h6'), f: ic('M5 12l7-8 7 7-8 8zM9 7L6 3M20 15q2.5 3.5 0 5t-1-3z'), e: ic('M8 19l-5-5L13 4l7 7-8 8zM8 9l7 7M8 19h12'), i: ic('M14 6l4 4M12 8l4 4-8 8H4v-4zM15 5l2-2 4 4-2 2'), l: ic('M4 20L20 4'), r: ic('M4 6h16v12H4z'), o: ic('M12 4a8 8 0 1 0 .01 0z'), a: ic('M4 20L19 5M10 5h9v9'), y: ic('M12 3v18M8 7L3 12l5 5zM16 7l5 5-5 5z'), u: ic('M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3'), n: ic('M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3'), x: ic('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5'), more: ic('M5 7h14M5 12h14M5 17h14M9 5v4M15 10v4M8 15v4'), c: ic('M6 9l6 6 6-6') };
  Object.keys(ICO).forEach((q) => { ICO[q] = ICO[q].replace(/(\d)\.(\d)00/g, '$1.$2'); });
  const LBL = { p: 'قلم', m: 'قلم تحديد', f: 'تعبئة لون', e: 'ممحاة', i: 'قطّارة لون', l: 'خط مستقيم', r: 'مستطيل', o: 'دائرة', a: 'سهم' };
  const prefs = { o: 0, s: 0, stab: 3 };

  function studio(X) {
    let pad = null, sent = false, prev = null, tool = 'p', col = COL[0][0], sz = 1, sym = 0, fold = false; const key = X.code + X.r + X.st.i, tb = (t) => `<button type="button" class="tb" data-t="${t}" aria-pressed="false" aria-label="${LBL[t]}">${ICO[t]}</button>`;
    return {
      html: `<section class="scene center tight st"><div class="prompt"><small>ارسم</small><b id="kp">…</b></div>${U.bar()}<div class="sheet"><div id="pad"></div></div>
        <div class="tools" id="tl"><div class="trow a"><button type="button" class="tb" id="fo" aria-expanded="true" aria-label="طي الأدوات">${ICO.c}</button><button type="button" class="tb" id="un" aria-label="تراجع">${ICO.u}</button><button type="button" class="tb" id="re" aria-label="إعادة">${ICO.n}</button><button type="button" class="tb wide" id="mo" aria-haspopup="dialog">${ICO.more}<span>المزيد</span></button><button type="button" class="btn main" id="ok">خلصت</button></div>
        <div class="trow b">${['p', 'm', 'f', 'e'].map(tb).join('')}<i class="sep"></i>${[0, 1, 2].map((i) => `<button type="button" class="tb" data-z="${i}" aria-pressed="false" aria-label="حجم ${['رفيع', 'وسط', 'عريض'][i]}"><i class="zd" style="width:${7 + i * 8}px;height:${7 + i * 8}px"></i></button>`).join('')}</div>
        <div class="trow c">${COL.map(([c, n]) => `<button type="button" class="cl" data-c="${c}" style="--c:${c}" aria-pressed="false" aria-label="${n}"></button>`).join('')}</div></div></section>`,
      on(sc) {
        document.body.classList.add('drawing'); const T = $('#tl', sc);
        const mark = () => { $$('[data-t]', sc).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === tool))); $$('.tools [data-z]', sc).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.z === sz))); $$('.cl', T).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === col))); T.style.setProperty('--cur', col); $('#un', sc).disabled = !pad.ops.length; $('#re', sc).disabled = !pad.redo; };
        const save = () => { ss.set('lamma-draft', { k: key, d: pad.enc() }); mark(); };
        pad = D.pad($('#pad', sc), { max: 900, limit: LIMIT, can: () => !sent, tool: () => ({ t: tool, c: col, z: (SZ[tool] || SZ.p)[sz], o: tool === 'e' || tool === 'f' ? 0 : prefs.o, s: 'pme'.includes(tool) ? prefs.s : 0, y: sym, stab: 'pme'.includes(tool) ? prefs.stab : 0 }), onEnd: save, onChange: save, onFull: () => U.toast('اللوحة امتلت! امسح شوي أو سلّمها'), onPick: (c) => { col = c; tool = 'p'; mark(); U.toast('أخذنا اللون'); } }); this.pad = pad;
        const d = ss.get('lamma-draft', null); if (d && d.k === key && d.d) pad.load(D.dec(d.d)); mark();
        T.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { tool = b.dataset.t; mark(); } else if (b.dataset.z) { sz = +b.dataset.z; mark(); } else if (b.dataset.c) { col = b.dataset.c; if (tool === 'e') tool = 'p'; mark(); } };
        $('#un', sc).onclick = () => pad.undo(); $('#re', sc).onclick = () => pad.again(); $('#fo', sc).onclick = (e) => { fold = !fold; T.classList.toggle('fold', fold); e.currentTarget.setAttribute('aria-expanded', String(!fold)); };
        const deliver = async () => { if (sent) return; if (pad.busy) pad.finish(); sent = true; $('#ok', sc).disabled = true; snd('stamp', { vol: 0.8 }); close(); try { await submit(X, 'd', pad.enc()); } catch { sent = false; $('#ok', sc).disabled = false; U.toast('ما وصلت الرسمة، أعد'); } }; this.last = deliver;
        $('#ok', sc).onclick = () => { if (!pad.ops.length) { U.toast('اللوحة فاضية! ارسم شي أول'); M.shake($('#pad', sc)); return; } deliver(); };
        let sheet = null; const close = () => { if (sheet) { sheet.remove(); sheet = null; } }; this.close = close;
        $('#mo', sc).onclick = () => { if (sheet) return close(); sheet = more({ tool: () => tool, setTool: (t) => { tool = t; mark(); close(); }, col: () => col, setCol: (c) => { col = c; if (tool === 'e') tool = 'p'; mark(); }, sym: () => sym, setSym: (v) => { sym = v; $('#pad', sc).classList.toggle('sym', !!v); }, wipe: () => { close(); if (pad.ops.length) U.ask('تمسح اللوحة كلها؟', () => pad.wipe(), 'إيه، امسحها'); }, close }); };
        previous(X, sc).then((v) => { if (!v || !sc.isConnected) return; prev = v; $('#kp', sc).textContent = v.y === 't' ? v.v : 'وش ما تبي!'; M.word($('#kp', sc)); });
      },
      up() { document.body.classList.remove('drawing'); if (this.close) this.close(); if (pad) pad.free(); }, patch() {},
      tick(sc) { const l = X.left() - 800; U.setBar($('#bar', sc), l, total(X)); if (l <= 0 && !sent && this.last) this.last(); }
    };
  }
  // «المزيد»: ورقة سفلية تُغلق بلمسة، فلا تغطي الرسم إلا وقت فتحها
  function more(o) {
    const el = document.createElement('div'); el.className = 'more-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'أدوات إضافية'); const sl = (k, t, max) => `<label class="sld"><span>${t}</span><input type="range" min="0" max="${max}" value="${prefs[k]}" data-k="${k}"><b>${ar(prefs[k])}</b></label>`;
    el.innerHTML = `<div class="ms"><div class="trow">${['i', 'l', 'r', 'o', 'a'].map((t) => `<button type="button" class="tb" data-t="${t}" aria-pressed="${o.tool() === t}" aria-label="${LBL[t]}">${ICO[t]}</button>`).join('')}<button type="button" class="tb" id="sy" aria-pressed="${!!o.sym()}" aria-label="تماثل">${ICO.y}</button><button type="button" class="tb red" id="wi" aria-label="مسح الكل">${ICO.x}</button></div>
      <div class="ms2"><div>${sl('o', 'شفافية', 8)}${sl('s', 'نعومة', 9)}${sl('stab', 'تثبيت اليد', 9)}</div><div class="whl"><canvas id="wh" width="150" height="150" role="img" aria-label="عجلة الألوان"></canvas><input type="range" min="15" max="100" value="100" id="vl" aria-label="سطوع اللون"></div></div><button type="button" class="btn wide small" id="cx">تمام</button></div>`;
    document.body.append(el); M.land($('.ms', el), { y: 60, scale: 0.96, dur: 420 }); el.addEventListener('pointerdown', (e) => { if (e.target === el) o.close(); });
    $$('[data-t]', el).forEach((b) => { b.onclick = () => o.setTool(b.dataset.t); }); $('#wi', el).onclick = o.wipe; $('#cx', el).onclick = o.close; $('#sy', el).onclick = (e) => { const v = o.sym() ? 0 : 1; o.setSym(v); e.currentTarget.setAttribute('aria-pressed', String(!!v)); };
    $$('[data-k]', el).forEach((r) => { r.oninput = () => { prefs[r.dataset.k] = +r.value; r.nextElementSibling.textContent = ar(r.value); }; });
    const c = $('#wh', el), x = c.getContext('2d'), R = 75; let V = 1, last = null; const rgb = (h, s, v) => { const f = (n) => { const q = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(q, 4 - q, 1))) * 255); }; return [f(5), f(3), f(1)]; }, at = (px, py) => { const dx = px - R, dy = py - R; return [(Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, Math.min(1, Math.hypot(dx, dy) / (R - 2))]; };
    const paint = () => { const im = x.createImageData(150, 150); for (let y = 0; y < 150; y++) for (let q = 0; q < 150; q++) { const [h, s] = at(q, y), [r, g, b] = rgb(h, s, V), i = (y * 150 + q) * 4, d = Math.hypot(q - R, y - R); im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = d > R ? 0 : d > R - 1.5 ? 140 : 255; } x.putImageData(im, 0, 0); if (last) { x.beginPath(); x.arc(last[0], last[1], 8, 0, 7); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.beginPath(); x.arc(last[0], last[1], 10, 0, 7); x.lineWidth = 2; x.strokeStyle = '#000'; x.stroke(); } };
    const take = () => { if (!last) return; const [h, s] = at(...last); o.setCol('#' + rgb(h, s, V).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()); }; const mv = (e) => { const r = c.getBoundingClientRect(); let px = (e.clientX - r.left) / r.width * 150 - R, py = (e.clientY - r.top) / r.height * 150 - R; const d = Math.hypot(px, py); if (d > R - 3) { px *= (R - 3) / d; py *= (R - 3) / d; } last = [px + R, py + R]; paint(); take(); };
    c.onpointerdown = (e) => { e.preventDefault(); c.setPointerCapture(e.pointerId); mv(e); c.onpointermove = mv; }; c.onpointerup = c.onpointercancel = () => { c.onpointermove = null; }; $('#vl', el).oninput = (e) => { V = +e.target.value / 100; paint(); take(); }; paint(); return el;
  }

  // =========================================================
  // العرض: المشرف يقلب على إيقاعه
  // =========================================================
  function flip(box, html) { // الصفحة القديمة تنقلب على كعبها الأيمن وتحتها الجديدة
    const old = $('.pgx:not(.out)', box), n = document.createElement('div'); n.className = 'pgx'; n.innerHTML = html; if (old) { old.classList.add('out'); box.prepend(n); snd('page', { vol: 0.9 }); const a = M.reduced() ? null : M.anim(old, [{ transform: 'perspective(1100px) rotateY(0)', filter: 'brightness(1)' }, { transform: 'perspective(1100px) rotateY(62deg)', filter: 'brightness(.72)', offset: 0.55 }, { transform: 'perspective(1100px) rotateY(104deg)', filter: 'brightness(.5)', opacity: 0.4 }], { duration: 560, easing: 'cubic-bezier(.5,0,.3,1)' }); if (a) a.onfinish = () => old.remove(); else old.remove(); } else { box.append(n); M.land(n, { y: 40, scale: 0.85 }); } return n;
  }
  const byline = (X, c, k, s) => { const p = X.byId(author(X, c, k)); return s.y === 'x' ? '' : `<span class="by">${av(p, s.y === 'd' ? 1 : 0)}<b>${esc(p.n)}</b><small>${k === 0 ? 'بدأها' : s.y === 'd' ? 'رسمها' : 'خمّنها'}${s.b ? '، والمطبعة ساعدت' : ''}</small></span>`; };
  function showScene(X) {
    let at = '', big = null; const pos = () => X.node('ka') || { c: 0, k: -1 };
    const move = (c, k) => X.net.set(`${X.code}/pub/ka/${X.r}`, { c, k });
    return {
      html: `<section class="scene center show2"><p class="muted" id="st"></p><div class="bookx" id="bk"></div><div class="reel" id="rl"></div><div class="dock" id="sd" style="width:100%"></div></section>`,
      on(sc) { this.patch(sc); },
      async patch(sc) {
        const { c, k } = pos(), L = X.rd.L, id = c + ':' + k + ':' + Object.keys(X.node('kx') || {}).length; if (id === at) return; const was = at.split(':'); at = id; let S; try { S = await story(X, c); } catch { at = ''; setTimeout(() => { if (sc.isConnected) this.patch(sc); }, 600); return; } if (at !== id || !sc.isConnected) return;
        const o = X.byId(author(X, c, 0)), s = S[k], alive = () => sc.isConnected && at === id; $('#st', sc).textContent = `القصة ${ar(c + 1)} من ${ar(X.n)}`;
        const page = was[0] === String(c) && was[1] === String(k) ? ($('#bk', sc).innerHTML = '') || null : 1; const el = flip($('#bk', sc), k < 0 ? `<div class="cvr"><small>قصة</small><b>${esc(o.n)}</b>${av(o, 2)}</div>` : `<div class="pnl ${s.y}">${body(s, true)}</div>${byline(X, c, k, s)}`);
        if (k >= 0) { big = s; if (s.y === 't') { const b = $('.bub', el); setTimeout(() => { if (alive()) M.pop(b, 1.06); }, 260); } fill(el, s, true, alive); }
        const rl = $('#rl', sc); rl.innerHTML = S.slice(0, Math.max(0, k)).map((x, j) => `<div class="mini ${x.y}" data-j="${j}">${x.y === 't' ? `<p>${esc(x.v)}</p>` : body(x)}</div>`).join(''); $$('.mini', rl).forEach((m, j) => fill(m, S[j])); rl.scrollLeft = -99999; if (k > 0) M.land(rl.lastElementChild, { y: -30, scale: 0.6, dur: 420 });
        const end = k >= L - 1, last = c >= X.n - 1, d = $('#sd', sc), nx = S[k + 1]; if (page && end && X.meId === o.id) snd('flare', { vol: 0.5 });
        d.innerHTML = `${end ? '<button type="button" class="btn wide small" id="sv">احفظ القصة صورة</button>' : ''}${X.host ? `<button type="button" class="btn main wide" id="nx">${!end ? (k < 0 ? 'افتح القصة' : 'اقلب الصفحة') : last ? 'خلصت القصص، نختار الأطرف' : 'القصة اللي بعدها'}</button><div class="row" style="flex-wrap:nowrap">${c || k >= 0 ? '<button type="button" class="btn small" id="pv" style="flex:1 1 70px">رجّع</button>' : ''}${nx && nx.y !== 'x' ? '<button type="button" class="btn small" id="pk" style="flex:2 1 150px">اضغط مطوّلًا: الجاية</button><button type="button" class="btn small" id="dl" style="flex:1 1 80px">احذفها</button>' : ''}</div>` : X.tv ? '' : '<p class="muted" style="text-align:center">المشرف يقلب الصفحات</p>'}`;
        if ($('#sv', d)) $('#sv', d).onclick = (e) => saveImage(X, c, e.currentTarget); if (!X.host) return;
        $('#nx', d).onclick = (e) => { e.currentTarget.disabled = true; (!end ? move(c, k + 1) : last ? put(X, 'kvote', 60000) : move(c + 1, -1)).catch(() => { e.currentTarget.disabled = false; }); }; if ($('#pv', d)) $('#pv', d).onclick = () => (k >= 0 ? move(c, k - 1) : move(c - 1, L - 1));
        if ($('#pk', d)) { let bx = null; U.hold($('#pk', d), { open: () => { bx = document.createElement('div'); bx.className = 'peekbox'; bx.innerHTML = `<div class="in pnl ${nx.y}">${body(nx, true)}</div>`; document.body.append(bx); fill(bx, nx); }, close: () => { if (bx) { bx.remove(); bx = null; } } }); $('#dl', d).onclick = () => U.ask('تحذف الصفحة الجاية قبل ما يشوفونها؟', () => cut(X, c, k + 1), 'إيه، احذفها'); }
      }
    };
  }
  async function cut(X, c, k) { await X.net.set(`${X.code}/sec/${X.r}/k/${c}/${k}`, { y: 'x', u: author(X, c, k) }); await X.net.set(`${X.code}/pub/kx/${X.r}/${c}_${k}`, true); U.toast('انحذفت، وما يشوفها أحد'); }

  // مراجعة المشرف قبل العرض
  function review(X) {
    if (!X.host) return { html: waitHTML(X.tv ? 'المطبعة تجهّز القصص…' : 'خلصت السلاسل! المطبعة تجهّز القصص…'), on(sc) { $('#bar', sc).remove(); snd('slide'); }, patch(sc) { $('#cnt', sc).textContent = 'المشرف يبدأ العرض بعد شوي'; } };
    return { html: `<section class="scene center"><div style="width:min(48vw,200px)">${PRESS('run')}</div><h2 class="big">القصص جاهزة!</h2><p class="muted">تقدر تراجعها وتحذف أي شي قبل العرض، أو تنكشف لك مع الكل</p><div id="rv" style="width:100%;display:grid;gap:16px"></div><div class="dock" style="width:100%"><button class="btn main wide" id="go">اعرضها على طول</button><button class="btn wide" id="rb">أراجعها أول</button></div></section>`,
      on(sc) {
        $('#go', sc).onclick = (e) => { e.currentTarget.disabled = true; show(X).catch(() => { e.currentTarget.disabled = false; }); };
        $('#rb', sc).onclick = async (e) => { e.currentTarget.remove(); await put(X, 'krev', 600000); $('#go', sc).textContent = 'خلصت المراجعة، اعرضها'; const rv = $('#rv', sc); for (let c = 0; c < X.n && sc.isConnected; c++) { let S; try { S = await story(X, c, true); } catch { continue; } const w = document.createElement('div'); w.className = 'card'; w.innerHTML = `<b>قصة ${esc(X.byId(author(X, c, 0)).n)}</b><div class="rvs">${S.map((s, k) => `<div class="mini ${s.y}" data-k="${k}">${s.y === 't' ? `<p>${esc(s.v)}</p>` : body(s)}${s.y === 'x' ? '' : '<button type="button" class="kick" aria-label="احذفها">✕</button>'}</div>`).join('')}</div>`; rv.append(w); $$('.mini', w).forEach((m, k) => { fill(m, S[k]); const b = $('.kick', m); if (b) b.onclick = () => cut(X, c, k).then(() => { m.className = 'mini x'; m.innerHTML = body({ y: 'x' }); }).catch(() => U.toast('ما انحذفت، أعد')); }); } };
      }, patch() {} };
  }

  // =========================================================
  // التصويت والنهاية
  // =========================================================
  function voteScene(X) {
    const mine = X.me, can = mine != null, sel = { m: null, a: null };
    return {
      html: `<section class="scene"><h2 class="big" style="text-align:center">${can ? 'وش أطرف لحظة؟' : 'يختارون أطرف لحظة وأدق سلسلة'}</h2>${U.bar()}<p class="muted" id="cnt" style="text-align:center"></p><div id="kv" style="display:grid;gap:14px"></div><h2 class="big" style="text-align:center">وأي سلسلة وصلت أدق؟</h2><div id="ka" style="display:grid;gap:10px"></div>${can ? '<div class="dock"><button class="btn main wide" id="ok" disabled>اختر لحظة وسلسلة</button></div>' : ''}</section>`,
      async on(sc) {
        const kv = $('#kv', sc), ka = $('#ka', sc), b = $('#ok', sc), v = (X.node('kv') || {})[mine]; const done = () => { if (b) { b.disabled = true; b.textContent = 'وصل اختيارك'; } $$('.pickx', sc).forEach((x) => { x.disabled = true; }); }; if (v) done();
        const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.target._s) { fill(e.target, e.target._s); io.unobserve(e.target); } }), { rootMargin: '200px' }) : null;
        for (let c = 0; c < X.n; c++) {
          let S; try { S = await story(X, c); } catch { continue; } if (!sc.isConnected) return; const row = document.createElement('div'); row.innerHTML = `<b class="muted">قصة ${esc(X.byId(author(X, c, 0)).n)}</b><div class="rvs">${S.map((s, k) => (s.y === 'x' ? '' : `<button type="button" class="mini pickx ${s.y}" data-m="${c}_${k}" aria-pressed="false" ${!can || v || author(X, c, k) === X.meId ? 'disabled' : ''} aria-label="${s.y === 't' ? esc(s.v) : 'رسمة ' + esc(X.byId(author(X, c, k)).n)}">${s.y === 't' ? `<p>${esc(s.v)}</p>` : body(s)}</button>`)).join('')}</div>`; kv.append(row);
          $$('.mini', row).forEach((m) => { m._s = S[+m.dataset.m.split('_')[1]]; if (io) io.observe(m); else fill(m, m._s); });
          const z = S[S.length - 1], a = document.createElement('button'); a.type = 'button'; a.className = 'pickx acc'; a.dataset.a = c; a.disabled = !can || !!v; a.setAttribute('aria-pressed', 'false'); a.innerHTML = `<span class="mini t"><p>${S[0].y === 't' ? esc(S[0].v) : '…'}</p></span><i>صارت</i><span class="mini ${z.y}">${z.y === 't' ? `<p>${esc(z.v)}</p>` : body(z)}</span>`; ka.append(a); fill(a, z);
        }
        if (!can || v) return; sc.addEventListener('click', (e) => { const x = e.target.closest('.pickx'); if (!x || x.disabled) return; const f = x.dataset.m != null ? 'm' : 'a'; sel[f] = x.dataset[f]; $$(`.pickx[data-${f}]`, sc).forEach((y) => y.setAttribute('aria-pressed', String(y === x))); M.pop(x, 1.04); b.disabled = !(sel.m && sel.a != null); b.textContent = !b.disabled ? 'ثبّت اختياري' : sel.m ? 'باقي أدق سلسلة' : 'باقي أطرف لحظة'; });
        b.onclick = () => { done(); snd('stamp', { vol: 0.7 }); X.net.set(`${X.code}/pub/kv/${X.r}/${mine}`, { m: sel.m, a: sel.a }).catch(() => { b.disabled = false; b.textContent = 'ما وصل، أعد'; }); };
      },
      patch(sc) { $('#cnt', sc).textContent = `اختاروا ${ar(K.vals(X.node('kv')).length)} من ${ar(X.n)}`; }, tick(sc) { U.setBar($('#bar', sc), X.left(), 60000); }
    };
  }
  // المتعادلون كلهم ياخذون النقاط، فتُذكر أسماؤهم كلهم
  function topBy(X, f) { const c = {}; K.vals(X.node('kv')).forEach((x) => { if (x && x[f] != null) c[x[f]] = (c[x[f]] || 0) + 1; }); const m = Math.max(0, ...Object.values(c)); return m ? Object.keys(c).filter((x) => c[x] === m) : []; }
  function endScene(X) {
    const R = X.res || {}, F = R.f ? X.byId(R.f) : null, tops = topBy(X, 'm').map((x) => x.split('_').map(Number)).map(([c, k]) => author(X, c, k)), who = [...new Set(tops)].map((u) => X.byId(u).n), best = [...new Set(topBy(X, 'a').map((c) => author(X, +c, 0)))].map((u) => X.byId(u).n), last = X.st.k >= X.rounds, [mc, mk] = (R.m || '0_0').split('_').map(Number), A = R.a != null ? +R.a : null;
    return {
      html: `<section class="scene center">${R.m ? `<p class="muted">أطرف لحظة</p><div class="bookx sm"><div class="pgx" id="mm"></div></div><h2 class="big">${esc(who.length ? who.join(' و') : F.n)} ${plus(X.set.pts.m)}</h2>` : '<h2 class="big">ما أحد اختار!؟</h2>'}${A != null ? `<div class="card" style="width:100%"><p class="muted">أدق سلسلة: قصة <b>${esc(best.length ? best.join(' و') : X.byId(author(X, A, 0)).n)}</b> ${plus(X.set.pts.a)}</p><div class="acc" id="aa"></div></div>` : ''}<div id="rk" style="width:100%"></div>${R.m ? '<button type="button" class="btn small" id="sv">احفظ قصة أطرف لحظة صورة</button>' : ''}${U.endDock(X, last)}</section>`,
      async on(sc) {
        U.rankShow($('#rk', sc), X.ranking(true), X.ranking(), X.meId); U.bindEnd(sc, X, last); if (R.d && R.d[X.meId]) M.confetti($('#confetti'), { count: 90, dur: 2200 }); snd('flare', { vol: 0.8 });
        if (R.m) { $('#sv', sc).onclick = (e) => saveImage(X, mc, e.currentTarget); story(X, mc).then((S) => { const s = S[mk], m = $('#mm', sc); if (!m) return; m.innerHTML = `<div class="pnl ${s.y}">${body(s, true)}</div>${byline(X, mc, mk, s)}`; M.land(m); fill(m, s, true, () => sc.isConnected); }).catch(() => {}); }
        if (A != null) story(X, A).then((S) => { const z = S[S.length - 1], a = $('#aa', sc); if (!a) return; a.innerHTML = `<span class="mini t"><p>${esc(S[0].v || '…')}</p></span><i>صارت</i><span class="mini ${z.y}">${z.y === 't' ? `<p>${esc(z.v)}</p>` : body(z)}</span>`; fill(a, z); }).catch(() => {});
      }, patch() {}
    };
  }

  // ---------- حفظ القصة صورة: صفحة قصص مصوّرة ----------
  async function comic(X, c) {
    const S = (await story(X, c)).map((s, k) => Object.assign({ k }, s)).filter((s) => s.y !== 'x'), W = 1080, P = 500, G = 28, rows = Math.ceil(S.length / 2), H = 190 + rows * (P + 62 + G) + 90, m = document.createElement('canvas'); m.width = W; m.height = H; const x = m.getContext('2d'), F = '"Thmanyah Sans","IBM Plex Sans Arabic",sans-serif'; if (document.fonts && document.fonts.load) await document.fonts.load(`700 40px ${F}`, 'كمّلها').catch(() => {});
    x.fillStyle = '#FFF6DC'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(24,167,224,.22)'; for (let y = 0; y < 170; y += 16) for (let q = (y / 16 % 2) * 8; q < W; q += 16) { x.beginPath(); x.arc(q, y, 5 * (1 - y / 190), 0, 7); x.fill(); } x.direction = 'rtl'; x.textAlign = 'center'; const o = X.byId(author(X, c, 0));
    x.font = `700 78px ${F}`; x.fillStyle = '#18A7E0'; x.fillText('قصة ' + o.n, W / 2 + 5, 118); x.fillStyle = '#D60B6B'; x.fillText('قصة ' + o.n, W / 2 - 4, 114); x.fillStyle = '#16130F'; x.fillText('قصة ' + o.n, W / 2, 116);
    const wrap = (t, w) => { const l = []; let r = ''; t.split(' ').forEach((q) => { const n = r ? r + ' ' + q : q; if (x.measureText(n).width > w && r) { l.push(r); r = q; } else r = n; }); l.push(r); return l; };
    S.forEach((s, j) => { const col = j % 2, px = col ? G : W - G - P, py = 170 + Math.floor(j / 2) * (P + 62 + G); x.fillStyle = '#16130F'; x.fillRect(px - 2, py + 10, P + 10, P + 2); x.fillStyle = s.y === 't' ? ['#FFD400', '#F7B5D3', '#9EDCF5'][j % 3] : '#fff'; x.fillRect(px, py, P, P); if (s.y === 'd') x.drawImage(D.image(ops(s)), px, py, P, P);
      else { x.fillStyle = '#fff'; x.strokeStyle = '#16130F'; x.lineWidth = 7; x.beginPath(); x.ellipse(px + P / 2, py + P / 2, P * 0.44, P * 0.36, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#16130F'; x.font = `700 46px ${F}`; const l = wrap(s.v, P * 0.68); l.forEach((t, i) => x.fillText(t, px + P / 2, py + P / 2 + 16 + (i - (l.length - 1) / 2) * 60)); }
      x.strokeStyle = '#16130F'; x.lineWidth = 8; x.strokeRect(px, py, P, P); x.font = `700 30px ${F}`; x.fillStyle = '#16130F'; x.fillText(`${X.byId(author(X, c, s.k)).n} ${s.k === 0 ? 'بدأها' : s.y === 'd' ? 'رسمها' : 'خمّنها'}`, px + P / 2, py + P + 48); });
    x.font = `700 32px ${F}`; x.fillStyle = '#D60B6B'; x.fillText('كمّلها · أثَر للألعاب', W / 2, H - 34); return m;
  }
  async function saveImage(X, c, b) {
    const t = b.textContent; b.disabled = true; b.textContent = 'نطبعها…'; try { const m = await comic(X, c), blob = await new Promise((r) => m.toBlob(r, 'image/png')), f = new File([blob], `kammelha-${c + 1}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) await navigator.share({ files: [f] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); U.toast('انحفظت القصة صورة'); } } catch (e) { if (!e || e.name !== 'AbortError') U.toast('ما قدرنا نحفظها هنا'); } b.disabled = false; b.textContent = t;
  }

  const sent = (X) => X.me != null && flag(X, stp(X), X.me);
  LammaGames.kamml = {
    id: 'kamml', n: 'كمّلها', s: 'عبارة تصير رسمة تصير كارثة', min: 4, max: 12, chain: true, tag: 'اكتب عبارة، واحد يرسمها، والثاني يخمّنها، والثالث يرسم التخمين… وشوفوا وين وصلت.', hero, wait: () => PRESS('run'), PRESS, deal, step, comic,
    key: (X) => (/^k[wdg]$/.test(X.st.ph) ? ':' + X.st.i + sent(X) : ''), noStrip: (X) => !X.tv && (X.st.ph === 'kd' && !sent(X)), done: (X, i) => (X.st.ph === 'kvote' ? !!(X.node('kv') || {})[i] : /^k[wdg]$/.test(X.st.ph) && flag(X, stp(X), i)),
    scenes: {
      kw: (X) => (X.me == null || sent(X) ? waiting(X, X.me == null ? 'الكل يكتب بداية قصته…' : 'انطبعت! ننتظر الباقين') : writer(X, { title: 'ابدأ قصة غريبة', ph: 'مثلًا: قطة تسوق شاحنة', top: `<div style="width:min(40vw,150px)">${PRESS('run')}</div>`, tip: true })),
      kd: (X) => (X.me == null || sent(X) ? waiting(X, X.me == null ? 'الكل يرسم…' : 'يا فنان! ننتظر الباقين') : studio(X)),
      kg: (X) => { if (X.me == null || sent(X)) return waiting(X, X.me == null ? 'الكل يخمّن…' : 'وصل تخمينك! ننتظر الباقين'); const w = writer(X, { title: 'وش هذي؟', ph: 'اكتب وش تشوف', top: '<div class="bookx sm"><div class="pgx" id="gp"><div class="pnl d"></div></div></div>' }), on = w.on; w.on = function (sc) { on.call(this, sc); previous(X, sc).then((v) => { const p = $('#gp .pnl', sc); if (!v || !p) return; p.innerHTML = v.y === 'd' && !v.v ? '<div class="bub cut"><p>راحت الرسمة!<br>خمّن من خيالك</p></div>' : body(v, true); M.land(p, { y: 30, scale: 0.85 }); fill(p, v); }); }; return w; },
      krev: review, kshow: showScene, kvote: voteScene, end: endScene
    },
    bot(X, { i, id, B, h, after }) {
      const ph = X.st.ph, s = stp(X); if (/^k[wdg]$/.test(ph) && !flag(X, s, i)) after('k' + s + '_' + i, 2500 + (h + s * 331) % 5000, () => { const c = chainAt(X, s, id), y = s % 2 ? 'd' : 't'; B.update(X.code, { [`sec/${X.r}/k/${c}/${s}`]: { y, v: y === 't' ? sug() : doodle(), u: id }, [`pub/kf/${X.r}/${s}/${i}`]: true }); });
      if (ph === 'kvote' && !(X.node('kv') || {})[i]) after('v' + i, 2500 + h % 4000, () => { let c, k; do { c = K.rnd(X.n); k = 1 + K.rnd(X.rd.L - 1); } while (author(X, c, k) === id); B.set(`${X.code}/pub/kv/${X.r}/${i}`, { m: `${c}_${k}`, a: String(K.rnd(X.n)) }); });
    }
  };
  // رسمة آلي: مشهد بسيط من أشكال معبّأة
  function doodle() {
    const o = [], R = (a, b) => a + K.rnd(b - a), c = () => pick(COL.slice(1))[0], add = (t, col, z, p) => o.push({ t, c: col, z, o: 0, s: 0, y: 0, p }), g = R(2700, 3100); add('l', '#16130F', 8, [[60, g], [3940, g]]); add('f', pick(['#2FA84F', '#F7CB2D', '#8A5430']), 8, [[2000, 3700]]); add('o', '#16130F', 8, [[3000, 300], [3600, 900]]); add('f', '#F7CB2D', 8, [[3300, 600]]);
    const x = R(900, 1900), w = R(900, 1500), y = R(1300, 1900); add('o', '#16130F', 14, [[x, y], [x + w, g]]); add('f', c(), 8, [[x + w / 2, (y + g) / 2]]); add('o', '#16130F', 14, [[x - 300, y - 500], [x + 500, y + 250]]); add('f', c(), 8, [[x + 60, y - 180]]); [[-60, -200], [230, -200]].forEach(([a, b]) => add('p', '#16130F', 30, [[x + a, y + b], [x + a + 12, y + b]])); add('p', '#16130F', 14, D.slim([...Array(12)].map((_, q) => [x - 80 + q * 34, y + 20 + Math.sin(q / 11 * 3.14) * 90]))); return D.enc(o);
  }
})();
