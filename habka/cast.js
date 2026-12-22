/* =========================================================
   حَبْكَة | شخصيات اللاعبين: أدوات مشغل الحياكة (رسم أصلي بالكود)
   الشخصية تُحفظ في ثلاثة أرقام: <الشخصية><اللون><التعبير> مثل "304"
   HabkaCast.svg(av, تعبير بديل)   HabkaCast.random()   HabkaCast.fix(av)
   ========================================================= */
window.HabkaCast = (() => {
  'use strict';
  const INK = '#1B1030';
  const COLORS = ['#E8554E', '#F08A2C', '#F2B632', '#2FB67C', '#22A7B8', '#5B8DEF', '#8E63E8', '#E564A5'];
  const COLOR_NAMES = ['أحمر', 'برتقالي', 'ذهبي', 'أخضر', 'فيروزي', 'أزرق', 'بنفسجي', 'وردي'];
  const FACES = ['مبتسم', 'واثق', 'ماكر', 'نعسان', 'منصدم', 'زعلان', 'ضاحك'];
  const ln = (d, w = 3.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // الوجه: عينان وفم حول النقطة (x,y) بمقياس k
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
  const lite = 'fill="#fff" opacity=".3"';
  const feet = `<ellipse cx="38" cy="91" rx="8" ry="4.6" fill="${INK}"/><ellipse cx="62" cy="91" rx="8" ry="4.6" fill="${INK}"/>`;
  const CHARS = [
    { n: 'زرّور', t: 'زر يحب يقفل السوالف', d: (c, e) => `${feet}<circle cx="50" cy="51" r="38" fill="${c}" ${B}/><circle cx="50" cy="51" r="29" fill="none" stroke="#fff" opacity=".45" stroke-width="3" stroke-dasharray="6 6"/>
      <circle cx="42" cy="28" r="3.4" fill="${INK}"/><circle cx="58" cy="28" r="3.4" fill="${INK}"/>${ln('M42 28L58 28', 2.4, '#fff')}${face(e, 50, 52, 1.05)}` },
    { n: 'بكّور', t: 'بكرة ما ينقطع خيطها', d: (c, e) => `${feet}<rect x="26" y="24" width="48" height="56" rx="6" fill="${c}" ${B}/><path d="M28 32l44 5M28 74l44-5" stroke="#fff" opacity=".4" stroke-width="3"/>
      <rect x="18" y="12" width="64" height="15" rx="7" fill="#D9A066" ${B}/><rect x="18" y="76" width="64" height="14" rx="7" fill="#D9A066" ${B}/>${ln('M74 66q16 2 12 14t6 10', 3.4, c)}${face(e, 50, 49, 1)}` },
    { n: 'كشتور', t: 'كشتبان ما تدخله شوكة', d: (c, e) => `${feet}<path d="M27 84L33 32Q36 10 50 10T67 32L73 84z" fill="${c}" ${B}/><path d="M23 80h54v9H23z" fill="${c}" ${B}/>
      <g fill="${INK}" opacity=".35"><circle cx="42" cy="21" r="2"/><circle cx="50" cy="18" r="2"/><circle cx="58" cy="21" r="2"/><circle cx="46" cy="28" r="2"/><circle cx="54" cy="28" r="2"/></g>${face(e, 50, 51, 0.98)}` },
    { n: 'صوفان', t: 'كبة صوف كلها عُقد', d: (c, e) => `${feet}<circle cx="50" cy="50" r="38" fill="${c}" ${B}/><g fill="none" stroke="#fff" opacity=".42" stroke-width="3" stroke-linecap="round"><path d="M18 36Q40 10 74 22M15 48Q30 20 60 14M22 74Q50 92 82 68M17 62Q40 90 74 80"/></g>
      ${ln('M84 66q12 6 6 16t-16 6', 4, c)}${face(e, 50, 50, 1.05)}` },
    { n: 'مقصوص', t: 'يقص السالفة من نصها', d: (c, e) => `<path d="M36 52L20 8Q32 10 46 44zM64 52L80 8Q68 10 54 44z" fill="#DCE3EE" ${B}/><circle cx="30" cy="78" r="13" fill="none" stroke="${INK}" stroke-width="14"/><circle cx="70" cy="78" r="13" fill="none" stroke="${INK}" stroke-width="14"/>
      <circle cx="30" cy="78" r="13" fill="none" stroke="${c}" stroke-width="7"/><circle cx="70" cy="78" r="13" fill="none" stroke="${c}" stroke-width="7"/><rect x="24" y="36" width="52" height="36" rx="17" fill="${c}" ${B}/>${face(e, 50, 50, 0.86)}` },
    { n: 'مِخدّة', t: 'مخدة دبابيس ولا تشتكي', d: (c, e) => `${feet}<g ${B}><path d="M34 26L28 8M50 22V4M66 26L73 9" fill="none"/></g><circle cx="28" cy="8" r="5" fill="#FFD166" ${B}/><circle cx="50" cy="6" r="5" fill="#7CF2D2" ${B}/><circle cx="73" cy="9" r="5" fill="#FF8FA3" ${B}/>
      <path d="M50 24C82 16 92 40 88 60S66 88 50 88 16 80 12 60 18 16 50 24z" fill="${c}" ${B}/><path d="M50 26v9M30 28q-3 6-3 12M70 28q3 6 3 12" stroke="${INK}" opacity=".4" stroke-width="3" fill="none"/>${face(e, 50, 56, 1.1)}` },
    { n: 'رقعان', t: 'رقعة تغطي كل شي', d: (c, e) => `${feet}<path d="M18 20l12-6 12 5 12-6 12 6 14-4 3 14-4 12 5 13-4 12 3 14-14 3-13-4-12 5-12-5-13 4-5-13 4-13-5-12 5-13z" fill="${c}" ${B}/>
      <rect x="26" y="26" width="48" height="48" rx="8" fill="none" stroke="#fff" opacity=".55" stroke-width="3" stroke-dasharray="7 6"/>${face(e, 50, 50, 1.05)}` },
    { n: 'متّور', t: 'شريط قياس دقيق بزيادة', d: (c, e) => `${feet}<path d="M70 78h26v-16H70z" fill="#FFE9A8" ${B}/>${ln('M80 63v6M88 63v9', 2.6)}<rect x="14" y="14" width="66" height="74" rx="24" fill="${c}" ${B}/><circle cx="47" cy="50" r="25" fill="#fff" opacity=".22"/>${face(e, 47, 49, 1.08)}` }
  ];
  const ok = (av) => /^[0-7][0-7][0-6]$/.test(String(av || ''));
  const random = () => `${Math.floor(Math.random() * 8)}${Math.floor(Math.random() * 8)}${Math.floor(Math.random() * 7)}`;
  // لاعب بلا شخصية محفوظة: شخصية ثابتة من معرّفه
  function fix(av, id = '') { if (ok(av)) return String(av); let h = 7; String(id).split('').forEach((x) => { h = (h * 31 + x.charCodeAt(0)) >>> 0; }); return `${h % 8}${(h >> 4) % 8}0`; }
  function svg(av, mood) {
    const a = fix(av), c = COLORS[+a[1]];
    return `<svg class="cast" viewBox="0 0 100 100" aria-hidden="true">${CHARS[+a[0]].d(c, mood == null ? +a[2] : mood)}</svg>`;
  }
  return { CHARS, COLORS, COLOR_NAMES, FACES, svg, random, fix, ok, color: (av) => COLORS[+fix(av)[1]] };
})();
