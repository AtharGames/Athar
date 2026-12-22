/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const g = (id) => `<div id="${id}" style="display:grid;grid-template-columns:repeat(8,27px);gap:3px">${Array.from({ length: 48 }, (_, i) => `<i data-c="${i}" style="width:27px;height:27px;border-radius:6px;background:#12355E;border:1.5px solid #2C6AA6;display:grid;place-items:center;font-style:normal;font-size:15px;transition:background .2s"></i>`).join('')}</div>`;
  AtharExplain.scene({
    id: 'fleet', title: 'الأسطول البحري',
    sum: [['▰', 'خبّوا أسطولكم'], ['؟', 'كل صح = ضربة'], ['✹', 'والإصابة تزيدكم ضربة']],
    async run(s) {
      const ship = async (l, c) => { for (const i of l) { const e = s.el(`[data-c="${i}"]`); e.style.background = c; s.snd('tin', { vol: .4, rate: 1.2 }); await s.w(75); } };
      s.cap('كل فريق يخبّي سفنه'); s.set(g('a')); await s.w(500); await ship([10, 11, 12, 13], '#9FB4C8'); await ship([29, 37, 45], '#9FB4C8'); await ship([33, 34], '#9FB4C8'); await s.w(700);
      s.cap('جاوبوا صح… واقصفوا مربعًا'); s.set(g('b')); s.pts(0, 'كسبوا ضربة'); await s.w(800); await s.tap('[data-c="20"]', { sound: 'splash' }); s.text('[data-c="20"]', '○'); s.el('[data-c="20"]').style.color = '#7DD3FC'; s.say(1, 'ماء!', 2); await s.w(1000);
      s.cap('أصبتوا؟ خذوا ضربة زيادة!'); s.hush(1); for (const i of [11, 12]) { await s.tap(`[data-c="${i}"]`, { sound: 'thud' }); const e = s.el(`[data-c="${i}"]`); e.style.background = '#EF4444'; e.textContent = '✹'; s.sparks(e, '#FF9F43'); s.shake(); await s.w(350); } s.pts(0, 'إصابتان!'); s.pts(1, 'غرقت سفينة', false); await s.w(1600);
    }
  });
})();
