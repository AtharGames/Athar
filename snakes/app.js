/* =========================================================
   السلم والثعبان | منطق اللعبة
   القواعد: أرقام تدور من ١ إلى ٦، سلالم ترفع، ثعابين تنزّل، وأول من يصل ١٠٠ يفوز
   ========================================================= */
(() => {
  'use strict';

  // ---------- أدوات مساعدة ----------
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const num = (n) => Number(n).toLocaleString('ar-EG');
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reducedMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.AtharSound;

  // ---------- مؤثر الثعبان المسجّل (sounds/snake.mp3) ----------
  // تحترم زر الكتم المشترك، وتُفك على الجوال من أول لمسة.
  const SFX = (() => {
    const BASE = new URL('sounds/', (document.currentScript && document.currentScript.src) || location.href).href;
    const NAMES = ['snake'];
    const raw = {}, bufs = {};
    let ctx = null;
    const decode = (n) => {
      if (!ctx || bufs[n] || !raw[n]) return;
      try { ctx.decodeAudioData(raw[n].slice(0), (b) => { bufs[n] = b; }, () => {}); } catch { /* تجاهل */ }
    };
    NAMES.forEach((n) => {
      fetch(BASE + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => { if (b) { raw[n] = b; decode(n); } }).catch(() => {});
    });
    function ensure() {
      try {
        if (!ctx) {
          const C = window.AudioContext || window.webkitAudioContext;
          if (!C) return null;
          ctx = new C(); NAMES.forEach(decode);
        }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      } catch { /* تجاهل */ }
      return ctx;
    }
    ['pointerdown', 'keydown', 'touchend'].forEach((ev) => document.addEventListener(ev, ensure, { capture: true, passive: true }));
    function play(name, vol = 1) {
      if (!S || !S.on) return;
      const c = ensure(), b = bufs[name];
      if (c && b) {
        const src = c.createBufferSource(), g = c.createGain();
        src.buffer = b; g.gain.value = vol;
        src.connect(g).connect(c.destination); src.start();
      } else {
        try { const a = new Audio(BASE + name + '.mp3'); a.volume = Math.min(1, vol); a.play().catch(() => {}); } catch { /* تجاهل */ }
      }
    }
    return { play };
  })();
  const NS = 'http://www.w3.org/2000/svg';

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };

  // عنصر SVG بخصائصه
  function svg(tag, attrs = {}, parent = null) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.append(n);
    return n;
  }

  // ---------- ثوابت اللعب ----------
  const LAST = 100;
  const MIN_TEAMS = 2, MAX_TEAMS = 4;
  const THEMES = ['light', 'navy', 'blue'];
  const SAVE_KEY = 'snakes-save', SKIN_KEY = 'snakes-skin';
  const STEP_MS = 190;          // زمن القفزة بين مربعين
  const SLIDE_MS = 850;         // زمن طلوع السلم أو نزول الثعبان

  const TEAM_THEMES = [
    { c: '#E8554E', name: 'الفريق الأحمر' },
    { c: '#E59A1C', name: 'الفريق الذهبي' },
    { c: '#1FA971', name: 'الفريق الأخضر' },
    { c: '#8257E5', name: 'الفريق البنفسجي' }
  ];

  // أشكال اللوحة (الألوان الفعلية في style.css، وهنا عيّنة للمعاينة)
  const SKINS = [
    { id: 'classic', name: 'الكلاسيكية', sw: ['#E5484D', '#F2C230', '#2FA862', '#3B82F6'], frame: '#13295A' },
    { id: 'wood',    name: 'الخشبية',    sw: ['#EBCB98', '#C99A5E', '#C99A5E', '#EBCB98'], frame: '#5A341A' },
    { id: 'jungle',  name: 'الغابة',     sw: ['#DDEFB9', '#8FCB7B', '#8FCB7B', '#DDEFB9'], frame: '#1E5631' },
    { id: 'desert',  name: 'الصحراء',    sw: ['#F8E7BC', '#EBC380', '#EBC380', '#F8E7BC'], frame: '#A4532B' },
    { id: 'athar',   name: 'أثَر',        sw: ['#F3F9FF', '#BFE3FC', '#BFE3FC', '#F3F9FF'], frame: '#0A2463' }
  ];

  // توزيعات السلالم والثعابين (السلم: من الأسفل للأعلى، الثعبان: من الرأس للذيل)
  const LAYOUTS = [
    {
      id: 'original', name: 'الأصلية',
      ladders: { 4: 25, 11: 30, 20: 59, 34: 53, 37: 84, 63: 81 },
      snakes:  { 27: 1, 53: 12, 57: 24, 72: 51, 88: 46, 95: 75, 98: 79 }
    },
    {
      id: 'quick', name: 'على السريع', note: 'سلالم أكثر… توصلون بسرعة',
      ladders: { 3: 24, 8: 32, 15: 36, 21: 42, 29: 51, 46: 67, 58: 77, 61: 82, 70: 89, 74: 95 },
      snakes:  { 34: 6, 49: 11, 63: 39, 87: 55, 97: 65 }
    },
    {
      id: 'long', name: 'لأهل النفَس الطويل', note: 'ثعابين أكثر… الله يعينكم',
      ladders: { 6: 27, 19: 38, 33: 52, 45: 64, 60: 79 },
      snakes:  { 17: 4, 30: 9, 41: 20, 49: 11, 56: 35, 68: 47, 74: 53, 86: 58, 91: 70, 96: 62, 99: 80 }
    }
  ];

  // ألوان الثعابين: [الجسم، النقوش]
  const SNAKE_COLORS = [
    ['#43A952', '#1E6B2D'], ['#E2803D', '#97461A'], ['#8F5FD3', '#573092'],
    ['#1F9FAD', '#0D5C66'], ['#D94A55', '#8B1F29'], ['#C7A52B', '#77600F'],
    ['#5E82B8', '#30497A'], ['#6FB23C', '#3C6B14'], ['#B5578F', '#70285A'],
    ['#4AA58A', '#1D6450'], ['#A8703F', '#643C17']
  ];

  // ---------- العبارات العفوية ----------
  const T = {
    turn: ['دور فريق الطحاطيح {t}', 'دور الأساطير {t}', 'يله دوركم {t}'],
    turnSub: ['دوّروا الأرقام وورّونا حظكم', 'فرصتكم… لا تضيّعونها', 'ورّونا شطارتكم'],
    ladder: ['كفو يا {t}!', 'يا سلام عليكم يا {t}!', 'ما شاء الله عليكم يا {t}!', 'عداكم العيب يا {t}!', 'ضربة معلّم يا {t}!'],
    snake: ['أفا يا {t}!', 'يا ساتر يا {t}!', 'راحت عليكم يا {t}!'],
    snakeTail: ['معليش، الجايات أكثر', 'ركّزوا شوي!', 'الثعبان ما يرحم'],
    winKicker: ['الفائز بلا منازع', 'الفااائز ويستاهل', 'مبروك يا وحوش!', 'هذي الهيبة!', 'ما قصّرتوا يا أبطال!'],
  };
  const say = (arr, name) => pick(arr).replace('{t}', name).replace('فريق الطحاطيح الفريق', 'طحاطيح الفريق').replace('الأساطير الفريق', 'أساطير الفريق');

  const ICONS = {
    ok:   '<svg viewBox="0 0 24 24"><path d="M7 21V3M17 21V3M7 7h10M7 12h10M7 17h10"/></svg>',
    bad:  '<svg viewBox="0 0 24 24"><path d="M5 6c4-3 6 3 10 0s4 4 0 6-8 1-8 5 6 3 10 1"/></svg>',
    info: '<svg viewBox="0 0 24 24"><path d="M12 7v6M12 17v.5"/><circle cx="12" cy="12" r="9.5" stroke-width="2"/></svg>'
  };

  // ---------- الإعدادات ----------
  const cfg = {
    count: 4,
    names: TEAM_THEMES.map((t) => t.name),
    skin: store.get(SKIN_KEY, 'classic'),
    layout: 'original',
    way: store.get('snakes-way', 'classic') === 'two' ? 'two' : 'classic'
  };
  if (!SKINS.some((s) => s.id === cfg.skin)) cfg.skin = 'classic';

  // ---------- حالة اللعب ----------
  let teams = [], cur = 0, busy = false, turnTitle = '', turnSub = '';
  let ladders = {}, snakes = {}, way = 'classic', moved = false, hist = [];

  const el = {
    soundBtn: $('#soundBtn'), counts: $('#counts'), teamInputs: $('#teamInputs'),
    skins: $('#skins'), layouts: $('#layouts'), skinDots: $('#skinDots'),
    frame: $('#boardFrame'), fx: $('#fx'), tiles: $('#tiles'), decor: $('#decor'), pawns: $('#pawns'),
    turnPanel: $('#turnPanel'), turnChip: $('#turnChip'), turnTitle: $('#turnTitle'), turnSub: $('#turnSub'),
    reel: $('#reel'), reelStrip: $('#reelStrip'), reelResult: $('#reelResult'), spinBtn: $('#spinBtn'), nextBtn: $('#nextBtn'),
    standings: $('#standings'), manualHint: $('#manualHint'), manualForm: $('#manualForm'), manualInput: $('#manualInput'),
    modal: $('#modal'), modalIcon: $('#modalIcon'), modalTitle: $('#modalTitle'), modalText: $('#modalText'), modalOk: $('#modalOk'),
    confirm: $('#confirm'), confirmTitle: $('#confirmTitle'), confirmText: $('#confirmText'), confirmYes: $('#confirmYes'), confirmNo: $('#confirmNo'),
    victoryKicker: $('#victoryKicker'), winnerName: $('#winnerName'), winnerText: $('#winnerText'), finalBoard: $('#finalBoard'),
    confetti: $('#confetti'), trophy: $('.trophy')
  };

  // =========================================================
  // واجهة عامة
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'light';
    document.documentElement.dataset.theme = t;
    store.set('athar-theme', t);
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
  }

  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }

  // رسالة بزر واحد، وبعد إغلاقها يُنفَّذ after إن وُجد
  let modalAfter = null;
  function info({ title, text, icon = 'info', tone = '' }, after) {
    el.modalTitle.textContent = title;
    el.modalText.textContent = text;
    el.modalIcon.innerHTML = ICONS[icon];
    el.modalIcon.className = `modal-icon ${tone}`;
    modalAfter = after || null;
    el.modal.hidden = false;
    el.modalOk.focus();
  }
  function closeInfo() {
    if (el.modal.hidden) return;
    el.modal.hidden = true;
    const cb = modalAfter; modalAfter = null;
    S.tongue(0, 0.2);
    if (cb) cb();
  }

  // سؤال بزرّين. strict: لا يُغلق بالضغط خارج النافذة أو بزر Esc
  let confirmCb = null, confirmNoCb = null, confirmStrict = false;
  function ask({ title, text, yes, no = 'لا، هوّنت', strict = false }, onYes, onNo) {
    el.confirmTitle.textContent = title;
    el.confirmText.textContent = text;
    el.confirmYes.textContent = yes;
    el.confirmNo.textContent = no;
    confirmCb = onYes; confirmNoCb = onNo || null; confirmStrict = strict;
    el.confirm.hidden = false;
    (strict ? el.confirmYes : el.confirmNo).focus();
  }
  function closeAsk(ok, soft = false) {
    if (el.confirm.hidden) return;
    if (soft && confirmStrict) return;
    el.confirm.hidden = true;
    const cb = ok ? confirmCb : confirmNoCb;
    confirmCb = confirmNoCb = null;
    if (cb) cb(); else S.tongue(0, 0.2);
  }

  // =========================================================
  // شاشة التجهيز
  // =========================================================
  function renderCounts() {
    el.counts.innerHTML = '';
    for (let n = MIN_TEAMS; n <= MAX_TEAMS; n++) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = num(n);
      b.setAttribute('aria-label', `${num(n)} فرق`);
      b.setAttribute('aria-pressed', String(n === cfg.count));
      b.addEventListener('click', () => { cfg.count = n; S.tongue(0, 0.2); renderCounts(); renderTeamInputs(); });
      el.counts.append(b);
    }
  }

  function renderTeamInputs() {
    el.teamInputs.innerHTML = '';
    for (let i = 0; i < cfg.count; i++) {
      const row = document.createElement('div');
      row.className = 'team-row';
      const no = document.createElement('span');
      no.className = 'team-no';
      no.style.setProperty('--c', TEAM_THEMES[i].c);
      no.textContent = num(i + 1);
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 20;
      input.value = cfg.names[i];
      input.placeholder = TEAM_THEMES[i].name;
      input.setAttribute('aria-label', `اسم الفريق ${num(i + 1)}`);
      input.addEventListener('input', (e) => { cfg.names[i] = e.target.value; });
      row.append(no, input);
      el.teamInputs.append(row);
    }
  }

  // عيّنة مصغّرة لشكل اللوحة
  function swatch(skin) {
    const s = document.createElement('span');
    s.className = 'swatch';
    s.style.setProperty('--f', skin.frame);
    skin.sw.forEach((c) => { const i = document.createElement('i'); i.style.background = c; s.append(i); });
    return s;
  }

  function renderSkins() {
    el.skins.innerHTML = '';
    el.skinDots.innerHTML = '';
    SKINS.forEach((skin) => {
      // بطاقة في شاشة التجهيز
      const card = document.createElement('button');
      card.className = 'skin-card';
      card.setAttribute('aria-pressed', String(skin.id === cfg.skin));
      const name = document.createElement('span');
      name.textContent = skin.name;
      card.append(swatch(skin), name);
      card.addEventListener('click', () => setSkin(skin.id));
      el.skins.append(card);

      // زر صغير تحت اللوحة أثناء اللعب
      const dot = document.createElement('button');
      dot.className = 'skin-dot';
      dot.title = skin.name;
      dot.setAttribute('aria-label', `شكل اللوحة: ${skin.name}`);
      dot.setAttribute('aria-pressed', String(skin.id === cfg.skin));
      dot.append(swatch(skin));
      dot.addEventListener('click', () => setSkin(skin.id));
      el.skinDots.append(dot);
    });
  }

  function setSkin(id, silent = false) {
    cfg.skin = id;
    store.set(SKIN_KEY, id);
    el.frame.dataset.skin = id;
    renderSkins();
    if (!silent) S.tongue(0, 0.2);
  }

  function renderLayouts() {
    el.layouts.innerHTML = '';
    LAYOUTS.forEach((lay) => {
      const b = document.createElement('button');
      b.className = 'layout-card';
      b.setAttribute('aria-pressed', String(lay.id === cfg.layout));
      const nL = Object.keys(lay.ladders).length, nS = Object.keys(lay.snakes).length;
      const strong = document.createElement('strong');
      strong.textContent = lay.name;
      const small = document.createElement('small');
      small.textContent = `${num(nL)} سلالم و${num(nS)} ثعابين` + (lay.note ? ` · ${lay.note}` : '');
      b.append(strong, small);
      b.addEventListener('click', () => { cfg.layout = lay.id; S.tongue(0, 0.2); renderLayouts(); });
      el.layouts.append(b);
    });
  }

  // =========================================================
  // رسم اللوحة
  // =========================================================
  // مركز المربع: المربع ١ أسفل اليمين، والصفوف تتعرّج صعودًا
  function center(n) {
    const row = Math.floor((n - 1) / 10), idx = (n - 1) % 10;
    const col = row % 2 === 0 ? idx : 9 - idx;      // العمود من اليمين
    return { x: 1000 - (col + 0.5) * 100, y: 1000 - (row + 0.5) * 100, row, col };
  }

  function drawTiles() {
    el.tiles.innerHTML = '';
    for (let n = 1; n <= LAST; n++) {
      const c = center(n), x = c.x - 50, y = c.y - 50;
      const g = svg('g', {}, el.tiles);
      svg('rect', { x, y, width: 100, height: 100, class: `tile k${(c.row + c.col) % 5} ${(c.row + c.col) % 2 ? 'b' : 'a'}` }, g);
      svg('rect', { x, y, width: 100, height: 100, fill: 'url(#tileShade)' }, g);
      svg('rect', { x: x + 0.75, y: y + 0.75, width: 98.5, height: 98.5, class: 'tile-edge' }, g);
      const t = svg('text', { x: x + 76, y: y + 30, class: 'tile-num', 'text-anchor': 'middle' }, g);
      t.textContent = num(n);
      if (n === 1 || n === LAST) {
        const tag = svg('text', { x: c.x, y: y + 88, class: 'tile-tag', 'text-anchor': 'middle' }, g);
        tag.textContent = n === 1 ? 'البداية' : 'النهاية';
      }
    }
  }

  function drawLadder(from, to) {
    const a = center(from), b = center(to);
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const gap = 17, ext = 20;
    const g = svg('g', { class: 'ladder' }, el.decor);
    // الدرجات
    for (let d = 8; d <= L - 8; d += 36) {
      const px = a.x + ux * d, py = a.y + uy * d;
      svg('line', { x1: px + nx * gap, y1: py + ny * gap, x2: px - nx * gap, y2: py - ny * gap, class: 'rung' }, g);
    }
    // القائمان مع لمعة
    [1, -1].forEach((s) => {
      const p = {
        x1: a.x - ux * ext + nx * gap * s, y1: a.y - uy * ext + ny * gap * s,
        x2: b.x + ux * ext + nx * gap * s, y2: b.y + uy * ext + ny * gap * s
      };
      svg('line', { ...p, class: 'rail' }, g);
      svg('line', { ...p, class: 'rail-hi' }, g);
    });
  }

  function drawSnake(headN, tailN, i) {
    const h = center(headN), t = center(tailN);
    const dx = t.x - h.x, dy = t.y - h.y, L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const waves = Math.max(2, Math.round(L / 150));
    const amp = Math.min(34, 14 + L * 0.05) * (i % 2 ? 1 : -1);
    const N = Math.max(24, Math.round(L / 9));
    const [body, dark] = SNAKE_COLORS[i % SNAKE_COLORS.length];

    // خط الوسط المتموّج
    const pts = [];
    for (let k = 0; k <= N; k++) {
      const s = k / N, off = Math.sin(s * Math.PI * waves) * amp;
      pts.push({ x: h.x + dx * s + nx * off, y: h.y + dy * s + ny * off, w: 15 * (1 - 0.8 * s) + 2 });
    }
    // حواف الجسم (يضيق نحو الذيل)
    const left = [], right = [], belly = [];
    pts.forEach((p, k) => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(N, k + 1)];
      const tl = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const px = -(b.y - a.y) / tl, py = (b.x - a.x) / tl;
      left.push(`${(p.x + px * p.w).toFixed(1)} ${(p.y + py * p.w).toFixed(1)}`);
      right.push(`${(p.x - px * p.w).toFixed(1)} ${(p.y - py * p.w).toFixed(1)}`);
      belly.push(`${(p.x - px * p.w * 0.45).toFixed(1)},${(p.y - py * p.w * 0.45).toFixed(1)}`);
      p.px = px; p.py = py;
    });

    const g = svg('g', { class: 'snake' }, el.decor);
    svg('path', { d: `M${left.join('L')}L${right.reverse().join('L')}Z`, fill: body, stroke: dark, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    // نقوش الظهر
    for (let k = 3; k < N - 1; k += 3) {
      const p = pts[k];
      svg('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: (p.w * 0.5).toFixed(1), fill: dark, opacity: 0.6 }, g);
    }
    // لمعة جانبية
    svg('polyline', { points: belly.join(' '), fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.3 }, g);

    // الرأس متجه بعكس الجسم
    const ang = Math.atan2(pts[0].y - pts[2].y, pts[0].x - pts[2].x) * 180 / Math.PI;
    const head = svg('g', { transform: `translate(${h.x} ${h.y}) rotate(${ang.toFixed(1)})` }, g);
    svg('path', { d: 'M26 0H42M42 0l9-6M42 0l9 6', fill: 'none', stroke: '#D81E5B', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, head);
    svg('ellipse', { cx: 6, cy: 0, rx: 25, ry: 18, fill: body, stroke: dark, 'stroke-width': 2.5 }, head);
    svg('ellipse', { cx: -2, cy: 0, rx: 10, ry: 8, fill: dark, opacity: 0.45 }, head);
    [-9.5, 9.5].forEach((y) => {
      svg('circle', { cx: 13, cy: y, r: 6.5, fill: '#fff', stroke: dark, 'stroke-width': 1.5 }, head);
      svg('circle', { cx: 15, cy: y, r: 3.2, fill: '#111' }, head);
    });
  }

  function drawDecor() {
    el.decor.innerHTML = '';
    Object.entries(ladders).forEach(([a, b]) => drawLadder(+a, b));
    Object.entries(snakes).forEach(([a, b], i) => drawSnake(+a, b, i));
  }

  // ---------- القطع ----------
  const SLOTS = [[-23, -15], [23, -15], [-23, 20], [23, 20]];

  function buildPawns() {
    el.pawns.innerHTML = '';
    teams.forEach((t, i) => {
      const g = svg('g', { class: 'pawn' }, el.pawns);
      const b = svg('g', { class: 'pawn-body', filter: 'url(#pawnShadow)' }, g);
      const shape = 'M-21 20Q-24 31 0 31Q24 31 21 20L9-5H-9Z';
      svg('path', { d: shape, fill: t.color }, b);
      svg('circle', { cx: 0, cy: -15, r: 14, fill: t.color }, b);
      svg('path', { d: shape, fill: 'url(#pawnShine)' }, b);
      svg('circle', { cx: 0, cy: -15, r: 14, fill: 'url(#pawnShine)' }, b);
      svg('path', { d: shape, class: 'pawn-line' }, b);
      svg('circle', { cx: 0, cy: -15, r: 14, class: 'pawn-line' }, b);
      const tx = svg('text', { x: 0, y: 24, class: 'pawn-num', 'text-anchor': 'middle' }, b);
      tx.textContent = num(i + 1);
      t.el = g;
    });
  }

  // وضع القطع في مربعاتها (تتوزّع إن اجتمع أكثر من فريق في مربع)
  function placePawns(ms = 0) {
    teams.forEach((t, i) => {
      const c = center(t.pos);
      const shared = teams.some((o) => o !== t && o.pos === t.pos);
      const [ox, oy] = shared ? SLOTS[i] : [0, 0];
      t.el.style.transitionDuration = `${reducedMotion() ? 0 : ms}ms`;
      t.el.style.transform = `translate(${c.x + ox}px, ${c.y + oy}px) scale(${shared ? 0.74 : 1})`;
      t.el.classList.toggle('active', i === cur);
    });
    // صاحب الدور فوق الجميع
    if (teams[cur]) el.pawns.append(teams[cur].el);
  }

  // ---------- عدّاد الأرقام الدوّار (بديل النرد) ----------
  // شريط أرقام يتحرك للأعلى بتتابع ١←٦ ثم يتباطأ ويقف على الرقم المسحوب
  const REEL_LOOPS = 3;          // دورات كاملة قبل الوقوف
  const REEL_MS = 1600;          // زمن الدوران
  let reelNow = 1;

  function reelCell(n) {
    const d = document.createElement('div');
    d.className = 'reel-n';
    d.textContent = num(n);
    return d;
  }

  function showReel(n) {
    el.reelStrip.replaceChildren(reelCell(n));
    el.reelStrip.style.transform = 'translateY(0)';
    reelNow = n;
  }

  function spinReel(n) {
    return new Promise((done) => {
      // الرقم الحالي ثم الأرقام بالتتابع حتى نصل للرقم الجديد
      const steps = REEL_LOOPS * 6 + (((n - reelNow + 6) % 6) || 6);
      const seq = [reelNow];
      for (let i = 0, k = reelNow; i < steps; i++) { k = (k % 6) + 1; seq.push(k); }
      if (reducedMotion()) { showReel(n); done(); return; }

      el.reelStrip.replaceChildren(...seq.map(reelCell));
      el.reel.classList.remove('landed');
      el.reel.classList.add('spinning');
      const h = el.reel.clientHeight;
      const ease = (t) => 1 - Math.pow(1 - t, 4);   // سريع ثم يتباطأ
      const t0 = performance.now();
      let passed = 0;
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / REEL_MS);
        const p = ease(t) * steps;
        el.reelStrip.style.transform = `translateY(${-p * h}px)`;
        // طقّة مع كل رقم يمر
        const k = Math.floor(p + 0.5);
        if (k > passed) { passed = k; S.tongue(0, 0.15); }
        if (t > 0.7) el.reel.classList.remove('spinning');
        if (t < 1) { requestAnimationFrame(frame); return; }
        showReel(n);
        void el.reel.offsetWidth;
        el.reel.classList.add('landed');
        done();
      };
      requestAnimationFrame(frame);
    });
  }

  // =========================================================
  // اللعب
  // =========================================================
  function applyLayout() {
    const lay = LAYOUTS.find((l) => l.id === cfg.layout) || LAYOUTS[0];
    cfg.layout = lay.id;
    ladders = lay.ladders; snakes = lay.snakes;
  }

  // الفرق التي ما زالت تلعب، وعدد من وصل النهاية
  const playing = () => teams.filter((t) => !t.rank);
  const arrived = () => teams.filter((t) => t.rank).length;
  const ORDINAL = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع'];

  // تحويل الدور للفريق التالي الذي لم يصل بعد
  function advance() {
    for (let k = 0; k < teams.length; k++) {
      cur = (cur + 1) % teams.length;
      if (!teams[cur].rank) return;
    }
  }

  function newTurnText() {
    const name = teams[cur].name;
    turnTitle = say(T.turn, name);
    turnSub = pick(T.turnSub);
  }

  function startGame() {
    teams = Array.from({ length: cfg.count }, (_, i) => ({
      name: (cfg.names[i] || '').trim() || TEAM_THEMES[i].name,
      color: TEAM_THEMES[i].c, pos: 1, rank: 0
    }));
    cur = 0; way = cfg.way; moved = false; hist = [];
    enterGame();
    el.reelResult.textContent = '';
    S.whoosh(true);
    save();
  }

  // دخول شاشة اللعب (بداية جديدة أو استكمال محفوظ)
  function enterGame() {
    busy = false;
    cancelAnimationFrame(confettiRaf);
    applyLayout();
    el.frame.dataset.skin = cfg.skin;
    drawTiles();
    drawDecor();
    buildPawns();
    newTurnText();
    show('screen-game');
    placePawns(0);
    render();
  }

  function render() {
    const t = teams[cur];
    el.turnPanel.style.setProperty('--c', t.color);
    el.turnChip.textContent = num(cur + 1);
    el.turnTitle.textContent = turnTitle;
    el.turnSub.textContent = turnSub;
    el.manualHint.textContent = `اكتبوا رقم المربع (من ١ إلى ١٠٠) وننقل ${t.name} له على طول.`;
    el.spinBtn.disabled = el.nextBtn.disabled = busy;
    $('#undoBtn').disabled = busy || !hist.length;
    // بعد المشي: الزر الأهم يصير نقل الدور، ومكتوب عليه اسم اللي بعدهم
    const nx = nextOf();
    el.nextBtn.textContent = moved ? `الدور على ${nx ? nx.name : 'اللي بعدكم'}` : 'تجاوز الدور';
    el.turnPanel.classList.toggle('moved', moved && !busy);

    el.standings.innerHTML = '';
    teams.forEach((tm, i) => {
      const r = document.createElement('div');
      r.className = 'stand' + (i === cur ? ' on' : '');
      r.style.setProperty('--c', tm.color);
      r.style.setProperty('--p', `${tm.pos}%`);
      r.innerHTML = '<span class="stand-no"></span><span class="stand-name"></span><span class="stand-pos"></span><i class="stand-bar"></i>';
      $('.stand-no', r).textContent = num(i + 1);
      $('.stand-name', r).textContent = tm.name;
      $('.stand-pos', r).textContent = tm.rank ? `وصلوا · المركز ${ORDINAL[tm.rank]}` : `مربع ${num(tm.pos)}`;
      el.standings.append(r);
    });
  }

  // الفريق اللي عليه الدور بعد الحالي (بدون من وصل)
  function nextOf() { for (let k = 1; k <= teams.length; k++) { const t = teams[(cur + k) % teams.length]; if (!t.rank) return t; } return null; }

  // ---------- التراجع ----------
  function snap() { hist.push({ cur, moved, teams: teams.map((t) => ({ pos: t.pos, rank: t.rank })) }); if (hist.length > 40) hist.shift(); }
  function undo() {
    if (busy || !hist.length) return;
    const h = hist.pop(); cur = h.cur; moved = h.moved; teams.forEach((t, i) => Object.assign(t, h.teams[i]));
    el.reelResult.textContent = ''; S.whoosh(false); newTurnText(); placePawns(420); render(); save();
  }

  // ---------- «طريقان»: رقمان وتختارون ----------
  function landing(from, n) { const x = Math.min(LAST, from + n); return { x, end: ladders[x] || snakes[x] || x, up: !!ladders[x], down: !!snakes[x] }; }
  function chooseTwo(a, b) {
    return new Promise((done) => {
      const box = $('#two'), t = teams[cur];
      const g = svg('g', { id: 'aims' }); el.pawns.before(g);
      box.innerHTML = '<p>وين تروحون؟</p>' + [a, b].map((n, i) => {
        const L = landing(t.pos, n), c = center(L.end), h = center(L.x);
        [[h, .5], [c, 1]].forEach(([q, o]) => svg('circle', { cx: q.x, cy: q.y, r: 43, fill: 'none', stroke: i ? '#0A2463' : '#E5484D', 'stroke-width': 13, opacity: o, class: 'aim' }, g));
        const what = L.end === LAST ? 'توصلون النهاية!' : L.up ? `سلّم! تطلعون إلى ${num(L.end)}` : L.down ? `ثعبان… تنزلون إلى ${num(L.end)}` : `المربع ${num(L.end)}`;
        return `<button type="button" class="two-btn t${i} ${L.up || L.end === LAST ? 'up' : L.down ? 'down' : ''}" data-n="${n}"><b>${num(n)}</b><span>${what}</span></button>`;
      }).join('');
      box.hidden = false; S.drop(620, 0.05);
      box.querySelector('button').focus({ preventScroll: true });
      box.onclick = (e) => { const k = e.target.closest('[data-n]'); if (!k) return; box.onclick = null; box.hidden = true; g.remove(); S.chirp(0, 3100); done(+k.dataset.n); };
    });
  }

  function save() {
    store.set(SAVE_KEY, JSON.stringify({
      v: 1, layout: cfg.layout, cur, way, moved,
      teams: teams.map((t) => ({ name: t.name, pos: t.pos, rank: t.rank }))
    }));
  }

  // استكمال لعبة محفوظة إن وُجدت
  function loadSave() {
    try {
      const d = JSON.parse(store.get(SAVE_KEY, 'null'));
      if (!d || !Array.isArray(d.teams) || d.teams.length < MIN_TEAMS || d.teams.length > MAX_TEAMS) return false;
      teams = d.teams.map((t, i) => ({
        name: String(t.name || TEAM_THEMES[i].name).slice(0, 20),
        color: TEAM_THEMES[i].c,
        pos: Math.min(LAST, Math.max(1, parseInt(t.pos, 10) || 1)),
        rank: Math.max(0, parseInt(t.rank, 10) || 0)
      }));
      // من وصل النهاية بلا ترتيب محفوظ يأخذ ترتيبه الآن
      teams.forEach((t) => { if (t.pos === LAST && !t.rank) t.rank = arrived() + 1; });
      if (playing().length < 2) return false;
      cfg.count = teams.length;
      teams.forEach((t, i) => { cfg.names[i] = t.name; });
      cfg.layout = d.layout;
      cur = Math.min(teams.length - 1, Math.max(0, parseInt(d.cur, 10) || 0));
      way = d.way === 'two' ? 'two' : 'classic'; moved = !!d.moved;
      if (teams[cur].rank) { advance(); moved = false; } // من وصل ما يأكل دور اللي بعده
      return true;
    } catch { return false; }
  }

  // سحب رقم عشوائي من ١ إلى ٦ بالعدّاد الدوّار ثم المشي
  async function roll() {
    if (busy) return;
    snap();
    // على الجوال: اللوحة والعدّاد قدّام العين مع بعض
    if (matchMedia('(max-width: 900px)').matches) { const h = document.querySelector('.board-wrap, #board')?.getBoundingClientRect(); if (h) scrollBy({ top: h.top - 70, behavior: reducedMotion() ? 'auto' : 'smooth' }); }
    busy = true; render();
    let n = Math.floor(Math.random() * 6) + 1;
    el.reelResult.textContent = '…';
    await spinReel(n);
    if (way === 'two') {
      const m = 1 + ((n + Math.floor(Math.random() * 5)) % 6);   // رقم ثانٍ مختلف
      S.drop(520); el.reelResult.textContent = `${num(n)} و…`;
      await sleep(reducedMotion() ? 0 : 260);
      await spinReel(m);
      el.reelResult.textContent = `${num(n)} أو ${num(m)}`;
      n = await chooseTwo(n, m);
      showReel(n);
    }
    S.drop(520);
    el.reelResult.textContent = `وقف على ${num(n)}`;
    await sleep(reducedMotion() ? 0 : 350);
    moved = true;
    await walk(teams[cur], n);
    await resolve(teams[cur]);
  }

  // المشي مربعًا مربعًا (ما يتعدّى ١٠٠)
  async function walk(team, steps) {
    const target = Math.min(LAST, team.pos + steps);
    while (team.pos < target) {
      team.pos++;
      placePawns(STEP_MS - 30);
      S.tongue(0, 0.16);
      await sleep(reducedMotion() ? 0 : STEP_MS);
    }
  }

  // لحظة الصعود أو النزول: شارة ▲/▼ فوق القطعة، وتوهّج أو اهتزاز للوحة
  function moment(team, from, to, up) {
    const frame = el.frame, fx = el.fx;
    if (!frame || !fx) return;
    frame.classList.remove('boost', 'bitten'); void frame.offsetWidth;
    frame.classList.add(up ? 'boost' : 'bitten');
    if (reducedMotion()) return;
    const at = (n) => { const c = center(n); return { x: c.x / 10 + '%', y: c.y / 10 + '%' }; };
    const d = Math.abs(to - from);
    const badge = document.createElement('div');
    const p = at(up ? to : from);
    badge.className = 'fx-badge ' + (up ? 'up' : 'down');
    badge.style.setProperty('--x', p.x); badge.style.setProperty('--y', p.y);
    // الرقم بإشارته معزول حتى لا تنقلب في الاتجاه العربي
    badge.innerHTML = `${up ? '▲' : '▼'} <b>\u2066${up ? '+' : '−'}${num(d)}\u2069</b>`;
    setTimeout(() => fx.append(badge), up ? SLIDE_MS * 0.55 : 0);
    setTimeout(() => badge.remove(), 2600);
    // شرر بلون الفريق عند وصول السلم
    if (up) {
      setTimeout(() => {
        const q = at(to);
        for (let i = 0; i < 12; i++) {
          const sp = document.createElement('i');
          const a = (i / 12) * Math.PI * 2, r = 40 + Math.random() * 30;
          sp.className = 'fx-spark';
          sp.style.cssText = `--x:${q.x};--y:${q.y};--c:${i % 2 ? team.color : '#F59E0B'};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`;
          fx.append(sp);
          setTimeout(() => sp.remove(), 1000);
        }
      }, SLIDE_MS);
    }
  }

  // تطبيق أثر المربع: فوز، سلم، أو ثعبان
  async function resolve(team) {
    const from = team.pos;
    if (from === LAST) { arrive(team); return; }

    if (ladders[from] || snakes[from]) {
      const up = Boolean(ladders[from]);
      await sleep(280);
      team.pos = up ? ladders[from] : snakes[from];
      if (up) { S.whoosh(true); S.chirp(0.3); } else SFX.play('snake');
      moment(team, from, team.pos, up);
      placePawns(SLIDE_MS);
      await sleep(reducedMotion() ? 0 : SLIDE_MS + 80);
      save();
      if (team.pos === LAST) { arrive(team); return; }
      busy = false; render();
      info(up
        ? { title: say(T.ladder, team.name), text: `لقيتوا سلّم! طلعتوا من المربع ${num(from)} إلى المربع ${num(team.pos)}.`, icon: 'ok', tone: 'ok' }
        : { title: say(T.snake, team.name), text: `لدغكم الثعبان ونزلتوا من المربع ${num(from)} إلى المربع ${num(team.pos)}. ${pick(T.snakeTail)}`, icon: 'bad', tone: 'bad' });
      return;
    }
    save();
    busy = false; render();
  }

  // فريق وصل المربع ١٠٠: نسأل عن الإكمال أو نعلن الفائز
  async function arrive(team) {
    team.rank = arrived() + 1;
    save();
    render();
    await sleep(reducedMotion() ? 0 : 500);
    const left = playing().length;
    if (left <= 1) { finish(); return; }       // بقي فريق واحد: انتهى الترتيب

    const go = () => {
      moved = false;
      advance(); newTurnText();
      el.reelResult.textContent = '';
      busy = false;
      S.drop(380);
      placePawns(200); render(); save();
    };
    S.chirp(); S.chirp(0.35, 3400);
    if (team.rank === 1) {
      ask({
        title: `كفو يا ${team.name}! وصلتوا أول`,
        text: 'تبون تكمّلون وتشوفون مين الثاني والثالث؟',
        yes: 'إيه، كمّلوا', no: 'لا، علّن الفائز', strict: true
      }, go, finish);
    } else {
      info({ title: `كفو يا ${team.name}!`, text: `وصلتوا النهاية وأخذتوا المركز ${ORDINAL[team.rank]}.`, icon: 'ok', tone: 'ok' }, go);
    }
  }

  function nextTurn() {
    if (busy) return;
    snap(); moved = false;
    advance();
    newTurnText();
    el.reelResult.textContent = '';
    S.drop(380);
    placePawns(200);
    render();
    save();
  }

  // النقل اليدوي للفريق صاحب الدور
  async function manualMove() {
    if (busy) return;
    const raw = el.manualInput.value.trim()
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    const v = /^\d{1,3}$/.test(raw) ? parseInt(raw, 10) : NaN;
    if (!(v >= 1 && v <= LAST)) {
      S.sigh();
      info({ title: 'على هونك!', text: 'اكتب رقم مربع من ١ إلى ١٠٠.', icon: 'info' });
      return;
    }
    el.manualInput.value = '';
    el.manualInput.blur();
    snap();
    busy = true; render();
    teams[cur].pos = v;
    S.whoosh(true);
    placePawns(600);
    await sleep(reducedMotion() ? 0 : 650);
    await resolve(teams[cur]);
  }

  // =========================================================
  // النهاية
  // =========================================================
  let confettiRaf = 0;

  // إعلان النتيجة: من وصل أولًا، وإلا فالأبعد على اللوحة
  function finish() {
    store.del(SAVE_KEY);
    busy = false;
    const sorted = [...teams].sort((a, b) => (a.rank || 99) - (b.rank || 99) || b.pos - a.pos);
    const first = sorted[0];
    const winners = first.rank ? [first] : sorted.filter((t) => t.pos === first.pos);
    const nobody = !first.rank && first.pos === 1;

    el.trophy.style.setProperty('--win', nobody ? '' : first.color);
    el.winnerName.style.setProperty('--win', nobody ? '' : first.color);
    if (nobody) {
      el.victoryKicker.textContent = 'أفا!';
      el.winnerName.textContent = 'ما أحد فاز';
      el.winnerText.textContent = 'ما أحد تحرّك من المربع ١… شكلكم جايين تتفرجون. نعيدها؟';
    } else if (winners.length > 1) {
      el.victoryKicker.textContent = 'راس براس!';
      el.winnerName.textContent = winners.map((t) => t.name).join(' و');
      el.winnerText.textContent = `كل فريق عند المربع ${num(first.pos)}… ما أحد غلب أحد!`;
    } else if (first.rank) {
      el.victoryKicker.textContent = pick(T.winKicker);
      el.winnerName.textContent = first.name;
      el.winnerText.textContent = `كفو والله يا ${first.name}! وصلتوا المربع ١٠٠ أول وتستاهلون.`;
    } else {
      el.victoryKicker.textContent = pick(T.winKicker);
      el.winnerName.textContent = first.name;
      el.winnerText.textContent = `كفو والله يا ${first.name}! وقفنا وأنتم قدّام الكل عند المربع ${num(first.pos)}.`;
    }

    el.finalBoard.innerHTML = '';
    sorted.forEach((t, i) => {
      const r = document.createElement('div');
      r.className = 'final-row' + (!nobody && winners.includes(t) ? ' win' : '');
      r.style.setProperty('--c', t.color);
      r.style.animationDelay = `${0.15 * i + 0.4}s`;
      r.innerHTML = '<span class="final-rank"></span><span class="final-name"></span><span class="final-pts"></span>';
      // المتعادلون يأخذون نفس الترتيب
      const place = t.rank || sorted.findIndex((o) => !o.rank && o.pos === t.pos) + 1;
      $('.final-rank', r).textContent = num(place);
      $('.final-name', r).textContent = t.name;
      $('.final-pts', r).textContent = t.rank ? 'وصلوا النهاية' : `مربع ${num(t.pos)}`;
      el.finalBoard.append(r);
    });

    show('screen-victory');
    if (nobody) { S.gust(); S.sigh(0.5); return; }
    const cheer = (r) => { if (r !== 'done') S.winner(); confetti(winners.map((t) => t.color)); }; // انبثاق + هتاف جمهور + تصفيق
    if (!window.AtharFinale) { cheer(); return; }
    AtharFinale.play({ list: sorted.map((t) => ({ name: t.name, color: t.color, place: winners.includes(t) ? 1 : t.rank || sorted.findIndex((o) => !o.rank && o.pos === t.pos) + 1, text: t.rank ? 'وصلوا النهاية' : `مربع ${num(t.pos)}` })), team: true, again: '#againBtn' }).then(cheer);
  }

  function confetti(colors) {
    if (reducedMotion()) return;
    const cv = el.confetti, g = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
    const cols = [...colors, '#5CC2F5', '#3B98EA', '#BFE3FC', '#FFFFFF'];
    const parts = Array.from({ length: 170 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.4,
      vx: (Math.random() - 0.5) * 26 * dpr, vy: (-Math.random() * 22 - 6) * dpr,
      s: (5 + Math.random() * 8) * dpr, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      c: cols[Math.floor(Math.random() * cols.length)]
    }));
    const t0 = performance.now();
    cancelAnimationFrame(confettiRaf);
    const step = (now) => {
      const age = now - t0;
      g.clearRect(0, 0, W, H);
      if (age > 5200 || !$('#screen-victory').classList.contains('active')) return;
      g.globalAlpha = age > 4200 ? 1 - (age - 4200) / 1000 : 1;
      parts.forEach((p) => {
        p.vy += 0.45 * dpr; p.vx *= 0.985;
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r);
        g.fillStyle = p.c;
        g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
        g.restore();
      });
      confettiRaf = requestAnimationFrame(step);
    };
    confettiRaf = requestAnimationFrame(step);
  }

  // الرجوع لشاشة التجهيز
  function toSetup() {
    cancelAnimationFrame(confettiRaf);
    store.del(SAVE_KEY);
    renderCounts(); renderTeamInputs(); renderLayouts();
    show('screen-setup');
  }

  // =========================================================
  // ربط الأحداث
  // =========================================================
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
  setTheme(document.documentElement.dataset.theme);

  el.soundBtn.setAttribute('aria-pressed', String(S.on));
  el.soundBtn.addEventListener('click', () => el.soundBtn.setAttribute('aria-pressed', String(S.toggle())));

  $('#startBtn').addEventListener('click', startGame);
  // الأسئلة: قبل كل تدويرة سؤال (من ديوان أو من المقدّم)، الصح يدوّر والغلط يروح دوره
  const Quiz = window.AtharQuiz;
  const quizUI = Quiz ? Quiz.settingsUI($('#quizSetup'), {
    game: 'snakes', def: 'diwan',
    labels: { none: { s: 'تدوير على طول' } }
  }) : null;
  function spinClick() {
    if (busy) return;
    const q = quizUI ? quizUI.get() : { src: 'none' };
    if (q.src === 'none') { roll(); return; }
    const t = teams[cur];
    Quiz.ask({
      settings: q, team: { name: t.name, color: t.color }, cancel: true,
      rightText: 'يلا دوّروا الأرقام!', wrongText: 'راح الدور للي بعدكم',
      sounds: { open: () => S.whoosh(true), right: () => S.right(), wrong: () => S.wrong() },
      onDone: (r) => { if (r === 'right') roll(); else if (r === 'wrong' || r === 'timeout') nextTurn(); }
    });
  }
  el.spinBtn.addEventListener('click', spinClick);
  el.nextBtn.addEventListener('click', nextTurn);
  $('#undoBtn').addEventListener('click', undo);
  function renderWays() { $$('#ways .way').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.way === cfg.way))); }
  $('#ways').addEventListener('click', (e) => { const b = e.target.closest('.way'); if (!b) return; cfg.way = b.dataset.way; store.set('snakes-way', cfg.way); S.tongue(0, 0.2); renderWays(); });
  renderWays();
  el.manualForm.addEventListener('submit', (e) => { e.preventDefault(); manualMove(); });

  $('#restartBtn').addEventListener('click', () => {
    if (busy) return;
    S.tongue(0, 0.2);
    ask({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'كل الفرق بترجع للمربع ١.', yes: 'إيه، من جديد' }, startGame);
  });
  $('#endBtn').addEventListener('click', () => {
    if (busy) return;
    S.tongue(0, 0.2);
    ask({ title: 'خلاص، نوقف هنا؟', text: 'بنعدّ ونعلن الفائز قدّام الكل.', yes: 'إيه، علّن الفائز', no: 'لا، كمّلوا' }, finish);
  });
  $('#exitBtn').addEventListener('click', () => {
    if (busy) return;
    S.tongue(0, 0.2);
    ask({ title: 'تبي تطلع من اللعبة يا معلم؟', text: 'اللعبة الحالية بتروح عليكم.', yes: 'إيه، طلّعني' }, () => { S.whoosh(false); toSetup(); });
  });
  $('#againBtn').addEventListener('click', startGame);
  $('#changeTeamsBtn').addEventListener('click', () => { S.tongue(0, 0.2); toSetup(); });

  el.modalOk.addEventListener('click', closeInfo);
  el.modal.addEventListener('click', (e) => { if (e.target === el.modal) closeInfo(); });
  el.confirmYes.addEventListener('click', () => closeAsk(true));
  el.confirmNo.addEventListener('click', () => closeAsk(false));
  el.confirm.addEventListener('click', (e) => { if (e.target === el.confirm) closeAsk(false, true); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeAsk(false, true); closeInfo(); } });

  // ---------- تهيئة أولى ----------
  showReel(1);
  renderCounts();
  renderTeamInputs();
  renderSkins();
  renderLayouts();
  setSkin(cfg.skin, true);
  if (loadSave()) enterGame();
})();
