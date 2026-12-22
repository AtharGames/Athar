/* =========================================================
   سِجَال | شخصيات المشاركين: معدّات الساحة (رسم أصلي بالكود)
   أسلوب الرسم: لقطة رأس قريبة داخل دائرة، حد أسود سميك، ألوان محدودة، وتعابير مبالغ فيها
   الشخصية ثلاثة أرقام <الشخصية><اللون><التعبير>، وتُحفظ في آخر ثلاث خانات من معرّف المشارك
   (فلا تحتاج حقلًا جديدًا في قواعد قاعدة البيانات)
   FZ_CAST.of(pid, تعبير)  FZ_CAST.svg(av, تعبير)  FZ_CAST.pid(av)  FZ_CAST.random()
   ========================================================= */
window.FZ_CAST = (() => {
  'use strict';
  const INK = '#150B2E', CREAM = '#FFF6DE';
  const COLORS = ['#F0605A', '#F5923E', '#F7C23C', '#3CC48A', '#2FB4C6', '#6C9BF5', '#A07BF0', '#F07DB6'];
  const COLOR_NAMES = ['أحمر', 'برتقالي', 'ذهبي', 'أخضر', 'فيروزي', 'أزرق', 'بنفسجي', 'وردي'];
  const FACES = ['ضاحك', 'واثق', 'متحمس', 'نعسان', 'منصدم', 'معصّب', 'مكّار'];
  const B = `stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"`;
  const ln = (d, w = 4.2, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // الوجه حول النقطة (x,y): جفون ثقيلة وحواجب عريضة وفم كبير
  function face(e, x, y, k, c) {
    // عين: مركزها sx، واتجاه النظر px,py، وارتفاع الجفن lid من ٠ (مفتوحة) إلى ١ (مغمضة)
    const eye = (sx, px = 0, py = 0, lid = 0, r = 8.4) => {
      const top = -r * 1.15, h = r * 2.3 * lid;
      return `<ellipse cx="${sx}" cy="0" rx="${r}" ry="${r * 1.15}" fill="${CREAM}"/><circle cx="${sx + px}" cy="${py + h * 0.35}" r="${r * 0.46}" fill="${INK}"/>`
        + (lid ? `<path d="M${sx - r} ${(top + h).toFixed(1)}A${r} ${r * 1.15} 0 0 1 ${sx + r} ${(top + h).toFixed(1)}Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : '')
        + `<ellipse cx="${sx}" cy="0" rx="${r}" ry="${r * 1.15}" fill="none" stroke="${INK}" stroke-width="3.2"/>`;
    };
    const brow = (d) => ln(d, 5);
    const F = [
      () => eye(-11, 1, 1) + eye(11, 1, 1) + brow('M-19-15q7-6 14-2M19-15q-7-6-14-2') + `<path d="M-17 13q17 5 34 0q0 15-17 15t-17-15z" fill="${CREAM}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` + ln('M-6 15v11M6 15v11', 2),
      () => eye(-11, 3.4, 0, 0.42) + eye(11, 3.4, 0, 0.42) + brow('M-20-12l14-1M6-16q8-3 14 1') + ln('M-10 17q12 6 20-4'),
      () => eye(-11, 0, -1, 0, 9.4) + eye(11, 0, -1, 0, 9.4) + brow('M-19-18q8-5 14 0M19-18q-8-5-14 0') + `<path d="M-13 14h26q0 15-13 15t-13-15z" fill="${INK}"/><path d="M-6 25q6-6 12 0q-2 4-6 4t-6-4z" fill="#FF7A7E"/>`,
      () => eye(-11, 0, 1, 0.72) + eye(11, 0, 1, 0.72) + brow('M-19-11q7 1 14 2M19-11q-7 1-14 2') + `<ellipse cx="2" cy="19" rx="4.6" ry="4" fill="${INK}"/>`,
      () => eye(-11, 0, 0, 0, 10) + eye(11, 0, 0, 0, 10) + brow('M-19-19q7-6 13-3M19-19q-7-6-13-3') + `<ellipse cx="0" cy="21" rx="6" ry="8.4" fill="${INK}"/>`,
      () => eye(-11, 2, 1, 0.28) + eye(11, -2, 1, 0.28) + brow('M-21-14l17 8M21-14l-17 8') + `<path d="M-13 25q13-13 26 0q-13-4-26 0z" fill="${CREAM}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`,
      () => eye(-11, -3.6, 1, 0.46) + eye(11, -3.6, 1, 0.3) + brow('M-20-8l15-5M5-15q8-6 15-1') + `<path d="M-14 14q16 8 28-3q-3 16-15 15-10-1-13-12z" fill="${CREAM}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`
    ];
    return `<g transform="translate(${x} ${y}) scale(${k})">${(F[e] || F[0])()}</g>`;
  }
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" opacity=".5" stroke-width="4" stroke-linecap="round"/>`;
  const CHARS = [
    { n: 'صفّار', t: 'صافرة ما تسكت', d: (c, e) => `<path d="M58 14H92V36H70z" fill="${CREAM}" ${B}/><circle cx="47" cy="56" r="36" fill="${c}" ${B}/><path d="M47 20H70V34" fill="${c}" ${B}/>${ln('M14 40Q4 30 10 18', 4)}<circle cx="11" cy="14" r="5" fill="${CREAM}" ${B}/>${shine('M22 42q5-11 14-14')}${face(e, 47, 54, 1.02, c)}` },
    { n: 'ميكو', t: 'مايك يحب يتصدّر', d: (c, e) => `<path d="M34 82h32l-4 22H38z" fill="${INK}" ${B}/><circle cx="50" cy="46" r="37" fill="${c}" ${B}/><path d="M16 60Q50 80 84 60L80 72Q50 92 20 72z" fill="${CREAM}" ${B}/><g fill="none" stroke="${INK}" opacity=".22" stroke-width="2.6"><path d="M26 20L40 10M20 30L58 9M66 11L80 24M74 14l10 16"/></g>${face(e, 50, 39, 1.02, c)}` },
    { n: 'كوبان', t: 'كأس ينتظر صاحبه', d: (c, e) => `<path d="M22 24H6Q6 54 28 56M78 24h16Q94 54 72 56" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/><path d="M22 24H6Q6 54 28 56M78 24h16Q94 54 72 56" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="M42 78h16v12H42z" fill="${c}" ${B}/><path d="M28 90h44v12H28z" fill="${CREAM}" ${B}/><path d="M18 14H82Q84 82 50 82T18 14z" fill="${c}" ${B}/>${shine('M27 24q0 18 4 28')}${face(e, 51, 39, 1, c)}` },
    { n: 'كشّاف', t: 'ضوء على كل شي', d: (c, e) => `<g ${B} fill="none"><path d="M50 7V0M20 11l-6-7M80 11l6-7"/></g><path d="M12 26Q50 2 88 26L80 86H20z" fill="${c}" ${B}/><ellipse cx="50" cy="26" rx="38" ry="12" fill="${CREAM}" ${B}/><path d="M24 86h52v12H24z" fill="${INK}" ${B}/>${face(e, 50, 58, 0.8, c)}` },
    { n: 'ثانية', t: 'مؤقّت ما يستنى أحد', d: (c, e) => `<path d="M42 4h16v14H42z" fill="${CREAM}" ${B}/><path d="M80 14l9 9-8 8-9-9z" fill="${CREAM}" ${B}/><circle cx="50" cy="55" r="39" fill="${c}" ${B}/><circle cx="50" cy="55" r="31" fill="none" stroke="${INK}" opacity=".25" stroke-width="3" stroke-dasharray="2 14.2" stroke-linecap="round"/>${shine('M19 47q4-14 14-20')}${face(e, 50, 53, 1.02, c)}` },
    { n: 'بطّار', t: 'مشحون مئة بالمئة', d: (c, e) => `<path d="M38 2h24v14H38z" fill="${CREAM}" ${B}/><rect x="16" y="12" width="68" height="92" rx="13" fill="${c}" ${B}/><path d="M16 78h68v26H16z" fill="${INK}"/><path d="M53 80L42 92h8l-3 9 12-13h-8z" fill="#FFD84D"/>${shine('M25 26v24')}${face(e, 51, 45, 1.06, c)}` },
    { n: 'رايان', t: 'راية ترفرف قبل الفوز', d: (c, e) => `${ln('M14 6V104', 7)}<circle cx="14" cy="7" r="6" fill="#FFD84D" ${B}/><path d="M16 16Q40 6 60 16T96 14L88 48L96 82Q74 90 58 82T16 84z" fill="${c}" ${B}/>${shine('M26 24q8-3 15-2')}${face(e, 53, 46, 1, c)}` },
    { n: 'زعّاق', t: 'مكبّر صوته واصل', d: (c, e) => `<path d="M76 40l20-6v34l-20-6z" fill="${INK}" ${B}/><path d="M60 76l6 22h12l-4-24z" fill="${CREAM}" ${B}/><path d="M22 12L80 36V66L22 90z" fill="${c}" ${B}/><ellipse cx="22" cy="51" rx="12" ry="39" fill="${CREAM}" ${B}/>${face(e, 53, 48, 0.84, c)}` }
  ];
  const ok = (av) => /^[0-7][0-7][0-6]$/.test(String(av || ''));
  const random = () => `${Math.floor(Math.random() * 8)}${Math.floor(Math.random() * 8)}${Math.floor(Math.random() * 7)}`;
  // شخصية المشارك من معرّفه: آخر ثلاث خانات، ومعرّف قديم بلا شخصية يأخذ شخصية ثابتة
  function fix(pid) {
    const a = String(pid || '').slice(-3);
    if (ok(a)) return a;
    let h = 7; String(pid).split('').forEach((x) => { h = (h * 31 + x.charCodeAt(0)) >>> 0; });
    return `${h % 8}${(h >> 4) % 8}0`;
  }
  const pid = (av) => Array.from({ length: 7 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[(Math.random() * 36) | 0]).join('') + av;
  function svg(av, mood) {
    const a = ok(av) ? String(av) : '000', c = COLORS[+a[1]];
    return `<svg class="cast" viewBox="0 0 100 104" aria-hidden="true">${CHARS[+a[0]].d(c, mood == null ? +a[2] : mood)}</svg>`;
  }
  // صورة داخل دائرة بلون الفريق (المتغير --tc)
  const of = (id, mood, cls = '') => `<span class="av ${cls}">${svg(fix(id), mood)}</span>`;
  return { CHARS, COLORS, COLOR_NAMES, FACES, svg, of, fix, pid, ok, random };
})();
