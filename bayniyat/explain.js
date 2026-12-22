/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  AtharExplain.scene({
    id: 'bayniyat', title: 'بينيات أثَر', at: '#hero .lead', who: ['الصقور', 'النمور'],
    sum: [['⟳', 'اختاروا فاصلًا'], ['▤', 'خطواته وأمثلته جاهزة'], ['▶', 'شغّلوه بين الجولات']],
    async run(s) {
      const c = ['#F97352', '#22A6A0', '#F2B53A'];
      s.cap('تعبتوا من الأسئلة؟ خذوا فاصلًا'); s.set(`<div style="display:flex;gap:12px">${['حركي', 'ذهني', 'قرآن وسنّة'].map((t, i) => `<b data-k="${i}" style="width:98px;height:128px;border-radius:18px;background:${c[i]};color:#1b1010;display:grid;place-items:center;font-size:18px;visibility:hidden">${t}</b>`).join('')}</div>`); await s.w(250); for (let i = 0; i < 3; i++) { s.pop(`[data-k="${i}"]`); s.snd('deal', { vol: .6, rate: 1 + i * .08 }); await s.w(260); } await s.w(500); await s.tap('[data-k="0"]', { sound: 'card' }); await s.w(500);
      s.cap('خطواته وأمثلته جاهزة قدّامك'); s.set(`<div style="width:280px;border-radius:18px;overflow:hidden;background:var(--solid);border:2px solid var(--line)"><div style="background:${c[0]};color:#1b1010;font-weight:700;font-size:20px;padding:10px">غطاء القلم</div>${['القلم في يد والغطاء في الثانية', 'خلف الرأس', 'أول من يغطيه يكسب'].map((t, i) => `<p data-l="${i}" style="margin:0;padding:9px 14px;text-align:start;font-size:16px;font-weight:700;visibility:hidden"><i style="font-style:normal;color:${c[0]}">${s.ar(i + 1)}</i>  ${t}</p>`).join('')}</div>`); await s.w(500); for (let i = 0; i < 3; i++) { s.pop(`[data-l="${i}"]`); s.snd('page', { vol: .4, rate: 1.1 + i * .1 }); await s.w(420); } await s.w(700);
      s.cap('خمس دقائق حماس… وترجعون للمسابقة'); s.set('<b id="tm" style="width:140px;height:140px;border-radius:50%;border:10px solid #22A6A0;display:grid;place-items:center;font-size:40px">٣</b>'); for (const n of ['٣', '٢', '١', 'يلا!']) { s.text('#tm', n); s.snd('click', { vol: .7 }); s.el('#tm').animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], 300); await s.w(420); } s.sparks('#tm'); s.pts(1, 'غطّاه أول!'); s.mood(0, 2); await s.w(1500);
    }
  });
})();
