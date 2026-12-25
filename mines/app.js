/* =========================================================
   حقل الألغام | أثَر للألعاب
   - من ٢ إلى ٨ فرق، وحقل من ٣٠ أو ٣٦ أو ٤٢ أو ٤٨ مربعًا
   - التوزيع بنسب اللعبة الأصلية: ١٤ زيادة، ١٠ خصم، ٦ قنابل لكل ٣٠
   - مفاجآت أثَر الاختيارية: درع، مغناطيس، مضاعف
   - أسئلة من البنوك أو المقدّم أو بدون (assets/athar-quiz.js)
   - تراجع بلا حد، وحفظ تلقائي للمتابعة
   ========================================================= */
(() => {
  'use strict';

  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, drop() {}, chirp() {}, sigh() {}, whoosh() {}, gust() {}, winner() {} };
  const Q = window.AtharQuiz || null;

  // ---------- ثوابت ----------
  const COLORS = ['#E8554E', '#E59A1C', '#1FA971', '#8257E5', '#E0559B', '#0FA3B1', '#2F6FEB', '#7A9A12'];
  const DEF_NAMES = ['النماء', 'الإخاء', 'العطاء', 'الفرسان', 'النجوم', 'الشهب', 'العقبان', 'الرواد'];
  const SIZES = [30, 36, 42, 48];
  const VALUES = [100, 125, 150, 175, 200];
  const BOMB = 300, MAGNET = 150, ADJ = 50;
  const THEMES = ['field', 'noon', 'light', 'navy', 'blue'];
  const ATHAR_THEMES = ['light', 'navy', 'blue'];
  const THEME_KEY = 'athar-mines-theme', CFG_KEY = 'athar-mines-cfg', SAVE_KEY = 'athar-mines-save';
  const KIND = {
    gain:   { ic: '💰', t: 'زيادة!',  c: 'var(--gain)' },
    loss:   { ic: '💸', t: 'خصم!',    c: 'var(--loss)' },
    bomb:   { ic: '💣', t: 'قنبلة!',  c: 'var(--bomb)' },
    shield: { ic: '🛡️', t: 'درع!',    c: 'var(--gold)' },
    magnet: { ic: '🧲', t: 'مغناطيس!', c: 'var(--gold)' },
    double: { ic: '✖️٢', t: 'مضاعف!',  c: 'var(--gold)' }
  };

  // ---------- أدوات ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  // رقم بإشارة معزول حتى لا تنقلب الإشارة داخل النص العربي
  const sgn = (n) => `⁦${n > 0 ? '+' : n < 0 ? '−' : ''}${ar(Math.abs(n))}⁩`;
  const sc = (n) => `⁦${n < 0 ? '−' : ''}${ar(Math.abs(n))}⁩`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 80) : ms));

  // ---------- توزيع الحقل ----------
  function plan(size, extras) {
    let gain = Math.round(size * 14 / 30), loss = Math.round(size * 10 / 30);
    const bomb = size - gain - loss;
    const sp = { shield: 0, magnet: 0, double: 0 };
    if (extras) {
      const k = Math.max(1, Math.round(size / 30));
      sp.shield = sp.magnet = sp.double = k;
      gain -= 2 * k; loss -= k;          // الدرع والمغناطيس بدل زيادة، والمضاعف بدل خصم
    }
    return { gain, loss, bomb, ...sp };
  }
  function buildTiles(size, extras) {
    const p = plan(size, extras), list = [];
    for (let i = 0; i < p.gain; i++) list.push({ k: 'gain', v: pick(VALUES) });
    for (let i = 0; i < p.loss; i++) list.push({ k: 'loss', v: pick(VALUES) });
    for (let i = 0; i < p.bomb; i++) list.push({ k: 'bomb', v: BOMB });
    ['shield', 'magnet', 'double'].forEach((k) => { for (let i = 0; i < p[k]; i++) list.push({ k, v: k === 'magnet' ? MAGNET : 0 }); });
    return shuffle(list).map((t) => ({ ...t, open: false, by: -1 }));
  }
  function layout(size) {
    const mobile = innerWidth < 640;
    const cols = mobile ? 6 : { 30: 6, 36: 6, 42: 7, 48: 8 }[size];
    return { cols, rows: Math.ceil(size / cols) };
  }

  // =========================================================
  // الحالة
  // =========================================================
  const cfg = Object.assign({ n: 4, names: DEF_NAMES.slice(), size: 30, extras: 1, radar: 1, base: 0 }, store.get(CFG_KEY, {}) || {});
  cfg.n = Math.min(8, Math.max(2, +cfg.n || 4));
  if (!SIZES.includes(+cfg.size)) cfg.size = 30;
  while (cfg.names.length < 8) cfg.names.push(DEF_NAMES[cfg.names.length]);

  let G = null;            // اللعبة الحالية
  let hist = [];           // سجل التراجع
  let busy = false;        // أثناء الحفر أو الحركات
  let quiz = null;         // إعدادات الأسئلة
  const saveCfg = () => store.set(CFG_KEY, cfg);
  const save = () => { if (G && !G.over) store.set(SAVE_KEY, { G, hist: hist.slice(-40) }); };
  const snap = () => { hist.push(JSON.stringify(G)); if (hist.length > 200) hist.shift(); updUndo(); };
  const hasQ = () => G && G.qsrc !== 'none';
  const left = () => G.tiles.filter((t) => !t.open).length;

  // =========================================================
  // الأصوات المولّدة (حفر، فتيل، انفجار، درع) بلا موسيقى ولا آلات
  // =========================================================
  const FX = (() => {
    let ctx = null, out = null, nb = null;
    function ac() {
      if (!S.on) return null;
      try {
        if (!ctx) {
          const C = window.AudioContext || window.webkitAudioContext;
          if (!C) return null;
          ctx = new C(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
      } catch { return null; }
    }
    function noise(c) {
      if (!nb) { nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = c.createBufferSource(); s.buffer = nb; s.loop = true; return s;
    }
    function burst(t, { dur, vol, f0, f1 = f0, q = 1, type = 'bandpass', atk = 0.004 }) {
      const c = ctx, s = noise(c), f = c.createBiquadFilter(), g = c.createGain();
      f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.05);
    }
    function thump(t, f0, f1, dur, vol) {
      const c = ctx, o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
    return {
      // ثلاث جرفات رمل
      dig() { const c = ac(); if (!c) return; const t = c.currentTime; [0, 0.2, 0.4].forEach((d, i) => burst(t + d, { dur: 0.16, vol: 0.32 - i * 0.05, f0: 2400, f1: 700, q: 0.7 })); },
      // فحيح الفتيل
      fuse() { const c = ac(); if (!c) return; const t = c.currentTime; burst(t, { dur: 1.1, vol: 0.12, f0: 6000, f1: 4200, q: 2, type: 'highpass', atk: 0.05 }); },
      // انفجار مكتوم
      boom() { const c = ac(); if (!c) return; const t = c.currentTime; burst(t, { dur: 1.4, vol: 0.9, f0: 1400, f1: 60, q: 0.5, type: 'lowpass', atk: 0.006 }); thump(t, 110, 32, 0.9, 0.8); burst(t + 0.05, { dur: 0.6, vol: 0.2, f0: 3000, f1: 800, q: 0.6 }); },
      // ارتطام بالدرع
      clank() { const c = ac(); if (!c) return; const t = c.currentTime; burst(t, { dur: 0.25, vol: 0.4, f0: 2600, q: 9 }); burst(t + 0.02, { dur: 0.5, vol: 0.18, f0: 3900, q: 14 }); },
      // صفّارة إنذار بالفم (صعود)
      whistle() { const c = ac(); if (!c) return; const t = c.currentTime; burst(t, { dur: 0.5, vol: 0.18, f0: 1800, f1: 3200, q: 18 }); }
    };
  })();

  // =========================================================
  // واجهة عامة
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'field';
    document.documentElement.dataset.theme = t;
    store.set(THEME_KEY, t);
    if (ATHAR_THEMES.includes(t)) store.set('athar-theme', t);
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]');
    if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#120F0C';
  }
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    $('#undoBtn').hidden = id !== 'screen-game';
    window.scrollTo(0, 0);
    if (id === 'screen-game') requestAnimationFrame(sizeBoard);
  }

  // نافذة تأكيد داخل الصفحة
  let onYes = null;
  function confirmBox({ title, text, yes }, cb) {
    $('#confirmTitle').textContent = title; $('#confirmText').textContent = text || ''; $('#confirmYes').textContent = yes || 'إيه';
    onYes = cb; $('#confirm').hidden = false; $('#confirmYes').focus();
  }
  $('#confirmYes').addEventListener('click', () => { $('#confirm').hidden = true; const f = onYes; onYes = null; if (f) f(); });
  $('#confirmNo').addEventListener('click', () => { $('#confirm').hidden = true; onYes = null; });

  // =========================================================
  // الإعدادات
  // =========================================================
  function chipSet(box, items, cur, onPick) {
    box.innerHTML = items.map((it) => `<button class="chip" data-v="${it.v}" aria-pressed="${String(it.v) === String(cur)}">${it.t}${it.s ? `<small>${it.s}</small>` : ''}</button>`).join('');
    box.onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; onPick(b.dataset.v); S.tongue(0, 0.2); };
  }
  function bindToggle(box, key) {
    const upd = () => $$('.chip', box).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(cfg[key]))));
    box.onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; cfg[key] = +b.dataset.v; saveCfg(); upd(); renderSetup(); S.tongue(0, 0.2); };
    upd();
  }
  function renderSetup() {
    chipSet($('#counts'), [2, 3, 4, 5, 6, 7, 8].map((v) => ({ v, t: ar(v) })), cfg.n, (v) => { cfg.n = +v; saveCfg(); renderSetup(); });
    const ti = $('#teamInputs');
    ti.innerHTML = Array.from({ length: cfg.n }, (_, i) => `<label class="team-in" style="--tc:${COLORS[i]}"><input data-i="${i}" maxlength="24" value="${esc(cfg.names[i])}" aria-label="اسم الفريق ${ar(i + 1)}"></label>`).join('');
    ti.oninput = (e) => { const i = +e.target.dataset.i; cfg.names[i] = e.target.value; saveCfg(); };
    chipSet($('#sizeChips'), SIZES.map((v) => ({ v, t: ar(v), s: v === 30 ? 'الأصلي' : v === 48 ? 'للفرق الكثيرة' : '' })), cfg.size, (v) => { cfg.size = +v; saveCfg(); renderSetup(); });
    const p = plan(cfg.size, cfg.extras), per = cfg.size / cfg.n;
    $('#sizeNote').innerHTML = `${ar(p.gain)} زيادة · ${ar(p.loss)} خصم · ${ar(p.bomb)} قنبلة${cfg.extras ? ` · ${ar(p.shield + p.magnet + p.double)} مفاجآت` : ''}. تقريبًا ${ar(Math.floor(per))} حفرات لكل فريق${per < 5 ? ' (ننصح بحقل أكبر لهالعدد)' : ''}.`;
    bindToggle($('#baseChips'), 'base');
    bindToggle($('#extraChips'), 'extras');
    bindToggle($('#radarChips'), 'radar');
    $$('[data-extra]').forEach((el) => { el.hidden = !cfg.extras; });
  }

  // =========================================================
  // بدء اللعبة ومتابعتها
  // =========================================================
  function newGame(keepTeams) {
    const qs = quiz ? quiz.get() : { src: 'none' };
    const teams = keepTeams && G ? G.teams.map((t) => ({ name: t.name, color: t.color })) : Array.from({ length: cfg.n }, (_, i) => ({ name: (cfg.names[i] || '').trim() || DEF_NAMES[i], color: COLORS[i] }));
    G = {
      teams: teams.map((t) => ({ ...t, score: cfg.base || 0, shield: 0, double: false })),
      tiles: buildTiles(cfg.size, cfg.extras), size: cfg.size, extras: cfg.extras, radar: cfg.radar,
      qsrc: qs.src, qset: qs, turn: 0, phase: qs.src === 'none' ? 'pick' : 'ask', over: false, moves: 0
    };
    hist = [];
    updUndo(); save(); renderGame(); show('screen-game');
    FX.whistle();
  }
  function resume() {
    const d = store.get(SAVE_KEY, null);
    if (!d || !d.G) return;
    G = d.G; hist = d.hist || [];
    updUndo(); renderGame(); show('screen-game');
    // تحدّثت الصفحة والمربع مكشوف: القنبلة والمغناطيس يرجع اختيار الهدف، والباقي ينتقل دوره
    if (G.phase === 'reveal') {
      const t = G.tiles[G.last];
      if (t && ['bomb', 'magnet'].includes(t.k) && t.target == null) showReveal(G.last); else nextTurn();
    }
  }
  function renderResume() {
    const d = store.get(SAVE_KEY, null);
    const ok = d && d.G && !d.G.over && (d.G.phase === 'reveal' || d.G.tiles.some((t) => !t.open));
    $('#resumeCard').hidden = !ok;
    if (ok) {
      const g = d.G, l = g.tiles.filter((t) => !t.open).length;
      $('#resumeText').textContent = `${g.teams.map((t) => t.name).join('، ')} · باقي ${ar(l)} من ${ar(g.size)} مربعًا`;
    }
  }

  // =========================================================
  // الرسم
  // =========================================================
  function renderGame() {
    renderTeams(); renderBoard(); renderBar(); renderTurn();
  }
  function renderTeams(fx = {}) {
    const box = $('#teams');
    box.dataset.n = G.teams.length;
    box.innerHTML = G.teams.map((t, i) => `
      <div class="team${i === G.turn ? ' turn' : ''}${fx.hit === i ? ' hit' : ''}" data-i="${i}" style="--tc:${t.color}" role="button" tabindex="0" aria-label="${esc(t.name)}: ${t.score} نقطة${i === G.turn ? '، الدور الحالي' : ''}">
        <span class="badge">🎯 الدور الحالي</span>
        <div class="t-name"><span>${esc(t.name)}</span><button class="t-edit" data-edit="${i}" aria-label="تعديل ${esc(t.name)}">✏️</button></div>
        <div class="t-score${t.score < 0 ? ' neg' : ''}${fx.pop === i ? ' pop' : ''}">${sc(t.score)}</div>
        <div class="t-row">
          <div class="t-status">${t.shield ? `<span title="درع">🛡️${t.shield > 1 ? ar(t.shield) : ''}</span>` : ''}${t.double ? '<span title="الحفرة الجاية مضاعفة">✖️٢</span>' : ''}</div>
          <div class="t-adj"><button data-adj="${i}" data-d="-${ADJ}" aria-label="خصم ${ADJ}">−${ar(ADJ)}</button><button data-adj="${i}" data-d="${ADJ}" aria-label="زيادة ${ADJ}">+${ar(ADJ)}</button></div>
        </div>
        ${fx.float && fx.float.i === i ? `<span class="t-float" style="color:${fx.float.v >= 0 ? 'var(--gain)' : 'var(--loss)'}">${sgn(fx.float.v)}</span>` : ''}
      </div>`).join('');
  }
  function tileHTML(t, i) {
    if (!t.open) return `<button class="tile" data-t="${i}" aria-label="المربع ${i + 1}"><span class="stake" aria-hidden="true"></span><span class="num">${ar(i + 1)}</span></button>`;
    const K = KIND[t.k], tm = G.teams[t.by];
    let v = '';
    if (t.k === 'gain') v = sgn(t.v * (t.m || 1));
    else if (t.k === 'loss') v = sgn(-t.v * (t.m || 1));
    else if (t.k === 'bomb') v = t.blocked ? 'انصدّت' : sgn(-t.v * (t.m || 1));
    else if (t.k === 'magnet') v = sgn(t.v * (t.m || 1));
    else v = K.t.replace('!', '');
    return `<div class="tile open k-${t.k}" role="gridcell" aria-label="المربع ${i + 1}: ${K.t}"><span class="n-small">${ar(i + 1)}</span><span class="o-wrap"><span class="o-ic">${K.ic}</span><span class="o-v">${v}</span></span>${tm ? `<span class="who" style="--tc:${tm.color}" title="${esc(tm.name)}"></span>` : ''}</div>`;
  }
  function renderBoard() {
    const b = $('#board'), { cols } = layout(G.size);
    b.style.setProperty('--cols', cols);
    b.innerHTML = G.tiles.map(tileHTML).join('');
    b.classList.toggle('locked', G.phase !== 'pick');
    const veil = $('#askVeil'), t = G.teams[G.turn];
    veil.hidden = !(G.phase === 'ask' && !G.over);
    veil.style.setProperty('--tc', t.color);
    $('#askName').textContent = t.name;
    sizeBoard();
  }
  function sizeBoard() {
    if (!G) return;
    const wrap = $('#boardWrap'); if (!wrap || !wrap.offsetParent) return;
    const { cols, rows } = layout(G.size);
    if (innerWidth < 640) { wrap.style.removeProperty('--bw'); return; }
    const top = wrap.getBoundingClientRect().top + scrollY;
    const avail = Math.max(300, innerHeight - top - 46);
    wrap.style.setProperty('--bw', Math.max(420, Math.round(avail * cols / rows)) + 'px');
  }
  function renderBar() {
    const l = left();
    $('#leftPill').textContent = `باقي ${ar(l)} من ${ar(G.size)}`;
    const r = $('#radar');
    if (!G.radar) { r.innerHTML = ''; return; }
    const cnt = (k) => G.tiles.filter((t) => !t.open && t.k === k).length;
    const sp = cnt('shield') + cnt('magnet') + cnt('double');
    const items = [['gain', 'زيادة', 'var(--gain)'], ['loss', 'خصم', 'var(--loss)'], ['bomb', 'قنبلة', 'var(--bomb)']];
    r.innerHTML = items.map(([k, t, c]) => `<span data-k="${k}" style="--c:${c}"><i></i>${t} ${ar(cnt(k))}</span>`).join('') + (G.extras ? `<span data-k="sp" style="--c:var(--gold)"><i></i>مفاجآت ${ar(sp)}</span>` : '');
  }
  function renderTurn() {
    const t = G.teams[G.turn];
    const b = $('#turnBanner');
    b.style.setProperty('--tc', t.color);
    b.innerHTML = G.over ? 'انكشف الحقل كله!' : G.phase === 'ask' ? `دور <b>${esc(t.name)}</b>: سؤال قبل الحفر` : `دور <b>${esc(t.name)}</b>: اختاروا رقمًا واحفروا`;
  }
  function updUndo() { const u = $('#undoBtn'); u.disabled = !hist.length; u.style.opacity = hist.length ? 1 : .45; }

  // =========================================================
  // الحفر والكشف
  // =========================================================
  function grains(el) {
    if (reduced()) return;
    const r = el.getBoundingClientRect(), layer = $('#fxLayer');
    for (let k = 0; k < 14; k++) {
      const g = document.createElement('span');
      g.className = 'grain';
      g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height * 0.6) + 'px';
      layer.append(g);
      const a = Math.random() * Math.PI - Math.PI, d = 30 + Math.random() * 60;
      g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 40}px) scale(.4)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => g.remove();
    }
  }

  async function dig(i) {
    if (!G || G.over || busy || G.phase !== 'pick') return;
    const t = G.tiles[i]; if (!t || t.open) return;
    busy = true;
    snap();
    const el = $(`.tile[data-t="${i}"]`);
    if (el) { el.classList.add('dig'); grains(el); }
    FX.dig();
    const g = G;
    await wait(650);
    if (G !== g) return; // تراجعوا أثناء الحفر
    const team = G.teams[G.turn], ti = G.turn;
    const m = team.double && ['gain', 'loss', 'bomb', 'magnet'].includes(t.k) ? 2 : 1;
    if (m === 2) team.double = false;
    t.open = true; t.by = ti; t.m = m; G.moves++;
    let fx = {};
    if (t.k === 'gain') { team.score += t.v * m; fx = { pop: ti, float: { i: ti, v: t.v * m } }; S.chirp(0, 3000); S.chirp(0.12, 3600); }
    else if (t.k === 'loss') { team.score -= t.v * m; fx = { pop: ti, float: { i: ti, v: -t.v * m } }; S.sigh(); }
    else if (t.k === 'bomb') { FX.fuse(); }
    else if (t.k === 'shield') { team.shield++; FX.clank(); }
    else if (t.k === 'magnet') { S.whoosh(true); }
    else if (t.k === 'double') { team.double = true; S.gust(); }
    renderBoard(); renderBar(); renderTeams(fx);
    bumpRadar(t.k);
    G.phase = 'reveal'; G.last = i;
    save();
    showReveal(i);
  }

  function bumpRadar(k) {
    const key = ['shield', 'magnet', 'double'].includes(k) ? 'sp' : k;
    const s = $(`#radar [data-k="${key}"]`);
    if (s) { s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }
  }

  let revealTimer = 0;
  function showReveal(i) {
    const t = G.tiles[i], K = KIND[t.k], team = G.teams[t.by], m = t.m || 1;
    const card = $('#revealCard');
    card.style.setProperty('--kc', K.c);
    const others = G.teams.map((x, j) => ({ x, j })).filter((o) => o.j !== t.by);
    const dbl = m === 2 ? '<p class="r-sub">✖️٢ المضاعف اشتغل!</p>' : '';
    let body = '';
    if (t.k === 'gain') body = `<div class="r-val">${sgn(t.v * m)}</div>${dbl}<p class="r-sub">لفريق <b>${esc(team.name)}</b></p>`;
    else if (t.k === 'loss') body = `<div class="r-val">${sgn(-t.v * m)}</div>${dbl}<p class="r-sub">من رصيد <b>${esc(team.name)}</b></p>`;
    else if (t.k === 'bomb' || t.k === 'magnet') {
      const amt = t.v * m, bomb = t.k === 'bomb';
      body = `<div class="r-val">${bomb ? sgn(-amt) : sgn(amt)}</div>${dbl}
        <p class="r-sub">${bomb ? `يا <b>${esc(team.name)}</b>، على مين ترمونها؟` : `يا <b>${esc(team.name)}</b>، من مين تسحبون؟`}</p>
        <div class="targets">${others.map((o) => `<button class="target" data-target="${o.j}" style="--tc:${o.x.color}">${esc(o.x.name)}<small>${sc(o.x.score)}</small>${bomb && o.x.shield ? '<span class="sh">🛡️ عنده درع</span>' : ''}</button>`).join('')}</div>`;
    } else if (t.k === 'shield') body = `<p class="r-sub"><b>${esc(team.name)}</b> محميين من أول قنبلة تنرمى عليهم</p>`;
    else if (t.k === 'double') body = `<p class="r-sub">حفرة <b>${esc(team.name)}</b> الجاية مضاعفة… بخيرها وشرها!</p>`;
    const auto = !['bomb', 'magnet'].includes(t.k);
    card.innerHTML = `<span class="r-num">المربع ${ar(i + 1)}</span><div class="r-ic">${K.ic}</div><h2 class="r-title">${K.t}</h2>${body}
      ${auto ? `<button class="btn btn-primary" id="revealOk">التالي</button><div class="r-bar" style="--t:2.6s"><i></i></div>` : ''}`;
    $('#reveal').hidden = false;
    clearTimeout(revealTimer);
    if (auto) {
      $('#revealOk').focus({ preventScroll: true });
      revealTimer = setTimeout(closeReveal, reduced() ? 2600 : 2600);
    } else busy = true;
    if (auto) busy = false;
    card.onclick = (e) => {
      if (e.target.closest('#revealOk')) closeReveal();
      const b = e.target.closest('[data-target]');
      if (b) strike(i, +b.dataset.target);
    };
  }
  function closeReveal() {
    clearTimeout(revealTimer);
    if ($('#reveal').hidden) return;
    $('#reveal').hidden = true;
    nextTurn();
  }

  // رمي القنبلة أو سحب المغناطيس
  async function strike(i, target) {
    const t = G.tiles[i], from = G.teams[t.by], to = G.teams[target], m = t.m || 1, amt = t.v * m;
    if (t.target != null) return;
    const g = G;
    t.target = target;
    $('#reveal').hidden = true;
    const tileEl = $(`.tile[data-t="${i}"], #board > :nth-child(${i + 1})`);
    const cardEl = $(`.team[data-i="${target}"]`);
    if (t.k === 'bomb') {
      await fly(tileEl, cardEl, '💣'); if (G !== g) return;
      if (to.shield) {
        to.shield--; t.blocked = true; FX.clank(); pop(cardEl, '🛡️');
        renderTeams();
      } else {
        to.score -= amt; FX.boom(); blast(cardEl);
        renderTeams({ hit: target, pop: target, float: { i: target, v: -amt } });
      }
    } else {
      S.whoosh(false);
      await fly(cardEl, $(`.team[data-i="${t.by}"]`), '🧲'); if (G !== g) return;
      to.score -= amt; from.score += amt;
      renderTeams({ pop: t.by, float: { i: t.by, v: amt } });
      S.chirp(0, 3200);
    }
    renderBoard(); save();
    await wait(900);
    if (G !== g) return;
    busy = false;
    nextTurn();
  }

  function center(el) { if (!el) return { x: innerWidth / 2, y: innerHeight / 2 }; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function fly(a, b, ic) {
    return new Promise((res) => {
      if (reduced()) return res();
      const p0 = center(a), p1 = center(b), layer = $('#fxLayer');
      const s = document.createElement('span'); s.className = 'fly-bomb'; s.textContent = ic; layer.append(s);
      const mx = (p0.x + p1.x) / 2, my = Math.min(p0.y, p1.y) - 160;
      const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; const x = (1 - u) ** 2 * p0.x + 2 * (1 - u) * u * mx + u * u * p1.x; const y = (1 - u) ** 2 * p0.y + 2 * (1 - u) * u * my + u * u * p1.y; pts.push({ transform: `translate(${x}px,${y}px) rotate(${u * 540}deg) scale(${1 + Math.sin(u * Math.PI) * .5})` }); }
      s.style.left = '0px'; s.style.top = '0px';
      s.animate(pts, { duration: 850, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => { s.remove(); res(); };
    });
  }
  function blast(el) {
    const p = center(el), layer = $('#fxLayer');
    if (window.AtharArt) { const x = document.createElement('span'); x.className = 'boom-art'; x.innerHTML = AtharArt.img('boom'); x.style.left = p.x + 'px'; x.style.top = p.y + 'px'; layer.append(x); setTimeout(() => x.remove(), 900); }
    ['blast', 'ring'].forEach((c) => { const d = document.createElement('span'); d.className = c; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; layer.append(d); setTimeout(() => d.remove(), 900); });
    document.body.classList.remove('quake'); void document.body.offsetWidth; document.body.classList.add('quake');
    setTimeout(() => document.body.classList.remove('quake'), 600);
  }
  function pop(el, ic) {
    const p = center(el), d = document.createElement('span');
    d.className = 'shield-pop'; d.textContent = ic; d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
    $('#fxLayer').append(d); setTimeout(() => d.remove(), 1100);
  }

  function nextTurn() {
    if (!G) return;
    if (!left()) { finish(); return; }
    G.turn = (G.turn + 1) % G.teams.length;
    G.phase = hasQ() ? 'ask' : 'pick';
    save(); renderGame();
    S.tongue(0, 0.18);
  }

  // =========================================================
  // الأسئلة
  // =========================================================
  function askQuestion() {
    if (!Q || !G || G.phase !== 'ask') return;
    const t = G.teams[G.turn];
    Q.ask({
      settings: G.qset, team: { name: t.name, color: t.color }, cancel: true,
      rightText: 'احفروا! اختاروا مربعكم', wrongText: 'الدور ينتقل للفريق اللي بعدكم',
      sounds: { right: () => S.right(), wrong: () => S.wrong(), tick: () => S.tongue(0, 0.15), open: () => S.whoosh(true) },
      onDone(r) {
        if (r === 'right') { snap(); G.phase = 'pick'; save(); renderGame(); }
        else if (r === 'wrong' || r === 'timeout') { snap(); nextTurn(); }
      }
    });
  }

  // =========================================================
  // النهاية
  // =========================================================
  async function finish() {
    if (G.over) return;
    const g = G;
    await wait(500);
    if (G !== g) return;
    G.over = true; store.del(SAVE_KEY);
    const rank = G.teams.map((t, i) => ({ t, i })).sort((a, b) => b.t.score - a.t.score);
    const top = rank[0].t.score, winners = rank.filter((r) => r.t.score === top);
    const tie = winners.length > 1;
    const v = $('#screen-victory');
    v.style.setProperty('--tc', tie ? 'var(--accent)' : winners[0].t.color);
    $('#victoryKicker').textContent = tie ? 'انكشف الحقل… وتعادل!' : 'انكشف الحقل… والفائز';
    $('#winnerName').textContent = tie ? winners.map((w) => w.t.name).join(' و ') : winners[0].t.name;
    $('#winnerText').textContent = tie ? `تعادلوا على المركز الأول برصيد ${sc(top)} نقطة.` : `برصيد ${sc(top)} نقطة. عبروا الحقل بسلام!`;
    let place = 0, prev = null;
    $('#finalBoard').innerHTML = rank.map((r, k) => { if (r.t.score !== prev) { place = k + 1; prev = r.t.score; } return `<li class="${place === 1 ? 'first' : ''}" style="--tc:${r.t.color}; --i:${k}"><span class="rk">${ar(place)}</span><span class="nm">${esc(r.t.name)}</span><span class="sc">${sc(r.t.score)}</span></li>`; }).join('');
    show('screen-victory');
    const cheer = (r) => { if (r !== 'done') S.winner(); confetti(winners.map((w) => w.t.color).concat(['#F5C542', '#FF7A1A'])); };
    if (window.AtharFinale) AtharFinale.play({ list: rank.map((r) => ({ name: r.t.name, color: r.t.color, pts: r.t.score, text: `${sc(r.t.score)} نقطة` })), team: true, again: '#againBtn' }).then(cheer); else cheer();
  }

  let confRaf = 0;
  function confetti(colors) {
    const cv = $('#confetti'), g = cv.getContext('2d');
    cancelAnimationFrame(confRaf);
    if (reduced()) return;
    const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio;
    const P = Array.from({ length: 160 }, () => ({ x: Math.random() * W, y: -Math.random() * H, w: 6 + Math.random() * 8, h: 8 + Math.random() * 10, vy: 2 + Math.random() * 4, vx: -1.5 + Math.random() * 3, r: Math.random() * 6, vr: -0.2 + Math.random() * 0.4, c: pick(colors) }));
    const t0 = performance.now();
    (function step(now) {
      g.clearRect(0, 0, W, H);
      P.forEach((p) => { p.x += p.vx * devicePixelRatio; p.y += p.vy * devicePixelRatio; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
      if (now - t0 < 7000) confRaf = requestAnimationFrame(step); else g.clearRect(0, 0, W, H);
    })(t0);
  }

  // =========================================================
  // التراجع والتعديل
  // =========================================================
  function undo() {
    if (!hist.length || !G) return;
    if (Q && Q.isOpen && Q.isOpen()) Q.close();
    clearTimeout(revealTimer);
    $('#reveal').hidden = true;
    $('#fxLayer').innerHTML = '';
    G = JSON.parse(hist.pop());
    busy = false;
    updUndo(); save(); renderGame();
    if (!$('#screen-game').classList.contains('active')) show('screen-game');
    S.whoosh(false);
  }
  let editing = -1;
  function openEdit(i) {
    editing = i; const t = G.teams[i];
    $('#editName').value = t.name; $('#editScore').value = t.score;
    $('#editModal').hidden = false; $('#editName').focus();
  }
  $('#editSave').addEventListener('click', () => {
    if (editing < 0) return;
    const t = G.teams[editing], name = $('#editName').value.trim() || t.name, sv = $('#editScore').value.trim(), score = sv === '' ? NaN : Math.round(+sv);
    snap(); t.name = name; if (Number.isFinite(score)) t.score = score;
    $('#editModal').hidden = true; editing = -1; save(); renderGame();
  });
  $('#editCancel').addEventListener('click', () => { $('#editModal').hidden = true; editing = -1; });

  // =========================================================
  // الأحداث
  // =========================================================
  $('#board').addEventListener('click', (e) => {
    const b = e.target.closest('button.tile'); if (!b) return;
    if (G.phase === 'ask') { askQuestion(); return; }
    dig(+b.dataset.t);
  });
  $('#teams').addEventListener('click', (e) => {
    if (busy) return;
    const ed = e.target.closest('[data-edit]');
    if (ed) { openEdit(+ed.dataset.edit); return; }
    const adj = e.target.closest('[data-adj]');
    if (adj) {
      const i = +adj.dataset.adj, d = +adj.dataset.d;
      snap(); G.teams[i].score += d; save();
      renderTeams({ pop: i, float: { i, v: d } }); S.tongue(0, 0.2); return;
    }
    const card = e.target.closest('.team');
    if (card && +card.dataset.i !== G.turn) {
      snap(); G.turn = +card.dataset.i; G.phase = hasQ() ? 'ask' : 'pick'; save(); renderGame(); S.tongue(0, 0.2);
    }
  });
  $('#teams').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('team')) { e.preventDefault(); e.target.click(); } });
  $('#askBtn').addEventListener('click', askQuestion);
  $('#skipAsk').addEventListener('click', () => { snap(); G.phase = 'pick'; save(); renderGame(); });
  $('#undoBtn').addEventListener('click', undo);
  $('#endBtn').addEventListener('click', () => confirmBox({ title: 'ننهي اللعبة الحين؟', text: 'نعلن الترتيب على الأرصدة الحالية، والمربعات الباقية ما تنحسب.', yes: 'إيه، أعلن الفائز' }, () => { if (!busy) { snap(); G.tiles.forEach((t) => { if (!t.open) t.skipped = true; }); finish(); } }));
  $('#againBtn').addEventListener('click', () => newGame(true));
  $('#resetBtn').addEventListener('click', () => { G = null; hist = []; renderSetup(); renderResume(); show('screen-setup'); });
  $('#startBtn').addEventListener('click', () => {
    if (!$('#resumeCard').hidden) confirmBox({ title: 'نبدأ حقل جديد؟', text: 'فيه لعبة محفوظة ما خلصت، والجديدة بتمسحها.', yes: 'إيه، حقل جديد' }, () => newGame(false));
    else newGame(false);
  });
  $('#resumeBtn').addEventListener('click', resume);
  $('#discardBtn').addEventListener('click', () => { store.del(SAVE_KEY); renderResume(); });

  // لوحة المفاتيح للمقدّم: رقم ثم Enter، و Ctrl+Z للتراجع
  let typed = '', typedT = 0;
  document.addEventListener('keydown', (e) => {
    if (!G || !$('#screen-game').classList.contains('active')) return;
    if (e.target.matches('input, textarea')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
    if (!$('#reveal').hidden && e.key === 'Enter' && $('#revealOk')) { e.preventDefault(); closeReveal(); return; }
    if (!$('#reveal').hidden || !$('#editModal').hidden || !$('#confirm').hidden || (Q && Q.isOpen && Q.isOpen())) return;
    const d = '٠١٢٣٤٥٦٧٨٩'.indexOf(e.key) >= 0 ? String('٠١٢٣٤٥٦٧٨٩'.indexOf(e.key)) : e.key;
    if (/^\d$/.test(d)) {
      typed = (typed + d).slice(-2); clearTimeout(typedT); typedT = setTimeout(() => { typed = ''; markTyped(); }, 2500); markTyped();
    } else if (e.key === 'Enter' && typed) {
      const i = +typed - 1; typed = ''; markTyped();
      if (G.phase === 'ask') askQuestion(); else dig(i);
    } else if (e.key === 'Escape') { typed = ''; markTyped(); }
  });
  function markTyped() {
    $$('.tile.typed').forEach((t) => t.classList.remove('typed'));
    if (typed) { const el = $(`.tile[data-t="${+typed - 1}"]`); if (el) el.classList.add('typed'); }
  }
  // إغلاق النوافذ بـ Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('#editModal').hidden) $('#editModal').hidden = true;
    if (!$('#confirm').hidden) $('#confirm').hidden = true;
  });

  addEventListener('resize', () => { if (G && $('#screen-game').classList.contains('active')) renderBoard(); });

  // الثيمات والصوت
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
  setTheme(document.documentElement.dataset.theme);
  const soundBtn = $('#soundBtn');
  const sndLabel = () => { soundBtn.setAttribute('aria-pressed', String(S.on)); soundBtn.setAttribute('aria-label', S.on ? 'اكتم الصوت' : 'شغّل الصوت'); };
  sndLabel();
  soundBtn.addEventListener('click', () => { S.toggle(); sndLabel(); });

  // البداية
  if (Q) quiz = Q.settingsUI($('#quizBox'), { game: 'mines', def: 'diwan', labels: { diwan: { s: 'سؤال بخيارات، والصح يحفر' }, none: { s: 'الحفر على طول بالدور' } } });
  else $('#quizBox').innerHTML = '<p class="muted">تعذّر تحميل الأسئلة، نلعب بدونها.</p>';
  renderSetup(); renderResume();
})();
