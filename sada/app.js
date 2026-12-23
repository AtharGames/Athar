/* =========================================================
   صدى | الوضع البسيط: جهاز واحد بلا غرف
   المقدّم يكتب ما قاله اللاعب، واللعبة تطابقه. الإجابات المخفية لا تُكتب في الصفحة أبدًا قبل كشفها.
   القواعد في core.js، والمطابقة في match.js، والحركة في scene.js. النتيجة تُحفظ قبل بدء الحركة.
   ========================================================= */
(() => {
  'use strict';
  const C = window.SadaCore, M = window.SadaMatch, X = window.SadaScene, Z = window.SadaSound, S = window.AtharSound, BANK = window.SADA_BANK;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } } };
  const K = { cfg: 'athar-sada-cfg', game: 'athar-sada-game', seen: 'athar-sada-seen', theme: 'athar-sada-theme' };
  const COLORS = ['#0FA3B1', '#E59A1C', '#E8554E', '#1FA971', '#8257E5', '#E0559B'];
  const ANSWER = 10, STEAL = 15, MIN = 2, MAX = 6;
  const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة'], KIND = ['عادية', 'عادية', 'مضاعفة', 'ثلاثية'];
  const wide = () => innerWidth >= 900;
  const touch = () => matchMedia('(pointer: coarse)').matches;

  // ---------- عبارات عفوية (مرجع عبارات أثَر، وما ليس فيه بنفس الروح) ----------
  const SAY = {
    ready: ['مستعديين!', 'جاهزين يا إخوان؟', 'ورّونا شطارتكم'],
    face: ['مين الأسرع؟ أول لمسة تُحسب', 'اضغطوا أول ما تعرفون!'],
    faceA: ['{ف} أسرع! وش الجواب؟', 'سبقكم {ف}! عطونا الجواب'],
    faceB: ['فرصتكم يا {ف}… عطونا أعلى منه', '{ف}، الكلمة لكم'],
    choose: ['{ف} خذوا المواجهة! نلعب ولا نمرّر؟', 'كفو يا {ف}! القرار عندكم'],
    play: ['دور {ل}… السؤال عليك، ركّز', '{ل}، نادِ بجوابك', 'يله {ل}!'],
    wait: ['«{ق}»… نسمع الجبل'],
    hit: ['كفو يا {ف}!', 'يا سلام عليكم يا {ف}!', 'ضربة معلّم يا {ف}!', 'ما شاء الله عليكم يا {ف}!', 'عداكم العيب يا {ف}!'],
    top: ['القمة! يا سلام عليكم يا {ف}!', 'أعلى جواب! ضربة معلّم يا {ف}!'],
    miss: ['أفا! ما رد الجبل', 'وييين! ما فيه صدى', 'راح الصوت ولا رجع'],
    dup: ['هذا مكشوف من قبل… عطونا غيره'],
    steal: ['فرصتكم يا {ف}! تشاوروا، وجواب واحد بس', 'يا {ف}، النقاط قدامكم… تشاوروا'],
    stolen: ['سرقة عيني عينك! {ف} خذوا {ن} من {خ}', 'يا ساتر! {ف} شالوا {ن} من {خ}'],
    kept: ['راحت عليكم يا {خ}! النقاط لـ{ف}: {ن}', 'نجت! {ن} نقطة لـ{ف}'],
    clear: ['كشفوا الجبل كله! {ن} نقطة لـ{ف}', 'ما خلّوا لوح! {ن} لـ{ف}'],
    tie: ['{ف} حسموها!'],
    again: ['ولا واحد أصاب… يطلع لاعب ثاني من كل فريق'],
    rare: ['الصوت النادر! راح حجر عن {ف}'],
    undo: ['رجّعنا الحركة… ولا كأن شي صار'],
    late: ['خلص الوقت!'], near: ['«{ق}» قريبة من جواب منقوش… نحسبها؟']
  };
  const say = (k, v = {}) => { $('#speech').textContent = pick(SAY[k]).replace(/لـ\{ف\}/g, () => (/^ال/.test(v.ف) ? 'لل' + v.ف.slice(2) : 'لـ' + v.ف)).replace(/\{(.)\}/g, (_, c) => (v[c] != null ? v[c] : '')); };

  // ---------- الحالة ----------
  let G = null, V = null, TL = null, near = null;
  const Q = (id) => BANK.find((q) => q.id === id), q = () => Q(G.s.qs[G.s.round]), L = () => C.board(q(), G.s.round);
  const tn = (t) => G.s.teams[t].name, tc = (t) => G.s.teams[t].color;
  // ما لُعب من الأسئلة لا يعود قبل غيره، ولو في لعبة أخرى
  const mark = () => { const id = G.s.qs[G.s.round]; store.set(K.seen, (store.get(K.seen) || []).filter((x) => x !== id).concat(id).slice(-Math.max(0, BANK.length - 12))); };
  const save = () => { if (G) store.set(K.game, { s: G.s, h: G.hist.slice(-30) }); };
  const synced = () => ({ s: G.s, open: new Set(['over', 'end'].includes(G.s.phase) ? L().map((_, i) => i) : G.s.open), strikes: G.s.strikes, scores: G.s.scores.slice(), bank: G.s.bank });

  // ---------- الإعداد ----------
  const DEF = () => ({ teams: [{ name: 'النماء', color: 0, n: 3, players: [] }, { name: 'الإخاء', color: 1, n: 3, players: [] }], rare: false });
  let cfg = Object.assign(DEF(), store.get(K.cfg) || {});
  if (!Array.isArray(cfg.teams) || cfg.teams.length !== 2) cfg = DEF();
  const pname = (t, i) => (cfg.teams[t].players[i] || '').trim() || `لاعب ${ar(i + 1)}`;
  function renderSetup() {
    $('#totalP').textContent = `${ar(cfg.teams[0].n + cfg.teams[1].n)} لاعبين، والحد من ٤ إلى ١٢`;
    $('#sides').innerHTML = cfg.teams.map((t, i) => `<div class="side" style="--tc:${COLORS[t.color]}">
      <div class="s-row"><button class="swatch" data-color="${i}" aria-label="لون ${esc(t.name)}">${X.fig(i, 'call')}</button><input class="inp" data-name="${i}" maxlength="16" value="${esc(t.name)}" aria-label="اسم الفريق ${ar(i + 1)}"></div>
      <div class="s-num"><span>عدد اللاعبين</span><span class="stepper"><button data-step="${i},-1" aria-label="أقل" ${t.n <= MIN ? 'disabled' : ''}>−</button><b>${ar(t.n)}</b><button data-step="${i},1" aria-label="أكثر" ${t.n >= MAX ? 'disabled' : ''}>+</button></span></div>
      <details class="names" ${t.open ? 'open' : ''} data-names="${i}"><summary>اكتب أسماءهم (اختياري)<i class="chev" aria-hidden="true"></i></summary><div>${Array.from({ length: t.n }, (_, k) => `<input class="inp sm" data-p="${i},${k}" maxlength="14" placeholder="لاعب ${ar(k + 1)}" value="${esc(t.players[k] || '')}" aria-label="اللاعب ${ar(k + 1)}">`).join('')}</div></details></div>`).join('');
    $('#rareBtn').setAttribute('aria-checked', String(cfg.rare));
    const g = store.get(K.game); $('#resumeBtn').hidden = !(g && g.s && g.s.v === 1 && g.s.qs.every(Q));
  }
  const keep = () => store.set(K.cfg, { teams: cfg.teams.map(({ name, color, n, players }) => ({ name, color, n, players })), rare: cfg.rare });
  $('#sides').addEventListener('click', (e) => {
    const c = e.target.closest('[data-color]'), s = e.target.closest('[data-step]');
    if (c) { const i = +c.dataset.color, o = cfg.teams[1 - i].color; do { cfg.teams[i].color = (cfg.teams[i].color + 1) % COLORS.length; } while (cfg.teams[i].color === o); keep(); renderSetup(); }
    if (s) { const [i, d] = s.dataset.step.split(',').map(Number); cfg.teams[i].n = Math.max(MIN, Math.min(MAX, cfg.teams[i].n + d)); keep(); renderSetup(); }
  });
  $('#sides').addEventListener('toggle', (e) => { if (e.target.dataset.names) cfg.teams[+e.target.dataset.names].open = e.target.open; }, true);
  $('#sides').addEventListener('input', (e) => {
    const d = e.target.dataset; if (d.name) cfg.teams[+d.name].name = e.target.value; if (d.p) { const [i, k] = d.p.split(',').map(Number); cfg.teams[i].players[k] = e.target.value; } keep();
  });
  $('#rareBtn').addEventListener('click', () => { cfg.rare = !cfg.rare; keep(); $('#rareBtn').setAttribute('aria-checked', String(cfg.rare)); });

  async function start() {
    const g = store.get(K.game);
    if (g && g.s && g.s.phase !== 'end' && !(await ask('تبي تهدم كل شي وتبدأ من جديد؟', 'اللعبة المحفوظة بتروح عليكم', 'إيه، من جديد', 'لا، هوّنت'))) return;
    begin();
  }
  function begin() {
    const teams = cfg.teams.map((t, i) => ({ name: t.name.trim() || ['النماء', 'الإخاء'][i], color: COLORS[t.color], players: Array.from({ length: t.n }, (_, k) => pname(i, k)) }));
    if (teams[0].name === teams[1].name) teams[1].name += ' ٢';
    G = C.game(C.create({ teams, rare: cfg.rare, deal: C.deal(BANK, Math.random, store.get(K.seen) || []) })); save(); enter();
  }
  function resume() {
    const g = store.get(K.game); if (!g || !g.s) return; G = C.game(g.s, g.h || []); enter();
  }
  function enter() { V = synced(); near = null; layoutKey = ''; if (G.s.phase === 'end') { victory(false); return; } show('game'); paint(true); }

  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + id)); document.body.dataset.view = id; scrollTo(0, 0);
    Z.breeze(id === 'game'); if (id !== 'game') stopTimer();
  }

  // ---------- الرسم ----------
  const ROWS = { 7: [1, 3, 3], 6: [1, 2, 3], 5: [1, 2, 2], 4: [1, 3] };
  let layoutKey = '';
  const rnd = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return x - Math.floor(x); };
  // حواف مكسّرة ثابتة لكل لوح
  function chip(i) {
    const e = (a, b) => (rnd(i, a) * b).toFixed(1), P = [[0, 9, 2.5], [22, 0, 5], [51, 0, 4], [79, 0, 5], [100, 8, 2.5], [100, 52, 1.8], [100, 92, 2.5], [76, 100, 5], [47, 100, 4], [20, 100, 5], [0, 90, 2.500], [0, 47, 1.8]];
    return `polygon(${P.map(([x, y, j], k) => `${x === 0 ? e(k, j) : x === 100 ? (100 - e(k, j)).toFixed(1) : (x + (rnd(i, k + 20) - .5) * 9).toFixed(1)}% ${y === 0 ? e(k + 40, j * 1.7) : y === 100 ? (100 - e(k + 40, j * 1.7)).toFixed(1) : (y + (rnd(i, k + 60) - .5) * 12).toFixed(1)}%`).join(',')})`;
  }
  function layBoard() {
    const n = L().length, key = [G.s.round, G.s.qs[G.s.round], n, wide()].join('|'); if (key === layoutKey) return; layoutKey = key;
    const rows = wide() ? ROWS[n] || [n] : Array(n).fill(1); let i = 0;
    $('#board').className = 'rows ' + (wide() ? 'w' : 'm') + ' n' + n;
    $('#board').innerHTML = rows.map((c, r) => `<div class="row" style="--w:${wide() ? [46, 84, 100][rows.length === 2 ? r * 2 : r] : 66 + (34 * r) / Math.max(1, rows.length - 1)}%">${Array.from({ length: c }, () => { const k = i++; return `<div class="slab" role="listitem" data-i="${k}" style="--c:${chip(k + G.s.round * 7)};--tl:${((rnd(k, 5) - .5) * 1.6).toFixed(2)}deg;--tx:${Math.round(rnd(k, 3) * 400)}px ${Math.round(rnd(k, 4) * 400)}px"><div class="in"><div class="f hid"><b>${ar(k + 1)}</b></div><div class="f txt"></div></div></div>`; }).join('')}</div>`).join('');
  }
  // الكلمة لا تنكسر: يصغر الخط حتى يدخل الجواب في لوحه
  function fitText(e) { const box = e.parentElement; let z = parseFloat(getComputedStyle(e).fontSize); while (z > 11 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > box.clientHeight * .84)) { z *= .94; e.style.fontSize = z + 'px'; } }
  function drawBoard(still) {
    layBoard(); const l = L(), hidden = ['ready'].includes(V.s.phase);
    $('#board').classList.toggle('still', !!still); $('#peak').classList.toggle('dim', hidden);
    $$('.slab').forEach((e) => {
      const i = +e.dataset.i, up = V.open.has(i), by = G.s.by[i], t = $('.txt', e);
      if (up && !t.firstChild) t.innerHTML = `<span>${esc(l[i].t)}</span><b>${ar(l[i].p)}</b>`, fitText(t.firstChild);
      if (!up && t.firstChild) t.innerHTML = '';
      e.classList.toggle('up', up); e.classList.toggle('left', up && by == null); e.style.setProperty('--by', by != null ? tc(by) : 'transparent');
      e.setAttribute('aria-label', up ? `${ar(i + 1)}: ${l[i].t}، ${ar(l[i].p)}` : `لوح ${ar(i + 1)}، مخفي`);
    });
  }
  function drawLintel() {
    const s = V.s, k = q(), hid = s.phase === 'ready';
    $('#rnd').textContent = C.isTie(s) ? 'سؤال الحسم' : `الجولة ${ORD[s.round]} · ${KIND[s.round]}`;
    $('#asked').textContent = k.n ? `سألنا ${ar(k.n)} شخصًا` : '';
    const m = C.mult(s); $('#bank').hidden = C.isTie(s) || hid; $('#bank').innerHTML = `<small>الرصيد</small> <b id="bankN">${ar(V.bank)}</b>${m > 1 ? `<i>×${ar(m)}</i>` : ''}`;
    $('#q').textContent = hid ? (C.isTie(s) ? 'تعادل! راس براس… سؤال واحد يحسمها' : `${ar(L().length)} إجابات منقوشة على الجبل`) : k.q; $('#lintel').classList.toggle('veil', hid);
  }
  let drawn = ['', ''];
  function drawTeams(still) {
    const s = V.s, on = C.active(s), pair = s.phase === 'ready' || s.phase === 'face';
    [0, 1].forEach((t) => {
      const T = s.teams[t], el = $('#team' + t), cur = on === t && s.phase !== 'choose' && s.phase !== 'steal', idx = s.turn[t] % T.players.length;
      const isOn = on === t || (pair) || (s.phase === 'over' && s.won && s.won.team === t);
      const mode = s.phase === 'over' && s.won && s.won.team === t ? 'up' : cur || pair ? 'call' : 'idle';
      const key = [T.players.length, idx, mode, isOn, T.color].join('|');
      el.style.setProperty('--tc', T.color); el.classList.toggle('on', isOn && !pair); el.classList.toggle('off', !isOn);
      if (!el.firstChild) el.innerHTML = `<div class="crew"></div><div class="ledge">${X.ledge()}<div class="t-in"><b class="t-name"></b><span class="t-score"></span><span class="stones" aria-label="الأخطاء"><i></i><i></i><i></i></span><span class="t-now"></span></div></div>`;
      if (drawn[t] !== key || still) { drawn[t] = key; $('.crew', el).innerHTML = T.players.map((_, i) => X.fig(i + t, mode === 'up' ? 'up' : mode === 'call' && i === idx ? 'call' : 'idle', (mode === 'call' && i === idx) || mode === 'up' ? 'now' : '')).join(''); }
      $('.t-name', el).textContent = T.name; $('.t-score', el).textContent = ar(V.scores[t]);
      const st = s.control === t && ['play', 'steal', 'over'].includes(s.phase) && !C.isTie(s); $('.stones', el).classList.toggle('show', st);
      $$('.stones i', el).forEach((e, i) => e.classList.toggle('x', st && i < V.strikes));
      const p = C.player(s, t), nw = $('.t-now', el);
      nw.textContent = s.phase === 'steal' && on === t ? 'تشاوروا' : cur ? p : pair ? p : s.phase === 'over' && s.won && s.won.team === t && !C.isTie(s) ? `+${ar(s.won.pts)}` : '';
      nw.classList.toggle('ltr', /^\+/.test(nw.textContent));
    });
  }

  // ---------- التحكم ----------
  let ctlKey = '';
  function drawDock(mute) {
    const s = V.s, t = C.active(s), ph = s.phase, box = $('#ctl'), ans = ['faceA', 'faceB', 'play', 'steal'].includes(ph), key = near ? 'near' : ans ? 'ans' : ph;
    box.style.setProperty('--tc', t != null ? tc(t) : 'var(--gold)');
    if (key !== ctlKey || key === 'over' || key === 'face' || key === 'choose' || key === 'ready') {
      ctlKey = key;
      const p = (k) => esc(C.player(s, k));
      box.className = 'ctl k-' + key;
      box.innerHTML = near ? '<button class="btn btn-gold" data-a="nearYes">إيه، نحسبها</button><button class="btn" data-a="nearNo">لا، غلط</button>'
        : ans ? `<form class="ans" id="ansForm" autocomplete="off"><button type="button" class="tmr" id="tmr" aria-label="أوقف الوقت أو كمّله"><i class="t-sun"></i><i class="t-hill"></i><b id="tmrN"></b></button><input class="inp" id="said" maxlength="40" enterkeyhint="send" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="جواب اللاعب"><button class="btn btn-team" id="sendBtn">نادِ</button></form><button class="btn btn-miss" data-a="miss"></button>`
        : ph === 'ready' ? `<button class="btn btn-gold btn-big" data-a="show">اعرض السؤال</button>`
        : ph === 'face' ? [0, 1].map((k) => `<button class="pad" data-buzz="${k}" style="--tc:${tc(k)}"><b>${p(k)}</b><small>${esc(tn(k))}</small></button>`).join('')
        : ph === 'choose' ? '<button class="btn btn-team btn-big" data-a="play">نلعب</button><button class="btn btn-big" data-a="pass">نمرّر</button>'
        : ph === 'over' ? `<button class="btn btn-gold btn-big" data-a="next">${nextLabel()}</button>` : '';
    }
    if (ans && !near) {
      const who = ph === 'steal' ? tn(t) : C.player(s, t);
      $('#said').placeholder = ph === 'steal' ? `جواب ${who} الواحد` : `وش قال ${who}؟`; $('[data-a="miss"]').textContent = ph === 'steal' ? 'ما عرفوا' : 'ما جاوب';
      if (!mute) startTimer(ph === 'steal' ? STEAL : ANSWER);
    } else stopTimer();
    $('#undoBtn').disabled = !G.canUndo; $('#swapBtn').hidden = !(['ready', 'face', 'faceA'].includes(G.s.phase) && !G.s.open.length && G.s.spare.some((id) => Q(id).answers.length >= C.COUNTS[Math.min(3, G.s.round)]));
  }
  const nextLabel = () => { const s = G.s; if (V.open.size < L().length) return 'اكشف الباقي كله'; if (C.isTie(s)) return 'ورّني النتيجة'; if (s.round < 3) return 'الجولة الجاية'; return s.scores[0] === s.scores[1] ? 'تعادل! سؤال الحسم' : 'ورّني النتيجة'; };
  function paint(still) { drawBoard(still); drawLintel(); drawTeams(still); ctlKey = ''; drawDock(); if (still) speak(); }
  function speak() {
    const s = V.s, t = C.active(s), v = { ف: t != null ? tn(t) : '', ل: t != null ? C.player(s, t) : '' };
    if (s.phase === 'over') { const w = s.won; say(C.isTie(s) ? 'tie' : { steal: 'stolen', kept: 'kept', clear: 'clear' }[w.how], { ف: tn(w.team), خ: tn(1 - w.team), ن: ar(w.pts) }); } else if (SAY[s.phase]) say(s.phase, v);
  }

  // ---------- المؤقت: شمس تغرب ----------
  let tm = { id: 0, end: 0, left: 0, total: 0, run: false, beep: 9 };
  function startTimer(sec) { stopTimer(); tm = { id: 0, total: sec * 1000, left: sec * 1000, end: performance.now() + sec * 1000, run: true, beep: 9 }; loop(); if ($('#said') && $('#said').value) pauseTimer(true); }
  function stopTimer() { cancelAnimationFrame(tm.id); clearTimeout(tm.id2); tm.run = false; }
  function pauseTimer(p) {
    const e = $('#tmr'); if (!e || tm.left <= 0) return; if (p && tm.run) { tm.left = Math.max(0, tm.end - performance.now()); stopTimer(); } else if (!p && !tm.run) { tm.end = performance.now() + tm.left; tm.run = true; loop(); } e.classList.toggle('paused', !tm.run);
  }
  function loop() {
    const e = $('#tmr'); if (!e || !tm.run) return; const left = Math.max(0, tm.end - performance.now()), n = Math.ceil(left / 1000); tm.left = left;
    $('#tmrN').textContent = ar(n); e.style.setProperty('--p', (1 - left / tm.total).toFixed(3)); e.classList.toggle('hot', n <= 3); e.classList.remove('paused');
    if (n <= 3 && n > 0 && n < tm.beep) { tm.beep = n; Z.play('pebble'); }
    if (left <= 0) { tm.run = false; e.classList.add('zero'); Z.play('knock'); if (V.s.phase === 'steal') $('#speech').textContent = 'خلص التشاور… جواب واحد بس!'; else say('late'); const b = $('[data-a="miss"]'); if (b) b.classList.add('pulse'); return; }
    tm.id = requestAnimationFrame(loop);
  }

  // ---------- الحركة ----------
  const mid = (e, fx = .5, fy = .5) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width * fx, y: r.top + r.height * fy, w: r.width, h: r.height }; };
  const mouth = (t) => { const f = $(`#team${t} .fig.now`) || $(`#team${t} .fig`); return mid(f, .5, .2); };
  const summit = () => mid($('#rock'), .5, .1);
  const slabEl = (i) => $(`.slab[data-i="${i}"]`);
  const nudge = (e, d) => { if (e && e.animate && !X.reduced()) e.animate([{ translate: '0 0' }, { translate: `0 ${d}px` }, { translate: `0 ${-d * .5}px` }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' }); };
  let cnt = 0, shown = true; // shown: لوحة التحكم تعرض الحالة الجديدة
  function count(el, a, b) { const id = ++cnt; if (!el) return; if (X.reduced() || a === b) { el.textContent = ar(b); return; } const t0 = performance.now(); const f = (n) => { if (!el.isConnected) return; const p = Math.min(1, (n - t0) / 600); el.textContent = ar(Math.round(a + (b - a) * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); return id; }

  function stage(ev, said) {
    const has = (t) => ev.find((e) => e.type === t), hit = has('hit'), miss = has('miss'), aw = has('award'), rest = has('rest'), rare = has('rare'), again = has('faceAgain');
    const tl = X.timeline(); TL = tl; let at = 0;
    shown = false; const flipDock = (ms) => tl.at(ms, () => { shown = true; V.s = G.s; drawTeams(); drawDock(); const b = $('#bankN'); if (!b) drawLintel(); });
    if (hit || miss) {
      const e = hit || miss, t = e.team, A = mouth(t), B = summit(), col = tc(t); stopTimer();
      if (said) say('wait', { ق: said }); $('#ctl').classList.add('hush');
      tl.at(0, () => Z.play('call')); X.wave(tl, 0, 520, A, B, col, { die: !hit }); X.dust(tl, 510, B, { n: 10, w: 90, up: .5 }); tl.at(510, () => nudge($('#rock'), 3));
      if (hit) {
        const T = mid(slabEl(hit.rank)); tl.at(790, () => Z.play('echo')); X.echo(tl, 800, 300, B, T, X.css('--gold'));
        at = 1080; tl.at(at, () => { V.open.add(hit.rank); drawBoard(); Z.play('slab', { rate: .95 + Math.random() * .1 }); nudge(slabEl(hit.rank), 4); say(hit.rank === 0 ? 'top' : 'hit', { ف: tn(t) }); const a = V.bank; V.bank += L()[hit.rank].p; count($('#bankN'), a, V.bank); });
        X.dust(tl, at + 90, { x: T.x, y: T.y + T.h * .3 }, { n: 18, w: T.w * .8 });
        if (rare) { at += 520; const st = $$(`#team${t} .stones i.x`).pop(), R = st ? mid(st) : null; if (R) X.dust(tl, at, R, { n: 22, w: 14, col: X.css('--st2'), up: 1.4 }); tl.at(at, () => { V.strikes = G.s.strikes; V.s = { ...V.s, strikes: G.s.strikes }; drawTeams(); say('rare', { ف: tn(t) }); Z.play('stone', { vol: .5, rate: 1.4 }); }); at += 200; }
      } else {
        X.vanish(tl, 560, B, Math.atan2(B.y - A.y, B.x - A.x), col); tl.at(760, () => Z.play('fade'));
        const slot = miss.strike ? $$(`#team${t} .stones i`)[miss.strike - 1] : null, F = slot && slot.offsetParent ? mid(slot) : { x: A.x + (A.x < innerWidth / 2 ? 40 : -40), y: innerHeight + 40 }, r = slot && slot.offsetParent ? Math.max(9, mid(slot).w * .5) : 15;
        at = 900; tl.at(at, () => { Z.play('stone'); say('miss'); }); X.dust(tl, at, B, { n: 12, w: 60, col: X.css('--st2') }); X.fall(tl, at, 760, B, F, r);
        if (miss.strike) tl.at(at + 740, () => { V.strikes = miss.strike; const k = V.s; V.s = { ...k, control: G.s.control, phase: k.phase === 'play' ? 'play' : k.phase }; $$(`#team${t} .stones i`).forEach((x, i) => x.classList.toggle('x', i < miss.strike)); if (slot) nudge(slot, 3); }).draw(0, at + 760, () => {});
        if (again) tl.at(at + 420, () => say('again'));
      }
      at += hit ? 260 : 150;
      if (miss && miss.strike === 3) at = 1660; // الحجر الثالث يصل قبل انتقال الفرصة
    }
    flipDock(at); if (!again) tl.at(at + (hit || miss ? 420 : 0), () => { if (!near) speak(); });
    if (aw) {
      const a = V.scores.slice(), b = G.s.scores.slice(); at += 60;
      tl.at(at, () => { V.scores = b; [0, 1].forEach((t) => count($(`#team${t} .t-score`), a[t], b[t])); Z.play('claps', { vol: aw.how === 'steal' ? 1 : .7 }); });
      // الباقي من الأقل إلى الأعلى
      const gap = rest && rest.order.length > 4 ? 420 : 520;
      (rest ? rest.order : []).forEach((i, k) => tl.at(at + 520 + k * gap, () => { V.open.add(i); drawBoard(); Z.play('slab', { vol: .8, rate: .85 + k * .06 }); drawDock(); }));
    }
    tl.at(at + 1, () => {}); tl.play(); if (tl.live) watch(tl); else settle();
  }
  // عند انتهاء الحركة أو تخطيها تطابق الشاشة الحالة المحفوظة
  function settle() { V = synced(); drawBoard(); drawLintel(); drawTeams(); $('#ctl').classList.remove('hush'); if (!$('#ansForm')) { ctlKey = ''; drawDock(true); } }
  function watch(tl) { const f = () => { if (TL !== tl) return; if (tl.live) requestAnimationFrame(f); else settle(); }; requestAnimationFrame(f); }
  const flush = () => { if (TL && TL.live) { TL.finish(); settle(); return true; } return false; };

  function act(a, said) {
    flush(); const ev = G.do(a, q());
    if (ev[0] && ev[0].type === 'dup') { say('dup'); nudge(slabEl(ev[0].rank), 6); Z.play('pebble'); if ($('#said')) { $('#said').value = ''; focusSaid(); pauseTimer(false); } return; }
    if (!ev.length) return; save(); if (a.type === 'show') mark(); near = null;
    if (ev[0].type === 'end') { victory(true); return; }
    if (ev[0].type === 'round' || ev[0].type === 'swap') { V = synced(); layoutKey = ''; Z.play('chisel'); paint(true); rise(); return; }
    if (ev[0].type === 'question') { V = synced(); Z.play('chisel'); paint(true); return; }
    if (ev[0].type === 'buzz') { Z.play('knock'); V = synced(); paint(true); focusSaid(); return; }
    if (ev[0].type === 'choose') { V = synced(); paint(true); focusSaid(); return; }
    stage(ev, said);
  }
  const rise = () => { if (X.reduced()) return; $$('.slab').forEach((e, i) => e.animate([{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); };
  const focusSaid = () => { const e = $('#said'); if (e && !touch()) e.focus({ preventScroll: true }); };

  // تُقارن بكل أجوبة السؤال لا باللوحة وحدها: جواب خارجها لا يفتح لوحًا يشبهه
  // ما قاله اللاعب: مطابق، أو قريب (الحكم للمقدّم بلا كشف الجواب)، أو ليس على الجبل
  function submit() {
    const e = $('#said'), said = e.value.trim(); if (!said) { e.focus(); return; }
    flush(); const r = M.match(said, C.ranked(q())), off = r.rank >= L().length; e.value = ''; if (touch()) e.blur();
    if (r.kind === 'near' && !off && !G.s.open.includes(r.rank)) { near = { rank: r.rank, said }; stopTimer(); ctlKey = ''; drawDock(true); say('near', { ق: said }); return; }
    act({ type: 'answer', rank: r.kind === 'none' || off ? -1 : r.rank }, said); focusSaid();
  }

  $('#ctl').addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-buzz]'); if (b && G.s.phase === 'face') { e.preventDefault(); act({ type: 'buzz', team: +b.dataset.buzz }); } });
  $('#ctl').addEventListener('click', (e) => {
    const b = e.target.closest('[data-buzz]'); if (b && G.s.phase === 'face') { act({ type: 'buzz', team: +b.dataset.buzz }); return; }
    if (e.target.closest('#tmr')) { pauseTimer(tm.run); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    const k = a.dataset.a;
    // لمسة أثناء الحركة تُكملها فقط، إن كان الزر لحالة لم تُعرض بعد أو لزر الجولة التالية
    if (TL && TL.live && (k === 'next' || !shown)) { flush(); return; }
    if (k === 'show') act({ type: 'show' }); if (k === 'next') act({ type: 'next' }); if (k === 'play' || k === 'pass') act({ type: 'choose', play: k === 'play' });
    if (k === 'miss') act({ type: 'answer', rank: -1 }, ''); if (k === 'nearYes') { const n = near; near = null; ctlKey = ''; drawDock(true); act({ type: 'answer', rank: n.rank }, n.said); } if (k === 'nearNo') { const n = near; near = null; ctlKey = ''; drawDock(true); act({ type: 'answer', rank: -1 }, n.said); }
  });
  $('#ctl').addEventListener('submit', (e) => { e.preventDefault(); submit(); });
  $('#ctl').addEventListener('input', (e) => { if (e.target.id === 'said' && e.target.value) pauseTimer(true); });
  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.view !== 'game' || !$('#modal').hidden || document.documentElement.classList.contains('xp-open')) return; const typing = /INPUT|TEXTAREA/.test(e.target.tagName);
    if (!typing && G.s.phase === 'face' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); act({ type: 'buzz', team: e.key === 'ArrowRight' ? 0 : 1 }); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !typing) { e.preventDefault(); undo(); }
  });

  function undo() {
    if (TL && TL.live) TL.finish(); near = null; if (!G.undo()) return; save();
    if (document.body.dataset.view === 'victory') show('game'); V = synced(); layoutKey = ''; paint(true); say('undo'); setTimeout(() => { if ($('#speech').textContent === SAY.undo[0]) speak(); }, 1800);
  }
  $('#undoBtn').addEventListener('click', undo); $('#vUndo').addEventListener('click', undo);
  $('#swapBtn').addEventListener('click', () => { const ok = G.s.spare.filter((id) => Q(id).answers.length >= C.COUNTS[Math.min(3, G.s.round)]); if (ok.length) { near = null; act({ type: 'swap', id: ok[0] }); } });
  $('#homeBtn').addEventListener('click', async () => { if (TL && TL.live) { TL.finish(); settle(); } if (await ask('تبي تطلع من اللعبة يا معلم؟', 'اللعبة محفوظة، وترجع لها بزر «كمّل»', 'إيه، طلّعني', 'لا، هوّنت')) { renderSetup(); show('setup'); } });

  // ---------- النوافذ ----------
  function modal({ title, body, acts }) {
    return new Promise((res) => {
      const m = $('#modal'), back = document.activeElement; $('#mTitle').textContent = title; $('#mBody').innerHTML = body; $('#mActs').innerHTML = acts.map(([t, c], i) => `<button class="btn ${c || ''}" data-m="${i}">${t}</button>`).join(''); m.hidden = false; $('[data-m="0"]').focus();
      const done = (v) => { m.hidden = true; m.onclick = m.onkeydown = null; if (back && back.isConnected) back.focus({ preventScroll: true }); res(v); };
      m.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) done(+b.dataset.m); else if (e.target === m) done(-1); }; m.onkeydown = (e) => { if (e.key === 'Escape') done(-1); };
    });
  }
  const ask = async (title, text, yes, no) => (await modal({ title, body: `<p>${text}</p>`, acts: [[yes, 'btn-gold'], [no]] })) === 0;
  $('#adjBtn').addEventListener('click', async () => {
    if (TL && TL.live) { TL.finish(); settle(); } const d = [0, 0], s0 = G.s.scores.slice(); pauseTimer(true);
    const row = (t) => `<div class="adj" style="--tc:${tc(t)}"><b>${esc(tn(t))}</b><span class="stepper"><button data-d="${t},-10">−١٠</button><button data-d="${t},-1">−١</button><output id="adj${t}">${ar(s0[t])}</output><button data-d="${t},1">+١</button><button data-d="${t},10">+١٠</button></span></div>`;
    const p = modal({ title: 'عدّل النقاط', body: row(0) + row(1), acts: [['تمام، نكمّل', 'btn-gold'], ['لا، هوّنت']] });
    $('#mBody').onclick = (e) => { const b = e.target.closest('[data-d]'); if (!b) return; const [t, x] = b.dataset.d.split(',').map(Number); d[t] = Math.max(-s0[t], d[t] + x); $('#adj' + t).textContent = ar(s0[t] + d[t]); };
    if ((await p) === 0 && (d[0] || d[1])) { G.do({ type: 'adjust', d }, q()); save(); V.scores = G.s.scores.slice(); V.s = G.s; drawTeams(); if (G.s.phase === 'over') { ctlKey = ''; drawDock(true); } $('#undoBtn').disabled = false; }
    pauseTimer(false);
  });

  // ---------- الفائز ----------
  function victory(live) {
    const s = G.s, w = s.winner, a = s.scores; V = synced(); show('victory'); document.documentElement.style.setProperty('--win', tc(w));
    $('#vKick').textContent = pick(['الفااائز ويستاهل', 'الفائز بلا منازع', 'هذي الهيبة!']); $('#vName').textContent = tn(w);
    $('#vCrew').style.setProperty('--tc', tc(w)); $('#vCrew').innerHTML = s.teams[w].players.map((_, i) => X.fig(i + w, 'up', 'now')).join('');
    $('#vText').textContent = C.isTie(s) ? `راس براس… وحسموها بسؤال واحد! كفو والله يا ${tn(w)}` : `كفو والله يا ${tn(w)}! ${ar(a[w])} نقطة وتستاهلون`;
    $('#vScores').innerHTML = [0, 1].map((t) => `<div class="vs ${t === w ? 'w' : ''}" style="--tc:${tc(t)}"><small>${esc(tn(t))}</small><b>${ar(a[t])}</b></div>`).join('');
    if (live) { S.winner(); requestAnimationFrame(() => X.party(mid($('#vCrew')), tc(w))); }
  }
  $('#againBtn').addEventListener('click', begin); $('#teamsBtn').addEventListener('click', () => { store.del(K.game); G = null; renderSetup(); show('setup'); });

  // ---------- الثيم والصوت والتشغيل ----------
  function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem(K.theme, t); if (t !== 'ghorub') localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ } $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t))); }
  $$('.theme-dot').forEach((b) => { b.addEventListener('click', () => setTheme(b.dataset.setTheme)); b.setAttribute('aria-pressed', String(b.dataset.setTheme === document.documentElement.dataset.theme)); });
  const sb = $('#soundBtn'); sb.setAttribute('aria-pressed', String(S.on)); sb.addEventListener('click', () => { sb.setAttribute('aria-pressed', String(S.toggle())); Z.sync(); });
  $('#startBtn').addEventListener('click', start); $('#resumeBtn').addEventListener('click', resume);
  let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (G && document.body.dataset.view === 'game') { drawBoard(true); } }, 120); });

  X.backdrop($('#scene')); X.layer($('#fx')); $('#rock').innerHTML = X.massif();
  $('#hero').innerHTML = heroArt(); renderSetup();
  // صورة البطل: نداء من حافة الوادي يرجع صداه ويقلب اللوح
  function heroArt() {
    const slab = (x, y, w, h, c, n) => `<g class="hs ${c}" style="transform-origin:${x + w / 2}px ${y + h / 2}px"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path d="M${x + 6} ${y + h - 3}H${x + w - 8}"/><text x="${x + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle">${n}</text></g>`;
    return `<svg viewBox="0 0 420 230" aria-hidden="true"><g transform="translate(4 26) scale(.25 .292)">${X.mount('echo', 'echo')}</g>
      ${slab(98, 64, 62, 30, 'a', '١')}${slab(60, 112, 62, 30, '', '٢')}${slab(134, 112, 62, 30, '', '٣')}${slab(34, 160, 64, 30, '', '٤')}${slab(106, 160, 58, 30, '', '٥')}${slab(172, 160, 56, 30, '', '٦')}
      <g class="out">${[0, 1, 2, 3].map((i) => `<path style="--i:${i}" d="M${322 - i * 32} ${88 - i * 9}q${-15 - i * 3} ${30 + i * 7} 0 ${60 + i * 16}"/>`).join('')}</g>
      <g class="back">${[0, 1, 2].map((i) => `<path style="--i:${i}" d="M${186 + i * 32} ${66 - i * 7}q${14 + i * 3} ${26 + i * 7} 0 ${52 + i * 15}"/>`).join('')}</g>
      <g transform="translate(300 176) scale(.32 .5)">${X.mount('ledge', 'ledge')}</g>
      <g transform="translate(330 68)" style="--tc:#0FA3B1">${X.fig(0, 'call').replace('<svg class="fig "', '<svg class="fig now" width="58" height="114"')}</g></svg>`;
  }
  window.__sada = { get s() { return G && G.s; }, get live() { return !!(TL && TL.live); }, setQ(ids) { G.s.qs.splice(0, 5, ...ids); layoutKey = ''; V = synced(); paint(true); } }; // للاختبار الآلي
})();
