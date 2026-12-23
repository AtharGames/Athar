/* من سيربح التيلفون | التتويج: استوديو بكشافات، والتلفونات القديمة هي الأبطال، وقرص الأرقام يلفّ على ٣ ثم ٢ ثم ١ حتى يرد الفائز */
AtharFinale.scene('telephone', {
  ink: '#2A1052', dark: '#1B0A3A', go: 'ردّ التيلفون!', ask: 'التيلفون يرن… مين الفائز؟', title: { c: '#fff', b: '#FFC94A', s: '#2A1052' }, wipe: 'bars', wd: '#14062C', prize: 'cup', ways: ['ringin', 'arc', 'drop'], use: 'ring cord lid click', snd: { tick: 'click' }, cap: { shape: 'round', tilt: 0, lr: 13 }, up: 104,
  sky(k) {
    const L = k.lit, d = k.dark, c = (a, b, n) => k.blend(k.blend(a, n, d), b, L); k.sky(c('#4C1D95', '#7C3AED', '#14062C'), c('#6D28D9', '#A855F7', '#1F0B45'), c('#A78BFA', '#FDE68A', '#3B1677'));
    for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { const X = (i + 0.5) * k.W / 26, on = (i + j + k.floor(k.u * (d ? 10 : 5))) % 3 === 0; k.circ(X, 12 + j * 14, 4, on ? '#FFE9A6' : 'rgba(255,233,166,.25)'); if (on) k.glow(X, 12 + j * 14, 16, '#FFC94A', 0.5); }
    [-1, 1].forEach((s) => k.beam(k.cx + s * k.W * 0.42, -30, s * (0.42 + k.sin(k.u * (1.2 + d * 2) + s) * 0.22), k.H * 1.1, 12, 90, '#FFE9A6', 0.36 - L * 0.12)); if (L) k.rays(k.cx, k.H * 0.42, k.H, 14, '#FFE9A6', 0.35 * L, k.u * 0.14);
  },
  back(k) { k.oval(k.cx, k.gy + 40, k.max(230, k.P.span * k.gap * 0.64), 62, k.blend('#EADCFF', '#3B1677', k.dark), k.ink, 4); k.oval(k.cx, k.gy + 32, k.max(210, k.P.span * k.gap * 0.6), 50, k.blend('#fff', '#4C1D95', k.dark)); },
  pod(k, s) {
    const h = s.h * s.r, y = k.gy - h + 14, w = s.w; k.rr(s.x - w / 2, y, w, h, 14, k.lin(s.x - w / 2, 0, s.x + w / 2, 0, ['#5B21B6', '#8B5CF6', '#5B21B6']), k.ink, 4); k.rr(s.x - w / 2 - 5, y - 14, w + 10, 22, 11, '#FFC94A', k.ink, 4);
    for (let i = 0; i < 5; i++) { const on = (i + k.floor(k.u * 7)) % 2; k.circ(s.x - w * 0.36 + i * w * 0.18, y - 3, 3.4, on ? '#fff' : '#B97F1D'); } k.rr(s.x - w / 2 + 7, y + 13, w - 14, 63, 10, '#fff', k.ink, 2.6); k.tag(s, y + 11, w - 14); for (let q = y + 90; q < k.gy + 6; q += 16) k.line([[s.x - w * 0.3, q], [s.x + w * 0.3, q]], 'rgba(255,255,255,.22)', 5);
  },
  enter(k, s, L, q, d) { if (s.g.way !== 'ringin' || s.place === 1 || L >= 0) return null; const p = k.cl(1 + L / (s.land - s.t)); q.act = 'fall'; q.mood = 'wow'; q.x = s.x + d * (1 - k.out(p)) * k.W * 0.7; q.y = s.y - k.abs(k.sin(p * k.PI * 3)) * (1 - p) * 70; q.rot = k.sin(k.u * 60) * 0.14; return q; },
  who(k, o) {
    const ring = o.act === 'cheer' || o.act === 'fall', t = k.u + (o.t || 0); k.toon({ ...o, w: 66, h: 58, c: o.p.color, fy: 0.42, fr: 0.2, body: (w, h, c) => {
      k.d('M-24 -46Q-22 -50 -16 -50H16Q22 -50 24 -46L34 -7Q35 0 28 0H-28Q-35 0 -34 -7Z', c, k.ink, 3.4); k.circ(0, -h * 0.42, 19, '#FFF8E8', k.ink, 3); for (let i = 0; i < 9; i++) { const a = i / 9 * k.TAU + (ring ? t * 3 : 0); k.circ(k.cos(a) * 15.4, -h * 0.42 + k.sin(a) * 15.4, 2.1, k.tone(c, -0.2)); }
      const up = ring ? 9 + k.abs(k.sin(t * 9)) * 7 : 0; k.at(0, -h * 0.94 - up, ring ? k.sin(t * 26) * 0.12 : 0, 1, 1, () => { k.d('M-34 6Q-36 -8 -18 -10H18Q36 -8 34 6Q34 11 27 11H20Q15 11 15 5V2H-15V5Q-15 11 -20 11H-27Q-34 11 -34 6Z', k.tone(c, -0.16), k.ink, 3.4); k.line([[-18, -5], [12, -5]], 'rgba(255,255,255,.55)', 3); });
      if (ring) [-1, 1].forEach((s) => [0, 1].forEach((i) => k.alpha(1 - ((t * 2 + i * 0.5) % 1), () => { const r = 10 + ((t * 2 + i * 0.5) % 1) * 16; k.x.beginPath(); k.x.arc(s * 34, -h * 0.98, r, s > 0 ? -0.9 : k.PI - 0.6, s > 0 ? 0.6 : k.PI + 0.9); k.x.strokeStyle = '#FFE9A6'; k.x.lineWidth = 3.4; k.x.stroke(); })));
    } });
  },
  over(k) { // القرص: يلفّ إلى الرقم ثم يرجع
    const e = k.u - k.C.sus - 0.3; if (e < 0 || k.z >= 0.3) return; const c = k.count(), X = k.cx, Y = k.H * (k.tall ? 0.33 : 0.36), R = k.tall ? 118 : 96, a = k.back(e / 0.45) * (k.z > 0 ? 1 + k.z * 6 : 1); let rot = k.sin(k.u * 2) * 0.05; if (c) rot = c.k < 0.45 ? k.io(c.k / 0.45) * (1.2 + c.n * 0.42) : (1 - k.io((c.k - 0.45) / 0.5)) * (1.2 + c.n * 0.42);
    k.alpha(k.z > 0 ? 1 - k.z / 0.3 : 1, () => k.at(X, Y, k.sin(k.u * 40) * 0.012, a, a, () => { k.glow(0, 0, R * 1.9, '#A855F7', 0.5); k.circ(0, 7, R + 10, '#14062C'); k.circ(0, 0, R + 10, '#FFC94A', k.ink, 5); k.circ(0, 0, R, '#6D28D9', k.ink, 4); for (let i = 0; i < 10; i++) { const q = -0.35 - i * 0.52, hot = c && i + 1 === c.n; k.circ(k.cos(q) * R * 0.76, k.sin(q) * R * 0.76, R * 0.15, hot ? '#FFC94A' : '#FFF8E8', k.ink, 3); k.txt(k.ar((i + 1) % 10), k.cos(q) * R * 0.76, k.sin(q) * R * 0.76, R * 0.17, { c: '#2A1052' }); }
      k.at(0, 0, rot, 1, 1, () => { for (let i = 0; i < 10; i++) { const q = -0.35 - i * 0.52; k.circ(k.cos(q) * R * 0.76, k.sin(q) * R * 0.76, R * 0.17, null, 'rgba(255,255,255,.9)', 3.4); } }); k.at(0, 0, 0.62, 1, 1, () => k.rr(R * 0.72, -5, R * 0.36, 11, 5, '#E5E7EB', k.ink, 3)); k.circ(0, 0, R * 0.44, '#FFF8E8', k.ink, 4); if (c) k.digit(0, 2, R * 0.7, { c: '#E8554E', lw: 8 }); else k.txt('ألو؟', 0, 0, R * 0.28, { c: '#6D28D9', k: 1 + k.sin(k.u * 9) * 0.06 }); }));
  },
  front(k) { if (k.w > 0.2 && k.w < 3) { const s = k.P.slots.find((q) => q.place === 1); [0, 1, 2].forEach((i) => k.ring(k.F.t + 0.3 + i * 0.5, s.x, s.y - 60, 190, '#FFE9A6', 9, 0.9)); } },
  cues(k, cue) { cue(0.1, 'ring', 0.55); k.P.pre.concat(k.P.post).forEach((g) => cue(g.t + 0.15, 'ring', 0.35, 1.15)); cue(k.C.sus + 0.35, 'ring', 0.5); if (!k.direct) { cue(k.C.t, 'lid', 0.9); cue(k.F.sus + 0.4, 'ring', 0.4, 1.1); } k.C.c.forEach((t) => { cue(t, 'cord', 0.9, 1.2); cue(t + 0.42, 'cord', 0.6, 0.8); }); cue(k.F.t, 'lid', 0.9); cue(k.F.t + 2.3, 'ring', 0.3); }
});
