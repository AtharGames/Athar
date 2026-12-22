/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const sh = (a) => `<div style="width:290px;background:#fff;color:#16306B;border-radius:14px;border:2px solid #C9DBF5;border-right:5px solid #EF6A6A;padding:6px 14px">${['إنسان', 'حيوان', 'جماد', 'بلاد'].map((t, i) => `<div style="display:flex;justify-content:space-between;align-items:center;height:42px;border-bottom:${i < 3 ? '1.5px dashed #C9DBF5' : 0};font-size:17px"><span style="opacity:.75">${t}</span><b data-f="${i}" style="font-size:20px">${a ? a[i] : ''}</b></div>`).join('')}</div>`;
  AtharExplain.scene({
    id: 'huroof', title: 'إنسان حيوان جماد', who: ['نورة', 'سعد'],
    sum: [['م', 'يطلع الحرف'], ['✎', 'عبّوا الخانات'], ['✋', 'أول من يسلّم يوقف الكل']],
    async run(s) {
      s.cap('يطلع حرف الجولة…'); s.set('<b id="lt" style="width:136px;height:136px;border-radius:50%;border:7px solid #E5484D;color:#E5484D;background:#fff;display:grid;place-items:center;font-size:70px;line-height:1">؟</b>'); await s.w(400); for (const c of 'بسعقم') { s.text('#lt', c); s.snd('click', { vol: .5, rate: 1.2 }); await s.w(190); } s.sparks('#lt', '#E5484D'); s.snd('stamp'); await s.w(800);
      s.cap('اكتبوا كلمة لكل خانة'); s.set(sh()); await s.w(500); for (const [i, t] of ['محمد', 'ماعز', 'مفتاح', 'مصر'].entries()) { for (let k = 1; k <= t.length; k++) { s.text(`[data-f="${i}"]`, t.slice(0, k)); await s.w(48); } s.snd('pencil', { vol: .5, rate: 1.1 }); await s.w(230); } await s.w(300);
      s.cap('سلّمت؟ توقف أقلام الكل!'); s.say(0, 'سلّمت!', 2); s.snd('thud'); s.mood(1, 4); s.shake(); await s.w(900); s.hush(0); s.pts(0, '٤٠ نقطة'); s.pts(1, 'ناقصه خانة', false); await s.w(1700);
    }
  });
})();
