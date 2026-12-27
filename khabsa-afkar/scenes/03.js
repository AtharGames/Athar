/* 3 · ضيّفته قبل؟ — مجلس في حائل: وجار ودلال ومراكي سدو، والضيوف يبدّلون أماكنهم */
Show.reg('3', {
  T: 10, cut: [0, 3.2, 6.4],
  stage: { dome: false, dust: true, theme: { sky: '#D9A97A', ground: '#C79A68', b: '#CFA473', bounce: '#F0C99A', sun: '#FFE7BF', kind: 'stone' } },
  cam: [{ p: [0, 6.9, 12.2], l: [0, 1.5, -.9], p2: [0, 6.5, 11.5], l2: [0, 1.55, -.9], fov: 38 }, { p: [0, 8.6, 11.4], l: [0, .9, -.9], p2: [0, 7.6, 11.4], l2: [0, 1.2, -.9], fov: 38 }, { p: [-1.2, 6, 11.2], l: [-.5, 1.7, -.8], p2: [-.6, 5.6, 12], l2: [-.35, 2.7, -.8], fov: 38, e: 'io' }],
  hand(t, P) { const H = P.spots; if (t < 1.4) return { p: P.k(t, [[.2, [50, 92]], [.8, H.a]]), d: t > .9 && t < 1.1 }; if (t < 3.1) return { p: P.k(t, [[1.4, H.a], [2.05, H.b]]), d: t > 2.15 && t < 2.35 }; if (t > 6.5 && t < 8.2) return { p: P.k(t, [[6.5, [50, 92]], [7.05, H.c]]), d: t > 7.15 && t < 7.35 }; return null; },
  pops: [{ t: [1.55, 2.4], s: 'تسلم!', c: 'mini grn', at: (t, P) => P.spots.a2, r: -4 }, { t: [2.75, 3.2], s: 'كفو!', c: 'mini grn', at: (t, P) => P.spots.b2, r: 4 }, { t: [4.9, 6.35], s: 'مين ضيّفته؟', c: 'gold', at: [50, 18], r: -3 }, { t: [7.75, 9.8], s: 'توّي شربت!', c: 'red', at: [62, 13], r: 4 }],
  cues: [[.92, 'tap2'], [1.5, 'cup', .8], [2.17, 'tap2'], [2.72, 'cup', .8], [3.3, 'slide', .5], [3.8, 'cloth', .5], [4.3, 'slide', .5], [7.17, 'tap2'], [7.7, 'cup', .8, .8], [7.95, 'pop', .8, .7], [8.3, 'wings', .5]],
  shake: [[7.8, .1]],
  build(P) {
    const { K, T, C, E, L, k, on, put, box, cyl, ball, rbox, PI, cl, mix } = P, Q = Props(P), HL = '#F3E3C3'; P.light({ pos: [-7, 15, 12], sun: 1.9, hemi: 1.75, hc: '#FFF1DC', fog: [60, 140] });
    // الجدار: طين ملوّن وزخارف جصّ ورفوف دلال ووجار بنار
    put(box(22, 8.4, .6, '#C9824A'), 0, 4.2, -5.6); put(box(22, 1.5, .16, '#8E4A2E', .03), 0, .75, -5.24); put(box(22, .16, .2, HL, .02), 0, 1.56, -5.22); put(box(22, .3, .3, HL, .04), 0, 7.4, -5.2); for (let x = -10; x <= 10; x += 1.05) { const a = E.tri(.8, .56, HL); put(a, x, 1.72, -5.27); const b = E.tri(.5, .34, '#8E4A2E'); put(b, x, 1.74, -5.255); }
    [[-6.2, 0], [6.2, 0]].forEach(([x]) => { put(box(1.5, 2.4, .1, HL, .04), x, 4.2, -5.25); put(box(1.1, 2, .1, '#8FD0E8', .03), x, 4.2, -5.2); put(box(.1, 2, .12, L.wood, 0), x, 4.2, -5.17); put(box(1.1, .1, .12, L.wood, 0), x, 4.2, -5.17); });
    const wj = new T.Group(); Q.add(wj, box(4.6, 4.7, .9, HL, .07), 0, 2.6, 0); Q.add(wj, box(3.9, .95, .1, '#8E4A2E', .03), 0, 4.2, .46); Q.add(wj, box(3.9, .95, .1, '#8E4A2E', .03), 0, 3, .46); [4.2, 3].forEach((y, r) => [-1.35, -.45, .45, 1.35].forEach((x, i) => { const d = E.dallah(.44 + (i + r) % 2 * .06); Q.add(wj, d, x, y - .42, .66); })); [3.7, 2.5].forEach((y) => Q.add(wj, box(4.1, .12, .62, L.wood, .03), 0, y, .62)); Q.add(wj, box(2, 1.5, .12, '#3A241A', .04), 0, 1.2, .46); put(wj, 0, 0, -5.05); const f = K.fire(.62); P.add(f, 0, .5, -4.35);
    // السجاد والمراكي ودكّة الصف الخلفي
    put(Q.rug(9.4, 3.1), 0, .02, 1.1); put(box(9.6, .62, 2.6, '#A85A38'), 0, .31, -2.75); put(Q.rug(9.2, 2.3, '#B23A2C', false), 0, .62, -2.75); [-3.1, 0, 3.1].forEach((x, i) => { [-.86, .86].forEach((q) => put(Q.cushion(.52, ['#C8402F', '#2F6E86', '#D99A2B'][i], .8, .95), x + q * 1.02, .68, -2.9)); }); put(Q.rug(4.6, 1.9, '#2F6E86', false), 0, .02, 4.4);
    P.add(E.dallah(1.05), 1.15, .1, 3.9, .4); const tb = new T.Group(); Q.add(tb, cyl(.8, .7, .16, C.yel, 20, .05), 0, .5, 0); Q.add(tb, cyl(.12, .2, .45, L.wood, 8, .04), 0, .22, 0); [-.3, .1, .42].forEach((x, i) => Q.add(tb, Q.finjan(.72), x, .58, i % 2 ? .28 : -.2)); put(tb, -1.35, .1, 4.1);
    // الضيوف: ستة أماكن
    const SEAT = [[-3.1, .72, -2.55], [0, .72, -2.55], [3.1, .72, -2.55], [-2.75, .12, 1], [0, .12, 1], [2.75, .12, 1]], who = [AV.g, AV.a, AV.old, AV.b, AV.c, AV.e], G = who.map((a, i) => P.man(a, { x: SEAT[i][0], y: SEAT[i][1], z: SEAT[i][2] }));
    // التبديل: من مقعد i إلى SW[i] ثم SX[i]
    const SW = [4, 3, 5, 1, 2, 0], SX = [2, 0, 4, 5, 1, 3], pos = (i, t) => { const leg = (a, b, u) => { const p = SEAT[a], q = SEAT[b], s = i % 2 ? 1 : -1, w = Math.sin(u * PI); return [mix(p[0], q[0], u) + w * .7 * s, mix(p[1], q[1], u) + w * .55 + Math.abs(Math.sin(u * PI * 3)) * .3 * (u > 0 && u < 1), mix(p[2], q[2], u) + w * .9]; }; return t < 3.3 ? SEAT[i] : t < 4.15 ? leg(i, SW[i], P.up(t, 3.3, .8)) : leg(SW[i], SX[i], P.up(t, 4.15, .7)); };
    const head = (p, h = 1.3) => P.S.toScreen(p[0], p[1] + h, p[2]); P.spots = { a: [50, 50], b: [50, 50], c: [50, 50], a2: [50, 50], b2: [50, 50] };
    // فناجيل طايرة
    const cup = () => P.dyn(Q.finjan(1.25)), c1 = cup(), c2 = cup(), c3 = cup(), fly = (o, t, t0, to) => { const u = cl((t - t0) / .55); o.visible = t > t0 && t < t0 + 1.35; const a = [1.5, 1.7, 3.9]; o.position.set(mix(a[0], to[0] + .45, u), mix(a[1], to[1] + 1.05, u) + Math.sin(u * PI) * 1.5, mix(a[2], to[2] + .95, u)); o.rotation.z = (1 - u) * 6; };
    const BIG = 1, bp = SEAT[SX[BIG]], q = (i) => K.label('؟', { bg: C.cream, h: .72 }), marks = G.map((g, i) => { const l = q(i); l.position.set(0, .8, 1); g.add(l); return l; });
    P.burst({ t0: 7.85, at: [bp[0], bp[1] + 2, bp[2]], cols: ['#C98A2B', '#E2B45A', C.cream], n: 26, pw: 4.4, drop: 1 });
    return { draw(t) {
      f.tick(t); G.forEach((g, i) => { const p = pos(i, t), mv = t > 3.3 && t < 4.85; g.to(p[0], p[1], p[2], mv ? Math.sin(t * 9 + i) * .6 : 0); g.anim(mv ? 'run' : 'idle'); g.mood(mv ? 'wink' : 'idle'); marks[i].visible = t > 4.95 && t < 6.4; if (marks[i].visible) marks[i].position.y = .85 + Math.sin(t * 5 + i) * .06; });
      if (on(t, 1.5, 3)) G[3].mood('happy').anim('cheer'); if (on(t, 2.72, 3.25)) G[BIG].mood('happy').anim('cheer'); fly(c1, t, .95, SEAT[3]); fly(c2, t, 2.2, SEAT[BIG]); fly(c3, t, 7.2, bp);
      // انتفخ من القهوة وطار للسقف
      const g = G[BIG], s = k(t, [[7.8, 0], [8.2, 1, 'boing'], [10, 1.15]]); g.h.scale.set(1 + s * .62, 1 + s * .22, 1 + s * .62); if (t > 7.75) { g.mood('dizzy').anim('fall'); g.position.y += k(t, [[8.3, 0], [10, 2.5, 'in']]); g.rotation.z = Math.sin(t * 5) * .16; G.forEach((x, i) => { if (i !== BIG && t > 8) x.mood(i % 2 ? 'happy' : 'shock').anim(i % 2 ? 'cheer' : 'wave'); }); }
    }, late() { P.spots.a = head(SEAT[3], 1.15); P.spots.b = head(SEAT[BIG], 1.15); P.spots.c = head(bp, 1.15); P.spots.a2 = head(SEAT[3], 2.9); P.spots.b2 = head(SEAT[BIG], 2.9); } };
  }
});
