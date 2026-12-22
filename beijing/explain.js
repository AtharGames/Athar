/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const sus = (n, hat, gl) => `<span data-s="${n}" style="width:78px;transition:opacity .3s"><svg viewBox="0 0 80 96" style="width:78px"><rect x="3" y="3" width="74" height="90" rx="12" fill="#F6E7C8" stroke="#5A1A12" stroke-width="4"/><path d="M12 92q6-26 28-26t28 26z" fill="${n % 2 ? '#2563EB' : '#7C3AED'}"/><circle cx="40" cy="46" r="20" fill="#F0B98D"/>${hat ? '<path d="M10 34L40 10L70 34Z" fill="#D9A441" stroke="#5A1A12" stroke-width="3"/>' : '<path d="M20 42q0-20 20-20t20 20q-20-12-40 0z" fill="#1c1210"/>'}${gl ? '<g fill="none" stroke="#1c1210" stroke-width="3"><circle cx="32" cy="46" r="7"/><circle cx="49" cy="46" r="7"/></g>' : '<circle cx="33" cy="46" r="2.5"/><circle cx="47" cy="46" r="2.5"/>'}<path d="M33 57q7 4 14 0" fill="none" stroke="#1c1210" stroke-width="2.5"/></svg></span>`;
  AtharExplain.scene({
    id: 'beijing', title: 'خفايا بكين', who: ['النماء', 'الإخاء'],
    sum: [['٤', 'دوّروا وتحركوا'], ['؟', 'اسمعوا الشهود، وفيهم كذّاب'], ['!', 'اتهموا عند البوابة']],
    async run(s) {
      s.cap('دوّروا الرقم وروحوا للشاهد'); s.set(AtharExplain.h.svg(`${Array.from({ length: 6 }, (_, i) => `<rect x="${22 + i * 51}" y="80" width="44" height="44" rx="10" fill="${i === 5 ? '#E9B44C' : '#F6E7C8'}" stroke="#5A1A12" stroke-width="3"/>`).join('')}<text x="299" y="111" text-anchor="middle" font-size="24">☕</text><circle id="pw" cx="44" cy="102" r="14" fill="${s.COL[0]}" stroke="#fff" stroke-width="4"/>`)); await s.w(700); for (let i = 1; i <= 5; i++) { const e = s.el('#pw'); e.style.transition = 'transform .24s cubic-bezier(.16,1,.3,1)'; e.style.transform = `translateX(${51 * i}px)`; s.snd('tap1', { vol: .6 }); await s.w(230); } await s.w(400);
      s.cap('كل شاهد يعطيكم دليل… وقد يكذب!'); s.set(`<div style="display:flex;gap:12px">${sus(1, 1, 0) + sus(2, 0, 1) + sus(3, 1, 1)}</div>`); s.say(0, '«كان لابس قبعة»', 1); s.snd('page'); await s.w(1500); s.el('[data-s="2"]').style.opacity = .25; s.hush(0); s.say(1, '«بدون نظارة»', 1); s.snd('page'); await s.w(1300); s.el('[data-s="3"]').style.opacity = .25; await s.w(400);
      s.cap('جاهزين؟ اتهموا المجرم!'); s.hush(1); await s.tap('[data-s="1"]', { sound: 'stamp' }); s.shake(); s.sparks('[data-s="1"]'); s.el('[data-s="1"]').style.filter = 'drop-shadow(0 0 0 #C8102E) drop-shadow(0 0 9px #E9B44C)'; s.pts(0, 'مسكتوه!'); s.mood(1, 4); await s.w(1700);
    }
  });
})();
