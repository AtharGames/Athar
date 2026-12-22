/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const grid = (n = 5) => `<div class="tg" style="display:grid;grid-template-columns:repeat(${n},38px);gap:5px">${Array.from({ length: n * n }, (_, i) => `<i data-c="${i}" style="width:38px;height:38px;border-radius:9px;background:var(--cell);transition:background .25s,transform .4s var(--af-spring)"></i>`).join('')}</div>`;
  AtharExplain.scene({
    id: 'tarabee', title: 'ترابيع',
    sum: [['؟', 'جاوبوا صح'], ['＋', 'خذوا المربع وجيرانه'], ['★', 'الأكثر مربعات يفوز']],
    async run(s) {
      const paint = async (i, c) => { const L = [i, i - 5, i + 1, i + 5, i - 1]; for (const k of L) { const e = s.el(`[data-c="${k}"]`); if (e) { e.style.background = c; e.animate([{ transform: 'scale(.5)' }, { transform: 'none' }], { duration: 480, easing: AtharFeel.spring }); s.snd('tap1', { vol: .5, rate: 1 + Math.random() * .3 }); } await s.w(70); } };
      s.cap('جاوبوا صح… والمربع لكم'); s.set(AtharExplain.h.q('كم ضلعًا للمثلث؟') + AtharExplain.h.o(['ثلاثة', 'أربعة'])); await s.w(1100); await s.tap('[data-o="0"]'); s.on('[data-o="0"]', 'ok'); s.pts(0, 'صح!'); await s.w(900);
      s.cap('المربع وجيرانه الأربعة، دفعة وحدة'); s.set(grid()); await s.w(700); await s.tap('[data-c="11"]'); await paint(11, s.COL[0]); await s.w(800);
      s.cap('واسرقوا من جنب الخصم!'); s.mood(1, 2); await s.tap('[data-c="13"]'); await paint(13, s.COL[1]); s.mood(0, 4); s.pts(1, '٥ مربعات'); s.pts(0, '٤ مربعات', false); await s.w(1500);
    }
  });
})();
