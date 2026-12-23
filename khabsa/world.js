/* =========================================================
   خبصة | عالم اللعبة: عشب مقصوص، أنهار من ورق، وكراتين. رسوم أصلية كلها.
   كل دالة ترجع SVG بوحدات الملعب (360×480)
   ========================================================= */
window.World = (() => {
  'use strict';
  const INK = '#2B2118', KR = '#D9A566', KD = '#B97F40', KL = '#E9BF85', SH = 'rgba(24,60,28,.34)';
  const ol = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const line = (pts, close) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (close ? 'Z' : '');

  const grass = (w, h) => { let s = `<path d="M0 0h${w}v${h}H0z" fill="#7CC957"/>`; for (let y = 0; y < h; y += 80) s += `<path d="M0 ${y}h${w}v40H0z" fill="#86D160"/>`; return s; };
  const river = (r) => { const d = line(r.p, r.loop), P = (c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
    return P('#4E9C3B', r.w + 15) + P(INK, r.w + 6) + P('#4DB2E3', r.w) + P('#6CC5EE', r.w - 16) + P('#E8F8FF', 3.500, 'class="wv" stroke-dasharray="15 41" stroke-linecap="round"') +
      `<g transform="translate(0 ${r.loop ? 0 : r.w * .23})">${P('#BFE9FA', 3, 'class="wv b" stroke-dasharray="9 47" stroke-linecap="round"')}</g><g transform="translate(0 ${r.loop ? 0 : -r.w * .25})">${P('#BFE9FA', 3, 'class="wv c" stroke-dasharray="12 44" stroke-linecap="round"')}</g>`; };
  // كرتونة صلبة من فوق مع وجه أمامي
  function box(x, y, w, h, tape = '#F2E3B6') {
    const f = Math.min(13, h * .3), l = x - w / 2, t = y - h / 2, tall = h > w * 1.2, s = Math.min(15, Math.min(w, h) * .3);
    return `<path d="M${l + 5} ${t + 6}h${w}v${h}h${-w}z" fill="${SH}"/><path d="M${l} ${t}h${w}v${h}h${-w}z" fill="${KR}" ${ol()}/>` +
      (tall ? `<path d="M${x - s / 2} ${t + 1.500}h${s}v${h - f - 1}h${-s}z" fill="${tape}"/>` : `<path d="M${l + 1.500} ${t + (h - f) / 2 - s / 2}h${w - 3}v${s}h${3 - w}z" fill="${tape}"/>`) +
      `<path d="M${l} ${t + h - f}h${w}v${f}h${-w}z" fill="${KD}" ${ol(2.500)}/><path d="M${l + 7} ${t + h - f / 2}h${w * .3}" ${ol(2)} opacity=".45"/>`;
  }
  const MARK = [(x, y) => `<path d="M${x} ${y - 11}l3.300 7 7.700.9-5.700 5.200 1.500 7.600-6.800-3.800-6.800 3.800 1.500-7.600-5.700-5.200 7.700-.9z" fill="#FFF6E3" ${ol(2)}/>`, (x, y) => `<circle cx="${x}" cy="${y}" r="8.500" fill="#FFF6E3" ${ol(2)}/><circle cx="${x}" cy="${y}" r="3" fill="${INK}"/>`, (x, y) => `<path d="M${x} ${y - 10}l10.500 18h-21z" fill="#FFF6E3" ${ol(2)}/>`];
  // كرتونة لها فم تدخله الكرة. d: جهة الفم (0 أعلى، 1 يمين، 2 أسفل، 3 يسار)
  function mouth(x, y, d, c, mk) {
    const T = 27; let s = `<path d="M${x - T + 5} ${y - T + 6}h54v54h-54z" fill="${SH}"/>`;
    const lip = { 2: [`M${x - T} ${y + T}l-9 13h20l5-13zM${x + T} ${y + T}l9 13h-20l-5-13z`, `M${x - 19} ${y + 1}h38v26h-38z`], 0: [`M${x - T} ${y - T}l-9-13h20l5 13zM${x + T} ${y - T}l9-13h-20l-5 13z`, `M${x - 19} ${y - T}h38v13h-38z`], 1: [`M${x + T} ${y - T}l13-9v20l-13 5zM${x + T} ${y + T}l13 9v-20l-13-5z`, `M${x + 14} ${y - 19}h13v38h-13z`], 3: [`M${x - T} ${y - T}l-13-9v20l13 5zM${x - T} ${y + T}l-13 9v-20l13-5z`, `M${x - T} ${y - 19}h13v38h-13z`] }[d];
    s += `<path d="${lip[0]}" fill="${KL}" ${ol(2.500)}/><path d="M${x - T} ${y - T}h54v54h-54z" fill="${KR}" ${ol()}/>`;
    if (d === 2) s += `<path d="M${x - T} ${y - 5}h54v32h-54z" fill="${KD}" ${ol(2.500)}/><path d="M${x - T + 1.500} ${y - T + 1.500}h51v19h-51z" fill="${c}"/>`;
    else s += d === 0 ? `<path d="M${x - T + 1.500} ${y - 9}h51v34h-51z" fill="${c}"/>` : `<path d="M${d === 1 ? x - T + 1.500 : x - 10} ${y - T + 1.500}h37v51h-37z" fill="${c}"/>`;
    s += `<path d="${lip[1]}" fill="${INK}"/>`;
    return s + MARK[mk || 0](x + [0, -7, 0, 7][d], y + [7, 0, -16, 0][d]);
  }
  const roof = (b) => { const l = b.x - b.w / 2 - 5, t = b.y - b.h / 2 + 7, w = b.w + 10, h = b.h - 14; let s = `<path d="M${l + 5} ${t + 6}h${w}v${h}h${-w}z" fill="${SH}"/><path d="M${l} ${t}l-6-12h16l3 12zM${l + w} ${t}l6-12h-16l-3 12zM${l} ${t + h}l-6 12h16l3-12zM${l + w} ${t + h}l6 12h-16l-3-12z" fill="${KL}" ${ol(2.500)}/><path d="M${l} ${t}h${w}v${h}h${-w}z" fill="${KR}" ${ol()}/><path d="M${b.x - 8} ${t + 1.500}h16v${h - 3}h-16z" fill="#F2E3B6"/>`;
    [t + h * .3, t + h * .66].forEach((y) => { s += `<path d="M${b.x - 11} ${y + 7}l11-13 11 13" fill="none" ${ol(4)}/>`; }); return s; };
  const plank = (b) => { const l = b.x - b.w / 2, t = b.y - b.h / 2; let s = `<path d="M${l - 4} ${t + 5}h${b.w + 14}v${b.h}H${l - 4}z" fill="${SH}"/><path d="M${l} ${t}h${b.w}v${b.h}h${-b.w}z" fill="${b.roof ? '#6B4A26' : KL}" ${ol(2.500)}/>`;
    if (!b.roof) for (let y = t + 13; y < t + b.h - 4; y += 13) s += `<path d="M${l + 3} ${y}h${b.w - 6}" stroke="${KD}" stroke-width="2"/>`;
    return s + [l - 5, l + b.w - 1].map((x) => `<path d="M${x} ${t}h6v${b.h}h-6z" fill="${KD}" ${ol(2.500)}/>`).join(''); };
  const tree = ([x, y, r]) => { const q = r + 4, lobe = [0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047 + .3; return `<circle cx="${(x + Math.cos(a) * q * .55).toFixed(1)}" cy="${(y + Math.sin(a) * q * .55).toFixed(1)}" r="${(q * .52).toFixed(1)}"/>`; }).join('');
    return `<circle cx="${x + 5}" cy="${y + 7}" r="${q}" fill="${SH}"/><g fill="${INK}" ${ol(6)}>${lobe}</g><g fill="#3D9A44">${lobe}</g><circle cx="${x - q * .22}" cy="${y - q * .25}" r="${q * .5}" fill="#59B552"/><path d="M${x - q * .45} ${y - q * .1}q${q * .15} ${-q * .4} ${q * .5} ${-q * .42}" fill="none" stroke="#A5E07E" stroke-width="3" stroke-linecap="round"/>`; };
  const stone = ([x, y, r]) => `<circle cx="${x + 4}" cy="${y + 5}" r="${r}" fill="${SH}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#B9C4C9" ${ol()}/><path d="M${x - r * .5} ${y - r * .15}q${r * .2} ${-r * .5} ${r * .7} ${-r * .45}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  const mound = ([x, y, r]) => `<circle cx="${x + 3}" cy="${y + 5}" r="${r}" fill="${SH}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#5DB043" ${ol(2.500)}/><circle cx="${x}" cy="${y}" r="${r * .7}" fill="#79C653"/><circle cx="${x}" cy="${y}" r="${r * .38}" fill="#A4E07A"/>` + [0, 1, 2, 3].map((i) => `<path d="M0 ${-r * .52}l-5 6M0 ${-r * .52}l5 6" transform="translate(${x} ${y}) rotate(${i * 90 + 45}) translate(0 ${-r * .3})" stroke="#2F7038" stroke-width="3" stroke-linecap="round"/>`).join('');
  const board = (b) => `<g transform="translate(${b.x} ${b.y}) rotate(${b.a * 57.2958})"><path d="M${-b.w / 2 + 4} ${-b.h / 2 + 5}h${b.w}v${b.h}h${-b.w}z" fill="${SH}"/><path d="M${-b.w / 2} ${-b.h / 2}h${b.w}v${b.h}h${-b.w}z" fill="#E8593F" ${ol()}/><path d="M${-b.w / 2 + 10} 0h${b.w - 20}" stroke="#FFF6E3" stroke-width="3" stroke-dasharray="7 7"/></g>`;
  const flower = (x, y, c) => `<path d="M${x} ${y}v9" stroke="#2F7D3B" stroke-width="2.500"/><g fill="${c}"><circle cx="${x - 3.500}" cy="${y}" r="3.500"/><circle cx="${x + 3.500}" cy="${y}" r="3.500"/><circle cx="${x}" cy="${y - 3.500}" r="3.500"/><circle cx="${x}" cy="${y + 3.500}" r="3.500"/></g><circle cx="${x}" cy="${y}" r="2.300" fill="${INK}"/>`;
  const tuft = (x, y) => `<path d="M${x - 6} ${y}q1-6-3-9M${x} ${y}v-11M${x + 6} ${y}q-1-6 3-9" fill="none" stroke="#4E9C3B" stroke-width="3" stroke-linecap="round"/>`;
  const fan = (f) => { const D = [[0, 1], [-1, 0], [0, -1], [1, 0]][f.d], x = Math.max(24, Math.min(336, f.x + D[0] * (f.w / 2 + 8))), y = Math.max(24, Math.min(456, f.y + D[1] * (f.h / 2 + 8)));
    let s = `<g class="wind">`; const n = 4, v = f.d % 2 === 0; for (let i = 0; i < n; i++) { const o = (i + .5) / n - .5; s += v ? `<path d="M${f.x + o * f.w} ${f.y - D[1] * -f.h / 2}V${f.y + D[1] * -f.h / 2}"/>` : `<path d="M${f.x + D[0] * f.w / 2} ${f.y + o * f.h}H${f.x - D[0] * f.w / 2}"/>`; }
    return { under: s + '</g>', over: box(x, y, 38, 42) + `<g transform="translate(${x} ${y - 4})"><circle r="15" fill="#FFF6E3" ${ol(2.500)}/><g class="blades">${[0, 90, 180, 270].map((a) => `<path d="M0 0Q2-13 11-9Q9-1 0 0" fill="#E8593F" ${ol(1.800)} transform="rotate(${a})"/>`).join('')}</g><circle r="3" fill="${INK}"/></g>` }; };
  const cup = ([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#A4E07A"/><circle cx="${x}" cy="${y}" r="13" fill="${INK}"/><path d="M${x - 11} ${y + 5}a12 12 0 0 0 22 0" fill="#5a4632"/>`;
  const flag = ([x, y], down) => `<g class="flag"><path d="M${x} ${y}v-46" ${ol(4)}/><path d="M${x} ${y - 47}l27 9-27 10z" fill="#E8593F" ${ol(2.500)}/></g>`;

  // نبات عشوائي ثابت لا يغطي شيئًا مهمًا
  function plants(L) {
    const r = Core.rng(L.n + 'z'), free = (x, y) => !L.water[(y | 0) * 360 + (x | 0)] && !L.water[Math.min(479, y + 10 | 0) * 360 + (x | 0)] && !L.solid.some((s) => Math.hypot(s.x - x, s.y - y) < Math.max(s.u, s.v) + 16) && !L.stone.concat(L.tree, L.mound).some((c) => Math.hypot(c[0] - x, c[1] - y) < c[2] + 14) && Math.hypot(L.hole[0] - x, L.hole[1] - y) > 40;
    let deco = ''; for (let i = 0; i < 46; i++) { const x = 22 + r() * 316, y = 26 + r() * 430, c = r(); if (free(x, y)) deco += c < .55 ? tuft(x, y) : flower(x, y, ['#FFF6E3', '#F7C94B', '#F49AB1'][c * 97 % 3 | 0]); }
    return deco;
  }
  // رسم أرض ملاعب سكن الجامعة: طرق ودوّار وساحة وملعب سلة وممشى
  const RD = (d, w) => `<path d="${d}" fill="none" stroke="#F3E8D2" stroke-width="${w + 9}"/><path d="${d}" fill="none" stroke="#8D8B8E" stroke-width="${w}"/>`, DS = (d) => `<path d="${d}" fill="none" stroke="#FFF6E3" stroke-width="3" stroke-dasharray="14 12"/>`;
  const GROUND = {
    flats: `<path d="M0 0h360v480H0z" fill="#EAD6B4"/><path d="${[...Array(12)].map((_, i) => `M${i * 32} 0v480`).join('') + [...Array(16)].map((_, i) => `M0 ${i * 32}h360`).join('')}" stroke="#DEC59C" stroke-width="1.500"/>${RD('M180 480V150', 74)}${RD('M0 292H360', 48)}<circle cx="180" cy="236" r="58" fill="#F3E8D2"/><circle cx="180" cy="236" r="53" fill="#8D8B8E"/><path d="M143 200v130h74V200zM120 268h120v48H120z" fill="#8D8B8E"/>${DS('M180 470V330M8 292H120M240 292H352')}<path d="M9 74h342v72H9z" fill="#F1E2C6"/>${[...Array(20)].map((_, i) => `<path d="M${22 + (i % 10) * 35} ${84 + (i / 10 | 0) * 50}l7 7-7 7-7-7z" fill="${i % 3 ? '#E3CBA2' : '#B9CCD1'}"/>`).join('')}`,
    villas: `<path d="M0 0h360v480H0z" fill="#E6CF9F"/>${RD('M0 322H360', 34)}${DS('M8 322H352')}${RD('M180 480V340', 60)}<path d="M150 338h60v10h-60z" fill="#8D8B8E"/>${DS('M180 470V350')}<path d="M70 210h220v104H70z" transform="translate(0 -2)" fill="#F3E8D2"/><path d="M76 216h208v88H76z" fill="#3F8FB8"/><path d="M76 240h34v42H76zM250 240h34v42h-34z" fill="#D9774A"/><path d="M80 220h200v80H80zM180 220v80" fill="none" stroke="#FFFDF5" stroke-width="3"/><circle cx="180" cy="260" r="15" fill="none" stroke="#FFFDF5" stroke-width="3"/><path d="M80 228q62 32 0 64M280 228q-62 32 0 64" fill="none" stroke="#FFFDF5" stroke-width="3"/><path d="M9 92h196v112H9z" fill="#83C95C"/><path d="M219 64h132v93H219z" fill="#83C95C"/>`,
    garden: `${RD('M74 480V270', 60)}<path d="M9 276h342v66H190" fill="none"/><path d="M100 306H351" stroke="#E9D9B6" stroke-width="22"/><path d="M150 306V60" stroke="#E9D9B6" stroke-width="20"/><circle cx="150" cy="180" r="52" fill="#E9D9B6"/><path d="M150 180H351" stroke="#E9D9B6" stroke-width="0"/>` };
  // أرض الملعب ثلاثي الأبعاد: بلا أشياء بارزة، والنهر يُقصّ منها
  const floor = (L, th) => (th ? `<path d="M0 0h360v480H0z" fill="${th.a}"/>` + [...Array(6)].map((_, i) => `<path d="M0 ${i * 80 + 20}q90-16 180 0t180 0v34q-90 16-180 0t-180 0z" fill="${th.b}"/>`).join('') + (L.sandy || []).map((c) => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${c[2]}" ry="${c[2]}" fill="#C99B5B" opacity=".55"/><ellipse cx="${c[0]}" cy="${c[1]}" rx="${c[2] * .72}" ry="${c[2] * .72}" fill="#B98648" opacity=".5"/>`).join('') : grass(360, 480)) + (GROUND[L.art] || '') + L.curves.map((r) => { const d = line(r.p, r.loop); return `<path d="${d}" fill="none" stroke="${th && L.th !== 'ahsa' ? '#C9A060' : '#4E9C3B'}" stroke-width="${r.w + 17}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${r.w + 5}" stroke-linejoin="round"/>`; }).join('') + `<ellipse cx="${L.tee[0]}" cy="${L.tee[1]}" rx="24" ry="19" fill="#F2E3B6" ${ol(2.500)}/>` + `<circle cx="${L.hole[0]}" cy="${L.hole[1]}" r="21" fill="#A4E07A"/><circle cx="${L.hole[0]}" cy="${L.hole[1]}" r="13.500" fill="${INK}"/>`;
  // ملعب كامل: طبقة تحت الكرات وطبقة فوقها
  function course(L) {
    const deco = plants(L);
    const fans = L.fan.map(fan);
    const under = grass(360, 480) + deco + L.curves.map(river).join('') + L.bridge.map(plank).join('') + L.mound.map(mound).join('') + fans.map((f) => f.under).join('') +
      `<ellipse cx="${L.tee[0]}" cy="${L.tee[1]}" rx="25" ry="17" fill="#F2E3B6" ${ol(2.500)}/>` + cup(L.hole);
    const mk = (c) => c;
    const over = `<path d="M0 0h360v480H0zM9 9v462h342V9z" fill="${KR}" fill-rule="evenodd"/><path d="M9 9h342v462H9z" fill="none" ${ol(3)}/><path d="M4.500 0v480M355.500 0v480M0 4.500h360M0 475.500h360" stroke="${KD}" stroke-width="2" stroke-dasharray="4 7"/>` +
      L.stone.concat(L.round || []).map(stone).join('') + (L.rect || []).map((b) => box(b.x, b.y, b.w, b.h)).join('') + L.board.map(board).join('') + L.box.map((b) => box(b.x, b.y, b.w, b.h)).join('') +
      L.tun.map((t) => mouth(t.b.x, t.b.y, t.b.d, Golf.COL[t.c], mk(t.c)) + mouth(t.a.x, t.a.y, t.a.d, Golf.COL[t.c], mk(t.c))).join('') +
      L.mover.map((b, i) => `<g class="mv" data-m="${i}">${box(0, 0, b.w, b.h, '#6FB1E0')}<g transform="translate(0 -6)"><circle cx="-8" r="3" fill="${INK}"/><circle cx="8" r="3" fill="${INK}"/><path d="M-5 6q5 4 10 0" fill="none" ${ol(2)}/></g></g>`).join('') +
      fans.map((f) => f.over).join('') + L.bridge.filter((b) => b.roof).map(roof).join('') + L.tree.map(tree).join('') + flag(L.hole);
    return { under, over };
  }

  // صورة مصغّرة لاختيار الملعب
  const TINT = { najd: ['#E8CA90', '#EFD5A0'], alula: ['#E7B57A', '#EEC28C'], jeddah: ['#EADCBE', '#F1E6CC'], ahsa: ['#93C961', '#9ED36B'] };
  const TONE = { house: '#FFF3DC', flat: '#E8C6A2', villa: '#F0DFBD', yard: '#CDB082', block: '#C9A877', car: '#F4F1EA', hedge: '#4E9B47', bed: '#8FA85A' };
  function mini(L) {
    const t = L.th && TINT[L.th], blob = ([x, y, r, k]) => (k === 'palm' ? tree([x, y, r + 5]) : k === 'island' || k === 'bush' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#86C862" ${ol(5)}/>` : k === 'lamp' || k === 'hoop' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF6E3" ${ol(5)}/>` : k === 'rock' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#D98E52" ${ol(5)}/>` : `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${k === 'pigeon' ? '#EBC791' : '#D9A66A'}" ${ol(5)}/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="#FFF3DC" ${ol(3)}/>`);
    return `<svg viewBox="0 0 360 480" aria-hidden="true">${floor(L, t ? { a: t[0], b: t[1] } : null)}${L.curves.map(river).join('')}${L.bridge.map(plank).join('')}${L.mound.map(mound).join('')}${cup(L.hole)}${L.rect.map((b) => (b.kind === 'none' ? '' : `<path d="M${b.x - b.w / 2} ${b.y - b.h / 2}h${b.w}v${b.h}h${-b.w}z" fill="${TONE[b.kind] || '#D9A66A'}" ${ol(5)}/>`)).join('')}${L.elephant ? `<g transform="translate(${L.elephant[0]} ${L.elephant[1]}) scale(28 -20) translate(0 -2.200)"><path d="M-3.500 0-3.700 1.100-3.550 2.300-3 3.500-2 4.350-.7 4.750.9 4.700 2.300 4.200 3.300 3.200 3.700 1.800 3.800 0 .55 0 .4 1.200-.1 2.050-.95 2.500-1.750 2.350-2.200 1.500-2.300 0Z" fill="#D98E52" stroke="${INK}" stroke-width=".22"/></g>` : ''}${L.round.map(blob).join('')}${L.stone.map(stone).join('')}${L.box.map((b) => box(b.x, b.y, b.w, b.h)).join('')}${L.tun.map((t) => (t.s ? blob([t.a.x, t.a.y, t.z, 'pigeon']) + blob([t.b.x, t.b.y, t.z, 'pigeon']) : mouth(t.b.x, t.b.y, t.b.d, Golf.COL[t.c], t.c) + mouth(t.a.x, t.a.y, t.a.d, Golf.COL[t.c], t.c))).join('')}${L.bridge.filter((b) => b.roof).map(roof).join('')}${L.tree.map(tree).join('')}<g transform="translate(${L.hole[0]} ${L.hole[1]}) scale(1.500) translate(${-L.hole[0]} ${-L.hole[1]})">${flag(L.hole)}</g><circle cx="${L.tee[0]}" cy="${L.tee[1]}" r="13" fill="#fff" ${ol(5)}/></svg>`;
  }

  // خلفية الصفحات: تلال ونهر وأشجار حول المحتوى
  const back = () => { const wide = innerWidth > innerHeight * 1.1; const rv = { w: 86, p: Golf.curve({ p: [[-40, 700], [60, 742], [190, 716], [300, 770], [440, 748]] }) }; let s = `<svg viewBox="${wide ? '-300 330 1000 560' : '0 0 400 860'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-300-400h1000v1400H-300z" fill="#7CC957"/>`;
    for (let y = -400; y < 900; y += 90) s += `<path d="M-300 ${y}h1000v45H-300z" fill="#86D160"/>`;
    const r = Core.rng('back'); for (let i = 0; i < 40; i++) { const x = 10 + r() * 380, y = 20 + r() * 640; s += r() < .6 ? tuft(x, y) : flower(x, y, ['#FFF6E3', '#F7C94B', '#F49AB1'][i % 3]); }
    return s + river({ w: rv.w, p: [[-300, 640]].concat(rv.p, [[700, 700]]) }) + tree([14, 640, 26]) + tree([392, 664, 30]) + tree([20, 830, 24]) + stone([350, 836, 15]) + '</svg>'; };
  // مشهد الرئيسية: الكرة تدخل كرتونة وتقفز من أختها عبر النهر
  const hero = (ch) => `<svg class="scene" viewBox="0 0 360 230" aria-hidden="true">${river({ w: 58, p: Golf.curve({ p: [[-30, 128], [70, 112], [180, 130], [290, 112], [400, 126]] }) })}
    ${mouth(84, 176, 1, '#E8593F', 0)}${mouth(268, 52, 3, '#E8593F', 0)}${tree([26, 62, 20])}${tree([334, 186, 18])}${stone([222, 196, 12])}${cup([64, 46])}${flag([64, 46])}<g class="hb"><circle r="10" fill="#fff" ${ol()}/><circle cx="-3" cy="-1" r="1.900" fill="${INK}"/><circle cx="4" cy="-1" r="1.900" fill="${INK}"/><path d="M-3 4q3 2.500 6 0" fill="none" ${ol(1.800)}/></g></svg>`;
  return { course, floor, mini, back, hero, box, mouth, tree, river, stone, flag, cup, grass, INK };
})();
