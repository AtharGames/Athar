/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const line = 'M10 150L60 128L105 140L150 96L200 110';
  AtharExplain.scene({
    id: 'sahm', title: 'سهمك الصاعد', who: ['العطاء', 'النماء'],
    sum: [['؟', 'جاوبوا وخذوا مكافأة'], ['＋', 'اشتروا سهم مدينة'], ['↗', 'بيعوا وهو طالع']],
    async run(s) {
      s.cap('جواب صح = مكافأة ودخول السوق'); s.set('<div style="display:grid;gap:12px;justify-items:center"><b style="font-size:19px;color:var(--text-2)">رصيدكم</b><b id="c" style="font-size:50px;line-height:1.3">١٠٬٠٠٠</b></div>'); await s.w(900); s.count('#c', 10000, 10400, 700); s.pts(0, '+٤٠٠'); await s.w(1200);
      s.cap('اختاروا مدينة واشتروا أسهمها'); s.set(`<div style="display:grid;gap:9px;width:270px">${['الرياض', 'أبها', 'جدة'].map((n, i) => `<div data-r="${i}" style="display:flex;justify-content:space-between;padding:11px 18px;border-radius:14px;background:#10264F;color:#fff;font-weight:700;font-size:18px;transition:background .2s"><span>${n}</span><span data-p="${i}">١٠٠</span></div>`).join('')}</div>`); await s.w(800); await s.tap('[data-r="1"]', { sound: 'stamp' }); s.el('[data-r="1"]').style.background = '#1E6FE0'; s.html('[data-p="1"]', '٢٠ سهمًا ✓'); await s.w(1000);
      s.cap('وآخر الجولة… السعر يتغيّر!'); s.set(AtharExplain.h.svg(`<path d="M10 180H330" stroke="currentColor" opacity=".25" stroke-width="2"/><path id="ln" d="${line}L250 62L318 26" fill="none" stroke="#16A36A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)"/><path id="hd" d="M296 20l26-2-4 26" fill="none" stroke="#16A36A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" style="visibility:hidden;transform-origin:318px 26px"/>`)); await s.w(300); s.el('#ln').style.strokeDashoffset = 0; s.snd('pencil', { vol: .6 }); await s.w(1300); s.pop('#hd'); s.sparks('#hd', '#16A36A'); s.pts(0, 'السهم +١٨٪'); s.pts(1, 'نزل −٦٪', false); await s.w(1500);
    }
  });
})();
