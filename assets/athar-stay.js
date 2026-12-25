/* =========================================================
   أثَر | تحديث الصفحة لا يطرد من اللعبة
   كل لعبة تحفظ حالها وتعرض زر المتابعة #resumeBtn في شاشة البداية. هذا الملف يتذكّر أنك كنت داخل اللعبة
   في هذا التبويب، فإذا تحدّثت الصفحة ضغط الزر عنك ورجعت لمكانك مباشرة.
   - الخروج باختيارك (زر الخروج أو رابط الرئيسية) لا يُرجعك: تشوف بطاقة المتابعة كالمعتاد.
   - يُوضع بعد app.js.
   ========================================================= */
(() => {
  'use strict';
  const KEY = 'athar-stay-' + (location.pathname.split('/').filter((x) => x && !/\.html$/.test(x)).pop() || 'home'), START = /^screen-(intro|setup)$/;
  const ss = { get() { try { return sessionStorage.getItem(KEY); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch { /* تجاهل */ } } };
  const btn = () => document.getElementById('resumeBtn'), screen = () => document.querySelector('.screen.active'), inside = () => { const s = screen(); return !!s && !START.test(s.id); };
  let leaving = false, back = ss.get() === '1' && !inside();

  const note = () => { if (leaving || back) return; ss.set(inside()); };
  addEventListener('pagehide', note);
  document.addEventListener('visibilitychange', () => { if (document.hidden) note(); });
  setInterval(note, 1500);
  // رابط يخرج من اللعبة: خروج بإرادته
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || e.defaultPrevented) return; const u = new URL(a.href, location.href); if (u.origin + u.pathname !== location.origin + location.pathname) { leaving = true; ss.set(false); setTimeout(() => { leaving = false; }, 4000); } });
  addEventListener('pageshow', () => { leaving = false; });
  if (!back) return;

  /* الرجوع: الألعاب المحلية زرها جاهز الآن، وألعاب الغرف تسأل القاعدة أولًا */
  const seen = () => { const b = btn(); return b && !b.hidden && b.offsetParent !== null; };
  let veil = null; const done = () => { back = false; clearInterval(iv); if (veil) veil.remove(); note(); };
  const go = () => { if (inside()) { done(); return true; } if (seen()) { btn().click(); done(); return true; } return false; };
  const t0 = Date.now(); let iv = 0; if (go()) return;
  veil = document.createElement('div'); veil.setAttribute('role', 'status'); veil.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-content:center;justify-items:center;gap:18px;background:var(--bg,#fff);color:var(--text,#222);font:700 22px/1.5 "Thmanyah Sans","IBM Plex Sans Arabic",Tahoma,sans-serif;text-align:center;padding:24px';
  veil.innerHTML = '<span>نرجّعك لمكانك…</span><button type="button" style="font:inherit;font-size:16px;color:inherit;background:none;border:2px solid currentColor;border-radius:12px;padding:8px 18px;min-height:44px;cursor:pointer">لا، من البداية</button>'; veil.querySelector('button').addEventListener('click', () => { ss.set(false); done(); }); document.body.append(veil);
  // الألعاب المحلية زرها حاضر من البداية، فإن لم يظهر فاللعبة انتهت ولا شيء ننتظره. الغرف وحدها تحتاج وقتًا
  const MAX = window.AtharNet ? 9000 : 1200;
  iv = setInterval(() => { if (!go() && Date.now() - t0 > MAX) done(); }, 120);
})();
