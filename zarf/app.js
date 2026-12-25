/* =========================================================
   الظرف السري | أثَر للألعاب
   - من ٢ إلى ٦ فرق، و١٦ أو ٢٤ أو ٣٦ ظرفًا، والأدوار متساوية لكل فريق
   - القواعد في rules.js، ورسم المشاور وكلامه في nawer.js
   - «المشاور منّا»: شخص حقيقي يشوف المحتوى بالضغط المطوّل ويشاور بلسانه
   - سؤال قبل الدور (اختياري): الغلط يختار بلا شور
   - تراجع، وتعديل نقاط وأسماء، وحفظ تلقائي للمتابعة
   ========================================================= */
(() => {
  'use strict';
  const R = window.ZarfRules, N = window.Nawer, Q = window.AtharQuiz || null, F = window.AtharFeel || null;
  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, sigh() {}, cheer() {}, right() {}, wrong() {}, winner() {}, whoosh() {} };
  const COLORS = ['#E8554E', '#E59A1C', '#1FA971', '#8257E5', '#E0559B', '#0FA3B1'], DEF_NAMES = ['النماء', 'الإخاء', 'العطاء', 'الوفاء', 'الرواد', 'الفرسان'];
  const THEMES = ['barid', 'light', 'navy', 'blue'], ATHAR_THEMES = ['light', 'navy', 'blue'];
  const THEME_KEY = 'athar-zarf-theme', CFG_KEY = 'athar-zarf-cfg', SAVE_KEY = 'athar-zarf-save';
  const SPEC = { dbl: 'دبل', swap: 'تبديل', empty: 'فاضي' };

  // ---------- أدوات ----------
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  // الأرقام بإشارتها معزولة حتى لا تنقلب داخل النص العربي
  const sgn = (n) => `\u2066${n > 0 ? '+' : n < 0 ? '−' : ''}${ar(Math.abs(n))}\u2069`, sc = (n) => `\u2066${n < 0 ? '−' : ''}${ar(Math.abs(n))}\u2069`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } } };
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 60) : ms));
  const own = (n, o) => { if (F) F.play('../../../zarf/sounds/' + n, o); }, ui = (n, o) => { if (F) F.play(n, o); };
  const pick = N.pick;

  // ---------- الرسوم: الظرف الكبير الذي ينكسر ختمه (الصغير في nawer.js) ----------
  const wax = N.wax, small = N.env, CUT = '34,-4 28,14 38,25 27,37 35,49 30,68'; // الشق يقسم الختم نصفين غير متساويين
  const big = (cls, tag, letter = '') => `
    <span class="b-back"><svg viewBox="0 0 300 190"><path d="M8 2H292Q298 2 298 8V182Q298 188 292 188H8Q2 188 2 182V8Q2 2 8 2Z"/></svg></span>${letter}
    <span class="b-front"><svg viewBox="0 0 300 190"><path d="M2 8L150 116L298 8V182Q298 188 292 188H8Q2 188 2 182Z"/><path class="fold" d="M6 185L116 92M294 185L184 92"/></svg></span>
    <span class="b-flap"><svg viewBox="0 0 300 190"><path d="M6 2H294Q299 4 295 9L158 122Q150 128 142 122L5 9Q1 4 6 2Z"/></svg></span>
    <span class="b-seal"><svg viewBox="0 0 300 190"><defs><clipPath id="zL"><polygon points="-20,-20 34,-20 ${CUT} 30,90 -20,90"/></clipPath><clipPath id="zR"><polygon points="90,-20 34,-20 ${CUT} 30,90 90,90"/></clipPath></defs><g transform="translate(114 68) scale(1.16)"><g class="sg"><g class="sl"><g clip-path="url(#zL)">${wax}</g></g><g class="sr"><g clip-path="url(#zR)">${wax}</g></g><polyline class="crk" points="${CUT}"/></g></g></svg></span>${tag}`;

  // =========================================================
  // الحالة
  // =========================================================
  const cfg = Object.assign({ teams: 4, names: DEF_NAMES.slice(), n: 24, adv: 'auto', advName: '' }, store.get(CFG_KEY, {}) || {});
  cfg.teams = Math.min(6, Math.max(2, +cfg.teams || 4)); if (!R.SIZES.includes(+cfg.n)) cfg.n = 24; if (!Array.isArray(cfg.names)) cfg.names = []; while (cfg.names.length < 6) cfg.names.push(DEF_NAMES[cfg.names.length]);
  let G = null, hist = [], busy = false, quiz = null, giving = false, idle = pick(N.WAIT);
  const saveCfg = () => store.set(CFG_KEY, cfg), save = () => { if (G && !G.over) store.set(SAVE_KEY, { G, hist: hist.slice(-24) }); };
  const snap = () => { hist.push(JSON.stringify(G)); if (hist.length > 80) hist.shift(); };
  const team = (i) => G.teams[i], nm = (i) => esc(team(i).name);

  // =========================================================
  // واجهة عامة
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'barid'; document.documentElement.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); if (ATHAR_THEMES.includes(t)) localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#DCE5D6';
  }
  function show(id) { $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id)); $('#undoBtn').hidden = id !== 'screen-game'; window.scrollTo(0, 0); }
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
  const turnsWord = (k) => (k === 2 ? 'دورين' : k < 11 ? `${ar(k)} أدوار` : `${ar(k)} دورًا`);
  function renderSetup() {
    chips($('#counts'), [2, 3, 4, 5, 6].map((v) => ({ v, t: v === 2 ? 'فريقين' : ar(v) })), cfg.teams, (v) => { cfg.teams = +v; });
    $('#teamInputs').innerHTML = Array.from({ length: cfg.teams }, (_, i) => `<label class="team-in" style="--tc:${COLORS[i]}"><input data-i="${i}" maxlength="24" value="${esc(cfg.names[i])}" aria-label="اسم الفريق ${ar(i + 1)}"></label>`).join('');
    chips($('#sizeChips'), [{ v: 16, t: '١٦', s: 'على السريع' }, { v: 24, t: '٢٤', s: 'الأصلية' }, { v: 36, t: '٣٦', s: 'لأهل النفَس الطويل' }], cfg.n, (v) => { cfg.n = +v; });
    const r = R.roundsFor(cfg.n, cfg.teams), rest = cfg.n - r * cfg.teams, min = Math.round(r * cfg.teams * 0.55);
    $('#sizeNote').textContent = `لكل فريق ${turnsWord(r)}، وتقريبًا ${ar(Math.max(5, min))} دقيقة.${rest ? ` ${rest === 1 ? 'وظرف واحد يبقى' : rest === 2 ? 'وظرفان يبقيان' : `و${ar(rest)} ظروف تبقى`} على الرف حتى تتساوى الأدوار، ونكشفها بالأخير.` : ''}${r < 4 ? ' ننصح بظروف أكثر لهالعدد من الفرق.' : ''}`;
    chips($('#advChips'), [{ v: 'auto', t: 'المشاور ناور', s: 'يصدق… ويناور أحيانًا' }, { v: 'human', t: 'المشاور منّا', s: 'واحد من الحاضرين' }], cfg.adv, (v) => { cfg.adv = v; });
    $('#advBox').hidden = cfg.adv !== 'human'; if (document.activeElement !== $('#advName')) $('#advName').value = cfg.advName; $$('[data-auto]').forEach((e) => { e.hidden = cfg.adv === 'human'; });
  }
  $('#teamInputs').addEventListener('input', (e) => { cfg.names[+e.target.dataset.i] = e.target.value; saveCfg(); });
  $('#advName').addEventListener('input', (e) => { cfg.advName = e.target.value; saveCfg(); });

  // =========================================================
  // بدء المسابقة ومتابعتها
  // =========================================================
  function newGame(keep) {
    const qs = quiz ? quiz.get() : { src: 'none' }, src = keep && G ? G.teams : Array.from({ length: cfg.teams }, (_, i) => ({ name: (cfg.names[i] || '').trim() || DEF_NAMES[i], color: COLORS[i] }));
    const adv = keep && G ? { a: G.advisor, n: G.advName } : { a: cfg.adv, n: cfg.advName.trim() };
    G = R.create({ teams: src, n: keep && G ? G.n : cfg.n, ask: qs.src !== 'none', advisor: adv.a }); G.advName = adv.n; G.qset = qs; hist = []; busy = false; idle = pick(N.WAIT);
    save(); show('screen-game'); render({ fresh: true }); ui('stamp', { vol: 0.8 });
  }
  function resume() { const d = store.get(SAVE_KEY, null); if (!d || !d.G) return; G = d.G; hist = d.hist || []; busy = false; giving = false; show('screen-game'); render(); }
  function renderResume() {
    const d = store.get(SAVE_KEY, null), g = d && d.G, ok = !!(g && !g.over && Array.isArray(g.env)); $('#resumeCard').hidden = !ok;
    if (ok) $('#resumeText').textContent = `${g.teams.map((t) => t.name).join('، ')} · الجولة ${ar(g.round + 1)} من ${ar(g.rounds)}`;
  }

  // =========================================================
  // الرسم
  // =========================================================
  const advisorName = () => (G.advisor === 'human' ? G.advName || 'مشاوركم' : 'المشاور ناور');
  function drawDesk() { const k = G.advisor + advisorName(); if ($('#deskArt').dataset.k !== k) { $('#deskArt').dataset.k = k; $('#deskArt').innerHTML = N.scene({ human: G.advisor === 'human', name: advisorName() }); } }
  const face = (...c) => { const e = $('#deskArt .nw'); if (e) e.setAttribute('class', 'nw' + (G.advisor === 'human' ? ' is-chair' : '') + c.filter(Boolean).map((x) => ' ' + x).join('')); };

  function render(o = {}) {
    drawDesk(); renderBar(); renderTeams(); $('#undoBtn').disabled = !hist.length;
    const p = G.phase, st = $('#stage'); st.dataset.adv = G.advisor; st.dataset.ph = p === 'ask' || p === 'pick' ? 'pick' : p === 'advise' ? 'advise' : 'open'; $('#deskEnv').className = 'desk-env';
    if (p === 'ask' || p === 'pick') renderPick(o); else if (p === 'advise') renderAdvise(o); else renderOpen(o);
    $('#tally').textContent = G.advisor === 'auto' && G.stat.honest + G.stat.sly ? [G.stat.honest ? `صدق ${ar(G.stat.honest)}` : '', G.stat.sly ? `ناور ${ar(G.stat.sly)}` : ''].filter(Boolean).join(' · ') : '';
  }
  function renderBar() {
    $('#roundPill').textContent = G.round >= G.rounds - 1 ? 'الجولة الأخيرة' : `الجولة ${ar(G.round + 1)} من ${ar(G.rounds)}`; const b = $('#turnBanner'), t = `<b>${nm(G.turn)}</b>`; b.style.setProperty('--tc', team(G.turn).color);
    b.innerHTML = { ask: `سؤال قبل الدور على ${t}`, pick: `دور ${t}: اختاروا ظرفكم`, advise: `${t}: وش قراركم؟`, sealed: `لحظة الحقيقة يا ${t}`, swap: 'ظرف تبديل!', result: `ظرف ${ar(G.cur + 1)} انفتح` }[G.phase] || '';
  }
  function renderTeams(fx = {}) {
    const box = $('#teams'), n = G.teams.length; box.dataset.n = n; box.style.setProperty('--n', n); box.style.setProperty('--m', n === 4 ? 2 : n > 4 ? 3 : n);
    box.innerHTML = G.teams.map((t, i) => { const v = fx.hold && fx.hold[i] != null ? fx.hold[i] : t.score; return `<button type="button" class="team${i === G.turn ? ' turn' : ''}" data-i="${i}" style="--tc:${t.color}" aria-label="${esc(t.name)}: ${v} نقطة. اضغط للتعديل"><span class="nm">${esc(t.name)}</span><span class="sc${v < 0 ? ' neg' : ''}">${sc(v)}</span>${t.dbl ? '<span class="x2">الدور الجاي ×٢</span>' : ''}</button>`; }).join('');
  }
  const word = (e) => (R.POINTS(e) ? sgn((e.k === 'plus' ? 1 : -1) * e.v) : SPEC[e.k]);
  function renderRack() {
    const wide = innerWidth >= 900, cols = { 16: 4, 24: wide ? 6 : 4, 36: wide ? 9 : 6 }[G.n], r = $('#rack'); r.style.setProperty('--cols', cols); r.classList.toggle('locked', G.phase !== 'pick');
    r.innerHTML = G.env.map((e, i) => { const tilt = `--r:${((i * 37) % 7) - 3}deg`; return e.open ? `<div class="hole done"><div class="slip k-${e.k}" style="${tilt}; --tc:${team(e.to).color}"><b>${word(e)}</b><small>${nm(e.to)}</small></div></div>` : `<button type="button" class="hole" data-e="${i}" ${G.phase === 'pick' ? '' : 'disabled'} aria-label="الظرف ${ar(i + 1)}" style="${tilt}">${small((i * 7 + (i >> 2)) % 4)}<span class="no">${ar(i + 1)}</span></button>`; }).join('');
  }
  function talk(t, extra = '', quick) { const s = $('#say'); s.classList.remove('in'); s.innerHTML = quick ? `${esc(t)}${extra}` : t.split(' ').map((w, i) => `<span class="wd" style="--i:${i}">${esc(w)}</span>`).join(' ') + extra; if (!quick) { void s.offsetWidth; s.classList.add('in'); } }

  // ---------- ١) اختيار الظرف ----------
  function renderPick(o) {
    renderRack(); face(); const ask = G.phase === 'ask';
    talk(G.advisor === 'human' ? `${advisorName()} جاهز يشاوركم.` : ask ? 'جاوبوا أول… وبعدها أشاوركم.' : G.mute ? 'هالمرة بدون شور. القرار قراركم!' : idle, '', !o.fresh);
    if (ask) askQuestion();
  }
  function askQuestion() {
    if (!Q) { R.answered(G, true); save(); render(); return; } const t = team(G.turn), turn = `${G.round}-${G.turn}`;
    Q.ask({
      settings: G.qset, team: { name: t.name, color: t.color }, cover: true, rightText: 'اختاروا ظرفكم، والمشاور معكم', wrongText: 'اختاروا ظرفكم، بس بدون شور المشاور', sounds: { right: () => S.right(), wrong: () => S.wrong(), tick: () => S.tongue(0, 0.15), open: () => ui('page') },
      onDone(r) { if (!G || G.phase !== 'ask' || turn !== `${G.round}-${G.turn}`) return; snap(); R.answered(G, r === 'right'); save(); render({ fresh: true }); }
    });
  }
  async function choose(i) {
    if (busy || !G || G.phase !== 'pick') return; const from = $(`.hole[data-e="${i}"] .env`); if (!from) return; busy = true;
    const a = from.getBoundingClientRect(), node = from.cloneNode(true); snap(); R.pick(G, i, { lines: { take: N.LINES.take.length, give: N.LINES.give.length } }); save(); own('pull', { vol: 0.8 });
    render({ enter: true }); const to = $('#deskEnv').getBoundingClientRect(); if (scrollY > 40) window.scrollTo({ top: 0, behavior: 'auto' });
    if (!reduced()) { const L = $('#fxLayer'), env = $('#deskEnv'); node.style.width = to.width + 'px'; L.append(node); env.style.visibility = 'hidden'; const b = $('#deskEnv').getBoundingClientRect(), z = a.width / b.width; await node.animate([{ transform: `translate(${a.left + a.width / 2 - b.width / 2}px,${a.top}px) scale(${z})` }, { transform: `translate(${(a.left + b.left) / 2}px,${Math.min(a.top, b.top) - 70}px) scale(1.35) rotate(-9deg)`, offset: 0.5 }, { transform: `translate(${b.left}px,${b.top}px)` }], { duration: 640, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => {}); node.remove(); env.style.visibility = ''; }
    own('land', { vol: 0.8 }); await advise(true); busy = false;
  }

  // ---------- ٢) شور المشاور والقرار ----------
  function renderAdvise(o) { $('#deskEnv').innerHTML = small((G.cur * 7 + (G.cur >> 2)) % 4); giving = false; if (o.enter) { $('#say').innerHTML = ''; $('#act').innerHTML = ''; face(); } else advise(false); }
  async function advise(live) {
    const turn = hist.length;
    if (G.say) {
      if (live) { face('is-peek'); $('#deskEnv').classList.add('peek'); ui('page', { vol: 0.35, delay: 0.3 }); await wait(1350); if (!G || G.phase !== 'advise' || hist.length !== turn) return; }
      const d = G.say.dir; face('is-talk', G.say.tell && 't-' + G.say.tell); talk(N.LINES[d][G.say.line], `<br><span class="verdict ${d}">شوره: ${d === 'take' ? 'خذوه' : 'عطوه'}</span>`, !live); if (live) ui('tap1', { vol: 0.5 });
    } else if (G.mute) { face(); talk('ممنوع أتكلم هالمرة… القرار عندكم.', '', !live); } else { face(); talk(`${advisorName()} يشوف الظرف، ويعطيكم شوره.`, '', !live); }
    renderAct();
  }
  function renderAct() {
    const others = G.teams.map((t, j) => ({ t, j })).filter((x) => x.j !== G.turn), human = G.advisor === 'human' && !G.mute, one = others.length === 1;
    $('#act').innerHTML = giving
      ? `<p class="q">نعطيه مين؟</p><div class="targets">${others.map(target).join('')}</div><button type="button" class="link" data-a="back">لا، هوّنت</button>`
      : `${human ? '<div class="peekbox"><button type="button" class="peek-btn" id="peekBtn">وش داخله؟ (اضغط مطوّلًا)</button><span class="peek-out" id="peekOut">للمشاور وحده… والباقي يلفّون وجيههم</span></div>' : ''}<div class="pair"><button type="button" class="go" data-a="take" data-snd="go">ناخذه<small>لنا بخيره وشره</small></button><button type="button" class="go give" data-a="give" ${one ? `data-t="${others[0].j}" data-snd="go"` : ''}>${one ? `نعطيه ${esc(others[0].t.name)}` : 'نعطيه الخصم'}<small>${one ? 'وهو ونصيبه' : 'ونختار مين'}</small></button></div>`;
  }
  const target = ({ t, j }) => `<button type="button" class="target" data-t="${j}" data-snd="go" style="--tc:${t.color}">${esc(t.name)}<span>${sc(t.score)}</span></button>`;
  function decide(to) { if (busy || G.phase !== 'advise') return; snap(); if (!R.decide(G, to)) return; giving = false; save(); render({ enter: true }); ui('stamp', { vol: 0.8, delay: 0.42 }); }

  // الضغط المطوّل: يظهر المحتوى صغيرًا ما دام الإصبع نازلًا، ويختفي مع رفعه
  let peekT = 0; const unpeek = () => { clearTimeout(peekT); const o = $('#peekOut'), b = $('#peekBtn'); if (o && o.classList.contains('on')) { o.classList.remove('on'); o.textContent = 'للمشاور وحده… والباقي يلفّون وجيههم'; } if (b) b.classList.remove('on'); };
  function peek() { const b = $('#peekBtn'); if (!b) return; b.classList.add('on'); clearTimeout(peekT); peekT = setTimeout(() => { const o = $('#peekOut'), e = G && G.env[G.cur]; if (!o || !e) return; o.classList.add('on'); o.textContent = R.POINTS(e) ? `${word(e)} ${e.k === 'plus' ? 'زيادة' : 'خصم'}` : { dbl: 'دبل للدور الجاي', swap: 'تبديل نقاط', empty: 'ظرف فاضي' }[e.k]; }, 450); }
  document.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('#peekBtn')) peek(); });
  ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, unpeek)); document.addEventListener('visibilitychange', unpeek);
  document.addEventListener('pointermove', (e) => { const b = $('#peekBtn.on'); if (b) { const r = b.getBoundingClientRect(); if (e.clientX < r.left - 20 || e.clientX > r.right + 20 || e.clientY < r.top - 20 || e.clientY > r.bottom + 20) unpeek(); } });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'peekBtn' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) peek(); } }); document.addEventListener('keyup', (e) => { if (e.target.id === 'peekBtn') unpeek(); });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('#peekBtn')) e.preventDefault(); });

  // ---------- ٣) كسر الختم ----------
  function letterHTML(cls = '') {
    const L = G.last, e = G.env[L.env], val = R.POINTS(e) ? sgn(L.v) : SPEC[L.k] + '!', ft = L.k === 'plus' ? 'زيادة' : L.k === 'minus' ? 'خصم' : L.k === 'dbl' ? (L.late ? `آخر دور، فصارت ${ar(R.LATE_DBL)} نقطة` : 'للدور الجاي') : L.k === 'swap' ? 'نقاط مع فريق' : 'ولا نقطة';
    return `<span class="b-clip"><span class="b-letter k-${L.k} ${cls}"><span class="hd">بريد أثَر · ظرف ${ar(L.env + 1)}</span><span class="val${R.POINTS(e) ? '' : ' tx'}">${val}</span><span class="ft">${L.x2 ? `${ar(e.v)} مضروبة في ٢` : ft}</span></span></span>`;
  }
  const tag = (i) => `<span class="b-tag" style="--tc:${team(i).color}">إلى: ${nm(i)}</span>`;
  function renderOpen(o) {
    const sealed = G.phase === 'sealed', v = (G.cur * 7 + (G.cur >> 2)) % 4;
    $('#bigWrap').innerHTML = sealed ? `<button type="button" class="big env v${v} ${o.enter ? 'arrive' : ''}" id="big" data-a="break" data-snd="tap" aria-label="اكسروا الختم">${big('', tag(G.to))}</button>` : `<div class="big env v${v} c1 c2 open done" id="big">${big('', tag(G.to), letterHTML())}</div>`;
    if (sealed) { face(); talk(G.advisor === 'human' || G.mute ? 'الختم ينتظركم…' : pick(['قراركم وصل. اكسروا الختم.', 'اللي فيه فيه… اكسروه.', 'خلاص، ما فيه رجعة.']), '', true); $('#act').innerHTML = '<button type="button" class="btn btn-primary btn-big" data-a="break" data-snd="tap">اكسروا الختم</button>'; } else after(false);
  }
  async function breakSeal() {
    if (busy || !G || G.phase !== 'sealed') return; busy = true; snap(); const hold = G.teams.map((t) => t.score), L = R.open(G); save(); $('#act').innerHTML = ''; $('#undoBtn').disabled = true;
    const b = $('#big'), n = document.createElement('div'); n.className = b.className.replace('arrive', ''); n.id = 'big'; n.innerHTML = big('', tag(L.to), letterHTML()); b.replaceWith(n); void n.offsetWidth;
    talk('', '', true); face('is-peek');
    n.classList.add('c1'); own('crack', { vol: 0.65, rate: 1.15 }); await wait(420);
    n.classList.add('c2'); own('crack', { vol: 1, rate: 0.92 }); await wait(360);
    n.classList.add('open'); ui('page', { vol: 0.7 }); await wait(430);
    n.classList.add('out'); own('slip', { vol: 0.8 }); await wait(2800);
    n.classList.add('done'); const l = $('.b-letter', n); if (l) l.classList.add('now');
    if (L.k === 'plus') { ui('stamp', { vol: 0.9 }); S.cheer(0.1, L.v >= 250 ? 0.42 : 0.3, L.v >= 250 ? 1.5 : 1); } else if (L.k === 'minus') { ui('thud', { vol: 0.9, rate: 0.85 }); S.sigh(0.15); } else if (L.k === 'empty') S.sigh(); else { ui('stick', { vol: 0.9 }); ui('card', { vol: 0.7, delay: 0.14 }); }
    renderBar(); await after(true, hold); busy = false; $('#undoBtn').disabled = false;
  }
  // النتيجة: الورقة تطير لبطاقة الفريق والعدّاد يتحرك
  async function after(live, hold) {
    const L = G.last; if (!L) return; const to = nm(L.to), self = L.to === L.by;
    if (live && L.k !== 'swap' && L.v) { renderTeams({ hold }); await fly($('#big .val'), L.to, L.v); await count(L.to, hold[L.to], team(L.to).score, L.v); } renderTeams();
    const kind = G.advisor === 'human' ? '' : L.k === 'empty' ? 'empty' : L.sly === null ? 'mute' : L.sly ? 'sly' : 'honest';
    if (kind) { L.re = L.re || pick(N.AFTER[kind]); face(L.sly ? 'is-sly' : 'is-ok'); talk(L.re, L.sly === null ? '' : `<small>${L.sly ? 'كان يناور' : 'كان صادق'}</small>`, !live); } else { face(); talk(`هذا كان شور ${advisorName()}… تصدقونه الجاية؟`, '', !live); }
    if (live) save();
    if (G.phase === 'swap') { const o = G.teams.map((t, j) => ({ t, j })).filter((x) => x.j !== L.to); $('#act').innerHTML = `<p class="q">${to}، مع مين تبدّلون نقاطكم؟</p><div class="targets">${o.map(target).join('')}</div><button type="button" class="btn" data-a="keep">نبقى على نقاطنا (${sc(team(L.to).score)})</button>`; return; }
    const M = L.k === 'plus' ? (self ? `كفو يا ${to}! ${sgn(L.v)}` : `وصلت ${to} ${sgn(L.v)}`) : L.k === 'minus' ? (self ? `معليش يا ${to}… ${sgn(L.v)}` : `راحت على ${to} ${sgn(L.v)}`) : L.k === 'dbl' ? (L.late ? `${to}: ${sgn(L.v)}` : `${to}، ظرف دوركم الجاي ×٢`) : L.k === 'swap' ? (L.with >= 0 ? `${to} و${nm(L.with)} بدّلوا نقاطهم` : `${to} باقين على نقاطهم`) : 'فاضي! ولا أحد كسب ولا خسر';
    const end = G.round >= G.rounds - 1 && G.turn === G.teams.length - 1;
    $('#act').innerHTML = `<p class="msg">${M}${L.x2 ? '<small>الدبل اشتغل!</small>' : L.k === 'dbl' && !L.late ? '<small>بخيره وشره</small>' : ''}</p><button type="button" class="btn btn-primary btn-big" data-a="next">${end ? 'ورّني النتيجة' : `يلا، دور ${nm((G.turn + 1) % G.teams.length)}`}</button>`;
    if (live) { const b = $('#act [data-a="next"]'); if (b) b.focus({ preventScroll: true }); }
  }
  async function doSwap(w) {
    if (busy || G.phase !== 'swap') return; busy = true; snap(); const hold = G.teams.map((t) => t.score); R.swap(G, w); save(); $('#act').innerHTML = '';
    if (w >= 0) { ui('slide', { vol: 0.9 }); ui('slide', { vol: 0.8, delay: 0.22, rate: 1.15 }); renderTeams({ hold }); await Promise.all([fly($(`.team[data-i="${w}"] .sc`), G.to, null, sc(hold[w])), fly($(`.team[data-i="${G.to}"] .sc`), w, null, sc(hold[G.to]))]); }
    renderTeams(); if (w >= 0) [G.to, w].forEach((i) => bump(i, 'pop')); await after(false); busy = false; $('#undoBtn').disabled = false; const b = $('#act [data-a="next"]'); if (b) b.focus({ preventScroll: true });
  }
  const bump = (i, c) => { const e = $(`.team[data-i="${i}"]`); if (e) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); } };
  async function fly(src, i, v, text) {
    const dst = $(`.team[data-i="${i}"] .sc`); if (reduced() || !src || !dst) return; const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect(), e = document.createElement('span'); e.className = 'fly-pt ' + (v == null ? '' : v > 0 ? 'up' : 'down'); e.textContent = text || sgn(v); $('#fxLayer').append(e);
    const w = e.offsetWidth / 2, h = e.offsetHeight / 2, x0 = a.left + a.width / 2 - w, y0 = a.top + a.height / 2 - h, x1 = b.left + b.width / 2 - w, y1 = b.top + b.height / 2 - h;
    await e.animate([{ transform: `translate(${x0}px,${y0}px) scale(1.5)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${(x0 + x1) / 2}px,${Math.max(8, Math.min(y0, y1) - 30)}px) scale(1.3)`, offset: 0.55 }, { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.4,0,.4,1)' }).finished.catch(() => {}); e.remove();
  }
  function count(i, a, b, v) {
    bump(i, v < 0 ? 'hit' : 'pop'); if (v < 0) ui('tap2', { vol: 0.7, rate: 0.8 }); else ui('deal', { vol: 0.7 }); if (reduced()) return; const e = $(`.team[data-i="${i}"] .sc`), t0 = performance.now();
    return new Promise((res) => { const end = setTimeout(res, 900); const f = (t) => { const p = Math.min(1, (t - t0) / 600), x = Math.round((a + (b - a) * (1 - Math.pow(1 - p, 3))) / 5) * 5; e.textContent = sc(p >= 1 ? b : x); e.classList.toggle('neg', x < 0); if (p < 1 && e.isConnected) requestAnimationFrame(f); else { clearTimeout(end); res(); } }; requestAnimationFrame(f); });
  }
  function next() { if (busy || G.phase !== 'result') return; snap(); R.next(G); idle = pick(N.WAIT); if (G.over) { finish(); return; } save(); render({ fresh: true }); ui('slide', { vol: 0.6 }); }

  // ---------- الضغطات ----------
  $('#rack').addEventListener('click', (e) => { const b = e.target.closest('[data-e]'); if (b) choose(+b.dataset.e); });
  $('#stage').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a],[data-t]'); if (!b || busy || !G) return; const a = b.dataset.a;
    if (b.dataset.t != null) { if (G.phase === 'swap') doSwap(+b.dataset.t); else decide(+b.dataset.t); } else if (a === 'take') decide(G.turn); else if (a === 'give') { giving = true; renderAct(); } else if (a === 'back') { giving = false; renderAct(); } else if (a === 'break') breakSeal(); else if (a === 'keep') doSwap(-1); else if (a === 'next') next();
  });

  // =========================================================
  // النهاية
  // =========================================================
  function finish(early) {
    G.over = true; store.del(SAVE_KEY); if (Q && Q.isOpen()) Q.close();
    const rank = G.teams.map((t, i) => ({ t, i })).sort((a, b) => b.t.score - a.t.score), top = rank[0].t.score, W = rank.filter((r) => r.t.score === top), tie = W.length > 1, v = $('#screen-victory'); v.style.setProperty('--tc', tie ? 'var(--accent)' : W[0].t.color);
    $('#victoryKicker').textContent = tie ? 'راس براس!' : 'الظرف الذهبي باسم'; $('#winnerName').textContent = W.map((w) => w.t.name).join(' و'); $('#winnerText').textContent = tie ? `كل واحد بـ${sc(top)} نقطة… ما أحد غلب أحد!` : `${sc(top)} نقطة. كفو والله، تستاهلون!`;
    let place = 0, prev = null; $('#finalBoard').innerHTML = rank.map((r, k) => { if (r.t.score !== prev) { place = k + 1; prev = r.t.score; } return `<li class="${place === 1 ? 'first' : ''}" style="--tc:${r.t.color}"><span class="rk">${ar(place)}</span><span>${esc(r.t.name)}</span><span class="sc">${sc(r.t.score)}</span></li>`; }).join('');
    const rest = G.env.map((e, i) => ({ e, i })).filter((x) => !x.e.open), st = G.stat;
    $('#secret').innerHTML = `${G.advisor === 'auto' && st.honest + st.sly ? `<div class="card"><h2>سر المشاور هالمباراة</h2><p>صدق ${ar(st.honest)} وناور ${ar(st.sly)}. وأكثر حركة كانت تفضحه: <b>${N.TELL[G.tells.strong]}</b>. المباراة الجاية تتغير!</p></div>` : ''}${rest.length ? `<div class="card"><h2>وش كان في الباقي؟</h2><div class="left-list">${rest.slice(0, early ? 36 : 12).map(({ e, i }) => `<span class="slip k-${e.k}"><small>ظرف ${ar(i + 1)}</small><b>${word(e)}</b></span>`).join('')}</div></div>` : ''}`;
    $('#winEnv').innerHTML = `<div class="big env gold c1 c2 open done">${big('', '', '<span class="b-clip"><span class="b-letter k-win"><span class="hd">بريد أثَر</span><span class="val tx">مبروك!</span></span></span>')}</div>`;
    show('screen-victory');
    const cheer = (r) => { if (r === 'off') S.winner(); };
    if (window.AtharFinale) AtharFinale.play({ list: rank.map((r) => ({ name: r.t.name, color: r.t.color, pts: r.t.score, text: `${sc(r.t.score)} نقطة` })), team: true, again: '#againBtn' }).then(cheer); else cheer('off');
  }

  // =========================================================
  // التراجع والتعديل
  // =========================================================
  function undo() {
    if (busy) return; if (!hist.length) { toast('ما فيه شي نتراجع عنه!'); return; } if (Q && Q.isOpen()) Q.close();
    // عدنا قبل اختيار ظرف عُرف شوره أو محتواه: نخلط المقفول حتى لا يستفيد منه أحد
    const known = G.phase !== 'pick' && G.phase !== 'ask'; G = JSON.parse(hist.pop()); giving = false; if (known && (G.phase === 'pick' || G.phase === 'ask')) { R.reshuffle(G); toast('رجّعنا الحركة، وخلطنا الظروف المقفولة'); } else toast('رجّعنا الحركة… ولا كأن شي صار');
    save(); render();
  }
  $('#undoBtn').addEventListener('click', undo);
  let editing = -1;
  $('#teams').addEventListener('click', (e) => { const b = e.target.closest('.team'); if (!b || busy) return; editing = +b.dataset.i; $('#editName').value = team(editing).name; $('#editScore').value = team(editing).score; $('#editModal').hidden = false; });
  $('.score-edit').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) $('#editScore').value = (parseInt($('#editScore').value, 10) || 0) + +b.dataset.d; });
  $('#editSave').addEventListener('click', () => { if (editing < 0) return; const v = parseInt($('#editScore').value, 10); snap(); const t = team(editing); t.name = $('#editName').value.trim() || t.name; if (Number.isFinite(v)) t.score = Math.max(-9999, Math.min(9999, v)); $('#editModal').hidden = true; save(); renderTeams(); renderBar(); $('#undoBtn').disabled = false; if (G.phase === 'advise') renderAct(); else if (G.phase === 'swap' || G.phase === 'result') after(false); });
  $('#editCancel').addEventListener('click', () => { $('#editModal').hidden = true; });

  // =========================================================
  // التشغيل
  // =========================================================
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
  const sb = $('#soundBtn'), syncSnd = () => sb.setAttribute('aria-pressed', String(S.on)); sb.addEventListener('click', () => { S.toggle(); syncSnd(); toast(S.on ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم'); }); syncSnd();
  $('#startBtn').addEventListener('click', () => { if (store.get(SAVE_KEY, null) && !$('#resumeCard').hidden) confirmBox({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'اللعبة الحالية بتروح عليكم.', yes: 'إيه، من جديد', no: 'لا، هوّنت' }, () => newGame()); else newGame(); });
  $('#resumeBtn').addEventListener('click', resume); $('#discardBtn').addEventListener('click', () => { store.del(SAVE_KEY); renderResume(); });
  $('#endBtn').addEventListener('click', () => { if (!busy) confirmBox({ title: 'خلاص، نوقف هنا؟', text: 'بنعدّ ونعلن الفائز قدّام الكل.', yes: 'إيه، علّن الفائز', no: 'لا، كمّلوا' }, () => { if (busy) return; if (Q && Q.isOpen()) Q.close(); finish(true); }); });
  $('#againBtn').addEventListener('click', () => newGame(true)); $('#resetBtn').addEventListener('click', () => { renderSetup(); renderResume(); show('screen-setup'); });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (G && !G.over && !busy && (G.phase === 'pick' || G.phase === 'ask')) renderRack(); }, 150); });

  // صورة البطل: ناور يطلّ من ورا ظرف كبير
  $('#hero').innerHTML = `<svg viewBox="50 18 320 344"><g stroke-linejoin="round" stroke-linecap="round" fill="none"><g class="nw">${N.head()}</g></g><g transform="translate(78 182) rotate(-3 132 80) scale(.88)">${small(0).replace('<svg ', '<svg x="-4" y="-4" width="308" height="198" ')}</g><g stroke-linejoin="round" stroke-linecap="round">${[[92, 196, 1], [326, 183, -1]].map(([x, y, f]) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-14 26Q-20 4 -8 -4Q2 -10 8 0Q18 -8 24 4Q34 0 34 14Q34 28 20 30H-6Q-12 30 -14 26Z" fill="#D9A273" stroke="#2A1B14" stroke-width="4"/><path d="M8 2V12M24 6V14" stroke="#2A1B14" stroke-width="3"/></g>`).join('')}</g></svg>`;
  setTheme(document.documentElement.dataset.theme); if (Q) quiz = Q.settingsUI($('#quizBox'), { game: 'zarf', def: 'none', sources: ['none', 'diwan', 'host'], labels: { none: { t: 'بدون أسئلة', s: 'الأصلية' } } }); renderSetup(); renderResume();
  // للاختبار الآلي فقط: قراءة الحالة
  window.__zarf = { get G() { return G; }, get busy() { return busy; }, set G(g) { G = g; save(); render(); } };
})();
