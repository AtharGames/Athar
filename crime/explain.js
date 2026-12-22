/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const cd = (t, k) => `<b data-k="${k}" style="width:88px;height:116px;border-radius:12px;background:#F4EFE3;color:#1a1a1a;border:3px solid #111;display:grid;place-items:center;font-size:18px;transition:opacity .3s,filter .3s">${t}</b>`;
  AtharExplain.scene({
    id: 'crime', title: 'مسرح جريمة', who: ['الإخاء', 'العطاء'],
    sum: [['▤', 'بطاقتك تستبعد احتمالًا'], ['؟', 'جاوبوا وخذوا ورقة خصم'], ['!', 'اتهموا القاتل']],
    async run(s) {
      s.cap('مين القاتل؟ بطاقاتكم تستبعد'); s.set(`<div style="display:flex;gap:14px">${cd('جاسر', 0) + cd('فيصل', 1) + cd('ماجد', 2)}</div>`); await s.w(1100); await s.tap('[data-k="0"]', { sound: 'card' }); s.el('[data-k="0"]').style.cssText += 'opacity:.35;filter:grayscale(1);text-decoration:line-through'; s.say(0, 'معنا، مو هو', 1); await s.w(1100);
      s.cap('جوابكم الصح ياخذ ورقة من خصم'); s.hush(0); s.pts(0, 'صح!'); await s.w(300); await s.tap('[data-k="2"]', { sound: 'card' }); s.el('[data-k="2"]').style.cssText += 'opacity:.35;filter:grayscale(1);text-decoration:line-through'; s.pts(1, 'راحت ورقتكم', false); await s.w(1100);
      s.cap('بقي واحد… اتهموه!'); s.say(0, 'فيصل!', 2); await s.tap('[data-k="1"]', { sound: 'stamp' }); s.rest(); const e = s.el('[data-k="1"]'); e.style.boxShadow = '0 0 0 6px #C8102E'; e.style.position = 'relative'; e.insertAdjacentHTML('beforeend', '<i id="gl" style="position:absolute;inset:auto -22px 8px;font-style:normal;font-size:20px;color:#C8102E;border:4px solid #C8102E;border-radius:10px;background:#fff;rotate:-9deg">القاتل</i>'); s.pop('#gl'); s.shake(); s.pts(0, 'انحلت القضية'); await s.w(1700);
    }
  });
})();
