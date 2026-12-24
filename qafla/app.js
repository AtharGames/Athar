/* =========================================================
   قَفْلة | لعبة النقاط والمربعات على دفتر
   القواعد الأصلية: خط واحد كل دور، واللي يرسم الضلع الرابع ياخذ المربع ويلعب مرة ثانية.
   الإضافة: «سؤال القفلة» (من البنوك أو المقدّم) قبل أخذ المربع، وتُلغى بخيار «بدون أسئلة».
   الحركة بأرقام «موشن خام»: دخول expo.out ‏٠٫٤٥ث، نابض واحد (ζ=0.6، ω=16)، خروج ٠٫١٨ث،
   تتابع عناقيد لا يتجاوز ٠٫٤٤ث، وعنصر حي واحد وقت الانتظار (قلم صاحب الدور).
   ========================================================= */
(() => {
  'use strict';

  // ---------- أدوات ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };
  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, drop() {}, chirp() {}, sigh() {}, whoosh() {}, gust() {}, winner() {} };
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => !!(mq && mq.matches);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  // رقم ثابت من نص: حتى يبقى تعرّج كل خط نفسه عند إعادة الرسم
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };

  // ---------- الحركة (أرقام موشن خام) ----------
  function springCurve(zeta = 0.6, omega = 16, dur = 0.62, n = 40) {
    const wd = omega * Math.sqrt(1 - zeta * zeta), pts = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * dur;
      pts.push(i === n ? 1 : +(1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t))).toFixed(4));
    }
    return `linear(${pts.join(', ')})`;
  }
  const canLinear = !!(window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)'));
  const E = {
    out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.7,0,.84,0)', pen: 'cubic-bezier(.3,.1,.2,1)',
    spring: canLinear ? springCurve() : 'cubic-bezier(.34,1.5,.64,1)'
  };
  const D = { el: 450, card: 620, exit: 180, line: 190, scribble: 300 };
  document.body.style.setProperty('--spring', E.spring);
  const GAP = [0, 55, 95, 160, 200, 265, 305, 365, 405, 440];
  const gap = (i) => GAP[Math.min(i, GAP.length - 1)];
  const anim = (el, kf, o) => { if (!el || !el.animate || reduced()) return null; try { return el.animate(kf, o); } catch { return null; } };
  const done = (a) => (a && a.finished ? a.finished.catch(() => {}) : Promise.resolve());
  const layer = $('#moLayer');

  // دخول متتابع لعناصر الشاشة: أكبر ٤٪ وأوطى ١٢px ثم تستقر
  function enter(root) {
    $$('[data-in]', root).filter((el) => !el.hidden).forEach((el, i) => {
      anim(el, [{ opacity: 0, transform: 'translateY(12px) scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: D.el, delay: gap(i), easing: E.out, fill: 'backwards' });
    });
  }
  let switching = false;
  async function show(id) {
    const cur = $('.screen.active'), nxt = $('#screen-' + id);
    if (cur === nxt) { enter(nxt); return; }
    switching = true;
    const a = anim(cur, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-28px)' }], { duration: D.exit, easing: E.in, fill: 'forwards' });
    await done(a);
    cur.classList.remove('active'); if (a) a.cancel();
    nxt.classList.add('active');
    window.scrollTo(0, 0);
    enter(nxt);
    switching = false;
  }
  const bump = (el, s = 1.35) => anim(el, [{ transform: `scale(${s})` }, { transform: 'none' }], { duration: D.card, easing: E.spring });
  const shake = (el) => anim(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(8px) rotate(.6deg)' }, { transform: 'translateX(-7px) rotate(-1deg)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out', composite: 'add' });
  // رقم يطفو من مكان الحدث
  function float(text, x, y, color) {
    if (reduced()) return;
    const el = document.createElement('span');
    el.className = 'mo-float'; el.textContent = text; el.style.cssText = `left:${x}px; top:${y}px; --tc:${color};`;
    layer.appendChild(el);
    const a = anim(el, [
      { transform: 'translate(-50%,-30%) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%,-90%) scale(1.14)', opacity: 1, offset: 0.25 },
      { transform: 'translate(-50%,-190%) scale(1)', opacity: 0 }
    ], { duration: 900, easing: E.out });
    done(a).then(() => el.remove());
  }
  // الحركة المميزة عند تبدّل الدور: خط قلم بلون الفريق يمسح أعلى الشاشة
  function sweep(color) {
    if (reduced()) return;
    const w = window.innerWidth;
    const s = svg('svg', { class: 'mo-sweep', viewBox: `0 0 ${w} 10`, preserveAspectRatio: 'none' });
    s.style.setProperty('--tc', color);
    const p = svg('path', { d: `M${w - 6} 5Q${w * 0.66} 1 ${w * 0.4} 6T6 4`, pathLength: 100 }, s);
    p.style.strokeDasharray = '100'; p.style.strokeDashoffset = '100';
    document.body.appendChild(s);
    const a = anim(p, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: D.el, easing: E.out, fill: 'forwards' });
    done(a).then(() => done(anim(s, [{ opacity: 1 }, { opacity: 0 }], { duration: D.exit, easing: E.in, fill: 'forwards' }))).then(() => s.remove());
  }

  // ---------- الأصوات: تسجيلات حقيقية لقلم وورق وطباشير (CC0) ----------
  const Snd = (() => {
    const names = ['line', 'scribble', 'sign', 'tear', 'slide', 'chalk-line', 'chalk-scribble'];
    const bytes = {}, bufs = {}, log = [];
    let ctx = null;
    names.forEach((n) => {
      try { fetch(`sounds/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { bytes[n] = b; if (ctx) dec(n); }).catch(() => {}); } catch { /* تجاهل */ }
    });
    function dec(n) {
      if (!bytes[n] || bufs[n] || !ctx) return;
      try { ctx.decodeAudioData(bytes[n].slice(0), (b) => { bufs[n] = b; }, () => {}); } catch { /* تجاهل */ }
    }
    function unlock() {
      try {
        if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); }
        names.forEach(dec);
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      } catch { /* تجاهل */ }
    }
    function play(n, { vol = 1, rate = 1, delay = 0 } = {}) {
      if (!S.on) return false;            // الكتم يسكّت كل شي
      unlock(); log.push(n);
      const b = bufs[n];
      if (!ctx || !b) return false;
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
      src.connect(g).connect(ctx.destination);
      src.start(ctx.currentTime + delay);
      return true;
    }
    return { play, unlock, log };
  })();
  window.__qaflaSnd = Snd.log;   // للاختبار الآلي فقط
  document.addEventListener('pointerdown', Snd.unlock, { passive: true });
  const jitter = () => 0.93 + Math.random() * 0.16;
  // في ثيم السبورة: الخط والتظليل بصوت الطباشير
  const pen = (kind) => (document.documentElement.dataset.theme === 'sabbura' ? 'chalk-' + kind : kind);

  // ---------- النصوص (عفوية، من مرجع عبارات أثَر) ----------
  const T = {
    turn: ['يله دوركم {t}', 'دور الأساطير {t}', 'دور فريق الطحاطيح {t}', 'القلم معكم يا {t}… خطّوا'],
    first: ['بسم الله… البداية مع {t}'],
    again: ['كفو يا {t}! قفلتوها… ولكم خط زيادة', 'ضربة معلّم يا {t}! خطّوا مرة ثانية', 'عداكم العيب يا {t}! لكم خط زيادة', 'يا سلام عليكم يا {t}! كمّلوا', 'هذا الشغل يا {t}! لكم خط زيادة'],
    double: ['قفلتين بخط واحد! ايش الفن دا يا {t}!'],
    lost: ['أفا! الجواب غلط… طار المربع', 'وييين خطأ! راح المربع', 'راحت عليكم يا {t}! طار المربع', 'فشلتونا خطأ! راح المربع'],
    taken: ['على هونك! الخط هذا مخطوط', 'ممنوع يا محترم! مخطوط من قبل'],
    undo: 'رجّعنا الحركة… ولا كأن شي صار',
    noUndo: 'ما فيه شي نتراجع عنه!',
    full: 'اللوحة امتلت… نعدّ المربعات!',
    soundOn: 'رجّعنا الصوت', soundOff: 'سكّرنا الصوت… على راحتكم',
    winK: ['الفائز بلا منازع', 'الفااائز ويستاهل', 'هذي الهيبة!'],
    winT: ['بـ{n} مربع… مبروك يا وحوش!', 'كفو والله، تستاهلون! {n} مربع', 'ما قصّرتوا يا أبطال! {n} مربع']
  };
  const tname = (t) => `<b style="--tc:${t.color}">${esc(t.name)}</b>`;
  const say = (k, t) => { const v = T[k]; return (Array.isArray(v) ? pick(v) : v).replace('{t}', t ? tname(t) : ''); };

  // ---------- الثيم ----------
  const THEME_KEY = 'athar-qafla-theme';
  const THEMES = ['daftar', 'sabbura', 'light', 'navy', 'blue'];
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'daftar';
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem(THEME_KEY, t);
      if (['light', 'navy', 'blue'].includes(t)) localStorage.setItem('athar-theme', t);
    } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
  }

  // ---------- التأكيد داخل الصفحة ----------
  function confirmBox(title, text, yes, no) {
    return new Promise((res) => {
      const m = $('#confirm');
      $('#confirmTitle').textContent = title; $('#confirmText').textContent = text || '';
      $('#confirmYes').textContent = yes; $('#confirmNo').textContent = no;
      m.hidden = false;
      anim($('.modal-card', m), [{ transform: 'translateY(60px) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: 'none', opacity: 1 }], { duration: D.card, easing: E.spring });
      const close = (v) => { m.hidden = true; $('#confirmYes').onclick = $('#confirmNo').onclick = null; res(v); };
      $('#confirmYes').onclick = () => close(true);
      $('#confirmNo').onclick = () => close(false);
      $('#confirmYes').focus({ preventScroll: true });
    });
  }

  // ---------- الإعداد ----------
  const COLORS = ['#E8554E', '#1FA971', '#E59A1C', '#8257E5', '#E0559B', '#0FA3B1'];
  const NAMES = ['النماء', 'الإخاء', 'العطاء', 'الوفاء'];
  const SIZES = [{ n: 4, t: '٤×٤', s: 'على السريع' }, { n: 6, t: '٦×٦', s: 'الأصلية' }, { n: 8, t: '٨×٨', s: 'لأهل النفَس الطويل' }];
  const SETUP_KEY = 'athar-qafla-setup', GAME_KEY = 'athar-qafla-game';
  const setup = Object.assign({ count: 2, names: [...NAMES], colors: COLORS.slice(0, 4), size: 6 }, store.get(SETUP_KEY) || {});
  if (![2, 3, 4].includes(setup.count)) setup.count = 2;
  if (!SIZES.some((z) => z.n === setup.size)) setup.size = 6;

  // حرف الفريق داخل مربعاته (مثل A و B في الورقة)
  function letterOf(name) {
    const s = String(name || '').trim().replace(/^فريق\s+/, '').replace(/^ال(?=.)/, '').replace(/[ً-ْـ]/g, '');
    return s ? [...s][0] : '؟';
  }
  function teamLetters(names) {
    const ls = names.map(letterOf);
    return ls.map((l, i) => (ls.indexOf(l) !== i || ls.lastIndexOf(l) !== i ? ar(i + 1) : l));
  }

  function renderSetup() {
    $('#counts').innerHTML = [2, 3, 4].map((c) => `<button type="button" class="chip" data-count="${c}" aria-pressed="${setup.count === c}">${c === 2 ? 'فريقين' : ar(c) + ' فرق'}</button>`).join('');
    $('#sizes').innerHTML = SIZES.map((z) => `<button type="button" class="chip" data-size="${z.n}" aria-pressed="${setup.size === z.n}">${z.t}<small>${z.s}</small></button>`).join('');
    const names = setup.names.slice(0, setup.count), ls = teamLetters(names.map((n, i) => n || NAMES[i]));
    $('#teamInputs').innerHTML = names.map((n, i) => `
      <div class="team-row" style="--tc:${setup.colors[i]}">
        <button type="button" class="swatch" data-color="${i}" aria-label="غيّر لون الفريق">${esc(ls[i])}</button>
        <input type="text" maxlength="16" autocomplete="off" data-name="${i}" value="${esc(n)}" placeholder="${NAMES[i]}" aria-label="اسم الفريق ${ar(i + 1)}">
      </div>`).join('');
    $('#resumeBtn').hidden = !store.get(GAME_KEY);
  }
  const saveSetup = () => store.set(SETUP_KEY, setup);

  let quizUI = null;
  function initSetup() {
    renderSetup();
    $('#counts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-count]'); if (!b) return;
      setup.count = +b.dataset.count; saveSetup(); renderSetup(); S.tongue(0, 0.2);
      $$('.team-row').slice(-1).forEach((r) => bump(r, 1.06));
    });
    $('#sizes').addEventListener('click', (e) => {
      const b = e.target.closest('[data-size]'); if (!b) return;
      setup.size = +b.dataset.size; saveSetup(); renderSetup(); S.tongue(0, 0.2);
    });
    $('#teamInputs').addEventListener('input', (e) => {
      const i = e.target.dataset.name; if (i == null) return;
      setup.names[+i] = e.target.value; saveSetup();
      const ls = teamLetters(setup.names.slice(0, setup.count).map((n, k) => n.trim() || NAMES[k]));
      $$('.swatch').forEach((s, k) => { s.textContent = ls[k]; });
    });
    $('#teamInputs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-color]'); if (!b) return;
      const i = +b.dataset.color, used = setup.colors.slice(0, setup.count);
      let k = COLORS.indexOf(setup.colors[i]);
      do { k = (k + 1) % COLORS.length; } while (used.includes(COLORS[k]));
      // لو اللون مستخدم عند فريق مخفي، نبدّل معه
      const j = setup.colors.indexOf(COLORS[k]);
      if (j >= 0) setup.colors[j] = setup.colors[i];
      setup.colors[i] = COLORS[k]; saveSetup();
      b.parentElement.style.setProperty('--tc', COLORS[k]); bump(b, 1.2); S.drop(520, 0, 0.16);
    });
    if (window.AtharQuiz) {
      quizUI = AtharQuiz.settingsUI($('#quizSetup'), {
        game: 'qafla', def: 'diwan', sources: ['diwan', 'host', 'none'],
        labels: { diwan: { s: 'سؤال بخيارات قبل كل قفلة' }, host: { s: 'يسأل قبل كل قفلة ويحكم' }, none: { t: 'بدون أسئلة', s: 'خط وقفلة على الأصول' } }
      });
    } else {
      $('#quizSetup').closest('.card').hidden = true;
    }
    $('#startBtn').addEventListener('click', () => { S.whoosh(true); newGame(); });
    $('#resumeBtn').addEventListener('click', () => { const g = store.get(GAME_KEY); if (g) { G = g; G.hist = []; startBoard(false); } });
  }

  // ---------- حالة اللعبة ----------
  // edges: {معرّف الخط: رقم الفريق اللي رسمه} | boxes: null فاضي، رقم فريق، أو ‎-1 «طار»
  let G = null, busy = false;
  const CELL = 64, PAD = 30;
  const eid = (k, r, c) => `${k}-${r}-${c}`;
  const sides = (b) => { const r = Math.floor(b / G.n), c = b % G.n; return [eid('h', r, c), eid('h', r + 1, c), eid('v', r, c), eid('v', r, c + 1)]; };
  function boxesOf(id) {
    const [k, r, c] = id.split('-').map((x, i) => (i ? +x : x)), out = [];
    if (k === 'h') { if (r > 0) out.push((r - 1) * G.n + c); if (r < G.n) out.push(r * G.n + c); }
    else { if (c > 0) out.push(r * G.n + c - 1); if (c < G.n) out.push(r * G.n + c); }
    return out;
  }
  const counts = () => G.teams.map((_, i) => G.boxes.filter((b) => b === i).length);
  const leftBoxes = () => G.boxes.filter((b) => b === null).length;
  const snap = () => JSON.stringify({ edges: G.edges, boxes: G.boxes, turn: G.turn, last: G.last });
  const saveGame = () => { const { hist, ...rest } = G; store.set(GAME_KEY, rest); };

  function newGame() {
    const names = setup.names.slice(0, setup.count).map((n, i) => n.trim() || NAMES[i]);
    const ls = teamLetters(names);
    G = {
      n: setup.size, turn: 0, edges: {}, boxes: Array(setup.size * setup.size).fill(null), last: null, over: false, hist: [],
      teams: names.map((name, i) => ({ name, color: setup.colors[i], letter: ls[i] })),
      quiz: quizUI ? quizUI.get() : { src: 'none' }
    };
    startBoard(true);
  }

  async function startBoard(fresh) {
    busy = false;
    buildScores(); buildBoard(); refresh();
    setSpeech(say(fresh ? 'first' : 'turn', G.teams[G.turn]), false);
    await show('game');
    dotsIn();
    if (fresh) Snd.play('slide', { vol: 0.8 });
    saveGame();
  }

  // ---------- اللوحة ----------
  const board = $('#board');
  let gBoxes, gLines, gGhosts, gHits, gDots, gFx;
  const dot = (r, c) => [PAD + c * CELL, PAD + r * CELL];
  function ends(id) {
    const [k, r, c] = id.split('-').map((x, i) => (i ? +x : x));
    return k === 'h' ? [dot(r, c), dot(r, c + 1)] : [dot(r, c), dot(r + 1, c)];
  }
  // مسار متعرّج قليلًا مثل خط اليد
  function linePath(id, rev) {
    let [a, b] = ends(id); if (rev) [a, b] = [b, a];
    // التعرّج في هندسة المسار نفسها (بلا فلتر SVG حتى يبقى الرسم خفيفًا على الجوال)
    const horiz = id[0] === 'h', o1 = (hash(id) - 0.5) * 5, o2 = (hash(id + 'x') - 0.5) * 5;
    const pt = (t, o) => [(a[0] + (b[0] - a[0]) * t + (horiz ? 0 : o)).toFixed(1), (a[1] + (b[1] - a[1]) * t + (horiz ? o : 0)).toFixed(1)];
    const c1 = pt(0.3, o1), c2 = pt(0.7, o2);
    return `M${a[0]} ${a[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;
  }

  function buildBoard() {
    const W = PAD * 2 + G.n * CELL;
    board.innerHTML = '';
    board.setAttribute('viewBox', `0 0 ${W} ${W}`);
    board.classList.remove('locked');
    gBoxes = svg('g', { class: 'boxes' }, board);
    gGhosts = svg('g', { class: 'ghosts' }, board);
    gLines = svg('g', { class: 'lines' }, board);
    gHits = svg('g', { class: 'hits' }, board);
    gDots = svg('g', { class: 'dots' }, board);
    gFx = svg('g', { class: 'fx' }, board);
    const addEdge = (id) => {
      const [a, b] = ends(id), h = id[0] === 'h', mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, q = CELL / 2;
      svg('path', { class: 'ghost', d: linePath(id), 'data-g': id }, gGhosts);
      // منطقة اللمس: معيّن حول الخط، فما تتداخل مناطق الخطوط المتجاورة
      const pts = h ? `${a[0]},${a[1]} ${mx},${my - q} ${b[0]},${b[1]} ${mx},${my + q}` : `${a[0]},${a[1]} ${mx + q},${my} ${b[0]},${b[1]} ${mx - q},${my}`;
      svg('polygon', { class: 'hit', points: pts, 'data-id': id }, gHits);
    };
    for (let r = 0; r <= G.n; r++) for (let c = 0; c < G.n; c++) addEdge(eid('h', r, c));
    for (let r = 0; r < G.n; r++) for (let c = 0; c <= G.n; c++) addEdge(eid('v', r, c));
    for (let r = 0; r <= G.n; r++) for (let c = 0; c <= G.n; c++) { const [x, y] = dot(r, c); svg('circle', { class: 'dot', cx: x, cy: y, r: 5.4, 'data-r': r, 'data-c': c }, gDots); }
    // رسم الحالة الموجودة بلا حركة (تكملة لعبة أو تراجع)
    Object.keys(G.edges).forEach((id) => drawLine(id, G.edges[id], false));
    G.boxes.forEach((o, b) => { if (o !== null) drawBox(b, o, false); });
  }

  // دخول النقاط: تتابع شعاعي من المركز، أقصاه ٠٫٣ث
  function dotsIn() {
    const mid = G.n / 2, max = Math.hypot(mid, mid) || 1;
    $$('.dot', gDots).forEach((d) => {
      const dl = (Math.hypot(+d.dataset.r - mid, +d.dataset.c - mid) / max) * 300;
      anim(d, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 520, delay: dl, easing: E.spring, fill: 'backwards' });
    });
  }

  function drawLine(id, team, animate, rev) {
    const t = G.teams[team];
    $$('.ln.last', gLines).forEach((l) => l.classList.remove('last'));
    const p = svg('path', { class: 'ln' + (id === G.last ? ' last' : ''), d: linePath(id, rev), 'data-l': id }, gLines);
    p.style.setProperty('--tc', t.color);
    const hit = $(`[data-id="${id}"]`, gHits); if (hit) hit.classList.add('done');
    const gh = $(`[data-g="${id}"]`, gGhosts); if (gh) gh.remove();
    if (!animate || reduced()) return Promise.resolve();
    const len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    const a = anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: D.line, easing: E.pen, fill: 'forwards' });
    done(a).then(() => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; if (a) a.cancel(); });
    // القلم بلون الفريق يمشي مع الخط ثم يرتفع
    let [s, e] = ends(id); if (rev) [s, e] = [e, s];
    const g = svg('g', { class: 'pencil' }, gFx);
    g.style.setProperty('--pc-body', t.color);
    svg('use', { href: '#pencil', transform: 'scale(1.55)' }, g);
    const pa = anim(g, [
      { transform: `translate(${s[0]}px,${s[1]}px) rotate(6deg)`, opacity: 1 },
      { transform: `translate(${e[0]}px,${e[1]}px) rotate(-5deg)`, opacity: 1 }
    ], { duration: D.line, easing: E.pen, fill: 'forwards' });
    done(pa).then(() => done(anim(g, [
      { transform: `translate(${e[0]}px,${e[1]}px) rotate(-5deg)`, opacity: 1 },
      { transform: `translate(${e[0] + 10}px,${e[1] - 16}px) rotate(4deg)`, opacity: 0 }
    ], { duration: D.exit, easing: E.in, fill: 'forwards' }))).then(() => g.remove());
    return done(a);
  }

  // تظليل المربع بخربشة متعرّجة
  function scribblePath(b) {
    const r = Math.floor(b / G.n), c = b % G.n, [x, y] = dot(r, c), m = 11, L = x + m, R = x + CELL - m, top = y + m, h = CELL - m * 2, n = 6;
    let d = '';
    for (let k = 0; k <= n; k++) {
      const j = (hash(`s${b}-${k}`) - 0.5) * 6, px = (k % 2 ? L : R) + j, py = top + (h / n) * k + (k % 2 ? 2 : -2);
      d += `${k ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    return d;
  }
  function drawBox(b, owner, animate, delay = 0) {
    const r = Math.floor(b / G.n), c = b % G.n, [x, y] = dot(r, c), lost = owner === -1, t = lost ? null : G.teams[owner];
    const g = svg('g', { class: 'bx' + (lost ? ' lost' : ''), 'data-b': b }, gBoxes);
    if (t) g.style.setProperty('--tc', t.color);
    const tint = svg('rect', { class: 'tint', x: x + 3, y: y + 3, width: CELL - 6, height: CELL - 6, rx: 4 }, g);
    const m = 15;
    const scr = svg('path', { class: 'scr', d: lost ? `M${x + m} ${y + m}L${x + CELL - m} ${y + CELL - m}M${x + CELL - m} ${y + m}L${x + m} ${y + CELL - m}` : scribblePath(b) }, g);
    let txt = null;
    if (t) { txt = svg('text', { x: x + CELL / 2, y: y + CELL / 2 + 11, 'text-anchor': 'middle', 'font-size': 31 }, g); txt.textContent = t.letter; }
    if (!animate || reduced()) return;
    const len = scr.getTotalLength();
    scr.style.strokeDasharray = len; scr.style.strokeDashoffset = len;
    anim(tint, [{ opacity: 0 }, { opacity: lost ? 0.08 : 0.13 }], { duration: 200, delay, fill: 'backwards' });
    const a = anim(scr, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: lost ? 220 : D.scribble, delay, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    done(a).then(() => { scr.style.strokeDasharray = ''; scr.style.strokeDashoffset = ''; if (a) a.cancel(); });
    // الحرف «ينكتب»: يدخل أكبر ١٤٪ وأوطى ١٢px ثم يستقر بنابض
    if (txt) anim(txt, [{ transform: 'translateY(12px) scale(1.14)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'none', opacity: 1 }], { duration: D.card, delay: delay + 110, easing: E.spring, fill: 'backwards' });
    if (!lost) setTimeout(() => dust(x + CELL / 2, y + CELL / 2, t.color), delay + 150);
  }
  // غبار رصاص يتطاير عند القفلة
  function dust(x, y, color) {
    if (reduced() || !gFx) return;
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.5, dist = 26 + Math.random() * 22;
      const c = svg('circle', { class: 'dust', cx: x, cy: y, r: 2 + Math.random() * 2.4 }, gFx);
      if (i % 2) c.style.fill = color;
      const a = anim(c, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist + 10}px)`, opacity: 0 }], { duration: 520, easing: E.out, fill: 'forwards' });
      done(a).then(() => c.remove());
    }
  }

  // ---------- لوحة النتائج والكلام ----------
  const UL = '<svg class="ul" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M98 4Q70 0 48 5T2 3"/></svg>';
  const PEN = '<svg class="pen" viewBox="-2 -42 44 44" aria-hidden="true"><use href="#pencil"/></svg>';
  function buildScores() {
    const box = $('#scores');
    box.style.setProperty('--n', G.teams.length); box.dataset.n = G.teams.length;
    box.innerHTML = G.teams.map((t, i) => `
      <button type="button" class="team" data-team="${i}" style="--tc:${t.color}; --pc-body:${t.color}" aria-label="${esc(t.name)}">
        <span class="badge">${esc(t.letter)}</span><span class="nm">${esc(t.name)}</span><span class="sc">٠</span>${UL}${PEN}
      </button>`).join('');
  }
  function refresh() {
    const cs = counts();
    $$('.team').forEach((el, i) => {
      const was = el.classList.contains('on');
      el.classList.toggle('on', i === G.turn && !G.over);
      el.setAttribute('aria-current', String(i === G.turn));
      const sc = $('.sc', el), v = ar(cs[i]);
      if (sc.textContent !== v) { sc.textContent = v; bump(sc); }
      if (!was && i === G.turn) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
    });
    $('#leftNow').textContent = ar(leftBoxes());
    board.style.setProperty('--tc', G.teams[G.turn].color);
  }
  const speech = $('#speech');
  function setSpeech(html, animate = true) {
    speech.innerHTML = html;
    if (animate) anim(speech, [{ transform: 'translateY(12px) scale(1.1)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: D.el, easing: E.out });
  }

  // ---------- اللعب ----------
  function nextTurn(msg) {
    G.turn = (G.turn + 1) % G.teams.length;
    refresh();
    setSpeech(msg || say('turn', G.teams[G.turn]));
    sweep(G.teams[G.turn].color);
  }

  function play(id, rev) {
    if (!G || G.over || busy || switching) return;
    if (id in G.edges) {
      const l = $(`[data-l="${id}"]`, gLines);
      if (l) anim(l, [{ transform: 'translate(0,0)' }, { transform: 'translate(2px,-2px)' }, { transform: 'translate(-2px,2px)' }, { transform: 'translate(0,0)' }], { duration: 260 });
      setSpeech(say('taken')); S.tongue(0, 0.25);
      return;
    }
    G.hist.push(snap()); if (G.hist.length > 80) G.hist.shift();
    const team = G.turn;
    G.edges[id] = team; G.last = id;
    const closed = boxesOf(id).filter((b) => G.boxes[b] === null && sides(b).every((e) => e in G.edges));
    Snd.play(pen('line'), { rate: jitter(), vol: 0.95 });
    const drawn = drawLine(id, team, true, rev);
    if (!closed.length) { nextTurn(); saveGame(); return; }
    // الضلع الرابع: قفلة. بدون أسئلة: التظليل يبدأ والخط لسه ينرسم، واللمس ما ينقفل
    if (!window.AtharQuiz || !G.quiz || G.quiz.src === 'none') { claim(closed, team, 90); return; }
    busy = true; board.classList.add('locked');
    drawn.then(() => {
      const t = G.teams[team];
      return Promise.resolve().then(() => AtharQuiz.ask({
        settings: G.quiz, team: { name: t.name, color: t.color }, kicker: 'سؤال القفلة',
        rightText: closed.length > 1 ? 'المربعين لكم… وخط زيادة' : 'المربع لكم… وخط زيادة',
        wrongText: 'طار المربع… والقلم للي بعدكم',
        sounds: { open: () => Snd.play('slide', { vol: 0.8 }), right: () => S.right(), wrong: () => S.wrong() },
        onDone: (res) => (res === 'right' ? claim(closed, team) : lose(closed, team))
      }));
    });
  }

  function boxPoint(b) {
    const r = Math.floor(b / G.n), c = b % G.n, bb = board.getBoundingClientRect(), k = bb.width / (PAD * 2 + G.n * CELL);
    return [bb.left + (PAD + (c + 0.5) * CELL) * k, bb.top + (PAD + (r + 0.5) * CELL) * k];
  }

  function claim(closed, team, base = 0) {
    const t = G.teams[team];
    closed.forEach((b, i) => {
      G.boxes[b] = team;
      drawBox(b, team, true, base + i * 110);
      Snd.play(pen('scribble'), { rate: jitter(), delay: (base + i * 110) / 1000 });
    });
    const [fx, fy] = boxPoint(closed[0]);
    setTimeout(() => float('+' + ar(closed.length), fx, fy, t.color), base + 120);
    refresh();
    setTimeout(() => S.drop(560, 0, 0.14), base + 200);
    setSpeech(say(closed.length > 1 ? 'double' : 'again', t));
    afterBox();
  }

  function lose(closed, team) {
    closed.forEach((b, i) => { G.boxes[b] = -1; drawBox(b, -1, true, i * 90); });
    Snd.play('tear', { vol: 0.9 });
    shake($('.board-paper'));
    const msg = say('lost', G.teams[team]);
    if (leftBoxes()) { nextTurn(msg); } else { refresh(); setSpeech(msg); }
    afterBox();
  }

  function afterBox() {
    saveGame();
    if (!leftBoxes()) {
      busy = true; board.classList.add('locked');
      setTimeout(() => setSpeech(T.full), 450);
      setTimeout(() => endGame(), 1250);
      return;
    }
    busy = false; board.classList.remove('locked');
  }

  function undo() {
    if (busy || !G || G.over) return;
    const h = G.hist.pop();
    if (!h) { setSpeech(T.noUndo); S.tongue(0, 0.25); return; }
    Object.assign(G, JSON.parse(h));
    buildBoard(); refresh(); setSpeech(T.undo); S.whoosh(false); saveGame();
  }

  // ---------- النهاية ----------
  async function endGame() {
    G.over = true; busy = true; store.del(GAME_KEY);
    const cs = counts(), max = Math.max(...cs), tops = G.teams.filter((_, i) => cs[i] === max);
    const order = G.teams.map((t, i) => ({ t, n: cs[i] })).sort((a, b) => b.n - a.n);
    const wn = $('#winnerName'), wt = $('.w-text', wn);
    let kicker, text;
    if (max === 0) { kicker = 'أفا!'; wt.textContent = 'ولا مربع!؟'; text = 'ما أحد أخذ ولا مربع… شكلكم جايين تتفرجون، نعيدها؟'; wn.style.removeProperty('--tc'); }
    else if (tops.length > 1) { kicker = 'ما أحد غلب أحد!'; wt.textContent = 'راس براس!'; text = `كل فريق بـ${ar(max)}… الحسم عند المقدّم`; wn.style.removeProperty('--tc'); }
    else { kicker = pick(T.winK); wt.textContent = tops[0].name; text = pick(T.winT).replace('{n}', ar(max)); wn.style.setProperty('--tc', tops[0].color); }
    $('#victoryKicker').textContent = kicker; $('#winnerText').textContent = text;
    $('#finalBoard').innerHTML = order.map((o) => `<div class="row${o.n === max && max > 0 ? ' top' : ''}" style="--tc:${o.t.color}"><span class="badge">${esc(o.t.letter)}</span><span>${esc(o.t.name)}</span><b>${ar(o.n)}</b></div>`).join('');
    // نسخة مصغّرة من الورقة النهائية
    const copy = board.cloneNode(true);
    copy.removeAttribute('id'); $$('.hits,.ghosts,.fx', copy).forEach((x) => x.remove());
    $('#finalPaper').replaceChildren(copy);
    const line = $('.w-line path', wn);
    line.style.strokeDashoffset = reduced() ? '0' : '100';
    await show('victory');
    const won = max > 0 && tops.length === 1;
    let r = 'off'; const cnt = (n) => (n === 1 ? 'مربع واحد' : n === 2 ? 'مربعين' : `${ar(n)} ${n > 2 && n < 11 ? 'مربعات' : 'مربع'}`);
    if (max > 0 && window.AtharFinale) r = await AtharFinale.play({ list: order.map((o) => ({ name: o.t.name, color: o.t.color, pts: o.n, text: cnt(o.n) })), team: true, again: '#againBtn' });
    if (max <= 0) S.sigh(); else if (r !== 'done') S.winner();
    // اسم الفائز ينكتب من اليمين، ثم يُسطَّر تحته
    Snd.play('sign', { vol: 0.9 });
    const a = anim(wt, [{ clipPath: 'inset(-20% 0 -20% 100%)' }, { clipPath: 'inset(-20% 0 -20% 0)' }], { duration: 900, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'backwards' });
    done(a).then(() => anim(line, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: D.el, easing: E.out, fill: 'forwards' }));
    $$('#finalBoard .row').forEach((r, i) => anim(r, [{ transform: 'translateY(60px) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: 'none', opacity: 1 }], { duration: D.card, delay: 500 + gap(i), easing: E.spring, fill: 'backwards' }));
    if (max > 0) confetti(won ? [tops[0].color, tops[0].color, ...G.teams.map((t) => t.color)] : G.teams.map((t) => t.color));
  }

  // قصاصات ورق ومربعات صغيرة
  let confRaf = 0;
  function confetti(colors) {
    const cv = $('#confetti'); cancelAnimationFrame(confRaf);
    if (reduced() || !cv.getContext) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, x = cv.getContext('2d');
    const P = Array.from({ length: 110 }, (_, i) => ({
      x: W * (0.1 + Math.random() * 0.8), y: -Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 3 * dpr, vy: (2 + Math.random() * 3.5) * dpr,
      s: (7 + Math.random() * 9) * dpr, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25, c: colors[i % colors.length], box: i % 3 === 0
    }));
    const t0 = performance.now();
    (function frame(now) {
      const el = now - t0; x.clearRect(0, 0, W, H);
      if (el > 4200) return;
      x.globalAlpha = el > 3400 ? 1 - (el - 3400) / 800 : 1;
      P.forEach((p) => {
        p.x += p.vx + Math.sin((el + p.s * 90) / 380) * dpr; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r);
        if (p.box) { x.strokeStyle = p.c; x.lineWidth = 2.4 * dpr; x.strokeRect(-p.s / 2, -p.s / 2, p.s, p.s); }
        else { x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
        x.restore();
      });
      confRaf = requestAnimationFrame(frame);
    })(t0);
  }

  // ---------- الربط ----------
  function init() {
    setTheme(document.documentElement.dataset.theme);
    $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
    const sb = $('#soundBtn');
    sb.setAttribute('aria-pressed', String(!!S.on));
    sb.addEventListener('click', () => {
      const on = S.toggle(); sb.setAttribute('aria-pressed', String(on));
      if ($('#screen-game').classList.contains('active')) setSpeech(on ? T.soundOn : T.soundOff);
    });
    initSetup();

    // اللمس على اللوحة: نحدد أقرب طرف للمسة حتى يبدأ القلم منه
    board.addEventListener('click', (e) => {
      const h = e.target.closest('.hit'); if (!h) return;
      const id = h.dataset.id, [a, b] = ends(id), bb = board.getBoundingClientRect(), k = (PAD * 2 + G.n * CELL) / bb.width;
      const px = (e.clientX - bb.left) * k, py = (e.clientY - bb.top) * k;
      play(id, Math.hypot(px - b[0], py - b[1]) < Math.hypot(px - a[0], py - a[1]));
    });
    const ghost = (e, on) => {
      if (e.pointerType !== 'mouse') return;
      const h = e.target.closest && e.target.closest('.hit'); if (!h) return;
      const g = $(`[data-g="${h.dataset.id}"]`, gGhosts); if (g) g.classList.toggle('show', on && !busy);
    };
    board.addEventListener('pointerover', (e) => ghost(e, true));
    board.addEventListener('pointerout', (e) => ghost(e, false));

    $('#scores').addEventListener('click', (e) => {
      const b = e.target.closest('[data-team]'); if (!b || busy || G.over) return;
      const i = +b.dataset.team; if (i === G.turn) return;
      G.hist.push(snap()); G.turn = i; refresh(); setSpeech(say('turn', G.teams[i])); sweep(G.teams[i].color); S.tongue(0, 0.2); saveGame();
    });
    $('#undoBtn').addEventListener('click', undo);
    $('#endBtn').addEventListener('click', async () => {
      if (busy || G.over) return;
      if (await confirmBox('خلاص، نوقف هنا؟', 'بنعدّ ونعلن الفائز قدّام الكل', 'إيه، علّن الفائز', 'لا، كمّلوا')) endGame();
    });
    $('#homeBtn').addEventListener('click', async () => {
      if (busy) return;
      if (await confirmBox('تبي تطلع من اللعبة يا معلم؟', 'اللعبة محفوظة، تقدر تكمّلها بعدين', 'إيه، طلّعني', 'لا، هوّنت')) { renderSetup(); show('setup'); }
    });
    $('#againBtn').addEventListener('click', () => { cancelAnimationFrame(confRaf); S.whoosh(true); newGame(); });
    $('#teamsBtn').addEventListener('click', () => { cancelAnimationFrame(confRaf); renderSetup(); show('setup'); });
    enter($('#screen-setup'));
  }
  init();
})();
