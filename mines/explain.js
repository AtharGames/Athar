/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const tile = (n) => `<b data-t="${n}" style="width:62px;height:56px;border-radius:13px;background:linear-gradient(#D9B777,#BF9A58);color:#3B2A10;display:grid;place-items:center;font-size:21px;box-shadow:0 5px 0 #8A6A35;transition:background .2s">${'٠١٢٣٤٥٦٧٨٩'[n]}</b>`;
  const field = () => `<div style="display:grid;grid-template-columns:repeat(4,62px);gap:11px">${[1, 2, 3, 4, 5, 6, 7, 8].map(tile).join('')}</div>`;
  AtharExplain.scene({
    id: 'mines', title: 'حقل الألغام',
    sum: [['؟', 'جاوبوا واحفروا'], ['＋', 'نقاط تزيد أو تنقص'], ['✹', 'القنبلة على الخصم']],
    async run(s) {
      const dig = async (n, t, bg) => { await s.tap(`[data-t="${n}"]`, { sound: 'dig' }); const e = s.el(`[data-t="${n}"]`); e.style.background = bg; e.style.color = '#fff'; e.textContent = t; e.animate([{ transform: 'scale(.5)' }, { transform: 'none' }], { duration: 480, easing: AtharFeel.spring }); };
      s.cap('جاوبوا صح، واختاروا رقمًا'); s.set(field()); await s.w(1000); await dig(3, '+١٥٠', '#16855A'); s.el('[data-t="3"]').style.direction = 'ltr'; s.sparks('[data-t="3"]'); s.pts(0, '+١٥٠'); await s.w(1000);
      s.cap('بعضها ينقّص… والحظ حظ'); await dig(6, '−١٠٠', '#C43D37'); s.pts(1, '−١٠٠', false); await s.w(1000);
      s.cap('ولقيتوا قنبلة؟ ارموها عليهم!'); await dig(2, '💣', '#22190D'); s.mood(0, 2); s.mood(1, 4); await s.w(600); const e = s.el('[data-t="2"]').cloneNode(true); s.rest(); s.el('.xp-shot').append(e); e.style.position = 'absolute'; e.style.left = '200px'; e.style.top = '20px'; await s.move(e, 'translate(-150px,190px) rotate(-220deg) scale(.8)', 620, 'cubic-bezier(.5,0,.9,.6)'); e.remove(); s.shake(); s.snd('thud', { vol: 1, rate: .8 }); s.pts(1, '−٣٠٠', false); s.pts(0, 'أصبتوهم!'); await s.w(1600);
    }
  });
})();
