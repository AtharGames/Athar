/* ترابيع | التتويج: مكعبات تتساقط وتبني المنصة مربعًا مربعًا، والعدّ أرقام تتركّب من مكعبات، ثم تنقلب اللوحة كلها بلون الفائز */
AtharFinale.scene('tarabee', {
  ink: '#0A2463', dark: '#0A2463', go: 'انكشفت المربعات!', ask: 'مين احتلّ المربعات؟', title: { c: '#fff', b: '#FFD166', s: '#0A2463' }, wipe: 'tiles', wd: '#071A48', prize: 'cup', ways: ['drop', 'pop', 'roll'], use: 'tap1 tap2 lid card', snd: { tick: 'tap2', land: 'lid' }, cap: { shape: 'slab', tilt: 0 }, rain: { shape: 'sq', size: 9 }, hit: { shape: 'sq' },
  DIG: { 3: ['#.#.#', '#.#.#', '#####', '#....', '#....', '#....', '#....'], 2: ['#...#', '#...#', '#####', '#....', '#....', '#....', '#....'], 1: ['..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'] },
  cube(k, X, Y, s, c, h = s) { const d = s * 0.24; k.poly([[X - s / 2, Y - h], [X - s / 2 + d, Y - h - d], [X + s / 2 + d, Y - h - d], [X + s / 2, Y - h]], k.tone(c, 0.42), k.ink, 2.6); k.poly([[X + s / 2, Y - h], [X + s / 2 + d, Y - h - d], [X + s / 2 + d, Y - d], [X + s / 2, Y]], k.tone(c, -0.3), k.ink, 2.6); k.rr(X - s / 2, Y - h, s, h, 1, c, k.ink, 2.6); k.line([[X - s / 2 + 5, Y - h + 5], [X + s / 2 - 6, Y - h + 5]], 'rgba(255,255,255,.55)', 2.6); },
  sky(k) { // اللوحة: مربعات تنقلب موجةً من عند الفائز
    const s = 52, wx = k.W / 2, wy = k.H * 0.45, c = k.P.W[0].color, c2 = (k.P.W[1] || k.P.W[0]).color; k.rect(0, 0, k.W, k.H, '#0A2463');
    for (let b = 0; b * s < k.H + s; b++) for (let a = 0; a * s < k.W + s; a++) { const X = a * s, Y = b * s, d = Math.hypot(X - wx, Y - wy) / 620, f = k.cl((k.w - d) / 0.42), base = k.blend((a + b) % 2 ? '#1E6FE0' : '#2F80EA', '#0B1F55', k.dark * 0.86), on = (a + b) % 2 ? (a % 2 ? c2 : c) : k.tone(a % 2 ? c2 : c, 0.18), sc = f > 0 && f < 1 ? k.abs(k.cos(f * k.PI)) : 1, tw = k.dark && k.hash(a * 7 + b * 13 + k.floor(k.u * 5)) > 0.93 ? 0.35 : 0; k.rr(X + 2 + (s - 4) * (1 - sc) / 2, Y + 2, (s - 4) * sc, s - 4, 9, f > 0.5 ? on : tw ? k.tone(base, tw) : base); }
    if (k.w > 0.6) k.alpha(0.24 * k.cl((k.w - 0.6) * 2), () => k.rays(k.cx, k.H * 0.42, k.H, 12, '#fff', 0.8, k.u * 0.12));
  },
  back(k) { k.rect(-300, k.gy, k.W + 600, 600, k.blend('#F3F8FF', '#0E2A6E', k.dark)); k.line([[-300, k.gy], [k.W + 300, k.gy]], k.ink, 4); for (let i = -4; i < 24; i++) k.line([[i * 52, k.gy], [k.cx + (i * 52 - k.cx) * 1.9, k.gy + 300]], k.blend('#CFE1FB', '#1B3E8E', k.dark), 2); },
  pod(k, s) {
    const n = 3, q = s.w / n, rows = k.max(2, Math.round(s.h / q)), h = s.h / rows, c = s.p.color, e = k.u - s.t + (s.place === 1 ? 0.03 : 0); let i = 0;
    for (let b = 0; b < rows; b++) for (let a = n - 1; a >= 0; a--) { const t = k.cl((e - i++ * (s.place === 1 ? 0.008 : 0.022)) / (s.place === 1 ? 0.2 : 0.3)); if (t <= 0) continue; const Y = k.gy - b * h - (1 - t * t) * (s.place === 1 ? 500 : 420); this.cube(k, s.x - s.w / 2 + (a + 0.5) * q, Y, q, (a + b) % 2 ? c : k.tone(c, 0.24), h); }
    if (e > 0.55 || s.L > 0) k.alpha(k.cl((e - 0.5) / 0.2), () => { k.rr(s.x - s.w / 2 + 7, s.y + 7, s.w - 14, 64, 6, '#fff', k.ink, 3); k.tag(s, s.y + 5, s.w - 14); });
  },
  who(k, o) { k.toon({ ...o, w: 58, h: 56, c: o.p.color, fy: 0.5, fr: 0.3, body: (w, h, c) => { const d = 11; k.poly([[-w / 2, -h], [-w / 2 + d, -h - d], [w / 2 + d, -h - d], [w / 2, -h]], k.tone(c, 0.42), k.ink, 3.2); k.poly([[w / 2, -h], [w / 2 + d, -h - d], [w / 2 + d, -d], [w / 2, 0]], k.tone(c, -0.3), k.ink, 3.2); k.rr(-w / 2, -h, w, h, 6, c, k.ink, 3.4); } }); },
  over(k) { // الرقم يتركّب من مكعبات ثم يتفجّر
    const c = k.count(); if (!c) return; const M = this.DIG[c.n], q = k.tall ? 34 : 26, X0 = k.cx - 2 * q, Y0 = k.H * (k.tall ? 0.2 : 0.14), ex = k.inn((c.k - 0.76) / 0.24); let i = 0;
    M.forEach((r, b) => [...r].forEach((v, a) => { if (v !== '#') return; const id = i++, t = k.back((c.e - id * 0.006) / 0.2, 1.2), an = k.hash(id * 3 + c.n) * k.TAU, R = 420; if (c.e < id * 0.006) return; const X = X0 + a * q + k.cos(an) * R * (1 - t) + k.cos(an) * ex * 260, Y = Y0 + (b + 1) * q + k.sin(an) * R * (1 - t) + k.sin(an) * ex * 260 + ex * ex * 160; k.alpha(1 - ex * 0.9, () => this.cube(k, X, Y, q, ['#FFD166', '#5CC2F5', '#FF8A5C'][c.i])); }));
  },
  cues(k, cue) { const f = (t, n) => { for (let i = 0; i < n; i++) cue(t + i * 0.06, i % 2 ? 'tap2' : 'tap1', 0.55, 0.9 + i * 0.05); }; k.P.pre.concat(k.P.post).forEach((g) => f(g.t + 0.2, 8)); k.C.c.forEach((t) => { f(t, 5); cue(t + 0.76, 'lid', 0.5, 1.3); }); for (let i = 0; i < 9; i++) cue(k.F.t + 0.1 + i * 0.07, 'card', 0.4, 0.8 + i * 0.06); }
});
