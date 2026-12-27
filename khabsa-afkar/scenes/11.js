/* 11 · شيل معي! — نقل عفش في ينبع البلد: اثنان يشيلان كنبة عليها نايم، ودرج */
Show.reg('11', {
  T: 10, cut: [0, 3.3, 6.7],
  stage: (E) => ({ theme: { ...E.themes.jeddah, zen: '#3FA0DA' } }),
  cam(t, i, u) { const D = Show.list['11'], c = D.C ? D.C(t) : [0, 0]; if (i === 0) return { p: [c[0] + .6, 3.4, 11.8 - u * .5], l: [c[0], 2.05, 0], fov: 38 }; if (i === 1) return { p: [c[0] - .8 + u * 1.2, c[1] + 3.2, 12], l: [c[0], c[1] + 2.05, 0], fov: 38 }; const v = Show.k(t, [[6.7, [c[0] + .2, c[1] + 2, 11.6]], [7.7, [c[0] - .6, c[1] + 1.7, 12]], [8.7, [c[0] - 2.3, c[1] + 1, 12.4]]]); return { p: [v[0] + .8, v[1] + 1.6, v[2]], l: [v[0], v[1], 0], fov: 39 }; },
  hand: (t) => (t > .4 && t < 6.6 ? { p: [24, 88], d: t11(t, [[1.7, 2.9], [3.75, 4.2], [4.75, 5.2], [5.75, 6.2]]) } : null),
  pops: [{ t: [.9, 1.75], s: 'مالت!', c: 'red', at: [50, 13], r: 5 }, { t: [2.1, 3.15], s: 'سيدة!', c: 'grn', at: [50, 13], r: -4 }, { t: [7, 7.9], s: 'ارفع! ارفع!', c: 'red', at: [40, 13], r: -4 }, { t: [8.6, 9.9], s: 'صحّيتوه!', c: 'gold', at: [54, 14], r: 4 }],
  cues: [[1.7, 'tap1'], [2.1, 'stick', .5], [3.75, 'tap1'], [4.2, 'thud', .3], [4.75, 'tap1'], [5.2, 'thud', .3], [5.75, 'tap1'], [6.2, 'thud', .3], [7.4, 'slide', .8], [8.35, 'thud', .9], [8.4, 'lid', .8]],
  shake: [[8.35, .16]],
  build(P) {
    const { K, T, C, E, L, k, on, up, put, box, cyl, ball, rbox, PI, cl, mix } = P, Q = Props(P); P.light({ pos: [-8, 16, 13], fog: [44, 120] });
    // الدرج: يبدأ عند x=3، ست درجات. H ارتفاع الأرض مع تنعيم خطوة القدم
    const SX = 3, DW = 1.4, DH = .32, NS = 6, H = (x) => { const u = cl((x - SX) / DW, 0, NS), i = Math.floor(u), f = u - i; return (i + (i < NS ? Show.EASE.io(cl((f - .62) / .38)) : 0)) * DH; };
    for (let i = 0; i < NS; i++) { put(box(DW + 30 - i * DW, DH, 4.4, i % 2 ? '#EBDCBF' : '#E2CFAC', .06), SX + .62 * DW + i * DW + (DW + 30 - i * DW) / 2, (i + .5) * DH, -.5); }
    // بيوت ينبع: مرجان أبيض ورواشين خشب، والبحر من آخر الزقاق
    [[-7.2, 4, 9, '#8A5A33'], [-2.6, 4.2, 7.4, '#3E9C93'], [2.2, 4.4, 10, '#8A5A33'], [7.4, 4.6, 8.6, '#A86E3A'], [12.6, 4.4, 11, '#3E9C93'], [17.4, 4.2, 9.6, '#8A5A33']].forEach(([x, w, h, c], i) => put(E.jeddahHouse(w, h, 3, c, i % 2 ? '#FFF6E3' : '#F6E7C8'), x, x > 4 ? (x > 9 ? 1.9 : .9) : 0, -5.4)); put(box(60, .2, .2, L.wood2, 0), 0, -.5, -4); [[-5, -3.4], [.2, -3.4]].forEach(([x, z]) => put(E.barrel(x < 0 ? '#4DB2E3' : L.wood), x, 0, z)); put(E.basket(), -4, 0, -3.2); put(Q.bulbs([-8, 6.4, -2.6], [6, 7.6, -2.6], 10, .9, ['#FFE48A', '#FF9E80', '#9BE3C8'])); put(K.crate(1.5, 1.2, 1.4), -4.9, 0, -1.6, .2); put(K.crate(1.1, .9, 1.1), -4.8, 1.2, -1.6, -.2); const OB = P.dyn(K.openBox(1.9, 1.15, 1.7), -.2, 0, .6);
    // الحركة: مكان منتصف الكنبة على المسار
    const X = (t) => k(t, [[0, -1.5], [3.3, .6, 'lin'], [3.31, 3.2], [6.7, 8.2, 'lin'], [7.1, 8.45, 'out']]), HL = 2.25; const D = Show.list['11'], my = (t) => { const x = X(t); return [x, (H(x - HL) + H(x + HL)) / 2]; }; D.C = my;
    // رفع كل طرف فوق ارتفاع الأرض تحته: المطلوب استواء، والخطأ مرئي
    const err = (t) => k(t, [[0, 0], [.55, 0], [1.05, .36], [1.7, .36], [2.1, 0, 'back'], [3.3, 0], [3.6, .16], [3.95, 0], [4.55, .17], [4.95, 0], [5.55, .17], [5.95, 0], [6.7, .06], [7.35, .66, 'in'], [8.3, .66], [9, .5]]);
    const sofa = P.dyn(Q.sofa('#4F7FC2', 3.9)), A = P.man(AV.me, { name: 'أنت', me: 1 }), B = P.man(AV.b, {}), old = P.man(AV.old, { s: .86 }), pil = P.dyn(rbox(.7, .34, .8, C.cream, .14));
    // ميزان الاستواء فوق الكنبة
    const lv = new T.Group(); lv.add(P.group(K.bake(P.group(P.at(rbox(2.3, .5, .2, '#F7C94B', .16), 0, 0, 0), P.at(rbox(1.7, .28, .1, '#D9F2C4', .1, .04), 0, 0, .12))))); const bub = P.group(K.bake(P.group(ball(.13, '#59B552', .05)))), bur = P.group(K.bake(P.group(ball(.13, C.red, .05)))); lv.add(bub, bur); [-.3, .3].forEach((x) => { const m = box(.04, .28, .02, C.ink, 0); m.position.set(x, 0, .2); lv.add(m); }); P.S.add(lv);
    P.burst({ t0: 8.35, at: [-.2 + 4.2, 1.8, .8], cols: [C.kraft, C.tape, C.light], n: 22, pw: 4 }); const zz = ['خ', 'خ', 'خ'].map((s, i) => { const l = K.label(s, { bg: '#A9E0F8', h: .34 + i * .06 }); P.S.add(l); return l; });
    return { draw(t) {
      const x = X(t), xa = x - HL, xb = x + HL, e = err(t), ya = H(xa), yb = H(xb), mid = Math.max(ya, yb) + 1.0, tl = -e; const mv = on(t, 0, 3.25) || on(t, 3.3, 6.75);
      A.to(xa - .1, ya, 0, PI / 2); B.to(xb + .1, yb, 0, -PI / 2); A.rotation.y = .75; B.rotation.y = -.75; A.anim(mv ? 'run' : 'idle').mood(e > .25 ? 'shock' : t > 8.4 ? 'dizzy' : on(t, 2.1, 3.3) ? 'happy' : 'think'); B.anim(mv ? 'run' : 'idle').mood(e > .25 ? 'shock' : t > 8.4 ? 'shock' : 'idle');
      const yc = mid + Math.sin(t * 9) * (mv ? .025 : 0); sofa.position.set(x, yc - .35 + e * .55, .15); sofa.rotation.z = e * .95;
      // النايم: ينزلق مع الميلان ثم يطيح في الكرتونة
      const sl = k(t, [[0, 0], [1, 0], [1.7, -.55], [2.4, -.55], [7, -.55], [7.8, -2.5, 'in']]), fall = t > 7.8, a = e * .95, sx = x + Math.cos(a) * sl - Math.sin(a) * .95, sy = yc + e * .55 + Math.sin(a) * sl + .8; OB.position.set(xa - 1.95, H(xa - 1.95), .75); OB.visible = t > 6.7; const bx = OB.position;
      if (!fall) { old.to(sx, sy, .3, 0); old.rotation.set(0, .5, PI / 2 * .82 + a); old.mood('sleep').anim('idle'); } else { const u = up(t, 7.8, .55, 'lin'), q = up(t, 8.35, .3, 'back'); old.to(mix(x - 2.5, bx.x, u), mix(sy, bx.y + .2, u) + Math.sin(u * PI) * .9 + (t > 8.35 ? P.hop(t, 8.35, .4, .5) : 0), mix(.3, bx.z, u), 0); old.rotation.set(0, .3 * q, (1 - u) * 1.3 - u * (1 - u) * 9); old.mood(t < 8.35 ? 'shock' : 'angry').anim(t > 8.5 ? 'wave' : 'fall'); }
      pil.position.set(x + Math.cos(a) * (1.4) - Math.sin(a) * .8, yc + e * .55 + Math.sin(a) * 1.4 + .62, .3); pil.rotation.z = a; zz.forEach((l, i) => { const v = (t * .7 + i * .33) % 1; l.visible = t < 7.7; l.position.set(sx - 1.1 + v * .5, sy + .75 + v * 1.1, .8); l.material.opacity = 1 - v; });
      lv.visible = t < 7.9; lv.position.set(x + .9, yc + 2.75, .2); lv.rotation.z = a * .6; const bx2 = cl(e * 2.6, 0, .68); bub.visible = e < .1; bur.visible = e >= .1; [bub, bur].forEach((b) => b.position.set(bx2, 0, .24));
    }, late(t) { [[A, 1], [B, -1]].forEach(([m]) => { const p = m.h.parts; if (t < 8.4) { const hi = m === A && t > 3.3; p.al.rotation.set(hi ? -.5 : -1.75, 0, hi ? -2.5 : -.25); p.ar.rotation.set(hi ? -.5 : -1.75, 0, hi ? 2.5 : .25); } }); } };
  }
});
function t11(t, l) { return l.some(([a, b]) => t >= a && t < b); }
