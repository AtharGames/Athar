/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const plot = (id, d, x, y, n, p, c) => `<path id="${id}" d="${d}" fill="${c}" stroke="#0B1F1A" stroke-width="4" stroke-linejoin="round"/><text x="${x}" y="${y}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${n}</text><text id="${id}p" x="${x}" y="${y + 24}" text-anchor="middle" font-size="18" font-weight="700" fill="#FFE9A6">${p}</text>`;
  const map = () => AtharExplain.h.svg(plot('a', 'M20 18H150V98H20Z', 85, 50, 'العارض', '١٠', '#5B6B2E') + plot('b', 'M150 18H322V98H150Z', 236, 50, 'النرجس', '٧', '#1E6A8C') + plot('c', 'M20 98H190V190H20Z', 105, 138, 'الملقا', '١٣', '#8C2F3A') + plot('d', 'M190 98H322V190H190Z', 256, 138, 'الياسمين', '٩', '#2F7D63'));
  AtharExplain.scene({
    id: 'sak', title: 'صَكّ',
    sum: [['؟', 'جاوبوا واكسبوا ١٠ آلاف'], ['▤', 'اشتروا حيًّا بصك'], ['↗', 'الأعلى ثروة يفوز']],
    async run(s) {
      s.cap('جواب صح = عشرة آلاف ريال'); s.set('<div style="display:grid;gap:6px;justify-items:center"><b style="font-size:19px;color:var(--text-2)">بالجيب</b><b id="c" style="font-size:52px;line-height:1.3">٠</b></div>'); await s.w(700); s.count('#c', 0, 10000, 800); s.pts(0, '+١٠ آلاف'); await s.w(1300);
      s.cap('اشتروا أرضًا… أو احفظوها'); s.set(map()); await s.w(900); await s.tap('#b', { sound: 'stamp' }); s.rest(); s.el('.xp-shot svg').insertAdjacentHTML('beforeend', '<g id="sk" style="transform-origin:236px 58px"><rect x="196" y="34" width="80" height="46" rx="8" fill="#fff" stroke="#C43D37" stroke-width="5" transform="rotate(-9 236 58)"/><text x="236" y="65" text-anchor="middle" font-size="20" font-weight="700" fill="#C43D37" transform="rotate(-9 236 58)">الصقور</text></g>'); s.pop('#sk'); s.pts(0, 'الصك باسمكم'); await s.w(1000);
      s.cap('وكل جولة الأسعار تتغيّر!'); s.set(map()); await s.w(700); for (const [i, v, up] of [['a', '٨ ▼', 0], ['c', '١١ ▼', 0], ['d', '١٠ ▲', 1], ['b', '١٦ ▲', 1]]) { s.text(`#${i}p`, v); s.el(`#${i}p`).setAttribute('fill', up ? '#7CF0B4' : '#FFB4AD'); s.snd('page', { vol: .5, rate: up ? 1.2 : .9 }); await s.w(270); } s.sparks('#bp'); s.pts(0, 'ربحتوا ٩ آلاف'); s.pts(1, 'نزلت أرضهم', false); await s.w(1700);
    }
  });
})();
