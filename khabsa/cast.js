/* =========================================================
   خبصة | الشخصيات: 8 شخصيات من عالم الجزيرة القديم × 8 ألوان × 8 علامات وجه × 5 أغطية رأس × تعابير. رسوم أصلية.
   Cast.svg('3140', 'sly')  ← الشكل، اللون، علامة الوجه، غطاء الرأس (الرقمان الأخيران اختياريان)
   الشكل 8 «العباءة»: '8' ثم اللون ثم الغطاء من VEILS ثم الرأس من WRAPS. بلا ملامح.
   القاعدة لا تقبل الرقم 8، فتُحفظ برمز من خانتين: Cast.pack قبل الكتابة، وCast.open بعد القراءة.
   ========================================================= */
window.Cast = (() => {
  'use strict';
  const INK = '#2B2118';
  const COL = ['#D9A566', '#E8593F', '#FFF6E3', '#4FB39A', '#6FB1E0', '#F49AB1', '#B497E0', '#F7C94B'];
  const MARKS = ['بدون', 'شامة', 'نمش', 'لصقة', 'نظارة', 'شمسية', 'شنب', 'لحية'];
  const HATS = ['بدون', 'قبعة', 'طاقية', 'شماغ ومرزام', 'شماغ وعقال'];
  // العباءة: الغطاء والرأس بدل العلامة والقبعة
  const VEILS = ['نقاب', 'غطوة', 'نقاب ونظارة', 'برقع'], WRAPS = ['طرحة', 'عباءة رأس'], ABA = '#2D2936', ABA2 = '#443E52';
  const isAba = (av) => (av || '')[0] === '8';
  const pack = (av) => (isAba(av) ? '' + ((+av[2] || 0) * 2 + (+av[3] || 0)) + av[1] : av);
  const open = (av) => (/^[0-7][0-7]$/.test(av || '') ? '8' + av[1] + (av[0] >> 1) + (av[0] & 1) : av);
  const valid = (av) => /^([0-7][0-7][0-7][0-4]|8[0-7][0-3][01])$/.test(av || '');
  const shade = (h, f = 0.78) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const part = (av, i) => +((av || '')[i] || 0) || 0;
  /* الشخصيات الثمان، ونسختها المجسّمة في hero.js. لكل شكل: k(اللون، الظل) ما خلف الجسم، b الجسم، o غطاء رأسه الأصلي (ينزع إذا لبس غطاء من «الرأس»)
     الرأس دائرة مركزها (60، 52) ونصف قطرها 25، والوجه x y w z، وأعلى الرأس t ونصف عرضه h */
  const NAMES = ['الفارس', 'الرامي', 'الصقّار', 'البحّار', 'التاجر', 'الحدّاد', 'الراعي', 'الرحّالة', 'العباءة'];
  const SKIN = ['#F0BE94', '#E2A57A', '#EDB88C', '#C98E62', '#F3C59E', '#D59A6C', '#C08557', '#E6AE82', '#EDB88C'];
  const STEEL = '#B9C4CE', MAIL = '#8996A3', GOLD = '#EDBB45', LEA = '#8E5B35', LEA2 = '#5E3B24', WOOL = '#FFF7E6', STRAW = '#EBCB7C', HAIR = '#3A291C';
  const thin = (d, w = 2.5, c = INK, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const robe = (c, d, w = 1) => { const a = 16 * w, b = 25 * w; return `<path d="M${60 - a} 78q${a}-7 ${2 * a} 0l${b - a} 34q-${b} 7-${2 * b} 0z" fill="${c}"/><path d="M${60 - b + 1.6} 107.500q${b - 1.6} 6.500 ${2 * b - 3.2} 0l.7 3.300q-${b} 6.600-${2 * b - 1.8} 0z" fill="${d}" stroke="none"/>`; };
  const belt = (y, w, c = LEA) => `<path d="M${60 - w} ${y}q${w} 6 ${2 * w} 0v5q-${w} 6-${2 * w} 0z" fill="${c}" stroke-width="2.500"/>`;
  const wraps = (l) => thin(l, 2, INK, .42);
  const CHAR = [
    { k: (c) => `<path d="M46 78Q30 92 27 112q8 5 17 1l8-32zM74 78q16 14 19 34-8 5-17 1l-8-32z" fill="${c}"/>`,
      b: (c, d) => robe(c, d) + `<path d="M44 78q16-7 32 0l5 19q-21 6-42 0z" fill="${MAIL}"/>` + thin('M46 84q14 5 28 0M45 90q15 5 30 0', 2.4, '#5F6B77') + `<path d="M50.500 78q9.500-3 19 0l3 34.500q-12.500 2.500-25 0z" fill="${c}" stroke-width="3"/><circle cx="60" cy="85" r="4.200" fill="${GOLD}" stroke-width="2.500"/>` + belt(95, 13),
      o: () => [`<path d="M33 46q-4 24 1 35 26 7 52 0 5-11 1-35z" fill="${MAIL}"/>` + thin('M36 60v17M40 66v14M84 60v17M80 66v14', 2.2, '#5F6B77'), `<path d="M34 47q-2-26 21-33l5-8 5 8q23 7 21 33-26-9-52 0z" fill="${STEEL}"/><path d="M43 34q3-10 12-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M33 49.500q27-10 54 0v-7q-27-10-54 0z" fill="${GOLD}" stroke-width="3"/><path d="M57.500 42.500h5v9.500q-2.500 2-5 0z" fill="${STEEL}" stroke-width="2.500"/><circle cx="60" cy="5.500" r="3.200" fill="${GOLD}" stroke-width="2.500"/>`] },
    { k: () => `<g transform="rotate(24 88 74)"><path d="M83 50v14M88 46v18M93 50v14" stroke="${LEA}" stroke-width="3"/><path d="M80.500 45h5v9h-5zM90.500 45h5v9h-5z" fill="${WOOL}" stroke-width="2"/><path d="M85.500 41h5v9h-5z" fill="#E8593F" stroke-width="2"/><path d="M79 62h18v34q-9 4-18 0z" fill="${LEA}"/><path d="M79 62h18v6H79z" fill="${GOLD}" stroke-width="2.500"/></g>`,
      b: (c, d) => robe(c, d, .92) + belt(94, 17) + `<path d="M46 80l25 25 5-4-24-24z" fill="${LEA}" stroke-width="2.500"/>`,
      o: (c, d) => [`<path d="M60 19q-29 0-32 28-2 24 9 32-3 6-2 10 25-8 50 0 1-4-2-10 11-8 9-32-3-28-32-28z" fill="${c}"/><path d="M36 85.500q24-8 48 0" fill="none" stroke="${GOLD}" stroke-width="3"/>`, `<path d="M36 47q4 -20 24-20t24 20q-3-3-8-4-16 4-32 0-5 1-8 4z" fill="${HAIR}" stroke-width="3"/><path d="M60 19q-29 0-32 28-1 18 5 27 5 6 10 7-9-9-9-29 0-23 26-24 26 1 26 24 0 20-9 29 5-1 10-7 6-9 5-27-3-28-32-28z" fill="${c}"/><path d="M60 19v9" fill="none" stroke-width="2.500"/>`] },
    { k: (c, d) => `<path d="M46 80Q34 92 32 110q7 4 14 1zM74 80q12 12 14 30-7 4-14 1z" fill="${d}"/>`,
      b: (c, d) => robe(c, d, .97) + `<path d="M44.500 78q7-3 9-3l3 26q-9 0-17-2zM75.500 78q-7-3-9-3l-3 26q9 0 17-2z" fill="${LEA}" stroke-width="3"/><g fill="${GOLD}" stroke="none"><circle cx="52" cy="84" r="1.900"/><circle cx="53" cy="92" r="1.900"/><circle cx="68" cy="84" r="1.900"/><circle cx="67" cy="92" r="1.900"/></g><g transform="translate(5 -4)" stroke-width="3"><path d="M90 84q12-3 12-17 0-9-9-10-10 1-10 11 0 10 7 16z" fill="${LEA}"/><path d="M88 80q5-3 4-14l-7-1q-2 9 3 15z" fill="${WOOL}" stroke="none"/><path d="M97 66q6 8 2 18l-6-2q4-8 4-16z" fill="${LEA2}" stroke-width="2.200"/><path d="M83 55q0-9 8.500-9t8.500 9q-1 7-8.500 7T83 55z" fill="#8A5A33"/><path d="M84 54.500l-6.500 2.500 6 3.500z" fill="${GOLD}" stroke-width="2.200"/><circle cx="88.500" cy="53.500" r="2.200" fill="${INK}" stroke="none"/><circle cx="87.800" cy="52.700" r=".8" fill="#fff" stroke="none"/></g>`,
      o: (c, d) => ['', `<path d="M34 48q-7-14 6-23 20-11 40 0 13 9 6 23-26-10-52 0z" fill="${c}"/>` + wraps('M37 38q18-14 40-15M36 46q22-16 48-13M52 42q18-7 33-1') + `<path d="M64 33q-4-19 9-29 5 16-2 29z" fill="${WOOL}" stroke-width="3"/><circle cx="67" cy="34.500" r="4.200" fill="${GOLD}" stroke-width="2.500"/>`] },
    { k: () => '', b: (c, d) => robe(c, d) + `<g fill="none" stroke="${WOOL}" stroke-width="4.200"><path d="M45.500 85q14.500 5 29 0M39.500 101q20.500 6 41 0"/></g>` + `<path d="M41 91.500q19 6 38 0v5q-19 6-38 0z" fill="#D9B778" stroke-width="2.600"/><path d="M51 97q-3 7 0 12" fill="none" stroke="${INK}" stroke-width="6"/><path d="M51 97q-3 7 0 12" fill="none" stroke="#D9B778" stroke-width="2.600"/><circle cx="68" cy="104" r="4" fill="none" stroke="${INK}" stroke-width="5.500"/><circle cx="68" cy="104" r="4" fill="none" stroke="${GOLD}" stroke-width="2.400"/>`,
      o: (c, d) => ['', `<path d="M36 45q-12-3-13 3 1 5 12 1M35 48q-9 3-9 11 6 2 11-8z" fill="${c}" stroke-width="3"/><path d="M34.500 49q-1-24 25.500-24t25.500 24q-25-9-51 0z" fill="${c}"/><path d="M34 50q26-10 52 0l-.5-7q-25.500-9-51 0z" fill="${d}" stroke-width="3"/><g fill="${WOOL}" stroke="none"><circle cx="46" cy="35" r="2.400"/><circle cx="55" cy="31" r="2.400"/><circle cx="65" cy="31" r="2.400"/><circle cx="74" cy="35" r="2.400"/></g>`] },
    { k: () => '', b: (c, d) => `<path d="M43 78q17-7 34 0 14 14 13 33-30 9-60 0-1-19 13-33z" fill="${d}"/><path d="M51 77q9-3 18 0l3 36q-12 2-24 0z" fill="${c}" stroke-width="3"/><path d="M50 92q10 3 20.500 0l.7 8q-11 3-22 0z" fill="${WOOL}" stroke-width="2.500"/><path d="M50.500 77l-3 36M69.500 77l3 36" stroke="${INK}" stroke-width="6.500"/><path d="M50.500 78l-3 34M69.500 78l3 34" stroke="${GOLD}" stroke-width="3"/>`,
      o: (c) => ['', `<path d="M32 48q-12-15 5-26 23-14 46 0 17 11 5 26-28-11-56 0z" fill="${WOOL}"/>` + wraps('M35 36q20-18 44-17M34 45q24-18 53-15M50 42q20-9 38-3') + `<circle cx="60" cy="13" r="4.500" fill="${c}" stroke-width="3"/><ellipse cx="60" cy="35" rx="6.500" ry="7.500" fill="${GOLD}" stroke-width="3"/><ellipse cx="60" cy="35" rx="3" ry="3.800" fill="${c}" stroke="none"/>`] },
    { k: () => `<path d="M85 74l9 34" stroke="${INK}" stroke-width="8"/><path d="M85 74l9 34" stroke="${LEA2}" stroke-width="3.500"/><path d="M76 66l18-5 3 11-18 5z" fill="${STEEL}" stroke-width="3"/>`,
      b: (c, d) => robe(c, d, 1.12) + `<path d="M50 76v9M70 76v9" stroke="${LEA2}" stroke-width="5"/><path d="M47 84h26l5 27q-18 4-36 0z" fill="${LEA}" stroke-width="3.500"/><path d="M53 95h14v8H53z" fill="${LEA2}" stroke-width="2.500"/>`,
      o: (c) => ['', `<path d="M35 49q-4-14 4-20-1-7 7-7 4-6 12-3 8-4 13 1 8-1 9 7 10 7 5 22-25-10-50 0z" fill="${HAIR}"/><path d="M34 49.500q26-10 52 0v-7.500q-26-10-52 0z" fill="${c}" stroke-width="3"/>`] },
    { k: () => `<path d="M90 114 80 58q-2-11 7-11 7 1 6 8" fill="none" stroke="${INK}" stroke-width="8.500"/><path d="M90 114 80 58q-2-11 7-11 7 1 6 8" fill="none" stroke="${LEA}" stroke-width="4"/>`,
      b: (c, d) => robe(c, d) + `<path d="M44 78q5-3 9-3 1 6-1 9 2 3 0 7 2 4 0 8-8 3-15 0-1-4 2-7-1-4 2-7-1-4 3-7zM76 78q-5-3-9-3-1 6 1 9-2 3 0 7-2 4 0 8 8 3 15 0 1-4-2-7 1-4-2-7 1-4-3-7z" fill="${WOOL}" stroke-width="3"/>` + belt(98, 11) + `<circle cx="60" cy="103" r="3.400" fill="${GOLD}" stroke-width="2.200"/>`,
      o: (c) => ['', `<path d="M36 46q24-12 48 0l-2 5q-22-8-44 0z" fill="${HAIR}" stroke="none"/><path d="M21 42q0-5 17-7h44q17 2 17 7 0 6-39 6t-39-6z" fill="${STRAW}"/><path d="M41 38q2-24 19-24t19 24q-19 7-38 0z" fill="${STRAW}"/><path d="M41 38q19 7 38 0l-1-6q-18 6-36 0z" fill="${c}" stroke-width="2.500"/>` + thin('M27 43q16 3 33 3t33-3M50 27q2-7 8-8', 2, '#C9A354')] },
    { k: (c) => `<path d="M24 70q0-6 6-6h60q6 0 6 6t-6 6H30q-6 0-6-6z" fill="${c}"/><path d="M32 66v8M88 66v8" stroke="${LEA2}" stroke-width="4"/><path d="M39 76h42v26q-21 6-42 0z" fill="${LEA}"/>`,
      b: (c, d) => robe(c, d, .94) + belt(95, 17) + `<path d="M43 80q17-9 34 0l-1 7q-16 7-32 0z" fill="${d}" stroke-width="3.500"/><path d="M63 85l9-1 3 19-10 1z" fill="${d}" stroke-width="3"/><path d="M65 100l9.500-1" stroke="${WOOL}" stroke-width="2.600"/>`,
      o: (c) => ['', `<path d="M33.500 48q-8-14 6-23 20.500-12 41 0 14 9 6 23-26-10-53 0z" fill="${WOOL}"/><path d="M33 42q27-13 54-1" fill="none" stroke="${c}" stroke-width="5"/>` + wraps('M38 33q18-13 38-12M36 46q24-14 49-10')] }
  ];
  // شعر يظهر تحت القبعة والطاقية
  const hair = `<path d="M35 51q-3-25 25-25t25 25l-5-6H40z" fill="${HAIR}" stroke-width="3"/>`;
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
    if (mk > 7) return `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="59" rx="31" ry="24" fill="${ABA}"/>${slit(mk - 8, 50, GOLD, SKIN[8])}</g>`; // كرة القولف: نقاب بلا ملامح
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
      angry: () => dot(L, 6) + dot(R, 6) + S(`M${L - 9} ${y - 18}l17 7M${R + 9} ${y - 18}l-17 7`, 5.5) + `<path d="M${x - 11} ${y + 13}h22v9h-22z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 4} ${y + 13}v9M${x + 4} ${y + 13}v9" stroke="${INK}" stroke-width="2"/>`,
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
  // علامة وجهها للأطراف: 8 وما بعده غطاء، ولا قبعة لها
  const mkOf = (av) => (isAba(av) ? 8 + part(av, 2) : part(av, 2)), htOf = (av) => (isAba(av) ? 0 : part(av, 3));
  // يغيّر لون الشخصية ويبقي شكلها (وللعباءة غطاؤها)
  const dye = (av, col) => (av || '00')[0] + Math.max(0, COL.indexOf(col)) + (isAba(av) ? av.slice(2, 4) : '');
  const lens = (y, r) => `<g fill="#A9D3EE" stroke="${GOLD}" stroke-width="2.600"><circle cx="50" cy="${y}" r="${r}"/><circle cx="70" cy="${y}" r="${r}"/></g><path d="M${50 + r} ${y - 1}q${10 - r} -3 ${20 - 2 * r} 0" fill="none" stroke="${GOLD}" stroke-width="2.600"/><path d="M46 ${y - 2}l4-3M66 ${y - 2}l4-3" stroke="#fff" stroke-width="2"/>`;
  // فتحة النقاب (y أعلاها) وما فوقها. لا عيون
  const slit = (v, y, c, sk) => v === 1 ? `<path d="M38 ${y + 1}q22-7 44 0" fill="none" stroke="${ABA2}" stroke-width="2.600"/>`
    : `<path d="M39 ${y + 1.5}q21-5 42 0 2 5.500-1 11-20-4-40 0-3-5.500-1-11z" fill="${sk}" stroke-width="3"/>` + (v === 2 ? lens(y + 6, 7.5) : v === 3 ? `<path d="M57.500 ${y - 1}h5v13h-5z" fill="${ABA}" stroke="${GOLD}" stroke-width="1.800"/><path d="M39 ${y + 13}q21-4.500 42 0" fill="none" stroke="${GOLD}" stroke-width="3"/><g fill="${GOLD}" stroke="none">${[44, 52, 60, 68, 76].map((x) => `<circle cx="${x}" cy="${y + 18 - Math.abs(x - 60) * -.06}" r="2.200"/>`).join('')}</g>` : '');
  // بلا ملامح، فالحالة تظهر بعلامة بجانب الرأس
  const SIGN = { shock: 'M94 20l8-7M97 30l10-2M87 13l3-9', happy: 'M95 22l6-5M97 31l8-1M88 15l3-7', angry: 'M92 14l5 5 6-4M92 26l5-5 6 5', sleep: 'M90 18h9l-9 9h9M101 5h6l-6 6h6', dizzy: 'M93 15q9-6 9 2t-7 5-3-7', sour: 'M96 14q-5 8 0 9 5-1 0-9z' };
  function abaya(av, mood, legs) {
    const c = COL[part(av, 1)], v = part(av, 2), h = part(av, 3), sk = SKIN[8], arm = ARMS[mood] || [[45, 82, 28, 98], [75, 82, 92, 98]], st = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
    const feet = legs ? `<path d="M43 127q0-9 9-9 7 0 7 9zM77 127q0-9-9-9-7 0-7 9z" fill="${LEA}" stroke-width="3.500"/>` : '';
    const drape = h ? `<path d="M60 17Q30 17 27 50 20 82 17 117q12 6 24 3L46 60h28l5 60q12 3 24-3-3-35-10-67-3-33-33-33z" fill="${ABA2}"/>` : '';
    const body = `<path d="M44 76q16-8 32 0 13 19 16 43-32 9-64 0 3-24 16-43z" fill="${ABA}"/><path d="M28.800 112.500q31.200 8.500 62.400 0l.8 6q-32 9-64 0z" fill="${c}" stroke-width="2.500"/><path d="M60 78v37" stroke="${c}" stroke-width="3.400"/><g fill="${GOLD}" stroke="none"><circle cx="60" cy="90" r="2.200"/><circle cx="60" cy="100" r="2.200"/></g>`;
    const arms = legs ? arm.map((a) => { const x = a[0] + (a[2] - a[0]) * .82, y = a[1] + (a[3] - a[1]) * .82; return `<path d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}" stroke-width="18"/><circle cx="${a[2]}" cy="${a[3]}" r="5.500" fill="${sk}" stroke-width="3.500"/><path d="M${a[0]} ${a[1]}L${x} ${y}" stroke="${ABA}" stroke-width="11"/><path d="M${a[0] + (a[2] - a[0]) * .74} ${a[1] + (a[3] - a[1]) * .74}L${x} ${y}" stroke="${c}" stroke-width="11" stroke-linecap="butt"/>`; }).join('') : '';
    const head = `<path d="M60 24Q32 24 32 53q0 15-7 25 12 13 35 13t35-13q-7-10-7-25 0-29-28-29z" fill="${ABA}"/>` + (h ? '' : `<path d="M31 71q12 12 32 13 18 0 30-10l3 6q-14 13-34 12-22-1-35-13z" fill="${ABA2}" stroke-width="3"/><path d="M83 82q7 10 5 24l-10 1q0-12-5-21z" fill="${ABA2}" stroke-width="3"/><path d="M78.300 103.500l10-1" stroke="${c}" stroke-width="3.500"/>`)
      + `<path d="M35.500 42.500q24.500-12 49 0l.8 5q-25-11-50.600 0z" fill="${c}" stroke-width="2.500"/>` + slit(v, 50, c, sk) + (h ? `<path d="M27 58Q27 19.500 60 19.500T93 58" fill="none" stroke-width="9"/><path d="M27 58Q27 19.500 60 19.500T93 58" fill="none" stroke="${ABA2}" stroke-width="4.500"/><path d="M31.500 57Q32 24 60 24t28.500 33" fill="none" stroke="${c}" stroke-width="2.200"/>` : '');
    return `<svg class="cast m-${mood}${legs ? '' : ' bust'}" viewBox="${legs ? '0 0 120 130' : '14 0 92 96'}" aria-hidden="true"><g ${st}>${drape}${feet}${body}${arms}${head}</g>${SIGN[mood] ? `<path d="${SIGN[mood]}" fill="${mood === 'sour' ? '#6FB1E0' : 'none'}" ${st}/>` : ''}</svg>`;
  }
  const ARMS = { happy: [[45, 82, 27, 64], [75, 82, 93, 64]], shock: [[45, 82, 26, 70], [75, 82, 94, 70]], dizzy: [[45, 84, 30, 103], [75, 84, 90, 103]] }, HEAD = { x: 60, y: 56, w: 11.5, z: .84, t: 27, h: 25 };
  function svg(av, mood = 'idle', legs = true) {
    if (isAba(av)) return abaya(av, mood, legs);
    const n = part(av, 0), q = CHAR[n] || CHAR[0], sk = SKIN[n] || SKIN[0], c = COL[part(av, 1)], d = shade(c, .68), mk = part(av, 2), ht = part(av, 3), arm = ARMS[mood] || [[45, 82, 29, 99], [75, 82, 91, 99]], [under, over] = ht ? ['', ht < 3 ? hair : ''] : q.o(c, d), sl = n === 0 ? MAIL : n === 4 ? d : c, { x, y, w, z, t, h } = HEAD;
    const l = legs ? `<g stroke-linecap="round" stroke-linejoin="round"><path d="M51 108v12M69 108v12" stroke="${INK}" stroke-width="12"/><path d="M51 108v12M69 108v12" stroke="#6B4A34" stroke-width="6"/><path d="M41 126q0-10 11-10 7 0 7 10zM79 126q0-10-11-10-7 0-7 10z" fill="${LEA}" stroke="${INK}" stroke-width="3.500"/>${arm.map((a) => `<path d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}" stroke="${INK}" stroke-width="16"/><path d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}" stroke="${sl}" stroke-width="8.500"/><circle cx="${a[2]}" cy="${a[3]}" r="6" fill="${sk}" stroke="${INK}" stroke-width="3.500"/>`).join('')}</g>` : '';
    return `<svg class="cast m-${mood}${legs ? '' : ' bust'}" viewBox="${legs ? '0 0 120 130' : '14 0 92 96'}" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${q.k(c, d)}</g>${l}<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${q.b(c, d)}${under}<circle cx="35.500" cy="56" r="4.500" fill="${sk}"/><circle cx="84.500" cy="56" r="4.500" fill="${sk}"/><circle cx="60" cy="52" r="25" fill="${sk}"/><path d="M79 38q8 14-1 28-6 8-16 10 17-14 17-38z" fill="${INK}" opacity=".10" stroke="none"/>${ht > 2 ? '' : over}</g>${ht > 2 ? hat(ht, 60, t, h, y, c) : ''}<ellipse cx="60" cy="61.500" rx="3.200" ry="2.300" fill="${shade(sk, .82)}"/>${face(mood, x, y, w, z, mk)}${ht && ht < 3 ? hat(ht, 60, t, h, y, c) : ''}</svg>`;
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
  const uniq = (ids, p) => { const used = new Set(), o = {}; ids.forEach((i) => { if (p[i] && p[i].tm >= 0) { o[i] = COL[SIDE[p[i].tm].c]; return; } let c = +((p[i] && p[i].av) || '00')[1] || 0, n = 0; while (used.has(c) && n++ < 8) c = (c + 3) % 8; if (used.has(c)) c = 8 + (used.size - 8) % 2; used.add(c); o[i] = COL[c] || MORE[c - 8]; }); return o; };
  /* وضع الفرق: c لون ثياب الفريق من COL، وt لون لوحاته، وic رمزه */
  const SIDE = [
    { n: 'الصقور', c: 1, t: '#FF9D88', d: '#C5402F', ic: '<path d="M9 42C4 24 12 7 28 7c10 0 16 6 17 15 0 4-1 7-2 10l-5-5c-3 3-8 4-12 3l3 12z" fill="#E8593F"/><path d="M36 13c6 1 9 5 9 11 0 3-1 5-2 8l-5-5z" fill="#F7C94B"/><circle cx="29" cy="17" r="3.200" fill="#2B2118" stroke="none"/><path d="M21 11q8-3 14 2" fill="none"/>' },
    { n: 'الذيابة', c: 4, t: '#97D2F6', d: '#2C6FA3', ic: '<path d="M7 5l10 9h14L41 5l2 20-8 11-7 7h-8l-7-7-8-11z" fill="#6FB1E0"/><path d="M15 26l9 4 9-4-4 12-5 5-5-5z" fill="#FFF6E3"/><path d="M15 22l6 3M33 22l-6 3" fill="none"/><path d="M21 35h6l-3 4z" fill="#2B2118"/>' }];
  const badge = (t) => `<svg class="sdi" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#2B2118" stroke-width="3.200" stroke-linejoin="round" stroke-linecap="round">${SIDE[t].ic}</g></svg>`;
  return { svg, crate, face, hat, cap, uniq, SIDE, badge, COL, MARKS, HATS, VEILS, WRAPS, ABA, ABA2, isAba, pack, open, valid, mkOf, htOf, dye, part, n: CHAR.length, NAMES, SKIN };
})();
