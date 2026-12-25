/* =========================================================
   أعلام الدول | أثَر للألعاب
   - من ٢ إلى ٦ فرق، و١٢ أو ٢٤ أو ٣٦ علمًا من القائمة المعتمدة (flags.js)
   - القواعد في rules.js، ورسم الساحة والرفرفة وحركة العلم بين السواري في saha.js
   - المقدّم يحكم صح أو غلط، ويرى الاسم بالضغط المطوّل فقط
   - سؤال قبل الدور (اختياري): الغلط يقصّر وقت العلم إلى ٨ ثوانٍ
   - تراجع، وتعديل نقاط وأسماء، وحفظ تلقائي للمتابعة
   ========================================================= */
(() => {
  'use strict';
  const D = window.AalamFlags, R = window.AalamRules, V = window.Saha, Q = window.AtharQuiz || null, F = window.AtharFeel || null;
  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, sigh() {}, cheer() {}, right() {}, wrong() {}, winner() {}, whoosh() {} };
  const COLORS = ['#E8554E', '#E59A1C', '#1FA971', '#8257E5', '#E0559B', '#0FA3B1'], DEF_NAMES = ['النماء', 'الإخاء', 'العطاء', 'الوفاء', 'الرواد', 'الفرسان'];
  const THEMES = ['saha', 'light', 'navy', 'blue'], ATHAR_THEMES = ['light', 'navy', 'blue'];
  const THEME_KEY = 'athar-aalam-theme', CFG_KEY = 'athar-aalam-cfg', SAVE_KEY = 'athar-aalam-save';

  // ---------- أدوات ----------
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  // الأرقام بإشارتها معزولة حتى لا تنقلب داخل النص العربي
  const sgn = (n) => `\u2066${n > 0 ? '+' : n < 0 ? '−' : ''}${ar(Math.abs(n))}\u2069`, sc = (n) => `\u2066${n < 0 ? '−' : ''}${ar(Math.abs(n))}\u2069`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } } };
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 60) : ms));
  const own = (n, o) => { if (F) F.play('../../../aalam/sounds/' + n, o); }, ui = (n, o) => { if (F) F.play(n, o); };
  const pick = (l) => l[Math.floor(Math.random() * l.length)];


  // ---------- العبارات ----------
  const YES = ['كفو يا {ف}!', 'يا سلام عليكم يا {ف}!', 'ضربة معلّم يا {ف}!', 'ما شاء الله عليكم يا {ف}!', 'عداكم العيب يا {ف}!', 'هذا الشغل يا {ف}!'], NO = ['معليش، الجايات أكثر', 'مو هي هالمرة', 'قريبة… بس مو هي'], SAY = ['وش هالدولة؟', 'علم مين هذا؟', 'هذا علم أي دولة؟'];
  const flagsWord = (n) => (n === 1 ? 'علم واحد' : n === 2 ? 'علمان' : n < 11 ? `${ar(n)} أعلام` : `${ar(n)} علمًا`), secs = (n) => (n < 11 ? `${ar(n)} ثوانٍ` : `${ar(n)} ثانية`);

  // =========================================================
  // الحالة
  // =========================================================
  const GR = Object.keys(D.GROUPS), cfg = Object.assign({ teams: 4, names: DEF_NAMES.slice(), n: 24, groups: GR.slice(), twins: false }, store.get(CFG_KEY, {}) || {});
  cfg.teams = Math.min(6, Math.max(2, +cfg.teams || 4)); if (!Array.isArray(cfg.names)) cfg.names = []; while (cfg.names.length < 6) cfg.names.push(DEF_NAMES[cfg.names.length]);
  cfg.groups = Array.isArray(cfg.groups) ? GR.filter((g) => cfg.groups.includes(g)) : GR.slice(); if (!R.sizesFor(cfg.groups, cfg.twins).length) { cfg.groups = GR.slice(); } if (!R.SIZES.includes(+cfg.n)) cfg.n = 24;
  let G = null, hist = [], busy = false, quiz = null, seen = false, say = pick(SAY);
  const saveCfg = () => store.set(CFG_KEY, cfg), save = () => { if (G && !G.over) store.set(SAVE_KEY, { G, hist: hist.slice(-24), seen }); };
  const snap = () => { hist.push(JSON.stringify(G)); if (hist.length > 90) hist.shift(); };
  const team = (i) => G.teams[i], nm = (i) => esc(team(i).name), flag = (i) => D.BY[G.flags[i].c];

  // =========================================================
  // واجهة عامة
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'saha'; document.documentElement.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); if (ATHAR_THEMES.includes(t)) localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#DCE5D6';
  }
  function show(id) { V.on = id === 'screen-game'; if (id !== 'screen-game') stopClock(); $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id)); $('#undoBtn').hidden = id !== 'screen-game'; window.scrollTo(0, 0); }
  let toastT = 0; function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 2200); }
  let onYes = null;
  function confirmBox({ title, text, yes, no }, cb) { $('#confirmTitle').textContent = title; $('#confirmText').textContent = text || ''; $('#confirmYes').textContent = yes; $('#confirmNo').textContent = no; onYes = cb; $('#confirm').hidden = false; $('#confirmYes').focus(); }
  $('#confirmYes').addEventListener('click', () => { $('#confirm').hidden = true; const f = onYes; onYes = null; if (f) f(); });
  $('#confirmNo').addEventListener('click', () => { $('#confirm').hidden = true; onYes = null; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#confirm').hidden = true; $('#editModal').hidden = true; onYes = null; } });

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
    const count = (g) => D.LIST.filter((f) => f.g === g).length, ok = R.sizesFor(cfg.groups, cfg.twins); if (!ok.includes(cfg.n)) cfg.n = ok[ok.length - 1];
    $('#groupChips').innerHTML = GR.map((g) => `<button type="button" class="chip" data-g="${g}" aria-pressed="${cfg.groups.includes(g)}">${D.GROUPS[g]}<small>${flagsWord(count(g))}</small></button>`).join(''); $('#twinChip').setAttribute('aria-pressed', String(cfg.twins));
    $('#poolNote').textContent = `${flagsWord(R.pool(cfg.groups, cfg.twins).length)} تتبدل كل مباراة`;
    chips($('#sizeChips'), [{ v: 12, t: '١٢', s: 'على السريع' }, { v: 24, t: '٢٤', s: 'الأصلية' }, { v: 36, t: '٣٦', s: 'لأهل النفَس الطويل' }], cfg.n, (v) => { if (ok.includes(+v)) cfg.n = +v; }); $$('#sizeChips .chip').forEach((b) => { b.disabled = !ok.includes(+b.dataset.v); });
    $('#sizeNote').textContent = `تقريبًا ${{ 12: '٧', 24: '١٤', 36: '٢٠' }[cfg.n]} دقيقة.${ok.length < 3 ? ' الأحجام الأكبر تحتاج أقسامًا أكثر.' : ''}`;
  }
  // قسم أو متشابهات: ما يصح إلا ما يكفي لأصغر ساحة
  function setPool(groups, twins) { if (!R.sizesFor(groups, twins).length) { toast(twins ? 'المتشابهة تحتاج أقسامًا أكثر' : groups.length ? 'هالقسم لحاله ما يكفي، خلّوا معه غيره' : 'لازم قسم واحد على الأقل'); return; } cfg.groups = groups; cfg.twins = twins; saveCfg(); renderSetup(); }
  $('#groupChips').addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) { const g = b.dataset.g; setPool(GR.filter((x) => (x === g ? !cfg.groups.includes(g) : cfg.groups.includes(x))), cfg.twins); } });
  $('#twinChip').addEventListener('click', () => setPool(!cfg.twins && !R.sizesFor(cfg.groups, true).length ? GR.slice() : cfg.groups, !cfg.twins));
  $('#teamInputs').addEventListener('input', (e) => { cfg.names[+e.target.dataset.i] = e.target.value; saveCfg(); });

  // =========================================================
  // بدء المسابقة ومتابعتها
  // =========================================================
  function newGame(keep) {
    const qs = quiz ? quiz.get() : { src: 'none' }, src = keep && G ? G.teams : Array.from({ length: cfg.teams }, (_, i) => ({ name: (cfg.names[i] || '').trim() || DEF_NAMES[i], color: COLORS[i] })), o = keep && G ? { n: G.n, groups: G.groups, twins: G.twins } : { n: cfg.n, groups: cfg.groups, twins: cfg.twins };
    G = R.create(Object.assign({ teams: src, ask: qs.src !== 'none' }, o)); G.qset = qs; hist = []; seen = false; begin(); save(); own('flap', { vol: 0.8 });
  }
  function resume() { const d = store.get(SAVE_KEY, null); if (!d || !d.G) return; G = d.G; hist = d.hist || []; seen = !!d.seen; begin(); }
  function begin() { busy = false; V.hero = null; V.fly = null; V.dim = 0; V.load(G.flags.map((f) => f.c)); show('screen-game'); render(); }
  function renderResume() {
    const d = store.get(SAVE_KEY, null), g = d && d.G, ok = !!(g && !g.over && Array.isArray(g.flags)); $('#resumeCard').hidden = !ok;
    if (ok) $('#resumeText').textContent = `${g.teams.map((t) => t.name).join('، ')} · باقي ${flagsWord(R.up(g).length)}`;
  }

  // =========================================================
  // الرسم
  // =========================================================
  function render() {
    stopClock(); renderBar(); renderTeams(); $('#undoBtn').disabled = !hist.length || busy; const p = G.phase; say = SAY[G.turns % SAY.length];
    setPh(p === 'answer' ? 'answer' : p === 'result' ? 'done' : 'pick'); renderPlaza(); V.masts = G.teams.map((t) => ({ c: t.got.length ? G.flags[t.got[t.got.length - 1]].c : null, lv: 1 })); V.mastRects();
    if (p === 'answer') { V.show(G.cur, G.flags[G.cur].c); renderAnswer(); clock(leftSaved(), true); } else { V.hero = null; V.dim = p === 'result' ? 0.5 : 0; if (p === 'result') renderResult(false); else $('#panel').innerHTML = ''; }
    V.draw(); if (p === 'ask') askQuestion();
  }
  const setPh = (p) => { $('#field').dataset.ph = p; };
  function renderBar() {
    const n = R.up(G).length; $('#roundPill').textContent = n ? `باقي ${flagsWord(n)}` : 'خلصت الأعلام'; const b = $('#turnBanner'), t = `<b>${nm(G.turn)}</b>`; b.style.setProperty('--tc', team(G.turn).color);
    b.innerHTML = { ask: `سؤال قبل الدور على ${t}`, pick: `دور ${t}: اختاروا علمًا${G.time < R.TIME ? `، ولكم ${secs(G.time)}` : ''}`, answer: `${t}: قولوا اسم الدولة`, result: `العلم رقم ${ar(G.cur + 1)}` }[G.phase] || '';
  }
  function renderTeams(fx = {}) {
    const box = $('#teams'), n = G.teams.length; box.dataset.n = n; box.style.setProperty('--n', n);
    box.innerHTML = G.teams.map((t, i) => { const v = fx.hold && fx.hold[i] != null ? fx.hold[i] : t.score, k = t.got.length; return `<button type="button" class="team${i === G.turn ? ' turn' : ''}" data-i="${i}" style="--tc:${t.color}" aria-label="${esc(t.name)}: ${v} نقطة، ${k} من الأعلام. اضغط للتعديل"><span class="tx"><span class="nm">${esc(t.name)}</span><span class="sc${v < 0 ? ' neg' : ''}">${sc(v)}</span><span class="cnt">${k ? flagsWord(k) : 'السارية جاهزة'}</span><span class="got">${t.got.slice(0, -1).slice(-5).reverse().map((f) => `<img src="${V.SRC(G.flags[f].c)}" alt="">`).join('')}</span></span><span class="mast"></span></button>`; }).join('');
    $('#field').style.setProperty('--th', box.offsetHeight + 'px');
  }
  // قاعدة كل سارية: الرقم، أو اسم الدولة بعد انكشافها. والنقاط الملوّنة لمن أخطأ فيه
  function renderPlaza() {
    V.layout(G.n); const on = G.phase === 'pick', box = $('#plaza'); V.items = G.flags.map((f, i) => ({ c: f.c, st: f.st, blk: (on || G.phase === 'ask') && f.st === 'up' && !R.can(G, i) }));
    box.innerHTML = G.flags.map((f, i) => {
      const { l, t, w, h, pl } = V.P[i].cell, st = `left:${l.toFixed(1)}px;top:${t.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--pl:${pl}px;`, it = V.items[i];
      if (f.st !== 'up') return `<div class="mastbtn ${f.st}${w < 84 ? ' sm' : ''}" style="${st}${f.st === 'won' ? `--tc:${team(f.by).color}` : ''}"><span class="plq"><span>${w < 70 && f.st === 'won' ? sgn(f.pts) : flag(i).n}</span></span></div>`;
      return `<button type="button" class="mastbtn${it.blk ? ' blk' : ''}" data-f="${i}" ${on && !it.blk ? '' : 'disabled'} style="${st}" aria-label="العلم ${ar(i + 1)}${it.blk ? '، ليس في هذا الدور' : ''}"><span class="plq">${f.miss.length ? `<span class="miss">${f.miss.map((m) => `<i style="--tc:${team(m).color}"></i>`).join('')}</span>` : ''}<span>${ar(i + 1)}</span></span></button>`;
    }).join('');
  }
  $('#plaza').addEventListener('pointerover', (e) => { const b = e.target.closest('[data-f]'); V.hover = b && !b.disabled ? +b.dataset.f : -1; }); $('#plaza').addEventListener('pointerleave', () => { V.hover = -1; });

  // ---------- سؤال قبل الدور ----------
  function askQuestion() {
    if (!Q) { R.answered(G, true); save(); render(); return; } const t = team(G.turn), turn = G.turns;
    Q.ask({
      settings: G.qset, team: { name: t.name, color: t.color }, cover: true, rightText: `اختاروا علمكم، ولكم ${secs(R.TIME)}`, wrongText: `اختاروا علمكم، بس لكم ${secs(R.SHORT)}`, sounds: { right: () => S.right(), wrong: () => S.wrong(), tick: () => S.tongue(0, 0.15), open: () => ui('cloth') },
      onDone(r) { if (!G || G.phase !== 'ask' || turn !== G.turns) return; snap(); R.answered(G, r === 'right'); save(); render(); }
    });
  }

  // ---------- ١) اختيار العلم: يتقدم من مكانه ويكبر ----------
  async function choose(i) {
    if (busy || !G || !R.can(G, i) || G.phase !== 'pick') return; busy = true; snap(); R.pick(G, i); store.set(LEFT_KEY, G.time); save(); V.hover = -1; own('flap', { vol: 0.9 });
    say = SAY[G.turns % SAY.length]; renderBar(); $('#undoBtn').disabled = true; $('#panel').innerHTML = ''; setPh('answer'); renderAnswer(); const pn = $('#panel'); pn.style.visibility = 'hidden'; if (scrollY > 30) window.scrollTo({ top: 0, behavior: 'auto' });
    V.items.forEach((x) => { x.blk = false; }); await V.lift(i, G.flags[i].c); pn.style.visibility = ''; busy = false; $('#undoBtn').disabled = false; clock(G.time, true);
  }
  function unpick() { if (busy || G.phase !== 'answer') return; undo(); }

  // ---------- ٢) الوقت والحكم ----------
  const LEFT_KEY = 'athar-aalam-left', leftSaved = () => { const v = +store.get(LEFT_KEY, G.time); return v >= 0 && v <= G.time ? v : G.time; };
  let ck = 0; function stopClock() { clearInterval(ck); ck = 0; }
  function clock(left, run) {
    stopClock(); const e = $('#clock'); if (!e) return; const total = G.time, end = performance.now() + left * 1000; let last = left;
    const paint = (s) => { const n = Math.ceil(s); e.style.setProperty('--p', Math.max(0, s / total).toFixed(4)); e.classList.toggle('low', n <= 5 && n > 0); e.classList.toggle('end', n <= 0); $('span', e).textContent = n > 0 ? ar(n) : 'خلص!'; };
    paint(left); if (!run || left <= 0) return;
    ck = setInterval(() => { const s = Math.max(0, (end - performance.now()) / 1000), n = Math.ceil(s); if (n !== last) { last = n; store.set(LEFT_KEY, n); if (n > 0 && n <= 5) S.tongue(0, 0.2); if (n <= 0) { stopClock(); ui('lid', { vol: 0.9 }); } } paint(s); }, 100);
  }
  function renderAnswer() {
    $('#panel').innerHTML = `<p class="q">${nm(G.turn)}، ${say}</p><div class="clock" id="clock" role="timer" aria-label="الوقت الباقي"><span></span></div>
      <div class="pair"><button type="button" class="go" data-a="yes" data-snd="tap">صح</button><button type="button" class="go no" data-a="no" data-snd="tap">غلط</button></div>
      <div class="under"><span class="peek-out" id="peekOut" aria-live="off"></span><button type="button" class="peek-btn" id="peekBtn">وش اسمها؟ (للمقدّم)</button><button type="button" class="link" data-a="unpick">اختاروا غيره</button></div>`;
  }
  // الضغط المطوّل: يظهر المحتوى صغيرًا ما دام الإصبع نازلًا، ويختفي مع رفعه
  let peekT = 0; const unpeek = () => { clearTimeout(peekT); const o = $('#peekOut'), b = $('#peekBtn'); if (o && o.classList.contains('on')) { o.classList.remove('on'); o.textContent = ''; } if (b) b.classList.remove('on'); };
  function peek() { const b = $('#peekBtn'); if (!b) return; b.classList.add('on'); clearTimeout(peekT); peekT = setTimeout(() => { const o = $('#peekOut'), e = G && G.phase === 'answer' && G.flags[G.cur]; if (!o || !e) return; const f = D.BY[e.c]; o.classList.add('on'); o.textContent = f.n + (f.tip ? ` · ${f.tip}` : ''); }, 450); }
  document.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('#peekBtn')) peek(); });
  ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, unpeek)); document.addEventListener('visibilitychange', unpeek);
  document.addEventListener('pointermove', (e) => { const b = $('#peekBtn.on'); if (b) { const r = b.getBoundingClientRect(); if (e.clientX < r.left - 20 || e.clientX > r.right + 20 || e.clientY < r.top - 20 || e.clientY > r.bottom + 20) unpeek(); } });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'peekBtn' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) peek(); } }); document.addEventListener('keyup', (e) => { if (e.target.id === 'peekBtn') unpeek(); });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('#peekBtn')) e.preventDefault(); });


  // ---------- ٣) النتيجة ----------
  const nextTurn = () => { const g = JSON.parse(JSON.stringify(G)); R.next(g); return g; };
  function renderResult(live, wait4) {
    const L = G.last, f = G.flags[L.i], T = nm(L.by), n = nextTurn(), dry = R.dried(G), fam = G.twins && L.k !== 'miss' && D.TWINS.find((x) => x.c.includes(f.c)), diff = fam && G.flags.every((x) => x.st !== 'up' || !fam.c.includes(x.c)) ? `<p><small>وش الفرق؟ ${fam.t}</small></p>` : ''; L.re = L.re || pick(L.k === 'won' ? YES : NO).replace('{ف}', team(L.by).name);
    $('#panel').innerHTML = `<div class="res${live ? ' in' : ''}" style="--rc:${L.k === 'won' ? team(L.by).color : L.k === 'down' ? '#465464' : 'var(--text-2)'}">${L.k === 'won' ? `<p>${esc(L.re)}</p><h2>${flag(L.i).n}</h2><span class="pts">${sgn(f.pts)}</span>` : L.k === 'down' ? `<p>ما عرفه أحد… هذا علم</p><h2>${flag(L.i).n}</h2><p><small>انطوى، ولا أحد أخذ نقاطه.</small></p>` : `<p>${esc(L.re)}</p><p><small>العلم باقي مكانه لغيركم، وما تختارونه في دوركم الجاي.</small></p>`}${diff}
      <div class="nx" ${wait4 ? 'style="visibility:hidden"' : ''}><button type="button" class="btn btn-primary" data-a="next">${n.over ? 'ورّني النتيجة' : n.turn === G.turn ? `${T}، دوركم مرة ثانية` : `يلا، دور ${nm(n.turn)}`}</button></div>${dry && !n.over && !wait4 ? '<p><small>لفّ الدور على الكل وما أحد عرف.</small></p><button type="button" class="btn" data-a="stop">ننزّل الباقي ونعلن الفائز</button>' : ''}</div>`;
  }
  async function judge(ok) {
    if (busy || !G || G.phase !== 'answer') return; busy = true; stopClock(); snap(); const hold = G.teams.map((t) => t.score), L = R.judge(G, ok); store.del(LEFT_KEY); save(); $('#undoBtn').disabled = true; renderBar();
    const snds = { rope: () => own('rope', { vol: 0.9 }), flap: () => own('flap', { vol: 0.7, rate: 1.15 }), raise: () => { own('rope', { vol: 0.8, rate: 1.15 }); own('flap', { vol: 0.9, delay: 0.35 }); }, fold: () => own('fold', { vol: 0.9 }) };
    if (L.k === 'won') {
      seen = true; renderResult(true, true); S.right(0, L.v < 100); await wait(1150); const row = $(`.team[data-i="${L.by}"]`); if (row && innerWidth < 900) row.scrollIntoView({ block: 'nearest', behavior: 'auto' }); V.mastRects();
      V.items[L.i].st = 'won'; snds.off = () => setPh('done'); await V.take(L.by, snds); await fly($('.res .pts'), L.by, L.v); await count(L.by, hold[L.by], team(L.by).score, L.v);
    } else {
      if (L.k === 'down') seen = true; renderResult(true, true); S.wrong(0, true); await V.shake(); if (L.k === 'down') { await wait(700); await V.fold(snds); V.items[L.i].st = 'down'; V.hero.gone = true; } else await wait(250); setPh('done'); await V.home();
    }
    if (!G || G.phase !== 'result') return; V.dim = 0.5; renderTeams(); V.masts = G.teams.map((t) => ({ c: t.got.length ? G.flags[t.got[t.got.length - 1]].c : null, lv: 1 })); V.mastRects(); renderPlaza(); renderResult(false); V.draw();
    busy = false; $('#undoBtn').disabled = false; save(); const b = $('[data-a="next"]'); if (b) b.focus({ preventScroll: true });
  }
  const bump = (i, c) => { const e = $(`.team[data-i="${i}"]`); if (e) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); } };
  async function fly(src, i, v, text) {
    const dst = $(`.team[data-i="${i}"] .sc`); if (reduced() || !src || !dst) return; const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect(), e = document.createElement('span'); e.className = 'fly-pt'; e.textContent = text || sgn(v); $('#fxLayer').append(e);
    const w = e.offsetWidth / 2, h = e.offsetHeight / 2, x0 = a.left + a.width / 2 - w, y0 = a.top + a.height / 2 - h, x1 = b.left + b.width / 2 - w, y1 = b.top + b.height / 2 - h;
    await e.animate([{ transform: `translate(${x0}px,${y0}px) scale(1.5)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${(x0 + x1) / 2}px,${Math.max(8, Math.min(y0, y1) - 30)}px) scale(1.3)`, offset: 0.55 }, { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.4,0,.4,1)' }).finished.catch(() => {}); e.remove();
  }
  function count(i, a, b, v) {
    bump(i, v < 0 ? 'hit' : 'pop'); if (v < 0) ui('tap2', { vol: 0.7, rate: 0.8 }); else ui('deal', { vol: 0.7 }); if (reduced()) return; const e = $(`.team[data-i="${i}"] .sc`), t0 = performance.now();
    return new Promise((res) => { const end = setTimeout(res, 900); const f = (t) => { const p = Math.min(1, (t - t0) / 600), x = Math.round((a + (b - a) * (1 - Math.pow(1 - p, 3))) / 5) * 5; e.textContent = sc(p >= 1 ? b : x); e.classList.toggle('neg', x < 0); if (p < 1 && e.isConnected) requestAnimationFrame(f); else { clearTimeout(end); res(); } }; requestAnimationFrame(f); });
  }
  function next() {
    if (busy || G.phase !== 'result') return; snap(); const r = G.round; R.next(G); seen = false; if (G.over) { finish(); return; } save(); render(); ui('slide', { vol: 0.6 });
    if (G.skip.length) toast(`تجاوزنا ${G.skip.map((i) => team(i).name).join(' و')}: ما بقي لهم إلا العلم اللي ما عرفوه`); else if (r === 0 && G.round === 1) toast('جولة جديدة… ويبدأ الأقل نقاطًا');
  }

  // ---------- الضغطات ----------
  $('#plaza').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) choose(+b.dataset.f); });
  $('#panel').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || busy || !G) return; const a = b.dataset.a; if (a === 'yes') judge(true); else if (a === 'no') judge(false); else if (a === 'unpick') unpick(); else if (a === 'next') next(); else if (a === 'stop') finish(true); });

  // =========================================================
  // النهاية
  // =========================================================
  function finish() {
    G.over = true; stopClock(); store.del(SAVE_KEY); store.del(LEFT_KEY); if (Q && Q.isOpen()) Q.close();
    const rank = G.teams.map((t, i) => ({ t, i })).sort((a, b) => b.t.score - a.t.score || a.i - b.i), top = rank[0].t.score, W = rank.filter((r) => r.t.score === top), tie = W.length > 1, v = $('#screen-victory'), codes = (t) => t.got.map((f) => G.flags[f].c); v.style.setProperty('--tc', tie ? 'var(--accent)' : W[0].t.color);
    $('#victoryKicker').textContent = tie ? 'راس براس!' : 'الساحة اليوم ساحة'; $('#winnerName').textContent = W.map((w) => w.t.name).join(' و'); $('#winnerText').textContent = tie ? `كل واحد بـ${sc(top)} نقطة… ما أحد غلب أحد!` : `${sc(top)} نقطة و${flagsWord(W[0].t.got.length)}. كفو والله، تستاهلون!`;
    if (!top && !W.some((w) => w.t.got.length)) { $('#victoryKicker').textContent = 'أفا!'; $('#winnerName').textContent = 'ولا علم!؟'; $('#winnerText').textContent = 'كل الأعلام بقت في مكانها… نعيدها؟'; }
    let place = 0, prev = null; $('#finalBoard').innerHTML = rank.map((r, k) => { if (r.t.score !== prev) { place = k + 1; prev = r.t.score; } return `<li class="${place === 1 ? 'first' : ''}" style="--tc:${r.t.color}"><span class="rk">${ar(place)}</span><span>${esc(r.t.name)}</span><span class="sc">${sc(r.t.score)}</span>${r.t.got.length ? `<span class="minis">${codes(r.t).map((c) => `<img src="${V.SRC(c)}" alt="${D.BY[c].n}" title="${D.BY[c].n}">`).join('')}</span>` : ''}</li>`; }).join('');
    const rest = G.flags.filter((f) => f.st !== 'won'); $('#leftCard').hidden = !rest.length; $('#leftList').innerHTML = rest.map((f) => `<figure><img src="${V.SRC(f.c)}" alt=""><figcaption>${D.BY[f.c].n}</figcaption></figure>`).join('');
    show('screen-victory'); const wins = W.flatMap((w) => codes(w.t)); salute(wins, true);
    const cheer = (r) => { salute(wins); if (r === 'off' && wins.length) S.winner(); };
    if (window.AtharFinale && wins.length) AtharFinale.play({ list: rank.map((r) => ({ name: r.t.name, color: r.t.color, pts: r.t.score, text: `${sc(r.t.score)} نقطة`, got: codes(r.t) })), team: true, again: '#againBtn' }).then(cheer); else cheer('off');
  }

  // ---------- لوحتان صغيرتان: صورة البطل، وأعلام الفائز ترتفع معًا ----------
  const anim = { hero: 1, win: 0, wins: [] };
  function salute(codes, hold) { anim.wins = codes.slice(-9); anim.win = hold ? 0 : performance.now(); drawWin(performance.now()); }
  function drawHero(t) {
    const c = $('#hero'), x = c.getContext('2d'); x.clearRect(0, 0, 640, 500); if (!V.c) V.colors(); const cs = getComputedStyle(document.documentElement), m1 = cs.getPropertyValue('--marble').trim(), m2 = cs.getPropertyValue('--marble-2').trim(), ml = cs.getPropertyValue('--marble-line').trim(), ink = cs.getPropertyValue('--marble-ink').trim();
    const step = (X, Y, W, H) => { const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, m1); g.addColorStop(1, m2); x.fillStyle = g; x.strokeStyle = ml; x.lineWidth = 3; x.beginPath(); x.roundRect(X, Y, W, H, 5); x.fill(); x.stroke(); };
    [[92, 178, '#1FA971', 0.7], [446, 150, '#E8554E', 2.2], [36, 262, '#8257E5', 3.1], [520, 250, '#0FA3B1', 4.4]].forEach(([X, Y, col, p], i) => { const w = i < 2 ? 112 : 88; V.pole(x, X, Y, 452, i < 2 ? 8 : 6.5, V.c); V.wave(x, V.sign('؟', col, '#FFFFFF'), X + 4, Y + 5, w, w * 0.75, t, { ph: p }); });
    step(96, 446, 448, 46); step(176, 408, 288, 42); V.pole(x, 226, 44, 410, 14, V.c); V.wave(x, V.sign('؟'), 233, 52, 268, 201, t, { amp: 0.07 }); x.fillStyle = ink; x.font = '700 24px "Thmanyah Sans","IBM Plex Sans Arabic",sans-serif'; x.textAlign = 'center'; x.fillText('ساحة أثَر', 320, 437);
  }
  function drawWin(now) {
    const c = $('#winCv'), x = c.getContext('2d'), l = anim.wins, n = l.length, t = now / 1000, k = reduced() ? 1 : anim.win ? Math.min(1, (now - anim.win) / 2200) : 0, e = V.E.io(k); x.clearRect(0, 0, 960, 330); if (!V.c) V.colors(); if (!n) return;
    const w = Math.min(150, 900 / n * 0.8), gap = Math.min(190, 920 / n), x0 = 480 - gap * n / 2 + (gap - w) / 2; l.forEach((code, i) => { const X = x0 + i * gap, bow = Math.abs(i - (n - 1) / 2) / Math.max(1, (n - 1) / 2), top = 26 + bow * 34, im = V.img(code); V.pole(x, X, top, 322, 7, V.c); if (im.ok) V.wave(x, im, X + 3.5, top + 5 + (1 - e) * (322 - top - w * 0.75 - 12), w, w * 0.75, t + i * 0.5, { ph: i }); });
  }
  let lt = 0; requestAnimationFrame(function f(now) { requestAnimationFrame(f); if (document.hidden || reduced() || now - lt < 33) return; if ($('#screen-setup').classList.contains('active')) { lt = now; if (scrollY < 520) drawHero(now / 1000); } else if ($('#screen-victory').classList.contains('active')) { lt = now; if (scrollY < 420 && !document.querySelector('.fin')) drawWin(now); } });

  // =========================================================
  // التراجع والتعديل
  // =========================================================
  function undo() {
    if (busy) return; if (!hist.length) { toast('ما فيه شي نتراجع عنه!'); return; } if (Q && Q.isOpen()) Q.close();
    // عدنا إلى الاختيار بعد ما انكشف علم: نقاط الأعلام المخفية تُخلط حتى لا يستفيد أحد
    const from = G.phase; G = JSON.parse(hist.pop()); if (from === 'answer') store.set(LEFT_KEY, G.time);
    if (seen && (G.phase === 'pick' || G.phase === 'ask')) { R.remix(G); seen = false; toast('رجّعنا الحركة، وخلطنا النقاط المخفية'); } else { if (G.phase === 'result' && G.last && G.last.k !== 'miss') seen = true; toast(G.phase === 'answer' ? 'رجّعنا الحكم… صح ولا غلط؟' : 'رجّعنا الحركة… ولا كأن شي صار'); }
    save(); render(); if (G.phase === 'answer') { store.set(LEFT_KEY, 0); clock(0, false); }
  }
  $('#undoBtn').addEventListener('click', undo);
  let editing = -1;
  $('#teams').addEventListener('click', (e) => { const b = e.target.closest('.team'); if (!b || busy) return; editing = +b.dataset.i; $('#editName').value = team(editing).name; $('#editScore').value = team(editing).score; $('#editModal').hidden = false; });
  $('.score-edit').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) $('#editScore').value = (parseInt($('#editScore').value, 10) || 0) + +b.dataset.d; });
  $('#editSave').addEventListener('click', () => { if (editing < 0) return; const v = parseInt($('#editScore').value, 10); snap(); const t = team(editing); t.name = $('#editName').value.trim() || t.name; if (Number.isFinite(v)) t.score = Math.max(-9999, Math.min(9999, v)); $('#editModal').hidden = true; save(); renderTeams(); renderBar(); $('#undoBtn').disabled = false; V.mastRects(); if (G.phase === 'answer') { const q = $('.panel .q'); if (q) q.textContent = `${team(G.turn).name}، ${say}`; } else if (G.phase === 'result') renderResult(false); V.draw(); });
  $('#editCancel').addEventListener('click', () => { $('#editModal').hidden = true; });

  // =========================================================
  // التشغيل
  // =========================================================
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
  const sb = $('#soundBtn'), syncSnd = () => sb.setAttribute('aria-pressed', String(S.on)); sb.addEventListener('click', () => { S.toggle(); syncSnd(); toast(S.on ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم'); }); syncSnd();
  $('#startBtn').addEventListener('click', () => { if (store.get(SAVE_KEY, null) && !$('#resumeCard').hidden) confirmBox({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'اللعبة الحالية بتروح عليكم.', yes: 'إيه، من جديد', no: 'لا، هوّنت' }, () => newGame()); else newGame(); });
  $('#resumeBtn').addEventListener('click', resume); $('#discardBtn').addEventListener('click', () => { store.del(SAVE_KEY); renderResume(); });
  $('#endBtn').addEventListener('click', () => { if (!busy) confirmBox({ title: 'خلاص، نوقف هنا؟', text: 'بنعدّ ونعلن الفائز قدّام الكل.', yes: 'إيه، علّن الفائز', no: 'لا، كمّلوا' }, () => { if (busy) return; if (Q && Q.isOpen()) Q.close(); finish(); }); });
  $('#againBtn').addEventListener('click', () => newGame(true)); $('#resetBtn').addEventListener('click', () => { renderSetup(); renderResume(); show('screen-setup'); });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!G || G.over || !V.on) return; if (busy) { V.size(); return; } renderTeams(); renderPlaza(); V.mastRects(); V.draw(); }, 140); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && V.on) V.draw(); });

  V.mount($('#cv'), $('#field'), $('#plaza')); setTheme(document.documentElement.dataset.theme); drawHero(0.9); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { drawHero(0.9); if (V.on && !busy && G && !G.over) { renderTeams(); V.mastRects(); V.draw(); } });
  if (Q) quiz = Q.settingsUI($('#quizBox'), { game: 'aalam', def: 'none', sources: ['none', 'diwan', 'host'], labels: { none: { t: 'بدون أسئلة', s: 'الأصلية' } } }); renderSetup(); renderResume();
  // للاختبار الآلي فقط: قراءة الحالة
  window.__aalam = { get G() { return G; }, get busy() { return busy; }, set G(g) { G = g; save(); render(); } };
})();
