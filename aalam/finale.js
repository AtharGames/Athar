/* أعلام الدول | التتويج: الساحة وقت الصباح. الأبطال رايات بوجوه فوق منصة رخام بحواف ذهبية.
   مع كل رقم من العدّ يرتفع العلم الذهبي ثلث السارية، ثم ترتفع أعلام الفائز كلها معًا خلف المنصة */
(() => {
  'use strict';
  const Z = '../../../aalam/sounds/', GOLD = '#F2B932', V = window.Saha, POLE = { pole: '#DCE4EA', hi: '#FFFFFF', lo: '#7F909E', ball: '#F2B932' };
  AtharFinale.scene('aalam', {
    ink: '#15283C', dark: '#0E1F33', go: 'ارتفع العلم!', ask: 'لمين تنرفع الأعلام اليوم؟', title: { c: '#FFFFFF', b: GOLD, s: '#15324A' }, wipe: 'curtain', wc: (n) => (n === 3 ? '#C4874A' : '#8FA9BF'), wd: '#0E1F33', prize: 'star', ways: ['drop', 'arc', 'pop'], use: `thud cloth cord ${Z}flap ${Z}rope`, snd: { land: 'thud', tick: 'cord', wipe: 'cloth' }, cap: { shape: 'cloth', name: () => '#15283C', bg: (c) => (c[0] === '#' ? AtharFinale.tone(c, 0.45) : c), tilt: -0.02 }, hit: { shape: 'paper', c: [GOLD, '#FFFFFF', '#5CC2F5'] }, rain: { shape: 'paper', size: 7 }, headY: 4, goY: 0.6,
    // أعلام الفائزين: كلها إن وسعتها السواري، وبلا أسماء دول (في الاختبار أو تعديل النقاط يدويًا) راية بلون الفريق
    init(k) { const l = k.P.W.flatMap((p) => (p.got || []).map((c) => V.img(c))), n = k.tall ? 6 : 10; this.fl = l.length ? l.slice(-n) : k.P.W.map((p) => V.sign('؟', p.color, '#FFFFFF')); },
    // على الشاشة العريضة تبتعد الكاميرا عن الفائز قليلًا حتى تظهر أعلامه وهي ترتفع
    cam(k, c) { if (k.tall || k.w < 0) return c; const q = k.io((k.w - 2.8) / 1.15); return { x: c.x, y: k.mix(146, k.H * 0.44, q), z: k.mix(1.3, 1, q) }; },
    sky(k) {
      const L = k.lit, d = k.dark; k.sky(k.blend(k.blend('#5FAEE0', '#0B1B33', d), '#4FA6E2', L), k.blend(k.blend('#CFE8F6', '#1D3A5C', d), '#DDF1FB', L), k.blend(k.blend('#FBE6C6', '#3A4A5E', d), '#FFE9C2', L));
      if (L) k.rays(k.cx, k.H * 0.42, k.H, 16, '#FFF3CF', 0.32 * L, k.u * 0.07); const c = k.blend('#FFFFFF', '#2B476A', d); [[0.16, 0.16, 1], [0.8, 0.1, 0.8], [0.58, 0.3, 0.6]].forEach(([a, b, s], i) => { const X = ((a + k.u * 0.006 * (i + 1)) % 1.2 - 0.1) * k.W, Y = b * k.H; k.alpha(0.86, () => { k.rr(X - 62 * s, Y - 9 * s, 124 * s, 20 * s, 10 * s, c); k.circ(X - 18 * s, Y - 12 * s, 25 * s, c); k.circ(X + 20 * s, Y - 9 * s, 17 * s, c); }); });
    },
    back(k) {
      const L = k.lit, d = k.dark, n = k.tall ? 6 : 10, W = k.tall ? k.W - 26 : k.W * 0.94, gap = W / n, w = k.min(gap * 0.82, 84), order = k.tall ? [1, 4, 0, 5, 2, 3] : [1, 8, 2, 7, 0, 9, 3, 6, 4, 5], F = this.fl, up = k.w < 0 ? 0 : k.io(k.inv(0.1, 1.7, k.w));
      for (let i = 0; i < n; i++) { const X = k.cx + k.ox + (i + 0.5 - n / 2) * gap - w / 2, bow = k.abs(i + 0.5 - n / 2) / (n / 2), top = k.tall ? k.gy - 392 * k.min(1.1, k.hs) + bow * 26 : 26 + bow * 20, j = order.indexOf(i), im = F[j]; V.pole(k.x, X, top, k.gy, 6, POLE); if (im && k.w >= 0 && (im.ok || im.getContext)) V.wave(k.x, im, X + 3, k.mix(k.gy - w * 0.75, top + 3, up), w, w * 0.75, k.u + i, { ph: i, n: 18, amp: up < 1 ? 0.09 : 0.06 }); }
      const a = k.blend(k.blend('#EFE6D6', '#2C4058', d), '#F8F1E4', L), b = k.blend(k.blend('#D8CAB0', '#1B2C42', d), '#E2D5BC', L); k.rect(-320, k.gy, k.W + 640, 700, k.lin(0, k.gy, 0, k.gy + 150, [a, b])); k.line([[-320, k.gy], [k.W + 320, k.gy]], k.ink, 4.5); for (let i = -9; i <= 9; i++) k.line([[k.cx + i * 46, k.gy + 3], [k.cx + i * 118, k.gy + 240]], 'rgba(90,72,44,.2)', 2.4); [34, 86, 160].forEach((y) => k.line([[-320, k.gy + y], [k.W + 320, k.gy + y]], 'rgba(90,72,44,.2)', 2.4));
    },
    pod(k, s) { // منصة رخام: درجة عليا بارزة وحافة ذهبية وشريط بلون الفريق
      const h = s.h * s.r, y = k.gy - h, w = s.w; if (h < 4) return; k.rr(s.x - w / 2 + 3, y + 8, w - 6, h - 6, 3, k.lin(s.x - w / 2, 0, s.x + w / 2, 0, ['#FFFFFF', '#F6F0E4', '#D9CDB6']), k.ink, 4); k.line([[s.x - w * 0.3, y + 30], [s.x - w * 0.18, y + h * 0.55], [s.x - w * 0.26, k.gy - 6]], 'rgba(150,130,96,.28)', 2.4); if (h > 60) k.rect(s.x - w / 2 + 5, k.gy - 13, w - 10, 9, s.p.color);
      k.rr(s.x - w / 2 - 3, y, w + 6, 15, 4, k.lin(0, y, 0, y + 15, ['#FFE39A', GOLD, '#C98B1A']), k.ink, 4); if (h > 76) k.tag(s, y + 17, w - 8, { c: '#2B2416' });
    },
    who(k, o) { // راية بلون الفريق على سارية قصيرة
      k.toon({ ...o, w: 66, h: 52, c: o.p.color, face: 0, body: (w, h, c) => { const f = (u) => k.sin(u * 4.4 - (k.u + (o.t || 0)) * 5) * 3 * (0.2 + u), T = [], B = []; for (let i = 0; i <= 8; i++) { const u = i / 8; T.push([-w / 2 + u * w, -h + f(u)]); B.unshift([-w / 2 + u * w, f(u) - 1]); } k.poly([...T, ...B], c, k.ink, 3.8); k.line(T.slice(1, 8).map(([a, b]) => [a, b + 6]), k.tone(c, 0.35), 3); k.star(1, -h * 0.5 + f(0.5), 14, '#FFFFFF', k.ink, 3); k.line([[-w / 2, 5], [-w / 2, -h - 11]], k.ink, 7.5); k.line([[-w / 2, 5], [-w / 2, -h - 11]], '#EAF0F4', 3.4); k.circ(-w / 2, -h - 14, 5.4, GOLD, k.ink, 2.4); } });
    },
    over(k) { // العدّ: علم ذهبي يرتفع ثلثًا مع كل رقم
      const e = k.u - k.C.sus - 0.1; if (e < 0 || k.z > 0.5) return; const S = k.back(e / 0.4) * (1 - k.inn(k.inv(0.12, 0.42, k.z))); if (S <= 0.02) return;
      const w = k.tall ? 176 : 168, y0 = k.H * (k.tall ? 0.15 : 0.12), y1 = k.H * (k.tall ? 0.7 : 0.93), X = k.cx - w / 2, lv = k.C.c.reduce((a, t) => a + k.back((k.u - t) / 0.42, 1.1) / 3, 0), y = k.mix(y1 - w * 0.75 - 6, y0 + 4, k.min(1.02, lv)), g = (k.sin(k.u * 2.2) + 1) * 0.5;
      k.at(k.cx, k.H * 0.46, 0, S, S, () => { k.x.translate(-k.cx, -k.H * 0.46); k.glow(k.cx, y + w * 0.38, w * 1.15, GOLD, 0.34 + g * 0.12); V.pole(k.x, X, y0, y1, 11, POLE); V.wave(k.x, V.sign('', '#F4C24B'), X + 5, y, w, w * 0.75, k.u, { amp: 0.07, n: 40 }); k.digit(X + 5 + w / 2, y + w * 0.37, 108, { c: '#FFFFFF', s: '#15324A', lw: 14 }); });
      if (k.z >= 0) k.burst(k.C.t, k.cx, y0 + 70, { n: 30, c: [GOLD, '#FFFFFF', '#FFE39A'], v: 340, g: 420, life: 1.1, size: 8, seed: 6 });
    },
    cues(k, cue) { k.C.c.forEach((t, i) => cue(t + 0.02, Z + 'rope', 0.9, 0.95 + i * 0.1)); cue(k.C.t, Z + 'flap', 1); cue(k.F.t + 0.12, Z + 'rope', 1); cue(k.F.t + 0.55, Z + 'rope', 0.9, 1.15); cue(k.F.t + 0.8, Z + 'flap', 1); cue(k.F.t + 1.7, Z + 'flap', 0.8, 1.15); }
  });
})();
