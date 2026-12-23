/* =========================================================
   خبصة | الشخصيات: 8 أشكال × 8 ألوان × 8 علامات وجه × 5 أغطية رأس × تعابير. رسوم أصلية.
   Cast.svg('3140', 'sly')  ← الشكل، اللون، علامة الوجه، غطاء الرأس (الرقمان الأخيران اختياريان)
   ========================================================= */
window.Cast = (() => {
  'use strict';
  const INK = '#2B2118';
  const COL = ['#D9A566', '#E8593F', '#FFF6E3', '#4FB39A', '#6FB1E0', '#F49AB1', '#B497E0', '#F7C94B'];
  const MARKS = ['بدون', 'شامة', 'نمش', 'لصقة', 'نظارة', 'شمسية', 'شنب', 'لحية'];
  const HATS = ['بدون', 'قبعة', 'طاقية', 'شماغ ومرزام', 'شماغ وعقال'];
  const shade = (h, f = 0.78) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const part = (av, i) => +((av || '')[i] || 0) || 0;
  /* لكل شكل: b(اللون، الظل، غطاء؟) الرسم، والوجه x y w z، وأعلى الرأس t ونصف عرضه h.
     مع غطاء الرأس تنطوي الآذان والمقابض حتى يستوي الغطاء */
  const K = [
    { x: 60, y: 73, w: 16, z: 1, t: 38, h: 38, b: (c, d, q) => (q ? '' : `<path d="M26 42 8 20q-2-5 4-4l36 8 10 16zM94 42l18-22q2-5-4-4l-36 8-10 16z" fill="${d}"/>`) + `<path d="M32 38h56q11 0 11 11v51q0 11-11 11H32q-11 0-11-11V49q0-11 11-11z" fill="${c}"/><path d="M88 40.500q9 0 9 9v50q0 9-9 9-5 0-3-5V45q-2-4.500 3-4.500z" fill="${d}" stroke="none"/><path d="M53 39.500h14v13l-3.500-3-3.500 3-3.500-3-3.500 3z" fill="#F2E3B6" stroke="none"/>` },
    { x: 60, y: 58, w: 13, z: 1, t: 24, h: 26, b: (c, d, q) => (q ? '' : `<path d="M36 30 24 10q-1-5 4-4l24 8 6 14zM84 30 96 10q1-5-4-4l-24 8-6 14z" fill="${d}"/>`) + `<path d="M44 24h32q10 0 10 10v67q0 10-10 10H44q-10 0-10-10V34q0-10 10-10z" fill="${c}"/><path d="M36.500 88h47v12q0 8.500-8 8.500h-31q-8 0-8-8.500z" fill="${d}" stroke="none"/><path d="M43 97h34" stroke="#FFF6E3" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="1 7"/>` },
    { x: 60, y: 82, w: 17, z: .86, t: 44, h: 46, b: (c, d, q) => `<path d="M20 43h80q9 0 9 9v49q0 9-9 9H20q-9 0-9-9V52q0-9 9-9z" fill="${c}"/><path d="M14 47q3-4 8-4h76q5 0 8 4L68 67q-8 5-16 0z" fill="${d}"/><path d="M14 105l22-18M106 105 84 87" stroke-width="3" fill="none"/>` + (q ? '' : '<path d="M60 58l3 5.500 6.200 1-4.500 4.300 1 6.200-5.700-3-5.700 3 1-6.200-4.500-4.300 6.200-1z" fill="#E8593F" stroke-width="2.500"/>') },
    { x: 60, y: 57, w: 14, z: 1, t: 21, h: 38, b: (c, d, q) => `<path d="M27 32h66l-8 71q-1 8-9 8H44q-8 0-9-8z" fill="${c}"/><path d="M31.500 78h57l-1.700 16H33.200z" fill="#FFF6E3" stroke-width="3"/><path d="M52 86q8-7 16 0-8 7-16 0z" fill="${d}" stroke="none"/>` + (q ? `<path d="M22 26q0-4 4-4h68q4 0 4 4v7H22z" fill="${d}"/>` : `<path d="M29 13q1-5 6-5h50q5 0 6 5l1.500 8h-65z" fill="${d}"/><path d="M20 24q0-4 4-4h72q4 0 4 4v9H20z" fill="${d}"/>`) },
    { x: 60, y: 73, w: 15, z: 1, t: 34, h: 28, b: (c, d, q) => (q ? `<path d="M28 48 36 34h48l8 14z" fill="${d}"/>` : `<path d="M28 46 42 22h36l14 24z" fill="${d}"/><path d="M42 10q0-4 4-4h28q4 0 4 4v13H42z" fill="${c}"/>`) + `<path d="M28 45h64v56q0 10-10 10H38q-10 0-10-10z" fill="${c}"/><path d="M30.500 97q8-7 15 0t15 0 15 0 14 0v3q0 8.500-8 8.500h-28q-8 0-8-8.500z" fill="#FFF6E3" stroke="none"/><path d="M28 97q9-8 16 0t16 0 16 0 16 0" fill="none" stroke-width="3"/>` },
    { x: 57, y: 66, w: 14, z: 1, t: 29, h: 32, b: (c, d, q) => (q ? '' : '<path d="M44 27c0-24 32-24 32 0" fill="none" stroke-width="5"/>') + `<path d="M27 ${q ? 29 : 24}${q ? 'h66' : 'l8 7 8-7 8 7 9-7 9 7 8-7 8 7 8-7'}v77q0 10-10 10H37q-10 0-10-10z" fill="${c}"/><path d="M82 34h9v66q0 8.500-8 8.500h-6q5-2 5-10z" fill="${d}" stroke="none"/><path d="M57 103l-6-6q-3-5 2-6 3 0 4 3 1-3 4-3 5 1 2 6z" fill="#E8593F" stroke-width="2.500"/>` },
    { x: 60, y: 62, w: 12, z: 1, t: 23, h: 24, b: (c, d, q) => `<path d="M36 23v79c0 11 48 11 48 0V23z" fill="${c}"/><path d="M77 32v75q5-2 5-6V28z" fill="${d}" stroke="none"/><path d="M38 90c6 8 38 8 44 0M38 96c6 8 38 8 44 0" fill="none" stroke-width="2.500" opacity=".6"/>` + (q ? '' : `<ellipse cx="60" cy="22" rx="24" ry="9" fill="${d}"/><ellipse cx="60" cy="22" rx="11" ry="4" fill="${INK}" stroke="none"/>`) },
    { x: 60, y: 81, w: 17, z: .96, t: 38, h: 47, b: (c, d, q) => (q ? '' : '<path d="M60 36c-6-20-30-22-30-10 0 9 16 11 30 10 14 1 30-1 30-10 0-12-24-10-30 10z" fill="#E8593F"/><path d="M60 36c-6-8-16-9-18-6M60 36c6-8 16-9 18-6" fill="none" stroke-width="3"/>') + `<path d="M18 54h84v47q0 10-10 10H28q-10 0-10-10z" fill="${c}"/><path d="M20.500 58h12v50.500H28q-7.500 0-7.500-8zM87.500 58h12v42.500q0 8-7.500 8h-4.500z" fill="#E8593F" stroke="none"/><path d="M17 37h86q6 0 6 6v9q0 6-6 6H17q-6 0-6-6v-9q0-6 6-6z" fill="${d}"/><path d="M52 38.500h16v18H52z" fill="#E8593F" stroke="none"/>` }
  ];
  // علامة الوجه: خلف الفم (لحية) أو فوق الوجه
  function mark(n, x, y, w) {
    const L = x - w, R = x + w, HR = '#3A291C', p = (d, f = 'none', s = 3) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return [[], ['', `<circle cx="${R + 7}" cy="${y + 15}" r="3.400" fill="${INK}"/>`],
      ['', [[L - 8, 9], [L - 2, 13], [L - 9, 16], [R + 8, 9], [R + 2, 13], [R + 9, 16]].map(([a, b]) => `<circle cx="${a}" cy="${y + b}" r="1.900" fill="#8A4B2A"/>`).join('')],
      ['', `<g transform="translate(${R + 6} ${y + 15}) rotate(-28)"><rect x="-10" y="-5" width="20" height="10" rx="5" fill="#F6D7B0" stroke="${INK}" stroke-width="2.500"/><path d="M-3.500-4.500v9M3.500-4.500v9" stroke="${INK}" stroke-width="1.800"/></g>`],
      ['', `<g fill="#fff" fill-opacity=".38" stroke="${INK}" stroke-width="3.600"><circle cx="${L}" cy="${y}" r="12"/><circle cx="${R}" cy="${y}" r="12"/></g>` + p(`M${L + 12} ${y - 1}q${w - 12} -5 ${2 * w - 24} 0`, 'none', 3.600)],
      ['', `<path d="M${L - 13} ${y - 9}H${R + 13}q1 19-${Math.max(11, w - 1)} 19-9 0-${Math.max(8, w - 6)}-10h-${4}q-2 10-${Math.max(8, w - 6)} 10-${Math.max(11, w - 1)} 0-${Math.max(11, w - 1)}-19z" fill="${INK}"/><path d="M${L - 6} ${y - 4}l6 0M${R - 5} ${y - 4}l6 0" stroke="#8FB7D8" stroke-width="3.500" stroke-linecap="round"/>`],
      ['', `<path d="M${x} ${y + 7}q-7-4-14 2-3 3-7 1 3 8 12 7 6-1 9-5 3 4 9 5 9 1 12-7-4 2-7-1-7-6-14-2z" fill="${HR}" stroke="${INK}" stroke-width="1.500"/>`],
      [`<path d="M${L - 9} ${y + 3}q-3 27 ${w + 9} 28 ${w + 12}-1 ${w + 9}-28-5 5-11 3.500Q${x + 8} ${y + 4} ${x} ${y + 8}q-8-4-${w - 2} -1.500-6 1.500-11-3.500zM${x - 12} ${y + 14}q12-4 24 0 0 11-12 11t-12-11z" fill="${HR}" fill-rule="evenodd" stroke="${INK}" stroke-width="1.500"/>`, '']][n] || [];
  }
  function face(m, x, y, w, z, mk = 0) {
    const L = x - w, R = x + w, S = (d, k = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const dot = (a, r = 6) => `<ellipse cx="${a}" cy="${y}" rx="${r}" ry="${r * 1.180}" fill="${INK}"/><circle cx="${a - r * .3}" cy="${y - r * .42}" r="${r * .34}" fill="#fff"/>`;
    const ck = mk === 7 || mk === 3 ? '' : `<g fill="#F0705A" opacity=".42"><ellipse cx="${L - 6}" cy="${y + 12}" rx="5.500" ry="3.600"/><ellipse cx="${R + 6}" cy="${y + 12}" rx="5.500" ry="3.600"/></g>`;
    const f = {
      idle: () => ck + dot(L) + dot(R) + S(`M${x - 8} ${y + 14}q8 7 16 0`, 4.5),
      sly: () => dot(L, 5.5) + dot(R, 5.5) + S(`M${L - 9} ${y - 13}l17 6M${R + 9} ${y - 13}l-17 6`) + S(`M${x - 10} ${y + 15}q13 6 21-5`),
      happy: () => ck + S(`M${L - 7} ${y + 2}q7-11 14 0M${R - 7} ${y + 2}q7-11 14 0`) + `<path d="M${x - 12} ${y + 11}h24q-2 15-12 15t-12-15z" fill="${INK}"/><path d="M${x - 6} ${y + 22.5}q6-5 12 0-3 3-6 3t-6-3z" fill="#E8593F"/>`,
      shock: () => `<g fill="#fff" stroke="${INK}" stroke-width="4"><circle cx="${L}" cy="${y - 2}" r="10"/><circle cx="${R}" cy="${y - 2}" r="10"/></g><circle cx="${L}" cy="${y - 2}" r="3.500" fill="${INK}"/><circle cx="${R}" cy="${y - 2}" r="3.500" fill="${INK}"/><ellipse cx="${x}" cy="${y + 20}" rx="6.500" ry="8" fill="${INK}"/>`,
      dizzy: () => S(`M${L - 6} ${y - 6}l12 12M${L + 6} ${y - 6}l-12 12M${R - 6} ${y - 6}l12 12M${R + 6} ${y - 6}l-12 12`) + S(`M${x - 12} ${y + 19}q4-7 8 0t8 0 8 0`),
      sour: () => S(`M${L - 8} ${y - 8}l13 8-13 8M${R + 8} ${y - 8}l-13 8 13 8`) + S(`M${x - 13} ${y + 20}q3.500-9 7-2t7 0 7-1 6 0`, 4.5) + `<path d="M${x - 5} ${y + 20}h10q1 11-5 11t-5-11z" fill="#E8593F" stroke="${INK}" stroke-width="3"/>`, // ملح في الحلق
      wink: () => ck + dot(L) + S(`M${R - 7} ${y}q7-5 14 0`) + S(`M${x - 9} ${y + 13}q11 8 18-3`, 4.5),
      think: () => dot(L + 3) + dot(R + 3) + S(`M${L - 6} ${y - 14}h13M${R - 6} ${y - 17}l14 3`) + S(`M${x - 5} ${y + 17}h11`),
      sleep: () => S(`M${L - 7} ${y}q7 6 14 0M${R - 7} ${y}q7 6 14 0`) + `<circle cx="${x}" cy="${y + 17}" r="4" fill="${INK}"/>`
    }, [bk = '', fr = ''] = mark(mk, x, y, w);
    return `<g transform="translate(${x} ${y}) scale(${z}) translate(${-x} ${-y})">${bk}${(f[m] || f.idle)()}${fr}</g>`;
  }

  /* ---------- أغطية الرأس ---------- */
  const bez = (a, b, c, d, n = 10) => [...Array(n)].map((_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  const inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
  const mem = {};
  // cx مركز الرأس، t أعلاه، h نصف عرضه، fy ارتفاع العينين
  function hat(n, cx, t, h, fy, c = COL[1]) {
    if (!n) return ''; const id = [n, cx, t, h, fy, c].join(); if (mem[id]) return mem[id];
    const o = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; let s = '';
    if (n === 1) { const q = c === COL[1] ? '#3E7FB8' : '#E8593F', k = h * .92; s = o(`M${cx - k} ${t + 5}q-1-${20} ${k}-21t${k} 21z`, q) + o(`M${cx} ${t - 15}q-${k * .5} 4-${k * .5} 19M${cx} ${t - 15}q${k * .5} 4 ${k * .5} 19`, 'none', 2.5) + `<circle cx="${cx}" cy="${t - 16}" r="3.500" fill="${INK}"/>` + o(`M${cx - k - 3} ${t + 5}q${k + 3}-9 ${2 * k + 6} 0 3 7-3 8-${k}-6-${2 * k} 0-6-1-3-8z`, shade(q)); }
    else if (n === 2) { const k = h * .84, e = 14; s = o(`M${cx - k} ${t + 5}l2-${e}q2-6 9-6.500 ${k - 11}-3 ${2 * k - 22} 0 7 .500 9 6.500l2 ${e}q-${k}-6-${2 * k} 0z`, '#FFFDF6'); let z = `M${cx - k + 4} ${t - 2}`; const m = Math.max(4, Math.round(k / 4.500)); for (let i = 1; i <= m * 2; i++) z += `L${(cx - k + 4 + i * (2 * k - 8) / (m * 2)).toFixed(1)} ${t - 3 + (i % 2 ? -5 : 1) - (1 - Math.abs(i / m - 1)) * 2}`; s += `<path d="${z}" fill="none" stroke="#C9A063" stroke-width="2.200" stroke-linejoin="round"/>`; }
    else { const mz = n === 3, W = h + 5, by = fy + 33, fl = fy - (mz ? 17 : 18), top = t - (mz ? 18 : 13), A = [cx - W - 5, by], T = [cx, top], B = [cx + W + 5, by], tk = Math.min(13, h * .42);
      const out = [...bez(A, [cx - W - 9, t + 12], [cx - W - 1, t - 11], T), ...bez(T, [cx + W + 1, t - 11], [cx + W + 9, t + 12], B), B], inn = [[cx + W + 5 - tk, by + 3], ...bez([cx + W + 5 - tk, by + 3], [cx + W - tk + 4, fy - 2], [cx + h * .72, fl], [cx + 6, fl]), [cx + 6, fl], [cx, fl - (mz ? 9 : 4)], [cx - 6, fl], ...bez([cx - 6, fl], [cx - h * .72, fl], [cx - W + tk - 4, fy - 2], [cx - W - 5 + tk, by + 3]), [cx - W - 5 + tk, by + 3]], P = out.concat(inn);
      s = o('M' + P.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z', '#FFFDF8'); let r = ''; for (let j = 0, y = top + 3; y < by + 2; y += 4.4, j++) for (let x = cx - W - 8 + (j % 2) * 3.4; x < cx + W + 8; x += 6.8) if (inside(P, x - 2.6, y) && inside(P, x + 2.6, y) && inside(P, x, y - 2.6) && inside(P, x, y + 2.6)) r += `M${x.toFixed(1)} ${(y - 2).toFixed(1)}l2 2-2 2-2-2z`;
      s += `<path d="${r}" fill="#D23A2E"/>` + (mz ? o(`M${cx} ${top + 1}V${fl - 8}M${cx - 8} ${top + 5}Q${cx - 6} ${fl - 12} ${cx - 1.5} ${fl - 7}M${cx + 8} ${top + 5}Q${cx + 6} ${fl - 12} ${cx + 1.5} ${fl - 7}`, 'none', 2.6) : `<path d="M${cx - W} ${t + 5}q${W}-13 ${2 * W} 0M${cx - W - 1} ${t + 12}q${W + 1}-13 ${2 * W + 2} 0" fill="none" stroke="#17120E" stroke-width="5.600" stroke-linecap="round"/><path d="M${cx - W * .5} ${t - 3.5}q${W * .3}-2.500 ${W * .6}-1.500" fill="none" stroke="#5d5047" stroke-width="1.800" stroke-linecap="round"/>`); }
    return (mem[id] = s);
  }
  const ARMS = { happy: [[22, 80, 5, 55], [98, 80, 115, 55]], shock: [[22, 80, 6, 60], [98, 80, 114, 60]], dizzy: [[22, 84, 9, 101], [98, 84, 111, 101]] };
  function svg(av, mood = 'idle', legs = true) {
    const q = K[part(av, 0)] || K[0], c = COL[part(av, 1)], d = shade(c), mk = part(av, 2), ht = part(av, 3), arm = ARMS[mood] || [[24, 80, 9, 97], [96, 80, 111, 97]];
    const l = legs ? `<g stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"><path d="M46 106v14M74 106v14" stroke-width="7"/><path d="M36 126q0-9 10-9 7 0 7 9zM84 126q0-9-10-9-7 0-7 9z" fill="${ht === 3 || ht === 4 ? '#8A5A33' : '#E8593F'}" stroke-width="3.500"/>${arm.map((a) => `<path d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}" stroke-width="7"/><circle cx="${a[2]}" cy="${a[3]}" r="6.500" fill="${c}" stroke-width="3.500"/>`).join('')}</g>` : '';
    return `<svg class="cast m-${mood}" viewBox="0 0 120 130" aria-hidden="true">${l}<g stroke="${INK}" stroke-width="4.500" stroke-linejoin="round">${q.b(c, d, ht)}</g>${ht > 2 ? hat(ht, 60, q.t, q.h, q.y, c) : ''}${face(mood, q.x, q.y, q.w, q.z, mk)}${ht && ht < 3 ? hat(ht, 60, q.t, q.h, q.y, c) : ''}</svg>`;
  }
  // غطاء رأس لكرة نصف قطرها 20 ومركزها (30،34)، يُستعمل صورةً فوق كرات القولف
  const cap = (n, c) => `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="192" viewBox="0 0 60 64">${n > 2 ? hat(n, 30, 18, 15, 33, c) : hat(n, 30, 17, 17, 34, c)}</svg>`;
  // صندوق الاختباء: مغلق، أو مفتوح وفيه الملصق
  function crate(state = 'shut', tape = '#F2E3B6') {
    const open = state !== 'shut';
    const flap = open ? 'M12 46 0 20l30 8 8 18zM88 46l12-26-30 8-8 18z' : 'M10 46 16 34h30l4 12zM90 46l-6-12H54l-4 12z';
    const star = state === 'star' ? '<g class="pop"><path d="M50 2l8 16 18 3-13 12 3 18-16-9-16 9 3-18-13-12 18-3z" fill="#E8593F" stroke="#FFF6E3" stroke-width="4" stroke-linejoin="round"/><circle cx="44" cy="25" r="2.600" fill="#2B2118"/><circle cx="56" cy="25" r="2.600" fill="#2B2118"/><path d="M44 32q6 5 12 0" fill="none" stroke="#2B2118" stroke-width="2.500" stroke-linecap="round"/></g>' : '';
    return `<svg class="crate c-${state}" viewBox="0 0 100 104" aria-hidden="true"><path d="${flap}" fill="#B97F40" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${open ? `<path d="M10 46h80v8H10z" fill="${INK}"/>` : ''}${star}<path d="M10 ${open ? 50 : 46}h80v52H10z" fill="#D9A566" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M42 ${open ? 52 : 48}h16v48H42z" fill="${tape}"/></svg>`;
  }
  // لون مميز لكل لاعب داخل الجولة، حتى لو اختار اثنان اللون نفسه
  const MORE = ['#A8DB6B', '#B9C2C9'];   // لونان للتاسع والعاشر حين تنتهي الألوان الثمانية
  const uniq = (ids, p) => { const used = new Set(), o = {}; ids.forEach((i) => { let c = +((p[i] && p[i].av) || '00')[1] || 0, n = 0; while (used.has(c) && n++ < 8) c = (c + 3) % 8; if (used.has(c)) c = 8 + (used.size - 8) % 2; used.add(c); o[i] = COL[c] || MORE[c - 8]; }); return o; };
  return { svg, crate, face, hat, cap, uniq, COL, MARKS, HATS, part, n: K.length };
})();
