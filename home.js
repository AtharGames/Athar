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
        c.style.setProperty('--dl', k * 70 + 'ms'); c.classList.remove('wait'); c.classList.add('in', 'seen');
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
    const pool = games.filter((c) => c !== last), goal = pool[Math.floor(Math.random() * pool.length)]; last = goal;
    const path = calm ? [goal] : [...pool.filter((c) => c !== goal).sort(() => Math.random() - 0.5).slice(0, 7), goal];
    for (let i = 0; i < path.length; i++) {
      if (i) path[i - 1].classList.remove('lit');
      path[i].classList.add('lit'); path[i].scrollIntoView({ block: 'center', behavior: i === path.length - 1 && !calm ? 'smooth' : 'auto' });
      if (F) F.play(i === path.length - 1 ? 'deal' : 'tap1', 0.5);
      await new Promise((r) => setTimeout(r, calm ? 0 : 110 + i * i * 9));
    }
    goal.classList.add('won'); goal.focus({ preventScroll: true });
    if (window.AtharSound) window.AtharSound.chirp(0, 3200);
    setTimeout(() => goal.classList.remove('lit', 'won'), 2600);
    going = false;
  });
})();
