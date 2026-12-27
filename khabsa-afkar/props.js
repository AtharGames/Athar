/* خبصة | قطع مشاهد الأفكار: أثاث وسيارات وطيور (بلا ملامح) بنفس كرتون اللعبة وحدّه الأسود. الدوال ترجع Group قاعدته على الأرض وواجهته نحو +z */
window.Props = (P) => {
  'use strict';
  const { K, T, C, E, at, box, cyl, ball, cone, rbox, group, flat } = P, G = () => new T.Group(), add = (g, o, x = 0, y = 0, z = 0, r) => { at(o, x, y, z); if (r) o.rotation.set(...r); g.add(o); return o; };
  const Q = {
    // سيارات عامة بلا شعار ولا اسم. kind: sedan, suv, pick
    car(c = C.red, kind = 'sedan', len = 4) {
      const g = G(), h = kind === 'sedan' ? .62 : .8, w = 1.9, gl = '#BFE6F2';
      add(g, rbox(w, h, len, c, .24), 0, .42 + h / 2, 0); const top = .42 + h;
      if (kind === 'pick') { add(g, rbox(w * .92, .74, len * .36, gl, .2), 0, top + .32, len * .1); add(g, rbox(w * .94, .2, len * .34, c, .1), 0, top + .72, len * .1); add(g, box(w * .74, .1, len * .3, '#5b4a3a', 0), 0, top + .02, -len * .3); [[-1, 0], [1, 0]].forEach(([s]) => add(g, box(.14, .34, len * .4, c, .05), s * (w / 2 - .1), top + .12, -len * .29)); add(g, box(w - .1, .34, .14, c, .05), 0, top + .12, -len / 2 + .12); }
      else { const L = kind === 'suv' ? len * .66 : len * .5, z = kind === 'suv' ? -len * .1 : -len * .04, q = kind === 'suv' ? .78 : .6; add(g, rbox(w * .9, q, L, gl, .2), 0, top + q / 2 - .04, z); add(g, rbox(w * .92, .2, L * .94, c, .1), 0, top + q, z); [-1, 1].forEach((s) => add(g, box(.05, q - .08, .16, c, 0), s * w * .455, top + q / 2, z)); if (kind === 'suv') add(g, rbox(w * .7, .14, L * .6, '#8a8f96', .06), 0, top + q + .2, z); }
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([s, f]) => { add(g, cyl(.4, .4, .3, '#3A3230', 14, .05), s * (w / 2 - .08), .4, f * len * .31, [0, 0, P.PI / 2]); add(g, cyl(.19, .19, .33, '#D9DEE2', 10, .02), s * (w / 2 - .06), .4, f * len * .31, [0, 0, P.PI / 2]); });
      [-1, 1].forEach((s) => { add(g, rbox(.4, .24, .1, '#FFF1B8', .06, .05), s * .62, .42 + h * .6, len / 2 + .02); add(g, rbox(.36, .22, .1, C.red, .06, .05), s * .64, .42 + h * .6, -len / 2 - .02); }); add(g, rbox(.72, .22, .08, '#4A4F57', .05, .04), 0, .42 + h * .5, len / 2 + .03); return g;
    },
    sofa(c = '#4F7FC2', w = 4.4) { const g = G(), d = P.L.wood; add(g, rbox(w, .55, 1.7, c, .2), 0, .62, 0); add(g, rbox(w, 1.25, .5, c, .22), 0, 1.25, -.72); [-1, 1].forEach((s) => { add(g, rbox(.5, .95, 1.75, c, .22), s * (w / 2 + .05), .85, .02); add(g, box(.2, .3, .2, d, .05), s * (w / 2 - .2), .15, .6); add(g, box(.2, .3, .2, d, .05), s * (w / 2 - .2), .15, -.6); }); [-1, 1].forEach((s) => add(g, rbox(w * .46, .3, 1.25, '#7FA8DE', .14), s * w * .235, 1.0, .14)); return g; },
    // طير بلا ملامح: r.wing(زاوية) و r.fly(t). w طول الجناح، neck طوق الحمام، tip طرف الجناح
    bird(o = {}) { const g = G(), c = o.c || '#EEF2F5', c2 = o.c2 || '#AEB9C4', L = o.w || 1, b = ball(.5, c); b.scale.set(.78, .82, 1.2); g.add(b); const nk = ball(.27, o.neck || c, .06); nk.scale.set(1, 1.25, 1); add(g, nk, 0, .38, .42); add(g, ball(.26, o.hd || c), 0, .68, .52); [-.34, 0, .34].forEach((a) => { const t = rbox(.26, .08, .78, a ? c2 : c, .04, .05); t.position.set(Math.sin(a) * .5, .06, -.78 - Math.cos(a) * .12); t.rotation.set(.2, a, 0); g.add(t); }); [-1, 1].forEach((s) => { add(g, cyl(.04, .04, .26, '#E8825A', 6, .02), s * .16, -.46, .05); add(g, box(.16, .05, .24, '#E8825A', .02), s * .16, -.58, .12); });
      const W = [-1, 1].map((s) => { const p = G(); [[.36, .34, .62, 0, c], [.82, .3, .54, -.06, c2], [1.22, .24, .4, -.16, o.tip || c2]].forEach(([x, w, d, z, q]) => { const f = ball(1, q, .05); f.scale.set(w * L * 1.15, .1, d); f.children[1].geometry = new T.SphereGeometry(1.1, 14, 10); add(p, f, s * x * L, 0, z); }); p.position.set(s * .3, .2, -.02); g.add(p); return p; }), r = group(g); r.wing = (a) => { W[0].rotation.z = -a; W[1].rotation.z = a; }; r.fly = (t, f = 9) => r.wing(Math.sin(t * f) * .75 + .3); return r; },
    finjan(s = 1) { const g = G(); add(g, cyl(.24, .15, .3, '#FFFDF5', 14, .045), 0, .15, 0); add(g, cyl(.246, .23, .07, C.yel, 14, 0), 0, .24, 0); add(g, cyl(.2, .2, .02, '#C98A2B', 14, 0), 0, .302, 0); g.scale.setScalar(s); return group(g); },
    // مركى سدو
    cushion(w = 1.2, c = '#C8402F', h = .8, d = .5) { const g = G(); add(g, rbox(w, h, d, c, .16), 0, h / 2, 0); [[-.3, C.cream], [0, '#3B322C'], [.3, C.cream]].forEach(([x, q]) => { add(g, box(.1, h * .84, .03, q, 0), x * w, h / 2, d / 2 + .02); }); return g; },
    rug(w, d, c = '#C8402F', tri = true) { const g = G(); add(g, box(w, .08, d, c, .05), 0, .03, 0); [-1, 1].forEach((s) => { add(g, box(w - .3, .02, .16, C.cream, 0), 0, .085, s * (d / 2 - .26)); if (tri) for (let x = -w / 2 + .5; x < w / 2 - .3; x += .8) { const t = E.tri(.62, .46, C.cream); t.rotation.x = -P.PI / 2; at(t, x + .1, .09, s * (d / 2 - .5) + (s > 0 ? 0 : .46)); g.add(t); } }); return g; },
    // حبل لمبات بين نقطتين
    bulbs(a, b, n = 9, sag = 1.1, cols = ['#FFE48A']) { const g = G(), V = (i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * P.PI) * sag, a[2] + (b[2] - a[2]) * u]; }, cv = new T.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => new T.Vector3(...V(i)))); g.add(new T.Mesh(new T.TubeGeometry(cv, n * 2, .035, 4), flat(C.ink))); for (let i = 1; i < n; i++) { const p = V(i), q = ball(.16, C.yel, .05); q.body.material = flat(cols[i % cols.length]); add(g, q, p[0], p[1] - .2, p[2]); } return g; },
    // لوحة مرسومة تقف على الأرض
    board(w, h, draw, px = 110) { const g = G(); add(g, box(w, h, .12, C.kraft), 0, h / 2, 0); const m = new T.Mesh(new T.PlaneGeometry(w - .12, h - .12), new T.MeshBasicMaterial({ map: K.canvasTex(Math.round(w * px), Math.round(h * px), draw) })); m.position.set(0, h / 2, .07); g.add(m); return g; },
    word(x, s, a, b, q, c = C.ink) { x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.font = `400 ${q}px Lalezar,Tahoma,sans-serif`; x.fillText(s, a, b); },
    add
  };
  return Q;
};
