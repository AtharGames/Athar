/* =========================================================
   الظرف السري | المشاور ناور: رسمه وحركاته وكلامه
   - ٢٠ فكرة، كل فكرة بصيغتين بالثقة نفسها: «خذوه» و«عطوه»، فالمجموع ٤٠ جملة.
     القواعد تختار الجملة من اتجاه الشور وحده، فلا تدل صياغتها على صدقه أبدًا.
   - ما يحلف ولا يذكر الله وهو يشاور، لأنه قد يناور.
   ========================================================= */
window.Nawer = (() => {
  'use strict';
  const LINES = {
    take: [
      'خذوه وأنتم مرتاحين.', 'لو أنا مكانكم… ما أتركه.', 'هذا لكم، لا يروح لغيركم.', 'شوري لكم: خلّوه عندكم.',
      'افتحوه لكم… وبتذكروني.', 'أشوفه لايق عليكم، خذوه.', 'لا تعطونه أحد، تراه لكم.', 'خذوه قبل ما أغيّر رأيي.',
      'من خبرة أربعين سنة بريد: خذوه.', 'ما يحتاج تفكير طويل، خذوه.', 'كأن اسمكم مكتوب عليه، خذوه.', 'ضمّوه لكم ولا تتلفّتون.',
      'وزنه عاجبني… خلّوه لكم.', 'أنا أقول: لكم. والباقي عليكم.', 'هذا ما ينعطى أحد، خذوه.', 'قرّبوه لكم، لا تبعدونه.',
      'لو سألتوني ألف مرة: خذوه.', 'اسمعوها مني: هذا لكم.', 'الظرف هذا مكانه عندكم.', 'خلّوه لكم، وشوفوا وش يصير.'
    ],
    give: [
      'عطوه غيركم وأنتم مرتاحين.', 'لو أنا مكانكم… ما أخلّيه عندي.', 'هذا لغيركم، لا يقعد عندكم.', 'شوري لكم: عطوه الخصم.',
      'افتحوه لغيركم… وبتذكروني.', 'ما أشوفه لايق عليكم، عطوه.', 'لا تاخذونه، تراه مو لكم.', 'عطوه قبل ما أغيّر رأيي.',
      'من خبرة أربعين سنة بريد: عطوه.', 'ما يحتاج تفكير طويل، عطوه.', 'كأن اسم غيركم مكتوب عليه، عطوه.', 'مرّروه لهم ولا تتلفّتون.',
      'وزنه مو عاجبني… خلّوه لغيركم.', 'أنا أقول: لهم. والباقي عليكم.', 'هذا ما ينقعد عليه، عطوه.', 'أبعدوه عنكم، لا تقرّبونه.',
      'لو سألتوني ألف مرة: عطوه.', 'اسمعوها مني: هذا لهم.', 'الظرف هذا مكانه عندهم.', 'خلّوه لهم، وشوفوا وش يصير.'
    ]
  };
  const AFTER = {
    honest: ['قلت لكم!', 'هالمرة كنت صريح.', 'كلمتي كلمة.', 'شوري كان في محله.', 'صدقتكم فيها.'],
    sly: ['ناورت شوي!', 'اسمي ناور… وش تتوقعون؟', 'هالمرة كانت مناورة.', 'راقبوا حركاتي المرة الجاية.', 'المهنة تحكم.'],
    empty: ['حتى أنا احترت فيه.', 'مرسله نسي يكتب.', 'خفيف من أوله.'], mute: ['ما سمعتوا شوري هالمرة.', 'كان عندي كلام… راح مع السؤال.']
  };
  const WAIT = ['اختاروا ظرفكم وأنا أشوف لكم.', 'قرّبوا، البريد وصل.', 'أي خانة تبون؟', 'الرف قدامكم… والشور عندي.'];
  const TELL = { shemagh: 'يعدّل شماغه', nose: 'يحكّ أنفه', coffee: 'يرشف قهوته' };

  const I = '#2A1B14', SK = '#D9A273', SK2 = '#BF8455', BR = '#4A3024', BR2 = '#38231A', GO = '#D9A441';
  const s = (d, f = 'none', c = I, w = 4) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  // كمّ البشت: خط سميك بحد غامق وحافة ذهبية عند المعصم
  const sleeve = (d, x, y, r) => `<path d="${d}" stroke="${I}" stroke-width="58"/><path d="${d}" stroke="${BR}" stroke-width="50"/><g transform="translate(${x} ${y}) rotate(${r})"><rect x="-27" y="-8" width="54" height="12" rx="4" fill="${GO}" stroke="${I}" stroke-width="3.5"/><rect x="-22" y="-19" width="44" height="13" rx="5" fill="#FBF7EC" stroke="${I}" stroke-width="3.5"/></g>`;

  // الجسم والرأس. اللوحة ٤٢٠×٣٦٠، وسطح الطاولة عند ٢٩٠
  const person = () => `
    <g class="nw-body">
      ${s('M58 330Q60 246 140 226L210 214L280 226Q360 246 362 330Z', BR)}
      ${s('M168 222L210 330L252 222Q210 206 168 222Z', '#FBF7EC')}
      <path d="M210 250V330" stroke="#D8CDB4" stroke-width="3"/><circle cx="210" cy="268" r="3.5" fill="#B9AA88"/><circle cx="210" cy="288" r="3.5" fill="#B9AA88"/>
      <path d="M163 224L205 330M257 224L215 330" stroke="${GO}" stroke-width="8"/><path d="M158 226L198 330M262 226L222 330" stroke="${I}" stroke-width="3"/>
      <path d="M92 262Q84 290 84 330M328 262Q336 290 336 330" stroke="${BR2}" stroke-width="6"/>
    </g>
    <g class="nw-head">
      <g class="nw-drape">
        ${s('M118 112Q112 196 96 246Q128 268 168 250L180 112Z', 'url(#nwSh)')}
        ${s('M302 112Q308 196 326 250Q292 270 252 250L240 112Z', 'url(#nwSh)')}
        <path d="M118 176Q112 214 104 244M302 176Q308 214 316 246" stroke="#A8261F" stroke-width="3" opacity=".55"/>
      </g>
      ${s('M150 138Q148 214 178 232Q210 250 242 232Q272 214 270 138Q264 94 210 94Q156 94 150 138Z', SK)}
      <path d="M156 160Q158 208 182 226Q170 196 170 150Z" fill="${SK2}" opacity=".55"/>
      <g class="nw-beard">
        ${s('M166 196Q170 236 210 246Q250 236 254 196Q240 214 210 214Q180 214 166 196Z', '#E8E4DC')}
        <path d="M186 222Q190 234 200 238M210 224V240M234 222Q230 234 220 238" stroke="#BDB6A8" stroke-width="3"/>
      </g>
      <path class="nw-mouth" d="M194 210Q210 220 228 206" stroke="${I}" stroke-width="4" fill="#8E3B32"/>
      <g class="nw-stache">${s('M210 192Q190 184 172 196Q160 204 150 194Q158 214 178 210Q196 208 210 198Q224 208 242 210Q262 214 270 194Q260 204 248 196Q230 184 210 192Z', '#F4F1EA')}</g>
      <g class="nw-eyes">
        ${s('M164 148Q178 134 194 148Q180 160 164 148Z', '#fff', I, 3)}${s('M226 148Q242 134 256 148Q240 160 226 148Z', '#fff', I, 3)}
        <g class="nw-pup"><circle cx="180" cy="148" r="6.4" fill="#2B170D"/><circle cx="241" cy="148" r="6.4" fill="#2B170D"/><circle cx="182" cy="145.500" r="2" fill="#fff"/><circle cx="243" cy="145.500" r="2" fill="#fff"/></g>
        <g class="nw-lid"><path d="M161 149Q178 130 197 149L197 138Q178 122 161 138Z" fill="${SK2}"/><path d="M223 149Q242 130 259 149L259 138Q242 122 223 138Z" fill="${SK2}"/></g>
      </g>
      <g class="nw-brow">${s('M158 132Q174 116 198 130Q178 126 160 138Z', '#F4F1EA', I, 3)}${s('M222 130Q246 116 262 132L260 138Q242 126 222 130Z', '#F4F1EA', I, 3)}</g>
      ${s('M208 146Q204 168 196 178Q198 190 210 190Q224 190 226 178Q216 168 214 146', SK, I, 3.5)}
      <g class="nw-glass"><circle cx="179" cy="160" r="20" fill="rgba(214,236,240,.22)" stroke="#B9852B" stroke-width="4"/><circle cx="242" cy="160" r="20" fill="rgba(214,236,240,.22)" stroke="#B9852B" stroke-width="4"/><path d="M199 160Q210 152 222 160M159 156L150 150M262 156L270 150" stroke="#B9852B" stroke-width="4"/><path d="M168 152Q172 146 179 145M231 152Q235 146 242 145" stroke="#fff" stroke-width="3" opacity=".8"/></g>
      <g class="nw-top">
        ${s('M114 142C108 62 156 28 210 28S312 62 306 142Q292 118 264 114Q210 102 156 114Q128 118 114 142Z', 'url(#nwSh)')}
        <path d="M210 30Q205 44 208 58" stroke="#A8261F" stroke-width="3" opacity=".5"/>
        <path d="M119 104Q160 78 210 78Q260 78 301 104" stroke="${I}" stroke-width="13"/><path d="M121 89Q162 63 210 63Q258 63 299 89" stroke="${I}" stroke-width="12"/>
        <path d="M136 94Q170 79 206 77M140 79Q172 64 206 62" stroke="#7A675C" stroke-width="2.500"/>
      </g>
    </g>`;

  // المقعد الفاضي في وضع «المشاور منّا»: كرسي عليه البشت والشماغ
  const chair = () => `
    <g class="nw-chair">
      ${s('M118 330V120Q118 74 210 70Q302 74 302 120V330Z', '#7A4B2C')}${s('M142 320V130Q144 98 210 96Q276 98 278 130V320Z', '#9C3A2E')}
      <path d="M164 130Q166 118 210 116M176 160h2M210 156h2M244 160h2M176 210h2M210 206h2M244 210h2" stroke="#D58F6F" stroke-width="7"/>
      ${s('M96 150Q104 104 164 96L176 330H92Q84 220 96 150Z', BR)}<path d="M166 98Q176 200 178 330" stroke="${GO}" stroke-width="7"/>
      <g transform="rotate(7 262 90)">${s('M218 96Q226 58 262 58Q300 58 306 96L324 186Q296 208 266 188Q238 208 206 184Z', 'url(#nwSh)')}<path d="M222 92Q262 70 302 92M224 80Q262 58 300 80" stroke="${I}" stroke-width="11"/></g>
    </g>`;

  // الطاولة وما عليها
  const desk = (plate, lamp = true) => `
    ${lamp ? `<g class="nw-lamp"><path class="nw-glow" d="M46 232L-40 330H150Z" fill="#FFE9A8" opacity=".5"/>${s('M48 292V214Q48 196 62 192', 'none', I, 13)}${s('M48 292V214Q48 196 62 192', 'none', '#C8963E', 6)}${s('M10 232Q14 190 56 188Q98 190 102 232Z', '#2F6B4F')}<path d="M24 222Q30 202 48 198" stroke="#8FC6A6" stroke-width="5"/>${s('M24 296Q26 284 48 284T72 296Z', '#C8963E')}</g>` : ''}
    <g class="nw-stamp" transform="translate(392 250)">${s('M-9 14Q-14 -4 0 -8Q14 -4 9 14Z', '#9C3A2E')}${s('M-18 14H18V28H-18Z', '#7A4B2C')}${s('M-26 28H26V40H-26Z', '#2B3A4A')}</g>
    ${s('M-20 290H440V318H-20Z', '#8A5631')}<path d="M-20 297H440" stroke="#C08A57" stroke-width="4"/>${s('M-20 318H440V372H-20Z', '#6B3F23')}
    <path d="M30 336H130M290 336H400M40 352H110M310 352H380" stroke="#4E2C17" stroke-width="4"/>
    <g class="nw-plate"><rect x="138" y="318" width="144" height="34" rx="6" fill="#D9A441" stroke="${I}" stroke-width="4"/><path d="M146 324H274" stroke="#FFE4A0" stroke-width="3"/><circle cx="146" cy="335" r="2.500" fill="${I}"/><circle cx="274" cy="335" r="2.500" fill="${I}"/><text x="210" y="341" text-anchor="middle" font-size="18" font-weight="700" fill="${I}" ${plate.length > 14 ? 'textLength="116" lengthAdjust="spacingAndGlyphs"' : ''}>${plate}</text></g>`;

  const cup = (x, y) => `<g transform="translate(${x} ${y})">${s('M-13 -20H13L9 0Q0 5 -9 0Z', '#FFFDF6', I, 3.5)}<path d="M-11 -13H11" stroke="#2F6B4F" stroke-width="4"/><path d="M-9 -7H9" stroke="#B3261E" stroke-width="2.500"/></g>`;
  const palm = (x, y, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)">${s('M-28 4Q-30 -14 -8 -15Q18 -16 26 -4Q30 8 18 9H-16Q-26 10 -28 4Z', SK)}<path d="M4 -4Q14 -5 20 0M2 3Q10 3 16 6" stroke="${I}" stroke-width="3"/></g>`;
  const arms = () => `
    <g class="nw-left">${sleeve('M84 264Q76 298 122 290', 130, 289, 80)}${palm(154, 290)}</g>
    <g class="nw-rest">${sleeve('M336 264Q344 298 300 290', 290, 289, -80)}${palm(266, 290, -1)}</g><g class="nw-cup">${cup(350, 309)}</g>
    <g class="nw-g g-shemagh">${sleeve('M330 262Q392 306 334 218', 328, 208, -30)}<g class="nw-hand">${s('M298 196Q290 178 302 168Q308 156 320 164Q334 168 332 184Q332 200 318 204Q304 206 298 196Z', SK)}<path d="M300 180Q308 176 312 182M302 189Q310 186 314 191" stroke="${I}" stroke-width="3"/></g></g>
    <g class="nw-g g-nose">${sleeve('M332 260Q376 300 280 236', 268, 230, -62)}<g class="nw-hand">${s('M250 236Q232 240 228 224Q224 206 218 188Q216 178 224 177Q231 177 234 186L242 206Q256 204 258 218Q260 232 250 236Z', SK)}<path d="M232 220Q240 218 246 222" stroke="${I}" stroke-width="3"/></g></g>
    <g class="nw-g g-coffee">${sleeve('M332 260Q378 306 280 244', 268, 238, -62)}<g class="nw-hand">${cup(212, 216)}${s('M250 246Q230 250 222 238Q214 230 220 220Q226 208 238 212Q256 214 260 228Q262 242 250 246Z', SK)}<path d="M224 224Q232 220 238 224M224 232Q232 229 240 233" stroke="${I}" stroke-width="3"/></g></g>`;

  const defs = '<defs><pattern id="nwSh" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="15" height="15" fill="#FDFBF6"/><path d="M0 3.500H15M3.500 0V15" stroke="#C5322A" stroke-width="3.400"/><rect x="8" y="8" width="4.500" height="4.500" fill="#C5322A"/></pattern></defs>';
  // نقش الشماغ مرة واحدة في الصفحة: لو كان داخل شاشة مخفية لاختفى من كل الرسوم
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${defs}</svg>`);
  const wrap = (x, vb, cls = '') => `<svg class="nw ${cls}" viewBox="${vb}" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" fill="none">${x}</g></svg>`;

  // المشهد كاملًا: human يعرض المقعد الفاضي ولوحة باسم المشاور
  const scene = ({ human = false, name = 'المشاور ناور' } = {}) => wrap(`${human ? chair() : person()}${desk(String(name).replace(/[&<>"']/g, ''))}${human ? `<g class="nw-cup">${cup(322, 288)}</g>` : arms()}`, '0 20 420 344', human ? 'is-chair' : '');
  // رأسه وحده: للبطل والبطاقة والشرح
  const head = () => person();

  // الظرف وختمه: نقاط أثَر الثلاث وابتسامتها مطبوعة في الشمع
  const BLOB = 'M32 1Q42 -2 47 6Q58 6 59 17Q67 25 61 34Q64 46 54 50Q50 61 39 58Q30 66 22 58Q10 60 8 49Q-2 44 3 33Q-3 23 6 16Q8 5 19 6Q25 -2 32 1Z';
  const wax = `<path class="wax" d="${BLOB}"/><circle class="wax-in" cx="31" cy="31" r="21"/><path class="wax-hi" d="M12 20Q17 11 26 8"/><circle class="wax-m" cx="31" cy="19" r="3.6"/><circle class="wax-m" cx="22" cy="26" r="3.6"/><circle class="wax-m" cx="40" cy="26" r="3.6"/><path class="wax-s" d="M19 35Q31 48 43 35"/>`;
  const env = (v = 0, extra = '') => `<svg class="env v${v} ${extra}" viewBox="-4 -4 308 198" aria-hidden="true"><rect class="e-b" x="0" y="0" width="300" height="190" rx="8"/>${v === 3 ? '<rect class="e-air" x="9" y="9" width="282" height="172" rx="4"/><rect class="e-air b" x="9" y="9" width="282" height="172" rx="4"/>' : ''}<path class="e-l" d="M6 184L118 92M294 184L182 92"/><path class="e-f" d="M3 6L150 122L297 6"/><g transform="translate(106 66) scale(1.4)">${wax}</g></svg>`;

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  return { LINES, AFTER, WAIT, TELL, scene, head, wax, env, BLOB, pick };
})();
