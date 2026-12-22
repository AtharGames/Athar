/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  AtharExplain.scene({
    id: 'segal', title: 'سِجَال', who: ['خالد', 'سعد'],
    sum: [['▣', 'ادخلوا من جوالاتكم'], ['★', 'كل فقرة تحدٍّ جديد'], ['♛', 'الأعلى نقاطًا بطل الساحة']],
    async run(s) {
      s.cap('كل واحد يدخل بجواله وشخصيته'); s.set(`<div style="display:flex;gap:16px">${[1, 4, 6].map((i) => `<span data-v="${i}" style="width:92px;height:92px;visibility:hidden">${window.FZ_CAST ? FZ_CAST.svg(i + '' + (i + 1) % 8 + '2') : s.face('#F7C23C', 2)}</span>`).join('')}</div>`); await s.w(300); for (const i of [1, 4, 6]) { s.pop(`[data-v="${i}"]`); s.snd('card', { vol: .6, rate: .9 + i * .05 }); await s.w(330); } await s.w(800);
      s.cap('فقرات سريعة… وكل وحدة غير'); s.set(`<div style="display:grid;grid-template-columns:repeat(3,100px);gap:10px">${['كم السعر؟', 'عين الصقر', 'تحدي الرسم', 'وش الدخيل؟', 'رتّبها صح', 'الألغام'].map((t, i) => `<b data-g="${i}" style="height:86px;border-radius:16px;background:${['#F0605A', '#F5923E', '#3CC48A', '#2FB4C6', '#6C9BF5', '#A07BF0'][i]};color:#150B2E;display:grid;place-items:center;font-size:17px;border:3px solid #150B2E;visibility:hidden">${t}</b>`).join('')}</div>`); await s.w(350); for (let i = 0; i < 6; i++) { s.pop(`[data-g="${i}"]`); s.snd('deal', { vol: .45, rate: 1 + i * .04 }); await s.w(170); } await s.w(1000);
      s.cap('اجمعوا النقاط… والبطل واحد'); s.set('<div style="display:flex;align-items:flex-end;gap:12px;height:190px"><div id="b2" style="width:96px;height:96px;border-radius:16px 16px 0 0;background:#1FA971;display:grid;place-items:start center;padding-top:12px;color:#fff;font-size:26px;font-weight:700">٢</div><div id="b1" style="width:96px;height:156px;border-radius:16px 16px 0 0;background:#F7C23C;display:grid;place-items:start center;padding-top:12px;color:#150B2E;font-size:34px;font-weight:700">١</div></div>'); s.snd('thud'); await s.w(600); s.sparks('#b1'); s.pts(0, '٢٤٠ نقطة'); s.pts(1, '١٨٠ نقطة'); s.mood(0, 2); await s.w(1700);
    }
  });
})();
