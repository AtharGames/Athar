/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const K = window.HibrInk, W = 86, H = 58, X = (c) => 41 + c * 96, Y = (r) => 58 + r * 68;
  AtharExplain.scene({
    id: 'hibr', title: 'حِبْر',
    sum: [['◆', 'اختاروا خانة'], ['✓', 'صح؟ حبركم عليها'], ['◉', 'اختموا الفئة']],
    async run(s) {
      const cell = (c, r) => `<g id="c${c}${r}"><clipPath id="k${c}${r}"><rect x="${X(c)}" y="${Y(r)}" width="${W}" height="${H}" rx="8"/></clipPath><rect x="${X(c)}" y="${Y(r)}" width="${W}" height="${H}" rx="8" fill="#FFFDF5" stroke="#B8862F" stroke-width="2"/><text x="${X(c) + W / 2}" y="${Y(r) + 38}" text-anchor="middle" font-size="24" font-weight="700" fill="#2A1B10">${['٢٠٠', '٤٠٠', '٦٠٠'][c]}</text><g clip-path="url(#k${c}${r})"><circle class="ib" cx="${X(c) + W / 2}" cy="${Y(r) + H / 2}" r="56" style="transform-origin:${X(c) + W / 2}px ${Y(r) + H / 2}px;transform:scale(0);transition:transform .4s cubic-bezier(.16,1,.3,1)"/></g><text class="lt" x="${X(c) + W / 2}" y="${Y(r) + 42}" text-anchor="middle" font-family='"Aref Ruqaa Hibr"' font-weight="700" font-size="40" fill="#FFF8E8" style="opacity:0;transition:opacity .2s .25s"></text></g>`;
      const take = (id, k, l) => { const g = s.el('#c' + id); if (!g) return; const b = g.querySelector('.ib'), t = g.querySelector('.lt'); b.style.fill = s.COL[k]; b.style.transform = 'scale(1)'; t.textContent = l; t.style.opacity = 1; s.snd('pencil', { vol: 0.6 }); };
      let d = ''; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) d += cell(c, r);
      s.set(`<div style="position:relative;width:360px;height:300px;--paper:#FBF3E0">${AtharExplain.h.svg(`<rect x="22" y="12" width="316" height="196" rx="12" fill="#FBF3E0" stroke="#B8862F" stroke-width="3"/><text x="180" y="44" text-anchor="middle" font-size="21" font-weight="700" fill="#2A1B10">السيرة النبوية</text>${d}`)}<div id="sl" style="position:absolute;left:90px;top:18px;width:180px;opacity:0;color:${s.COL[0]}">${K.seal('ن')}</div></div>`);
      s.cap('اختاروا خانة… والأصعب أغلى'); await s.w(700); await s.tap('#c20'); s.say(0, 'جواب صح!', 2); await s.w(500); take('20', 0, 'ن'); s.sparks('#c20', s.COL[0]); s.pts(0, '+٦٠٠'); await s.w(1000); s.hush(0);
      s.cap('غلطوا؟ عشر ثوانٍ للي بعدهم'); await s.tap('#c10'); s.mood(0, 4); s.shake('#c10'); await s.w(500); take('10', 1, 'خ'); s.pts(1, '+٤٠٠'); s.mood(1, 2); await s.w(900);
      s.cap('أربع خانات من ست… ختمتوها!'); for (const id of ['00', '01', '11']) { take(id, 0, 'ن'); await s.w(260); } await s.w(250);
      const z = s.el('#sl'); if (z) z.animate([{ transform: 'scale(3) rotate(-26deg)', opacity: 0 }, { transform: 'scale(.94) rotate(-9deg)', opacity: 1, offset: 0.8 }, { transform: 'rotate(-9deg)', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.7,0,.9,.5)', fill: 'forwards' });
      await s.w(270); s.snd('stamp'); s.shake('#sl'); s.sparks('#sl', s.COL[0]); s.pts(0, '+٣٠٠'); s.mood(0, 2); await s.w(1700);
    }
  });
})();
