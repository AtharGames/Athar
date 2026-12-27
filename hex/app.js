/* =========================================================
   حروف مع … | شاشة المقدّم
   - لوحة ٥×٥ خلايا سداسية فيها ٢٥ حرفًا عشوائيًا من ٢٨
   - الفريق الأول يربط الضلع العلوي بالسفلي، والثاني الأيمن بالأيسر
   - كل خلية سؤال جوابه يبدأ بحرفها (من البنوك أو من المقدّم)
   - جرس أثَر اختياري (bell.js)، والحركة من motion.js
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = window.AtharSound || { tongue() {}, drop() {}, chirp() {}, sigh() {}, whoosh() {}, gust() {}, winner() {}, on: false, toggle() { return false; } };
  const M = window.HXM;
  const Quiz = window.AtharQuiz;
  const Bell = window.HexBell;

  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };

  // ---------- الحروف ----------
  const LETTERS = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split(' ');
  const SHOW = { 'ا': 'أ', 'ه': 'هـ' };
  const NAMES = { 'ا': 'الألف', 'ب': 'الباء', 'ت': 'التاء', 'ث': 'الثاء', 'ج': 'الجيم', 'ح': 'الحاء', 'خ': 'الخاء', 'د': 'الدال', 'ذ': 'الذال', 'ر': 'الراء', 'ز': 'الزاي', 'س': 'السين', 'ش': 'الشين', 'ص': 'الصاد', 'ض': 'الضاد', 'ط': 'الطاء', 'ظ': 'الظاء', 'ع': 'العين', 'غ': 'الغين', 'ف': 'الفاء', 'ق': 'القاف', 'ك': 'الكاف', 'ل': 'اللام', 'م': 'الميم', 'ن': 'النون', 'ه': 'الهاء', 'و': 'الواو', 'ي': 'الياء' };
  const show = (l) => SHOW[l] || l;
  // أول حرف من الجواب بعد حذف «ال» والتشكيل، والهمزات كلها ألف
  function firstLetter(s) {
    s = String(s || '').trim().replace(/^[«"'(\[\s]+/, '').replace(/[ً-ْـ]/g, '');
    s = s.replace(/^ال(?=..)/, '');
    let c = s[0] || '';
    if ('أإآا'.includes(c)) c = 'ا';
    if (c === 'ى') c = 'ي';
    return c;
  }
  // أسئلة تعتمد على الخيارات أو أجوبتها عامة، ما تنفع سؤالًا شفهيًا بحرف
  const BAD_Q = /(مما يلي|مما يأتي|أي هذه|أيّ هذه|الخيارات|التالية|التالي[:؟ ]|ليس من|ليست من|عدا|ما عدا)/;
  const BAD_A = /(ما سبق|كلاهما|جميع|لا شيء|كل ما|لا يوجد|[0-9٠-٩]|^(في|من|إلى|الى|على|عن|بعد|قبل|سنة|عام|حوالي|نحو|أكثر|أقل)\s)/;
  const letterFilter = (L) => (x) => {
    const a = Array.isArray(x[4]) ? x[4][x[5]] : null;
    return a != null && String(a).trim().length >= 2 && !BAD_A.test(String(a)) && !BAD_Q.test(String(x[3])) && firstLetter(a) === L;
  };

  // ---------- الفرق ----------
  const COLORS = [
    { c: '#2FB51D', n: 'الأخضر' }, { c: '#FF7A1F', n: 'البرتقالي' }, { c: '#F23B4E', n: 'الأحمر' },
    { c: '#2F7BFF', n: 'الأزرق' }, { c: '#FF4FA3', n: 'الوردي' }, { c: '#00B8C8', n: 'الفيروزي' }
  ];
  const colorName = (c) => (COLORS.find((x) => x.c === c) || {}).n || '';
  // لام الجر مع الاسم: «للأخضر» و«لـفريق النور»
  const li = (n) => (/^ال/.test(n) ? 'لل' + n.slice(2) : 'لـ' + n);
  const AXIS = ['يربط من فوق لتحت', 'يربط من اليمين لليسار'];

  // ---------- الإعدادات والحالة ----------
  const CFG_KEY = 'athar-hex-cfg', GAME_KEY = 'athar-hex-game';
  const cfg = Object.assign({ name: '', teams: [{ name: 'الأخضر', color: '#2FB51D' }, { name: 'البرتقالي', color: '#FF7A1F' }], rounds: 2, time: 10, pick: 'winner', bell: 'off' }, store.get(CFG_KEY, {}) || {});
  // ألوان النسخة الأولى تتحوّل للألوان الزاهية
  const OLD = {"#1FA971": "#2FB51D", "#E59A1C": "#FF7A1F", "#E8554E": "#F23B4E", "#8257E5": "#2F7BFF", "#E0559B": "#FF4FA3", "#0FA3B1": "#00B8C8"};
  cfg.teams.forEach((t) => { if (OLD[t.color]) { if (t.name === 'البنفسجي') t.name = 'الأزرق'; t.color = OLD[t.color]; } });
  const saveCfg = () => store.set(CFG_KEY, cfg);
  const PAGE_TITLE = document.title; // عنوان نتائج البحث، يبقى حتى يكتب المقدّم اسمه
  const titleName = () => (cfg.name || '').trim() || 'أثَر';
  let G = null; // المباراة الحالية
  const saveGame = () => { if (G) store.set(GAME_KEY, G); };

  // ---------- الهندسة ----------
  const N = 5, R = 50, HW = Math.sqrt(3) * R, VS = 1.5 * R, PAD = 54;
  const BW = PAD * 2 + HW * (N + 0.5), BH = PAD * 2 + VS * (N - 1) + 2 * R;
  const pos = (i) => { const r = Math.floor(i / N), c = i % N; return { r, c, x: PAD + HW / 2 + c * HW + (r % 2 ? HW / 2 : 0), y: PAD + R + r * VS }; };
  const hexPts = (rad) => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 3 * k - Math.PI / 2; return `${(Math.cos(a) * rad).toFixed(2)},${(Math.sin(a) * rad).toFixed(2)}`; }).join(' ');
  function neighbors(i) {
    const r = Math.floor(i / N), c = i % N, odd = r % 2 === 1;
    const d = odd ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]] : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];
    return d.map(([dr, dc]) => [r + dr, c + dc]).filter(([rr, cc]) => rr >= 0 && rr < N && cc >= 0 && cc < N).map(([rr, cc]) => rr * N + cc);
  }
  // أقصر مسار يربط ضلعي الفريق (BFS)، أو null
  function winPath(owner, t) {
    const starts = [], isEnd = (i) => (t === 0 ? Math.floor(i / N) === N - 1 : i % N === N - 1);
    for (let k = 0; k < N; k++) { const i = t === 0 ? k : k * N; if (owner[i] === t) starts.push(i); }
    const prev = new Map(starts.map((s) => [s, -1]));
    const q = [...starts];
    while (q.length) {
      const i = q.shift();
      if (isEnd(i)) { const p = []; let x = i; while (x !== -1) { p.unshift(x); x = prev.get(x); } return p; }
      neighbors(i).forEach((n) => { if (owner[n] === t && !prev.has(n)) { prev.set(n, i); q.push(n); } });
    }
    return null;
  }

  // =========================================================
  // الإعدادات (الشاشة الأولى)
  // =========================================================
  const el = {
    nameIn: $('#nameIn'), titleName: $('#titleName'), brandSub: $('#brandSub'), gName: $('#gName'),
    teamsSet: $('#teamsSet'), bellBox: $('#bellBox'), board: $('#board'), score: $('#scoreBox'),
    roundPill: $('#roundPill'), pickerPill: $('#pickerPill'), boardHint: $('#boardHint'),
    undo: $('#undoBtn'), shuffleBtn: $('#shuffleBtn'), bellBtn: $('#bellBtn'), endBtn: $('#endBtn'),
    qModal: $('#qModal'), qCard: $('#qCard'), fx: $('#fx')
  };

  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('athar-hex-theme', t); if (['light', 'navy', 'blue'].includes(t)) localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
  }

  function applyName(animate) {
    const n = titleName();
    [el.titleName, el.gName].forEach((x) => { if (x.textContent !== n) { x.textContent = n; if (animate) M.word(x); } });
    el.brandSub.textContent = 'مع ' + n;
    document.title = (cfg.name || '').trim() ? `حروف مع ${n} | أثَر للألعاب` : PAGE_TITLE;
  }
  let nameTimer = 0;
  el.nameIn.value = cfg.name || '';
  el.nameIn.addEventListener('input', () => {
    cfg.name = el.nameIn.value.replace(/\s+/g, ' ').slice(0, 22);
    saveCfg();
    clearTimeout(nameTimer);
    nameTimer = setTimeout(() => applyName(true), 320); // الكلمة كاملة بعد ما يوقف الكتابة
  });

  function renderTeamsSet() {
    el.teamsSet.innerHTML = cfg.teams.map((t, k) => `
      <div class="tset" style="--tc:${t.color}">
        <div class="tset-top">
          <span class="tset-hex" aria-hidden="true"><svg viewBox="-55 -55 110 110"><polygon points="${hexPts(48)}"/></svg><b>${ar(k + 1)}</b></span>
          <input class="tset-name" data-team="${k}" maxlength="16" value="${esc(t.name)}" aria-label="اسم الفريق ${ar(k + 1)}">
          <span class="tset-axis">${k === 0 ? '↕' : '↔'} ${AXIS[k]}</span>
        </div>
        <div class="swatches" role="group" aria-label="لون الفريق ${ar(k + 1)}">
          ${COLORS.map((x) => `<button class="sw" data-team="${k}" data-color="${x.c}" style="--c:${x.c}" aria-label="${x.n}" aria-pressed="${t.color === x.c}" ${cfg.teams[1 - k].color === x.c ? 'disabled' : ''}></button>`).join('')}
        </div>
      </div>`).join('');
  }
  el.teamsSet.addEventListener('click', (e) => {
    const b = e.target.closest('.sw');
    if (!b || b.disabled) return;
    const k = +b.dataset.team, t = cfg.teams[k];
    const wasDefault = !t.name.trim() || COLORS.some((x) => x.n === t.name.trim());
    t.color = b.dataset.color;
    if (wasDefault) t.name = colorName(t.color);
    saveCfg(); renderTeamsSet(); S.tongue(0, 0.2);
    M.pop($$('.tset-hex')[k]);
  });
  el.teamsSet.addEventListener('input', (e) => {
    const i = e.target.closest('.tset-name');
    if (!i) return;
    cfg.teams[+i.dataset.team].name = i.value.slice(0, 16);
    saveCfg();
  });
  const teamName = (k) => (cfg.teams[k].name || '').trim() || colorName(cfg.teams[k].color) || `الفريق ${ar(k + 1)}`;

  function chipGroup(id, key, attr, parse = (v) => v) {
    const box = $(id);
    const sync = () => $$('.chip', box).forEach((b) => b.setAttribute('aria-pressed', String(String(cfg[key]) === b.dataset[attr])));
    box.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      cfg[key] = parse(b.dataset[attr]); saveCfg(); sync(); S.tongue(0, 0.2); M.press(b);
      if (key === 'bell') syncBell();
    });
    sync();
  }
  chipGroup('#roundsChips', 'rounds', 'rounds', Number);
  chipGroup('#timeChips', 'time', 'time', Number);
  chipGroup('#pickChips', 'pick', 'pick');
  chipGroup('#bellChips', 'bell', 'bell');

  // أسئلة الحروف: بنك خاص باللعبة، جواب كل سؤال يبدأ بحرف الخلية، وما يتكرر السؤال حتى تخلص أسئلة الحرف
  const ABJAD = window.HEX_ABJAD || null;
  const abjadCount = ABJAD ? Object.values(ABJAD).reduce((n, a) => n + a.length, 0) : 0;
  const ABJ_KEY = 'athar-hex-abjad-used';
  let abjUsed = (() => { try { return JSON.parse(localStorage.getItem(ABJ_KEY)) || {}; } catch { return {}; } })();
  function drawAbjad(L) {
    const list = (ABJAD && ABJAD[L]) || [];
    if (!list.length) return null;
    let used = Array.isArray(abjUsed[L]) ? abjUsed[L] : [];
    let free = list.filter((x) => !used.includes(x[0]));
    if (!free.length) { used = []; free = list; }
    const x = free[Math.floor(Math.random() * free.length)];
    abjUsed[L] = used.concat(x[0]);
    try { localStorage.setItem(ABJ_KEY, JSON.stringify(abjUsed)); } catch { /* تجاهل */ }
    return { q: x[1], answer: x[4] ? `${x[2]} (أو: ${x[4]})` : x[2], cat: x[3] };
  }
  const fromBankSrc = () => ['diwan', 'abjad'].includes(quizUI.get().src);

  const quizUI = Quiz ? Quiz.settingsUI($('#quizSetup'), {
    game: 'hex', def: ABJAD ? 'abjad' : 'diwan', sources: ABJAD ? ['abjad', 'diwan', 'host'] : ['diwan', 'host'],
    labels: { abjad: { t: 'أسئلة الحروف', s: 'مخصصة للعبة: ' + abjadCount + ' سؤالًا' }, diwan: { s: 'سؤال جوابه يبدأ بحرف الخلية' }, host: { s: 'تسأل من عندك بنفس الحرف' } },
    onChange: () => syncQuizHint()
  }) : { get: () => ({ src: ABJAD ? 'abjad' : 'host' }) };
  function syncQuizHint() {
    const s = quizUI.get();
    $('#quizHint').textContent = s.src === 'abjad'
      ? 'أسئلة الحروف: أسئلة معدّة للعبة، جواب كل سؤال يبدأ بحرف الخلية، يظهر لك السؤال مع الإجابة وما يتكرر حتى تخلص أسئلة الحرف.'
      : s.src === 'diwan'
      ? 'من البنوك: سؤال جوابه يبدأ بحرف الخلية، يظهر لك على الشاشة مع الإجابة. وإذا ما لقينا سؤالًا بهذا الحرف في اختياركم، تسأل من عندك.'
      : 'من المقدّم: تظهر الخلية وحرفها، وأنت تسأل سؤالًا جوابه يبدأ بالحرف وتحكم.';
  }
  syncQuizHint();

  // ---------- الجرس في الإعدادات ----------
  if (Bell) {
    Bell.setTeams(() => cfg.teams.map((t, k) => ({ name: teamName(k), color: t.color })));
    Bell.mount(el.bellBox);
    Bell.mount($('#bellBox2'));
  }
  function syncBell() {
    el.bellBox.hidden = cfg.bell !== 'on';
    if (cfg.bell === 'on' && Bell && !Bell.code) Bell.resume();
    updateBellChip();
  }
  function updateBellChip() {
    const chip = $('#bellChip');
    const on = !!(Bell && Bell.code && cfg.bell === 'on');
    chip.hidden = !on;
    el.bellBtn.hidden = cfg.bell !== 'on';
    if (on) {
      $('#bellChipText').textContent = `${ar(Bell.code)} · ${ar(Bell.count)}`;
      $('#bellDot').dataset.on = String(Bell.online);
    }
  }

  // =========================================================
  // صورة البطل: عنقود ٧ خلايا ينقلب على حروف (العنصر الحي الوحيد في البداية)
  // =========================================================
  function drawHive(svg, letters, colors) {
    const r = 46, w = Math.sqrt(3) * r;
    const P = [[0, 0], [w, 0], [w / 2, 1.5 * r], [-w / 2, 1.5 * r], [-w, 0], [-w / 2, -1.5 * r], [w / 2, -1.5 * r]];
    svg.innerHTML = P.map(([X, Y], k) => `<g class="hh" transform="translate(${X.toFixed(1)} ${Y.toFixed(1)})"><g class="hh-in" style="--hc:${colors[k] || 'var(--hx-cell)'}"><polygon points="${hexPts(r - 3)}"/><text y="3" dominant-baseline="middle" text-anchor="middle">${letters[k]}</text></g></g>`).join('');
  }
  let heroTimer = 0;
  function heroLife() {
    const svg = $('#heroHive');
    const letters = shuffle(LETTERS).slice(0, 7).map(show);
    letters[0] = 'ح';
    drawHive(svg, letters, ['var(--gold)']);
    if (!M.reduced()) $$('.hh-in', svg).forEach((g, k) => M.anim(g, [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'none' }], { duration: 620, delay: k === 0 ? 0 : 120 + M.gap(k), easing: M.E.spring, fill: 'backwards' }));
    clearInterval(heroTimer);
    let turn = 0;
    heroTimer = setInterval(() => {
      if (!$('#screen-setup').classList.contains('active') || document.hidden) return;
      const gs = $$('.hh-in', svg);
      const k = 1 + (turn++ % 6);
      const g = gs[k];
      const col = [cfg.teams[0].color, cfg.teams[1].color, 'var(--hx-cell)'][turn % 3];
      if (M.reduced()) { g.style.setProperty('--hc', col); return; }
      const a = M.anim(g, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.04)', offset: 0.45 }, { transform: 'scaleX(1.08)', offset: 0.8 }, { transform: 'none' }], { duration: 520, easing: M.E.out, fill: 'none' });
      setTimeout(() => {
        g.style.setProperty('--hc', col);
        $('text', g).textContent = show(LETTERS[Math.floor(Math.random() * LETTERS.length)]);
      }, 230);
      if (a) a.onfinish = () => a.cancel();
    }, 1500);
  }

  // =========================================================
  // المباراة
  // =========================================================
  function newRoundState(round, wins, picker) {
    return { letters: shuffle(LETTERS).slice(0, N * N), owner: Array(N * N).fill(null), round, wins, picker, history: [], over: false, roundWon: null, path: null };
  }
  function startMatch() {
    G = newRoundState(1, [0, 0], cfg.pick === 'winner' ? Math.round(Math.random()) : null);
    G.started = Date.now();
    saveGame();
    enterGame(true);
  }
  function goto(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }
  function enterGame(fresh) {
    applyName(false);
    goto('screen-game');
    document.body.classList.add('in-game');
    buildBoard();
    renderScore(false);
    syncGameUI();
    boardEntrance();
    if (fresh || G.round > 1) setTimeout(() => M.banner(`<span class="mb-k">حروف مع ${esc(titleName())}</span><b>الجولة ${ar(G.round)}</b>`, { color: 'var(--gold)', hold: 650 }), 380);
    S.whoosh(true, 0.35);
    if (G.roundWon != null) { if (G.wins[G.roundWon] >= cfg.rounds) victory(G.roundWon); else showNextRound(); }
  }

  // ---------- بناء اللوحة ----------
  function buildBoard() {
    const svg = el.board;
    const c0 = cfg.teams[0].color, c1 = cfg.teams[1].color;
    svg.setAttribute('viewBox', `0 0 ${BW.toFixed(1)} ${BH.toFixed(1)}`);
    const W = BW, H = BH, cx = W / 2, cy = H / 2;
    const cells = G.letters.map((L, i) => {
      const p = pos(i);
      return `<g class="cell" data-i="${i}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})" role="gridcell" tabindex="0" aria-label="حرف ${NAMES[L]}">
        <g class="c-in"><polygon class="c-hex" points="${hexPts(R - 3.5)}"/><polygon class="c-shine" points="${hexPts(R - 12)}"/><text class="c-l" y="3" dominant-baseline="middle" text-anchor="middle">${show(L)}</text></g>
      </g>`;
    }).join('');
    svg.innerHTML = `
      <defs>
        <clipPath id="bClip"><rect x="0" y="0" width="${W}" height="${H}" rx="30"/></clipPath>
        <radialGradient id="bGlow" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="edges" clip-path="url(#bClip)">
        <polygon class="e e0 et" style="--tc:${c0}" points="0,0 ${W},0 ${cx},${cy}"/>
        <polygon class="e e0 eb" style="--tc:${c0}" points="0,${H} ${W},${H} ${cx},${cy}"/>
        <polygon class="e e1 er" style="--tc:${c1}" points="${W},0 ${W},${H} ${cx},${cy}"/>
        <polygon class="e e1 el" style="--tc:${c1}" points="0,0 0,${H} ${cx},${cy}"/>
        <rect width="${W}" height="${H}" fill="url(#bGlow)"/>
      </g>
      <rect class="b-frame" x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="29"/>
      <g class="e-labels">
        <text class="el-t" x="${cx}" y="${PAD * 0.52}" text-anchor="middle" dominant-baseline="middle">${esc(teamName(0))}</text>
        <text class="el-t" x="${cx}" y="${H - PAD * 0.45}" text-anchor="middle" dominant-baseline="middle">${esc(teamName(0))}</text>
        <text class="el-t" transform="translate(${W - PAD * 0.42} ${cy}) rotate(90)" text-anchor="middle" dominant-baseline="middle">${esc(teamName(1))}</text>
        <text class="el-t" transform="translate(${PAD * 0.42} ${cy}) rotate(-90)" text-anchor="middle" dominant-baseline="middle">${esc(teamName(1))}</text>
      </g>
      <g class="cells">${cells}</g>
      <path class="beam" id="beam" d=""/>`;
    paintCells();
    el.board.style.setProperty('--t0', c0);
    el.board.style.setProperty('--t1', c1);
  }
  function cellEl(i) { return el.board.querySelector(`.cell[data-i="${i}"]`); }
  function paintCells() {
    G.owner.forEach((o, i) => {
      const c = cellEl(i);
      if (!c) return;
      c.classList.toggle('own0', o === 0);
      c.classList.toggle('own1', o === 1);
      c.classList.toggle('win', !!(G.path && G.path.includes(i)));
      c.setAttribute('aria-label', `حرف ${NAMES[G.letters[i]]}${o != null ? '، ' + li(teamName(o)) : ''}`);
    });
    el.board.classList.toggle('done', G.roundWon != null);
  }
  // دخول اللوحة: موجة شعاعية من المركز، أقصاها ٤٢٠ ملي ثانية، كل خلية بالنابض
  function boardEntrance() {
    if (M.reduced()) return;
    const cx = BW / 2, cy = BH / 2, max = Math.hypot(cx, cy);
    $$('.cell .c-in', el.board).forEach((g, i) => {
      const p = pos(i), d = Math.hypot(p.x - cx, p.y - cy) / max;
      const delay = Math.round(d * 420 + ((i * 37) % 3) * 18); // عناقيد غير منتظمة
      M.anim(g, [{ transform: 'scale(0) rotate(-35deg)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: 'none', opacity: 1 }], { duration: 620, delay, easing: M.E.spring, fill: 'backwards' });
    });
    $$('.edges .e', el.board).forEach((e, k) => M.anim(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: 80 + k * 40, easing: M.E.out, fill: 'backwards' }));
  }

  // ---------- لوحة النتائج ----------
  let lastWins = [0, 0];
  function renderScore(animate) {
    const counts = [0, 1].map((t) => G.owner.filter((o) => o === t).length);
    el.score.innerHTML = [0, 1].map((t) => `
      <div class="sc${G.picker === t && G.roundWon == null ? ' picking' : ''}${G.roundWon === t ? ' took' : ''}" style="--tc:${cfg.teams[t].color}">
        <div class="sc-top"><span class="sc-axis">${t === 0 ? '↕' : '↔'}</span><b class="sc-name">${esc(teamName(t))}</b>${G.picker === t && G.roundWon == null ? '<span class="sc-tag">يختار</span>' : ''}</div>
        <div class="sc-pips" aria-label="الجولات ${ar(G.wins[t])} من ${ar(cfg.rounds)}">${Array.from({ length: cfg.rounds }, (_, k) => `<svg viewBox="-55 -55 110 110" class="${k < G.wins[t] ? 'on' : ''}"><polygon points="${hexPts(46)}"/>${k < G.wins[t] ? '<path d="M-20 2l13 13 27-29"/>' : ''}</svg>`).join('')}</div>
        <div class="sc-wins">الجولات: <b class="sc-num" data-t="${t}">${ar(animate ? lastWins[t] : G.wins[t])}</b> من ${ar(cfg.rounds)}</div>
        <div class="sc-cells">خلايا الجولة: <b>${ar(counts[t])}</b></div>
      </div>`).join('');
    if (animate) [0, 1].forEach((t) => {
      if (G.wins[t] === lastWins[t]) return;
      M.countUp($(`.sc-num[data-t="${t}"]`, el.score), lastWins[t], G.wins[t], ar, 700);
      const card = $$('.sc', el.score)[t], pip = $$('.sc-pips svg', card)[G.wins[t] - 1];
      M.pop(card, 1.04);
      if (pip) { M.anim(pip, [{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'none' }], { duration: 620, delay: 120, easing: M.E.spring, fill: 'backwards' }); const r = pip.getBoundingClientRect(); setTimeout(() => M.sparks(r.left + r.width / 2, r.top + r.height / 2, [cfg.teams[t].color, '#FFD166', '#fff'], 12, 50), 260); }
    });
    lastWins = G.wins.slice();
  }
  function syncGameUI() {
    el.roundPill.textContent = `الجولة ${ar(G.round)}، والفوز بـ${ar(cfg.rounds)}`;
    const picking = cfg.pick === 'winner' && G.picker != null && G.roundWon == null;
    el.pickerPill.hidden = !picking;
    if (picking) { el.pickerPill.textContent = `يختار الآن: ${teamName(G.picker)}`; el.pickerPill.style.setProperty('--tc', cfg.teams[G.picker].color); }
    el.undo.disabled = !G.history.length;
    el.shuffleBtn.disabled = G.owner.some((o) => o != null) || G.roundWon != null;
    if (G.roundWon == null) el.boardHint.textContent = picking ? `${teamName(G.picker)} يختار خلية` : 'اختر خلية للسؤال';
    updateBellChip();
  }

  // ---------- الضغط على خلية ----------
  el.board.addEventListener('click', (e) => {
    const c = e.target.closest('.cell');
    if (c) onCell(+c.dataset.i);
  });
  el.board.addEventListener('keydown', (e) => {
    const c = e.target.closest('.cell');
    if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onCell(+c.dataset.i); }
  });
  function onCell(i) {
    if (!G || G.roundWon != null || !el.qModal.hidden) return;
    if (G.owner[i] != null) { cellMenu(i); return; }
    openQuestion(i);
  }

  // =========================================================
  // نافذة السؤال
  // =========================================================
  let Q = null, tTimer = 0, tLeft = 0;
  const qel = {
    hex: $('#qHex'), letter: $('#qLetter'), kicker: $('#qKicker'), cat: $('#qCat'), text: $('#qText'),
    answer: $('#qAnswer'), ansText: $('#qAnsText'), buzz: $('#qBuzz'), actions: $('#qActions'),
    reveal: $('#qReveal'), swap: $('#qSwap'), timerBtn: $('#qTimerBtn'), timer: $('#qTimer'), ttFg: $('#ttFg'), ttNum: $('#ttNum'),
    qbTeam: $('#qbTeam'), qbName: $('#qbName'), qbTime: $('#qbTime'), qbOpenSub: $('#qbOpenSub')
  };
  const bellOn = () => cfg.bell === 'on' && Bell && Bell.active;

  function drawQ(L) {
    const s = quizUI.get();
    if (s.src === 'abjad') return drawAbjad(L);
    if (s.src !== 'diwan' || !Quiz || !Quiz.available) return null;
    return Quiz.next(s, { filter: letterFilter(L) });
  }
  function openQuestion(i) {
    const L = G.letters[i];
    Q = { i, L, q: drawQ(L), shown: false, opts: false, tried: [], buzz: null, phase: 'open', judging: false };
    const c = cellEl(i);
    c.classList.add('sel');
    const from = c.querySelector('.c-hex').getBoundingClientRect();
    renderQ();
    el.qModal.hidden = false;
    document.body.classList.add('q-open');
    S.tongue(0, 0.3); S.whoosh(true, 0.02);
    // الخلية تطير وتصير البطاقة، ثم يدخل المحتوى متتابعًا
    M.flyFrom(from, el.qCard);
    M.anim(el.qModal, [{ backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: getComputedStyle(el.qModal).backgroundColor }], { duration: 300, easing: M.E.out, fill: 'none' });
    M.word(qel.letter, 160);
    [qel.kicker, qel.text, qel.buzz, qel.actions].forEach((x, k) => M.word(x, 200 + M.gap(k + 1)));
    if (bellOn()) Bell.open(null);
    else if (cfg.time && cfg.bell !== 'on') qel.timerBtn.hidden = false;
  }
  function renderQ() {
    if (!Q) return;
    const L = Q.L;
    qel.letter.textContent = show(L);
    qel.kicker.textContent = `حرف ${NAMES[L]}`;
    qel.hex.style.setProperty('--hc', 'var(--sel)');
    if (Q.q) {
      qel.cat.textContent = Q.q.cat || '';
      qel.text.textContent = Q.q.q;
      qel.ansText.textContent = Q.q.answer || Q.q.opts[Q.q.correct];
      qel.answer.hidden = !Q.shown;
      qel.reveal.hidden = false;
      qel.swap.textContent = 'سؤال ثاني';
    } else {
      const fromBank = fromBankSrc();
      qel.cat.textContent = fromBank ? 'ما لقينا سؤالًا بهذا الحرف في اختياركم' : 'سؤال المقدّم';
      qel.text.innerHTML = `اسأل سؤالًا جوابه يبدأ بحرف <b class="q-l">«${esc(show(L))}»</b>`;
      qel.answer.hidden = true;
      qel.reveal.hidden = true;
      qel.swap.textContent = fromBank ? 'جرّب سؤالًا ثانيًا' : 'تجاوز';
    }
    qel.swap.hidden = !Q.q && !fromBankSrc();
    qel.reveal.textContent = Q.shown ? 'خبّ الإجابة' : 'أظهر الإجابة';
    renderBuzz();
  }
  // حالة الجرس والأزرار
  function renderBuzz() {
    if (!Q) return;
    const T = (t, withLam) => `<b class="tname" style="--tc:${cfg.teams[t].color}">${esc(withLam ? li(teamName(t)) : teamName(t))}</b>`;
    const allowed = [0, 1].filter((t) => !Q.tried.includes(t));
    let state = 'manual';
    if (bellOn()) state = Q.buzz ? 'buzzed' : (allowed.length ? 'open' : 'none');
    qel.buzz.dataset.state = state;
    if (state === 'open') qel.qbOpenSub.innerHTML = allowed.length === 2 ? 'للفريقين' : `${T(allowed[0], true)} فقط`;
    if (state === 'buzzed') {
      const b = Q.buzz;
      qel.qbTeam.textContent = b.team != null ? teamName(b.team) : '';
      qel.qbTeam.style.setProperty('--tc', b.team != null ? cfg.teams[b.team].color : 'var(--text-2)');
      qel.qbName.textContent = b.name;
      qel.qbTime.textContent = b.react != null && b.react >= 0 && b.react < 600000 ? `ضغط بعد ${ar((b.react / 1000).toFixed(2)).replace('.', '٫')} ث` : '';
    }
    const big = (t) => `<button class="btn qa-ok" data-qa="award" data-team="${t}" style="--tc:${cfg.teams[t].color}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg><span>صح ${esc(li(teamName(t)))}</span><kbd>${ar(t + 1)}</kbd></button>`;
    let html = '';
    if (state === 'buzzed' && Q.buzz.team != null) {
      html = `<button class="btn qa-ok" data-qa="award" data-team="${Q.buzz.team}" style="--tc:${cfg.teams[Q.buzz.team].color}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg><span>صح</span><kbd>${ar(Q.buzz.team + 1)}</kbd></button>
        <button class="btn qa-bad" data-qa="wrong"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span>غلط${allowed.length > 1 ? ' ← للفريق الثاني' : ''}</span><kbd>X</kbd></button>`;
    } else if (state === 'none') {
      html = `<p class="qa-none">ما أحد عرفها.</p><button class="btn qa-alt" data-qa="swap">سؤال ثاني لنفس الخلية</button><button class="btn qa-alt" data-qa="close">رجّع الخلية</button>`;
    } else {
      html = big(0) + big(1);
    }
    qel.actions.innerHTML = html;
    qel.actions.dataset.mode = state;
  }

  function closeQuestion(keepSel) {
    if (!Q) return Promise.resolve();
    stopTimer();
    const i = Q.i;
    Q = null;
    if (bellOn()) Bell.lock();
    qel.timerBtn.hidden = true;
    document.body.classList.remove('q-open');
    if (!keepSel) { const c = cellEl(i); if (c) c.classList.remove('sel'); }
    return M.leave(el.qCard).then(() => {
      el.qModal.hidden = true;
      el.qCard.getAnimations().forEach((a) => a.cancel());
    });
  }

  // صح لفريق: الخلية تنقلب بلونه وموجة على جاراتها
  function award(t) {
    if (!Q || Q.judging) return;
    Q.judging = true;
    const i = Q.i;
    const btn = qel.actions.querySelector(`[data-team="${t}"]`);
    if (btn) M.pop(btn, 1.06);
    S.right();
    closeQuestion(true).then(() => takeCell(i, t, true));
  }
  function takeCell(i, t, fromQuestion) {
    G.history.push({ i, prev: G.owner[i], picker: G.picker, won: false });
    G.owner[i] = t;
    if (cfg.pick === 'winner') G.picker = t;
    const c = cellEl(i);
    c.classList.remove('sel');
    flipCell(i, () => { paintCells(); });
    // موجة على الجيران (الحلقة الأولى ثم الثانية)
    if (!M.reduced()) {
      const ring1 = neighbors(i), ring2 = [...new Set(ring1.flatMap(neighbors))].filter((x) => x !== i && !ring1.includes(x));
      ring1.forEach((n) => bump(n, 160));
      ring2.forEach((n) => bump(n, 260));
      const r = c.querySelector('.c-hex').getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      setTimeout(() => { M.ring(x, y, cfg.teams[t].color, r.width * 3.2); M.sparks(x, y, [cfg.teams[t].color, '#fff', '#FFD166'], 14, r.width * 1.1); }, 240);
    }
    S.drop(420, 0.22); S.drop(620, 0.3, 0.16);
    const path = winPath(G.owner, t);
    if (path) { G.history[G.history.length - 1].won = true; roundWon(t, path); }
    else { renderScore(false); syncGameUI(); }
    saveGame();
  }
  function flipCell(i, mid) {
    const g = cellEl(i).querySelector('.c-in');
    if (M.reduced()) { mid(); return; }
    const a = M.anim(g, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.04) scaleY(1.06)', offset: 0.42 }, { transform: 'scaleX(1.12) scaleY(1.12)', offset: 0.75 }, { transform: 'none' }], { duration: 560, easing: M.E.out, fill: 'none' });
    setTimeout(mid, 230);
    if (a) a.onfinish = () => a.cancel();
  }
  function bump(i, delay) {
    const g = cellEl(i) && cellEl(i).querySelector('.c-in');
    if (!g) return;
    const a = M.anim(g, [{ transform: 'none' }, { transform: 'scale(1.07)', offset: 0.35 }, { transform: 'none' }], { duration: 420, delay, easing: M.E.out, fill: 'none' });
    if (a) a.onfinish = () => a.cancel();
  }

  // ---------- غلط (مع الجرس): يُستبعد الفريق والجرس يفتح للثاني ----------
  function wrong() {
    if (!Q || !Q.buzz) return;
    const t = Q.buzz.team;
    S.wrong();
    M.shake(el.qCard);
    stopTimer();
    if (t != null && !Q.tried.includes(t)) Q.tried.push(t);
    Q.buzz = null;
    const left = [0, 1].filter((x) => !Q.tried.includes(x));
    if (left.length === 1 && bellOn()) Bell.open(left[0]);
    else if (bellOn()) Bell.lock();
    renderBuzz();
    M.word(qel.buzz);
  }
  function swapQ() {
    if (!Q) return;
    Q.q = drawQ(Q.L); Q.shown = false; Q.tried = []; Q.buzz = null;
    stopTimer();
    S.whoosh(false);
    renderQ();
    M.word(qel.text);
    if (bellOn()) Bell.open(null);
  }

  // ---------- وصول ضغطة من الجرس ----------
  if (Bell) Bell.onChange(() => {
    updateBellChip();
    if (!Q || !bellOn() || Q.buzz) return;
    const f = Bell.first();
    if (!f) return;
    if (f.team != null && Q.tried.includes(f.team)) return; // احتياط: الفريق المستبعد
    Q.buzz = f;
    Bell.lock();
    Bell.ding();
    renderBuzz();
    const who = $('#qbWho');
    M.land(who, { y: 30, scale: 0.7 });
    el.qCard.classList.remove('flash'); void el.qCard.offsetWidth; el.qCard.classList.add('flash');
    if (cfg.time) startTimer();
  });

  // ---------- وقت الإجابة ----------
  const CIRC = 2 * Math.PI * 19;
  function startTimer() {
    stopTimer();
    if (!cfg.time) return;
    tLeft = cfg.time;
    qel.timer.hidden = false;
    qel.timer.classList.remove('late', 'out');
    qel.ttNum.textContent = ar(tLeft);
    qel.ttFg.style.strokeDasharray = CIRC;
    const t0 = performance.now(), dur = cfg.time * 1000;
    qel.ttFg.getAnimations().forEach((a) => a.cancel());
    M.anim(qel.ttFg, [{ strokeDashoffset: 0 }, { strokeDashoffset: CIRC }], { duration: dur, easing: 'linear' });
    tTimer = setInterval(() => {
      const left = Math.max(0, Math.ceil((dur - (performance.now() - t0)) / 1000));
      if (left !== tLeft) {
        tLeft = left;
        qel.ttNum.textContent = ar(left);
        if (left <= 3 && left > 0) { S.tongue(0, 0.35); qel.timer.classList.add('late'); M.pop(qel.timer, 1.12); }
        if (left === 0) {
          clearInterval(tTimer); tTimer = 0;
          qel.timer.classList.add('out');
          S.sigh(); M.shake(qel.timer);
          qel.ttNum.textContent = 'خلص';
        }
      }
    }, 100);
    qel.timerBtn.hidden = true;
  }
  function stopTimer() {
    clearInterval(tTimer); tTimer = 0;
    qel.timer.hidden = true;
    qel.ttFg.getAnimations().forEach((a) => a.cancel());
    if (cfg.time && cfg.bell !== 'on' && Q) qel.timerBtn.hidden = false;
  }

  // أزرار النافذة
  qel.actions.addEventListener('click', (e) => {
    const b = e.target.closest('[data-qa]');
    if (!b) return;
    const a = b.dataset.qa;
    if (a === 'award') award(+b.dataset.team);
    else if (a === 'wrong') wrong();
    else if (a === 'swap') swapQ();
    else if (a === 'close') { S.whoosh(false); closeQuestion(false); }
  });
  qel.reveal.addEventListener('click', () => { if (!Q || !Q.q) return; Q.shown = !Q.shown; S.tongue(); qel.answer.hidden = !Q.shown; qel.reveal.textContent = Q.shown ? 'خبّ الإجابة' : 'أظهر الإجابة'; if (Q.shown) M.word(qel.answer); });
  qel.swap.addEventListener('click', swapQ);
  qel.timerBtn.addEventListener('click', () => { S.tongue(); startTimer(); });
  $('#qClose').addEventListener('click', () => { S.whoosh(false); closeQuestion(false); });
  el.qModal.addEventListener('click', (e) => { if (e.target === el.qModal) { S.whoosh(false); closeQuestion(false); } });

  // =========================================================
  // الفوز بالجولة والمباراة
  // =========================================================
  function roundWon(t, path) {
    G.roundWon = t; G.path = path; G.wins[t]++;
    const g = G, gone = () => G !== g || G.path !== path; // تراجعوا أو طلعوا أثناء الاحتفال
    paintCells();
    syncGameUI();
    saveGame();
    traceBeam(path, t).then(() => {
      if (gone()) return;
      renderScore(true);
      S.gust(); S.chirp(0.25, 3200); S.chirp(0.55, 3600);
      const matchOver = G.wins[t] >= cfg.rounds;
      M.banner(`<span class="mb-k">${matchOver ? 'الجولة الحاسمة' : `الجولة ${ar(G.round)}`}</span><b>${esc(teamName(t))} ربط ضلعيه!</b>`, { color: cfg.teams[t].color, hold: 900 }).then(() => {
        if (gone()) return;
        if (matchOver) victory(t); else showNextRound();
      });
    });
  }
  // ضوء يمشي على المسار الفائز خلية خلية
  function traceBeam(path, t) {
    const beam = $('#beam', el.board);
    const pts = path.map((i) => pos(i));
    beam.setAttribute('d', pts.map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '));
    beam.style.setProperty('--tc', cfg.teams[t].color);
    if (M.reduced()) return Promise.resolve();
    const len = beam.getTotalLength();
    beam.style.strokeDasharray = len;
    const step = Math.min(110, 900 / path.length);
    path.forEach((i, k) => {
      setTimeout(() => { const g = cellEl(i).querySelector('.c-in'); const a = M.anim(g, [{ transform: 'none' }, { transform: 'scale(1.16)', offset: 0.4 }, { transform: 'none' }], { duration: 460, easing: M.E.out, fill: 'none' }); if (a) a.onfinish = () => a.cancel(); S.drop(380 + k * 60, 0, 0.14); }, k * step);
    });
    const total = step * path.length + 200;
    M.anim(beam, [{ strokeDashoffset: len, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.7 }, { strokeDashoffset: 0, opacity: 0 }], { duration: total + 700, easing: M.E.out, fill: 'none' });
    return new Promise((res) => setTimeout(res, total + 120));
  }
  function showNextRound() {
    el.boardHint.innerHTML = `<button class="btn btn-primary next-round" id="nextRound">الجولة ${ar(G.round + 1)} ←</button>`;
    const b = $('#nextRound');
    M.land(b, { y: 30, scale: 0.8 });
    b.addEventListener('click', nextRound);
  }
  function nextRound() {
    if (G.roundWon == null) return; // ضغطتان سريعتان
    const loser = G.roundWon === 0 ? 1 : 0;
    G = Object.assign(newRoundState(G.round + 1, G.wins, cfg.pick === 'winner' ? loser : null), { started: G.started });
    saveGame();
    M.leave(el.board, { dx: -80 }).then(() => {
      el.board.getAnimations().forEach((a) => a.cancel());
      buildBoard(); renderScore(false); syncGameUI(); boardEntrance();
      S.whoosh(true);
      M.banner(`<span class="mb-k">حروف مع ${esc(titleName())}</span><b>الجولة ${ar(G.round)}</b>`, { color: 'var(--gold)', hold: 600 });
    });
  }
  function victory(t) {
    G.over = true; saveGame();
    store.del(GAME_KEY);
    goto('screen-win');
    document.body.classList.remove('in-game');
    $('#winKicker').textContent = `بطل حروف مع ${titleName()}`;
    $('#winName').textContent = teamName(t);
    $('#winName').style.setProperty('--tc', cfg.teams[t].color);
    $('#winScore').innerHTML = `${esc(teamName(0))} <b>${ar(G.wins[0])}</b> <span>—</span> <b>${ar(G.wins[1])}</b> ${esc(teamName(1))}`;
    const L = [...teamName(t).replace(/^ال/, '')][0] || 'ح';
    drawHive($('#winHive'), [L, 'ح', 'ر', 'و', 'ف', '★', '★'], Array(7).fill(cfg.teams[t].color).map((c, k) => (k === 0 ? 'var(--gold)' : c)));
    const enter = (r) => {
    if (!M.reduced()) {
      $$('#winHive .hh-in').forEach((g, k) => M.anim(g, [{ transform: 'scale(0) rotate(60deg)' }, { transform: 'none' }], { duration: 700, delay: k === 0 ? 0 : 140 + M.gap(k), easing: M.E.spring, fill: 'backwards' }));
      M.word($('#winKicker'), 250); M.land($('#winName'), { delay: 380 }); M.word($('#winScore'), 600);
      M.stagger($$('.win-actions .btn'), M.land, { y: 30, scale: 0.85 });
    }
    if (r !== 'done') S.winner();
    setTimeout(() => M.hexConfetti(el.fx, { colors: [cfg.teams[t].color, '#FFD166', '#fff', '#5CC2F5'] }), 200);
    };
    const wins = (n) => (n === 1 ? 'جولة وحدة' : n === 2 ? 'جولتين' : `${ar(n)} جولات`);
    if (window.AtharFinale) AtharFinale.play({ list: [0, 1].map((i) => ({ name: teamName(i), color: cfg.teams[i].color, place: i === t ? 1 : 2, text: G.wins[i] ? wins(G.wins[i]) : '' })), team: true, again: '#againBtn' }).then(enter); else enter();
  }

  // ---------- تراجع، مسح، خلط ----------
  function undo() {
    const h = G.history.pop();
    if (!h) return;
    if (h.won) { G.wins[G.owner[h.i]]--; G.roundWon = null; G.path = null; $('#beam', el.board).setAttribute('d', ''); }
    G.owner[h.i] = h.prev; G.picker = h.picker;
    S.whoosh(false);
    flipCell(h.i, paintCells);
    renderScore(false); syncGameUI(); saveGame();
  }
  function cellMenu(i) {
    const o = G.owner[i];
    $('#cmTitle').textContent = `خلية حرف ${NAMES[G.letters[i]]}`;
    $('#cmText').textContent = `هذي الخلية ${li(teamName(o))}. وش تبي تسوي فيها؟`;
    $('#cmActions').innerHTML = `
      <button class="btn" data-cm="clear">امسح الخلية</button>
      <button class="btn" data-cm="give" style="--tc:${cfg.teams[1 - o].color}">حوّلها ${esc(li(teamName(1 - o)))}</button>
      <button class="btn btn-ghost" data-cm="no">إلغاء</button>`;
    const m = $('#cellMenu');
    m.hidden = false;
    M.land($('.modal-card', m), { y: 40, scale: 0.85 });
    m.onclick = (e) => {
      const b = e.target.closest('[data-cm]');
      if (!b && e.target !== m) return;
      m.hidden = true; m.onclick = null;
      const a = b ? b.dataset.cm : 'no';
      if (a === 'clear') { G.history.push({ i, prev: o, picker: G.picker, won: false }); G.owner[i] = null; S.whoosh(false); flipCell(i, paintCells); renderScore(false); syncGameUI(); saveGame(); }
      else if (a === 'give') takeCell(i, 1 - o, false);
    };
  }
  el.undo.addEventListener('click', undo);
  el.shuffleBtn.addEventListener('click', () => {
    if (G.owner.some((x) => x != null)) return;
    G.letters = shuffle(LETTERS).slice(0, N * N);
    saveGame(); S.gust();
    $$('.cell', el.board).forEach((c, i) => {
      const g = c.querySelector('.c-in');
      const delay = M.gap(i % 10) + Math.floor(i / 10) * 40;
      const a = M.anim(g, [{ transform: 'none' }, { transform: 'scaleX(.04)', offset: 0.45 }, { transform: 'none' }], { duration: 420, delay, easing: M.E.out, fill: 'none' });
      setTimeout(() => { c.querySelector('.c-l').textContent = show(G.letters[i]); c.setAttribute('aria-label', `حرف ${NAMES[G.letters[i]]}`); }, delay + 190);
      if (a) a.onfinish = () => a.cancel();
    });
  });
  el.bellBtn.addEventListener('click', () => {
    const m = $('#bellModal');
    m.hidden = false;
    if (Bell && !Bell.code) Bell.resume();
    M.land($('.modal-card', m), { y: 40, scale: 0.85 });
  });
  $('#bmClose').addEventListener('click', () => { $('#bellModal').hidden = true; });
  $('#bellModal').addEventListener('click', (e) => { if (e.target.id === 'bellModal') e.currentTarget.hidden = true; });
  $('#bellChip').addEventListener('click', () => el.bellBtn.click());
  el.endBtn.addEventListener('click', async () => {
    const ok = await confirmBox({ title: 'تنهي المباراة؟', text: 'النتيجة الحالية بتنمسح وترجعون للإعدادات.', yes: 'أنهِ المباراة', danger: true });
    if (!ok) return;
    store.del(GAME_KEY); G = null;
    if (Q) closeQuestion(false);
    document.body.classList.remove('in-game');
    goto('screen-setup'); heroLife(); checkResume();
  });

  // ---------- البداية ----------
  $('#startBtn').addEventListener('click', () => {
    if (cfg.bell === 'on' && Bell && !Bell.code) { toast('افتح غرفة الجرس أول، أو اختر «بدون جرس»'); M.shake($('#bellBox')); $('#bellBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    S.whoosh(true);
    startMatch();
  });
  $('#againBtn').addEventListener('click', () => { S.whoosh(true); startMatch(); });
  $('#setupBtn').addEventListener('click', () => { goto('screen-setup'); heroLife(); checkResume(); });
  function checkResume() {
    const g = store.get(GAME_KEY, null);
    const card = $('#resumeCard');
    if (g && !g.over && Array.isArray(g.letters) && g.letters.length === N * N) {
      card.hidden = false;
      $('#resumeText').textContent = `الجولة ${ar(g.round)}: ${teamName(0)} ${ar(g.wins[0])} — ${ar(g.wins[1])} ${teamName(1)}`;
    } else card.hidden = true;
  }
  $('#resumeBtn').addEventListener('click', () => { G = store.get(GAME_KEY, null); if (G) { lastWins = G.wins.slice(); enterGame(false); } });
  $('#resumeDrop').addEventListener('click', () => { store.del(GAME_KEY); $('#resumeCard').hidden = true; S.tongue(); });

  // ---------- لوحة المفاتيح ----------
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (!$('#confirm').hidden) return;
    const k = e.key.toLowerCase();
    if (Q) {
      if (k === '1' || k === '١') award(0);
      else if (k === '2' || k === '٢') award(1);
      else if (k === 'x' || k === 'ء') wrong();
      else if (k === 'n' || k === 'ى') swapQ();
      else if (k === 'a' || k === 'ش') qel.reveal.click();
      else if (k === 'escape') { S.whoosh(false); closeQuestion(false); }
    } else if (k === 'escape') { ['#cellMenu', '#bellModal'].forEach((s) => { $(s).hidden = true; }); }
  });

  // ---------- أدوات الواجهة ----------
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.hidden = false;
    M.land(t, { y: -30, scale: 0.9 });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }
  function confirmBox({ title, text, yes, no = 'لا، هوّنت', danger = false }) {
    return new Promise((res) => {
      const m = $('#confirm');
      $('#confirmTitle').textContent = title;
      $('#confirmText').textContent = text || '';
      const y = $('#confirmYes'), n = $('#confirmNo');
      y.textContent = yes; n.textContent = no;
      y.classList.toggle('btn-danger', danger);
      m.hidden = false;
      M.land($('.modal-card', m), { y: 40, scale: 0.85 });
      const done = (v) => { m.hidden = true; y.onclick = n.onclick = m.onclick = null; res(v); };
      y.onclick = () => done(true); n.onclick = () => done(false);
      m.onclick = (e) => { if (e.target === m) done(false); };
      y.focus();
    });
  }
  window.HexApp = { toast, confirm: confirmBox };

  // تموّج عند الضغط على الأزرار
  document.addEventListener('pointerdown', (e) => {
    if (M.reduced()) return;
    const b = e.target.closest('.btn, .chip, .sw');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    const rip = document.createElement('span');
    rip.className = 'mo-rip';
    rip.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${s}px;height:${s}px`;
    b.classList.add('rip-host'); b.appendChild(rip);
    setTimeout(() => rip.remove(), 600);
  }, { passive: true });

  // إبقاء الشاشة شغّالة أثناء اللعب
  let wake = null;
  async function keepAwake() { try { if (navigator.wakeLock && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch { /* تجاهل */ } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && G) keepAwake(); });
  $('#startBtn').addEventListener('click', keepAwake);

  // ---------- التشغيل ----------
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
  setTheme(document.documentElement.dataset.theme);
  const sb = $('#soundBtn');
  sb.setAttribute('aria-pressed', String(S.on));
  sb.addEventListener('click', () => sb.setAttribute('aria-pressed', String(S.toggle())));
  renderTeamsSet();
  applyName(false);
  syncBell();
  heroLife();
  checkResume();
  // دخول لوحات الإعدادات متتابعًا
  if (!M.reduced()) {
    M.word($('#titleBig .t-main'), 120); M.word($('#titleBig .t-with'), 200); M.word($('#titleBig .t-name'), 260);
    M.stagger($$('.setup > .panel, .setup > .go'), (x, o) => M.land(x, Object.assign({ y: 40, scale: 0.94 }, o)));
  }
})();
