/* صفحات الأسئلة المكتوبة: تبديل الثيم، وإخفاء الأجوبة، والطباعة. الأسئلة نفسها مكتوبة في الصفحة وتُقرأ بدون هذا الملف */
(() => {
  'use strict';
  const $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement, dots = $$('.theme-dot');
  const paint = () => dots.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === root.dataset.theme)));
  dots.forEach((b) => b.addEventListener('click', () => { root.dataset.theme = b.dataset.setTheme; try { localStorage.setItem('athar-theme', b.dataset.setTheme); } catch { /* تجاهل */ } paint(); }));
  paint();
  const hide = document.getElementById('hide'), print = document.getElementById('print');
  if (!hide) return;
  hide.hidden = print.hidden = false;
  hide.addEventListener('click', () => {
    const on = document.body.classList.toggle('hush');
    hide.setAttribute('aria-pressed', String(on)); hide.textContent = on ? 'إظهار الأجوبة' : 'إخفاء الأجوبة';
    $$('.q').forEach((q) => { q.classList.remove('on'); if (on) { q.tabIndex = 0; q.setAttribute('role', 'button'); q.setAttribute('aria-label', q.querySelector('h3').textContent + ' اضغط لكشف الجواب'); } else { q.removeAttribute('tabindex'); q.removeAttribute('role'); q.removeAttribute('aria-label'); } });
  });
  const flip = (e) => { const q = document.body.classList.contains('hush') && e.target.closest('.q'); if (q) { if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); } q.classList.toggle('on'); } };
  document.addEventListener('click', flip); document.addEventListener('keydown', flip);
  print.addEventListener('click', () => window.print());
})();
