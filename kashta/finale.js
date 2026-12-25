/* كشتة القروم | التتويج: البر وقت المغرب ثم الليل. الأبطال دلال بألوان الفرق فوق منصة مفروشة بالسدو.
   مع كل رقم من العدّ تشبّ النار أكثر، وشاص أبو صالح يمر على المخيمات الصغيرة في الأفق.
   ولما يُعلن الفائز يوقف الشاص عنده، وينزل أبو صالح يكشت معهم، وحوله حلال الفريق وأغراضه التي اشتراها */
(() => {
  'use strict';
  const Z = '../../../kashta/sounds/', GOLD = '#F6B93E', K = window.KashtaArt, C = window.KashtaCamp, D = window.KashtaData, FIRE = '#FF8A2A';
  const PARK = 1.15, DOWN = 2.7, SIT = 4.7; // ثوانٍ من ظهور الفائز: يوقف الشاص، ينزل، يجلس
  const man = (p) => K.img(`saleh-${p}`, 'man', K.man('saleh', { pose: p }), 300);
  AtharFinale.scene('kashta', {
    ink: '#2E1611', dark: '#1B1030', go: 'شبّت النار!', ask: 'مع مين يكشت أبو صالح الليلة؟', title: { c: '#FFF4E0', b: GOLD, s: '#3A1429' }, wipe: 'curtain', wc: (n) => (n === 3 ? '#8E3B22' : '#6B4A6E'), wd: '#1B1030', prize: 'cup', ways: ['drop', 'arc', 'pop'], use: `thud cloth cup ${Z}horn ${Z}truck ${Z}step ${Z}fire ${Z}drop ${Z}sheep ${Z}camel`, snd: { land: 'thud', tick: 'cup', wipe: 'cloth' }, cap: { shape: 'cloth', name: () => '#3A1F17', bg: (c) => (c[0] === '#' ? AtharFinale.tone(c, 0.5) : c), tilt: -0.02 }, hit: { shape: 'puff', c: ['#F3D6A4', '#E0A862', '#FFF1D2'], life: 1 }, rain: { shape: 'paper', size: 7 }, headY: 4, goY: 0.62, up: 104,
    init(k) {
      const W = k.P.W[0], l = (W.items || []).filter((i) => D.BY[i]); this.z = W.z || null; this.gear = l.filter((i) => D.BY[i].k === 'g'); this.stock = l.filter((i) => D.BY[i].k === 's').sort((a, b) => K.SIZE[b] - K.SIZE[a]);
      l.forEach((i) => K.itemImg(i, this.z)); this.truck = K.img('truck0', 'truck', K.truck({ wheels: false }), 620); this.wheel = K.img('wheel', 'wheel', K.wheel(), 140); this.sit = K.img('saleh-sit', 'sit', K.sitting('saleh'), 340); this.walk = man('stand'); this.hi = man('wave');
      // الأغراض الكبيرة ورا، والصغيرة قدّام
      const big = ['byt', 'khaima', 'quick', 'rwaq', 'jalsa', 'lamps', 'shabak']; this.gear.sort((a, b) => big.includes(b) - big.includes(a));
    },
    // على الشاشة العريضة تبتعد الكاميرا قليلًا حتى يظهر الشاص والمخيم
    cam(k, c) { if (k.tall || k.w < 0) return c; const q = k.io((k.w - 1.6) / 1.2); return { x: c.x, y: k.mix(c.y, k.H * 0.44, q), z: k.mix(c.z, 1, q) }; },
    sky(k) { const m = k.max(k.dark * 0.95, 0.3 + 0.4 * k.min(1, k.u / 10) * (1 - k.lit)) * (1 - 0.35 * k.lit); C.sky(k.x, k.W, k.H, k.gy - k.H * 0.05, m, k.u); if (k.lit) k.rays(k.cx, k.H * 0.4, k.H, 16, '#FFE3AE', 0.2 * k.lit, k.u * 0.07); },
    drive(k, X, Y, s, flip, roll) { const x = k.x, b = k.sin(k.u * 17) * 0.8 * (roll ? 1 : 0); x.save(); x.translate(X, Y); x.scale(flip ? -s : s, s); K.put(x, this.truck, -130, -138 + b, 1); [62, 200].forEach((a) => { x.save(); x.translate(a - 130, -21); x.rotate(-(roll || 0)); K.put(x, this.wheel, 0, 0, 1); x.restore(); }); x.restore(); },
    back(k) {
      const L = k.lit, d = k.dark, m = k.max(d * 0.9, 0.35 * (1 - L)), f = (c, y, a, p, h) => { const l = []; for (let i = 0; i <= 26; i++) l.push([-320 + i / 26 * (k.W + 640), y + k.sin(i / 26 * 6.283 * a + p) * h]); k.poly([...l, [k.W + 320, k.gy + 800], [-320, k.gy + 800]], c); }, c = (a, b) => C.mixc(a, b, m);
      f(c('#A85A3C', '#2B2A50'), k.gy - 46, 1.6, 0.6, 12);
      // مخيمات الفرق في الأفق، والشاص يمر عليها وقت العدّ
      const l = k.P.mixed, n = l.length, gap = k.min(118, (k.W - 40) / n); l.forEach((p, i) => { const X = k.cx + (i - (n - 1) / 2) * gap, Y = k.gy - 34, s = k.tall ? 0.8 : 1; k.oval(X, Y + 2, 30 * s, 5, 'rgba(30,10,20,.25)'); k.poly([[X - 28 * s, Y], [X, Y - 34 * s], [X + 28 * s, Y]], p.color, k.ink, 3); k.poly([[X - 8 * s, Y], [X, Y - 20 * s], [X + 8 * s, Y]], '#FFC97A', k.ink, 2); });
      f(c('#CC8447', '#4A3A52'), k.gy - 24, 1.1, 2.4, 8); if (k.w < 0.4) { const w = k.W + 340, q = (k.u * 62) % w; this.drive(k, k.W + 150 - q, k.gy - 12, 0.5, false, k.u * 4); }
      k.rect(-320, k.gy, k.W + 640, 800, k.lin(0, k.gy, 0, k.gy + 190, [c('#E0A862', '#6A4E52'), c('#EFC683', '#8A6650')])); k.line([[-320, k.gy], [k.W + 320, k.gy]], c('#B9783C', '#3E2A38'), 3); for (let i = 0; i < 14; i++) { const X = -200 + ((i * 0.618) % 1) * (k.W + 400), Y = k.gy + 22 + ((i * 0.37) % 1) * 120; k.d(`M${X.toFixed(0)} ${Y.toFixed(0)}q14 -5 28 0`, null, 'rgba(120,66,30,.3)', 2.4); }
      if (k.w >= 0 && !k.tall) this.camp(k, 1);
    },
    // حلال الفائز وأغراضه: على الشاشة العريضة حول المنصة، وعلى الجوال قدّامها
    camp(k, part) {
      const x = k.x, w = k.w, half = k.P.span * k.gap / 2, mid = k.cx + k.ox, T = k.tall, G = this.gear, S = this.stock, pop = (t) => k.back((w - t) / 0.45, 1.4), lt = (i) => T ? 1.3 + i * 0.12 : 0.9 + i * 0.14;
      const place = (id, i, X, Y, s) => { const e = pop(lt(i)); if (e <= 0) return; const st = D.BY[id].k === 's', kk = s * (st ? K.SIZE[id] * 0.62 : 1); K.put(x, K.itemImg(id, this.z), X - (st ? 104 : 60) * kk * e, Y - (st ? 160 : 106) * kk * e + (st ? k.sin(k.u * 1.7 + i * 2) * 0.8 : 0), kk * e); C.dust(x, X, Y, (w - lt(i)) / 0.6, 40 * s); };
      const park = k.out5(w / PARK), ts = T ? 0.4 : 0.62, tx = T ? k.W - 58 : k.min(k.cx + k.W / 2 - 84, mid + half + 92), ty = k.gy + (T ? 36 : 24), X0 = k.mix(k.W + 260, tx, park);
      if (part === 2) { this.host(k, tx); return; }
      if (T) { // صف ورا وصف قدّام
        const R = [[34, 46, 0.5], [92, 46, 0.46], [146, 44, 0.42], [30, 92, 0.42], [80, 96, 0.42], [128, 94, 0.4], [200, 44, 0.38], [240, 46, 0.38]]; this.drive(k, X0, ty, ts, false, (1 - park) * 26); S.slice(0, 3).forEach((id, i) => place(id, i, [262, 332, 372][i], k.gy + [92, 98, 88][i], 0.72)); G.slice(0, 8).forEach((id, i) => place(id, i + 3, R[i][0], k.gy + R[i][1], R[i][2]));
      } else {
        const L = k.max(6, mid - half), r = [[0.66, 14, 0.86], [0.26, 14, 0.74], [0.5, 40, 0.62], [0.86, 44, 0.56], [0.14, 48, 0.56], [0.36, 66, 0.52], [0.68, 70, 0.52], [0.9, 72, 0.44]], z = k.W - (mid + half); this.drive(k, X0, ty, ts, false, (1 - park) * 26);
        G.slice(0, 8).forEach((id, i) => place(id, i, L * r[i][0], k.gy + r[i][1], r[i][2])); S.slice(0, 5).forEach((id, i) => place(id, i + 2, k.W - z * [0.24, 0.62, 0.42, 0.8, 0.12][i], k.gy + [58, 60, 74, 74, 76][i], 0.9));
      }
      if (T) this.host(k, tx);
    },
    host(k, tx) {
      const x = k.x, w = k.w, half = k.P.span * k.gap / 2, mid = k.cx + k.ox, T = k.tall;
      // أبو صالح ينزل ويمشي للنار ويجلس يتقهوى
      const fx = T ? 196 : mid - half * 1.12, fy = k.gy + (T ? 98 : 70), sx = T ? 222 : mid - half * 1.02; if (w > DOWN - 1.2) { const q = k.back((w - DOWN + 1.2) / 0.6, 1.2); C.fire(x, fx - (T ? 0 : 10), fy, (T ? 0.62 : 0.86) * q, k.u); }
      if (w > DOWN && w < SIT) { const q = k.io((w - DOWN) / (SIT - DOWN - 0.1)), X = k.mix(tx - (T ? 12 : 60), sx + (T ? 26 : 44), q), s = T ? 0.42 : 0.58; k.at(X, fy - k.abs(k.sin(k.u * 10)) * 3, k.sin(k.u * 10) * 0.04, 1, 1, () => K.put(x, q > 0.8 ? this.hi : this.walk, 0, -136 * s, s)); }
      if (w >= SIT) { const s = (T ? 0.5 : 0.62) * k.mix(0.8, 1, k.back((w - SIT) / 0.35)); K.put(x, this.sit, sx + (T ? 26 : 44), fy + 4 - 92 * s + k.sin(k.u * 1.8) * 0.8, s); }
    },
    front(k) { if (k.w >= 0) this.camp(k, k.tall ? 0 : 2); },
    pod(k, s) { // دكة مفروشة: خشب، وشريط سدو، ولون الفريق
      const h = s.h * s.r, y = k.gy - h, w = s.w; if (h < 4) return; k.rr(s.x - w / 2 + 3, y + 8, w - 6, h - 6, 3, k.lin(s.x - w / 2, 0, s.x + w / 2, 0, ['#A8713B', '#8A5128', '#6B3A1C']), k.ink, 4); for (let i = 1; i < h / 26; i++) k.line([[s.x - w / 2 + 6, y + 8 + i * 26], [s.x + w / 2 - 6, y + 8 + i * 26]], 'rgba(46,22,17,.35)', 2.4);
      if (h > 96) { const by = k.gy - 22; k.rect(s.x - w / 2 + 5, by, w - 10, 15, s.p.color); const n = 7, q = (w - 10) / n; for (let i = 0; i < n; i++) k.poly([[s.x - w / 2 + 5 + i * q, by + 15], [s.x - w / 2 + 5 + (i + 0.5) * q, by + 2], [s.x - w / 2 + 5 + (i + 1) * q, by + 15]], '#FFF1D2'); }
      k.rr(s.x - w / 2 - 3, y, w + 6, 16, 5, '#B3261E', k.ink, 4); k.line([[s.x - w / 2 + 6, y + 8], [s.x + w / 2 - 6, y + 8]], GOLD, 3, [7, 6]); if (h > 66) k.tag(s, y + (h > 96 ? 18 : 15), w - 8, { c: '#FFF4E0', s: '#2E1611', lw: 4 });
    },
    who(k, o) { // دلة بلون الفريق
      k.toon({ ...o, w: 62, h: 62, c: o.p.color, face: 0, body: (w, h, c) => { const D2 = k.tone(c, -0.28), L2 = k.tone(c, 0.35); k.d('M22 -40Q44 -42 43 -24Q42 -10 27 -10', null, k.ink, 11); k.d('M22 -40Q44 -42 43 -24Q42 -10 27 -10', null, D2, 5); k.d('M-14 -46Q-32 -56 -48 -48Q-51 -42 -43 -41Q-30 -42 -22 -30Z', D2, k.ink, 3.6); k.d('M-14 -50H14L12 -42Q31 -34 29 -17Q26 0 0 0Q-26 0 -29 -17Q-31 -34 -12 -42Z', c, k.ink, 3.8); k.d('M-22 -26Q-25 -14 -18 -6', null, L2, 3.4); k.d('M-16 -50Q-15 -65 0 -68Q15 -65 16 -50Z', D2, k.ink, 3.6); k.d('M-15 -50H15', null, GOLD, 3.4); k.star(0, -25, 11, '#FFF1D2', k.ink, 2.8); k.line([[0, -68], [0, -75]], k.ink, 4); k.circ(0, -78, 4.4, GOLD, k.ink, 2.4); } });
    },
    over(k) { // العدّ: نار تشبّ مع كل رقم
      const e = k.u - k.C.sus - 0.1; if (e < 0 || k.z > 0.5) return; const S = k.back(e / 0.4) * (1 - k.inn(k.inv(0.12, 0.42, k.z))); if (S <= 0.02) return;
      const lv = k.C.c.reduce((a, t) => a + k.back((k.u - t) / 0.45, 1.6), 0), Y = k.H * (k.tall ? 0.66 : 0.73), f = (k.tall ? 2.1 : 2) * (0.42 + lv * 0.3); k.at(k.cx, Y, 0, S, S, () => { k.glow(0, -60, 210 + lv * 40, FIRE, 0.4 + lv * 0.1); C.fire(k.x, 0, 0, f, k.u); }); k.digit(k.cx, k.H * (k.tall ? 0.36 : 0.24), k.tall ? 150 : 128, { c: '#FFF0B0', s: '#5A1A0E', lw: 18 });
      if (k.z >= 0) k.burst(k.C.t, k.cx, Y - 60, { n: 34, c: ['#FFB52E', FIRE, '#FFF0B0'], shape: 'spark', v: 420, g: 160, life: 1.2, size: 8, seed: 6 });
    },
    cues(k, cue) {
      cue(0.7, Z + 'truck', 0.5); k.C.c.forEach((t, i) => cue(t + 0.02, Z + 'fire', 0.6 + i * 0.18, 1 + i * 0.06)); cue(k.F.t + 0.25, Z + 'truck', 0.9, 1.15); cue(k.F.t + PARK, Z + 'horn', 0.9); cue(k.F.t + DOWN + 0.1, Z + 'step', 1); cue(k.F.t + DOWN, Z + 'fire', 0.7); cue(k.F.t + SIT + 0.2, 'cup', 0.8, 0.9);
      if (this.stock.length) { const c = this.stock.some((i) => D.BY[i].br === 'camel' || D.BY[i].br === 'zain'); cue(k.F.t + 1.9, Z + (c ? 'camel' : 'sheep'), 0.8); } this.gear.slice(0, 5).forEach((_, i) => cue(k.F.t + 1 + i * 0.16, Z + 'drop', 0.45, 0.95 + i * 0.07));
    }
  });
})();
