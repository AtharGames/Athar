/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js، والرسوم من art.js و camp.js نفسها */
(() => {
  'use strict';
  const K = window.KashtaArt, C = window.KashtaCamp, D = window.KashtaData, Z = '../../../kashta/sounds/', ic = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`, ZN = { wadha: { d: 9, t: [2, 2, 1, 2, 2] } };
  const it = (id, l, t, ar) => { const x = D.BY[id]; return `<b class="xk-it" data-e="${id}" style="left:${l}px;top:${t}px"><i>${K.pic(id, ZN, '', 1)}</i><u>${ar(x.p)}</u><s>${ar('+' + x.v)}</s></b>`; };
  AtharExplain.scene({
    id: 'kashta', plain: true, title: 'كشتة القروم',
    sum: [[ic('<path d="M4 9l2-5h12l2 5M4 9h16v11H4zM4 9q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0"/>'), 'اشتروا من السوقين'], [ic('<path d="M2 20L12 5l10 15zM9 20q0-6 3-6t3 6"/>'), 'جهّزوا مخيمكم على الطلب'], [ic('<path d="M7 9h10l-1 10H8zM17 11q4 0 3 4t-4 3M9 9V5h6v4"/>'), 'واللي يعجب أبو صالح يكشت معهم']],
    async run(s) {
      const items = ['byt', 'wadha', 'dallah', 'samr', 'sadu', 'marka', 'qidr', 'naimi3', 'fanous']; await Promise.race([C.load(items, ZN), s.w(900)]);
      s.cap('معكم ٣٠٠٠ ريال وسوقين');
      s.set(`<div class="xk"><em class="xk-s g">الأغراض</em><em class="xk-s m">المواشي</em>${it('byt', 270, 40, s.ar)}${it('dallah', 188, 40, s.ar)}${it('qidr', 270, 124, s.ar)}${it('samr', 188, 124, s.ar)}${it('wadha', 92, 40, s.ar)}${it('naimi3', 10, 40, s.ar)}<b class="xk-cash" data-e="cash">٣٠٠٠ ريال</b></div>`);
      await s.w(800); await s.tap('[data-e="byt"]', { sound: Z + 'coins' }); s.on('[data-e="byt"]', 'sold'); s.text('[data-e="cash"]', '٢٥٠٠ ريال'); s.pts(0, '+٦٠'); await s.w(700); await s.tap('[data-e="wadha"]', { sound: Z + 'coins' }); s.on('[data-e="wadha"]', 'sold'); s.text('[data-e="cash"]', '٧٠٠ ريال'); s.pts(0, '+٢٦٠'); await s.w(800);

      s.cap('كل شي يدخل مخيمكم ونقاطه معه');
      s.set('<div class="xk"><canvas width="720" height="424"></canvas></div>'); const c = s.el('.xp-shot:not(.out) canvas') || s.el('canvas'), x = c.getContext('2d'), t0 = performance.now(), seq = ['byt', 'sadu', 'wadha', 'dallah', 'samr'];
      const f = (t) => { if (!c.isConnected) return; const e = (t - t0) / 1000 - 0.35, n = Math.max(0, Math.min(seq.length, Math.floor(e / 0.62) + 1)), i = n - 1, k = Math.min(1, (e - i * 0.62) / 0.9); C.draw(x, 720, 424, { items: seq.slice(0, n), z: ZN, enter: n && k < 1 ? { id: seq[i], k } : null, t: t / 1000, night: Math.min(0.5, Math.max(0, e) * 0.13), quiet: true }); requestAnimationFrame(f); }; requestAnimationFrame(f);
      for (let i = 0; i < seq.length; i++) { await s.w(i ? 500 : 620); s.snd(Z + (seq[i] === 'wadha' ? 'step' : 'drop'), { vol: 0.8, rate: 0.95 + i * 0.05 }); } s.pts(0, '+٤٠٥'); await s.w(1200);

      s.cap('وأبو صالح يقيّم على طلبه'); s.hush(0);
      s.set(`<div class="xk"><i class="xk-man">${K.svg('man', K.man('saleh', { pose: 'cup' }))}</i><b class="xk-say">ليلة باردة، وأبي قهوة زينة</b><ul class="xk-b">${[['الجلسة كاملة', 0.86], ['على الطلب', 0.75], ['الحلال وزينه', 0.9]].map(([n, v], i) => `<li data-e="b${i}"><span>${n}</span><i style="--v:${v}"></i></li>`).join('')}</ul></div>`);
      await s.w(1100); for (let i = 0; i < 3; i++) { s.on(`[data-e="b${i}"]`, 'on'); s.snd('cup', { vol: 0.6, rate: 1 + i * 0.12 }); await s.w(480); } s.say(0, 'أبو صالح عندنا!', 2); s.say(1, 'الجاية لنا…', 1); await s.w(1700);
    }
  });
})();
