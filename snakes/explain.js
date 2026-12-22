/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const P = (x, y) => [40 + x * 52, 178 - y * 52];
  AtharExplain.scene({
    id: 'snakes', title: 'السلم والثعبان', who: ['العطاء', 'الإخاء'],
    sum: [['٦', 'دوّروا الرقم'], ['▲', 'السلم يرفعكم'], ['▼', 'والثعبان ينزّلكم']],
    async run(s) {
      const col = ['#E8554E', '#F2B53A', '#3B82F6', '#22A565', '#F6F1E4'];
      const cells = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const [a, b] = P(x, y), n = y % 2 ? y * 6 + 6 - x : y * 6 + x + 1; cells.push(`<rect x="${a - 26}" y="${b - 26}" width="52" height="52" fill="${col[(x * 2 + y * 3) % 5]}" stroke="#0A1C4D" stroke-width="1.5"/><text x="${a - 21}" y="${b - 11}" font-size="12" font-weight="700" fill="#0A1C4D">${s.ar(n)}</text>`); }
      const lad = '<g stroke="#8A5A2B" stroke-width="6" stroke-linecap="round"><path d="M130 176L182 22M156 176L208 22"/><path stroke-width="4" d="M137 156h26M147 126h26M157 96h26M167 66h26M177 40h26"/></g>';
      const snk = '<path d="M300 26q-40 30 0 58t-36 62-16 34" fill="none" stroke="#1E6B2D" stroke-width="17" stroke-linecap="round"/><path d="M300 26q-40 30 0 58t-36 62-16 34" fill="none" stroke="#43A952" stroke-width="11" stroke-linecap="round"/><circle cx="300" cy="24" r="11" fill="#43A952" stroke="#1E6B2D" stroke-width="3"/><circle cx="296" cy="21" r="2.5"/><circle cx="304" cy="21" r="2.5"/>';
      const pawn = (id, c) => `<g id="${id}"><circle r="13" fill="${c}" stroke="#fff" stroke-width="4"/><circle r="15.500" fill="none" stroke="#0A1C4D" stroke-width="2"/></g>`;
      s.cap('جاوبوا صح… ودوّروا الرقم'); s.set('<div style="width:104px;height:128px;border-radius:24px;background:#fff;border:4px solid #0A1C4D;overflow:hidden;box-shadow:0 8px 0 #0A1C4D"><div id="rl" style="color:#0A2463;font-weight:700;font-size:70px;line-height:120px">' + [1, 4, 2, 6, 5, 3].map((n) => `<div style="height:120px">${s.ar(n)}</div>`).join('') + '</div></div>'); await s.w(600);
      for (let i = 1; i <= 5; i++) { s.el('#rl').style.transition = `transform ${.13 + i * .035}s`; s.el('#rl').style.transform = `translateY(${-120 * i}px)`; s.snd('click', { vol: .55, rate: 1.2 }); await s.w(130 + i * 45); } s.pts(0, 'طلع ٣'); await s.w(800);
      s.cap('وقفتوا على سلم؟ اطلعوا!'); s.set(AtharExplain.h.svg(cells.join('') + lad + snk + pawn('p0', s.COL[0]) + pawn('p1', s.COL[1]), '0 0 340 206')); const go = (id, x, y, ms) => { const e = s.el(id); e.style.transition = `transform ${ms}ms cubic-bezier(.16,1,.3,1)`; e.style.transform = `translate(${x}px,${y}px)`; return s.w(ms); };
      go('#p0', 40, 178, 1); go('#p1', 300, 30, 1); await s.w(700); for (const x of [92, 144]) { s.snd('tap1', { vol: .6 }); await go('#p0', x, 178, 260); } s.snd('slide', { vol: .7, rate: 1.2 }); await go('#p0', 196, 24, 700); s.sparks('#p0'); s.pts(0, 'فوق فوق!'); await s.w(700);
      s.cap('وعلى راس ثعبان؟ الله يعينكم!'); s.mood(1, 4); s.snd('cloth', { vol: .7 }); await go('#p1', 288, 92, 330); await go('#p1', 262, 140, 300); await go('#p1', 248, 180, 280); s.pts(1, 'أفا!', false); await s.w(1500);
    }
  });
})();
