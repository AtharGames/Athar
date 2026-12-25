/* =========================================================
   أثَر | طبقة الإحساس المشتركة لكل الألعاب
   ١) صوت لكل ضغطة: أي زر أو خيار أو مفتاح ما له صوت خاص يأخذ مؤثرًا قصيرًا يناسب نوعه ولعبته
      (إذا شغّلت اللعبة صوتها عند الضغط، تسكت هذه الطبقة)
   ٢) انتقال ودخول بأرقام «موشن خام»: ستارة تعبر بنقش اللعبة عند تغيّر الشاشة، ثم تهبط العناصر بالتتابع
   ٣) راحة الاستعمال: زر البدء ظاهر دائمًا، ومبدّل الألوان مطوي على الجوال، والشاشة ما تنطفي وسط اللعب
   كل الأصوات تسجيلات CC0 (assets/sounds/ui/MANIFEST.md) بلا موسيقى ولا آلات، وتتبع زر الكتم.
   الاستعمال:  <script src="../assets/athar-feel.js" data-pal="paper" defer></script>
   ========================================================= */
window.AtharFeel = (() => {
  'use strict';
  const me = document.currentScript;
  const BASE = new URL('sounds/ui/', (me && me.src) || location.href).href;
  // نقش اللعبة يظهر على الستارة
  if (me && me.dataset.pat) document.documentElement.style.setProperty('--af-pattern', `url("${new URL(me.dataset.pat, location.href).href}")`);
  const PAL_NAME = (me && me.dataset.pal) || 'card';
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const soundOn = () => { try { return window.AtharSound ? AtharSound.on : localStorage.getItem('athar-sound') !== '0'; } catch { return true; } };

  // ---------- أسماء الفرق المبدئية الجديدة ----------
  // من حُفظت عنده الأسماء القديمة كما هي (بلا تعديل منه) تنتقل للجديدة، والاسم اللي كتبه بنفسه لا يُمس
  (() => {
    const OLD = { 'athar-mines-cfg': ['الصقور', 'النخبة', 'الأبطال'], 'athar-sak-cfg': ['الصقور', 'النخبة', 'الأبطال'], 'athar-qafla-setup': ['الصقور', 'النمور', 'الفهود', 'الأسود'], 'maarek-prefs': ['الصقور', 'الفرسان', 'النخيل'], 'fazaa-settings': ['الصقور', 'النخيل', 'الدروع'], 'athar-beijing-cfg': ['طلحة', 'نخلة', 'سدرة'] };
    const NEW = ['النماء', 'الإخاء', 'العطاء', 'الوفاء'];
    Object.keys(OLD).forEach((k) => {
      try {
        const v = JSON.parse(localStorage.getItem(k)); if (!v || !Array.isArray(v.names)) return;
        let ch = false; OLD[k].forEach((o, i) => { if (v.names[i] === o) { v.names[i] = NEW[i]; ch = true; } });
        if (ch) localStorage.setItem(k, JSON.stringify(v));
      } catch { /* تجاهل */ }
    });
  })();

  // ---------- الأرقام العربية في خانات الأرقام ----------
  // المتصفح يرفض ٠-٩ في خانة الأرقام فتبقى فارغة وتُحسب صفرًا: نكتبها مكانها بالأرقام التي يقبلها
  document.addEventListener('beforeinput', (e) => {
    const t = e.target;
    if (!t || t.type !== 'number' || !e.data || !/[٠-٩۰-۹٫٬]/.test(e.data)) return;
    e.preventDefault();
    const v = e.data.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776).replace(/٬/g, '').replace(/٫/g, '.');
    if (!document.execCommand('insertText', false, v)) { t.value += v; t.dispatchEvent(new Event('input', { bubbles: true })); }
  }, true);

  // ---------- لوحات الأصوات: لكل لعبة مادة تُعرف بها ----------
  // tap خيار، go زر رئيسي، on/off مفتاح، step زيادة ونقص، open/close نافذة، back رجوع، move انتقال شاشة
  const PALS = {
    card:  { tap: 'tap1 tap2', go: 'click', on: 'stick', off: 'tap2', step: 'click', open: 'card', close: 'page', back: 'slide', move: 'slide' },
    paper: { tap: 'pencil', go: 'stamp', on: 'chalk', off: 'page', step: 'click', open: 'page', close: 'slide', back: 'page', move: 'page' },
    metal: { tap: 'tin', go: 'thud', on: 'click', off: 'tin', step: 'click', open: 'lid', close: 'tin', back: 'slide', move: 'lid' },
    sand:  { tap: 'tap1 tap2', go: 'dig', on: 'stick', off: 'tap2', step: 'click', open: 'dig', close: 'slide', back: 'slide', move: 'dig' },
    sea:   { tap: 'tap1 tap2', go: 'thud', on: 'cord', off: 'tap2', step: 'click', open: 'cloth', close: 'slide', back: 'slide', move: 'splash' },
    phone: { tap: 'click', go: 'cup', on: 'click', off: 'tap2', step: 'click', open: 'cord', close: 'cup', back: 'slide', move: 'slide' },
    book:  { tap: 'tap1 tap2', go: 'book', on: 'stick', off: 'page', step: 'click', open: 'page', close: 'book', back: 'page', move: 'page' },
    flag:  { tap: 'tap1 tap2', go: 'cord', on: 'cord', off: 'tap2', step: 'click', open: 'cloth', close: 'slide', back: 'slide', move: 'cloth' },
    night: { tap: 'tap1 tap2', go: 'flare', on: 'click', off: 'tap2', step: 'click', open: 'card', close: 'slide', back: 'slide', move: 'door' }
  };
  const PAL = PALS[PAL_NAME] || PALS.card;
  const VOL = { tap: 0.5, go: 0.75, on: 0.6, off: 0.5, step: 0.45, open: 0.5, close: 0.45, back: 0.5, move: 0.55 };

  // ---------- علوّ واحد لكل الألعاب ----------
  // كانت الألعاب تتفاوت نحو ١٨ ديسيبل (جرس السوق ورنّة التيلفون يفزّعون، وطقّات الحروف ما تنسمع).
  // كل ما يخرج للسماعة يمر هنا: ضاغط يرفع الخافت ويهدّي العالي، ثم محدّد يمنع التشويش.
  (() => {
    const N = window.AudioNode, D = window.AudioDestinationNode, L = window.AudioContext || window.webkitAudioContext;
    if (!N || !D || !L) return;
    const connect = N.prototype.connect, bus = new WeakMap();
    const GAIN = Number(me && me.dataset.gain) || 1;
    function busOf(c) {
      let b = bus.get(c); if (b) return b;
      const squash = c.createDynamicsCompressor(), trim = c.createGain(), limit = c.createDynamicsCompressor();
      const set = (n, o) => Object.keys(o).forEach((k) => { n[k].value = o[k]; });
      set(squash, { threshold: -30, knee: 12, ratio: 3, attack: 0.003, release: 0.16 }); set(limit, { threshold: -5, knee: 0, ratio: 20, attack: 0.001, release: 0.07 });
      trim.gain.value = 0.8 * GAIN;
      connect.call(squash, trim); connect.call(trim, limit); connect.call(limit, c.destination);
      bus.set(c, (b = squash)); return b;
    }
    N.prototype.connect = function (to, ...a) {
      if (to instanceof D && this.context instanceof L) { try { connect.call(this, busOf(this.context)); return to; } catch { /* نرجع للتوصيل العادي */ } }
      return connect.call(this, to, ...a);
    };
  })();

  // ---------- المشغّل ----------
  let ctx = null; const raw = {}, buf = {}; let turn = 0, own = false;
  const names = [...new Set(Object.values(PAL).join(' ').split(' '))];
  const load = (n) => raw[n] || (raw[n] = fetch(BASE + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
  function ac() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch { return null; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function play(n, { vol = 0.6, rate = 1, delay = 0 } = {}) {
    if (!soundOn()) return;
    const c = ac(); if (!c) return;
    const go = (b) => {
      if (!b || !soundOn()) return;
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol;
      s.connect(g).connect(c.destination); own = true; s.start(c.currentTime + delay); own = false;
    };
    if (buf[n]) return go(buf[n]);
    load(n).then((a) => (a ? c.decodeAudioData(a.slice(0)) : null)).then((b) => { if (b) buf[n] = b; go(b); }).catch(() => {});
  }
  function cue(kind) {
    const l = PAL[kind].split(' ');
    play(l[turn++ % l.length], { vol: VOL[kind], rate: kind === 'step' ? 1.15 : 0.96 + Math.random() * 0.08 });
  }

  // آخر مرة شغّلت فيها اللعبة صوتًا بنفسها
  let last = -1e9;
  const mark = () => { if (!own) last = performance.now(); };
  [window.AudioBufferSourceNode, window.OscillatorNode].forEach((N) => {
    if (!N) return; const f = N.prototype.start;
    N.prototype.start = function (...a) { mark(); return f.apply(this, a); };
  });
  if (window.HTMLMediaElement) { const f = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function (...a) { mark(); return f.apply(this, a); }; }

  // ---------- نوع العنصر المضغوط ----------
  const HIT = 'button,[role="button"],[role="radio"],[role="switch"],[role="tab"],summary,label,select,a[href],input[type="checkbox"],input[type="radio"],input[type="range"],[data-snd]';
  function kindOf(e) {
    if (e.dataset.snd) return e.dataset.snd;
    if (e.id === 'soundBtn') return null;
    const t = (e.getAttribute('aria-label') || e.textContent || '').trim(), c = String(e.getAttribute('class') || '');
    if (e.tagName === 'SUMMARY') return e.parentNode.open ? 'close' : 'open';
    if (/^[+−\-–]$/.test(t) || /step/.test(c)) return 'step';
    if (e.matches('a[href]') || /رجوع|إلغاء|هوّنت|إغلاق|طلّع|خروج/.test(t) || /close|back/.test(c + e.id)) return 'back';
    if (e.hasAttribute('aria-pressed') || e.hasAttribute('aria-checked') || e.type === 'checkbox') return (e.getAttribute('aria-pressed') || e.getAttribute('aria-checked')) === 'false' || e.checked === false ? 'off' : 'on';
    if (/primary|btn-big|btn-xl|btn-go|btn-fire/.test(c)) return 'go';
    return 'tap';
  }
  document.addEventListener('click', (ev) => {
    const e = ev.target.closest && ev.target.closest(HIT);
    if (!e || (e.tagName === 'LABEL' && e.querySelector('input:not([type="checkbox"]):not([type="radio"])'))) return;
    if (e.matches('input') && ev.detail === 0 && e.closest('label')) return; // ضغطة مكررة من label
    const t0 = performance.now(), k = kindOf(e);
    if (k) setTimeout(() => { if (last < t0 - 60) cue(k); }, 24);
  }, true);
  document.addEventListener('change', (ev) => { if (ev.target.matches && ev.target.matches('select')) cue('tap'); });

  // تجهيز الأصوات بعد أول لمسة حتى لا تؤخر فتح الصفحة
  addEventListener('pointerdown', () => { ac(); names.forEach(load); }, { once: true, capture: true });

  // ---------- حركة الضغط: حلقة تخرج من مكان الإصبع ----------
  document.addEventListener('pointerdown', (ev) => {
    const e = ev.target.closest && ev.target.closest('button,[role="button"],summary,.chip');
    if (!e || reduced() || e.disabled) return;
    const r = document.createElement('i'); r.className = 'af-ring'; r.style.left = ev.clientX + 'px'; r.style.top = ev.clientY + 'px';
    document.body.append(r); setTimeout(() => r.remove(), 460);
  }, { passive: true });

  // ---------- النابض ----------
  const spring = (() => {
    const z = 0.6, w = 16, d = 0.62, wd = w * Math.sqrt(1 - z * z), p = [];
    for (let i = 0; i <= 40; i++) { const t = (i / 40) * d; p.push(i === 40 ? 1 : +(1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t))).toFixed(4)); }
    return window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)') ? `linear(${p.join(',')})` : 'cubic-bezier(.34,1.5,.64,1)';
  })();
  const OUT = 'cubic-bezier(.16,1,.3,1)', GAP = [0, 55, 95, 160, 200, 265, 305, 365, 405, 440];
  document.documentElement.style.setProperty('--af-spring', spring);

  // تهبط العناصر بالتتابع: الكلمة أكبر ١٤٪ وأوطى ١٢px، والبطاقة من ٠٫٦ بنابض واحد
  function enter(root) {
    if (reduced() || !root) return;
    const box = root.children.length === 1 ? root.firstElementChild : root;
    const kids = [...box.children].filter((e) => e.offsetHeight && !e.matches('[aria-hidden="true"]') && !e.classList.contains('af-dock')).slice(0, 10);
    kids.forEach((e, i) => {
      const head = /^(H1|H2|P|HEADER)$/.test(e.tagName);
      const a = e.animate(head
        ? [{ transform: 'translateY(12px) scale(1.14)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }]
        : [{ transform: 'translateY(46px) scale(.9)', opacity: 0 }, { opacity: 1, offset: 0.14 }, { transform: 'none', opacity: 1 }],
      { duration: head ? 450 : 620, delay: 120 + GAP[i], easing: head ? OUT : spring, fill: 'backwards' });
      a.onfinish = () => a.cancel();
    });
  }

  // ستارة تعبر من اليمين لليسار بلون اللعبة ونقشها
  function wipe() {
    if (reduced()) return;
    const w = document.createElement('div'); w.className = 'af-wipe'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = '<i></i><i></i>';
    document.body.append(w); setTimeout(() => w.remove(), 760);
  }

  // ---------- مراقبة الشاشات ----------
  const OWN_MOTION = !!(me && me.dataset.motion === 'own');
  if (OWN_MOTION) document.documentElement.classList.add('af-own');
  let first = true, wake = null;
  const isSetup = (id) => /setup|intro|home|join|lobby/.test(id || '');
  async function awake(on) {
    try {
      if (on && !wake && navigator.wakeLock && !document.hidden) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
      else if (!on && wake) { wake.release(); wake = null; }
    } catch { wake = null; }
  }
  const playing = () => { const a = document.querySelector('.screen.active'); return !!a && !isSetup(a.id); };
  function onScreen(s, prev) {
    if (!first) { cue('move'); wipe(); if (!OWN_MOTION) enter(s); }
    first = false;
    if (prev !== undefined) document.body.classList.toggle('af-playing', !isSetup(s.id));
    awake(!isSetup(s.id));
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && playing()) awake(true); });

  function boot() {
    const scr = [...document.querySelectorAll('.screen')];
    if (scr.length) {
      let cur = scr.find((s) => s.classList.contains('active'));
      if (cur) { if (!OWN_MOTION) enter(cur); first = false; document.body.classList.toggle('af-playing', !isSetup(cur.id)); awake(!isSetup(cur.id)); }
      const mo = new MutationObserver(() => {
        const n = scr.find((s) => s.classList.contains('active'));
        if (n && n !== cur) { cur = n; onScreen(n, true); }
      });
      scr.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));
    }
    // زر البدء يلصق أسفل الشاشة حتى توصلون له، وتحته تدرّج يخفي ما خلفه
    document.querySelectorAll('.setup > #startBtn, .setup > .setup-actions, .setup > #createBtn, .intro > #toSetupBtn').forEach((b) => {
      if (b.classList.contains('setup-actions') && !b.closest('#screen-setup')) return;
      const d = document.createElement('div'); d.className = 'af-dock'; b.replaceWith(d); d.append(b);
    });
    foldThemes(); foldCards();
  }

  // ---------- الإعدادات الثانوية مطوية، والقيم الأصلية جاهزة ----------
  // data-fold على البطاقة: يبقى عنوانها ويُطوى ما تحته. data-fold-from على حقل: يُطوى هو وما بعده باسم «إعدادات أكثر»
  function foldCards() {
    document.querySelectorAll('[data-fold], [data-fold-from]').forEach((el) => {
      const d = document.createElement('details'), s = document.createElement('summary'), b = document.createElement('div');
      d.className = 'af-more'; b.className = 'af-more-b';
      if (el.dataset.fold != null) {
        const head = el.firstElementChild, h = head.matches('h2') ? head : head.querySelector('h2');
        s.append(h); s.insertAdjacentHTML('beforeend', `<small>${el.dataset.fold}</small>`);
        if (head !== h) head.remove();
        b.append(...el.children); d.append(s, b); el.append(d);
      } else {
        s.innerHTML = `<b>إعدادات أكثر</b><small>${el.dataset.foldFrom}</small>`;
        const rest = [el]; while (rest[rest.length - 1].nextElementSibling) rest.push(rest[rest.length - 1].nextElementSibling);
        el.before(d); b.append(...rest); d.append(s, b); d.classList.add('from');
      }
      s.insertAdjacentHTML('beforeend', '<i class="aq-chev" aria-hidden="true"></i>');
      s.addEventListener('click', () => cue(d.open ? 'close' : 'open'));
    });
  }

  // ---------- مبدّل الألوان على الجوال: دائرة واحدة تفتح الباقي ----------
  function foldThemes() {
    const sw = document.querySelector('.topbar .theme-switch, header .theme-switch');
    if (!sw || sw.children.length < 3) return;
    sw.classList.add('af-fold');
    sw.addEventListener('click', (e) => {
      if (!matchMedia('(max-width:560px)').matches) return;
      if (!sw.classList.contains('open')) { e.stopPropagation(); e.preventDefault(); sw.classList.add('open'); cue('open'); } else setTimeout(() => sw.classList.remove('open'), 180);
    }, true);
    document.addEventListener('pointerdown', (e) => { if (!sw.contains(e.target)) sw.classList.remove('open'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  return { play, cue, enter, wipe, spring, soundOn, reduced, load };
})();
