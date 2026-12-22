/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  AtharExplain.scene({
    id: 'habka', title: 'حَبْكَة', who: ['محمد', 'خالد'],
    sum: [['؟', 'سؤال غريب'], ['✎', 'احبكوا جوابًا يخدع'], ['✓', 'واصطادوا الصحيح']],
    async run(s) {
      s.cap('سؤال ما أحد يعرف جوابه'); s.set('<div class="xq" style="font-size:22px;padding:18px 24px;max-width:320px">كم قلبًا للأخطبوط؟</div>'); s.mood(0, 1); s.mood(1, 1); await s.w(1900);
      s.cap('اكتب جوابًا مقنعًا… وغير صحيح!'); s.set('<div class="xq" style="width:280px;min-height:64px;font-size:26px;border-style:dashed" id="tx"></div>'); await s.w(400); for (let k = 1; k <= 8; k++) { s.text('#tx', 'خمسة قلوب'.slice(0, k + 1)); if (k % 2) s.snd('pencil', { vol: .35, rate: 1.2 }); await s.w(85); } s.mood(0, 2); s.snd('cord'); await s.w(800);
      s.cap('ثم الكل يصوّت… مين انخدع؟'); s.set(`<div style="display:grid;gap:9px;width:270px">${['قلب واحد', 'ثلاثة قلوب', 'خمسة قلوب'].map((t, i) => `<b class="xq" data-o="${i}" style="margin:0;transition:background .2s,color .2s">${t}</b>`).join('')}</div>`); await s.w(800); await s.tap('[data-o="2"]'); Object.assign(s.el('[data-o="2"]').style, { background: '#C43D37', color: '#fff' }); s.pts(1, 'انخدع!', false); s.pts(0, '+١ لخدعته'); await s.w(900); s.rest(); Object.assign(s.el('[data-o="1"]').style, { background: '#16855A', color: '#fff' }); s.sparks('[data-o="1"]'); s.snd('cup', { rate: 1.3 }); await s.w(1500);
    }
  });
})();
