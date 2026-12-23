/* =========================================================
   لَمّة | شخصيات اللاعبين: أغراض المجلس (رسم أصلي بالكود)، تمشي معهم في الألعاب الأربع
   ثلاثة أرقام: <الشخصية><اللون><التعبير> مثل "304"
   ========================================================= */
window.LammaCast = (() => {
  'use strict';
  const INK = '#24140C';
  const COLORS = ['#E5533D', '#F08A2C', '#F2BC3A', '#3BAF6E', '#1FA3AE', '#4F86E8', '#9061DC', '#E2679B'];
  const COLOR_NAMES = ['أحمر', 'برتقالي', 'ذهبي', 'أخضر', 'فيروزي', 'أزرق', 'بنفسجي', 'وردي'];
  const FACES = ['مبتسم', 'واثق', 'ماكر', 'نعسان', 'منصدم', 'زعلان', 'ضاحك'];
  const ln = (d, w = 3.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function face(e, x, y, k = 1) {
    const eye = (sx, r = 6.2, py = 0) => `<ellipse cx="${sx}" cy="0" rx="${r}" ry="${r * 1.12}" fill="#fff" stroke="${INK}" stroke-width="2.6"/><circle cx="${sx + 1}" cy="${1 + py}" r="${r * 0.46}" fill="${INK}"/>`;
    const F = [
      () => eye(-10) + eye(10) + ln('M-8 12q8 8 16 0'),
      () => eye(-10) + ln('M4 0q6-5 12 0') + ln('M-5 13q8 4 14-3'),
      () => eye(-10, 5.8, 1) + eye(10, 5.8, 1) + ln('M-18-10l13 5M18-10l-13 5') + ln('M-10 11q10 9 20 0q-10 3-20 0z'),
      () => ln('M-16 1q6 5 12 0M4 1q6 5 12 0') + `<ellipse cx="0" cy="13" rx="3.4" ry="3" fill="${INK}"/>`,
      () => eye(-10, 7.4) + eye(10, 7.4) + `<ellipse cx="0" cy="15" rx="4.6" ry="6" fill="${INK}"/>`,
      () => eye(-10, 5.8, 2) + eye(10, 5.8, 2) + ln('M-17-7l11-4M17-7l-11-4') + ln('M-8 16q8-8 16 0'),
      () => ln('M-16 2q6-8 12 0M4 2q6-8 12 0') + `<path d="M-10 9h20q-1 12-10 12t-10-12z" fill="${INK}"/><path d="M-5 17q5-4 10 0q-5 5-10 0z" fill="#FF7A7E"/>`
    ];
    return `<g transform="translate(${x} ${y}) scale(${k})">${(F[e] || F[0])()}</g>`;
  }
  const B = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" opacity=".5" stroke-width="4" stroke-linecap="round"/>`;
  const CHARS = [
    { n: 'دلّول', t: 'دلة ما تبرد سوالفها', d: (c, e) => `${ln('M76 38q18 2 14 20t-18 16', 6)}<path d="M26 42L6 26l3-6 23 10z" fill="${c}" ${B}/><path d="M30 34q20-10 40 0l4 8q12 20 4 44H22q-8-24 4-44z" fill="${c}" ${B}/><path d="M34 32q2-16 16-18 14 2 16 18z" fill="#F6D27A" ${B}/><circle cx="50" cy="10" r="4.5" fill="#F6D27A" ${B}/>${shine('M28 50q-4 12-1 24')}${face(e, 50, 57, 1.02)}` },
    { n: 'فنجول', t: 'فنجان صغير وعلومه كبيرة', d: (c, e) => `<path d="M14 24h72q0 44-20 58H34Q14 68 14 24z" fill="${c}" ${B}/><ellipse cx="50" cy="24" rx="36" ry="9" fill="#6B3D1E" ${B}/><path d="M36 82h28v8H36z" fill="${c}" ${B}/><path d="M24 40l5 6 5-6M66 40l5 6 5-6" fill="none" stroke="#fff" opacity=".6" stroke-width="3" stroke-linejoin="round"/>${face(e, 50, 56, 1.05)}` },
    { n: 'تمّور', t: 'حلو اللسان ونواته قوية', d: (c, e) => `<path d="M50 12c22 0 34 18 34 42S70 92 50 92 16 78 16 54s12-42 34-42z" fill="${c}" ${B}/><path d="M38 16q12-14 24 0-12 8-24 0z" fill="#E9C27A" ${B}/>${ln('M50 9V3', 4)}<path d="M26 70q8 12 18 14M74 34q4 10 3 20" fill="none" stroke="${INK}" opacity=".3" stroke-width="3" stroke-linecap="round"/>${shine('M27 36q-5 10-4 20')}${face(e, 50, 52, 1.08)}` },
    { n: 'بخّور', t: 'مبخرة يسبقه خبره', d: (c, e) => `<path d="M16 20h14v9h12v-9h16v9h12v-9h14l-4 27H20z" fill="${c}" ${B}/><path d="M18 46h64l-8 26H26z" fill="${c}" ${B}/><path d="M34 72h32l10 18H24z" fill="${c}" ${B}/><path d="M33 34h34v5H33z" fill="${INK}"/><path d="M30 80l5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6" fill="none" stroke="#fff" opacity=".6" stroke-width="3" stroke-linejoin="round"/>${ln('M44 20q-6-6 0-12M57 20q6-6 0-14', 3.4, '#C9BBB0')}${face(e, 50, 50, 0.98)}` },
    { n: 'مركّى', t: 'مركى ما يقوم من مكانه', d: (c, e) => `<rect x="8" y="22" width="84" height="62" rx="14" fill="${c}" ${B}/><path d="M8 36h84M8 70h84" stroke="#fff" opacity=".45" stroke-width="3"/><path d="M12 36l7-9 7 9 7-9 7 9 7-9 7 9 7-9 7 9 7-9 7 9 6-9M12 70l7 9 7-9 7 9 7-9 7 9 7-9 7 9 7-9 7 9 7-9 6 9" fill="none" stroke="#fff" opacity=".7" stroke-width="2.6" stroke-linejoin="round"/>${face(e, 50, 52, 0.94)}` },
    { n: 'فنّوس', t: 'فانوس ينوّر على السالفة', d: (c, e) => `${ln('M34 16q16-18 32 0', 4.5)}<path d="M32 16h36l6 12H26z" fill="${c}" ${B}/><path d="M26 28h48q12 24 0 48H26q-12-24 0-48z" fill="#FFE7A6" ${B}/><path d="M22 76h56v13H22z" fill="${c}" ${B}/><path d="M27 29q-10 23 0 46M73 29q10 23 0 46" fill="none" stroke="${c}" stroke-width="5"/>${face(e, 50, 50, 1)}` },
    { n: 'حطّوب', t: 'حطبة تشب المجلس', d: (c, e) => `<path d="M24 22q26-10 52 0v62q-26 10-52 0z" fill="${c}" ${B}/><ellipse cx="50" cy="21" rx="26" ry="9" fill="#F3D9AE" ${B}/><ellipse cx="50" cy="21" rx="13" ry="4" fill="none" stroke="${INK}" opacity=".5" stroke-width="2.6"/><path d="M76 44l14-10 4 7-15 13z" fill="${c}" ${B}/><path d="M32 74v8M42 78v7M64 76v9" stroke="${INK}" opacity=".35" stroke-width="3" stroke-linecap="round"/>${face(e, 50, 52, 1)}` },
    { n: 'برّاد', t: 'براد شاي دايم يغلي', d: (c, e) => `${ln('M20 46q-16-2-14 14t18 14', 6)}<path d="M76 58q12-2 14-20l7 3q-1 28-20 34z" fill="${c}" ${B}/><circle cx="50" cy="56" r="33" fill="${c}" ${B}/><path d="M32 27q18-13 36 0z" fill="#E8EDF2" ${B}/><circle cx="50" cy="14" r="5" fill="#E8EDF2" ${B}/>${shine('M25 46q-4 10-1 20')}${face(e, 50, 57, 1.04)}` }
  ];
  const ok = (av) => /^[0-7][0-7][0-6]$/.test(String(av || '')), R = (n) => Math.floor(Math.random() * n);
  const random = () => `${R(8)}${R(8)}${[0, 1, 2, 6][R(4)]}`;
  function fix(av, id = '') { if (ok(av)) return String(av); let h = 7; String(id).split('').forEach((x) => { h = (h * 31 + x.charCodeAt(0)) >>> 0; }); return `${h % 8}${(h >> 4) % 8}0`; }
  const svg = (av, mood) => { const a = fix(av); return `<svg class="cast" viewBox="0 0 100 100" aria-hidden="true">${CHARS[+a[0]].d(COLORS[+a[1]], mood == null ? +a[2] : mood)}</svg>`; };
  return { CHARS, COLORS, COLOR_NAMES, FACES, svg, random, fix, ok, color: (av) => COLORS[+fix(av)[1]] };
})();
