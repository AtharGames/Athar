/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const steps = [100, 300, 500, 800, 1000];
  AtharExplain.scene({
    id: 'telephone', title: 'من سيربح التيلفون',
    sum: [['☎', 'جاوبوا على المقدّم'], ['▲', 'كل صح يرفع المبلغ'], ['▣', 'احفظوها قبل الغلط']],
    async run(s) {
      s.cap('يرن الخط… والسؤال عليكم'); s.set(AtharExplain.h.svg('<g id="ph" style="transform-origin:170px 120px"><path d="M96 96q0-46 74-46t74 46q0 12-14 12h-14q-12 0-12-12v-8q-34-8-68 0v8q0 12-12 12h-14q-14 0-14-12z" fill="#6D28D9"/><path d="M112 116h116l22 62q4 14-10 14H100q-14 0-10-14z" fill="#7C3AED"/><circle cx="170" cy="150" r="30" fill="#FBBF24"/><circle cx="170" cy="150" r="11" fill="#7C3AED"/></g>'));
      const ph = s.el('#ph'); for (let i = 0; i < 2; i++) { ph.animate([0, -5, 5, -5, 5, 0].map((d) => ({ transform: `rotate(${d}deg)` })), 420); s.snd('cord', { vol: .7, rate: 1.4 }); await s.w(640); } await s.w(300);
      s.cap('كل جواب صح يرفع المبلغ'); s.set(`<div style="display:flex;align-items:flex-end;gap:8px;height:190px;direction:rtl">${steps.map((v, i) => `<b data-s="${i}" style="width:56px;height:${54 + i * 30}px;border-radius:12px 12px 0 0;background:var(--cell);display:grid;place-items:start center;padding-top:9px;font-size:16px;transition:background .25s,color .25s">${s.ar(v)}</b>`).join('')}</div>`); await s.w(650);
      for (let i = 0; i < 4; i++) { const e = s.el(`[data-s="${i}"]`); e.style.background = '#6D28D9'; e.style.color = '#fff'; e.animate([{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 480, easing: AtharFeel.spring }); s.snd('cup', { vol: .6, rate: 1 + i * .12 }); await s.w(380); } s.pts(0, 'معكم ١٬٧٠٠'); await s.w(700);
      s.cap('خزّنوا النقاط… الغلط يطيّر الباقي'); s.set(`<div style="display:flex;gap:26px;align-items:center"><div style="text-align:center"><div id="sf" style="width:112px;height:112px;border-radius:22px;background:#1F9D61;display:grid;place-items:center;color:#fff;font-size:22px;font-weight:700;box-shadow:0 7px 0 #0F6B40">الخزينة</div></div><b id="mny" style="font-size:34px">١٬٧٠٠</b></div>`); await s.w(700); await s.tap('#sf', { sound: 'lid' }); await s.move('#mny', 'translateX(150px) scale(.3)', 380); s.html('#sf', 'محفوظة ✓'); s.sparks('#sf'); s.pts(0, '١٬٧٠٠ بأمان'); s.mood(1, 1); await s.w(1500);
    }
  });
})();
