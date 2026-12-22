/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const car = (c = '#E5484D') => `<svg id="car" viewBox="0 0 220 110" style="width:230px"><path d="M14 78V58q0-8 9-10l26-5 22-24q5-5 13-5h54q9 0 14 7l16 22 28 6q12 3 12 15v14q0 6-7 6H22q-8 0-8-6z" fill="${c}" stroke="#141414" stroke-width="5" stroke-linejoin="round"/><path d="M64 42l17-18h24v18zM114 24h22l13 18h-35z" fill="#CFEBFA" stroke="#141414" stroke-width="4" stroke-linejoin="round"/><g stroke="#141414" stroke-width="5" fill="#CDD5DF"><circle cx="58" cy="84" r="17"/><circle cx="166" cy="84" r="17"/></g></svg>`;
  AtharExplain.scene({
    id: 'haraj', title: 'على السَّوم', who: ['الإخاء', 'العطاء'],
    sum: [['؟', 'جاوبوا وادخلوا الحراج'], ['▲', 'سوّموا قبل المطرقة'], ['!', 'وتنكشف حالة السيارة']],
    async run(s) {
      s.cap('الجواب الصح يدخّلكم الحراج'); s.set(AtharExplain.h.q('ما عاصمة السعودية؟') + AtharExplain.h.o(['جدة', 'الرياض'])); await s.w(1100); await s.tap('[data-o="1"]'); s.on('[data-o="1"]', 'ok'); s.pts(0, 'ادخلوا!'); await s.w(800);
      s.cap('سوّموا! أول مرة… ثاني مرة…'); s.set(`<div>${car()}<div><b id="bid" style="display:inline-block;margin-top:6px;padding:6px 22px;border-radius:14px;background:#FBBF24;color:#1a1a1a;font-size:26px">٢٠ ألف</b></div></div>`); await s.w(600); s.say(0, '٢٥!', 2); s.html('#bid', '٢٥ ألف'); s.snd('tap1'); await s.w(600); s.say(1, '٣٠!', 2); s.html('#bid', '٣٠ ألف'); s.snd('tap2'); await s.w(600); s.say(0, '٣٥!', 2); s.html('#bid', '٣٥ ألف'); s.snd('tap1'); await s.w(700); s.hush(1); s.hush(0); s.html('#bid', 'تم البيع!'); s.snd('thud', { vol: 1 }); s.shake(); await s.w(900);
      s.cap('الحين تنكشف حالتها…'); s.set(`<div style="position:relative">${car()}<b id="st" style="visibility:hidden;position:absolute;top:34px;right:20px;rotate:-9deg;padding:7px 18px;border:4px solid #16855A;color:#16855A;background:#fff;border-radius:12px;font-size:26px">نظيفة!</b></div>`); await s.w(1000); s.pop('#st'); s.snd('stamp'); s.sparks('#st'); s.pts(0, 'ربح ١٢ ألف'); s.mood(1, 1); await s.w(1600);
    }
  });
})();
