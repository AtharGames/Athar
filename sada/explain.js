/* شرح متحرك قصير، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  const Z = window.SadaSound, E = window.SADA_SCENE.echo, ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const slab = (id, x, y, w, t, n) => `<g id="${id}" class="xs" style="transform-origin:${x + w / 2}px ${y + 17}px"><rect x="${x}" y="${y}" width="${w}" height="34" rx="3"/><text x="${x + w / 2}" y="${y + 23}" text-anchor="middle">${t}</text>${n ? `<text class="n" x="${x + 16}" y="${y + 23}" text-anchor="middle">${n}</text>` : ''}</g>`;
  const hill = `<g transform="translate(20 -4) scale(.3 .3)" class="mt echo"><path class="b" d="${E.d}"/><path class="l" d="${E.lit}"/><path class="d" d="${E.dark}"/><path class="r" d="${E.rim}"/></g>`;
  const board = `${hill}${slab('sa', 118, 34, 104, '١')}${slab('sb', 64, 82, 102, '٢')}${slab('sc', 176, 82, 102, '٣')}${slab('sd', 58, 130, 106, '٤')}${slab('se', 176, 130, 106, '٥')}<g id="wv"></g><g id="rk"></g>`;
  const arcs = (s, right, col, back) => { const g = s.el('#wv'), x0 = right ? 300 : 40, d = right ? -1 : 1; g.innerHTML = [0, 1, 2, 3].map((i) => { const x = back ? 170 : x0 + d * i * 26, y = back ? 40 : 190 - i * 18, r = 18 + i * 13; return back ? `<path d="M${170 - r} ${52 + r * .7}A${r} ${r} 0 0 0 ${170 + r} ${52 + r * .7}" style="stroke:${col};animation-delay:${i * 70}ms"/>` : `<path d="M${x - d * r * .2} ${y - r}A${r} ${r} 0 0 ${right ? 0 : 1} ${x + d * r * .7} ${y - r * .1}" style="stroke:${col};animation-delay:${i * 70}ms"/>`; }).join(''); };
  const rock = (s, x, k) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', 'M-11 -2L-7 -9L1 -11L9 -7L11 1L7 9L-2 11L-9 6Z'); e.setAttribute('class', 'xr'); s.el('#rk').append(e); e.style.transform = `translate(${x + k * 26}px,196px)`; e.animate([{ transform: 'translate(170px,20px)' }, { transform: `translate(${170 + (x - 170) * .4}px,70px) rotate(200deg)`, offset: .4 }, { transform: `translate(${x + k * 26}px,196px) rotate(420deg)` }], { duration: 520, easing: 'cubic-bezier(.5,0,.8,.6)' }); };
  const flip = (s, id, t, n) => { const e = s.el('#' + id); e.classList.add('up'); setTimeout(() => { const x = e.querySelector('text'); if (x) x.textContent = t; if (n) { const m = x.cloneNode(); m.setAttribute('class', 'n'); m.setAttribute('x', +x.getAttribute('x') - 34); m.textContent = n; x.setAttribute('x', +x.getAttribute('x') + 14); e.append(m); } }, 150); };
  AtharExplain.scene({
    id: 'sada', title: 'صدى', who: ['النماء', 'الإخاء'], col: ['#0FA3B1', '#E59A1C'],
    sum: [[ic('<path d="M5 9v6M9 6a9 9 0 0 1 0 12M14 3a14 14 0 0 1 0 18"/>'), 'نادوا بأشهر جواب'], [ic('<path d="M4 14l3-7 6-3 6 4 1 8-6 4-7-1z"/>'), 'ثلاثة أحجار تنقل الفرصة'], [ic('<path d="M3 20l6-12 4 6 3-4 5 10z"/>'), 'الأعلى بعد ٤ جولات يفوز']],
    async run(s) {
      s.cap('أشهر الأجوبة منقوشة على الجبل'); s.set(AtharExplain.h.svg(board)); await s.w(700); s.say(0, 'الخميس!', 2); await s.w(700);
      s.cap('لقيناه؟ يرجع الصدى ويقلب اللوح'); s.hush(0); arcs(s, true, s.COL[0]); Z.play('call'); await s.w(620); Z.play('echo'); arcs(s, true, '#FFC65C', true); await s.w(280); flip(s, 'sa', 'الخميس', '٢٢'); Z.play('slab'); s.sparks('#sa', '#FFC65C'); s.pts(0, '\u2066+٢٢\u2069'); await s.w(1500);
      s.cap('ما لقيناه؟ يطيح حجر… وثلاثة تنقل الفرصة');
      for (let i = 0; i < 3; i++) { if (!i) s.say(0, 'رمضان؟', 1); arcs(s, true, s.COL[0]); await s.w(i ? 200 : 520); rock(s, 292, -i); if (!i) Z.play('stone'); else s.snd('tap2', { vol: .7, rate: .8 }); s.mood(0, i === 2 ? 3 : 4); await s.w(480); }
      s.hush(0); s.say(1, 'الجمعة!', 2); await s.w(450); arcs(s, false, s.COL[1]); Z.play('call'); await s.w(480); flip(s, 'sb', 'الجمعة', '١٩'); Z.play('slab'); s.hush(1); s.pts(1, 'سرقوا النقاط'); s.sparks('#sb', '#FFC65C'); await s.w(1500);
    }
  });
})();
