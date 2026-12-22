/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const bell = '<div id="bl" style="width:170px;height:170px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#7DB6FF,#1E6FE0 60%,#1249A6);border:10px solid #DCE9FA;display:grid;place-items:center;color:#fff;font-size:30px;font-weight:700;box-shadow:0 12px 0 #0D3C8C;transition:background .2s">اضغط!</div>';
  AtharExplain.scene({
    id: 'buzzer', title: 'جرس أثَر', who: ['فهد', 'سعد'],
    sum: [['▣', 'ادخلوا بالرمز'], ['●', 'اضغطوا بسرعة'], ['١', 'الأسرع يجاوب']],
    async run(s) {
      s.cap('كل واحد يدخل من جواله بالرمز'); s.set('<div style="padding:16px 34px;border-radius:20px;background:var(--solid);border:3px solid var(--line)"><small style="font-size:17px;color:var(--text-2)">رمز الغرفة</small><b id="cd" style="display:block;font-size:46px;letter-spacing:0;color:var(--accent);line-height:1.3;min-height:60px"></b></div>'); await s.w(500); for (let i = 1; i <= 5; i++) { s.text('#cd', '٤٢٧١٥'.slice(0, i)); s.snd('click', { vol: .6, rate: 1.1 }); await s.w(170); } s.pts(0, 'دخل'); await s.w(250); s.pts(1, 'دخل'); await s.w(600);
      s.cap('يسأل المقدّم… اضغط!'); s.set(bell); s.mood(0, 1); s.mood(1, 1); await s.w(1000); await s.tap('#bl', { sound: 'cup' }); s.el('#bl').style.background = 'radial-gradient(circle at 35% 28%,#FFD98A,#F59E0B 60%,#B86F00)'; s.text('#bl', 'أنت الأول!'); s.sparks('#bl'); s.mood(0, 2); await s.w(1000);
      s.cap('والترتيب بأجزاء الثانية'); s.set(`<div style="display:grid;gap:10px;width:280px">${[['١', 'فهد', '٠٫٥٢ ث', '#F59E0B'], ['٢', 'سعد', '+٠٫١٤ ث', 'var(--solid)']].map(([n, t, v, c], i) => `<div style="display:flex;gap:14px;align-items:center;padding:13px 18px;border-radius:16px;background:${c};color:${i ? 'var(--text)' : '#1c1300'};border:2px solid var(--line);font-size:20px;font-weight:700"><b>${n}</b><span style="flex:1;text-align:start">${t}</span><span dir="ltr">${v}</span></div>`).join('')}</div>`); s.pts(0, 'يجاوب'); s.pts(1, 'ينتظر دوره', false); await s.w(1900);
    }
  });
})();
