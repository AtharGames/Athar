/* =========================================================
   خبصة | أماكن العالمين الكبيرين «حبشة» و«ثلج مويه» غير مكانهما الأول.
   الترتيب ثابت: رقم المكان محفوظ في gs الغرفة (habsha.1 = الأول هنا)، فالجديد يُضاف في الآخر ولا يُبدّل ترتيبها.
   عقد كل مكان (worlds/imam.js هو المثال):
     NAME الاسم، ICON رسم زره، SKINS أشكال التنكّر، VOICE وSOFT وLOOK
     size(n, hide) · map(key, S, hide) ← M وفيه M.env = المكان نفسه · theme(E) · load() وعد القطع
     paint(M, x, X, U, W) الأرض · marks(M, x, P, k) الخريطة المصغّرة · build(V, X, hide) ← أدوات فيها دالة لكل شكل تنكّر · lift(X, a, e)
   ========================================================= */
window.Places = [window.Imam, window.Jeddah, window.Ahsa, window.Hail].filter(Boolean);
Places.of = (M) => (Places.includes(M.env) ? M.env : null); // null = المكان الأول للعبة
Places.at = (n) => Places[n - 1] || null;
