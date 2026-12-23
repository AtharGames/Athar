/* شرح متحرك قصير لـ«برا السالفة»، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const face = (n, a, x = '') => `<div class="lx" ${x}><span class="av">${LammaCast.svg(a)}</span><b>${n}</b></div>`;
  const css = document.createElement('style'); css.textContent = '.lx{display:grid;justify-items:center;width:92px;font-weight:700}.lx .av{width:74px}.lrow{display:flex;gap:14px;justify-content:center;align-items:end}.lc{width:92px;height:62px;border-radius:12px;display:grid;place-items:center;text-align:center;font-weight:700;font-size:16px;line-height:1.35;background:#FFF1DC;color:#2A1206;box-shadow:0 4px 0 rgba(0,0,0,.35);margin-bottom:8px;visibility:hidden}.lc.o{background:#2C5F8C;color:#fff}'; document.head.append(css);
  AtharExplain.scene({
    id: 'lamma-barra', title: 'برا السالفة', solo: true, at: '#none', quiet: /[?&]tv=1/.test(location.search), // شاشة العرض لا يغطيها الشرح
    go: 'فهمنا، يلا نلعب!',
    sum: [['١', 'شوف سرّك'], ['٢', 'اسألوا بعض'], ['٣', 'صوّتوا على اللي برا']],
    async run(s) {
      s.cap('كلكم تعرفون الكلمة… إلا واحد'); s.set(`<div class="lrow">${[['محمد', '000', 'ضب'], ['خالد', '350', 'برا!'], ['سعد', '610', 'ضب']].map(([n, a, w], i) => `<div style="display:grid;justify-items:center"><span class="lc${i === 1 ? ' o' : ''}" id="c${i}">${w}</span>${face(n, a)}</div>`).join('')}</div>`); await s.w(500); for (const i of [0, 2, 1]) { s.pop('#c' + i); s.snd('card', { vol: 0.6 }); await s.w(i === 2 ? 620 : 380); } await s.w(900);
      s.cap('اسألوا… وراقبوا مين يتلعثم'); s.set(`<div style="display:grid;gap:12px;justify-items:center"><div class="xq" style="font-size:20px;padding:12px 18px;margin:0" id="q">خالد، ينفع نربّيه في البيت؟</div><div class="lrow">${face('محمد', '001')}${face('خالد', '354')}</div><div class="xq" style="font-size:20px;padding:10px 18px;margin:0;visibility:hidden" id="a">إيه… على حسب</div></div>`); await s.w(1300); s.pop('#a'); s.snd('tap2', { rate: 0.8 }); await s.w(1500);
      s.cap('صوّتوا… وانقفل الباب في وجهه'); s.set(`<div style="position:relative;width:178px;height:232px;margin:0 auto">${LammaGames.barra.parts.door('1')}<div style="position:absolute;width:74px;left:52px;bottom:-4px;z-index:4" id="k"><span class="av">${LammaCast.svg('354')}</span></div></div>`); await s.w(900); const d = s.el('.door'); d.classList.add('slam'); d.dataset.o = '0'; await s.w(230); s.shake(); s.snd('thud', { rate: 0.7 }); s.sparks('#k', '#FF8A3D'); await s.w(1700);
    }
  });
})();
