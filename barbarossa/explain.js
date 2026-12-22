/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const ship = (id, c, x, f) => `<g id="${id}" transform="translate(${x} 76)${f ? ' scale(-1 1)' : ''}"><g><path d="M4-46V30M-22-34V30" stroke="#3B2A18" stroke-width="5"/><path d="M7-42Q36-26 7 6Z M-19-30Q0-16-19 10Z" fill="${c}" stroke="#1E140A" stroke-width="3"/><path d="M-46 32H46L34 56H-32Z" fill="#6B4423" stroke="#1E140A" stroke-width="4" stroke-linejoin="round"/></g></g>`;
  const sea = '<path d="M0 128q21-14 42 0t42 0 42 0 42 0 42 0 42 0 42 0 42 0V206H0Z" fill="#1F5E63"/><path d="M0 146q21-14 42 0t42 0 42 0 42 0 42 0 42 0 42 0 42 0" fill="none" stroke="#fff" opacity=".25" stroke-width="4"/>';
  AtharExplain.scene({
    id: 'barbarossa', title: 'الأخوان بربروسا', who: ['النماء', 'العطاء'],
    sum: [['؟', 'جاوبوا واكسبوا نقودًا'], ['▤', 'اشتروا كرت سلاح'], ['⚓', 'الأكثر جنودًا يفوز']],
    async run(s) {
      s.cap('جواب صح = عشرة آلاف للخزينة'); s.set('<div style="display:grid;justify-items:center;gap:8px"><svg viewBox="0 0 100 80" style="width:150px"><path d="M10 34q0-22 40-22t40 22z" fill="#8A5A2B" stroke="#2A1A0A" stroke-width="5"/><path d="M10 34h80v38H10z" fill="#A56B33" stroke="#2A1A0A" stroke-width="5"/><path d="M42 30h16v18H42z" fill="#E8B84A" stroke="#2A1A0A" stroke-width="4"/></svg><b id="gd" style="font-size:34px;line-height:1.3">٢٠٬٠٠٠</b></div>'); await s.w(900); s.count('#gd', 20000, 30000); s.pts(0, '+١٠ آلاف'); await s.w(1100);
      s.cap('اشتروا سلاحًا من الكروت'); s.set(`<div style="display:flex;gap:12px">${[['cannon', 'مدفع', '١٥ ألف'], ['shield', 'مضاد', '٧ آلاف'], ['spy', 'جاسوس', '١٨ ألف']].map(([k, n, p]) => `<b data-k="${k}" style="width:96px;padding:10px 6px;border-radius:14px;background:#EDE9DE;color:#1c1712;border:3px solid #9b927d;display:grid;justify-items:center;gap:4px;font-size:18px"><img src="img/${k}.webp" alt="" style="width:62px;height:62px;object-fit:contain">${n}<small style="font-size:14px;color:#B3261E">${p}</small></b>`).join('')}</div>`); await s.w(1000); await s.tap('[data-k="cannon"]', { sound: 'stamp' }); s.el('[data-k="cannon"]').style.boxShadow = '0 0 0 6px #E8B84A'; await s.w(800);
      s.cap('واقصفوا جنود الخصم!'); s.set(AtharExplain.h.svg(sea.replace('128', '118') + ship('s0', '#E8554E', 272, true) + ship('s1', '#1FA971', 68) + '<circle id="bal" cx="236" cy="96" r="8" fill="#161616"/>')); await s.w(800); s.snd('thud', { vol: 1 }); const b = s.el('#bal'); b.animate([{ transform: 'none' }, { transform: 'translate(-80px,-62px)', offset: .5 }, { transform: 'translate(-160px,4px)' }], { duration: 560, easing: 'linear', fill: 'forwards' }); await s.w(560); b.style.visibility = 'hidden'; s.shake(); s.snd('splash', { vol: .8 }); s.sparks('#s1', '#FF9F43'); s.pts(1, 'خسروا ٨ جنود', false); s.pts(0, 'أصبتوهم!'); await s.w(1700);
    }
  });
})();
