/* 1 · الحساب عليّ! — مطعم على كورنيش الدمام وقت المغرب */
Show.reg('1', {
  T: 10.4, cut: [0, 3.3, 6.6],
  stage: (E) => ({ theme: { sky: '#FBC58F', zen: '#5C6FB8', ground: '#B98D6B', b: '#C2977A', bounce: '#E0A98A', sun: '#FFD9A6', kind: 'stone' } }),
  cam: [{ p: [0, 7.4, 12.6], l: [0, 1.7, -1.6], p2: [0, 6.8, 11.6], l2: [0, 1.6, -1.5], fov: 38 }, { p: [1.9, 5.6, 9.4], l: [-.35, 1.7, -1.6], p2: [1.2, 5.6, 10], l2: [-.2, 1.7, -1.7], fov: 45 }, { p: [1.2, 6.2, 11.4], l: [0, 1.5, .8], p2: [0, 7, 12.4], l2: [0, 1.1, 1], fov: 38, e: 'out' }],
  hand: (t) => (t > 1 && t < 3.2 ? { p: [52, 82] } : t > 6.8 && t < 8.1 ? { p: [52, 84], d: t > 7.5 && t < 7.75 } : null),
  pops: [{ t: [1.2, 3.1], s: 'اصبر..', c: 'mini', at: [33, 80], r: -5 }, { t: [4.1, 5.7], s: 'بدري!', c: 'red', at: [-2.2, 3.55, .3], r: -6 }, { t: [5.2, 6.5], s: 'يا ولد، موية!', c: 'mini blue', at: [68, 15], r: 4 }, { t: [7.55, 9], s: 'الحساب عليّ!', c: 'gold', at: [50, 24], r: -4 }, { t: [9.1, 10.3], s: 'كفو، ما قصّرت!', c: 'grn', at: [50, 24], r: 3 }],
  cues: [[.5, 'tap1', .3], [1.1, 'tap1', .3], [1.7, 'tap1', .3], [4.1, 'stamp', .7], [5.2, 'cup', .5], [7.55, 'stamp', 1], [7.9, 'page', .8], [8.4, 'tape', .8], [9.1, 'win', .5]],
  shake: [[4.1, .12], [7.55, .2]],
  build(P) {
    const { K, T, C, E, L, k, on, up, put, box, cyl, rbox, PI } = P, Q = Props(P); P.light({ pos: [-9, 14, 10], sun: 2.2, hemi: 1.55, fog: [40, 110] });
    // الكورنيش: بحر ونخل وسور وعمارات بعيدة
    const sea = new T.Mesh(new T.PlaneGeometry(200, 60), K.wet(new T.MeshBasicMaterial({ color: '#4FA8C9' }))); sea.rotation.x = -PI / 2; sea.position.set(0, .04, -47); P.S.add(sea);
    put(box(90, .9, .5, '#EAD9BE'), 0, .45, -16.4); for (let i = -9; i < 10; i++) put(box(.4, 1.3, .7, '#D8C2A0', .05), i * 4.4, .65, -16.4);
    [[-9.4, -14.6, 6.6], [9.2, -14.2, 7.2], [-15, -14, 7.4], [15.5, -14.6, 6.4]].forEach(([x, z, h]) => put(E.palm(h), x, 0, z)); put(E.skyline(), -13, -.5, -62, .1, 1.25); put(E.skyline(), 17, -.5, -66, -.2, 1.05);
    // كشك المطعم وحبال اللمبات
    [-5.4, 5.4].forEach((x) => [-9.6, 2.4].forEach((z) => put(cyl(.13, .16, 6, L.wood2, 8, .05), x, 3, z))); put(Q.bulbs([-5.4, 5.9, -9.6], [5.4, 5.9, -9.6], 9, .9)); put(Q.bulbs([-5.4, 5.9, 2.4], [-5.4, 5.9, -9.6], 9, .8)); put(Q.bulbs([5.4, 5.9, 2.4], [5.4, 5.9, -9.6], 9, .8)); put(Q.bulbs([-5.4, 5.9, -9.6], [5.4, 5.9, 2.4], 11, 1.2));
    const kio = new T.Group(); Q.add(kio, box(5.6, 2.9, 2, '#3E9C93'), 0, 1.45, 0); Q.add(kio, box(4.4, 1.3, .1, '#4A3020', .04), 0, 1.9, 1); Q.add(kio, box(5, .2, .7, L.wood), 0, 1.2, 1.2); for (let i = 0; i < 7; i++) Q.add(kio, box(.84, .14, 1.5, i % 2 ? C.cream : C.red, .04), -2.52 + i * .84, 3.02, 1.35, [.32, 0, 0]); Q.add(kio, rbox(3.4, .9, .16, C.yel, .1), 0, 3.95, .7); put(kio, 0, 0, -13.4); const nm = K.decal(3, .8, (x, w, h) => Q.word(x, 'مندي الساحل', w / 2, h * .54, h * .8)); P.add(nm, 0, 3.95, -12.6);
    [[-2.1, 1.9], [0, 1.9], [2.1, 1.9]].forEach(([x], i) => put(cyl(.42, .34, .46, '#9AA3AA', 14, .06), x * .8, 1.55, -12));
    // ممر الجرسون: خطوات مرسومة تنتهي بدائرة عند الطاولة
    for (let i = 0; i < 9; i++) put(box(.95, .03, .34, i % 2 ? '#F6E3B8' : '#F0D398', .03), 0, .03, -11 + i * .92); put(cyl(1.05, 1.05, .05, C.red, 26, .05), 0, .03, -2.3); put(cyl(.68, .68, .07, C.cream, 26, 0), 0, .04, -2.3); put(cyl(.32, .32, .09, C.red, 20, 0), 0, .05, -2.3);
    // الطاولة والمواعين الفاضية
    put(rbox(2.7, .18, 5.6, '#C8402F', .1), 0, 1.0, 1.5); put(rbox(2.2, .06, 5.1, C.cream, .04, 0), 0, 1.11, 1.5); [[-.9, -.8], [.9, -.8], [-.9, 3.8], [.9, 3.8]].forEach(([x, z]) => put(cyl(.1, .1, .95, L.wood2, 8, .05), x, .48, z));
    [[-.62, 0], [.62, .5], [-.62, 2.6], [.62, 3]].forEach(([x, z]) => { put(cyl(.42, .3, .08, '#FFFFFF', 18, .05), x, 1.18, z); put(cyl(.13, .1, .3, '#9ED6EE', 10, .04), x * .35, 1.28, z + .5); });
    const me = P.man(AV.me, { x: -2.2, z: 2.9, ry: .7, name: 'أنت', me: 1 }), red = P.man(AV.a, { x: -2.2, z: .3, ry: .7 }), b = P.man(AV.b, { x: 2.2, z: .3, ry: -.7 }), c = P.man(AV.c, { x: 2.2, z: 2.9, ry: -.7 });
    // الجرسون وصينيته والفاتورة
    const w = P.man(AV.waiter, { z: -11 }), tr = new T.Group(), ap = rbox(.92, .7, .1, C.cream, .08); Q.add(tr, cyl(.62, .56, .1, '#C9D1D8', 20, .05)); Q.add(tr, box(.5, .06, .62, '#FFFFFF', .04), 0, .1, 0); [0, .12, .24].forEach((z) => Q.add(tr, box(.34, .02, .05, C.ink, 0), 0, .14, z - .14)); const tray = P.K.group(K.bake(tr)); tray.position.set(0, 1.18, .95); w.add(tray); void ap;
    const slip = (() => { const m = new T.Group(), tx = K.canvasTex(256, 1536, (x, W, H) => { x.fillStyle = '#FFFDF6'; x.fillRect(0, 0, W, H); x.strokeStyle = C.ink; x.lineWidth = 14; x.strokeRect(0, 0, W, H); for (let y = 60; y < H - 190; y += 46) { x.fillStyle = '#8d8372'; x.fillRect(W - 34 - 90 - (y * 7 % 60), y, 90 + (y * 7 % 60), 14); x.fillStyle = C.red; x.fillRect(30, y, 44, 14); } Q.word(x, '٩٩٩', W / 2, H - 92, 130, C.red); }); const mt = new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }), N = 40, g = new T.PlaneGeometry(1.15, 1, 1, N), p = g.attributes.position; m.add(new T.Mesh(g, mt)); m.set = (len) => { let y = 1.16, z = -1; const seg = len / N; for (let j = 0; j <= N; j++) { for (let i = 0; i < 2; i++) p.setXYZ(j * 2 + i, i ? .58 : -.58, y + (y > 1.1 ? Math.sin(j * 1.1) * .035 : 0), z); if (z < 4.45) z += seg; else if (y > .1) { y -= seg; z += seg * .12; } else z += seg; } p.needsUpdate = true; }; return m; })(); P.S.add(slip);
    P.burst({ t0: 7.6, at: [-1.6, 2.6, 2.6], cols: [C.yel, C.cream, C.red, C.foam], n: 26, pw: 4.4 }); P.burst({ t0: 9.1, at: [0, 3.2, 2], cols: [C.yel, C.red, '#4FB39A', C.cream], n: 30, pw: 5 });
    return { draw(t) {
      const z = k(t, [[0, -10.6], [3.2, -6.4, 'lin'], [3.3, -6], [4.5, -3.9, 'lin'], [5, -3.9], [6.5, -6.6, 'lin'], [6.6, -6.4], [7.5, -2.55, 'in'], [7.9, -2.3, 'out']]), back = on(t, 5.05, 6.55); w.to(0, 0, z, back ? PI : 0); w.anim(on(t, 4.5, 5) || t > 7.9 ? 'idle' : 'run'); w.mood(back ? 'sour' : 'happy'); tray.visible = t < 7.9;
      red.mood(t < 4.1 ? 'sly' : t < 8 ? 'dizzy' : 'idle').anim(on(t, 5.7, 7) ? 'idle' : 'idle'); me.mood(t < 7.5 ? 'think' : t < 8.4 ? 'happy' : t < 9 ? 'shock' : 'happy').anim(t > 9.05 ? 'cheer' : 'idle'); b.mood(t < 7.6 ? 'idle' : 'shock').anim(t > 9.1 ? 'wave' : 'idle'); c.mood(t < 7.6 ? 'think' : 'shock').anim(t > 9.1 ? 'cheer' : 'idle');
      red.position.y = P.hop(t, 4.05, .3, .5); me.position.y = P.hop(t, 7.45, .35, .7) + (t > 7.5 ? .25 : 0); red.rotation.z = t > 4.4 && t < 8 ? k(t, [[4.4, 0], [4.8, .22, 'back']]) : 0; slip.visible = t > 7.85; if (slip.visible) slip.set(k(t, [[7.85, .4], [9.3, 9.6, 'io']]));
    }, late(t) { const h = w.h.parts; h.al.rotation.set(-1.15, 0, -.1); h.ar.rotation.set(-1.15, 0, .1); if (on(t, 4.05, 5.6)) red.h.parts.ar.rotation.set(-.4, 0, 2.7); if (on(t, 7.45, 9.05)) me.h.parts.ar.rotation.set(-.4, 0, 2.8); } };
  }
});
