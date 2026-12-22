/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const HX = (x, y) => { const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; p.push(`${(x + 27 * Math.cos(a)).toFixed(1)},${(y + 27 * Math.sin(a)).toFixed(1)}`); } return p.join(' '); };
  const L = ['ب', 'س', 'ن', 'ق', 'ر', 'ح', 'م', 'ت', 'ع', 'د', 'ف', 'ك', 'ج', 'ص', 'ي', 'ل'];
  AtharExplain.scene({
    id: 'hex', title: 'حروف', who: ['الأخضر', 'البرتقالي'], col: ['#22B14C', '#FF7F27'],
    sum: [['ح', 'اختاروا حرفًا'], ['؟', 'الجواب يبدأ به'], ['⇅', 'اربطوا طرفي اللوحة']],
    async run(s) {
      const C = ['#22B14C', '#FF7F27']; let g = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 84 + c * 48 + (r % 2) * 24, y = 38 + r * 43, i = r * 4 + c; g += `<g data-h="${i}"><polygon points="${HX(x, y)}" fill="#fff" stroke="#4C1D95" stroke-width="4" style="transition:fill .3s"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="24" font-weight="700" fill="#4C1D95">${L[i]}</text></g>`; }
      const own = (i, k) => { const e = s.el(`[data-h="${i}"]`); e.querySelector('polygon').style.fill = C[k]; e.querySelector('text').setAttribute('fill', '#fff'); s.snd('card', { vol: .6, rate: 1 + k * .1 }); };
      const board = AtharExplain.h.svg(`<path d="M50 4H296L270 22H76Z M50 202H296L270 186H76Z" fill="${C[0]}"/><path d="M44 8L68 26V180L44 198Z M304 8L282 26V180L304 198Z" fill="${C[1]}"/>${g}`);
      s.cap('اختاروا حرفًا… وجوابه يبدأ به'); s.set(board); await s.w(900); await s.tap('[data-h="2"]'); s.say(0, 'نون: نخلة!', 1); await s.w(900); own(2, 0); s.pts(0, 'صح!'); await s.w(600);
      s.cap('كل جواب صح يلوّن خلية'); s.rest(); s.hush(0); for (const [i, k] of [[4, 1], [6, 0], [5, 1], [9, 0]]) { own(i, k); await s.w(420); } await s.w(300);
      s.cap('وأول من يربط طرفيه يفوز!'); await s.w(300); own(13, 0); await s.w(300); [2, 6, 9, 13].forEach((i, k) => s.el(`[data-h="${i}"]`).animate([{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 420, delay: k * 110 })); s.sparks('[data-h="9"]'); s.pts(0, 'اكتمل الطريق'); s.pts(1, 'فاتكم!', false); await s.w(1700);
    }
  });
})();
