/* =========================================================
   الأخوان بربروسا | أثَر للألعاب
   مسابقة أساطيل: ٥٠ جنديًا وخزينة لكل فريق، أسئلة تزيد الخزينة،
   وكروت سلاح تُشترى وتُستخدم على أساطيل الباقين. الأكثر جنودًا يفوز.
   الحركة في motion.js، والنصوص العفوية كلها في T أدناه لتعديلها بسهولة.
   ========================================================= */
(() => {
  'use strict';
  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, drop() {}, chirp() {}, sigh() {}, whoosh() {}, gust() {}, winner() {} };
  const Q = window.AtharQuiz || null;
  const M = window.BRM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------- ثوابت اللعبة (من ملف المسابقة الأصلي) ----------
  const MEN = 50, GOLD = 20000, REWARD = 10000;
  const COLORS = ['#E8554E', '#E59A1C', '#1FA971', '#8257E5', '#E0559B', '#0FA3B1'];
  const NAMES = ['عروج', 'خير الدين', 'إسحاق', 'إلياس', 'درغوث', 'صالح ريّس'];
  const THEMES = ['storm', 'light', 'navy', 'blue'], ATHAR_THEMES = ['light', 'navy', 'blue'];
  const THEME_KEY = 'athar-barbarossa-theme', SAVE_KEY = 'athar-barbarossa-save', CFG_KEY = 'athar-barbarossa-cfg';

  // الكروت السبعة كما في ملف الهوية: الاسم والتكلفة والأثر
  const CARDS = [
    { id: 'cannon', name: 'مدفع', cost: 15000, fx: 'يقتل ٨ جنود، ويُستعمل مرة كل جولة', use: 'أطلق!', max: 1, weapon: true },
    { id: 'grenade', name: 'قنبلة يدوية', cost: 5000, fx: 'تقتل ٤ جنود، وتُستعمل مرة واحدة فقط', use: 'ارمِها!', weapon: true },
    { id: 'jam', name: 'تعطيل أسطول', cost: 12000, fx: 'يمنع فريقًا من استخدام أسلحته جولة كاملة', use: 'عطّلهم', weapon: true },
    { id: 'shield', name: 'مضاد قذائف', cost: 7000, fx: 'يصد قذيفة مدفع واحدة فقط' },
    { id: 'armor', name: 'تدريع الجنود', cost: 20000, fx: 'يصد كل القنابل اليدوية طوال المسابقة', max: 1 },
    { id: 'spy', name: 'إرسال جاسوس', cost: 18000, fx: 'يقنع ١٠ من جنود فريق بالانسحاب والانضمام لجيشكم', use: 'أرسله', weapon: true },
    { id: 'double', name: 'كرت مضاعفة', cost: 0, fx: 'قذيفة المدفع ما تنصد وتقتل ١٦، بشرط الفوز في سؤال أسرع جواب', use: 'ضاعف!', weapon: true, needs: 'cannon' }
  ];
  const CARD = Object.fromEntries(CARDS.map((c) => [c.id, c]));
  const DMG = { cannon: 8, grenade: 4, double: 16, spy: 10 };

  // ---------- النصوص العفوية (مرجع عبارات أثَر + عبارات جديدة بنفس الروح) ----------
  const T = {
    turn: ['دور فريق الطحاطيح {t}', 'دور الأساطير {t}', 'يله دوركم {t}', '{t}… السؤال عليكم، ركّزوا', '{t}… فرصتكم، لا تضيّعونها'],
    act: ['السوق مفتوح… اشتروا واقصفوا', 'ورّونا شطارتكم', 'الخزينة بيدكم… وش تبون؟'],
    gain: ['كفو يا {t}! الخزينة زادت', 'يا سلام عليكم يا {t}!', 'هذا الشغل يا {t}!', 'عداكم العيب يا {t}!'],
    hit: ['يا ساتر! {a} شالوا {n} من جنود {d}', '{d}، ودّعوا {n} من جنودكم', 'ضربة معلّم يا {a}! راح {n} من {d}', 'في الصميم! {d} خسروا {n}'],
    blocked: ['انصدّت! {d} مجهّزين مضاد', 'على هونكم! {d} صدّوها', '{d} صاحين… القذيفة رجعت للبحر'],
    armored: ['الدرع صدّها! قنبلتكم راحت على الفاضي', '{d} مدرّعين… ولا خدش'],
    jam: ['{d} معطّلين جولة كاملة… لا سلاح ولا شي', 'اربطوا سلاحكم يا {d}!'],
    spy: ['سرقة عيني عينك! {n} من جنود {d} صاروا مع {a}', 'يا ساتر! الجاسوس رجع ومعه {n} من {d}'],
    buy: ['صفقة! {c} صار عندكم', '{c} في الترسانة', 'كفو، {c} معكم الحين'],
    poor: ['الخزينة ما تكفي يا {t}!', 'على هونكم! ناقصكم {n}'],
    dWin: ['ضربة مضاعفة! راح {n} من {d} وما تنصد', 'عداكم العيب يا {a}! {n} بضربة وحدة'],
    dLose: ['طاشت! {d} كانوا أسرع', 'راحت عليكم يا {a}! القذيفة في البحر'],
    dNone: ['ما أحد جاوب… القذيفة في البحر'],
    sunk: ['غرق أسطول {d}!', 'أسطول {d} في القاع… الله يعوّضكم'],
    skip: ['راحت عليكم يا {t}! الدور للي بعدكم', 'معليش يا {t}، الجايات أكثر'],
    jammed: 'ممنوع يا محترم! أنتم معطّلين هالجولة',
    strict: 'على هونكم! اصبروا للجولة الجاية',
    undo: 'رجّعنا الحركة… ولا كأن شي صار',
    noUndo: 'ما فيه شي نتراجع عنه!',
    win: ['الفائز بلا منازع', 'الفااائز ويستاهل', 'هذي الهيبة!'],
    winText: ['كفو والله يا {t}! باقي معكم {n} جندي وتستاهلون', 'ما قصّرتوا يا أبطال! {n} جندي صامدين', 'مبروك يا وحوش! {n} جندي على ظهر السفينة']
  };
  const pick = (a) => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);
  const say = (k, v = {}) => pick(T[k]).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : ''));

  // ---------- أدوات ----------
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const num = (n) => ar(Math.round(n).toLocaleString('en-US')).replace(/,/g, '٬');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // «١٥ ألف» و«٥ آلاف» كما في الكروت
  const costLabel = (c) => { if (!c) return 'بلا تكلفة'; const k = c / 1000; return `${ar(k)} ${k >= 3 && k <= 10 ? 'آلاف' : 'ألف'}`; };
  const signed = (n) => `⁦${n > 0 ? '+' : '−'}${num(Math.abs(n))}⁩`;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };

  // ---------- مؤثرات اللعبة (مولّدة، بلا موسيقى ولا آلات) ----------
  const SFX = (() => {
    let ctx = null, nbuf = null;
    function ac() {
      if (!S.on) return null;
      try {
        if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
      } catch { return null; }
    }
    function noise(c) {
      if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = c.createBufferSource(); s.buffer = nbuf; return s;
    }
    function burst(t, { dur, vol, f0, f1, type = 'lowpass', q = 0.8 }) {
      const c = ctx, s = noise(c), f = c.createBiquadFilter(), g = c.createGain();
      f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + 0.05);
    }
    function thump(t, f0, f1, dur, vol) {
      const c = ctx, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    }
    return {
      // دويّ المدفع: نفخة هواء + دفعة منخفضة
      boom(big = false, delay = 0) { const c = ac(); if (!c) return; const t = c.currentTime + delay; thump(t, big ? 150 : 120, 34, big ? 0.7 : 0.45, big ? 0.9 : 0.7); burst(t, { dur: big ? 0.9 : 0.55, vol: big ? 0.6 : 0.42, f0: 1400, f1: 90 }); },
      // رشّة ماء
      splash(delay = 0) { const c = ac(); if (!c) return; const t = c.currentTime + delay; burst(t, { dur: 0.5, vol: 0.3, f0: 900, f1: 3800, type: 'bandpass', q: 0.7 }); },
      // ارتطام بالدرع: طقّة جافة قصيرة
      clank(delay = 0) { const c = ac(); if (!c) return; const t = c.currentTime + delay; burst(t, { dur: 0.09, vol: 0.5, f0: 2600, f1: 1800, type: 'bandpass', q: 6 }); thump(t, 320, 180, 0.12, 0.3); },
      // ضربة ختم
      stamp(delay = 0) { const c = ac(); if (!c) return; const t = c.currentTime + delay; thump(t, 160, 60, 0.16, 0.6); burst(t, { dur: 0.08, vol: 0.25, f0: 700, f1: 200 }); }
    };
  })();

  // ---------- الحالة ----------
  let cfg = Object.assign({ n: 3, names: [], rounds: 5, strict: 0, mode: 'now' }, store.get(CFG_KEY, {}) || {});
  let G = null, quiz = null, busy = false, aim = null, undo = [];
  const saveCfg = () => store.set(CFG_KEY, cfg);
  const save = () => { if (G) store.set(SAVE_KEY, G); };
  const snap = () => { undo.push(JSON.stringify(G)); if (undo.length > 40) undo.shift(); syncUndo(); };
  const syncUndo = () => { const b = $('#undoBtn'); if (b) b.disabled = !undo.length; };
  const me = () => G.teams[G.turn];
  const alive = () => G.teams.filter((t) => !t.out);
  const qsrc = () => (G.qset && G.qset.src) || 'none';

  // =========================================================
  // واجهة عامة
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'storm';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); if (ATHAR_THEMES.includes(t)) localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]');
    if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#1F2F2A';
  }
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    $('#undoBtn').hidden = id !== 'screen-game';
    window.scrollTo(0, 0);
  }
  let toastT = 0;
  function toast(msg, kind = '') {
    const el = $('#toast');
    el.textContent = msg; el.className = 'toast ' + kind; el.hidden = false;
    M.brush(el);
    clearTimeout(toastT);
    toastT = setTimeout(() => { M.leave(el).then(() => { el.hidden = true; }); }, 2600);
  }
  let onYes = null;
  function confirmBox({ title, text, yes, no }, cb) {
    $('#confirmTitle').textContent = title; $('#confirmText').textContent = text || '';
    $('#confirmYes').textContent = yes || 'إيه'; $('#confirmNo').textContent = no || 'لا، هوّنت';
    onYes = cb; $('#confirm').hidden = false; M.land($('#confirm .modal-card'), { y: 30, scale: 0.9 }); $('#confirmYes').focus();
  }
  $('#confirmYes').addEventListener('click', () => { $('#confirm').hidden = true; const f = onYes; onYes = null; if (f) f(); });
  $('#confirmNo').addEventListener('click', () => { $('#confirm').hidden = true; onYes = null; });

  // =========================================================
  // الإعدادات
  // =========================================================
  function renderSetup() {
    const counts = $('#counts');
    counts.innerHTML = [2, 3, 4, 5, 6].map((n) => `<button class="chip" data-v="${n}" aria-pressed="${n === cfg.n}">${ar(n)}</button>`).join('');
    $('#teamInputs').innerHTML = Array.from({ length: cfg.n }, (_, i) => `
      <label class="team-in" style="--tc:${COLORS[i]}">
        <span class="dot"></span>
        <input data-i="${i}" maxlength="24" placeholder="${esc(NAMES[i])}" value="${esc(cfg.names[i] || '')}" aria-label="اسم الفريق ${ar(i + 1)}">
      </label>`).join('');
    $$('#roundChips .chip').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === cfg.rounds)));
    $$('#strictChips .chip').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === cfg.strict)));
    $$('#modeChips .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === cfg.mode)));
  }
  $('#counts').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; cfg.n = +b.dataset.v; saveCfg(); renderSetup(); S.tongue(0, 0.2); M.stagger($$('#teamInputs .team-in'), M.brush); });
  $('#teamInputs').addEventListener('input', (e) => { const i = e.target.dataset.i; if (i == null) return; cfg.names[+i] = e.target.value; saveCfg(); });
  $('#roundChips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; cfg.rounds = +b.dataset.v; saveCfg(); renderSetup(); S.tongue(0, 0.2); M.pop(b, 1.05); });
  $('#strictChips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; cfg.strict = +b.dataset.v; saveCfg(); renderSetup(); S.tongue(0, 0.2); M.pop(b, 1.05); });

  $('#modeChips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; cfg.mode = b.dataset.v; saveCfg(); renderSetup(); S.tongue(0, 0.2); M.pop(b, 1.03); });

  function renderResume() {
    const sv = store.get(SAVE_KEY, null), card = $('#resumeCard');
    if (!sv || !sv.teams || sv.over) { card.hidden = true; return; }
    card.hidden = false;
    $('#resumeText').textContent = `الجولة ${ar(sv.round)}${sv.rounds ? ` من ${ar(sv.rounds)}` : ''} · ${sv.teams.map((t) => `${t.name} ${ar(t.men)}`).join(' · ')}`;
  }
  $('#resumeBtn').addEventListener('click', () => { G = store.get(SAVE_KEY, null); if (!G) return; undo = []; enterGame(false); });
  const askFresh = (cb) => {
    const sv = store.get(SAVE_KEY, null); if (!sv || !sv.teams || sv.over) { cb(); return; }
    confirmBox({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'المعركة المحفوظة بتروح عليكم', yes: 'إيه، من جديد', no: 'لا، هوّنت' }, cb);
  };
  $('#discardBtn').addEventListener('click', () => askFresh(() => { store.del(SAVE_KEY); renderResume(); }));

  function newGame() {
    const qset = quiz ? quiz.get() : { src: 'none' };
    G = {
      teams: Array.from({ length: cfg.n }, (_, i) => ({
        name: (cfg.names[i] || '').trim() || NAMES[i], color: COLORS[i], men: MEN, gold: GOLD,
        inv: { cannon: 0, grenade: 0, jam: 0, shield: 0, armor: 0, spy: 0 }, fired: false, jammed: false, out: false
      })),
      turn: 0, round: 1, rounds: cfg.rounds, strict: !!cfg.strict, mode: cfg.mode, orders: [], phase: 'ask', canAttack: true, over: false, qset
    };
    undo = [];
    enterGame(true);
  }
  $('#startBtn').addEventListener('click', (e) => { M.ripple(e.currentTarget, e); askFresh(() => { S.gust(); newGame(); }); });

  // =========================================================
  // اللعب: الرسم
  // =========================================================
  const shipSVG = () => `<svg class="ship" viewBox="0 0 96 80" aria-hidden="true">
    <path class="s-flag" d="M50 6h16l-4 5l4 5H50z"/>
    <path class="s-mast" d="M50 6V58M28 20V58"/>
    <path class="s-sail" d="M53 18Q78 30 53 52Z"/>
    <path class="s-sail s2" d="M31 26Q46 36 31 52Z"/>
    <path class="s-hull" d="M8 56H88L78 72H20Z"/>
    <path class="s-rail" d="M14 61H82"/>
    <circle class="s-port" cx="34" cy="65" r="2.2"/><circle class="s-port" cx="48" cy="65" r="2.2"/><circle class="s-port" cx="62" cy="65" r="2.2"/>
  </svg>`;
  const pipCount = (t) => Math.max(MEN, Math.ceil(t.men / 10) * 10);
  const pipsHTML = (t) => Array.from({ length: pipCount(t) }, (_, k) => `<i class="pip${k < t.men ? '' : ' dead'}"></i>`).join('');
  function arsenalHTML(t) {
    const out = [];
    if (t.jammed) out.push('<span class="ars jammed" title="معطّل"><img src="img/jam.webp" alt="">معطّل</span>');
    ['cannon', 'grenade', 'jam', 'shield', 'armor', 'spy'].forEach((id) => {
      const n = t.inv[id]; if (!n) return;
      out.push(`<span class="ars${id === 'cannon' && t.fired ? ' spent' : ''}" data-ars="${id}" title="${esc(CARD[id].name)}"><img src="img/${id}.webp" alt="${esc(CARD[id].name)}">${n > 1 ? `<b>${ar(n)}</b>` : ''}</span>`);
    });
    return out.join('') || '<span class="ars none">بلا سلاح</span>';
  }
  function fleetHTML(t, i) {
    return `<article class="fleet${t.out ? ' out' : ''}${i === G.turn && !G.over ? ' active' : ''}" data-i="${i}" style="--tc:${t.color}" tabindex="-1">
      <header><h3 class="f-name">${esc(t.name)}</h3><button class="f-edit" data-edit="${i}" aria-label="تعديل ${esc(t.name)}">✎</button></header>
      <div class="f-body">
        <div class="f-ship">${shipSVG()}</div>
        <div class="f-men"><b class="men-n">${ar(t.men)}</b><small>جندي</small></div>
      </div>
      <div class="pips" style="--rows:${pipCount(t) / 10}">${pipsHTML(t)}</div>
      <div class="f-foot">
        <span class="gold"><i class="coin"></i><b class="gold-n">${num(t.gold)}</b></span>
        <div class="arsenal">${arsenalHTML(t)}</div>
      </div>
      <div class="f-orders">${ordersHTML(i)}</div>
      <span class="f-turn">الدور</span>
      <span class="f-sunk">غرق</span>
    </article>`;
  }
  // «الطلقة الواحدة»: أوامر الفريق المجهّزة، ولون الهدف على كل أمر
  const volleyMode = () => G.mode === 'volley';
  const ordersHTML = (i) => (G.orders || []).filter((o) => o.a === i).map((o) => `<i class="ord" style="--dc:${G.teams[o.d].color}" title="${esc(CARD[o.id].name)} على ${esc(G.teams[o.d].name)}"><img src="img/${o.id}.webp" alt=""><u></u></i>`).join('');
  const fleetEl = (i) => $(`.fleet[data-i="${i}"]`);
  function renderFleets(animate) {
    const box = $('#fleets');
    box.className = 'fleets n' + G.teams.length;
    box.innerHTML = G.teams.map(fleetHTML).join('');
    if (animate) {
      M.stagger($$('.fleet', box), M.deal);
      // شبكة الجنود تنبت بعد وصول البطاقة، صفًا صفًا
      $$('.fleet', box).forEach((f, i) => setTimeout(() => M.pips($$('.pip', f)), M.gap(i) + 120));
    }
  }
  // تحديث أسطول واحد بعد تغيّر حالته، مع الحركة المناسبة لكل فرق
  function syncFleet(i, prev) {
    const t = G.teams[i], el = fleetEl(i);
    if (!el) return;
    if (prev && prev.men !== t.men) {
      M.countUp($('.men-n', el), prev.men, t.men, ar, 600);
      const box = $('.pips', el);
      if (pipCount(t) !== $$('.pip', box).length) { box.style.setProperty('--rows', pipCount(t) / 10); box.innerHTML = pipsHTML(t); }
      const ps = $$('.pip', box);
      if (t.men < prev.men) {
        // الجنود الساقطون: من آخر الصف، بتتابع سريع
        for (let k = prev.men - 1, j = 0; k >= t.men; k--, j++) {
          const p = ps[k]; if (!p) continue;
          p.classList.add('dead');
          if (!M.reduced()) M.anim(p, [{ transform: 'scale(1.5)', background: '#F2A33A', opacity: 1 }, { transform: 'translateY(10px) scale(.6)', opacity: 0.35 }], { duration: 420, delay: j * 28, easing: M.E.out, fill: 'backwards' });
        }
      } else {
        for (let k = prev.men, j = 0; k < t.men; k++, j++) { const p = ps[k]; if (!p) continue; p.classList.remove('dead'); if (!M.reduced()) M.anim(p, [{ transform: 'scale(0)' }, { transform: 'scale(1.6)', offset: 0.6 }, { transform: 'none' }], { duration: 360, delay: 380 + j * 30, easing: M.E.out, fill: 'backwards' }); }
      }
    } else { $('.men-n', el).textContent = ar(t.men); }
    if (prev && prev.gold !== t.gold) { M.countUp($('.gold-n', el), prev.gold, t.gold, num, 600); M.pop($('.gold', el), 1.12); }
    else $('.gold-n', el).textContent = num(t.gold);
    $('.arsenal', el).innerHTML = arsenalHTML(t);
    $('.f-orders', el).innerHTML = ordersHTML(i);
    $('.f-name', el).textContent = t.name;
    el.classList.toggle('out', !!t.out);
    el.classList.toggle('active', i === G.turn && !G.over);
  }
  const cloneT = (t) => JSON.parse(JSON.stringify(t));

  // ---------- سطح القيادة: الكروت ----------
  function cardState(c, t) {
    const own = c.id === 'double' ? 0 : t.inv[c.id] || 0;
    const canBuy = c.cost > 0 && !(c.max && own >= c.max);
    const afford = t.gold >= c.cost;
    let canUse = false, why = '';
    if (c.weapon) {
      if (c.id === 'cannon') { canUse = own > 0 && !t.fired; if (own && t.fired) why = 'انطلق هالجولة'; }
      else if (c.id === 'double') { canUse = t.inv.cannon > 0 && !t.fired; why = !t.inv.cannon ? 'يحتاج مدفع' : t.fired ? 'المدفع انطلق' : ''; }
      else canUse = own > 0;
      if (canUse && t.jammed) { canUse = false; why = 'معطّلين'; }
      else if (canUse && !G.canAttack) { canUse = false; why = 'بدون هجوم هالدور'; }
    }
    return { own, canBuy, afford, canUse, why };
  }
  function cardHTML(c, t) {
    const s = cardState(c, t);
    const tag = s.why ? `<span class="c-tag">${esc(s.why)}</span>` : '';
    const buy = s.canBuy ? `<button class="c-btn buy${s.afford ? '' : ' poor'}" data-buy="${c.id}" aria-label="شراء ${esc(c.name)} بـ${costLabel(c.cost)}"><i class="coin"></i>اشترِ</button>` : '';
    const use = c.weapon ? `<button class="c-btn use" data-use="${c.id}" ${s.canUse ? '' : 'disabled'}>${esc(c.use)}</button>` : '';
    const hold = !c.weapon && s.own ? `<span class="c-on">${c.id === 'armor' ? 'لابسينه' : 'جاهز للصد'}</span>` : '';
    return `<div class="wcard${s.own ? ' owned' : ''}${s.canUse ? ' ready' : ''}" data-card="${c.id}" role="listitem">
      <div class="w-face">
        ${s.own ? `<span class="w-count" aria-label="تملكون ${ar(s.own)}">×${ar(s.own)}</span>` : ''}
        <h3 class="w-name">${esc(c.name)}</h3>
        <div class="w-art"><img src="img/${c.id}.webp" alt="" loading="lazy" draggable="false"></div>
        <p class="w-cost">${c.cost ? `التكلفة : <b>${costLabel(c.cost)}</b>` : '<b>بلا تكلفة</b>'}</p>
        <p class="w-fx">${esc(c.fx)}</p>
        ${tag}
      </div>
      <div class="w-actions">${buy}${use}${hold}</div>
    </div>`;
  }
  function renderDeck(dealIn) {
    const t = me();
    $('#deck').style.setProperty('--tc', t.color);
    $('#deckTitle').textContent = `ترسانة ${t.name}`;
    $('#deckPurse').innerHTML = `<i class="coin"></i><b>${num(t.gold)}</b>`;
    $('#hand').innerHTML = CARDS.map((c) => cardHTML(c, t)).join('');
    const asking = G.phase === 'ask';
    $('#askVeil').hidden = !asking;
    if (asking) {
      $('#askKicker').textContent = qsrc() === 'host' ? 'المقدّم بيسألكم' : 'سؤالكم جاهز';
      $('#askName').textContent = t.name;
    }
    $('#deckHint').textContent = t.jammed ? 'أنتم معطّلين هالجولة: تشترون بس، والسلاح مربوط.' : !G.canAttack ? 'جوابكم غلط: تشترون بس، والهجوم الجولة الجاية.' : volleyMode() ? 'جهّزوا ضرباتكم: تنطلق كلها مع بعض آخر الجولة.' : 'اشتروا اللي تبون، واضغطوا زر السلاح ثم اختاروا الأسطول الهدف.';
    $('#nextBtn').disabled = asking;
    if (dealIn) M.stagger($$('#hand .wcard'), M.deal);
  }
  function renderBar() {
    $('#roundPill').innerHTML = `الجولة <b>${ar(G.round)}</b>${G.rounds ? ` من ${ar(G.rounds)}` : ''}`;
  }
  function turnLine() {
    const el = $('#turnBanner'), t = me();
    el.style.setProperty('--tc', t.color);
    el.innerHTML = `<span>${esc(say('turn', { t: t.name }))}</span>`;
    M.brush(el);
  }
  function renderGame(animate) {
    $('#hand').style.opacity = '';
    renderBar(); renderFleets(animate); renderDeck(animate); turnLine(); syncUndo();
  }
  function enterGame(fresh) {
    show('screen-game');
    setAim(null);
    G.teams.forEach((t) => { if (t.men <= 0) t.out = true; }); // تحديث الصفحة والطلقة في الهواء: من فني أسطوله خرج
    if (!fresh && alive().length < 2) { finish(); return; }
    if (!fresh && me().out) { do { G.turn = (G.turn + 1) % G.teams.length; } while (me().out); }
    renderGame(true);
    save();
    if (fresh) {
      M.banner(`<span class="mb-k">${esc(alive().length === 2 ? 'أسطول ضد أسطول' : `${ar(G.teams.length)} أساطيل في عرض البحر`)}</span><b>الجولة ${ar(1)}</b>`, { color: 'var(--brush)', hold: 650 });
      S.whoosh(true);
    }
    if (G.phase === 'ask' && qsrc() === 'none') autoReward();
  }

  // =========================================================
  // الدور والأسئلة
  // =========================================================
  function reward(i) {
    const t = G.teams[i], prev = cloneT(t);
    t.gold += REWARD;
    syncFleet(i, prev);
    const el = fleetEl(i);
    M.floatText($('.gold', el), signed(REWARD), 'var(--gold)');
    const c = M.center($('.gold', el).getBoundingClientRect());
    M.sparks(c.x, c.y, ['#E8B84A', '#FFE9A8', '#fff'], 12, 60);
    M.ring(c.x, c.y, '#E8B84A', 120);
    S.chirp(0, 3200);
  }
  function openMarket(right) {
    G.phase = 'act';
    G.canAttack = right || !G.strict;
    if (right) reward(G.turn);
    save(); renderDeck(true); syncUndo();
    if (right) toast(say('gain', { t: me().name }), 'good');
  }
  // بدون أسئلة: دخل الدور يوصل تلقائيًا
  function autoReward() { setTimeout(() => { if (G && G.phase === 'ask' && !G.over) openMarket(true); }, 500); }

  $('#askBtn').addEventListener('click', (e) => {
    if (busy || G.phase !== 'ask') return;
    M.ripple(e.currentTarget, e);
    const t = me();
    if (!Q || qsrc() === 'none') { snap(); openMarket(true); return; }
    Q.ask({
      settings: G.qset, team: { name: t.name, color: t.color }, cancel: true,
      rightText: `${signed(REWARD)} للخزينة… افتحوا السوق`,
      wrongText: G.strict ? 'ما فيه نقود، ولا هجوم هالدور' : 'ما فيه نقود… بس سلاحكم معكم',
      sounds: { right: () => S.right(), wrong: () => S.wrong(), tick: () => S.tongue(0, 0.15), open: () => S.whoosh(true) },
      onDone(r) {
        if (r === 'cancel') return;
        snap(); openMarket(r === 'right');
      }
    });
  });
  $('#skipAsk').addEventListener('click', () => {
    if (busy || G.phase !== 'ask') return;
    snap(); toast(say('skip', { t: me().name })); S.sigh(); nextTurn();
  });
  $('#nextBtn').addEventListener('click', (e) => {
    if (busy || G.phase !== 'act') return;
    M.ripple(e.currentTarget, e); snap(); nextTurn();
  });

  async function nextTurn() {
    setAim(null);
    const cur = me();
    cur.jammed = false;                       // التعطيل ينتهي بعد دور الفريق المعطّل
    if (alive().length <= 1) return finish();
    let i = G.turn, wrapped = false;
    do { i = (i + 1) % G.teams.length; if (i === 0) wrapped = true; } while (G.teams[i].out);
    if (i <= G.turn) wrapped = true;
    if (wrapped && volleyMode() && G.orders.length) {
      await volley();
      if (alive().length <= 1) return finish();
      i = G.teams.findIndex((t) => !t.out);
    }
    if (wrapped) {
      if (G.rounds && G.round >= G.rounds) return finish();
      G.round++;
    }
    G.turn = i; G.phase = 'ask'; G.canAttack = true;
    G.teams[i].fired = false;                 // المدفع يرجع جاهزًا في الجولة الجديدة
    save();
    busy = true;
    await M.leave($('#hand'), { dur: 160 });
    $('#hand').style.opacity = '0';
    $$('.fleet').forEach((f, k) => f.classList.toggle('active', k === i));
    renderBar();
    if (wrapped) {
      S.whoosh(true);
      const last = G.rounds && G.round === G.rounds;
      await M.banner(`<span class="mb-k">${last ? 'مستعدييين؟!' : 'جولة جديدة'}</span><b>${last ? 'الجولة الأخيرة' : `الجولة ${ar(G.round)}`}</b>`, { color: 'var(--brush)', hold: 600 });
    } else S.tongue(0, 0.22);
    busy = false;
    $$('.fleet').forEach((f, k) => syncFleet(k));
    $('#hand').style.opacity = '';
    renderDeck(true); turnLine();
    const f = fleetEl(i);
    if (f) { M.pop(f, 1.04); if (window.innerWidth < 760) f.scrollIntoView({ block: 'nearest', behavior: M.reduced() ? 'auto' : 'smooth' }); }
    if (qsrc() === 'none') autoReward();
  }

  // =========================================================
  // الشراء
  // =========================================================
  function buy(id, btn) {
    if (busy || G.phase !== 'act') return;
    const c = CARD[id], t = me(), s = cardState(c, t);
    if (!s.canBuy) return;
    const cardEl = $(`.wcard[data-card="${id}"]`);
    if (!s.afford) {
      M.shake(cardEl); S.sigh();
      toast(say('poor', { t: t.name, n: num(c.cost - t.gold) }), 'bad');
      return;
    }
    snap();
    const prev = cloneT(t);
    t.gold -= c.cost; t.inv[id] = (t.inv[id] || 0) + 1;
    save();
    // الكرت يطير إلى ترسانة الأسطول، والنقود تنزل بالعدّ
    const img = $('.w-art img', cardEl), dest = $('.arsenal', fleetEl(G.turn));
    const ghost = img.cloneNode();
    M.press(btn);
    M.fly(img, dest, { content: ghost, arc: 60, dur: 480 }).then(() => { const a = $(`[data-ars="${id}"]`, fleetEl(G.turn)); if (a) M.pop(a, 1.35); });
    M.floatText($('#deckPurse'), signed(-c.cost), 'var(--hit)');
    syncFleet(G.turn, prev);
    renderDeck(false);
    M.countUp($('#deckPurse b'), prev.gold, t.gold, num, 500);
    const fresh = $(`.wcard[data-card="${id}"]`);
    M.pop(fresh, 1.06);
    SFX.stamp(); S.drop(520, 0.08, 0.18);
    toast(say('buy', { c: c.name }), 'good');
  }

  // =========================================================
  // الهجوم: اختيار الهدف ثم التنفيذ
  // =========================================================
  function setAim(id) {
    aim = id;
    const bar = $('#aimBar');
    document.body.classList.toggle('aiming', !!id);
    $$('.fleet').forEach((f) => { const i = +f.dataset.i, ok = !!id && i !== G.turn && !G.teams[i].out; f.classList.toggle('aimable', ok); if (ok) f.setAttribute('role', 'button'); else f.removeAttribute('role'); f.tabIndex = ok ? 0 : -1; });
    $$('.wcard').forEach((w) => w.classList.toggle('picked', w.dataset.card === id));
    if (!id) { bar.hidden = true; return; }
    $('#aimIcon').src = `img/${id}.webp`;
    $('#aimText').textContent = `${CARD[id].name}: اختاروا الأسطول الهدف`;
    bar.hidden = false; M.land(bar, { y: 30, scale: 0.9 });
    if (window.innerWidth < 760) $('#fleets').scrollIntoView({ block: 'start', behavior: M.reduced() ? 'auto' : 'smooth' });
  }
  $('#aimCancel').addEventListener('click', () => setAim(null));

  function startUse(id, btn) {
    if (busy || G.phase !== 'act') return;
    const t = me(), s = cardState(CARD[id], t);
    if (!s.canUse) {
      M.shake($(`.wcard[data-card="${id}"]`)); S.sigh();
      if (t.jammed) toast(T.jammed, 'bad'); else if (!G.canAttack) toast(T.strict, 'bad');
      return;
    }
    M.press(btn); S.tongue(0, 0.25);
    setAim(aim === id ? null : id);
  }

  function sinkCheck(i) {
    const t = G.teams[i];
    if (t.men > 0 || t.out) return Promise.resolve(false);
    t.out = true; t.jammed = false;
    const el = fleetEl(i);
    el.classList.add('out');
    SFX.splash(0.1);
    toast(say('sunk', { d: t.name }), 'bad');
    return M.stamp(el, '<span>غرق الأسطول</span>', { hold: 800 }).then(() => true);
  }

  // ---------- «الطلقة الواحدة» ----------
  // الأمر يُسجَّل الآن (السلاح ينخصم)، والضربة تنطلق آخر الجولة مع الباقين
  function order(id, di) {
    const a = me();
    if (id === 'cannon' || id === 'double') a.fired = true; else a.inv[id]--;
    G.orders.push({ a: G.turn, d: di, id }); save();
    SFX.stamp(); syncFleet(G.turn);
    const last = $('.f-orders .ord:last-child', fleetEl(G.turn)); if (last) M.land(last, { y: -26, scale: 1.8 });
    M.flash(fleetEl(di), 'var(--hit)');
    toast(`الأمر جاهز: ${CARD[id].name} على ${G.teams[di].name}`, 'good');
    renderDeck(false);
  }
  async function volley() {
    busy = true;
    const O = G.orders, prev = G.teams.map(cloneT), hit = {}, inn = {};
    // الحساب كله من حال الأساطيل قبل الطلقة، فما يفرق مين بدأ أول
    O.forEach((o) => {
      const d = G.teams[o.d];
      if (o.id === 'cannon') { if (d.inv.shield > 0) { d.inv.shield--; o.block = 'shield'; } else hit[o.d] = (hit[o.d] || 0) + DMG.cannon; }
      else if (o.id === 'double') hit[o.d] = (hit[o.d] || 0) + DMG.double;
      else if (o.id === 'grenade') { if (d.inv.armor > 0) o.block = 'armor'; else hit[o.d] = (hit[o.d] || 0) + DMG.grenade; }
      else if (o.id === 'jam') d.jammed = true;
    });
    G.teams.forEach((t, i) => { t.men -= Math.min(t.men, hit[i] || 0); });
    O.filter((o) => o.id === 'spy').forEach((o) => { const d = G.teams[o.d], n = Math.min(DMG.spy, d.men); d.men -= n; o.n = n; inn[o.a] = (inn[o.a] || 0) + n; });
    Object.keys(inn).forEach((i) => { G.teams[i].men += inn[i]; });
    G.orders = []; save();
    $('#fleets').scrollIntoView({ block: 'center', behavior: M.reduced() ? 'auto' : 'smooth' });
    S.whoosh(true);
    await M.banner(`<span class="mb-k">${ar(O.length)} ${O.length > 10 ? 'ضربة' : O.length > 2 ? 'ضربات' : O.length === 2 ? 'ضربتان' : 'ضربة'} في الهواء</span><b>الطلقة الواحدة!</b>`, { color: 'var(--brush)', hold: 700 });
    $$('.f-orders').forEach((x) => { x.innerHTML = ''; });
    const gapMs = Math.max(70, Math.min(170, 1300 / O.length));
    await Promise.all(O.map(async (o, k) => {
      await M.wait(k * gapMs);
      const from = $('.f-ship', fleetEl(o.a)), toEl = fleetEl(o.d), to = $('.f-ship', toEl);
      if (k % 2 === 0 || O.length < 5) (o.id === 'cannon' || o.id === 'double' ? SFX.boom(o.id === 'double') : S.whoosh(k % 4 === 0));
      await M.shot(from, to, { kind: { cannon: 'ball', double: 'mega', grenade: 'nade', jam: 'jam', spy: 'jam' }[o.id], dur: 560 });
      if (o.block) { SFX.clank(); M.guard(toEl); } else if (o.id !== 'spy' && o.id !== 'jam') { if (k % 2 === 0) SFX.boom(false); M.impact(toEl, { big: o.id === 'double' }); } else SFX.stamp();
    }));
    G.teams.forEach((t, i) => { const el = fleetEl(i), n = t.men - prev[i].men; if (n) M.floatText($('.f-men', el), signed(n), n > 0 ? 'var(--gain)' : undefined); syncFleet(i, prev[i]); });
    const blocked = O.filter((o) => o.block).length, worst = G.teams.map((t, i) => ({ t, n: prev[i].men - t.men })).sort((x, y) => y.n - x.n)[0];
    toast(worst.n > 0 ? `أكثر من تضرّر: ${worst.t.name}، راح منهم ${ar(worst.n)}` : blocked ? 'كل الضربات انصدّت!' : 'عدّت على خير…', worst.n > 0 ? 'bad' : '');
    await M.wait(1100);
    for (let i = 0; i < G.teams.length; i++) await sinkCheck(i);
    save(); busy = false;
  }

  async function resolve(id, di) {
    if (busy) return;
    const ai = G.turn, a = me(), d = G.teams[di];
    if (di === ai || d.out) return;
    const from = fleetEl(ai), to = fleetEl(di), v = { a: a.name, d: d.name };
    if (id === 'double') { setAim(null); return duel(di); }
    if (volleyMode()) { snap(); setAim(null); return order(id, di); }
    snap(); busy = true; setAim(null);
    const pa = cloneT(a), pd = cloneT(d);
    if (id === 'cannon') {
      a.fired = true;
      const blocked = d.inv.shield > 0;
      if (blocked) d.inv.shield--; else d.men -= Math.min(DMG.cannon, d.men);
      save(); SFX.boom(); syncFleet(ai, pa);
      await M.shot($('.f-ship', from), $('.f-ship', to), { kind: 'ball' });
      if (blocked) { SFX.clank(); M.guard(to); SFX.splash(0.35); syncFleet(di, pd); toast(say('blocked', v)); await M.stamp(to, '<span><img src="img/shield.webp" alt="">انصدّت!</span>', { cls: 'guard', hold: 700 }); }
      else { const n = pd.men - d.men; SFX.boom(false); M.impact(to); M.floatText($('.f-men', to), signed(-n)); syncFleet(di, pd); toast(say('hit', Object.assign({ n: ar(n) }, v)), 'bad'); await M.wait(650); }
    } else if (id === 'grenade') {
      a.inv.grenade--;
      const blocked = d.inv.armor > 0;
      if (!blocked) d.men -= Math.min(DMG.grenade, d.men);
      save(); S.whoosh(true); syncFleet(ai, pa);
      await M.shot($('.f-ship', from), $('.f-ship', to), { kind: 'nade', dur: 460 });
      if (blocked) { SFX.clank(); M.guard(to); toast(say('armored', v)); await M.stamp(to, '<span><img src="img/armor.webp" alt="">الدرع صدّها!</span>', { cls: 'guard', hold: 700 }); }
      else { const n = pd.men - d.men; SFX.boom(false); M.impact(to); M.floatText($('.f-men', to), signed(-n)); syncFleet(di, pd); toast(say('hit', Object.assign({ n: ar(n) }, v)), 'bad'); await M.wait(600); }
    } else if (id === 'jam') {
      a.inv.jam--; d.jammed = true;
      save(); S.whoosh(false); syncFleet(ai, pa);
      await M.shot($('.f-ship', from), $('.f-ship', to), { kind: 'jam', dur: 420 });
      SFX.stamp(); syncFleet(di, pd); toast(say('jam', v));
      await M.stamp(to, '<span><img src="img/jam.webp" alt="">معطّل!</span>', { hold: 750 });
    } else if (id === 'spy') {
      const n = Math.min(DMG.spy, d.men);
      a.inv.spy--; d.men -= n; a.men += n;
      save(); S.whoosh(false);
      // الجنود المنشقون يطيرون واحدًا واحدًا من أسطولهم إلى أسطولكم
      const src = $$('.pip', to).slice(Math.max(0, pd.men - n), pd.men).reverse();
      const dest = $('.f-men', from);
      syncFleet(di, pd);
      src.forEach((p, k) => { M.fly(p, dest, { size: 12, dur: 520, delay: k * 45, arc: 50, cls: 'man' }).then(() => { if (k % 3 === 0) S.drop(700 + k * 30, 0, 0.1); }); const l = M.reduced() ? null : document.querySelector('.mo-layer'); if (l && l.lastChild) l.lastChild.style.setProperty('--fc', d.color); });
      M.floatText($('.f-men', to), signed(-n));
      await M.wait(520 + n * 45);
      syncFleet(ai, pa);
      M.floatText($('.f-men', from), signed(n), 'var(--gain)'); M.flash(from, 'var(--gain)'); M.pop(from, 1.04); S.chirp(0, 2800);
      toast(say('spy', Object.assign({ n: ar(n) }, v)), 'good');
      await M.wait(500);
    }
    await sinkCheck(di);
    save(); busy = false;
    if (alive().length <= 1) return finish();
    renderDeck(false);
  }

  // ---------- كرت المضاعفة: سؤال أسرع جواب بين الفريقين ----------
  let duelCtx = null;
  function duelQuestion() {
    const box = $('#duelQ');
    const q = Q && qsrc() === 'diwan' ? Q.next(G.qset) : null;
    duelCtx.q = q;
    $('#duelSwap').hidden = !q;
    if (!q) { box.innerHTML = '<p class="dq-host">المقدّم يسأل سؤال السرعة…</p>'; return; }
    box.innerHTML = `<p class="dq-cat">${esc(q.cat || '')}</p><h4>${esc(q.q)}</h4>
      <ul class="dq-opts">${q.opts.map((o, k) => `<li data-k="${k}">${esc(o)}</li>`).join('')}</ul>
      <button class="link-btn" id="duelReveal">ورّني الجواب</button>`;
    M.stagger($$('.dq-opts li', box), M.brush);
  }
  function duel(di) {
    const a = me(), d = G.teams[di];
    duelCtx = { di };
    $('#duelTitle').innerHTML = `<span style="color:${a.color}">${esc(a.name)}</span> <i>ضد</i> <span style="color:${d.color}">${esc(d.name)}</span>`;
    $('#duelActions').innerHTML = `
      <button class="btn duel-b" data-w="a" style="--tc:${a.color}">${esc(a.name)} أسرع</button>
      <button class="btn duel-b" data-w="d" style="--tc:${d.color}">${esc(d.name)} أسرع</button>
      <button class="btn" data-w="n">ما أحد جاوب</button>
      <button class="link-btn" data-w="x">لا، هوّنت</button>`;
    duelQuestion();
    $('#duel').hidden = false;
    M.land($('#duel .modal-card'), { y: 40, scale: 0.85 });
    S.whoosh(true);
  }
  $('#duelQ').addEventListener('click', (e) => {
    if (e.target.id !== 'duelReveal' || !duelCtx || !duelCtx.q) return;
    const li = $(`.dq-opts li[data-k="${duelCtx.q.correct}"]`); if (li) { li.classList.add('right'); M.pop(li, 1.05); }
    e.target.remove();
  });
  $('#duelSwap').addEventListener('click', () => { if (duelCtx) { duelQuestion(); S.tongue(0, 0.2); } });
  $('#duelActions').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-w]'); if (!b || !duelCtx || busy) return;
    const w = b.dataset.w, di = duelCtx.di;
    $('#duel').hidden = true; duelCtx = null;
    if (w === 'x') return;
    snap(); busy = true;
    const ai = G.turn, a = me(), d = G.teams[di], from = fleetEl(ai), to = fleetEl(di), v = { a: a.name, d: d.name };
    const pa = cloneT(a), pd = cloneT(d);
    if (w === 'a' && volleyMode()) { busy = false; order('double', di); return; }
    a.fired = true;
    if (w === 'a') {
      const n = Math.min(DMG.double, d.men);
      d.men -= n; save();
      SFX.boom(true); syncFleet(ai, pa);
      await M.shot($('.f-ship', from), $('.f-ship', to), { kind: 'mega', dur: 600 });
      SFX.boom(true); M.impact(to, { big: true }); M.floatText($('.f-men', to), signed(-n)); syncFleet(di, pd);
      toast(say('dWin', Object.assign({ n: ar(n) }, v)), 'bad');
      await M.stamp(to, '<span><img src="img/double.webp" alt="">ضربة مضاعفة</span>', { cls: 'gold', hold: 700 });
    } else {
      save(); SFX.boom(); syncFleet(ai, pa);
      // القذيفة تطيش وتطيح في البحر قبل الهدف
      await M.shot($('.f-ship', from), $('.f-foot', to), { kind: 'ball', dur: 520 });
      const c = M.center($('.f-foot', to).getBoundingClientRect()); M.splash(c.x, c.y, 16); SFX.splash();
      toast(say(w === 'd' ? 'dLose' : 'dNone', v));
      await M.stamp(to, '<span>طاشت!</span>', { cls: 'guard', hold: 650 });
    }
    await sinkCheck(di);
    save(); busy = false;
    if (alive().length <= 1) return finish();
    renderDeck(false);
  });

  // ---------- نقرات الأساطيل والكروت ----------
  $('#fleets').addEventListener('click', (e) => {
    const ed = e.target.closest('[data-edit]');
    if (ed && !aim) { openEdit(+ed.dataset.edit); return; }
    const f = e.target.closest('.fleet'); if (!f) return;
    if (aim && f.classList.contains('aimable')) resolve(aim, +f.dataset.i);
    else if (aim) M.shake(f, 4);
  });
  $('#fleets').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && aim) { const f = e.target.closest('.fleet.aimable'); if (f) { e.preventDefault(); resolve(aim, +f.dataset.i); } }
  });
  $('#hand').addEventListener('click', (e) => {
    const b = e.target.closest('[data-buy]'), u = e.target.closest('[data-use]');
    if (b) { M.ripple(b, e); buy(b.dataset.buy, b); }
    else if (u) { if (u.disabled) return; M.ripple(u, e); startUse(u.dataset.use, u); }
  });
  // الزر المعطّل ما يستقبل النقر، فنلتقطه من البطاقة لنشرح السبب
  $('#hand').addEventListener('pointerdown', (e) => {
    const u = e.target.closest('.c-btn.use[disabled]'); if (!u || busy) return;
    const w = u.closest('.wcard'), tag = $('.c-tag', w);
    M.shake(w, 4); if (tag) M.pop(tag, 1.15);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aim) setAim(null); });

  // =========================================================
  // تراجع، تعديل، إنهاء
  // =========================================================
  $('#undoBtn').addEventListener('click', () => {
    if (busy) return;
    if (!undo.length) { toast(T.noUndo); return; }
    G = JSON.parse(undo.pop());
    if (Q && Q.isOpen && Q.isOpen()) Q.close(true);
    save(); setAim(null); renderGame(false);
    toast(T.undo); S.whoosh(false);
    if (G.phase === 'ask' && qsrc() === 'none') autoReward();
  });
  let editing = -1;
  function openEdit(i) {
    if (busy) return;
    editing = i; const t = G.teams[i];
    $('#editName').value = t.name; $('#editMen').value = t.men; $('#editGold').value = t.gold;
    $('#editModal').hidden = false; M.land($('#editModal .modal-card'), { y: 30, scale: 0.9 });
  }
  $('#editCancel').addEventListener('click', () => { $('#editModal').hidden = true; });
  $('#editSave').addEventListener('click', () => {
    const t = G.teams[editing]; if (!t) return;
    snap();
    const prev = cloneT(t);
    t.name = $('#editName').value.trim() || t.name;
    const n = (id, old) => { const s = $(id).value.trim(); return s === '' || !Number.isFinite(+s) ? old : Math.max(0, Math.round(+s)); }; // خانة فارغة: يبقى القديم
    t.men = Math.min(200, n('#editMen', t.men));
    t.gold = n('#editGold', t.gold);
    t.out = t.men <= 0;
    $('#editModal').hidden = true;
    save(); syncFleet(editing, prev); renderDeck(false); turnLine();
  });
  $('#endBtn').addEventListener('click', () => {
    confirmBox({ title: 'خلاص، نوقف هنا؟', text: 'بنعدّ الجنود ونعلن الفائز قدّام الكل', yes: 'إيه، علّن الفائز', no: 'لا، كمّلوا' }, finish);
  });

  // =========================================================
  // الفوز
  // =========================================================
  function finish() {
    setAim(null); busy = false;
    G.over = true; save();
    const rank = G.teams.map((t, i) => ({ t, i })).sort((x, y) => y.t.men - x.t.men || y.t.gold - x.t.gold);
    const top = rank[0].t.men, winners = rank.filter((r) => r.t.men === top);
    show('screen-victory');
    $('#undoBtn').hidden = true;
    const none = top <= 0, tie = !none && winners.length > 1;
    const w = winners[0].t;
    $('#winShip').style.setProperty('--tc', none ? 'var(--text-2)' : w.color);
    $('#winShip').innerHTML = shipSVG();
    $('#victoryKicker').textContent = none ? 'أفا!' : tie ? 'راس براس!' : pick(T.win);
    $('#winnerName').textContent = none ? 'ما بقى ولا جندي' : winners.map((x) => x.t.name).join(' و ');
    $('#winnerName').style.color = none || tie ? '' : w.color;
    $('#winnerText').textContent = none ? 'كل الأساطيل في القاع… نعيدها؟' : tie ? `كل فريق بـ${ar(top)} جندي… ما أحد غلب أحد! الحسم عند المقدّم` : say('winText', { t: w.name, n: ar(top) });
    $('#finalBoard').innerHTML = rank.map((r, k) => `<li style="--tc:${r.t.color}"><span class="rk">${ar(k + 1)}</span><strong>${esc(r.t.name)}</strong><span class="fm"><b>${ar(r.t.men)}</b> جندي</span><span class="fg"><i class="coin"></i>${num(r.t.gold)}</span></li>`).join('');
    const enter = (r) => {
    // الدخول: السفينة تنزل بالنابض، الاسم بضربة فرشاة، ثم الترتيب صفًا صفًا
    M.land($('#winShip'), { y: 70, scale: 0.5 });
    M.word($('#victoryKicker'), { delay: 120 });
    M.brush($('#winnerName'), { delay: 240 });
    M.word($('#winnerText'), { delay: 420 });
    M.stagger($$('#finalBoard li'), (el, o) => M.brush(el, { delay: 520 + o.delay }));
    $$('#finalBoard .fm b').forEach((b, k) => { const n = rank[k].t.men; b.textContent = ar(0); setTimeout(() => M.countUp(b, 0, n, ar, 700), 560 + M.gap(k)); });
    if (!none) {
      if (r !== 'done') S.winner();
      const cols = winners.map((x) => x.t.color).concat(['#E8B84A', '#B3261A', '#F3EBDD']);
      setTimeout(() => M.confetti($('#confetti'), { colors: cols }), 250);
      setTimeout(() => M.confetti($('#confetti'), { colors: cols, count: 90 }), 1500);
    } else S.sigh();
    };
    if (none || !window.AtharFinale) { enter(); return; }
    AtharFinale.play({ list: rank.map((x) => ({ name: x.t.name, color: x.t.color, pts: x.t.men, text: `${ar(x.t.men)} جندي` })), team: true, again: '#againBtn' }).then(enter);
  }
  $('#againBtn').addEventListener('click', () => { store.del(SAVE_KEY); newGame(); });
  $('#resetBtn').addEventListener('click', () => { store.del(SAVE_KEY); G = null; show('screen-setup'); renderSetup(); renderResume(); introIn(); });

  // =========================================================
  // تشغيل
  // =========================================================
  // تموّج الحبر والضغط لكل الأزرار
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn, .chip'); if (!b || b.disabled) return;
    M.ripple(b, e);
  });
  $('#soundBtn').addEventListener('click', (e) => {
    const on = S.toggle();
    e.currentTarget.setAttribute('aria-pressed', String(on));
    toast(on ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم');
  });
  $('#soundBtn').setAttribute('aria-pressed', String(!!S.on));
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
  setTheme(document.documentElement.dataset.theme);

  // دخول شاشة البداية: البطل ينزل، العنوان بضربة فرشاة، ثم البطاقات بالتتابع
  function introIn() {
    M.land($('.hero'), { y: 30, scale: 0.9 });
    M.brush($('.title-art'), { delay: 160 });
    M.word($('.setup .lead'), { delay: 300 });
    M.stagger($$('.setup > .card:not([hidden]), .setup > .btn-big'), (el, o) => M.land(el, { delay: 320 + o.delay, y: 26, scale: 0.96 }));
  }

  if (Q) quiz = Q.settingsUI($('#quizBox'), { game: 'barbarossa', def: 'diwan', labels: { diwan: { s: 'سؤال بخيارات، والصح بعشرة آلاف' }, none: { s: 'كل دور عشرة آلاف على طول' } } });
  else $('#quizBox').innerHTML = '<p class="muted">تعذّر تحميل الأسئلة، نلعب بدونها.</p>';
  renderSetup(); renderResume(); introIn();

  // للاختبار الآلي فقط
  window.__BRB = { get G() { return G; }, CARDS };
})();
