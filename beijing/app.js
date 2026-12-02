/* =========================================================
   خفايا بكين | منطق اللعبة
   لعبة تحرٍّ للفرق: مسار من ٣٢ خانة، ٦ شهود وجاسوس وحكيم،
   أربع بوابات للاتهام، وخانات فانوس لأوراق الحظ.
   ========================================================= */
(() => {
  'use strict';

  const S = window.AtharSound;
  const Quiz = window.AtharQuiz;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => sleep(reduced() ? 0 : ms);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };

  // =========================================================
  // البيانات
  // =========================================================
  const THEMES = ['lantern', 'light', 'navy', 'blue'];
  const THEME_KEY = 'athar-beijing-theme', CFG_KEY = 'athar-beijing-cfg', SAVE_KEY = 'athar-beijing-save';
  const TEAM_THEMES = [
    { name: 'طلحة', c: '#E8554E' }, { name: 'نخلة', c: '#1FA971' },
    { name: 'سدرة', c: '#E59A1C' }, { name: 'طوبى', c: '#8257E5' }
  ];
  const MIN_TEAMS = 2, MAX_TEAMS = 4;

  const COLORS = {
    r: { n: 'أحمر', c: '#C8372D', d: '#8E2219' },
    b: { n: 'أزرق', c: '#2F6FD0', d: '#1E4C96' },
    g: { n: 'أخضر', c: '#2E9E7A', d: '#1D6E54' }
  };
  // المشتبهون: لون الثوب، غطاء الرأس (s قبعة قش / c طاقية)، ما في اليد (f مروحة / l فانوس)، الحزام الذهبي
  const SUSPECTS = [
    { id: 1, name: 'لين', color: 'r', hat: 's', item: 'f', sash: 1 },
    { id: 2, name: 'هاو', color: 'b', hat: 'c', item: 'l', sash: 0 },
    { id: 3, name: 'مينغ', color: 'g', hat: 's', item: 'l', sash: 0 },
    { id: 4, name: 'شان', color: 'r', hat: 'c', item: 'f', sash: 0 },
    { id: 5, name: 'وي', color: 'b', hat: 's', item: 'f', sash: 0 },
    { id: 6, name: 'جون', color: 'g', hat: 'c', item: 'l', sash: 1 },
    { id: 7, name: 'باي', color: 'r', hat: 's', item: 'l', sash: 0 },
    { id: 8, name: 'تشن', color: 'g', hat: 's', item: 'f', sash: 1 },
    { id: 9, name: 'فنغ', color: 'b', hat: 's', item: 'l', sash: 1 },
    { id: 10, name: 'كانغ', color: 'r', hat: 'c', item: 'l', sash: 1 },
    { id: 11, name: 'رو', color: 'g', hat: 'c', item: 'f', sash: 0 },
    { id: 12, name: 'سونغ', color: 'b', hat: 'c', item: 'f', sash: 1 }
  ];
  const sus = (id) => SUSPECTS[id - 1];

  // المسار: ٣٢ خانة حول الساحة
  const N = 32, L = 190, R = 810, T = 190, B = 810, STEP = 77.5;
  const STATIONS = {
    2: { t: 'witness', place: 'الميناء', who: 'العم لاو الصيّاد', icon: 'port' },
    6: { t: 'witness', place: 'بيت الشاي', who: 'الخالة مي', icon: 'tea' },
    10: { t: 'witness', place: 'الفوانيس', who: 'المعلّم جين', icon: 'lamp' },
    14: { t: 'spy', place: 'زقاق الظل', who: 'الجاسوس', icon: 'spy' },
    18: { t: 'witness', place: 'دكّان الحرير', who: 'التاجر شو', icon: 'silk' },
    22: { t: 'witness', place: 'برج الجرس', who: 'الحارس بو', icon: 'bell' },
    26: { t: 'witness', place: 'السوق', who: 'البائع تاو', icon: 'market' },
    30: { t: 'wise', place: 'الحكيم', who: 'الحكيم', icon: 'wise' }
  };
  const WITNESSES = Object.keys(STATIONS).map(Number).filter((i) => STATIONS[i].t === 'witness');
  const GATES = { 4: 'بوابة الشمال', 12: 'بوابة الشرق', 20: 'بوابة الجنوب', 28: 'بوابة الغرب' };
  const GATE_IDS = Object.keys(GATES).map(Number);
  const EVENTS = [0, 8, 16, 24];
  const cellType = (i) => (STATIONS[i] ? STATIONS[i].t : GATES[i] ? 'gate' : EVENTS.includes(i) ? 'event' : 'plain');
  const isStop = (i) => !!STATIONS[i] || !!GATES[i];

  const STORIES = [
    'اختفى ختم اليشم من دكّان الحرير قبل الفجر، وما بقي مكانه إلا خيط حرير مقطوع.',
    'فانوس المهرجان الكبير انسرق من برج الجرس، والحارس ما سمع إلا خطوات تبتعد.',
    'شحنة الشاي النادر تبخّرت من الميناء، والقارب رجع فاضي.',
    'أحد بدّل عملات السوق بعملات مزوّرة، والبائعين مو عارفين مين.',
    'طائرة الورق الذهبية انقطع خيطها واختفت من سطح بيت الشاي.',
    'مخطوطة الحكيم القديمة انسحبت من مكانها، وباب الحديقة مفتوح.'
  ];
  const CARDS = {
    cart: { title: 'عربة مستعجلة', text: 'اركبوا واختاروا أي محطة… توصلونها على طول.' },
    crowd: { title: 'زحمة السوق', text: 'علقتوا بالزحمة! يروح عليكم الدور الجاي.' },
    wind: { title: 'ريح قوية', text: 'طيّرت الكل! كل فرق التحري ترجع لبواباتها.' },
    whisper: { title: 'همسة عابرة', text: 'واحد مرّ جنبكم وهمس بدليل… ببلاش.' },
    again: { title: 'نشاط زايد', text: 'ما تعبتوا؟ دوّروا الأرقام مرة ثانية.' },
    home: { title: 'ضيّعتوا الطريق', text: 'لفّيتوا ولفّيتوا… ورجعتوا لبوابتكم.' }
  };
  const TURN_LINES = ['دور فريق الطحاطيح {t}', 'دور الأساطير {t}', 'يله دوركم {t}'];
  const RIGHT_LINES = ['كفو يا {t}!', 'يا سلام عليكم يا {t}!', 'ضربة معلّم يا {t}!', 'عداكم العيب يا {t}!'];
  const WIN_KICKERS = ['الفااائز ويستاهل', 'الفائز بلا منازع', 'مبروك يا وحوش!', 'هذي الهيبة!'];

  // توقيتات الحركة (ثوانٍ قليلة: الوصول سريع ويهدأ، والخروج أقصر)
  const STEP_MS = 190, REEL_MS = 1500, REEL_LOOPS = 2;

  // =========================================================
  // الحالة
  // =========================================================
  const cfg = { count: 2, names: TEAM_THEMES.map((t) => t.name), secret: true };
  let st = null;            // حالة اللعبة الجارية
  let phase = 'spin';       // spin | move | busy
  let reelNow = 1, opts = [];
  let confettiRaf = 0;

  try {
    const c = JSON.parse(store.get(CFG_KEY) || 'null');
    if (c) {
      cfg.count = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, parseInt(c.count, 10) || 2));
      if (Array.isArray(c.names)) c.names.slice(0, MAX_TEAMS).forEach((n, i) => { if (typeof n === 'string' && n.trim()) cfg.names[i] = n.slice(0, 16); });
      cfg.secret = c.secret !== false;
    }
  } catch { /* تجاهل */ }
  const saveCfg = () => store.set(CFG_KEY, JSON.stringify(cfg));

  const el = {
    soundBtn: $('#soundBtn'), counts: $('#counts'), teamInputs: $('#teamInputs'), modes: $('#modes'),
    board: $('#board'), frame: $('#boardFrame'), fx: $('#fx'), banner: $('#turnBanner'), hint: $('#boardHint'),
    turnPanel: $('#turnPanel'), turnChip: $('#turnChip'), turnTitle: $('#turnTitle'), turnSub: $('#turnSub'),
    reel: $('#reel'), reelStrip: $('#reelStrip'), reelResult: $('#reelResult'),
    spinBtn: $('#spinBtn'), accuseBtn: $('#accuseBtn'), bookBtn: $('#bookBtn'), nextBtn: $('#nextBtn'),
    gallery: $('#gallery'), galleryNote: $('#galleryNote'), wrongs: $('#wrongs'), standings: $('#standings'),
    modal: $('#modal'), card: $('#modalCard'), confetti: $('#confetti'), sky: $('#skyLanterns')
  };

  const team = () => st.teams[st.cur];
  // دفتر الفريق: خاص بكل فريق في الوضع السرّي، ومشترك في العلني
  const book = (t) => (st.secret ? t.book : st.pub);

  // =========================================================
  // الثيم والشاشات
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'lantern';
    document.documentElement.dataset.theme = t;
    store.set(THEME_KEY, t);
    if (['light', 'navy', 'blue'].includes(t)) store.set('athar-theme', t);
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
  }
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }

  // =========================================================
  // النافذة الموحّدة
  // =========================================================
  function openModal(html, cls = '') {
    el.card.className = 'modal-card ' + cls;
    el.card.innerHTML = html;
    el.modal.classList.remove('leaving');
    el.modal.hidden = false;
    const f = $('[data-focus]', el.card) || $('button', el.card);
    if (f) f.focus({ preventScroll: true });
    return el.card;
  }
  function closeModal() {
    return new Promise((r) => {
      if (el.modal.hidden) { r(); return; }
      el.modal.classList.add('leaving');     // خروج قصير ومتسارع
      setTimeout(() => { el.modal.hidden = true; el.modal.classList.remove('leaving'); el.card.innerHTML = ''; r(); }, reduced() ? 0 : 170);
    });
  }
  // نافذة تُغلق بأي زر فيه data-act وتعيد قيمته
  function dialog(html, cls) {
    return new Promise((res) => {
      const c = openModal(html, cls);
      const h = async (e) => {
        const b = e.target.closest('[data-act]');
        if (!b || b.disabled) return;
        c.removeEventListener('click', h);
        S.tongue(0, 0.18);
        await closeModal();
        res(b.dataset.act);
      };
      c.addEventListener('click', h);
    });
  }
  const info = (o) => dialog(`
    ${o.icon ? `<div class="m-icon ${o.tone || ''}" aria-hidden="true">${o.icon}</div>` : ''}
    <h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ''}
    <button class="btn btn-primary" data-act="ok" data-focus>${esc(o.ok || 'تمام، نكمّل')}</button>`, o.cls || '');
  const ask = async (o) => (await dialog(`
    <h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ''}
    <div class="m-actions">
      <button class="btn btn-primary" data-act="yes" data-focus>${esc(o.yes)}</button>
      <button class="btn" data-act="no">${esc(o.no || 'لا، هوّنت')}</button>
    </div>`)) === 'yes';

  // =========================================================
  // رسم المشتبه (بلا ملامح وجه)
  // =========================================================
  function figure(s) {
    const c = COLORS[s.color];
    const item = s.item === 'f'
      ? '<path d="M18 74L5 55a21 21 0 0 1 26-1Z" fill="#F6E7C8" stroke="#B5532F" stroke-width="1.6" stroke-linejoin="round"/><path d="M18 74L11 52M18 74L18 50M18 74L25 52" stroke="#B5532F" stroke-width="1.2"/>'
      : '<path d="M19 76V45h-9v5" fill="none" stroke="#6B4A2B" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="10" cy="59" rx="7" ry="8.5" fill="#F2B63D" stroke="#B5532F" stroke-width="1.6"/><path d="M5.5 51.5h9M5.5 66.5h9" stroke="#B5532F" stroke-width="2.2" stroke-linecap="round"/>';
    const hat = s.hat === 's'
      ? '<path d="M14 29L40 9L66 29Q40 36 14 29Z" fill="#E3B55C" stroke="#9A6A22" stroke-width="1.6" stroke-linejoin="round"/><path d="M27 21.5Q40 25 53 21.5" fill="none" stroke="#9A6A22" stroke-width="1.2"/>'
      : '<path d="M29 27a11 11 0 0 1 22 0Z" fill="#2A1B22" stroke="#120A0E" stroke-width="1.2"/><circle cx="40" cy="15" r="2.6" fill="#C8372D"/>';
    return `<svg class="fig" viewBox="0 0 80 96" aria-hidden="true">
      <ellipse cx="40" cy="92" rx="24" ry="3.5" fill="#000" opacity=".16"/>
      <path d="M31 50L15 72l7 5l12-15Z" fill="${c.d}"/><path d="M49 50l16 22l-7 5L46 62Z" fill="${c.d}"/>
      <path d="M21 92L30 47Q40 41 50 47L59 92Z" fill="${c.c}"/>
      <path d="M40 44v48" stroke="${c.d}" stroke-width="2"/>
      ${s.sash ? '<path d="M27.2 62h25.6l1.3 7.5H25.9Z" fill="#F2C84B" stroke="#9A6A22" stroke-width="1.2"/><circle cx="40" cy="65.7" r="2.6" fill="#9A6A22"/>' : ''}
      <circle cx="40" cy="32" r="11" fill="#F0D2AE" stroke="#C99F74" stroke-width="1.2"/>
      ${hat}${item}
    </svg>`;
  }
  const traits = (s) => [`ثوب ${COLORS[s.color].n}`, s.hat === 's' ? 'قبعة قش' : 'طاقية', s.item === 'f' ? 'مروحة' : 'فانوس', s.sash ? 'حزام ذهبي' : 'بدون حزام'];
  function susCard(s, o = {}) {
    return `<button type="button" class="sus${o.out ? ' out' : ''}${o.sel ? ' sel' : ''}" data-s="${s.id}" style="--d:${o.d || 0}ms" aria-label="المشتبه ${ar(s.id)} ${esc(s.name)}: ${traits(s).join('، ')}${o.out ? ' (مستبعد)' : ''}" ${o.sel != null ? `aria-pressed="${!!o.sel}"` : ''}>
      <span class="sus-no">${ar(s.id)}</span>${figure(s)}<span class="sus-name">${esc(s.name)}</span><i class="sus-x" aria-hidden="true"></i>
    </button>`;
  }
  // تأخير غير منتظم للدخول المتتابع (٢ إلى ٤ إطارات بين عنصر وآخر)
  const stag = (i, base = 0) => base + i * 46 + (i % 3) * 14;

  // =========================================================
  // القضية والأدلة
  // =========================================================
  function clueText(c, cu) {
    switch (c.k) {
      case 'hat': return cu.hat === 's' ? 'شفته لابس قبعة قش عريضة مغطّية راسه.' : 'على راسه طاقية صغيرة، مو قبعة قش.';
      case 'item': return cu.item === 'f' ? 'كان يهفّ على نفسه بمروحة وهو يمشي.' : 'كان شايل فانوس بيده.';
      case 'sash': return cu.sash ? 'على خصره حزام ذهبي يلمع من بعيد.' : 'ما كان على خصره حزام أبد.';
      case 'not': return `أحلف لك إن ثوبه ما كان ${COLORS[c.v].n}.`;
      default: return `رقمه في سجل المشتبهين ${cu.id % 2 ? 'فردي' : 'زوجي'}.`;
    }
  }
  // هل المشتبه يطابق الدليل؟
  function fits(c, s, cu) {
    switch (c.k) {
      case 'hat': return s.hat === cu.hat;
      case 'item': return s.item === cu.item;
      case 'sash': return s.sash === cu.sash;
      case 'not': return s.color !== c.v;
      default: return s.id % 2 === cu.id % 2;
    }
  }
  function newCase() {
    const cu = pick(SUSPECTS);
    const others = Object.keys(COLORS).filter((k) => k !== cu.color);
    const list = shuffle([{ k: 'hat' }, { k: 'item' }, { k: 'sash' }, { k: 'not', v: others[0] }, { k: 'not', v: others[1] }, { k: 'par' }]);
    const clues = {};
    WITNESSES.forEach((w, i) => { clues[w] = Object.assign({}, list[i], { text: clueText(list[i], cu) }); });
    return { culprit: cu.id, hide: pick(GATE_IDS), clues, story: pick(STORIES) };
  }
  const newBook = () => ({ clues: [], wise: false, marks: [] });

  // =========================================================
  // الإعداد
  // =========================================================
  function renderCounts() {
    el.counts.innerHTML = '';
    for (let n = MIN_TEAMS; n <= MAX_TEAMS; n++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = ar(n);
      b.setAttribute('aria-pressed', String(cfg.count === n));
      b.setAttribute('aria-label', `${ar(n)} فرق`);
      b.addEventListener('click', () => { cfg.count = n; saveCfg(); S.tongue(0, 0.2); renderCounts(); renderTeamInputs(); });
      el.counts.append(b);
    }
  }
  function renderTeamInputs() {
    el.teamInputs.innerHTML = '';
    for (let i = 0; i < cfg.count; i++) {
      const row = document.createElement('div');
      row.className = 'team-row'; row.style.setProperty('--c', TEAM_THEMES[i].c); row.style.setProperty('--d', stag(i) + 'ms');
      row.innerHTML = `<span class="team-no">${ar(i + 1)}</span><input type="text" maxlength="16" autocomplete="off" aria-label="اسم الفريق ${ar(i + 1)}" placeholder="${esc(TEAM_THEMES[i].name)}">`;
      const inp = $('input', row);
      inp.value = cfg.names[i] || '';
      inp.addEventListener('input', () => { cfg.names[i] = inp.value; saveCfg(); });
      el.teamInputs.append(row);
    }
  }
  function renderModes() {
    const M = [
      { v: true, t: 'سرّي', s: 'الدليل للفريق اللي جاوب بس، والباقي يلفّون وجيههم' },
      { v: false, t: 'علني', s: 'الكل يسمع الدليل، والسباق على البوابة' }
    ];
    el.modes.innerHTML = M.map((m) => `<button type="button" class="chip mode" data-v="${m.v}" aria-pressed="${cfg.secret === m.v}">${m.t}<small>${m.s}</small></button>`).join('');
  }
  el.modes.addEventListener('click', (e) => {
    const b = e.target.closest('.mode'); if (!b) return;
    cfg.secret = b.dataset.v === 'true'; saveCfg(); S.tongue(0, 0.2); renderModes();
  });

  // =========================================================
  // اللوحة
  // =========================================================
  function cxy(i) {
    i = ((i % N) + N) % N;
    if (i <= 8) return [L + i * STEP, T];
    if (i <= 16) return [R, T + (i - 8) * STEP];
    if (i <= 24) return [R - (i - 16) * STEP, B];
    return [L, B - (i - 24) * STEP];
  }
  function outward(i) { return i < 8 ? [0, -1] : i < 16 ? [1, 0] : i < 24 ? [0, 1] : [-1, 0]; }
  const ICONS = {
    port: 'M-17 10h34l-7 10h-20ZM0 10V-14l13 18Z',
    tea: 'M-13 0h22v7a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9ZM9 3h4a4 4 0 0 1 0 8H9M-6-6c0-4 4-4 4-8M2-6c0-4 4-4 4-8',
    lamp: 'M-7-9h14M-7 15h14M-10 3a10 12 0 0 1 20 0a10 12 0 0 1-20 0ZM0-9v-6M0 15v6',
    spy: 'M-19 0L0-15L19 0Q0 6-19 0ZM-11 5q11 9 22 0v14h-22Z',
    silk: 'M-15-9h22a6 6 0 0 1 0 12h-22a6 6 0 0 1 0-12ZM-12 3c0 10 5 8 5 17h19c0-9-5-7-5-17',
    bell: 'M-13 12c3-4 4-8 4-14a9 9 0 0 1 18 0c0 6 1 10 4 14ZM-3 16a3 3 0 0 0 6 0M0-11v-5',
    market: 'M-18-5h36l-5-10h-26ZM-18-5v3a4.5 4.5 0 0 0 9 0a4.5 4.5 0 0 0 9 0a4.5 4.5 0 0 0 9 0a4.5 4.5 0 0 0 9 0v-3M-14 3v16h28V3',
    wise: 'M0 20V5M0 5c-15 0-17-10-9-15c0-9 18-9 18 0c8 5 6 15-9 15ZM-9 20h18'
  };
  function buildBoard() {
    let h = `<defs>
      <filter id="bjShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".35"/></filter>
      <filter id="bjPawn" x="-60%" y="-60%" width="220%" height="240%"><feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#000" flood-opacity=".5"/></filter>
      <radialGradient id="bjGlow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".85"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
      <radialGradient id="bjCourt" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#2E4A66"/><stop offset="1" stop-color="#172A44"/></radialGradient>
      <path id="bjCloud" d="M0 22q0-12 13-12q3-10 15-9q12-7 21 5q14-2 15 11q0 9-11 9H12q-12 0-12-4Z"/>
    </defs>
    <rect class="bd-ground" x="4" y="4" width="992" height="992" rx="48"/>
    <rect class="bd-edge" x="16" y="16" width="968" height="968" rx="38"/>
    <rect class="bd-track" x="${L - 48}" y="${T - 48}" width="${R - L + 96}" height="${B - T + 96}" rx="36"/>
    <rect class="bd-court" x="${L + 46}" y="${T + 46}" width="${R - L - 92}" height="${B - T - 92}" rx="26" fill="url(#bjCourt)"/>
    <g class="bd-clouds"><use href="#bjCloud" x="270" y="300"/><use href="#bjCloud" x="640" y="282" transform="translate(1340 0) scale(-1 1)"/><use href="#bjCloud" x="280" y="668"/><use href="#bjCloud" x="660" y="690"/></g>`;
    // ممرات البوابات إلى دار القاضي + حبال الفوانيس
    [0, 90, 180, 270].forEach((a, q) => {
      h += `<g transform="rotate(${a} 500 500)">
        <rect class="bd-lane" x="474" y="${T + 40}" width="52" height="124" rx="10"/><path class="bd-lane-dash" d="M500 ${T + 52}V${T + 152}"/>
        <path class="bd-string" d="M268 268Q352 332 398 398"/>
        ${[[300, 291], [338, 325], [374, 365]].map((p, k) => `<g transform="translate(${p[0]} ${p[1]}) rotate(${-a})"><g class="dl" style="--d:${-(q * 0.7 + k * 0.45).toFixed(2)}s"><circle class="dl-glow" cy="17" r="22" fill="url(#bjGlow)"/><path d="M0 0v6" class="dl-cord"/><ellipse class="dl-body" cy="17" rx="8.5" ry="10.5"/><path class="dl-cap" d="M-5 7h10M-5 27h10"/></g></g>`).join('')}
      </g>`;
    });
    // دار القاضي
    h += `<g class="bd-center">
      <circle class="bd-plaza" cx="500" cy="500" r="150"/><circle class="bd-plaza-ring" cx="500" cy="500" r="134"/>
      <g class="pavilion">
        <rect class="pv-base" x="424" y="544" width="152" height="14" rx="5"/>
        <rect class="pv-body" x="446" y="480" width="108" height="64"/>
        <path class="pv-col" d="M452 480v64M476 480v64M524 480v64M548 480v64"/>
        <rect class="pv-door" x="486" y="500" width="28" height="44" rx="14"/>
        <path class="pv-roof" d="M410 486Q450 472 462 444H538Q550 472 590 486Q545 476 500 476Q455 476 410 486Z"/>
        <rect class="pv-body" x="472" y="418" width="56" height="28"/>
        <path class="pv-roof" d="M440 424Q472 414 482 392H518Q528 414 560 424Q530 418 500 418Q470 418 440 424Z"/>
        <circle class="pv-fin" cx="500" cy="386" r="6"/>
      </g>
      <text class="bd-center-label" x="500" y="604" text-anchor="middle">دار القاضي</text>
    </g>`;
    // الخانات
    h += '<g id="cells">';
    for (let i = 0; i < N; i++) {
      const [x, y] = cxy(i), t = cellType(i), stn = STATIONS[i];
      let mark = '<path class="c-dot" d="M0-7L7 0L0 7L-7 0Z"/>';
      if (t === 'gate') mark = '<path class="c-ico" d="M-15 18V-3a15 15 0 0 1 30 0V18M-15 18h30M0-18v36"/>';
      else if (t === 'event') mark = '<path class="c-ico" d="M-8-13h16M-8 13h16M-12 0a12 13 0 0 1 24 0a12 13 0 0 1-24 0ZM0-13v-7M0 13v8"/>';
      else if (stn) mark = '<circle class="c-ring" r="17"/><path class="c-ico" d="M-7-4l7 8l7-8"/>';
      const label = stn ? `${stn.place}: ${stn.who}` : t === 'gate' ? GATES[i] : t === 'event' ? 'خانة فانوس: ورقة حظ' : 'خانة';
      h += `<g transform="translate(${x} ${y})"><g class="cell t-${stn ? 'station' : t}" data-i="${i}" style="--d:${i * 13 + (i % 3) * 9}ms"><title>${label}</title><rect x="-34" y="-34" width="68" height="68" rx="15"/>${mark}</g></g>`;
    }
    h += '</g><g id="builds">';
    // المحطات (مبانٍ خارج المسار)
    Object.keys(STATIONS).map(Number).forEach((i, k) => {
      const s = STATIONS[i], [x, y] = cxy(i), [ox, oy] = outward(i);
      const bx = x + ox * 106, by = y + oy * 104 - (oy === 0 ? 8 : oy > 0 ? 4 : 0);
      h += `<g transform="translate(${bx} ${by})"><g class="build k-${s.t}" data-i="${i}" style="--d:${460 + k * 55 + (k % 2) * 25}ms">
        <path class="b-roof" d="M-64-14Q-40-26-33-50H33Q40-26 64-14Q32-22 0-22Q-32-22-64-14Z"/>
        <circle class="b-fin" cy="-54" r="5"/>
        <rect class="b-body" x="-46" y="-22" width="92" height="52" rx="4"/>
        <path class="b-ico" d="${ICONS[s.icon]}" transform="translate(0 3)"/>
        <rect class="b-plaque" x="-62" y="30" width="124" height="30" rx="10"/>
        <text class="b-label" y="52" text-anchor="middle">${s.place}</text>
        <g class="b-heard" transform="translate(46 -40)"><circle r="15"/><path d="M-6 0l4 5l8-9"/></g>
      </g></g>`;
    });
    h += '</g><g id="opts"></g><g id="pawns"></g>';
    el.board.innerHTML = h;
  }
  function buildPawns() {
    $('#pawns', el.board).innerHTML = st.teams.map((t, i) => `<g class="pawn" data-t="${i}" style="--c:${t.color}"><g class="pawn-in" filter="url(#bjPawn)">
      <path class="p-body" d="M-15 15Q-17 22 0 22Q17 22 15 15L8-3H-8Z"/><circle class="p-head" cy="-11" r="10"/>
      <path class="p-hat" d="M-19-12L0-27L19-12Q0-7-19-12Z"/></g></g>`).join('');
    placePawns(true);
  }
  function placePawns(instant) {
    const by = {};
    st.teams.forEach((t, i) => { (by[t.pos] = by[t.pos] || []).push(i); });
    const OFF = { 1: [[0, 0]], 2: [[-17, 0], [17, 0]], 3: [[-18, 10], [18, 10], [0, -12]], 4: [[-18, 12], [18, 12], [-18, -14], [18, -14]] };
    Object.keys(by).forEach((p) => {
      const [x, y] = cxy(+p);
      by[p].forEach((ti, k) => {
        const g = $(`.pawn[data-t="${ti}"]`, el.board), o = OFF[by[p].length][k];
        if (instant) g.style.transition = 'none';
        g.style.transform = `translate(${x + o[0]}px, ${y + o[1]}px)`;
        if (instant) { void g.getBoundingClientRect(); g.style.transition = ''; }
        g.classList.toggle('on', ti === st.cur);
      });
    });
    // القطعة صاحبة الدور فوق الباقين
    const cur = $(`.pawn[data-t="${st.cur}"]`, el.board);
    if (cur) cur.parentNode.append(cur);
  }
  // دخول اللوحة المتتابع
  function enterBoard() {
    el.frame.classList.remove('enter'); void el.frame.offsetWidth;
    el.frame.classList.add('enter');
  }
  // شرر عند نقطة على اللوحة (إحداثيات اللوحة ٠–١٠٠٠)
  function burst(x, y, color, n = 12) {
    if (reduced()) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 34 + Math.random() * 40;
      p.className = 'spark';
      p.style.cssText = `left:${x / 10}%; top:${y / 10}%; --dx:${Math.cos(a) * d}px; --dy:${Math.sin(a) * d}px; --c:${color}; animation-delay:${i * 12}ms`;
      el.fx.append(p);
      setTimeout(() => p.remove(), 900);
    }
  }
  function pingCell(i, cls) {
    const c = $(`.cell[data-i="${i}"]`, el.board); if (!c) return;
    c.classList.remove('ping', 'bad'); void c.getBoundingClientRect();
    c.classList.add(cls || 'ping');
  }

  // =========================================================
  // عدّاد الأرقام الدوّار (١ إلى ٦)
  // =========================================================
  const reelCell = (n) => { const d = document.createElement('div'); d.className = 'reel-n'; d.textContent = ar(n); return d; };
  function showReel(n) { reelNow = n; el.reelStrip.style.transform = 'translateY(0)'; el.reelStrip.replaceChildren(reelCell(n)); }
  function spinReel(n) {
    return new Promise((done) => {
      const steps = REEL_LOOPS * 6 + (((n - reelNow + 6) % 6) || 6);
      const seq = [reelNow];
      for (let i = 0, k = reelNow; i < steps; i++) { k = (k % 6) + 1; seq.push(k); }
      if (reduced()) { showReel(n); done(); return; }
      el.reelStrip.replaceChildren(...seq.map(reelCell));
      el.reel.classList.remove('landed'); el.reel.classList.add('spinning');
      const h = el.reel.clientHeight, ease = (t) => 1 - Math.pow(1 - t, 4), t0 = performance.now();
      let passed = 0;
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / REEL_MS), p = ease(t) * steps;
        el.reelStrip.style.transform = `translateY(${-p * h}px)`;
        const k = Math.floor(p + 0.5);
        if (k > passed) { passed = k; S.tongue(0, 0.15); }   // طقّة مع كل رقم يمر
        if (t > 0.7) el.reel.classList.remove('spinning');
        if (t < 1) { requestAnimationFrame(frame); return; }
        showReel(n); void el.reel.offsetWidth; el.reel.classList.add('landed'); done();
      };
      requestAnimationFrame(frame);
    });
  }

  // =========================================================
  // العرض
  // =========================================================
  function setBanner(text, color) {
    el.banner.style.setProperty('--c', color || 'var(--accent)');
    el.banner.textContent = text;
    el.banner.classList.remove('show'); void el.banner.offsetWidth;
    el.banner.classList.add('show');
  }
  function render() {
    const t = team(), b = book(t);
    el.turnPanel.style.setProperty('--c', t.color);
    el.reel.style.setProperty('--c', t.color);
    el.turnChip.textContent = ar(st.cur + 1);
    el.turnTitle.textContent = t.name;
    el.turnSub.textContent = phase === 'move' ? 'اختاروا وين توقفون على الخريطة' : phase === 'busy' ? '…' : 'دوّروا الأرقام وشوفوا وين توصلون';
    el.hint.textContent = phase === 'move' ? 'اضغطوا على خانة مضيئة: الذهبية محطة أو بوابة تقدرون توقفون عندها' : '';
    const idle = phase === 'spin';
    el.spinBtn.disabled = !idle; el.nextBtn.disabled = !idle;
    el.bookBtn.disabled = phase === 'busy';
    el.accuseBtn.hidden = !(idle && GATES[t.pos]);
    el.frame.classList.toggle('choosing', phase === 'move');
    // المحطات اللي سمعها الفريق صاحب الدور
    $$('.build', el.board).forEach((g) => {
      const i = +g.dataset.i, s = STATIONS[i];
      g.classList.toggle('heard', s.t === 'witness' ? b.clues.includes(i) : s.t === 'wise' ? b.wise : false);
    });
    $$('.pawn', el.board).forEach((g) => g.classList.toggle('on', +g.dataset.t === st.cur));
    renderGallery(); renderStandings();
  }
  function renderGallery() {
    const marks = st.secret ? [] : st.pub.marks;
    el.galleryNote.textContent = st.secret ? 'الاستبعاد من دفتر كل فريق' : 'اضغطوا على المشتبه لاستبعاده';
    el.gallery.innerHTML = SUSPECTS.map((s) => susCard(s, { out: marks.includes(s.id) })).join('');
    el.wrongs.innerHTML = st.wrongs.length
      ? `<span class="muted">اتهامات طلعت غلط:</span>${st.wrongs.map((w) => `<span class="wrong-tag">${esc(sus(w.s).name)} · ${esc(GATES[w.h])}</span>`).join('')}` : '';
  }
  function renderStandings() {
    el.standings.innerHTML = st.teams.map((t, i) => {
      const b = book(t);
      const dots = WITNESSES.map((w) => `<i class="dot${b.clues.includes(w) ? ' lit' : ''}"></i>`).join('') + `<i class="dot wise${b.wise ? ' lit' : ''}"></i>`;
      const where = STATIONS[t.pos] ? STATIONS[t.pos].place : GATES[t.pos] || (EVENTS.includes(t.pos) ? 'خانة فانوس' : 'في الطريق');
      return `<div class="stand${i === st.cur ? ' on' : ''}" style="--c:${t.color}">
        <span class="stand-no">${ar(i + 1)}</span>
        <span class="stand-name"><strong>${esc(t.name)}</strong><small>${t.skip ? 'يروح عليه الدور الجاي' : esc(where)}</small></span>
        <span class="dots" aria-label="${ar(b.clues.length + (b.wise ? 1 : 0))} أدلة من ٧">${dots}</span>
      </div>`;
    }).join('');
  }

  // =========================================================
  // الدور والحركة
  // =========================================================
  function save() { store.set(SAVE_KEY, JSON.stringify(st)); }
  function announce(skipped = []) {
    const t = team();
    const line = pick(TURN_LINES).replace('{t}', t.name);
    setBanner(skipped.length ? `راحت على ${skipped.join(' و')} · ${line}` : line, t.color);
    S.whoosh(true);
  }
  function advance() {
    const skipped = [];
    for (let guard = 0; guard < 8; guard++) {
      st.cur = (st.cur + 1) % st.teams.length;
      if (team().skip) { team().skip = false; skipped.push(team().name); continue; }
      break;
    }
    clearOpts(); phase = 'spin'; el.reelResult.textContent = '';
    save(); placePawns(); render(); announce(skipped);
  }
  // again = true: نفس الفريق يدوّر مرة ثانية
  function endTurn(again) {
    if (!st) return;
    if (again) { phase = 'spin'; save(); render(); return; }
    advance();
  }
  function reach(pos, n) {
    const out = [], seen = new Set();
    [1, -1].forEach((dir) => {
      for (let k = 1; k <= n; k++) {
        const to = (pos + dir * k + N * 4) % N;
        if ((k === n || isStop(to)) && !seen.has(to)) { seen.add(to); out.push({ to, dir, k, stop: k < n }); }
      }
    });
    return out;
  }
  function clearOpts() { opts = []; const g = $('#opts', el.board); if (g) g.innerHTML = ''; $$('.build.pick', el.board).forEach((b) => b.classList.remove('pick')); }
  function showOpts(list) {
    opts = list;
    $('#opts', el.board).innerHTML = list.map((o, i) => {
      const [x, y] = cxy(o.to), t = cellType(o.to);
      const name = STATIONS[o.to] ? STATIONS[o.to].place : GATES[o.to] || (t === 'event' ? 'خانة فانوس' : 'خانة على الطريق');
      return `<g transform="translate(${x} ${y})"><g class="opt${isStop(o.to) ? ' gold' : ''}" style="--d:${stag(i)}ms">
        <circle class="opt-ring" r="45"/><circle class="opt-core" r="31"/><text class="opt-n" y="11" text-anchor="middle">${ar(o.k)}</text></g>
        <circle class="opt-hit" r="48" data-opt="${i}" tabindex="0" role="button" aria-label="${name}، ${ar(o.k)} خطوات"/></g>`;
    }).join('');
    list.forEach((o) => { const b = $(`.build[data-i="${o.to}"]`, el.board); if (b) b.classList.add('pick'); });
  }
  async function roll() {
    if (phase !== 'spin') return;
    phase = 'busy'; render();
    const n = Math.floor(Math.random() * 6) + 1;
    el.reelResult.textContent = '…';
    await spinReel(n);
    S.drop(520);
    el.reelResult.textContent = `وقف على ${ar(n)}`;
    await wait(220);
    phase = 'move'; showOpts(reach(team().pos, n)); render();
  }
  async function choose(i) {
    const o = opts[i];
    if (phase !== 'move' || !o) return;
    phase = 'busy'; clearOpts(); render();
    const t = team();
    for (let s = 0; s < o.k; s++) {
      t.pos = (t.pos + o.dir + N) % N;
      placePawns(); S.tongue(0, 0.15);
      await wait(STEP_MS);
    }
    await land(t);
  }
  async function jump(t, to) {
    t.pos = to; placePawns(); S.whoosh(true);
    await wait(520);
  }

  // سؤال قبل ما يتكلم أهل المحطة
  function question(t, right, wrong) {
    return new Promise((res) => {
      const q = quizUI ? quizUI.get() : { src: 'none' };
      if (!Quiz || q.src === 'none') { res('right'); return; }
      Quiz.ask({
        settings: q, team: { name: t.name, color: t.color }, cancel: false,
        rightText: right, wrongText: wrong,
        sounds: { open: () => S.whoosh(true), right: () => { S.chirp(0, 3000); S.drop(620, 0.2); }, wrong: () => S.sigh() },
        onDone: res
      });
    });
  }
  // وصول القطعة: تنفيذ ما في الخانة
  async function land(t) {
    const i = t.pos, type = cellType(i), [x, y] = cxy(i);
    pingCell(i); S.drop(440);
    await wait(260);
    if (!st) return;
    if (type === 'plain') { endTurn(); return; }
    if (type === 'event') { await drawCard(t); return; }
    if (type === 'gate') {
      const go = await ask({ title: `وصلتوا ${GATES[i]}`, text: 'تبون تدخلون دار القاضي وتتهمون الحين؟', yes: 'إيه، نتّهم', no: 'لا، نجمع أدلة' });
      if (go) await accuse(t); else endTurn();
      return;
    }
    const s = STATIONS[i], b = book(t);
    if (type === 'witness') {
      if (b.clues.includes(i)) {
        const a = await dialog(`<div class="m-icon" aria-hidden="true">${glyph(s.icon)}</div><h3>${esc(s.who)}: قلت لكم كل اللي عندي!</h3><p>كلامه محفوظ في دفتر التحري.</p>
          <div class="m-actions"><button class="btn btn-primary" data-act="ok" data-focus>تمام، نكمّل</button><button class="btn" data-act="again">سمّعونا مرة ثانية</button></div>`);
        if (a === 'again') await showClue(t, s, st.kase.clues[i].text);
        endTurn(); return;
      }
      const r = await question(t, `${s.who} بيتكلم…`, `${s.who} سكت وما قال شي`);
      if (r === 'right') await gain(t, i, x, y); else { pingCell(i, 'bad'); }
      endTurn(); return;
    }
    if (type === 'wise') {
      if (b.wise) { await info({ title: 'الحكيم: قلت لكم وين متخبّي!', text: 'كلامه محفوظ في دفتر التحري.' }); endTurn(); return; }
      const r = await question(t, 'الحكيم بيتكلم…', 'الحكيم هزّ راسه وسكت');
      if (r === 'right') { b.wise = true; burst(x, y, '#27A27A'); render(); await showClue(t, s, wiseText()); } else pingCell(i, 'bad');
      endTurn(); return;
    }
    // الجاسوس: كلام شاهد ما زاره الفريق
    const left = WITNESSES.filter((w) => !b.clues.includes(w));
    if (!left.length && b.wise) { await info({ title: 'الجاسوس: ما عندي جديد!', text: 'كل الأدلة معكم… باقي تتهمون.' }); endTurn(); return; }
    const r = await question(t, 'الجاسوس بيهمس لكم…', 'الجاسوس اختفى في الظل');
    if (r === 'right') {
      if (!left.length) { b.wise = true; render(); await showClue(t, STATIONS[30], wiseText()); }
      else {
        const w = await dialog(`<div class="m-icon" aria-hidden="true">${glyph('spy')}</div><h3>الجاسوس: كلام مين تبون؟</h3><p>يجيب لكم كلام شاهد واحد ما زرتوه.</p>
          <div class="pick-list">${left.map((w, k) => `<button class="btn pick-btn" style="--d:${stag(k)}ms" data-act="${w}">${esc(STATIONS[w].who)}<small>${esc(STATIONS[w].place)}</small></button>`).join('')}</div>`);
        await gain(t, +w, x, y);
      }
    } else pingCell(i, 'bad');
    endTurn();
  }
  const glyph = (k) => `<svg viewBox="-24 -24 48 48"><path d="${ICONS[k]}"/></svg>`;
  const wiseText = () => `المجرم متخبّي ورا ${GATES[st.kase.hide]}.`;
  // كسب دليل شاهد: شرر عند المحطة ثم اللفافة
  async function gain(t, w, x, y) {
    book(t).clues.push(w);
    burst(x, y, '#E9B44C'); S.chirp(0.05, 3400);
    render();
    const d = $$('.stand', el.standings)[st.cur]; if (d) d.classList.add('gain');
    await wait(380);
    await showClue(t, STATIONS[w], st.kase.clues[w].text);
  }
  // اللفافة: في الوضع السرّي تُسبق بتنبيه للفرق الثانية
  async function showClue(t, s, text) {
    if (st.secret) {
      await dialog(`<div class="m-icon hush" aria-hidden="true"><svg viewBox="-24 -24 48 48"><path d="M-18 0q18-16 36 0q-18 16-36 0ZM-20 14L20-14"/><circle r="5"/></svg></div>
        <h3>همسة لفريق ${esc(t.name)} بس</h3><p>يا باقي الفرق… لفّوا وجيهكم!</p>
        <button class="btn btn-primary" data-act="ok" data-focus>ورّونا الدليل</button>`, 'hush-card');
    }
    S.gust();
    const words = text.split(' ').map((w, i) => `<span class="w" style="--d:${420 + stag(i)}ms">${esc(w)}</span>`).join(' ');
    await dialog(`<div class="scroll" style="--c:${t.color}"><i class="rod"></i>
        <div class="paper"><p class="s-who">${esc(s.who)} <small>${esc(s.place)}</small></p><p class="s-text">${words}</p></div><i class="rod"></i></div>
      <button class="btn btn-primary" data-act="ok" data-focus>${st.secret ? 'حفظناه، خبّوه' : 'تمام، نكمّل'}</button>`, 'scroll-card');
  }

  // ---------- أوراق الحظ ----------
  async function drawCard(t) {
    if (!st.deck.length) st.deck = shuffle(Object.keys(CARDS));
    const k = st.deck.pop(), c = CARDS[k], b = book(t);
    S.whoosh(false);
    setTimeout(() => S.drop(560), reduced() ? 0 : 520);
    await dialog(`<div class="flip"><div class="flip-in">
        <div class="face back" aria-hidden="true"><svg viewBox="-24 -24 48 48"><path d="${ICONS.lamp}"/></svg></div>
        <div class="face front"><span class="kicker">ورقة حظ</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>
      </div></div>
      <button class="btn btn-primary late" data-act="ok" data-focus>تمام، نكمّل</button>`, 'card-card');
    if (!st) return;
    if (k === 'crowd') { t.skip = true; endTurn(); return; }
    if (k === 'again') { endTurn(true); return; }
    if (k === 'home') { await jump(t, t.home); endTurn(); return; }
    if (k === 'wind') { st.teams.forEach((x) => { x.pos = x.home; }); placePawns(); S.gust(); await wait(520); endTurn(); return; }
    if (k === 'whisper') {
      const left = WITNESSES.filter((w) => !b.clues.includes(w));
      if (!left.length) { endTurn(true); return; }
      const [x, y] = cxy(t.pos);
      await gain(t, pick(left), x, y); endTurn(); return;
    }
    // العربة: أي محطة
    const to = await dialog(`<h3>وين تبون توصلون؟</h3><p>العربة توديكم أي محطة.</p>
      <div class="pick-list">${Object.keys(STATIONS).map((i, n) => `<button class="btn pick-btn" style="--d:${stag(n)}ms" data-act="${i}">${esc(STATIONS[i].place)}<small>${esc(STATIONS[i].who)}</small></button>`).join('')}</div>`);
    await jump(t, +to);
    await land(t);
  }

  // ---------- دفتر التحري ----------
  async function openBook() {
    if (phase === 'busy') return;
    const t = team(), b = book(t);
    S.tongue(0, 0.2);
    if (st.secret) {
      const a = await dialog(`<h3>دفتر فريق ${esc(t.name)}</h3><p>يا باقي الفرق… لفّوا وجيهكم!</p>
        <div class="m-actions"><button class="btn btn-primary" data-act="ok" data-focus>افتحوا الدفتر</button><button class="btn" data-act="no">لا، هوّنت</button></div>`, 'hush-card');
      if (a !== 'ok') return;
    }
    const lines = WITNESSES.map((w) => {
      const s = STATIONS[w], has = b.clues.includes(w);
      return `<li class="${has ? 'has' : ''}"><strong>${esc(s.who)}</strong><span>${has ? esc(st.kase.clues[w].text) : `ما زرتوه (${esc(s.place)})`}</span></li>`;
    }).join('') + `<li class="${b.wise ? 'has' : ''}"><strong>الحكيم</strong><span>${b.wise ? esc(wiseText()) : 'ما زرتوه'}</span></li>`;
    const draw = () => SUSPECTS.map((s, i) => susCard(s, { out: b.marks.includes(s.id), d: stag(i, 120) })).join('');
    const c = openModal(`<h3>دفتر التحري${st.secret ? ` · ${esc(t.name)}` : ''}</h3>
      <ul class="clue-list">${lines}</ul>
      <p class="muted">اضغطوا على المشتبه لاستبعاده أو إرجاعه.</p>
      <div class="gallery book-gallery">${draw()}</div>
      <button class="btn btn-primary" data-close data-focus>${st.secret ? 'سكّروا الدفتر' : 'تمام، نكمّل'}</button>`, 'book-card');
    await new Promise((res) => {
      const h = async (e) => {
        const sb = e.target.closest('.sus');
        if (sb) { toggleMark(b, +sb.dataset.s, sb); return; }
        if (e.target.closest('[data-close]')) { c.removeEventListener('click', h); await closeModal(); res(); }
      };
      c.addEventListener('click', h);
    });
    save(); render();
  }
  function toggleMark(b, id, btn) {
    const k = b.marks.indexOf(id);
    if (k < 0) { b.marks.push(id); S.drop(300, 0, 0.2); } else { b.marks.splice(k, 1); S.tongue(0, 0.2); }
    if (btn) { btn.classList.toggle('out', k < 0); btn.classList.remove('tap'); void btn.offsetWidth; btn.classList.add('tap'); }
  }
  // تكبير المشتبه من السجل
  async function zoom(id) {
    const s = sus(id), pub = !st.secret, out = pub && st.pub.marks.includes(id);
    S.tongue(0, 0.2);
    const a = await dialog(`<div class="zoom">${figure(s)}</div>
      <h3>${ar(s.id)} · ${esc(s.name)}</h3>
      <div class="traits">${traits(s).map((x, i) => `<span style="--d:${stag(i, 120)}ms">${x}</span>`).join('')}</div>
      <div class="m-actions">${pub && phase !== 'busy' ? `<button class="btn" data-act="mark">${out ? 'رجّعوه للقائمة' : 'استبعدوه'}</button>` : ''}<button class="btn btn-primary" data-act="ok" data-focus>تمام</button></div>`, 'zoom-card');
    if (a === 'mark') { toggleMark(st.pub, id); save(); renderGallery(); }
  }

  // ---------- الاتهام ----------
  async function accuse(t) {
    phase = 'busy'; render();
    let sel = 0, gate = 0;
    const c = openModal(`<h3>مين المجرم يا ${esc(t.name)}؟</h3>
      <div class="gallery pick-gallery">${SUSPECTS.map((s, i) => susCard(s, { sel: false, d: stag(i, 80) })).join('')}</div>
      <h4>ووين متخبّي؟</h4>
      <div class="gate-row">${GATE_IDS.map((g) => `<button type="button" class="chip gate" data-g="${g}" aria-pressed="false">${GATES[g]}</button>`).join('')}</div>
      <div class="m-actions"><button class="btn btn-accuse" data-go disabled>نتّهم!</button><button class="btn" data-no>لا، هوّنت</button></div>`, 'accuse-card');
    const go = await new Promise((res) => {
      const h = (e) => {
        const sb = e.target.closest('.sus'), gb = e.target.closest('.gate');
        if (sb) { sel = +sb.dataset.s; $$('.sus', c).forEach((x) => { const on = x === sb; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', String(on)); }); S.tongue(0, 0.2); }
        else if (gb) { gate = +gb.dataset.g; $$('.gate', c).forEach((x) => x.setAttribute('aria-pressed', String(x === gb))); S.tongue(0, 0.2); }
        else if (e.target.closest('[data-no]')) { c.removeEventListener('click', h); res(false); return; }
        else if (e.target.closest('[data-go]') && sel && gate) { c.removeEventListener('click', h); res(true); return; }
        $('[data-go]', c).disabled = !(sel && gate);
      };
      c.addEventListener('click', h);
    });
    if (!go) { await closeModal(); endTurn(); return; }
    // لحظة الحكم: طقّات تتسارع ثم الختم
    const ok = sel === st.kase.culprit && gate === st.kase.hide;
    c.className = 'modal-card verdict-card';
    c.innerHTML = `<p class="kicker">القاضي يراجع الأدلة…</p>
      <div class="verdict">${susCard(sus(sel))}<span class="stamp" hidden></span></div>
      <h3>${esc(sus(sel).name)} · ${esc(GATES[gate])}</h3><div class="verdict-foot"></div>`;
    if (!reduced()) { for (let i = 0; i < 9; i++) S.tongue(i * (0.2 - i * 0.012), 0.2); await sleep(1500); }
    const stamp = $('.stamp', c), v = $('.verdict', c);
    stamp.hidden = false; stamp.textContent = ok ? 'هو المجرم!' : 'غلط!';
    v.classList.add(ok ? 'right' : 'wrong');
    $('.kicker', c).textContent = ok ? pick(RIGHT_LINES).replace('{t}', t.name) : 'أفا! الاتهام غلط';
    if (ok) {
      S.chirp(0, 3000); S.drop(620, 0.2);
      await wait(1300); await closeModal();
      finish(st.cur);
      return;
    }
    S.sigh();
    st.wrongs.push({ s: sel, h: gate }); t.skip = true;
    $('.verdict-foot', c).innerHTML = '<p>يا المشتبه بريء، أو المخبأ غلط… ويروح عليكم الدور الجاي.</p><button class="btn btn-primary" data-ok>تمام، نكمّل</button>';
    await new Promise((res) => $('[data-ok]', c).addEventListener('click', res, { once: true }));
    await closeModal();
    endTurn();
  }

  // =========================================================
  // البداية والنهاية
  // =========================================================
  function startGame() {
    const teams = [];
    for (let i = 0; i < cfg.count; i++) {
      const home = GATE_IDS[i];
      teams.push({ name: (cfg.names[i] || '').trim() || TEAM_THEMES[i].name, color: TEAM_THEMES[i].c, pos: home, home, skip: false, book: newBook() });
    }
    st = { teams, cur: 0, kase: newCase(), secret: cfg.secret, pub: newBook(), wrongs: [], deck: [] };
    S.whoosh(true);
    enterGame(true);
  }
  async function enterGame(fresh) {
    cancelAnimationFrame(confettiRaf);
    phase = 'spin'; clearOpts();
    buildBoard(); buildPawns(); showReel(reelNow);
    el.reelResult.textContent = '';
    show('screen-game'); enterBoard(); render(); save();
    if (fresh) {
      await wait(650);
      const words = st.kase.story.split(' ').map((w, i) => `<span class="w" style="--d:${300 + stag(i)}ms">${esc(w)}</span>`).join(' ');
      await dialog(`<span class="kicker">قضية جديدة</span><h3 class="story">${words}</h3>
        <p>مين سوّاها؟ ووين متخبّي؟</p><button class="btn btn-primary late" data-act="ok" data-focus>يلا نحقق!</button>`, 'story-card');
    }
    if (st) announce();
  }
  function toSetup() {
    st = null; store.del(SAVE_KEY);
    cancelAnimationFrame(confettiRaf);
    renderCounts(); renderTeamInputs(); renderModes();
    show('screen-setup');
  }
  // w = رقم الفريق الفائز، أو null إذا انتهت بلا اتهام صحيح
  function finish(w) {
    const k = st.kase, cu = sus(k.culprit), t = w == null ? null : st.teams[w];
    $('#victoryKicker').textContent = t ? pick(WIN_KICKERS) : 'أفا! ما أحد مسك المجرم';
    $('#winnerName').textContent = t ? t.name : 'القضية تسكّرت';
    $('#winnerName').style.setProperty('--c', t ? t.color : 'var(--text)');
    $('#winnerText').textContent = t ? 'كفو والله، تستاهلون! القضية انحلّت.' : 'شكلكم جايين تتفرجون… نعيدها؟';
    $('#reveal').innerHTML = `<div class="spot">${susCard(cu)}</div>
      <p class="reveal-line">المجرم <strong>${esc(cu.name)}</strong>، وكان متخبّي ورا <strong>${esc(GATES[k.hide])}</strong></p>`;
    $('#recap').innerHTML = `<h3>كل الأدلة</h3><ul class="clue-list">${WITNESSES.map((x, i) => `<li class="has" style="--d:${900 + stag(i)}ms"><strong>${esc(STATIONS[x].who)}</strong><span>${esc(k.clues[x].text)}</span></li>`).join('')}</ul>`;
    store.del(SAVE_KEY);
    const colors = t ? [t.color, '#E9B44C', '#D1432F'] : null;
    st = null; clearOpts();
    show('screen-victory');
    skyLanterns(!!t);
    if (t) { S.winner(); confetti(colors); } else S.sigh();
  }
  function skyLanterns(on) {
    el.sky.innerHTML = '';
    if (!on || reduced()) return;
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('i');
      d.style.cssText = `left:${4 + Math.random() * 92}%; --s:${(0.6 + Math.random() * 0.7).toFixed(2)}; --dur:${(7 + Math.random() * 6).toFixed(1)}s; --del:${(Math.random() * 5).toFixed(1)}s; --sw:${(Math.random() * 40 - 20).toFixed(0)}px`;
      el.sky.append(d);
    }
  }
  function confetti(colors) {
    if (reduced()) return;
    const cv = el.confetti, g = cv.getContext('2d');
    const W = cv.width = window.innerWidth, H = cv.height = window.innerHeight;
    const P = Array.from({ length: 150 }, () => ({
      x: Math.random() * W, y: -20 - Math.random() * H * 0.6, w: 6 + Math.random() * 8, h: 8 + Math.random() * 10,
      vx: -1.5 + Math.random() * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: -0.15 + Math.random() * 0.3, c: pick(colors)
    }));
    const t0 = performance.now();
    cancelAnimationFrame(confettiRaf);
    const step = (now) => {
      g.clearRect(0, 0, W, H);
      const fade = Math.max(0, 1 - (now - t0 - 4500) / 1500);
      P.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.y > H + 20 && fade === 1) { p.y = -20; p.x = Math.random() * W; }
        g.save(); g.globalAlpha = fade; g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
      });
      if (fade > 0) confettiRaf = requestAnimationFrame(step); else g.clearRect(0, 0, W, H);
    };
    confettiRaf = requestAnimationFrame(step);
  }
  function loadSave() {
    try {
      const d = JSON.parse(store.get(SAVE_KEY) || 'null');
      if (!d || !Array.isArray(d.teams) || d.teams.length < MIN_TEAMS || d.teams.length > MAX_TEAMS) return false;
      if (!d.kase || !sus(d.kase.culprit) || !GATES[d.kase.hide] || !WITNESSES.every((w) => d.kase.clues && d.kase.clues[w])) return false;
      const fixBook = (b) => ({ clues: (b && b.clues || []).filter((w) => WITNESSES.includes(w)), wise: !!(b && b.wise), marks: (b && b.marks || []).filter((m) => sus(m)) });
      d.teams = d.teams.map((t, i) => ({
        name: String(t.name || TEAM_THEMES[i].name).slice(0, 16), color: TEAM_THEMES[i].c,
        pos: ((parseInt(t.pos, 10) || 0) % N + N) % N, home: GATE_IDS[i], skip: !!t.skip, book: fixBook(t.book)
      }));
      d.cur = Math.min(d.teams.length - 1, Math.max(0, parseInt(d.cur, 10) || 0));
      d.secret = d.secret !== false; d.pub = fixBook(d.pub);
      d.wrongs = (d.wrongs || []).filter((w) => sus(w.s) && GATES[w.h]);
      d.deck = (d.deck || []).filter((k) => CARDS[k]);
      st = d;
      return true;
    } catch { return false; }
  }

  // =========================================================
  // الأحداث
  // =========================================================
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
  setTheme(document.documentElement.dataset.theme);
  el.soundBtn.setAttribute('aria-pressed', String(S.on));
  el.soundBtn.addEventListener('click', () => el.soundBtn.setAttribute('aria-pressed', String(S.toggle())));

  const quizUI = Quiz ? Quiz.settingsUI($('#quizSetup'), { game: 'beijing', def: 'diwan', labels: { none: { s: 'الشاهد يتكلم على طول' } } }) : null;

  $('#startBtn').addEventListener('click', startGame);
  el.spinBtn.addEventListener('click', roll);
  el.nextBtn.addEventListener('click', () => { if (phase === 'spin') { S.tongue(0, 0.2); endTurn(); } });
  el.bookBtn.addEventListener('click', openBook);
  el.accuseBtn.addEventListener('click', () => { if (phase === 'spin' && GATES[team().pos]) { S.tongue(0, 0.2); accuse(team()); } });
  el.board.addEventListener('click', (e) => { const o = e.target.closest('.opt-hit'); if (o) choose(+o.dataset.opt); });
  el.board.addEventListener('keydown', (e) => {
    const o = e.target.closest('.opt-hit');
    if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(+o.dataset.opt); }
  });
  el.gallery.addEventListener('click', (e) => { const b = e.target.closest('.sus'); if (b && st) zoom(+b.dataset.s); });

  $('#restartBtn').addEventListener('click', async () => {
    if (phase === 'busy') return;
    S.tongue(0, 0.2);
    if (await ask({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'قضية جديدة ومجرم جديد، والأدلة الحالية بتروح.', yes: 'إيه، من جديد' })) startGame();
  });
  $('#endBtn').addEventListener('click', async () => {
    if (phase === 'busy') return;
    S.tongue(0, 0.2);
    if (await ask({ title: 'خلاص، نوقف هنا؟', text: 'بنكشف المجرم ومخبأه قدّام الكل.', yes: 'إيه، اكشفوه', no: 'لا، كمّلوا' })) finish(null);
  });
  $('#exitBtn').addEventListener('click', async () => {
    if (phase === 'busy') return;
    S.tongue(0, 0.2);
    if (await ask({ title: 'تبي تطلع من اللعبة يا معلم؟', text: 'اللعبة الحالية بتروح عليكم.', yes: 'إيه، طلّعني' })) { S.whoosh(false); toSetup(); }
  });
  $('#againBtn').addEventListener('click', startGame);
  $('#changeTeamsBtn').addEventListener('click', () => { S.tongue(0, 0.2); toSetup(); });

  // ---------- تهيئة أولى ----------
  renderCounts(); renderTeamInputs(); renderModes();
  if (loadSave()) enterGame(false);
})();
