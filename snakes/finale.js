/* السلم والثعبان | التتويج: أعمدة من مربعات اللوحة وسلالمها. القطعة تصعد السلم درجة درجة أو يرفعها الثعبان على راسه، والعدّ بالأرقام الدوّارة */
AtharFinale.scene('snakes', {
  ink: '#14233F', dark: '#071A45', go: 'وصلوا القمة!', ask: 'مين وصل القمة؟', title: { c: '#fff', b: '#FFC64B', s: '#0A2463' }, wipe: 'tiles', wd: '#081C4C', prize: 'flag', ways: ['climb', 'snake'], use: 'tap1 tap2 slide', snd: { tick: 'tap1' }, up: 88,
  sky(k) {
    const L = k.lit, d = k.dark, c = (a, b, n) => k.blend(k.blend(a, n, d), b, L); k.sky(c('#0F3E9A', '#1E6FE0', '#050F2C'), c('#2F86E6', '#5CC2F5', '#0A2463'), c('#9AD6FA', '#E9F7FF', '#1547A8'));
    if (L) k.rays(k.cx, k.H * 0.4, k.H, 12, '#fff', 0.22 * L, k.u * 0.12);
    for (let i = 0; i < 7; i++) { const w = 60 + k.hash(i) * 70, X = ((k.hash(i + 3) * k.W * 1.4 + k.u * (6 + i * 2)) % (k.W * 1.4)) - 80, Y = k.H * (0.08 + k.hash(i + 9) * 0.46); k.alpha(0.3 + L * 0.5 - d * 0.18, () => [[0, 0, 1], [-0.55, 0.14, 0.62], [0.55, 0.1, 0.7]].forEach(([a, b, r]) => k.oval(X + a * w, Y + b * w * 0.5, w * 0.5 * r, w * 0.3 * r, '#fff'))); }
  },
  back(k) { // أرضية اللوحة
    const s = 46; for (let b = 0; b < 8; b++) for (let a = -4; a * s < k.W + s * 4; a++) { const X = a * s, Y = k.gy + b * s * 0.62; k.rect(X, Y, s + 0.5, s * 0.62 + 0.5, (a + b) % 2 ? k.blend('#F6E7C4', '#0C2154', k.dark * 0.8) : k.blend('#EFA94A', '#132C68', k.dark * 0.8)); } k.line([[-300, k.gy], [k.W + 300, k.gy]], k.ink, 4);
  },
  ladder(k, X, y0, y1, w, a = 1) { k.alpha(a, () => { for (let y = y0 - 10; y > y1; y -= 19) { k.line([[X - w, y], [X + w, y]], k.ink, 8); k.line([[X - w, y], [X + w, y]], '#F9B658', 4); } [-w, w].forEach((d) => { k.line([[X + d, y0], [X + d, y1]], k.ink, 9); k.line([[X + d, y0], [X + d, y1]], '#E58A24', 5); }); }); },
  pod(k, s) {
    const h = s.h * s.r, y = k.gy - h, w = s.w, q = w / 3, C = ['#FFF4DA', '#5CC2F5', '#FFD37A', '#8FE0B0']; k.x.save(); k.x.beginPath(); k.x.rect(s.x - w / 2, y, w, h + 1); k.x.clip(); for (let b = 0; b * q < s.h; b++) for (let a = 0; a < 3; a++) k.rect(s.x - w / 2 + a * q, y + b * q, q + 0.5, q + 0.5, C[(a + b * 2 + s.i) % 4]); k.x.restore(); k.rr(s.x - w / 2, y, w, h, 4, null, k.ink, 4);
    this.ladder(k, s.x - w / 2 - 1, k.gy, y - 16, 9); k.rr(s.x - w / 2 + 14, y + 8, w - 22, 64, 8, 'rgba(255,255,255,.93)', k.ink, 2.4); k.tag(Object.assign({}, s, { x: s.x + 3 }), y + 6, w - 22);
    if (s.g.way === 'snake' && s.place > 1) { const e = k.inv(s.t, s.land, k.u), o = k.inv(s.land + 0.1, s.land + 0.9, k.u); if (e > 0 && o < 1) { const top = k.mix(k.mix(k.gy + 120, s.y + 14, k.out(e)), k.gy + 140, k.inn(o)), X = s.x + w * 0.1, p = []; for (let i = 0; i <= 14; i++) p.push([X + k.sin(i * 0.9 + k.u * 6) * 13 * k.min(1, i / 4), top + i * 22]); k.line(p, k.ink, 30); k.line(p, '#2FA866', 23); k.line(p, '#8FE0A8', 5, [3, 18]); k.oval(X, top, 21, 16, '#2FA866', k.ink, 4); [-8, 8].forEach((d) => { k.circ(X + d, top - 5, 5, '#fff', k.ink, 2); k.circ(X + d, top - 4, 2.2, k.ink); }); } }
  },
  enter(k, s, L, q, d) {
    if (s.place === 1 || L >= 0) return null; const p = k.cl(1 + L / (s.land - s.t)); q.act = 'fall'; q.mood = 'wow';
    if (s.g.way === 'snake') { q.y = k.mix(k.gy + 104, s.y, k.out(p)); q.act = 'wave'; q.mood = 'cheer'; return q; }
    const j = k.cl((p - 0.8) / 0.2), st = k.floor(k.cl(p / 0.8) * 9 + 0.999) / 9, X0 = s.x - s.w / 2; q.x = k.mix(X0, s.x, j); q.y = k.mix(k.gy, s.y, st) - k.sin(j * k.PI) * 34; q.rot = k.sin(p * 40) * 0.09 * (1 - j); return q;
  },
  who(k, o) { k.toon({ ...o, w: 50, h: 64, c: o.p.color, fy: 0.72, fr: 0.27, body: (w, h, c) => { k.d('M-23 0Q-26 -14 -12 -26Q-20 -34 -20 -45A20 20 0 0 1 20 -45Q20 -34 12 -26Q26 -14 23 0Z', c, k.ink, 3.4); k.d('M-11 -56Q-4 -61 3 -60', null, 'rgba(255,255,255,.75)', 4); k.d('M-15 -8H15', null, 'rgba(0,0,0,.18)', 5); } }); },
  mid(k) { // القمة: سلم يغيب في السحاب والمتبقون يتسابقون عليه
    const e = k.u - k.C.sus; if (e < 0 || k.z > 0.1) return; this.ladder(k, k.cx, k.gy, -80, 24); const P = k.con().slice(0, 5); P.forEach((p, i) => { const y = k.gy - k.H * (0.12 + 0.34 * (0.5 + 0.5 * k.sin(e * 1.7 + i * 2.1)) + 0.1 * k.hash(i)); this.who(k, { p, s: 0.72, x: k.cx + (i % 2 ? 1 : -1) * (34 + 26 * k.floor(i / 2)), y, rot: k.sin(e * 14 + i) * 0.08, sx: 1, sy: 1, mood: 'wow', act: 'fall', t: i }); });
  },
  over(k) { // عدّاد الأرقام الدوّارة
    const e = k.u - k.C.sus - 0.5; if (e < 0 || k.z > 0) return; const X = k.cx, Y = k.H * (k.tall ? 0.33 : 0.36), a = k.back(e / 0.4), c = k.count(); k.at(X, Y, 0, a, a, () => { k.rr(-62, -68, 124, 142, 24, '#0A2463'); k.rr(-62, -74, 124, 142, 24, '#FFB02E', k.ink, 5); k.rr(-47, -59, 94, 112, 14, '#fff', k.ink, 4); k.x.save(); k.x.beginPath(); k.x.roundRect(-45, -57, 90, 108, 12); k.x.clip(); const v = c ? k.mix(c.n + 3, c.n, k.back(c.e / 0.34, 1.1)) : (k.u * 9) % 6; for (let i = -1; i < 2; i++) { const n = k.floor(v) + i, f = v - k.floor(v); k.txt(k.ar(((n % 6) + 6) % 6 || 6), 0, -3 + (i - f) * -100, 92, { c: '#0A2463' }); } k.rect(-47, -59, 94, 20, k.lin(0, -59, 0, -39, ['rgba(10,36,99,.28)', 'rgba(10,36,99,0)'])); k.rect(-47, 33, 94, 20, k.lin(0, 33, 0, 53, ['rgba(10,36,99,0)', 'rgba(10,36,99,.28)'])); k.x.restore(); });
  },
  cues(k, cue) { k.P.pre.forEach((g) => { if (g.way === 'climb') for (let i = 0; i < 8; i++) cue(g.t + 0.08 + i * 0.1, i % 2 ? 'tap2' : 'tap1', 0.7, 1 + i * 0.06); else cue(g.t + 0.1, 'slide', 0.9, 0.7); }); for (let i = 0; i < 22; i++) cue(k.C.sus + 0.7 + i * 0.11, 'tick', 0.35, 1 + (i % 3) * 0.1); }
});
