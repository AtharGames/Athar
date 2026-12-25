/* =========================================================
   كشتة القروم | أثَر للألعاب
   - من ٢ إلى ٦ فرق، ٣٠٠٠ ريال و٨ أدوار شراء لكل فريق، وسوقان: أغراض ومواشي (data.js)
   - القواعد والتقييم في rules.js، والرسوم في art.js، والمخيمات في camp.js
   - نقاط الشراء فورية، ثم يمر أبو صالح على كل مخيم بستة بنود (٢٥٠ نقطة) بأسباب من البضاعة نفسها
   - «أبو صالح منّا»: شخص حقيقي يقيّم بالبنود نفسها بالفناجيل
   - سؤال قبل الدور (اختياري): الغلط يقصّر وقت السوق إلى ١٢ ثانية
   - تراجع، وتعديل نقاط وفلوس وأسماء، وحفظ تلقائي للمتابعة
   ========================================================= */
(() => {
  'use strict';
  const D = window.KashtaData, R = window.KashtaRules, K = window.KashtaArt, C = window.KashtaCamp, Q = window.AtharQuiz || null, F = window.AtharFeel || null;
  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, sigh() {}, cheer() {}, right() {}, wrong() {}, winner() {}, whoosh() {} };
  const COLORS = ['#E8554E', '#E59A1C', '#1FA971', '#8257E5', '#E0559B', '#0FA3B1'], DEF_NAMES = ['النماء', 'الإخاء', 'العطاء', 'الوفاء', 'الرواد', 'الفرسان'];
  const THEMES = ['maghrib', 'light', 'navy', 'blue'], ATHAR_THEMES = ['light', 'navy', 'blue'];
  const THEME_KEY = 'athar-kashta-theme', CFG_KEY = 'athar-kashta-cfg', SAVE_KEY = 'athar-kashta-save', LEFT_KEY = 'athar-kashta-left';

  // ---------- أدوات ----------
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]), num = (n) => ar(String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, '٬'));
  // الأرقام بإشارتها معزولة حتى لا تنقلب داخل النص العربي
  const sgn = (n) => `\u2066${n > 0 ? '+' : n < 0 ? '−' : ''}${num(n)}\u2069`, sc = (n) => `\u2066${n < 0 ? '−' : ''}${num(n)}\u2069`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } } };
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 60) : ms)), pick = (l) => l[Math.floor(Math.random() * l.length)], out = (k) => 1 - Math.pow(1 - k, 3);
  const own = (n, o) => { if (F) F.play('../../../kashta/sounds/' + n, o); }, ui = (n, o) => { if (F) F.play(n, o); };

  // ---------- العبارات ----------
  const BUY = ['مبروك عليكم!', 'شروة زينة!', 'كفو يا {ف}!', 'هذا الشغل يا {ف}!', 'بالعافية عليكم!', 'عداكم العيب يا {ف}!'], PASS = ['{ف} ينتظرون الزينة', 'على راحتكم، الجايات أكثر', '{ف} يحفظون قرشهم'];
  const CALL = {
    any: ['يا الله حيّهم! الحلال قدّامكم', 'قرّبوا قرّبوا! الحلال يناديكم', 'اللي عينه على شي لا يتأخر!', 'حلال على الشبك… مين له؟', 'شوفوا بعيونكم، ولا تستعجلون'],
    harri: ['حري أبيض يلمع! مين له؟', 'الحري الزين… خفيف على الجيب'], naimi: ['نعيمي على أصوله، شوفوا الإلية!', 'النعيمي وصل، لا يفوتكم'], najdi: ['نجدي وآذانه على كتوفه!', 'هذا النجدي الطويل، هيبة!'], ardi: ['عارضي أسود يشدّ العين!', 'العارضي حقكم إذا بغيتوه'],
    camel: ['هذا زينة الحوش! مين يقوده؟', 'خطوته توزن السوق كله!'], zain: ['المزيونة قدّامكم… دققوا يا أهل العين!', 'هذي ما كل يوم تنزل السوق!', 'مزيونة! بس وش درجة زينها؟ أنتم وعينكم']
  };
  const rials = (n) => `${num(n)} ريال`, nth = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة'];

  // =========================================================
  // الحالة
  // =========================================================
  const cfg = Object.assign({ teams: 4, names: DEF_NAMES.slice(), human: false }, store.get(CFG_KEY, {}) || {});
  cfg.teams = Math.min(6, Math.max(2, +cfg.teams || 4)); if (!Array.isArray(cfg.names)) cfg.names = []; while (cfg.names.length < 6) cfg.names.push(DEF_NAMES[cfg.names.length]); cfg.human = !!cfg.human;
  let G = null, hist = [], busy = false, quiz = null, sel = null, fn = '', gone = {}, tab = 'gear';
  const saveCfg = () => store.set(CFG_KEY, cfg), save = () => { if (G && !G.over) store.set(SAVE_KEY, { G, hist: hist.slice(-20) }); };
  const snap = () => { hist.push(JSON.stringify(G)); if (hist.length > 80) hist.shift(); };
  const team = (i) => G.teams[i], nm = (i) => esc(team(i).name), say = (l, i) => pick(l).replace(/\{ف\}/g, team(i).name);

  // =========================================================
  // واجهة عامة
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'maghrib'; document.documentElement.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); if (ATHAR_THEMES.includes(t)) localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#43275E';
  }
  const at = (id) => $('#' + id).classList.contains('active');
  function show(id) { if (id !== 'screen-game') { stopClock(); closeOffer(); } if (id !== 'screen-judge') stopJudge(); $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id)); $('#undoBtn').hidden = id !== 'screen-game' && id !== 'screen-judge'; night(id === 'screen-setup' ? 0 : id === 'screen-game' && G ? G.round / R.TURNS : 1); window.scrollTo(0, 0); }
  const night = (v) => document.documentElement.style.setProperty('--night', v.toFixed(3));
  let toastT = 0; function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 2400); }
  let onYes = null;
  function confirmBox({ title, text, yes, no }, cb) { $('#confirmTitle').textContent = title; $('#confirmText').textContent = text || ''; $('#confirmYes').textContent = yes; $('#confirmNo').textContent = no; onYes = cb; $('#confirm').hidden = false; $('#confirmYes').focus(); }
  $('#confirmYes').addEventListener('click', () => { $('#confirm').hidden = true; const f = onYes; onYes = null; if (f) f(); });
  $('#confirmNo').addEventListener('click', () => { $('#confirm').hidden = true; onYes = null; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#confirm').hidden = true; $('#editModal').hidden = true; onYes = null; if (!$('#reqModal').hidden) closeReq(); else if (!busy) closeOffer(); } });

  // =========================================================
  // الإعدادات
  // =========================================================
  function chips(box, items, cur, onPick) {
    box.innerHTML = items.map((it) => `<button type="button" class="chip" data-v="${it.v}" aria-pressed="${String(it.v) === String(cur)}">${it.t}${it.s ? `<small>${it.s}</small>` : ''}</button>`).join('');
    box.onclick = (e) => { const b = e.target.closest('.chip'); if (b) { onPick(b.dataset.v); saveCfg(); renderSetup(); } };
  }
  function renderSetup() {
    chips($('#counts'), [2, 3, 4, 5, 6].map((v) => ({ v, t: v === 2 ? 'فريقين' : ar(v) })), cfg.teams, (v) => { cfg.teams = +v; });
    $('#teamInputs').innerHTML = Array.from({ length: cfg.teams }, (_, i) => `<label class="team-in" style="--tc:${COLORS[i]}"><input data-i="${i}" maxlength="24" value="${esc(cfg.names[i])}" aria-label="اسم الفريق ${ar(i + 1)}"></label>`).join('');
    chips($('#judgeChips'), [{ v: 0, t: 'أبو صالح نفسه', s: 'الأصلية: يقيّم ويعلّم ليش' }, { v: 1, t: 'أبو صالح منّا', s: 'واحد من الحضور يقيّم بالبنود نفسها' }], cfg.human ? 1 : 0, (v) => { cfg.human = v === '1'; });
    $('#sizeNote').textContent = `تقريبًا ${ar({ 2: 10, 3: 13, 4: 17, 5: 21, 6: 25 }[cfg.teams])} دقيقة.`;
  }
  $('#bandList').innerHTML = R.BANDS.map((b) => `<li>${b.n}: ${ar(b.max)}</li>`).join('');
  $('#teamInputs').addEventListener('input', (e) => { cfg.names[+e.target.dataset.i] = e.target.value; saveCfg(); });

  // =========================================================
  // بدء المسابقة ومتابعتها
  // =========================================================
  function newGame(keep) {
    const qs = quiz ? quiz.get() : { src: 'none' }, src = keep && G ? G.teams : Array.from({ length: cfg.teams }, (_, i) => ({ name: (cfg.names[i] || '').trim() || DEF_NAMES[i], color: COLORS[i] }));
    G = R.create({ teams: src, ask: qs.src !== 'none', human: keep && G ? G.human : cfg.human }); G.qset = qs; G.seen = false; hist = []; store.set(LEFT_KEY, G.time); begin(); save();
  }
  function resume() { const d = store.get(SAVE_KEY, null); if (!d || !d.G) return; G = d.G; hist = d.hist || []; begin(); }
  function begin() { busy = false; sel = null; fn = ''; gone = {}; tab = 'gear'; const j = G.phase === 'judge'; show(j ? 'screen-judge' : 'screen-game'); if (j) startJudge(); else { render(); if (!G.seen) openReq(true); } }
  function renderResume() {
    const d = store.get(SAVE_KEY, null), g = d && d.G, ok = !!(g && !g.over && g.mkt && Array.isArray(g.teams)); $('#resumeCard').hidden = !ok;
    if (ok) $('#resumeText').textContent = `${g.teams.map((t) => t.name).join('، ')} · ${g.phase === 'judge' ? 'أبو صالح يقيّم' : `الجولة ${ar(g.round + 1)} من ${ar(R.TURNS)}`}`;
  }

  // ---------- طلب أبو صالح ----------
  function openReq(first) {
    const A = R.ask(G.req); stopClock(); $('#reqMan').innerHTML = K.svg('man', K.man('saleh', { mood: 'talk', pose: 'point' })); $('#reqText').textContent = `${first ? 'حيّاكم الله! أبيها ' : ''}${R.askText(G.req)}.`; $('#reqHint').textContent = `وبخاطري شي ثاني… ${A.hint}`;
    $('#reqWhy').textContent = `${A.place.n} يناسبها ${R.WHY[A.place.n]}. وكل ما كملت الجلسة والدفا والنور والأكل والشرب زادت نقاطكم.`; $('#reqGo').textContent = first ? 'يلا للسوق!' : 'تمام، نكمّل'; $('#reqModal').hidden = false; $('#reqGo').focus(); if (first) own('step', { vol: 0.8 });
  }
  function closeReq() { $('#reqModal').hidden = true; if (!G || G.over) return; G.seen = true; save(); if (at('screen-game') && G.phase === 'ask' && !(Q && Q.isOpen())) askQuestion(); else runClock(); }
  $('#reqGo').addEventListener('click', closeReq); $('#req').addEventListener('click', () => { if (!busy) openReq(false); });

  // =========================================================
  // الرسم
  // =========================================================
  function render() {
    stopClock(); renderBar(); renderReq(); renderMarket(); renderTeams(); night(G.round / R.TURNS); $('#undoBtn').disabled = !hist.length || busy; $('#passBtn').disabled = G.phase !== 'pick' || busy; paintClock(leftSaved());
    if ($('#reqModal').hidden && G.seen) { if (G.phase === 'ask') askQuestion(); else runClock(); }
  }
  function renderBar() {
    $('#roundPill').textContent = `الجولة ${ar(G.round + 1)} من ${ar(R.TURNS)}`; const b = $('#turnBanner'), t = `<b>${nm(G.turn)}</b>`; b.style.setProperty('--tc', team(G.turn).color);
    b.innerHTML = G.phase === 'ask' ? `سؤال قبل الدور على ${t}` : `${t} معكم ${rials(team(G.turn).money)}… وش تشترون؟`;
  }
  function renderReq() { const A = R.ask(G.req); $('#req').innerHTML = `${K.svg('head', K.headOf('saleh', 'talk'))}<span><b>${R.askText(G.req)}</b><small>«${A.hint}»</small></span>`; $('#req').setAttribute('aria-label', `طلب أبو صالح: ${R.askText(G.req)}`); }
  const cat = (x) => (x.k === 's' ? 'stock' : x.fn[0]);
  function cell(id) {
    const x = D.BY[id], n = G.mkt[id], own1 = team(G.turn).items.includes(id), by = gone[id], sold = n < 1;
    return `<button type="button" class="it f-${cat(x)}${x.k === 's' ? ' st' : ''}${sold ? ' sold' : ''}${!sold && own1 ? ' own no' : ''}${!sold && x.p > team(G.turn).money ? ' no' : ''}${!sold && fn && !x.fn?.includes(fn) ? ' dimmed' : ''}" data-id="${id}" ${sold || G.phase !== 'pick' ? 'disabled' : ''} aria-label="${x.n}، ${ar(x.p)} ريال، ${ar(x.v)} نقطة${sold ? '، انباع' : n > 1 ? `، باقي ${ar(n)}` : ''}">${K.pic(id, G.zain, '', 1)}<span class="pr">${num(x.p)}</span><span class="vl">${sgn(x.v)}</span>${n > 1 ? `<span class="qt">×${ar(n)}</span>` : ''}<span class="nm">${x.sn}</span>${sold ? `<span class="gone" style="--tc:${by == null ? '#6B5145' : team(by).color}">${by == null ? 'انباع' : esc(team(by).name)}</span>` : ''}</button>`;
  }
  // ما انباع في الجولة نفسها يبقى مكانه عليه اسم من شراه، ثم ينشال مع الجولة الجديدة
  const listed = (l) => l.filter((x) => x.id in G.mkt && (G.mkt[x.id] > 0 || x.id in gone)).map((x) => x.id);
  function renderMarket() {
    const gl = listed(D.GEAR), sl = listed(D.STOCK); $('#souq').dataset.tab = tab; $$('.tab').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
    $('#fns').innerHTML = Object.keys(D.FN).map((f) => `<button type="button" class="fn f-${f}" data-fn="${f}" aria-pressed="${fn === f}">${D.FN[f]}</button>`).join('');
    $('#gearGrid').innerHTML = gl.map(cell).join(''); $('#stockGrid').innerHTML = sl.map(cell).join(''); fit(); if (!$('#call').textContent) call('any');
  }
  // حجم البطاقة: أكبر رسمة ممكنة والسوق كله ظاهر بلا تمرير (شاشات العرض)
  function fit() {
    if (!matchMedia('(min-width:900px) and (min-height:620px)').matches) return; const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    ['#gearGrid', '#stockGrid'].forEach((s) => { const g = $(s), n = g.children.length, gap = 0.375 * rem, w = g.clientWidth - rem, h = g.clientHeight - 0.875 * rem; if (!n || h < 50) return; let bc = 1, bv = 0; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), cw = (w - gap * (c - 1)) / c, ch = (h - gap * (r - 1)) / r, v = Math.min(cw * 0.9, ch - 1.35 * rem, 11 * rem); if (v > bv + 0.5) { bv = v; bc = c; } } g.style.setProperty('--cols', bc); const cw = (w - gap * (bc - 1)) / bc; g.style.setProperty('--fs', `${Math.max(0.72 * rem, Math.min(1.15 * rem, cw * 0.145)).toFixed(1)}px`); });
  }
  const canv = (c) => { const r = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = Math.max(40, Math.round(r.width * q)), h = Math.max(24, Math.round(r.height * q)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d'); };
  function renderTeams(fx = {}) {
    const box = $('#teams'), n = G.teams.length; box.dataset.n = n; box.style.setProperty('--n', n);
    box.innerHTML = G.teams.map((t, i) => { const v = fx.score && fx.score[i] != null ? fx.score[i] : t.score, m = fx.money && fx.money[i] != null ? fx.money[i] : t.money, on = R.FN.filter((f) => t.items.some((id) => D.BY[id].k === 'g' && D.BY[id].fn.includes(f))); return `<button type="button" class="team${i === (fx.turn == null ? G.turn : fx.turn) ? ' turn' : ''}" data-i="${i}" data-snd="tap" style="--tc:${t.color}" aria-label="${esc(t.name)}: ${ar(v)} نقطة، ومعهم ${ar(m)} ريال. اضغط للتعديل"><span class="tx"><span class="nm">${esc(t.name)}</span><span class="pts"><span class="sc">${sc(v)}</span><small>نقطة</small></span><span class="mo">${sc(m)} ريال</span><span class="cov" title="${R.FN.map((f) => D.FN[f]).join('، ')}">${R.FN.map((f) => `<i class="f-${f}${on.includes(f) ? ' on' : ''}"></i>`).join('')}</span></span><canvas></canvas></button>`; }).join('');
    G.teams.forEach((_, i) => paintCamp(i));
  }
  async function paintCamp(i, enter, items) { const g = G, l = items || team(i).items; if (!enter) await C.load(l, G.zain); if (G !== g) return; const c = $(`.team[data-i="${i}"] canvas`); if (!c) return; const x = canv(c); C.draw(x, c.width, c.height, { items: l, z: G.zain, enter, t: performance.now() / 1000, night: Math.min(0.85, G.round / R.TURNS), quiet: false }); }

  // ---------- الدلّال ----------
  let ci = 0; function call(k) { const e = $('#call'); if (!e) return; const l = CALL[k] || CALL.any; e.textContent = l[ci++ % l.length]; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }
  $('#dallal').innerHTML = K.svg('man', K.man('dallal', { mood: 'shout', pose: 'call' }));
  setInterval(() => { if (!document.hidden && at('screen-game') && !sel && !busy) { const l = G ? D.STOCK.filter((x) => G.mkt[x.id] > 0) : []; call(l.length && Math.random() < 0.6 ? pick(l).br : 'any'); } }, 8000);

  // ---------- سؤال قبل الدور ----------
  function askQuestion() {
    if (!Q) { R.answered(G, true); store.set(LEFT_KEY, G.time); save(); render(); return; } if (Q.isOpen()) return; const t = team(G.turn), key = `${G.round}-${G.k}`;
    Q.ask({
      settings: G.qset, team: { name: t.name, color: t.color }, cover: true, rightText: `السوق لكم، ومعكم ${ar(R.TIME)} ثانية`, wrongText: `السوق لكم، بس ${ar(R.SHORT)} ثانية`, sounds: { right: () => S.right(), wrong: () => S.wrong(), tick: () => S.tongue(0, 0.15), open: () => ui('card') },
      onDone(r) { if (!G || G.phase !== 'ask' || key !== `${G.round}-${G.k}`) return; snap(); R.answered(G, r === 'right'); store.set(LEFT_KEY, G.time); save(); render(); }
    });
  }

  // ---------- الوقت ----------
  const leftSaved = () => { const v = +store.get(LEFT_KEY, G.time); return v >= 0 && v <= G.time ? v : G.time; };
  let ck = 0; function stopClock() { clearInterval(ck); ck = 0; }
  function paintClock(s) { const e = $('#clock'), n = Math.ceil(s); e.style.setProperty('--p', Math.max(0, s / G.time).toFixed(4)); e.classList.toggle('low', n <= 5 && n > 0); e.classList.toggle('end', n <= 0); $('span', e).textContent = n > 0 ? ar(n) : 'خلص!'; const p = $('#passBtn'); p.classList.toggle('due', n <= 0); p.textContent = n <= 0 ? 'مرّر الدور' : 'نمرّر'; }
  function runClock() {
    stopClock(); if (!G || G.phase !== 'pick' || !at('screen-game')) return; let left = leftSaved(); const end = performance.now() + left * 1000; paintClock(left); if (left <= 0) return;
    ck = setInterval(() => { const s = Math.max(0, (end - performance.now()) / 1000), n = Math.ceil(s); if (n !== left) { left = n; store.set(LEFT_KEY, n); if (n > 0 && n <= 5) S.tongue(0, 0.2); if (n <= 0) { stopClock(); ui('lid', { vol: 0.9 }); } } paintClock(s); }, 100);
  }

  // =========================================================
  // العرض والشراء
  // =========================================================
  function openOffer(id) {
    if (busy || !G || G.phase !== 'pick') return; const x = D.BY[id], t = team(G.turn); if (!(G.mkt[id] > 0)) return;
    if (t.items.includes(id)) { toast('عندكم واحد منه، خذوا شي ثاني'); return; } if (x.p > t.money) { toast(`يبي لكم ${rials(x.p - t.money)} زيادة`); return; }
    sel = id; const st = x.k === 's', mates = st ? [] : R.mates(id), have = mates.filter((m) => t.items.includes(m)), av = mates.filter((m) => G.mkt[m] > 0 && !have.includes(m)), o = $('#offer');
    const line = have.length ? `يكمّل اللي عندكم: ${have.map((m) => D.BY[m].sn).slice(0, 2).join(' و')}` : av.length ? `يزين مع: ${av.map((m) => D.BY[m].sn).slice(0, 3).join('، ')}` : '';
    const tx = st ? (x.br === 'zain' ? 'لها درجة زين مخفية. دققوا في الراس والرقبة والبرطم والسنام والوقفة.' : 'اللي عنده شبك وعلف وماء ياخذ زيادة عليه في التقييم.') : x.tip;
    o.innerHTML = `<div class="offer-card" role="dialog" aria-label="${x.n}"><div class="offer-pic">${st ? `<p class="call in">${pick(CALL[x.br])}</p>` : ''}${K.pic(id, G.zain, '', 1)}</div><div class="offer-tx"><h3>${x.n}</h3><div class="tags">${st ? `<span class="fn f-stock">${D.BR[x.br]}</span>` : x.fn.map((f) => `<span class="fn f-${f}">${D.FN[f]}</span>`).join('')}</div>${tx ? `<p>${tx}</p>` : ''}${line ? `<p>${line}</p>` : ''}<div class="big"><span class="c">${rials(x.p)}</span><span class="v">${sgn(x.v)} نقطة</span></div><p>يبقى معكم ${rials(t.money - x.p)}</p><div class="offer-act"><button type="button" class="btn btn-primary" data-a="buy" data-snd="tap">اشترينا!</button><button type="button" class="btn" data-a="back" data-snd="back">نرجع للسوق</button></div></div></div>`;
    o.hidden = false; $('[data-a="buy"]', o).focus({ preventScroll: true }); if (st) { call(x.br); own(x.br === 'camel' || x.br === 'zain' ? 'camel' : x.br === 'ardi' ? 'goat' : 'sheep', { vol: 0.7 }); }
  }
  function closeOffer() { sel = null; const o = $('#offer'); if (o) { o.hidden = true; o.innerHTML = ''; } }
  $('#offer').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (busy) return; if (b && b.dataset.a === 'buy') buy(sel); else if (b || e.target.id === 'offer') closeOffer(); });
  $('#souq').addEventListener('click', (e) => { const i = e.target.closest('.it'), f = e.target.closest('[data-fn]'), t = e.target.closest('.tab'); if (i) openOffer(i.dataset.id); else if (f && !f.closest('.offer')) { fn = fn === f.dataset.fn ? '' : f.dataset.fn; renderMarket(); } else if (t) { tab = t.dataset.tab; renderMarket(); } });

  // يُحسب الشراء والدور التالي فورًا ويُحفظ، ثم تُعرض الحركة: تحديث الصفحة وسطها ما يضيّع شي ولا يكرر الشراء
  async function buy(id) {
    if (busy || !id || !R.canBuy(G, id)) return; busy = true; stopClock(); snap(); const i = G.turn, t = team(i), x = D.BY[id], s0 = t.score, m0 = t.money, rd = G.round, src = $('.offer-pic .ka'), from = src ? src.getBoundingClientRect() : null, before = t.items.slice();
    R.buy(G, id); if (!(G.mkt[id] > 0)) gone[id] = i; R.next(G); store.set(LEFT_KEY, G.time); save(); $('#undoBtn').disabled = true; $('#passBtn').disabled = true; own('coins', { vol: 0.8 });
    const live = G; closeOffer(); const c = $(`.it[data-id="${id}"]`); if (c) { const tmp = document.createElement('div'); tmp.innerHTML = cell(id); if (gone[id] === i) c.replaceWith(tmp.firstChild); } $$('.it').forEach((b) => { b.disabled = true; });
    toast(say(BUY, i)); const tile = $(`.team[data-i="${i}"]`); if (innerWidth < 900 && tile) tile.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(innerWidth < 900 ? 380 : 60); await C.load(t.items, G.zain); if (G !== live) return;
    if (from && tile && !reduced()) await fly(id, from, tile.getBoundingClientRect(), x.k === 's'); if (G !== live) return;
    own(x.k === 's' ? 'step' : 'drop', { vol: 0.9 }); count($('.sc', tile), s0, t.score, sc); count($('.mo', tile), m0, t.money, (v) => `${sc(v)} ريال`); tile.classList.add('pop'); plus(tile, x.v);
    await enterCamp(i, id, before.concat(id), x.k === 's' ? 1500 : 1000); if (G !== live) return; await wait(260); if (G !== live) return; busy = false; after(rd);
  }
  async function pass() { if (busy || !G || G.phase !== 'pick') return; closeOffer(); snap(); const i = G.turn, rd = G.round; R.next(G); store.set(LEFT_KEY, G.time); save(); toast(say(PASS, i)); after(rd); }
  function after(rd) {
    if (G.phase === 'judge') { toMakhyam(); return; } if (G.round !== rd) { gone = {}; toast(G.round === R.TURNS - 1 ? 'آخر جولة! لا يفوتكم شي' : `الجولة ${nth[G.round]}… يبدأ ${team(G.turn).name}`); ui('slide', { vol: 0.5 }); }
    if (G.skip.length) toast(`تجاوزنا ${G.skip.map((k) => team(k).name).join(' و')}: ما بقي شي على قد فلوسهم`); render(); if (innerWidth < 900) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function fly(id, a, b, stock) {
    const e = document.createElement('div'); e.className = 'fly'; e.innerHTML = K.pic(id, G.zain); $('#fxLayer').append(e); const w = e.offsetWidth, k0 = Math.min(3, a.width / w), x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - w / 2, x1 = b.left + b.width * (stock ? 0.85 : 0.4) - w / 2, y1 = b.top + b.height * 0.55 - w / 2, my = Math.min(y0, y1) - 90;
    return new Promise((res) => { const an = e.animate([{ transform: `translate(${x0}px,${y0}px) scale(${k0})` }, { transform: `translate(${(x0 + x1) / 2}px,${my}px) scale(${(k0 + 0.5) / 2})`, offset: 0.45 }, { transform: `translate(${x1}px,${y1}px) scale(.42)`, opacity: 1, offset: 0.92 }, { transform: `translate(${x1}px,${y1 + 8}px) scale(.38)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.45,0,.3,1)' }); const f = () => { e.remove(); res(); }; an.onfinish = f; setTimeout(f, 1000); });
  }
  const count = (e, a, b, f) => { if (!e) return; const t0 = performance.now(), d = reduced() ? 1 : 700, g = (t) => { if (!e.isConnected) return; const p = Math.min(1, (t - t0) / d); e.textContent = f(Math.round((a + (b - a) * out(p)) / 5) * 5); if (p < 1) requestAnimationFrame(g); else e.textContent = f(b); }; requestAnimationFrame(g); };
  function plus(tile, v) { if (reduced()) return; const r = tile.getBoundingClientRect(), e = document.createElement('div'); e.className = 'fly-pt'; e.textContent = sgn(v); $('#fxLayer').append(e); const X = r.left + r.width / 2 - 30, Y = r.top; e.animate([{ transform: `translate(${X}px,${Y + 20}px) scale(.5)`, opacity: 0 }, { transform: `translate(${X}px,${Y - 26}px) scale(1.15)`, opacity: 1, offset: 0.25 }, { transform: `translate(${X}px,${Y - 34}px)`, opacity: 1, offset: 0.75 }, { transform: `translate(${X}px,${Y - 64}px)`, opacity: 0 }], { duration: 1250, easing: 'ease-out' }).onfinish = () => e.remove(); setTimeout(() => e.remove(), 1600); }
  function enterCamp(i, id, items, ms) { if (reduced()) { paintCamp(i); return Promise.resolve(); } return new Promise((res) => { const t0 = performance.now(), live = G; let done = false; const end = () => { if (!done) { done = true; res(); } }, f = (t) => { if (G !== live || done) { end(); return; } const k = Math.min(1, (t - t0) / ms); paintCamp(i, { id, k }, items); if (k < 1) requestAnimationFrame(f); else end(); }; requestAnimationFrame(f); setTimeout(end, ms + 700); }); }
  $('#passBtn').addEventListener('click', pass);

  // =========================================================
  // أبو صالح يمر على المخيمات
  // =========================================================
  const J = { raf: 0, t: 0, x: -60, to: 290, mood: 'happy', pose: 'stand', hop: 0 }, SPOT = { system: 288, ask: 304, gear: 272, stock: 312, wish: 292, thrift: 278 };
  const manImg = (m, p) => K.img(`saleh-${m}-${p}`, 'man', K.man('saleh', { mood: m, pose: p }), 300);
  [['happy', 'stand'], ['talk', 'point'], ['think', 'stand'], ['sip', 'cup'], ['wow', 'wave'], ['sad', 'stand']].forEach(([m, p]) => manImg(m, p));
  function toMakhyam() { gone = {}; show('screen-judge'); save(); startJudge(); own('horn', { vol: 0.8 }); }
  function startJudge() { const j = G.j; if (j.at >= G.teams.length) { finish(); return; } if (!j.r[j.at]) j.r[j.at] = G.human ? {} : R.judgeOf(G, j.at); J.x = -60; J.to = 290; J.mood = 'happy'; J.pose = 'stand'; C.load(team(j.at).items, G.zain); renderJudge(); loopJudge(); if (!G.human) { clearTimeout(J.t); J.t = setTimeout(stepJudge, reduced() ? 400 : 1700); } }
  function stopJudge() { clearTimeout(J.t); cancelAnimationFrame(J.raf); J.raf = 0; }
  const facts = () => R.reasons(team(G.j.at).items, G.req, G.zain, team(G.j.at).money, num), CUP = ['ولا فنجال', 'فنجال', 'فنجالين', '٣ فناجيل', '٤ فناجيل', '٥ فناجيل'];
  function renderJudge() {
    const j = G.j, i = j.at, e = j.r[i], w = facts(), h = G.human, all = h ? R.BANDS.every((b) => e[b.id] != null) : j.step >= R.BANDS.length, last = i === G.teams.length - 1;
    $('#jPill').textContent = `المخيم ${ar(i + 1)} من ${ar(G.teams.length)}`; $('#jBanner').style.setProperty('--tc', team(i).color); $('#jBanner').innerHTML = `أبو صالح في مخيم <b>${nm(i)}</b>`; $('#undoBtn').disabled = !hist.length || busy;
    $('#jl').innerHTML = R.BANDS.map((b, k) => { const on = h ? e[b.id] != null : k < j.step, v = on ? e[b.id] : 0, f = w[b.id]; return `<li class="${on || h ? 'on' : ''}${!h && k === j.step - 1 && !all ? ' now' : ''}" data-b="${b.id}"><span>${b.n}</span><span class="pt">${on ? `${ar(v)} <small>من ${ar(b.max)}</small>` : `<small>من ${ar(b.max)}</small>`}</span>${h ? `<span class="fact">${[f.ok, f.no].filter(Boolean).join('. ')}</span><span class="cups">${[0, 1, 2, 3, 4, 5].map((n) => `<button type="button" class="cup" data-n="${n}" data-snd="tap" aria-pressed="${!!(e.c && e.c[b.id] === n)}" aria-label="${CUP[n]}">${ar(n)}</button>`).join('')}</span>` : `<span class="mt"><i style="--w:${on ? v / b.max : 0}"></i></span>`}</li>`; }).join('');
    const n = $('#jNext'); n.textContent = all ? (last ? 'ورّني النتيجة' : `يلا لمخيم ${team(i + 1).name}`) : h ? 'قيّموا كل البنود بالفناجيل' : 'البند اللي بعده'; n.disabled = h && !all;
    if (h) speak(all ? closing() : '', 'قيّموا بالفناجيل، من ٠ إلى ٥'); else if (all) speak(closing()); else if (!j.step) speak('', `السلام عليكم يا ${team(i).name}! خلونا نشوف وش سوّيتوا…`); else { const b = R.BANDS[j.step - 1]; speak(w[b.id]); }
  }
  // أجمل ما في المخيم وما نقصه: أعلى بند وأقل بند بالنسبة لحدّه
  function closing() { const e = G.j.r[G.j.at], w = facts(), l = R.BANDS.map((b) => ({ b, q: (e[b.id] || 0) / b.max })), hi = l.filter((o) => w[o.b.id].ok).sort((a, b) => b.q - a.q)[0], lo = l.filter((o) => w[o.b.id].no && o !== hi).sort((a, b) => a.q - b.q)[0]; return { ok: hi ? `أزين ما عندكم: ${w[hi.b.id].ok}` : 'نيتكم زينة، والجايات أكثر', no: lo && lo.q < 1 ? `واللي نقصكم: ${w[lo.b.id].no}` : '' }; }
  function speak(o, plain) { const e = $('#jsay'), t = plain && !o ? esc(plain) : [o.ok ? esc(o.ok) : '', o.no ? `<span class="x">${esc(o.no)}</span>` : ''].join(''); e.innerHTML = t; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }
  function stepJudge() {
    clearTimeout(J.t); if (!G || G.over || G.human || G.phase !== 'judge' || !at('screen-judge')) return; const j = G.j; if (j.step >= R.BANDS.length) return; j.step++; save(); const b = R.BANDS[j.step - 1], q = j.r[j.at][b.id] / b.max; J.to = SPOT[b.id]; [J.mood, J.pose] = q >= 0.95 ? (b.id === 'wish' ? ['wow', 'wave'] : ['sip', 'cup']) : q >= 0.5 ? ['talk', 'point'] : q > 0 ? ['think', 'stand'] : ['sad', 'stand'];
    renderJudge(); if (q >= 0.5) ui('cup', { vol: 0.7, rate: 0.9 + q * 0.3 }); else ui('tap2', { vol: 0.6, rate: 0.8 }); if (b.id === 'wish' && q) S.cheer(); own('step', { vol: 0.35 }); J.t = setTimeout(j.step < R.BANDS.length ? stepJudge : () => { J.mood = 'happy'; J.pose = 'cup'; J.to = 290; renderJudge(); }, reduced() ? 900 : j.step < R.BANDS.length ? 3300 : 3000);
  }
  function nextCamp() {
    const j = G.j; clearTimeout(J.t); if (!G.human && j.step < R.BANDS.length) { stepJudge(); return; } snap(); j.at++; j.step = 0; if (j.at >= G.teams.length) { finish(); return; } startJudge(); save(); own('step', { vol: 0.8 }); if (innerWidth < 900) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('#jNext').addEventListener('click', () => { if (!busy && G && G.phase === 'judge') nextCamp(); });
  $('#jl').addEventListener('click', (ev) => { const c = ev.target.closest('.cup'); if (!c || !G || !G.human) return; const b = c.closest('li').dataset.b, e = G.j.r[G.j.at], n = +c.dataset.n; e.c = e.c || {}; e.c[b] = n; e[b] = R.cups(b, n); J.to = SPOT[b]; [J.mood, J.pose] = n >= 4 ? ['sip', 'cup'] : n >= 2 ? ['talk', 'point'] : ['think', 'stand']; save(); const y = $('.jpanel').scrollTop; renderJudge(); $('.jpanel').scrollTop = y; });
  function loopJudge() {
    cancelAnimationFrame(J.raf); let last = 0; const c = $('#jcv'), still = reduced(), f = (t) => {
      if (!still) J.raf = requestAnimationFrame(f); if (document.hidden || !at('screen-judge') || !G || !G.j || (!still && t - last < 33)) return; const dt = Math.min(0.1, (t - last) / 1000); last = t; const i = Math.min(G.j.at, G.teams.length - 1), x = canv(c), s = t / 1000, d = J.to - J.x, step = Math.min(Math.abs(d), 190 * dt), mv = !still && Math.abs(d) > 1; J.x = still ? J.to : J.x + Math.sign(d) * step;
      const v = C.draw(x, c.width, c.height, { items: team(i).items, z: G.zain, t: s, night: 0.62 }); x.save(); x.translate(v.x0, v.y0); x.scale(v.s, v.s); const m = manImg(mv ? 'happy' : J.mood, mv ? 'stand' : J.pose), k = 0.56; x.translate(J.x, 243 - (mv ? Math.abs(Math.sin(s * 9)) * 3 : 0)); if (mv) x.rotate(Math.sin(s * 9) * 0.03); K.put(x, m, 0, -136 * k, k); x.restore();
    }; if (still) { C.load(team(G.j.at).items, G.zain).then(() => manImg(J.mood, J.pose).p).then(() => f(performance.now())); } else J.raf = requestAnimationFrame(f);
  }

  // =========================================================
  // النهاية
  // =========================================================
  function finish() {
    G.teams.forEach((_, i) => { const e = G.j.r[i]; if (!e || R.BANDS.some((b) => e[b.id] == null)) G.j.r[i] = Object.assign(R.judgeOf(G, i), e || {}); });
    G.over = true; G.phase = 'over'; stopClock(); stopJudge(); store.del(SAVE_KEY); store.del(LEFT_KEY); if (Q && Q.isOpen()) Q.close();
    const tot = G.teams.map((_, i) => R.total(G, i)), rank = G.teams.map((t, i) => ({ t, i, s: tot[i] })).sort((a, b) => b.s - a.s || a.i - b.i), top = rank[0].s, W = rank.filter((r) => r.s === top), tie = W.length > 1, v = $('#screen-victory'); v.style.setProperty('--tc', tie ? 'var(--accent)' : W[0].t.color);
    $('#victoryKicker').textContent = tie ? 'راس براس! أبو صالح يكشت معهم كلهم' : 'أبو صالح يكشت الليلة مع'; $('#winnerName').textContent = W.map((w) => w.t.name).join(' و'); $('#winnerText').textContent = tie ? `كل واحد بـ${sc(top)} نقطة… ما أحد غلب أحد!` : `${sc(top)} نقطة. كفو والله، تستاهلون!`;
    if (!W.some((w) => w.t.items.length)) { $('#victoryKicker').textContent = 'أفا!'; $('#winnerName').textContent = 'ولا مخيم!؟'; $('#winnerText').textContent = 'أبو صالح رجع بيته… نعيدها؟'; }
    let place = 0, prev = null; $('#finalBoard').innerHTML = rank.map((r, k) => { if (r.s !== prev) { place = k + 1; prev = r.s; } return `<li class="${place === 1 ? 'first' : ''}" style="--tc:${r.t.color}"><span class="rk">${ar(place)}</span><span>${esc(r.t.name)}</span><span class="sc">${sc(r.s)}</span><span class="sm">الشراء ${sc(r.t.score)}، وتقييم أبو صالح ${ar(R.sum(G.j.r[r.i]))}<br>${R.BANDS.map((b) => `${b.n} ${ar(G.j.r[r.i][b.id])}`).join('، ')}</span></li>`; }).join('');
    const A = R.ask(G.req), z = D.STOCK.filter((x) => x.br === 'zain' && x.id in G.mkt).sort((a, b) => G.zain[b.id].d - G.zain[a.id].d); $('#secret').innerHTML = `<h2>أسرار أبو صالح</h2><ul><li>أمنيته كانت: <b>«${A.wish.n}»</b></li>${z.map((x) => { const o = G.teams.find((t) => t.items.includes(x.id)); return `<li>زين <b>${x.n}</b>: ${ar(G.zain[x.id].d)} من ${ar(10)}، ${o ? `عند ${esc(o.name)}` : 'ما أحد شراها'}</li>`; }).join('')}</ul>`;
    show('screen-victory'); const w = W[0].t; win.items = w.items; C.load(w.items, G.zain).then(() => drawWin(1.2));
    const cheer = (r) => { if (r === 'off' && w.items.length) S.winner(); };
    if (window.AtharFinale && w.items.length) AtharFinale.play({ list: rank.map((r) => ({ name: r.t.name, color: r.t.color, pts: r.s, text: `${sc(r.s)} نقطة`, items: r.t.items.slice(), z: G.zain })), team: true, again: '#againBtn' }).then(cheer); else cheer('off');
  }

  // ---------- صورة البطل وصورة الفائز ----------
  const HERO = ['byt', 'sadu', 'marka', 'samr', 'dallah', 'fanous', 'naimi3', 'wadha'], HZ = { wadha: { d: 9, t: [2, 2, 1, 2, 2] } }, win = { items: [] }, sitImg = K.img('saleh-sit', 'sit', K.sitting('saleh'), 340), truckImg = K.img('truck', 'truck', K.truck(), 620);
  function stage(c, items, z, t, nightK) { const x = c.getContext('2d'), v = C.draw(x, c.width, c.height, { items, z, t, night: nightK, quiet: true }); x.save(); x.translate(v.x0, v.y0); x.scale(v.s, v.s); return x; }
  function drawHero(t) { const x = stage($('#hero'), HERO, HZ, t, 0.1 + 0.1 * Math.sin(t * 0.3)); K.put(x, sitImg, 196, 222 - 92 * 0.56 + Math.sin(t * 1.8) * 0.5, 0.56); x.restore(); }
  function drawWin(t) { const c = $('#winCv'), x = stage(c, win.items, G ? G.zain : null, t, 0.6); K.put(x, truckImg, 246, 160 - 138 * 0.42, 0.42); K.put(x, sitImg, 206, 232 - 92 * 0.6 + Math.sin(t * 1.8) * 0.5, 0.6); x.restore(); }
  let lt = 0; requestAnimationFrame(function f(now) { requestAnimationFrame(f); if (document.hidden || reduced() || now - lt < 50) return; if (at('screen-setup')) { lt = now; if (scrollY < 480) drawHero(now / 1000); } else if (at('screen-victory')) { lt = now; if (scrollY < 520 && !document.querySelector('.fin')) drawWin(now / 1000); } });

  // =========================================================
  // التراجع والتعديل
  // =========================================================
  function undo() {
    if (busy) return; if (!hist.length) { toast('ما فيه شي نتراجع عنه!'); return; }
    // بعد ما ينكشف شي من التقييم ما نرجع للسوق: الأمنية ودرجات الزين صارت معروفة
    const old = JSON.parse(hist[hist.length - 1]); if (G.phase === 'judge' && old.phase !== 'judge' && (G.j.at > 0 || G.j.step > 0 || (G.human && Object.keys(G.j.r[0] || {}).length))) { toast('السوق سكّر، والتقييم بدأ'); return; }
    if (Q && Q.isOpen()) Q.close(); hist.pop(); closeOffer(); G = old; gone = {}; store.set(LEFT_KEY, G.time); save();
    if (G.phase === 'judge') { stopJudge(); startJudge(); toast('رجعنا للمخيم اللي قبل'); } else { if (!at('screen-game')) show('screen-game'); toast('رجّعنا الحركة… ولا كأن شي صار'); render(); }
  }
  $('#undoBtn').addEventListener('click', undo);
  let editing = -1; const int = (id) => parseInt($(id).value, 10);
  $('#teams').addEventListener('click', (e) => { const b = e.target.closest('.team'); if (!b || busy) return; editing = +b.dataset.i; const t = team(editing); $('#editName').value = t.name; $('#editScore').value = t.score; $('#editMoney').value = t.money; $('#editModal').hidden = false; });
  $('#editModal').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) { const i = $('#' + b.dataset.for); i.value = (parseInt(i.value, 10) || 0) + +b.dataset.d; } });
  $('#editSave').addEventListener('click', () => { if (editing < 0) return; const v = int('#editScore'), m = int('#editMoney'); snap(); const t = team(editing); t.name = $('#editName').value.trim() || t.name; if (Number.isFinite(v)) t.score = Math.max(-9999, Math.min(9999, v)); if (Number.isFinite(m)) t.money = Math.max(0, Math.min(99999, m)); $('#editModal').hidden = true; closeOffer(); save(); renderBar(); renderMarket(); renderTeams(); $('#undoBtn').disabled = false; });
  $('#editCancel').addEventListener('click', () => { $('#editModal').hidden = true; });

  // =========================================================
  // التشغيل
  // =========================================================
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
  const sb = $('#soundBtn'), syncSnd = () => sb.setAttribute('aria-pressed', String(S.on)); sb.addEventListener('click', () => { S.toggle(); syncSnd(); toast(S.on ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم'); }); syncSnd();
  $('#startBtn').addEventListener('click', () => { if (store.get(SAVE_KEY, null) && !$('#resumeCard').hidden) confirmBox({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'الكشتة الحالية بتروح عليكم.', yes: 'إيه، من جديد', no: 'لا، هوّنت' }, () => newGame()); else newGame(); });
  $('#resumeBtn').addEventListener('click', resume); $('#discardBtn').addEventListener('click', () => { store.del(SAVE_KEY); renderResume(); });
  $('#endBtn').addEventListener('click', () => { if (!busy) confirmBox({ title: 'خلاص، نوقف هنا؟', text: 'أبو صالح بيقيّم المخيمات على اللي شريتوه لين الحين.', yes: 'إيه، خلّصنا', no: 'لا، كمّلوا' }, () => { if (busy || !G || G.phase === 'judge') return; if (Q && Q.isOpen()) Q.close(); snap(); G.phase = 'judge'; G.j = { at: 0, step: 0, r: G.teams.map(() => null) }; toMakhyam(); }); });
  $('#jEnd').addEventListener('click', () => confirmBox({ title: 'نروح للنتيجة على طول؟', text: G.human ? 'البنود اللي ما قيّمتوها يحسبها أبو صالح نفسه.' : 'أبو صالح بيكمّل حسابه لباقي المخيمات.', yes: 'إيه، علّن الفائز', no: 'لا، كمّلوا' }, () => { if (G && G.phase === 'judge') finish(); }));
  $('#againBtn').addEventListener('click', () => newGame(true)); $('#resetBtn').addEventListener('click', () => { renderSetup(); renderResume(); show('screen-setup'); });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!G || G.over || busy || !at('screen-game')) return; fit(); G.teams.forEach((_, i) => paintCamp(i)); }, 140); });

  setTheme(document.documentElement.dataset.theme); Promise.all([C.load(HERO, HZ), sitImg.p, truckImg.p]).then(() => drawHero(1));
  if (Q) quiz = Q.settingsUI($('#quizBox'), { game: 'kashta', def: 'none', sources: ['none', 'diwan', 'host'], labels: { none: { t: 'بدون أسئلة', s: 'الأصلية' } } }); renderSetup(); renderResume();
  // للاختبار الآلي فقط: قراءة الحالة
  window.__kashta = { get G() { return G; }, get busy() { return busy; }, set G(g) { G = g; save(); if (G.phase === 'judge') { show('screen-judge'); startJudge(); } else { show('screen-game'); render(); } } };
})();
