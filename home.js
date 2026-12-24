/* =========================================================
   الصفحة الرئيسية: الثيمات، دخول البطاقات، واختيار لعبة عشوائيًا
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

/* البطاقات تدخل بتتابع، ورسمتها تتحرك مرة عند ظهورها (الجوال ما فيه مرور بالمؤشر) */
(() => {
  'use strict';
  const cards = [...document.querySelectorAll('a.game-card')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting).forEach((e, k) => {
        const c = e.target; io.unobserve(c);
        c.style.setProperty('--dl', k * 70 + 'ms'); c.classList.remove('wait'); c.classList.add('came', 'in', 'seen');
        setTimeout(() => c.classList.remove('in', 'seen'), 1700 + k * 70);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    cards.forEach((c) => { if (c.getBoundingClientRect().top > innerHeight * 0.9) c.classList.add('wait'); io.observe(c); });
  }

  // «اختر لنا لعبة»: الضوء يمر على البطاقات ويبطئ ويقف على وحدة
  const btn = document.getElementById('luckyBtn'); if (!btn) return;
  const games = cards.filter((c) => !c.closest('.g-banks')), F = window.AtharFeel;
  let going = false, last = null;
  btn.addEventListener('click', async () => {
    if (going) return; going = true;
    games.forEach((c) => c.classList.remove('lit', 'won', 'wait'));
    const open = games.filter((c) => !c.classList.contains('off')), pool = open.length > 1 ? open.filter((c) => c !== last) : open, goal = pool[Math.floor(Math.random() * pool.length)]; last = goal;
    const path = calm ? [goal] : [...pool.filter((c) => c !== goal).sort(() => Math.random() - 0.5).slice(0, 7), goal];
    for (let i = 0; i < path.length; i++) {
      if (i) path[i - 1].classList.remove('lit');
      path[i].classList.add('lit'); path[i].scrollIntoView({ block: 'center', behavior: i === path.length - 1 && !calm ? 'smooth' : 'auto' });
      if (F) F.play(i === path.length - 1 ? 'deal' : 'tap1', { vol: i === path.length - 1 ? 0.75 : 0.45 });
      await new Promise((r) => setTimeout(r, calm ? 0 : 110 + i * i * 9));
    }
    goal.classList.add('won'); goal.focus({ preventScroll: true });
    if (window.AtharSound) window.AtharSound.chirp(0, 3200);
    setTimeout(() => goal.classList.remove('lit', 'won'), 2600);
    going = false;
  });
})();

/* مؤشر القسم: يتلوّن رابط القسم اللي أنتم فيه */
(() => {
  'use strict';
  const links = [...document.querySelectorAll('.jump a')], secs = links.map((a) => document.querySelector(a.getAttribute('href')).closest('.games-group'));
  if (!('IntersectionObserver' in window)) return;
  const mark = () => {
    let at = -1; secs.forEach((s, i) => { if (!s.classList.contains('off') && s.getBoundingClientRect().top < innerHeight * 0.45) at = i; });
    links.forEach((a, i) => { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; mark(); }); }, { passive: true }); mark();
})();

/* تصفية الألعاب بنوعها: الباقي ينساب لمكانه الجديد */
(() => {
  'use strict';
  const box = document.getElementById('kinds'); if (!box) return; box.hidden = false;
  const btns = [...box.querySelectorAll('button')], cards = [...document.querySelectorAll('.g-host .game-card, .g-phones .game-card')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pick(k) {
    const at = new Map(cards.filter((c) => c.offsetParent).map((c) => [c, c.getBoundingClientRect()]));
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    if (k) document.body.dataset.kind = k; else delete document.body.dataset.kind;
    cards.forEach((c) => { c.classList.remove('wait', 'in'); c.classList.toggle('off', !!k && !(c.dataset.k || '').split(' ').includes(k)); });
    document.querySelectorAll('.g-host, .g-phones').forEach((g) => g.classList.toggle('off', !g.querySelector('a.game-card:not(.off)')));
    if (calm) return;
    cards.filter((c) => c.offsetParent).forEach((c, i) => {
      const a = at.get(c), b = c.getBoundingClientRect(); if (b.top > innerHeight + 200) return;
      const from = a ? { transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` } : { transform: 'translateY(26px) scale(.9)', opacity: 0 };
      c.animate([from, { transform: 'none', opacity: 1 }], { duration: a ? 420 : 460, delay: a ? 0 : Math.min(i, 6) * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
  }
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pick(b.dataset.k); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); });
})();

/* آخر ما لعبتوا على هذا الجهاز: أربع ألعاب، الأحدث أولًا */
(() => {
  'use strict';
  const KEY = 'athar-recent', box = document.getElementById('recent'); if (!box) return;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const cardOf = (id) => /^[a-z]+$/.test(id) && document.querySelector(`a.game-card[href="${id}/"]`);
  document.addEventListener('click', (e) => {
    const c = e.target.closest('a.game-card, .recent-row a'); if (!c) return;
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
