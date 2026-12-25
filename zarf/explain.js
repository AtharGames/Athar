/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const N = window.Nawer, ic = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`;
  const two = '<div class="xz-two"><b data-b="take">ناخذه</b><b data-b="give">نعطيه الخصم</b></div>';
  AtharExplain.scene({
    id: 'zarf', plain: true, title: 'الظرف السري',
    sum: [[ic('<path d="M3 6h18v12H3zM3 6l9 7 9-7"/>'), 'اختاروا ظرفًا'], [ic('<path d="M4 5h16v11h-9l-5 4v-4H4z"/>'), 'اسمعوا الشور'], [ic('<path d="M4 9h13l-4-4M20 15H7l4 4"/>'), 'خذوه أو عطوه']],
    async run(s) {
      const letter = async (t, good) => { const l = s.el('.xz-let'); s.text('.xz-let', t); l.style.color = good ? '#1F7A4C' : '#B3261E'; l.style.visibility = 'visible'; s.snd('slide', { vol: 0.8 }); await l.animate([{ transform: 'translateY(56px)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(0 0 0 0)' }], { duration: 620, easing: 'cubic-bezier(.3,0,.2,1)' }).finished.catch(() => {}); };
      const mail = (v) => s.set(`<div class="xz"><div class="xz-big" style="top:70px">${N.env(v)}</div><b class="xz-let">+</b>${two}</div>`);
      s.cap('اختاروا ظرفًا… واسمعوا شور ناور');
      s.set(`<div class="xz"><div class="xz-rack">${[0, 1, 2, 3, 0, 1].map((v, i) => `<b data-e="${i}">${N.env(v)}</b>`).join('')}</div></div>`); await s.w(480); await s.tap('[data-e="1"]', { sound: 'slide' }); s.on('[data-e="1"]', 'gone'); await s.w(260);
      s.set(`<div class="xz"><div class="xz-nw">${N.scene()}</div><div class="xz-env">${N.env(1)}</div><b class="xz-say">خذوه!</b></div>`); await s.w(520); s.pop('.xz-say'); s.snd('tap1'); s.mood(0, 1); await s.w(950);
      s.cap('ناخذه لنا؟ أو نعطيه الخصم؟'); mail(1); await s.w(480); await s.tap('[data-b="take"]', { sound: 'stamp' }); s.rest(); await letter('+٢٠٠', true); s.sparks('.xz-let'); s.pts(0, '+٢٠٠'); await s.w(620);
      mail(0); await s.w(380); await s.tap('[data-b="give"]', { sound: 'stamp' }); s.rest(); await letter('−١٥٠', false); s.pts(0, '−١٥٠', false); s.say(1, 'وصلتكم!', 2); await s.w(850); s.hush(1);
      s.cap('وانتبهوا لحركاته… أحيانًا يناور!');
      s.set(`<div class="xz"><div class="xz-nw mid">${N.scene()}</div></div>`); await s.w(350); s.el('.xz-nw .nw').classList.add('t-beard'); s.say(1, 'لاحظتوا؟', 1); await s.w(2100);
    }
  });
})();
