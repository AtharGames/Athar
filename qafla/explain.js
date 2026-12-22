/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const X = (i) => 80 + i * 60, Y = (j) => 22 + j * 54;
  const ln = (id, a, b, c, d) => `<path id="${id}" d="M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}" pathLength="100" fill="none" stroke-width="8" stroke-linecap="round" style="stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset .4s ease-out"/>`;
  AtharExplain.scene({
    id: 'qafla', title: 'قَفْلة',
    sum: [['／', 'ارسموا خطًا'], ['▢', 'اقفلوا الضلع الرابع'], ['＋', 'ولكم خط زيادة']],
    async run(s) {
      let d = ''; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) d += `<circle cx="${X(i)}" cy="${Y(j)}" r="6" fill="currentColor"/>`;
      const draw = async (id, k) => { const e = s.el('#' + id); e.style.stroke = s.COL[k]; e.style.strokeDashoffset = 0; s.snd('pencil', { vol: .6, rate: 1 + Math.random() * .15 }); await s.w(430); };
      s.cap('كل دور… خط بين نقطتين'); s.set(AtharExplain.h.svg(`<rect id="bx" x="${X(1) + 7}" y="${Y(1) + 7}" width="46" height="40" rx="5" fill="${s.COL[0]}" style="opacity:0;transition:opacity .25s"/>${ln('a', 1, 1, 2, 1)}${ln('b', 1, 1, 1, 2)}${ln('c', 1, 2, 2, 2)}${ln('e', 2, 1, 2, 2)}${ln('f', 2, 1, 3, 1)}${ln('g', 0, 2, 0, 3)}${d}`)); await s.w(700); await draw('a', 0); await s.w(180); await draw('b', 1); await s.w(180); await draw('g', 0); await s.w(180); await draw('c', 1); s.mood(1, 4); await s.w(500);
      s.cap('الضلع الرابع يقفل المربع!'); s.say(0, 'فرصتنا!', 2); await s.w(600); await draw('e', 0); s.el('#bx').style.opacity = .9; s.snd('stamp'); s.sparks('#bx', s.COL[0]); s.hush(0); s.pts(0, 'قفلتوها!'); await s.w(1000);
      s.cap('ولكم خط زيادة… والأكثر يفوز'); await s.w(400); await draw('f', 0); s.pts(1, 'دوركم بعدهم', false); await s.w(1500);
    }
  });
})();
