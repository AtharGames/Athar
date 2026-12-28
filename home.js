/* =========================================================
   الصفحة الرئيسية: الثيمات، الشرائح والمسرح، الجملة، الرمز، وآخر ما لعبتوا
   (لحظات المسرح في assets/home/stage.js)
   ========================================================= */
(() => {
  'use strict';
  const THEMES = ['light', 'navy', 'blue'];
  const dots = [...document.querySelectorAll('.theme-dot')];

  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'light';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    dots.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
  }

  dots.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
  setTheme(document.documentElement.dataset.theme);
})();

/* زر حساب أثَر في الشريط العلوي */
if (window.AtharAccount) window.AtharAccount.mount(document.getElementById('accountSlot'));

/* الشرائح: على شاشة العرض المرور عليها يبدّل المسرح لها */
(() => {
  'use strict';
  const cards = [...document.querySelectorAll('a.game-card')], stage = document.getElementById('stage'), S = window.AtharStage;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width:900px)');
  // الجوال ما فيه مرور بالمؤشر: لما يقف التمرير تتحرك رسمة الشريحة اللي في وسط الشاشة، وحدة في كل مرة
  if (!calm) {
    let w = 0, old = null;
    addEventListener('scroll', () => { clearTimeout(w); w = setTimeout(() => {
      if (wide.matches) return; const el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.5), c = el && el.closest('a.game-card'); if (!c || c === old) return;
      if (old) old.classList.remove('seen'); old = c; c.classList.add('seen'); setTimeout(() => c.classList.remove('seen'), 1500);
    }, 260); }, { passive: true });
  }
  if (!S) return;
  let t = 0; const later = (c, ms) => { clearTimeout(t); t = setTimeout(() => S.show(c.getAttribute('href').replace('/', '')), ms); };
  cards.forEach((c) => {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && wide.matches) later(c, 130); });
    c.addEventListener('pointerleave', () => clearTimeout(t));
    c.addEventListener('focus', () => { if (wide.matches && c.matches(':focus-visible')) later(c, 130); });
  });
  const mark = (id) => cards.forEach((c) => c.classList.toggle('on', wide.matches && c.getAttribute('href') === `${id}/`));
  stage.addEventListener('stage', (e) => mark(e.detail)); wide.addEventListener('change', () => mark(S.id)); mark(S.id);
})();

/* الجملة: «حنّا ستة، معنا شاشة وحدة، ونبغى شي خفيف». الأنسب يطلع أول قسمه، والباقي يخفت ولا يختفي.
   العدد من data-n المكتوب على الشريحة، والأجهزة من القسم (وdata-on="both" لما يصلح للاثنين)، والمزاج من data-k */
