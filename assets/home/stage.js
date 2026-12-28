/* =========================================================
   مسرح الرئيسية: لحظة ملعوبة من لعبة
   - BITES: خمس لحظات ملعوبة. كل لحظة دالة (w, api) تبني عالمها عند الحاجة وتنتهي بنتيجة وزر يفتح اللعبة.
   - بقية الألعاب: رسمتها من بطاقتها في القائمة ووصفها (artWorld)، فلا يتكرر رسم في مكانين.
   - المؤقتات كلها عبر api.later حتى تتوقف وحدها إذا تبدّل العالم أو خرج المسرح من الشاشة.
   إضافة لحظة: أضف دالة في BITES باسم مجلد اللعبة، وتنسيقها في stage.css.
   ========================================================= */
window.AtharStage = (() => {
  'use strict';
  const stage = document.getElementById('stage'); if (!stage) return null;
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, F = window.AtharFeel;
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫'), rnd = (n) => Math.floor(Math.random() * n), pick = (a) => a[rnd(a.length)];
  const mix = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const snd = (n, vol = 0.6) => { if (F) F.play(n, { vol }); };
  const cardOf = (id) => document.querySelector(`a.game-card[href="${id}/"]`);
  const infoOf = (id) => { const c = cardOf(id); return { id, name: $('h2', c).textContent, n: $('.n', c).textContent, hook: $('.hook', c).textContent, full: $('.full', c).textContent, wb: c.style.getPropertyValue('--wb'), wi: c.style.getPropertyValue('--wi'), art: $('.game-art', c) }; };
  let cur = null, uid = 0;

  /* ---------- أدوات اللحظة ---------- */
  function apiFor(w, g) {
    const ids = new Set(), a = { alive: true, g,
      later(fn, ms) { const t = setTimeout(() => { ids.delete(t); if (a.alive) fn(); }, ms); ids.add(t); return t; },
      wait: (ms) => new Promise((r) => a.later(r, calm ? 0 : ms)),
      clear() { ids.forEach(clearTimeout); ids.clear(); },
      say(t, big) { const l = $('.line', w); l.textContent = t; l.classList.toggle('big', !!big); l.classList.remove('pop'); void l.offsetWidth; l.classList.add('pop'); },
      foot(h) { $('.foot-b', w).innerHTML = h; },
      // النتيجة: زر يفتح اللعبة، وزر يعيد اللحظة
      end(again = 'ثاني مرة') { a.foot(`<a class="btn" data-go="${g.id}" href="${g.id}/">كمّلوها مع الشباب</a><button type="button" class="btn ghost" data-again>${again}</button>`); $('[data-again]', w).onclick = () => { a.clear(); fill(w, g, true); }; },
      stop() { a.alive = false; a.clear(); }
    };
    return a;
  }
  const frame = (g, line) => `<div class="cap"><div class="t"><b class="${g.name.length > 11 ? 'lg' : ''}">${g.name}</b><small>${g.n}</small></div><button type="button" class="next" data-next>لعبة ثانية</button><p class="line" role="status">${line}</p></div><div class="play"></div><div class="foot-b"></div>`;

  /* ---------- الظرف السري: القرار نفسه الذي في اللعبة، ونسبها: ٦٠٪ زيادة، والمشاور يصدق في ثلثي المرات ---------- */
  function zarf(w, api) {
    const seal = Nawer.wax, box = $('.play', w), rack = (c) => `<div class="rack ${c}">${[0, 1, 1, 0].map((v) => `<i>${Nawer.env(v)}</i>`).join('')}</div>`;
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = `${rack('r')}${rack('l')}<div class="nawer">${Nawer.scene()}</div><div class="env-big"><span class="b-back"><svg viewBox="0 0 300 190"><path d="M8 2H292Q298 2 298 8V182Q298 188 292 188H8Q2 188 2 182V8Q2 2 8 2Z"/></svg></span><span class="b-clip"><span class="b-letter"><span class="val"></span><span class="ft">نقطة</span></span></span><span class="b-front"><svg viewBox="0 0 300 190"><path d="M2 8L150 116L298 8V182Q298 188 292 188H8Q2 188 2 182Z"/><path class="fold" d="M6 185L116 92M294 185L184 92"/></svg></span><span class="b-flap"><svg viewBox="0 0 300 190"><path d="M6 2H294Q299 4 295 9L158 122Q150 128 142 122L5 9Q1 4 6 2Z"/></svg></span><span class="b-seal"><svg viewBox="0 0 300 190"><defs><clipPath id="hzL"><path d="M-10 -10H34L25 20L38 34L28 72H-10Z"/></clipPath><clipPath id="hzR"><path d="M80 -10H34L25 20L38 34L28 72H80Z"/></clipPath></defs><g transform="translate(106 66) scale(1.4)"><g class="sg"><g class="sl"><g clip-path="url(#hzL)">${seal}</g></g><g class="sr"><g clip-path="url(#hzR)">${seal}</g></g><path class="crk" d="M34 -2L25 20L38 34L28 64"/></g></g></svg></span></div>`;
    const e = { v: pick([100, 150, 200, 250, 300]), plus: Math.random() < 0.6, lie: Math.random() < 1 / 3 }, dir = e.plus !== e.lie ? 'take' : 'give', nw = $('.nawer', w), big = $('.env-big', w);
    api.say(pick(Nawer.LINES[dir].filter((x) => x.length < 30))); nw.classList.add('is-talk');
    api.foot('<button type="button" class="btn take">ناخذه</button><button type="button" class="btn give">نعطيه الخصم</button>');
    const choose = async (take) => {
      api.foot(''); const L = $('.b-letter', big), ok = e.plus === take; L.classList.toggle('k-minus', !e.plus); $('.val', L).textContent = (e.plus ? '+' : '−') + ar(e.v);
      snd('stamp'); big.classList.add('c1'); await api.wait(280); big.classList.add('c2'); await api.wait(240); big.classList.add('open'); snd('page'); await api.wait(220); big.classList.add('out'); await api.wait(520);
      nw.classList.remove('is-talk'); nw.classList.add(e.lie ? 'is-sly' : 'is-ok');
      const who = e.lie ? 'ناورت شوي!' : 'قلت لكم!';
      api.say(take ? (ok ? `كفو! \u2066+${ar(e.v)}\u2069 لكم. ${who}` : `أفا! راحت عليكم. ${who}`) : (ok ? `ورّطتوا الخصم! ${who}` : `يا ساتر! عطيتوه الخصم. ${who}`)); api.end('ظرف ثاني');
    };
    $('.take', w).onclick = () => choose(true); $('.give', w).onclick = () => choose(false);
  }

  /* ---------- حروف: خلية وحدة تكمل الطريق ---------- */
  function hex(w, api) {
    const s = $('svg', api.g.art).cloneNode(true), box = document.createElement('div'); box.className = 'hive'; s.setAttribute('viewBox', '24 -2 112 94'); $$('.ed', s).forEach((x) => x.remove()); box.append(s); $('.play', w).append(box);
    api.say('أي خلية تكمّل طريقكم من فوق لتحت؟'); api.foot('<span class="side"><i style="--sc:#2FB51D"></i>أنتم</span><span class="side"><i style="--sc:#FF7A1F"></i>الخصم</span>');
    const all = $$('.hc', s), free = all.filter((c) => !c.matches('.g,.o')), WIN = [22, 23]; let tries = 2, over = false;
    s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'لوحة الحروف');
    free.forEach((c, i) => { c.setAttribute('role', 'button'); c.setAttribute('tabindex', i ? -1 : 0); c.setAttribute('aria-label', `خلية ${$('text', c).textContent}`); });
    const go = (c) => {
      if (over || !free.includes(c) || c.matches('.g,.o')) return; const i = all.indexOf(c); c.classList.add('g', 'flip'); snd('deal'); tries--;
      if (WIN.includes(i)) { over = true; api.later(() => { [2, 7, 12, 17, i].forEach((k, n) => { all[k].classList.remove('flip'); all[k].style.setProperty('--p', n); all[k].classList.add('win'); }); api.say('كفو! ربطتوها من فوق لتحت', true); api.end(); }, calm ? 0 : 360); return; }
      if (tries) { api.say('قريبة! باقي لكم محاولة'); return; }
      over = true; api.later(() => { WIN.forEach((k) => all[k].classList.add('o', 'flip')); api.say('أفا! الخصم سدّ عليكم الطريق', true); api.end(); }, calm ? 0 : 360);
    };
    s.addEventListener('click', (e) => { const c = e.target.closest('.hc'); if (c) go(c); });
    s.addEventListener('keydown', (e) => { const c = e.target.closest('.hc'); if (!c) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(c); return; } const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); const n = free[(free.indexOf(c) + d + free.length) % free.length]; c.setAttribute('tabindex', -1); n.setAttribute('tabindex', 0); n.focus(); });
  }

  /* ---------- جرس أثَر: أسرع إصبع ---------- */
  function buzzer(w, api) {
    $('.play', w).innerHTML = '<div class="ms" aria-hidden="true"></div><button type="button" class="bell" aria-label="الجرس"><svg viewBox="8 40 144 112" aria-hidden="true"><ellipse cx="80" cy="132" rx="70" ry="15" fill="#06183F"/><g class="dome"><path d="M16 128a64 60 0 0 1 128 0q0 9-64 9t-64-9z" fill="#5CC2F5"/><path d="M38 96a46 40 0 0 1 30-26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/><rect x="70" y="56" width="20" height="16" rx="6" fill="#BFE3FC"/></g></svg></button>';
    api.say('كم سرعة إصبعكم؟ اضغطوا الجرس للتجهيز'); let st = 'idle', at = 0; const bell = $('.bell', w), ms = $('.ms', w);
    const press = () => {
      if (st === 'idle') { st = 'arm'; ms.textContent = ''; bell.classList.remove('low'); api.foot(''); api.say('استنّوا… وأول ما تحمرّ اضغطوا!'); api.later(() => { st = 'red'; w.classList.add('now'); api.say('اضغطوا الحين!', true); requestAnimationFrame(() => { at = performance.now(); }); api.later(() => { st = 'idle'; w.classList.remove('now'); api.say('وين رحتوا؟ اضغطوا ونعيدها'); }, 4000); }, 1100 + rnd(1700)); }
      else if (st === 'arm') { api.clear(); st = 'idle'; api.say('بدري! اضغطوا ونعيدها', true); }
      else { const s = Math.max(1, performance.now() - at) / 1000; api.clear(); st = 'idle'; w.classList.remove('now'); snd('cup', 0.8); bell.classList.add('low'); ms.innerHTML = `${ar(s.toFixed(2))} <small>ثانية</small>`; api.say(s < 0.3 ? 'يا ساتر! مين يكسرها؟' : s < 0.5 ? `${ar(s.toFixed(2))} ثانية. مين أسرع منكم؟` : 'معليش، الجايات أسرع', true); api.end(); }
    };
    bell.addEventListener('pointerdown', (e) => { if (e.button) return; press(); }); bell.addEventListener('click', (e) => { if (e.detail === 0) press(); });
    api.pause = () => { if (st !== 'idle') { api.clear(); st = 'idle'; w.classList.remove('now'); api.say('كم سرعة إصبعكم؟ اضغطوا الجرس للتجهيز'); } };
  }

  /* ---------- سِجَال: المس المختلف ---------- */
  const SHAPE = { arrow: 'M4 15H20V6L37 20L20 34V25H4Z', star: 'M20 3l5 11 12 1.500-9 8.500 2.500 12L20 30 9.500 36 12 24 3 15.500 15 14z', dia: 'M20 3L37 20L20 37L3 20Z', drop: 'M20 3Q34 20 32 27A12.500 12.500 0 0 1 8 27Q6 20 20 3Z' };
  function segal(w, api) {
    const box = document.createElement('div'); box.className = 'odd wait'; $('.play', w).append(box); api.say('تطلع تسعة أشكال، والمسوا المختلف بسرعة');
    const way = pick(['turn', 'shade', 'shape']), base = way === 'turn' ? pick(['arrow', 'drop']) : pick(['arrow', 'star', 'dia', 'drop']), hue = pick([['#FF8A5B', '#FFC94A'], ['#3ED0DE', '#8FF0A8'], ['#FFC94A', '#FF8A5B']]), other = way === 'shape' ? pick(Object.keys(SHAPE).filter((k) => k !== base)) : base, turn = base === 'arrow' ? 180 : 90, odd = rnd(9);
    box.innerHTML = Array.from({ length: 9 }, (_, i) => { const x = i === odd; return `<button type="button" disabled aria-label="${x ? 'شكل مختلف' : 'شكل'} ${ar(i + 1)}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${SHAPE[x ? other : base]}" fill="${x && way === 'shade' ? hue[1] : hue[0]}"${x && way === 'turn' ? ` transform="rotate(${turn} 20 20)"` : ''}/></svg></button>`; }).join('');
    const reset = () => { api.foot('<button type="button" class="btn wide" data-start>جاهزين؟ يلا!</button>'); $('[data-start]', w).onclick = start; }; let at = 0;
    const start = () => { api.foot(''); api.say('ركّزوا…'); api.later(() => { box.classList.remove('wait'); $$('button', box).forEach((b) => { b.disabled = false; }); snd('deal'); api.say('وين المختلف؟', true); requestAnimationFrame(() => { at = performance.now(); }); }, 500 + rnd(500)); };
    box.onclick = (e) => { const b = e.target.closest('button'); if (!b || !at) return; const i = $$('button', box).indexOf(b); if (i !== odd) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); api.say('مو هذي! ركّزوا'); return; } const s = (performance.now() - at) / 1000; at = 0; b.classList.add('yes'); box.classList.add('done'); $$('button', box).forEach((x) => { x.disabled = true; }); snd('stamp'); api.say(`${ar(s.toFixed(2))} ثانية! ${s < 1 ? 'ضربة معلّم' : s < 2 ? 'مين يكسرها؟' : 'سخّنّا… نعيدها؟'}`, true); api.end(); };
    api.pause = () => { if (!at && box.classList.contains('wait')) { api.clear(); reset(); } }; reset();
  }

  /* ---------- حقل الألغام: ثلاث حفرات، بنسب اللعبة وقيمها (١٤ زيادة، ١٠ خصم، ٦ قنابل لكل ٣٠) ---------- */
  function mines(w, api) {
    const V = [100, 125, 150, 175, 200], deck = mix([...Array(4).fill('gain'), ...Array(3).fill('loss'), ...Array(2).fill('bomb')]); let us = 0, them = 200, left = 3; const f = document.createElement('div'); f.className = 'field'; const sg = (n) => `\u2066${n < 0 ? '−' : ''}${ar(Math.abs(n))}\u2069`; // الإشارة تبقى قبل الرقم داخل النص العربي
    f.innerHTML = deck.map((_, i) => `<button type="button" aria-label="مربع ${ar(i + 1)}">${ar(i + 1)}</button>`).join(''); $('.play', w).append(f); api.say('عندكم ثلاث حفرات. اغلبوا الخصم!'); const score = () => api.foot(`<span class="side"><i style="--sc:#2FCB8E"></i>أنتم <strong><bdi dir="ltr">${sg(us)}</bdi></strong></span><span class="side"><i style="--sc:#FF6B57"></i>الخصم <strong><bdi dir="ltr">${sg(them)}</bdi></strong></span>`); score();
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled || !left) return; const k = deck[$$('button', f).indexOf(b)], v = pick(V); left--; b.disabled = true; b.dataset.v = k; snd('dig', 0.7);
      if (k === 'bomb') { them -= 300; b.innerHTML = '<svg viewBox="0 0 40 34" aria-hidden="true"><circle cx="18" cy="21" r="12" fill="#5A4B3A"/><path d="M26 11q3-6 9-5" fill="none" stroke="#C99A55" stroke-width="3"/><circle cx="35" cy="6" r="4" fill="#FFD34D"/></svg>قنبلة'; f.classList.remove('boom'); void f.offsetWidth; f.classList.add('boom'); snd('thud', 0.9); } else { us += k === 'gain' ? v : -v; b.innerHTML = `<bdi dir="ltr">${k === 'gain' ? '+' : '−'}${ar(v)}</bdi>`; }
      if (left) { score(); api.say(`${k === 'bomb' ? 'بوم! طارت ٣٠٠ من الخصم' : k === 'gain' ? 'كفو! زادت نقاطكم' : 'أفا! خصم'}. باقي ${left === 2 ? 'حفرتين' : 'حفرة'}`); return; }
      f.classList.add('done'); $$('button', f).forEach((x) => { x.disabled = true; }); api.say(us > them ? `كفو! غلبتوهم ${sg(us)} مقابل ${sg(them)}` : us < them ? `أفا! غلبوكم ${sg(them)} مقابل ${sg(us)}` : 'راس براس! ما أحد غلب أحد', true); api.end();
    };
  }
  const BITES = { zarf, hex, buzzer, segal, mines };

  /* ---------- بقية الألعاب: الرسمة الأصلية بإطار يناسب المسرح، والوصف كاملًا على شاشة العرض ---------- */
  const VB = { bayniyat: '0 0 160 120', hibr: '0 0 160 90', telephone: '-10 0 240 184', snakes: '22 -2 116 94', qafla: '30 0 100 100', sahm: '10 -4 140 96', haraj: '0 0 160 90', sak: '14 -2 132 94', maarek: '10 0 140 90', beijing: '18 -2 124 94', khabsa: '10 0 140 90', huroof: '16 0 132 90', fleet: '4 4 148 82', crime: '10 -2 140 94' };
  function artWorld(w, g) {
    w.classList.add('w-art', 'seen'); w.innerHTML = frame(g, g.hook); const a = g.art.cloneNode(true), s = $(':scope > svg', a), k = ++uid;
    $$('[id]', a).forEach((x) => { const o = x.id, n = `${o}-s${k}`; x.id = n; $$('*', a).forEach((y) => ['fill', 'clip-path', 'stroke'].forEach((t) => { if (y.getAttribute(t) === `url(#${o})`) y.setAttribute(t, `url(#${n})`); })); });
    if (s && VB[g.id]) { s.setAttribute('viewBox', VB[g.id]); s.setAttribute('preserveAspectRatio', 'xMidYMid meet'); } $$('img', a).forEach((i) => { i.loading = 'eager'; });
    $('.play', w).append(a); $('.cap', w).insertAdjacentHTML('beforeend', '<p class="full"></p>'); $('.full', w).textContent = g.full;
    $('.foot-b', w).innerHTML = `<a class="btn wide" data-go="${g.id}" href="${g.id}/">يلا نلعب</a>`;
  }

  /* ---------- البناء والتبديل ---------- */
  const need = { zarf: 'zarf/nawer.js' }, got = {};
  const load = (id) => (need[id] && !window.Nawer ? got[id] || (got[id] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = need[id]; s.onload = ok; s.onerror = no; document.head.append(s); })) : null);
  function fill(w, g, again) { if (w.api) w.api.stop(); const had = w.contains(document.activeElement); w.className = `world w-${g.id}`; w.innerHTML = frame(g, ''); w.api = apiFor(w, g); BITES[g.id](w, w.api); if (again && had) { const b = $('.foot-b button, .play button:not(:disabled), .play [tabindex="0"]', w); if (b) b.focus({ preventScroll: true }); } }
  function build(id) { const g = infoOf(id), w = document.createElement('div'); w.dataset.id = id; w.className = `world w-${id}`; w.style.cssText = `--wb:${g.wb};--wi:${g.wi}`; if (BITES[id]) fill(w, g); else artWorld(w, g); return w; }
  function put(w) { if (cur) { if (cur.api) cur.api.stop(); cur.remove(); } cur = w; stage.append(w); stage.dispatchEvent(new CustomEvent('stage', { detail: w.dataset.id })); }

  // نقاط الشعار الثلاث: تطير من زر «لعبة ثانية»، تكبر حتى تغطي، يتبدّل العالم تحتها، ثم ترجع لمكانها في الشعار (٠٫٥٦ ثانية)
  const COL = ['#2FCB8E', '#FF6B57', '#FFC233']; let busy = false;
  async function fly(id, from) {
    if (busy) return; busy = true; const W = stage.clientWidth, H = stage.clientHeight, R = stage.getBoundingClientRect(), o = from ? from.getBoundingClientRect() : { left: R.left, top: R.top, width: 0, height: 0 }, x0 = o.left + o.width / 2 - R.left, y0 = o.top + o.height / 2 - R.top;
    const u = parseFloat(getComputedStyle(document.documentElement).fontSize) * 7, need1 = ((W + H) / 2 / (u / Math.SQRT2)) * 1.08, spot = [[0.3, 0.52], [0.7, 0.52], [0.5, 0.3]], logo = document.querySelector('.brand .logo-main').offsetWidth ? '.logo-main' : '.logo-rev', L = document.querySelector('.brand ' + logo).getBoundingClientRect(), lx = L.left + L.width / 2 - R.left, ly = L.top + 6 - R.top;
    const d = COL.map((c) => { const e = document.createElement('i'); e.className = 'fly'; e.style.background = c; stage.append(e); return e; }), T = (x, y, s, r) => `translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${s})`;
    const inA = d.map((e, i) => { const [sx, sy] = spot[i]; return e.animate([{ transform: T(x0, y0, 0.05, -135), easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: T(W * sx, H * sy, 0.95, 45), offset: 0.5, easing: 'cubic-bezier(.7,0,.9,.6)' }, { transform: T(W * (i === 2 ? 0.5 : sx), H * (i === 2 ? 0.5 : sy), i === 2 ? need1 : need1 * 0.8, 45) }], { duration: 300, delay: i * 12, fill: 'both' }); });
    let w = null; const ready = Promise.resolve(load(id)).then(() => { w = build(id); }); await Promise.all([inA[2].finished, ready]).catch(() => {}); if (!w) { d.forEach((e) => e.remove()); busy = false; return; } put(w); w.classList.add('show');
    d.slice().reverse().forEach((e, i) => { stage.append(e); e.animate([{ transform: T(W / 2, H / 2, i ? need1 * 0.8 : need1, 45), easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: T(lx, ly, 0.03, 225) }], { duration: 200, delay: i * 12, fill: 'both' }).finished.then(() => e.remove(), () => e.remove()); });
    setTimeout(() => { busy = false; w.classList.remove('show'); }, 330);
  }
  async function show(id, { dots = false, from = null } = {}) { if (cur && cur.dataset.id === id && !dots) return; if (dots && !calm) { await fly(id, from); return; } if (busy) return; await Promise.resolve(load(id)).catch(() => {}); const w = build(id); put(w); if (!calm) { w.classList.add('show'); setTimeout(() => w.classList.remove('show'), 360); } }

  // الترتيب عشوائي كل زيارة، ولا يبدأ باللي بدأنا به آخر مرة
  let past = ''; try { past = localStorage.getItem('athar-bite') || ''; } catch { /* تجاهل */ }
  const order = mix(Object.keys(BITES)); if (!past) order.sort((a, b) => (b === 'zarf') - (a === 'zarf')); else if (order[0] === past) order.push(order.shift()); // أول زيارة تبدأ بالظرف: قرار واضح ومشهد مليان
  try { localStorage.setItem('athar-bite', order[0]); } catch { /* تجاهل */ }
  const step = (n, from) => { const i = cur ? order.indexOf(cur.dataset.id) : -1; return show(order[((i < 0 ? (n > 0 ? 0 : order.length - 1) : i + n) + order.length) % order.length], { dots: true, from }); };
  stage.addEventListener('click', (e) => { const b = e.target.closest('[data-next]'); if (b) step(1, b).then(() => { const n = $('.next', stage); if (n && e.detail === 0) n.focus({ preventScroll: true }); }); });

  // السحب يمين ويسار (والسحب لفوق وتحت يمرّر الصفحة)
  let sx = 0, sy = 0, dx = 0, drag = 0;
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' || busy) return; sx = e.clientX; sy = e.clientY; dx = 0; drag = 1; });
  stage.addEventListener('pointermove', (e) => { if (!drag || !cur) return; dx = e.clientX - sx; if (drag === 1) { if (Math.abs(dx) < 12) return; if (Math.abs(dx) < Math.abs(e.clientY - sy) * 1.2) { drag = 0; return; } drag = 2; try { stage.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } } cur.style.translate = `${dx * 0.4}px 0`; });
  const drop = () => { if (drag === 2 && cur) { cur.style.translate = ''; if (Math.abs(dx) > 46) { const n = dx > 0 ? 1 : -1; step(n, null); } const kill = (e) => { e.stopPropagation(); e.preventDefault(); }; stage.addEventListener('click', kill, { capture: true, once: true }); setTimeout(() => stage.removeEventListener('click', kill, true), 60); } drag = 0; };
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', () => { if (cur) cur.style.translate = ''; drag = 0; });

  // خارج الشاشة أو الصفحة مخفية: كل شيء يقف
  const rest = (on) => { stage.classList.toggle('rest', on); if (on && cur && cur.api && cur.api.pause) cur.api.pause(); };
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => rest(!e[e.length - 1].isIntersecting)).observe(stage);
  document.addEventListener('visibilitychange', () => rest(document.hidden));

  show(order[0]);
  return { show, step, order, bites: Object.keys(BITES), get id() { return cur && cur.dataset.id; } };
})();
