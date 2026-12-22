/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const reg = (id, d, x, y, n) => `<path id="${id}" d="${d}" fill="#F2E3BE" stroke="#5A3A1C" stroke-width="3" stroke-linejoin="round" style="transition:fill .35s"/><text x="${x}" y="${y}" text-anchor="middle" font-size="24" font-weight="700" fill="#3B2412" id="${id}t">${n}</text>`;
  const map = () => AtharExplain.h.svg(reg('a', 'M20 30L120 14L136 92L40 112Z', 78, 72, '') + reg('b', 'M120 14L232 24L218 100L136 92Z', 176, 64, '') + reg('c', 'M232 24L322 44L312 122L218 100Z', 270, 82, '') + reg('d', 'M40 112L136 92L148 190L56 192Z', 94, 156, '') + reg('e', 'M136 92L218 100L228 194L148 190Z', 182, 152, '') + reg('f', 'M218 100L312 122L300 188L228 194Z', 264, 160, ''));
  AtharExplain.scene({
    id: 'maarek', title: 'معارك', who: ['العطاء', 'الإخاء'],
    sum: [['♜', 'ثبّتوا عاصمتكم'], ['؟', 'اشحنوا الخزينة بالأسئلة'], ['⚔', 'إجاباتكم تحسم المعركة']],
    async run(s) {
      const fill = (id, i, t) => { const e = s.el('#' + id); e.style.fill = s.COL[i]; e.setAttribute('fill', s.COL[i]); if (t) s.text('#' + id + 't', t); s.snd('stamp', { vol: .7, rate: i ? .95 : 1.08 }); };
      s.cap('كل فريق له عاصمة وجيش'); s.set(map()); await s.w(800); await s.tap('#c'); fill('c', 0, '♛'); await s.w(300); await s.tap('#d'); fill('d', 1, '♛'); await s.w(700);
      s.cap('جاوبوا، واملوا الخزينة، واحتلوا'); s.rest(); s.pts(0, '+٣٠٠ ذهب'); await s.w(500); fill('f', 0, '٦'); await s.w(350); fill('b', 0, '٤'); await s.w(300); fill('e', 1, '٥'); await s.w(800);
      s.cap('والمعركة تحسمها الإجابات!'); await s.tap('#e', { sound: 'thud' }); s.shake(); s.say(0, 'هجوم!', 2); s.mood(1, 4); await s.w(700); fill('e', 0, '٣'); s.sparks('#e'); s.pts(0, 'سقط الإقليم'); s.pts(1, 'خسرتوا الإقليم', false); await s.w(1600);
    }
  });
})();
