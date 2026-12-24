/* =========================================================
   خبصة | قولف: الملاعب والفيزياء والترتيب (بلا واجهة ولا شبكة)
   خطوة ثابتة 120 في الثانية: نفس الضربة تعطي نفس المسار على كل جهاز.
   الوحدات: الملعب 360×480، والأصل أعلى اليسار.
   ========================================================= */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('../core.js'));
  else root.Golf = make(root.Core);
})(typeof self !== 'undefined' ? self : this, function (Core) {
  'use strict';
  const W = 360, H = 480, RAIL = 9, R = 7, HOLE = 12, HZ = 120, DT = 1 / HZ;
  const MAXV = 620, INTRO = 1800;
  const TURN = 12000;                 // مهلة الدور
  const maxFor = (n) => (n <= 3 ? 6 : n <= 5 ? 5 : n <= 8 ? 4 : 3); // ضربات كل لاعب، أقل كلما زاد العدد حتى لا تطول الحفرة
  // كم يكبر الملعب مع العدد: الكرات تصغر نسبةً إليه والكاميرا تقترب منها، فتتسع الممرات للكل
  const grow = (n) => (n <= 2 ? 1.15 : n <= 4 ? 1.3 : n <= 6 ? 1.45 : n <= 8 ? 1.55 : 1.65);
  const A0 = 135, K0 = .9;            // احتكاك العشب
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // أعلى، يمين، أسفل، يسار
  const COL = ['#E8593F', '#F7C94B', '#B497E0'];

  /* الملاعب. box: كرتونة صلبة، tun: كرتونة تدخلها الكرة وتطلع من أختها،
     bridge: جسر (roof = كرتونة طويلة تمر الكرة من داخلها)، mound: مطب، stone: حصى، tree: شجرة،
     board: لوح مائل، fan: مروحة، mover: كرتونة تمشي، sandy: رمل ناعم يبطّئ،
     rect/round: جدران وأبراج وبيوت (kind شكلها في golf3d.js)، th: بيئة من land.js */
  const HOLES = [
    { n: 'أول ضربة', tip: 'ادخل الكرتونة الطويلة واعبر النهر', tee: [180, 430], hole: [180, 72],
      river: [{ w: 50, p: [[-20, 290], [90, 250], [180, 262], [270, 276], [380, 236]] }],
      bridge: [{ x: 180, y: 264, w: 76, h: 96, roof: true }],
      box: [{ x: 180, y: 160, w: 62, h: 44 }], stone: [[70, 150, 13]], tree: [[40, 60, 17], [318, 350, 17], [300, 170, 15]] },
    { n: 'نفق الكرتون', tip: 'ادخل الكرتونة الحمراء', tee: [80, 430], hole: [286, 74],
      river: [{ w: 58, p: [[-20, 196], [90, 206], [180, 246], [260, 296], [380, 322]] }],
      bridge: [{ x: 326, y: 312, w: 34, h: 92 }],
      tun: [{ c: 0, a: { x: 82, y: 306, d: 2 }, b: { x: 214, y: 168, d: 0 } }],
      box: [{ x: 250, y: 408, w: 58, h: 42 }], stone: [[164, 330, 12], [330, 150, 12]], tree: [[44, 74, 18], [150, 60, 15]] },
    { n: 'الهواء يلعب', tip: 'المروحة تدفع كرتك للنهر', tee: [250, 430], hole: [236, 68],
      river: [{ w: 56, p: [[-20, 352], [70, 336], [112, 262], [92, 176], [40, 128], [-20, 110]] }],
      fan: [{ x: 236, y: 240, w: 210, h: 84, d: 3, f: 330, per: 420 }],
      box: [{ x: 222, y: 146, w: 70, h: 40 }], stone: [[180, 350, 13]], tree: [[322, 330, 17], [140, 66, 16], [326, 90, 16]] },
    { n: 'الكرتونة الماشية', tip: 'استنّها تعدّي، ثم اضرب', tee: [180, 430], hole: [180, 66],
      river: [{ w: 60, p: [[-20, 262], [90, 246], [180, 254], [270, 262], [380, 244]] }],
      bridge: [{ x: 180, y: 254, w: 60, h: 92 }],
      mover: [{ x: 104, y: 178, w: 58, h: 40, to: [152, 0], per: 420 }],
      box: [{ x: 60, y: 366, w: 46, h: 40 }, { x: 300, y: 366, w: 46, h: 40 }], stone: [[110, 96, 13], [250, 96, 13]], tree: [[40, 130, 17], [322, 130, 17]] },
    { n: 'المطبات', tip: 'المطب يزحلقك، والحصى ترجّعك', tee: [70, 430], hole: [292, 82],
      river: [{ w: 42, p: [[380, 290], [306, 296], [272, 334], [306, 372], [380, 378]] }, { w: 40, p: [[-20, 146], [44, 150], [72, 186], [44, 222], [-20, 228]] }],
      mound: [[166, 330, 44], [212, 200, 42], [90, 276, 34]],
      board: [{ x: 322, y: 210, w: 74, h: 12, a: .78 }, { x: 128, y: 104, w: 74, h: 12, a: -.6 }],
      box: [{ x: 236, y: 112, w: 26, h: 78 }], stone: [[300, 154, 12]], tree: [[44, 74, 18], [190, 424, 15]] },
    { n: 'ثلاث كراتين', tip: 'شكل المدخل يدلّك على المخرج', mix: true, tee: [180, 432], hole: [180, 62],
      river: [{ w: 74, p: [[-20, 236], [90, 222], [180, 232], [270, 242], [380, 226]] }],
      tun: [{ c: 0, a: { x: 72, y: 312, d: 2 }, b: { x: 262, y: 156, d: 0 } }, { c: 1, a: { x: 180, y: 312, d: 2 }, b: { x: 60, y: 138, d: 1 } }, { c: 2, a: { x: 288, y: 312, d: 2 }, b: { x: 312, y: 412, d: 3 } }],
      stone: [[126, 368, 11], [234, 368, 11]], tree: [[44, 430, 17], [318, 60, 17], [42, 50, 15]] },
    { n: 'الجزيرة', tip: 'الكرتونة الطويلة هي الطريق', tee: [180, 434], hole: [150, 92],
      river: [{ w: 44, loop: true, p: [[180, 32], [262, 60], [286, 126], [250, 190], [180, 212], [110, 190], [74, 126], [98, 60]] }],
      bridge: [{ x: 180, y: 210, w: 48, h: 84, roof: true }],
      tun: [{ c: 1, a: { x: 316, y: 236, d: 2 }, b: { x: 222, y: 84, d: 3 } }],
      board: [{ x: 98, y: 288, w: 84, h: 12, a: .62 }], mound: [[250, 330, 34]],
      box: [{ x: 180, y: 336, w: 56, h: 40 }], stone: [[58, 372, 13]], tree: [[36, 236, 16], [326, 420, 17], [36, 40, 15], [326, 40, 15]] },

    /* ---- معالم سعودية ---- */
    { n: 'قصر المصمك', tip: 'ادخل من الباب أو من «الخوخة»', th: 'najd', back: 'riyadh', tee: [180, 442], hole: [128, 112],
      rect: [{ x: 180, y: 62, w: 190, h: 14 }, { x: 290, y: 157, w: 14, h: 170 }, { x: 70, y: 106, w: 14, h: 84 }, { x: 70, y: 220, w: 14, h: 44 }, { x: 114, y: 250, w: 88, h: 14 }, { x: 246, y: 250, w: 88, h: 14 }, { x: 226, y: 168, w: 42, h: 42, kind: 'keep' }].map((q) => Object.assign({ kind: 'wall' }, q)),
      round: [[70, 62, 23, 'tower'], [290, 62, 23, 'tower'], [70, 250, 23, 'tower'], [290, 250, 23, 'tower'], [40, 388, 13, 'palm'], [306, 420, 13, 'palm'], [126, 330, 13, 'palm']],
      tun: [{ c: 1, s: 'well', z: 19, a: { x: 316, y: 336, d: 2 }, b: { x: 258, y: 92, d: 3 } }], box: [{ x: 236, y: 380, w: 50, h: 36 }], sandy: [[186, 318, 30], [44, 312, 24]] },
    { n: 'أبراج الحمام، الدلم', tip: '14 برج! ادخل فتحة واطلع من ثانية', th: 'najd', back: 'cliff', tee: [180, 442], hole: [180, 190],
      round: [[70, 292], [180, 292], [290, 292], [70, 92], [125, 92], [180, 92], [290, 92], [70, 225], [290, 159], [290, 225]].map((q) => [q[0], q[1], 17, 'pigeon']).concat([[40, 340, 13, 'palm'], [322, 372, 13, 'palm']]),
      tun: [{ c: 0, s: 'pigeon', z: 17, a: { x: 125, y: 292, d: 2 }, b: { x: 70, y: 159, d: 1 } }, { c: 1, s: 'pigeon', z: 17, a: { x: 235, y: 292, d: 2 }, b: { x: 235, y: 92, d: 2 } }],
      river: [{ w: 42, loop: true, p: [[46, 392], [60, 406], [46, 420], [32, 406]] }], stone: [[134, 246, 9], [226, 246, 9]], sandy: [[270, 420, 26], [180, 352, 22]] },
    { n: 'جبل الفيل، العلا', tip: 'مرّ من تحت خرطوم الفيل', th: 'alula', back: 'alula', tee: [84, 440], hole: [272, 62],
      rect: [{ x: 110, y: 205, w: 34, h: 42, kind: 'none' }, { x: 251, y: 205, w: 92, h: 42, kind: 'none' }], elephant: [190, 205],
      round: [[44, 205, 27, 'rock'], [328, 214, 25, 'rock'], [196, 330, 19, 'rock'], [150, 96, 18, 'rock'], [322, 330, 13, 'palm'], [38, 330, 13, 'palm'], [54, 64, 13, 'palm']],
      sandy: [[284, 400, 34], [112, 318, 24], [226, 128, 24]], mound: [[256, 288, 34]] },
    { n: 'جدة التاريخية', tip: 'بين البيوت، وانتبه من هوا البحر', th: 'jeddah', back: 'jeddah', more: 1, tee: [304, 440], hole: [226, 58],
      river: [{ w: 84, p: [[14, -20], [26, 110], [10, 250], [24, 380], [12, 500]] }],
      rect: [{ x: 284, y: 344, w: 100, h: 44, kind: 'house', c: 0 }, { x: 122, y: 226, w: 84, h: 44, kind: 'house', c: 1 }, { x: 306, y: 128, w: 72, h: 38, kind: 'house', c: 2 }],
      fan: [{ x: 214, y: 285, w: 230, h: 60, d: 3, f: 300, per: 440 }], round: [[120, 420, 12, 'palm'], [96, 60, 12, 'palm']], box: [{ x: 178, y: 128, w: 44, h: 34 }], stone: [[206, 408, 11]] },
    { n: 'واحة الأحساء', tip: 'العيون والنخيل، والجمل ما يستناك', th: 'ahsa', back: 'ahsa', tee: [180, 442], hole: [180, 58],
      river: [{ w: 38, p: [[-20, 318], [120, 308], [240, 320], [380, 310]] }, { w: 38, p: [[-20, 158], [120, 170], [240, 158], [380, 168]] }],
      bridge: [{ x: 92, y: 311, w: 52, h: 66 }, { x: 268, y: 160, w: 52, h: 66 }], mover: [{ x: 74, y: 238, w: 56, h: 34, to: [206, 0], per: 640, kind: 'camel' }],
      tun: [{ c: 2, a: { x: 288, y: 382, d: 2 }, b: { x: 60, y: 96, d: 1 } }], round: [[180, 366, 13, 'palm'], [36, 262, 13, 'palm'], [324, 262, 13, 'palm'], [140, 108, 13, 'palm'], [226, 104, 13, 'palm'], [38, 392, 13, 'palm'], [326, 60, 13, 'palm']] },

    /* ---- سكن أعضاء هيئة التدريس بجامعة الإمام (القطع من worlds/imam.js، وart رسم أرضه في world.js) ---- */
    { n: 'سكن الجامعة الجديد', tip: 'لفّ الدوّار، وانتبه من السيارة', th: 'najd', back: 'flats', art: 'flats', tee: [180, 442], hole: [180, 48],
      river: [{ w: 40, loop: true, p: [[180, 102], [190, 112], [180, 122], [170, 112]] }],
      rect: [{ x: 82, y: 354, w: 84, h: 50, kind: 'flat', no: 68 }, { x: 278, y: 354, w: 84, h: 50, kind: 'flat', no: 65 }, { x: 82, y: 178, w: 84, h: 46, kind: 'flat', no: 74 }, { x: 278, y: 178, w: 84, h: 46, kind: 'flat', no: 73 }, { x: 92, y: 112, w: 76, h: 16, kind: 'bed' }, { x: 268, y: 112, w: 76, h: 16, kind: 'bed' }],
      round: [[180, 236, 22, 'island'], [136, 398, 8, 'lamp'], [224, 398, 8, 'lamp']], mover: [{ x: 52, y: 292, w: 54, h: 28, to: [256, 0], per: 620, kind: 'car' }],
      tun: [{ c: 0, a: { x: 316, y: 246, d: 2 }, b: { x: 44, y: 58, d: 1 } }] },
    { n: 'فلل الجامعة', tip: 'اعبر ملعب السلة، وادخل من بوابة الفيلا', th: 'najd', back: 'villas', art: 'villas', tee: [180, 442], hole: [318, 112],
      rect: [{ x: 80, y: 372, w: 92, h: 52, kind: 'villa' }, { x: 280, y: 372, w: 92, h: 52, kind: 'villa' }, { x: 82, y: 62, w: 92, h: 50, kind: 'villa' }, { x: 284, y: 44, w: 122, h: 44, kind: 'villa' }, { x: 214, y: 88, w: 10, h: 138, kind: 'yard' }, { x: 251, y: 157, w: 66, h: 10, kind: 'yard' }, { x: 340, y: 157, w: 22, h: 10, kind: 'yard' }],
      round: [[84, 262, 7, 'hoop'], [276, 262, 7, 'hoop'], [148, 176, 12, 'bush'], [324, 212, 13, 'palm']], tree: [[36, 176, 14], [160, 40, 13]], mover: [{ x: 70, y: 322, w: 40, h: 20, to: [220, 0], per: 760, kind: 'cat' }],
      tun: [{ c: 1, a: { x: 88, y: 160, d: 2 }, b: { x: 250, y: 118, d: 1 } }], sandy: [[180, 206, 20]] },
    { n: 'سكن الجامعة القديم', tip: 'من تحت المظلة إلى الحديقة', th: 'ahsa', back: 'oldflats', art: 'garden', more: 1, tee: [74, 440], hole: [262, 74],
      river: [{ w: 42, loop: true, p: [[150, 168], [162, 180], [150, 192], [138, 180]] }],
      bridge: [{ x: 74, y: 334, w: 52, h: 92, roof: true, kind: 'shade' }],
      rect: [{ x: 252, y: 398, w: 150, h: 48, kind: 'block' }, { x: 78, y: 62, w: 110, h: 42, kind: 'block' }, { x: 126, y: 334, w: 28, h: 52, kind: 'car', c: 3 }, { x: 25, y: 334, w: 26, h: 52, kind: 'car', c: 1 }, { x: 268, y: 130, w: 104, h: 16, kind: 'hedge' }, { x: 214, y: 96, w: 14, h: 84, kind: 'hedge' }, { x: 60, y: 214, w: 16, h: 62, kind: 'hedge' }],
      round: [[322, 330, 13, 'palm'], [110, 236, 12, 'palm']], tree: [[216, 236, 15], [334, 196, 15], [160, 110, 13]], mound: [[262, 200, 30]],
      tun: [{ c: 2, a: { x: 262, y: 296, d: 3 }, b: { x: 320, y: 48, d: 3 } }], stone: [[180, 306, 11]] }
  ];
  const PLAIN = 7; // أول سبعة ملاعب مرج، والبقية معالم
  // ملعب الشرح
  const DEMO = { n: '', tee: [250, 420], hole: [180, 78], river: [{ w: 62, p: [[-20, 244], [90, 226], [180, 238], [270, 248], [380, 230]] }],
    tun: [{ c: 0, a: { x: 180, y: 318, d: 2 }, b: { x: 180, y: 164, d: 0 } }], tree: [[52, 90, 18], [310, 100, 18], [60, 400, 18]], stone: [[310, 330, 13]] };

  // نقاط ناعمة على مجرى النهر
  function curve(rv) {
    const p = rv.p, n = p.length, out = [], at = (i) => (rv.loop ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]), end = rv.loop ? n : n - 1;
    for (let i = 0; i < end; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let j = 0; j < 10; j++) { const t = j / 10, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } }
    out.push(rv.loop ? out[0] : p[n - 1]); return out;
  }
  const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)), u = x - a[0] - dx * t, v = y - a[1] - dy * t; return u * u + v * v; };
  const TB = 27; // نصف ضلع كرتونة النفق

  function build(def, seed, g = 1) {
    const L = Object.assign({ river: [], bridge: [], box: [], tun: [], fan: [], mound: [], stone: [], tree: [], board: [], mover: [], rect: [], round: [], sandy: [] }, def);
    L.g = g; L.R = R / g; L.hr = HOLE / Math.sqrt(g);
    if (L.mix) { const o = Core.shuffle([0, 1, 2], Core.rng('mix' + seed)); L.tun = L.tun.map((t, i) => ({ c: i, a: t.a, b: def.tun[o[i]].b })); }
    L.curves = L.river.map((r) => ({ w: r.w, p: curve(r), loop: r.loop }));
    const M = new Uint8Array(W * H); // قناع الماء
    L.curves.forEach((r) => { const q = (r.w / 2) * (r.w / 2); for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], x0 = Math.max(0, Math.min(a[0], b[0]) - r.w / 2 | 0), x1 = Math.min(W - 1, Math.max(a[0], b[0]) + r.w / 2 + 1 | 0), y0 = Math.max(0, Math.min(a[1], b[1]) - r.w / 2 | 0), y1 = Math.min(H - 1, Math.max(a[1], b[1]) + r.w / 2 + 1 | 0); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!M[y * W + x] && seg(x, y, a, b) < q) M[y * W + x] = 1; } });
    L.bridge.forEach((b) => { for (let y = b.y - b.h / 2 | 0; y <= b.y + b.h / 2; y++) for (let x = b.x - b.w / 2 | 0; x <= b.x + b.w / 2; x++) if (x >= 0 && y >= 0 && x < W && y < H) M[y * W + x] = 0; });
    L.water = M;
    const S = L.solid = [];
    L.box.forEach((b) => S.push({ x: b.x, y: b.y, u: b.w / 2, v: b.h / 2, e: .72 }));
    L.rect.forEach((b) => S.push({ x: b.x, y: b.y, u: b.w / 2, v: b.h / 2, e: .7 }));
    L.board.forEach((b) => S.push({ x: b.x, y: b.y, u: b.w / 2, v: b.h / 2, e: .88, c: Math.cos(b.a), s: Math.sin(b.a) }));
    L.bridge.forEach((b) => { [-1, 1].forEach((k) => S.push({ x: b.x + k * (b.w / 2 + 2), y: b.y, u: 3, v: b.h / 2, e: .6 })); });
    L.tun.forEach((t, i) => { const z = t.z = t.z || TB; S.push({ x: t.a.x, y: t.a.y, u: z, v: z, e: .6, t: i, k: 'a', d: t.a.d }); S.push({ x: t.b.x, y: t.b.y, u: z, v: z, e: .6, t: i, k: 'b', d: t.b.d }); });
    L.mover.forEach((b) => S.push({ x: b.x, y: b.y, u: b.w / 2, v: b.h / 2, e: .8, m: b }));
    return L;
  }
  const tri = (k, per) => { const f = (k % per) / per; return f < .5 ? f * 2 : 2 - f * 2; };
  const moverAt = (b, k) => { const f = tri(k, b.per); return [b.x + b.to[0] * f, b.y + b.to[1] * f]; };
  const fanOn = (f, k) => !f.per || (k % f.per) < f.per * .58;

  const ball = (x, y) => ({ x, y, vx: 0, vy: 0, rest: 99, in: 0, wet: 0, tun: 0, tn: 0, to: null, ev: null, ox: x, oy: y });
  const quiet = (b) => !b.in && !b.wet && !b.tun && b.rest >= 12;
  function hit(b, sh) { b.x = b.ox = sh.x; b.y = b.oy = sh.y; b.vx = sh.a; b.vy = sh.b; b.rest = 0; b.wet = b.tun = b.tn = 0; b.to = null; }

  // خطوة واحدة. ev: ما حدث فيها (للصوت والحركة)
  function step(b, L, k) {
    const R = L.R; b.ev = null; if (b.in) return;
    if (b.wet) { if (--b.wet === 0) { b.x = b.ox; b.y = b.oy; b.vx = b.vy = 0; b.rest = 99; b.ev = 'back'; } return; }
    if (b.tun) { if (--b.tun === 0) { const o = b.to, d = DIR[o.d]; b.x = o.x + d[0] * (o.z + R + 1); b.y = o.y + d[1] * (o.z + R + 1); b.vx = d[0] * o.v; b.vy = d[1] * o.v; b.to = null; b.ev = 'out'; } return; }
    let fx = 0, fy = 0;
    for (const f of L.fan) if (fanOn(f, k) && Math.abs(b.x - f.x) < f.w / 2 && Math.abs(b.y - f.y) < f.h / 2) { fx += DIR[f.d][0] * f.f; fy += DIR[f.d][1] * f.f; }
    for (const m of L.mound) { const dx = b.x - m[0], dy = b.y - m[1], d = Math.sqrt(dx * dx + dy * dy); if (d < m[2]) { const q = 360 * (1 - d / m[2] * .55) / (d || 1); fx += (d ? dx : 1) * q; fy += dy * q; } }
    const hx = L.hole[0] - b.x, hy = L.hole[1] - b.y, hd = Math.sqrt(hx * hx + hy * hy);
    let sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    if (hd < 20 && sp < 240 && hd > 0) { fx += hx / hd * 300; fy += hy / hd * 300; }
    b.vx += fx * DT; b.vy += fy * DT; sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    let A = A0, Q = K0; for (const c of L.sandy) if ((b.x - c[0]) * (b.x - c[0]) + (b.y - c[1]) * (b.y - c[1]) < c[2] * c[2]) { A = A0 * 2.4; Q = K0 * 3; }
    if (sp > 0) { const n = Math.max(0, sp - (A + Q * sp) * DT) / sp; b.vx *= n; b.vy *= n; sp *= n; }
    b.x += b.vx * DT; b.y += b.vy * DT;
    if (b.x < RAIL + R) { b.x = RAIL + R; if (b.vx < 0) { bang(b, -b.vx); b.vx *= -.74; } } else if (b.x > W - RAIL - R) { b.x = W - RAIL - R; if (b.vx > 0) { bang(b, b.vx); b.vx *= -.74; } }
    if (b.y < RAIL + R) { b.y = RAIL + R; if (b.vy < 0) { bang(b, -b.vy); b.vy *= -.74; } } else if (b.y > H - RAIL - R) { b.y = H - RAIL - R; if (b.vy > 0) { bang(b, b.vy); b.vy *= -.74; } }
    for (const s of L.solid) if (box(b, s, L, k)) return;
    for (const c of L.stone) round(b, c, .95, R);
    for (const c of L.tree) round(b, c, .6, R);
    for (const c of L.round) round(b, c, .72, R);
    if (Math.sqrt((L.hole[0] - b.x) * (L.hole[0] - b.x) + (L.hole[1] - b.y) * (L.hole[1] - b.y)) < L.hr && sp < 400) { b.in = k + 1; b.x = L.hole[0]; b.y = L.hole[1]; b.vx = b.vy = 0; b.ev = 'in'; return; }
    if (L.water[(b.y | 0) * W + (b.x | 0)]) { b.wet = 84; b.vx = b.vy = 0; b.ev = 'wet'; return; }
    b.rest = sp < 9 ? b.rest + 1 : 0;
  }
  function bang(b, v) { if (v > 45) { b.ev = 'bump'; b.pow = v; } }
  function push(b, nx, ny, dep, e) { b.x += nx * dep; b.y += ny * dep; const v = b.vx * nx + b.vy * ny; if (v < 0) { bang(b, -v); b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; } }
  function round(b, c, e, R) { const dx = b.x - c[0], dy = b.y - c[1], q = c[2] + R, d2 = dx * dx + dy * dy; if (d2 >= q * q) return; const d = Math.sqrt(d2) || 1; push(b, dx / d, dy / d, q - d, e); }
  function box(b, s, L, k) {
    const R = L.R; let x = b.x - s.x, y = b.y - s.y;
    if (s.m) { const p = moverAt(s.m, k); x = b.x - p[0]; y = b.y - p[1]; }
    if (s.c !== undefined) { const t = x * s.c + y * s.s; y = -x * s.s + y * s.c; x = t; }
    if (Math.abs(x) >= s.u + R || Math.abs(y) >= s.v + R) return false;
    const cx = Math.max(-s.u, Math.min(s.u, x)), cy = Math.max(-s.v, Math.min(s.v, y)); let nx = x - cx, ny = y - cy, d = Math.sqrt(nx * nx + ny * ny), dep;
    if (d >= R) return false;
    if (d > 0) { nx /= d; ny /= d; dep = R - d; } else if (s.u - Math.abs(x) < s.v - Math.abs(y)) { nx = x < 0 ? -1 : 1; ny = 0; dep = s.u - Math.abs(x) + R; } else { nx = 0; ny = y < 0 ? -1 : 1; dep = s.v - Math.abs(y) + R; }
    if (s.t !== undefined) { const D = DIR[s.d], side = D[0] ? y : x; // فم الكرتونة
      if (nx * D[0] + ny * D[1] > .9 && Math.abs(side) < Math.min(19, s.u - 2) && b.vx * D[0] + b.vy * D[1] < 0) {
        const t = L.tun[s.t], o = s.k === 'a' ? t.b : t.a, v = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        b.tun = 60; b.to = { x: o.x, y: o.y, d: o.d, z: s.u, v: Math.max(Math.max(40, 200 - 30 * ++b.tn), Math.min(380, v * .9)) }; b.x = s.x; b.y = s.y; b.vx = b.vy = 0; b.ev = 'tun'; return true; } }
    if (s.c !== undefined) { const t = nx * s.c - ny * s.s; ny = nx * s.s + ny * s.c; nx = t; }
    push(b, nx, ny, dep, s.e); return false;
  }

  // البعد الحقيقي عن الحفرة (يلفّ حول النهر ويمر من الكراتين)
  const C = 8, GW = W / C, GH = H / C;
  function field(L) {
    if (L.fd) return L.fd;
    const F = new Float32Array(GW * GH).fill(1e9), bad = new Uint8Array(GW * GH), at = (x, y) => Math.max(0, Math.min(GH - 1, y / C | 0)) * GW + Math.max(0, Math.min(GW - 1, x / C | 0));
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * C + C / 2, y = j * C + C / 2; let w = L.water[y * W + x] || x < 14 || y < 14 || x > W - 14 || y > H - 14;
      for (const s of L.solid) { if (s.m) continue; let u = x - s.x, v = y - s.y; if (s.c !== undefined) { const t = u * s.c + v * s.s; v = -u * s.s + v * s.c; u = t; } if (Math.abs(u) < s.u + 5 && Math.abs(v) < s.v + 5) w = 1; }
      for (const c of L.stone.concat(L.tree, L.round)) if ((x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]) < (c[2] + 5) * (c[2] + 5)) w = 1; bad[j * GW + i] = w ? 1 : 0; }
    const link = {}, mouth = (o, z) => at(o.x + DIR[o.d][0] * (z + 11), o.y + DIR[o.d][1] * (z + 11));
    L.tun.forEach((t) => { const a = mouth(t.a, t.z), b = mouth(t.b, t.z); bad[a] = bad[b] = 0; (link[a] = link[a] || []).push(b); (link[b] = link[b] || []).push(a); });
    const q = [at(L.hole[0], L.hole[1])]; F[q[0]] = 0; bad[q[0]] = 0;
    for (let h = 0; h < q.length; h++) { const c = q[h], x = c % GW, y = c / GW | 0, go = (n, w) => { if (!bad[n] && F[c] + w < F[n] - .01) { F[n] = F[c] + w; q.push(n); } };
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((i || j) && x + i >= 0 && x + i < GW && y + j >= 0 && y + j < GH) go(c + j * GW + i, i && j ? 11.3 : 8);
      (link[c] || []).forEach((n) => go(n, 24)); }
    L.fd = (x, y) => { const v = F[at(x, y)]; if (v < 1e8) return v; let m = 900; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) m = Math.min(m, F[at(x + i * C, y + j * C)] + 16); return m; };
    return L.fd;
  }
  const near = (L, b) => { const d = b.in ? 0 : b.wet ? field(L)(b.ox, b.oy) : b.to ? field(L)(b.to.x + DIR[b.to.d][0] * (b.to.z + 11), b.to.y + DIR[b.to.d][1] * (b.to.z + 11)) : field(L)(b.x, b.y); return Math.max(0, Math.min(999, Math.round(d))); };

  const r2 = (v) => Math.round(v * 100) / 100;
  // ضربة من اتجاه وقوة (0..1). تُقرّب الأرقام حتى يستخدم الجميع نفسها
  const shot = (b, dx, dy, pow, k) => { const l = Math.sqrt(dx * dx + dy * dy) || 1, v = MAXV * Math.max(.08, Math.min(1, pow)); return { x: r2(b.x), y: r2(b.y), a: r2(dx / l * v), b: r2(dy / l * v), k }; };
  function run(L, b, sh, max = 1100) { const c = ball(b.x, b.y); hit(c, sh); let k = sh.k, wet = false; for (let i = 0; i < max; i++) { step(c, L, k++); if (c.ev === 'wet') { wet = true; break; } if (c.in || quiet(c)) break; } return { c, wet }; }
  // لاعب آلي: يجرّب ضربات في ذهنه ويختار الأقرب، ثم يخطئ قليلًا
  function think(L, b, k, tries = 14, err = 1, rnd = Math.random) {
    const f = field(L), d0 = f(b.x, b.y); let best = null, bs = 1e9;
    for (let i = 0; i < tries; i++) {
      const a = i === 0 ? Math.atan2(L.hole[1] - b.y, L.hole[0] - b.x) : rnd() * 6.283, p = i === 0 ? .75 : .2 + rnd() * .8, sh = shot(b, Math.cos(a), Math.sin(a), p, k), { c, wet } = run(L, b, sh);
      const v = c.in ? -500 + p * 60 : wet ? d0 + 60 : f(c.x, c.y); if (v < bs) { bs = v; best = [a, p]; } }
    const a = best[0] + (rnd() - .5) * .13 * err, p = best[1] * (1 + (rnd() - .5) * .14 * err); return shot(b, Math.cos(a), Math.sin(a), p, k);
  }

  /* ---------- اللعب بالدور: محرك كل الكرات معًا ----------
     كل دور حدث مشترك واحد W[i] = { id, k وقت الضربة, a, b السرعة, z:1 إن ضاع الدور, h قناع من دخلت كرته, x0..xn, y0..yn مواضع الكل قبل الضربة }.
     مواضع الكل ترافق كل ضربة، فتبقى الأجهزة متفقة ولو اختلفت كسور الحساب. x = -1 لمن لم يلعب بعد */
  const vis = (b) => !b.off && !b.in && !b.wet && !b.tun;
  function engine(L, ids) { const E = { L, ids, k: 0, i: 0, ready: Math.round(INTRO / 1000 * HZ), last: null, balls: {}, n: {}, max: maxFor(ids.length) + (L.more || 0), ev: [] }; ids.forEach((id) => { E.balls[id] = Object.assign(ball(L.tee[0], L.tee[1]), { off: true }); E.n[id] = 0; }); return E; }
  function stepAll(E) {
    const B = E.ids.map((id) => E.balls[id]), L = E.L, R = L.R; E.ev.length = 0;
    B.forEach((b, j) => { if (b.off) return; step(b, L, E.k); if (b.ev) E.ev.push([E.ids[j], b.ev, b.pow]); });
    // كرة تصدم كرة: تتبادلان السرعة وتتحرك المصدومة من مكانها
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j]; if (!vis(p) || !vis(q)) continue; let dx = q.x - p.x, dy = q.y - p.y; const d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R) continue; let d = Math.sqrt(d2); if (d < .001) { dx = 1; dy = 0; d = 1; } const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
      const v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v > 0) { const m = v * .97; p.vx -= m * nx; p.vy -= m * ny; q.vx += m * nx; q.vy += m * ny; p.rest = q.rest = 0; if (v > 25) E.ev.push([E.ids[j], 'clack', v, E.ids[i]]); } }
    E.k++;
  }
  const calm = (E) => E.ids.every((id) => { const b = E.balls[id]; return b.off || b.in || quiet(b); });
  const copy = (E) => { const o = Object.assign({}, E, { balls: {}, n: Object.assign({}, E.n), ev: [] }); E.ids.forEach((id) => { o.balls[id] = Object.assign({}, E.balls[id], { to: E.balls[id].to && Object.assign({}, E.balls[id].to) }); }); return o; };
  // مكان فاضي عند البداية
  function place(E, id) { const b = E.balls[id]; if (!b.off) return; const R = E.L.R, [x, y] = E.L.tee, o = [[0, 0], [20, 0], [-20, 0], [0, -20], [20, -20], [-20, -20], [40, 0], [-40, 0], [40, -20], [-40, -20]]; const c = o.find(([u, v]) => E.ids.every((j) => j === id || !vis(E.balls[j]) || Math.hypot(E.balls[j].x - x - u, E.balls[j].y - y - v) > 2 * R + 1)) || [0, 0]; Object.assign(b, ball(x + c[0], y + c[1]), { off: false }); }
  // سجل الدور من حال المحرك
  function record(E, id, sh) { place(E, id); const o = { id, k: sh ? sh.k : E.k, a: sh ? sh.a : 0, b: sh ? sh.b : 0, h: 0 }; if (!sh) o.z = 1; E.ids.forEach((j, n) => { const b = E.balls[j], w = b.wet || b.tun ? [b.ox, b.oy] : [b.x, b.y]; o['x' + n] = b.off ? -1 : r2(w[0]); o['y' + n] = b.off ? -1 : r2(w[1]); if (b.in) o.h |= 1 << n; }); return o; }
  function apply(E, r) {
    E.ids.forEach((id, n) => { const b = E.balls[id]; if (r.h & (1 << n)) { if (!b.in) { Object.assign(b, ball(E.L.hole[0], E.L.hole[1]), { off: false, in: r.k || 1 }); } return; } const x = r['x' + n]; Object.assign(b, x === undefined || x < 0 ? Object.assign(ball(E.L.tee[0], E.L.tee[1]), { off: true }) : Object.assign(ball(x, r['y' + n]), { off: false })); });
    E.k = r.k; E.n[r.id] = (E.n[r.id] || 0) + 1; E.last = r.id; E.i++;
    if (r.z) { E.ready = r.k + 40; return; }
    const b = E.balls[r.id]; b.vx = r.a; b.vy = r.b; b.rest = 0;
    const c = copy(E); let g = 0; while (g++ < 1300) { stepAll(c); if (calm(c)) break; } E.ready = c.k + 30;
  }
  // يقدّم المحرك حتى T، ويطبّق الأدوار في وقتها. cb(id, حدث, قوة, الصادم) للصوت والحركة
  function advance(E, T, W, cb) {
    const n = W.length; if (E.i < n - 1) { for (let i = E.i; i < n - 1; i++) E.n[W[i].id] = (E.n[W[i].id] || 0) + 1; E.i = n - 1; E.k = Math.max(E.k, W[n - 1].k); } // عودة من انقطاع: نكمل من آخر دور
    let guard = 0; for (;;) { const r = W[E.i]; if (r && (E.k >= r.k || r.k <= T)) { const far = T - r.k > 240; apply(E, r); E.far = far; if (cb && !far) cb(r.id, r.z ? 'skip' : 'hit', Math.hypot(r.a, r.b)); continue; } if (E.k >= T || ++guard > 9000) break; stepAll(E); if (cb) E.ev.forEach((e) => { if (!E.far || e[1] === 'in') cb(e[0], e[1], e[2], e[3], E.far); }); }
    if (E.k >= T - 1) E.far = false;
  }
  // ترتيب الأدوار. في وضع الفرق: ضربة لفريق وضربة للثاني
  const turns = (s) => { const l = Core.shuffle(Core.actOf(s), Core.rng(s.seed + 'turn' + s.gm + '-' + s.r)); if (!Core.vs(s)) return l; const t0 = Core.side(s, l[0]), A = l.filter((i) => Core.side(s, i) === t0), B = l.filter((i) => Core.side(s, i) !== t0), o = []; for (let k = 0; k < Math.max(A.length, B.length); k++) { if (A[k]) o.push(A[k]); if (B[k]) o.push(B[k]); } return o; };
  // الفرق: كل كرة دخلت بنقاط، وكل ما قلّت الضربات زادت. والقرب من الحفرة يكسر التعادل
  const VS = { tip: 'الدور يتناوب بين الفريقين. قرّب كرة خويك، وأبعد كرة خصمك', unit: 'نقطة', show: (v) => v.map((x) => Math.floor(x / 10)), score: (s, a) => { const M = maxFor(Core.actOf(s).length); return Core.sum(s, (i) => { const f = a && a[i] && a[i].f; return !f ? 0 : f.o ? Math.max(1, M + 2 - f.n) * 10 : Math.max(0, 4 - f.d / 60); }); } };
  // من عليه الدور؟ null إذا انتهت الحفرة. on(id) هل هو متصل
  function whose(E, ord, on) { const i = ord.indexOf(E.last), n = ord.length; for (let j = 1; j <= n; j++) { const id = ord[(i + j + n) % n]; if (!E.balls[id].in && E.n[id] < E.max && on(id)) return id; } return null; }
  const final = (E, id) => { const b = E.balls[id]; return { o: b.in ? 1 : 0, n: E.n[id], t: Math.min(99999, Math.round(E.k / HZ * 100)), d: b.off ? 999 : near(E.L, b) }; };

  // أي ملعب لهذه الجولة: من الملاعب التي اختارها القائد، وإلا فالمعالم السعودية أولًا ثم بقية الملاعب
  function pick(s) { const m = Core.opt(s, 'golf'), i = s.r + (s.duel ? s.duel.i : 0), r = Core.rng(s.seed + 'golf' + s.gm), all = [...HOLES.keys()], mine = all.filter((h) => Math.floor(m / 2 ** h) % 2), o = mine.length ? Core.shuffle(mine, r) : Core.shuffle(all.slice(PLAIN), r).concat(Core.shuffle(all.slice(0, PLAIN), r)); return o[i % o.length]; }
  const course = (s) => build(HOLES[pick(s)], s.seed + s.gm + s.r, grow(Core.actOf(s).length));

  // ترتيب الجولة: من أدخلها بأقل ضربات، والتساوي يتقاسم المركز. ومن لم يُدخلها فالأقرب إلى الحفرة
  function rank(s, a) {
    const act = Core.actOf(s), v = {};
    act.forEach((id) => { const f = a && a[id] && a[id].f; v[id] = f ? { o: f.o ? 1 : 0, n: f.n, d: f.d } : { o: 0, n: 0, d: 999 }; });
    const cmp = (x, y) => v[y].o - v[x].o || (v[x].o ? v[x].n - v[y].n : v[x].d - v[y].d);
    const ord = act.slice().sort(cmp), place = {};
    ord.forEach((id, i) => { place[id] = i && cmp(ord[i - 1], id) === 0 ? place[ord[i - 1]] : i; });
    return { ord, place, ok: Object.fromEntries(act.map((id) => [id, v[id].o])), n: Object.fromEntries(act.map((id) => [id, v[id].n])) };
  }
  return { id: 'golf', vs: VS, name: 'قولف خبصة', time: (n) => Math.min(880000, INTRO + 6000 + n * (maxFor(n) + 1) * (TURN + 7000)), W, H, R, RAIL, HOLE, HZ, MAXV, INTRO, TURN, TB, DIR, COL, HOLES, PLAIN, DEMO, grow, maxFor, build, curve, moverAt, fanOn, ball, vis, quiet, hit, step, near, shot, run, think, pick, course, rank, field, engine, stepAll, calm, place, record, apply, advance, turns, whose, final, done: (x) => !!(x && x.f) };
});

if (typeof window !== 'undefined' && window.Golf) Core.reg(Golf);