(() => {
  'use strict';
  const box = document.getElementById('say'); if (!box) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, sel = ['sayN', 'sayD', 'sayK'].map((i) => document.getElementById(i)), out = document.getElementById('sayOut'), hint = out.textContent;
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]), en = (t) => t.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632);
  const games = [...document.querySelectorAll('.g-host a.game-card, .g-phones a.game-card')].map((el, i) => {
    const n = en(el.dataset.n || ''), r = n.match(/(\d+)–(\d+)/), team = /فرق|مجموعات|فريقان/.test(n);
    return { el, i, sec: el.closest('.g-host') ? 'host' : 'phones', both: el.dataset.on === 'both', k: (el.dataset.k || '').split(' '), team, min: r ? +r[1] : /فريقان/.test(n) ? 2 : 0, max: r ? +r[2] : /فريقان/.test(n) ? 2 : Infinity };
  });
  function fits(g, n, d, k) {
    if (k && !g.k.includes(k)) return false;
    if (d && g.sec !== d && !g.both) return false;
    if (!n || g.max === Infinity) return true;
    const v = +n.slice(1);
    if (n[0] === 't') return g.team && v >= g.min && v <= g.max;
    return g.team ? v >= g.min : v >= g.min && v <= g.max; // الأشخاص يتوزعون على فرق، فيكفي شخص لكل فريق
  }
  const roll = (s) => { const w = s.closest('.word'), t = s.selectedOptions[0].textContent; w.querySelectorAll('.out').forEach((x) => x.remove()); const o = w.querySelector('.w-t'); if (calm) { o.textContent = t; return; } const n = document.createElement('span'); n.className = 'w-t in'; n.textContent = t; o.className = 'out'; o.after(n); setTimeout(() => o.remove(), 340); };
  let tidy = 0, frame = 0;
  function sort() {
    const [n, d, k] = sel.map((s) => s.value), on = !!(n || d || k), near = (r) => r.bottom > 0 && r.top < innerHeight;
    games.forEach((g) => { g.ok = fits(g, n, d, k); });
    const c = games.filter((g) => g.ok).length;
    out.textContent = !on ? hint : c === 0 ? 'ما فيه لعبة تجمعها كلها. غيّروا كلمة، والباقي قدّامكم.' : c === 1 ? 'لعبة وحدة تناسبكم، وهي فوق.' : c === 2 ? 'لعبتين تناسبكم، وتلقونها أول القسم.' : `${ar(c)} ${c < 11 ? 'ألعاب' : 'لعبة'} تناسبكم، وتلقونها أول كل قسم.`;
    // على ثلاثة إطارات حتى ما يعلّق الجوال: تخفت، ثم تترتّب وتنساب، ثم ينتقل ترتيب الصفحة نفسه وقت الفراغ
    games.forEach((g) => g.el.classList.toggle('dim', !g.ok));
    clearTimeout(tidy); cancelAnimationFrame(frame); frame = requestAnimationFrame(() => {
      const at = calm ? null : games.map((g) => g.el.getBoundingClientRect()), jobs = [];
      // order يرتّبها فورًا بلا إعادة بناء الرسوم، وبعده يتبعه ترتيب العناصر حتى يقرأها القارئ الآلي ولوحة المفاتيح بالترتيب نفسه
      ['host', 'phones'].forEach((s) => { const l = games.filter((g) => g.sec === s).sort((x, y) => y.ok - x.ok || x.i - y.i), p = l[0].el.parentNode; l.forEach((g, i) => { g.el.style.order = i; jobs.push(() => { if (p.children[i] !== g.el) p.insertBefore(g.el, p.children[i]); }); }); });
      if (at) { const mv = games.map((g, i) => ({ g, a: at[i], b: g.el.getBoundingClientRect() })).filter((m) => (near(m.a) || near(m.b)) && (Math.abs(m.a.top - m.b.top) > 1 || Math.abs(m.a.left - m.b.left) > 1)); mv.forEach((m) => m.g.el.animate([{ transform: `translate(${m.a.left - m.b.left}px,${m.a.top - m.b.top}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' })); }
      const next = () => { const j = jobs.shift(); if (!j) return; j(); tidy = setTimeout(next, 16); }; tidy = setTimeout(next, 700);
    });
  }
  sel.forEach((s) => s.addEventListener('change', () => { roll(s); requestAnimationFrame(() => requestAnimationFrame(sort)); }));
  // المتصفح يتذكر الاختيار عند الرجوع من لعبة، ويعيده بعد تحميل الصفحة لا قبله
  const sync = () => { let off = false; sel.forEach((s) => { const w = s.closest('.word').querySelector('.w-t'), v = s.selectedOptions[0].textContent; if (w.textContent !== v) { w.textContent = v; off = true; } }); if (off) sort(); };
  sync(); addEventListener('pageshow', sync); addEventListener('load', () => setTimeout(sync, 60));

  // «اختر لنا لعبة»: من اللي يناسب الجملة، والمسرح يكشفها
  const btn = document.getElementById('luckyBtn'), S = window.AtharStage; let last = null;
  if (btn) btn.addEventListener('click', async () => {
    const ok = games.filter((g) => g.ok !== false), pool = (ok.length ? ok : games).filter((g, _, l) => l.length === 1 || g !== last), g = pool[Math.floor(Math.random() * pool.length)]; last = g; const id = g.el.getAttribute('href').replace('/', '');
    if (matchMedia('(max-width:899px)').matches) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    else g.el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    games.forEach((x) => x.el.classList.remove('won')); g.el.classList.add('won'); setTimeout(() => g.el.classList.remove('won'), 2400);
    if (S) { await S.show(id, { dots: true, from: btn }); const st = document.querySelector('.stage'), n = st.querySelector('.next'); if (n && !st.querySelector('[data-go]')) { const go = document.createElement('a'); go.className = 'next'; go.dataset.go = id; go.href = `${id}/`; go.textContent = 'يلا نلعب'; n.replaceWith(go); } const a = st.querySelector('[data-go]'); if (a) a.focus({ preventScroll: true }); }
    if (window.AtharSound) window.AtharSound.chirp(0, 3200);
  });
})();

/* «عندي رمز»: نفس روابط الدعوة الموجودة. الأرقام الخمسة مشتركة بين أربع ألعاب فنسأل عن اللعبة، وخبصة رمزها أربعة حروف */
(() => {
  'use strict';
  const btn = document.getElementById('codeBtn'), box = document.getElementById('codeBox'), inp = document.getElementById('codeIn'), msg = document.getElementById('codeMsg'), go = document.getElementById('codeGo'), kind = document.getElementById('codeKind'); if (!btn || !box) return;
  const GO = [['segal', 'segal/play.html?r='], ['lamma', 'lamma/?r='], ['buzzer', 'buzzer/play.html?r='], ['huroof', 'huroof/play.html?r=']];
  const AR = 'بدرسصطعفقكلمنهوي', EN = 'abcdefghijklmnop'; // حروف رموز خبصة كما في khabsa/app.js
  let letters = false;
  const digits = (t) => t.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776).replace(/\D/g, '');
  const khabsa = (t) => { const k = [...t.replace(/[\s\u0640\u064B-\u065F]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و')].map((c) => EN[AR.indexOf(c)] || '?').join(''); return /^[a-p]{4}$/.test(k) ? k : ''; };
  const link = (id, href) => { const c = document.querySelector(`a.game-card[href="${id}/"]`), a = document.createElement('a'), art = c.querySelector('.game-art').cloneNode(true); a.href = href; a.append(art, c.querySelector('h2').textContent); return a; };
  const ask = letters => (letters ? 'أربعة حروف عربية، وندخلكم خبصة.' : 'خمسة أرقام، وبعدها نسألكم عن اللعبة.');
  function read() {
    const code = letters ? khabsa(inp.value) : digits(inp.value), ok = letters ? !!code : code.length === 5; go.hidden = !ok; go.replaceChildren();
    if (!ok) { msg.textContent = /[a-z]/i.test(inp.value) ? 'الرمز الإنجليزي للأسطول البحري أو مسرح الجريمة: افتحوا اللعبة من القائمة واكتبوه فيها.' : ask(letters); return false; }
    go.classList.toggle('one', letters); if (letters) { go.append(link('khabsa', `khabsa/?g=${code}`)); msg.textContent = 'تمام! المسوا خبصة وادخلوا.'; } else { GO.forEach(([id, u]) => go.append(link(id, u + code))); msg.textContent = 'أي لعبة على الشاشة؟'; }
    return true;
  }
  btn.addEventListener('click', () => { const open = box.hidden; box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) inp.focus(); });
  inp.addEventListener('input', read);
  kind.addEventListener('click', () => { letters = !letters; inp.value = ''; inp.inputMode = letters ? 'text' : 'numeric'; inp.maxLength = letters ? 8 : 5; inp.placeholder = letters ? '٤ حروف' : '٥ أرقام'; kind.textContent = letters ? 'رمزي أرقام' : 'رمزي حروف'; read(); inp.focus(); });
  box.addEventListener('submit', (e) => { e.preventDefault(); if (read()) { const a = go.querySelector('a'); if (letters) a.click(); else a.focus(); } else msg.textContent = letters ? 'الرمز ناقص أو فيه حرف غلط، راجعوه.' : `الرمز خمسة أرقام، وكتبتوا ${String(digits(inp.value).length).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])}.`; });
})();

/* مؤشر القسم: يتلوّن رابط القسم اللي أنتم فيه */
(() => {
  'use strict';
  const links = [...document.querySelectorAll('.jump a')], secs = links.map((a) => document.querySelector(a.getAttribute('href')).closest('.games-group'));
  if (!('IntersectionObserver' in window)) return;
  const seen = new Map(), mark = () => { let at = -1; secs.forEach((s, i) => { if (seen.get(s)) at = i; }); links.forEach((a, i) => { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
  const io = new IntersectionObserver((es) => { es.forEach((e) => seen.set(e.target, e.isIntersecting)); mark(); }, { rootMargin: '-22% 0px -77% 0px' }); secs.forEach((s) => io.observe(s));
})();

/* آخر ما لعبتوا على هذا الجهاز: أربع ألعاب، الأحدث أولًا */
(() => {
  'use strict';
  const KEY = 'athar-recent', box = document.getElementById('recent'); if (!box) return;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const cardOf = (id) => /^[a-z]+$/.test(id) && document.querySelector(`a.game-card[href="${id}/"]`);
  document.addEventListener('click', (e) => {
    const c = e.target.closest('a.game-card, .recent-row a, .stage a[data-go]'); if (!c) return;
    const id = c.getAttribute('href').replace('/', '');
    try { localStorage.setItem(KEY, JSON.stringify([id, ...read().filter((x) => x !== id)].slice(0, 4))); } catch { /* تجاهل */ }
  });
  function draw() {
    const row = box.querySelector('.recent-row'); row.replaceChildren();
    read().forEach((id) => {
      const c = cardOf(id); if (!c) return;
      const a = document.createElement('a'), n = document.createElement('span'), art = c.querySelector('.game-art').cloneNode(true);
      // المعرّفات داخل الرسمة ما تتكرر في الصفحة
      art.querySelectorAll('[id]').forEach((x) => { const o = x.id; x.id = 'r-' + o; art.querySelectorAll(`[clip-path="url(#${o})"]`).forEach((y) => y.setAttribute('clip-path', `url(#r-${o})`)); });
      a.href = c.getAttribute('href'); n.textContent = c.querySelector('h2').textContent; a.append(n, art); row.append(a);
    });
    box.hidden = !row.children.length;
  }
  draw(); addEventListener('pageshow', (e) => { if (e.persisted) draw(); });
})();
