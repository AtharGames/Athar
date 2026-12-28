/* =========================================================
   خبصة | مشهد «سلّم بالمقلوب»: درج خشب على تل، وشلالان بصخورهما، ورصيف عائم، من kits/golf.py
   Sets.climb(K, S, E?, o) → null إن لم تصل القطع. o = { n, half, LW, RISE, RUN, N, YT, ZT, FX, onHill, clip, list, X, Y, Z }
   ========================================================= */
Sets.climb = (K, S, o) => {
  'use strict';
  const B = Sets.bag(K, S, 'golf'); if (!B) return null;
  const { T, C } = K, { n, half, LW, N, YT, ZT, FX, onHill } = o, r = Core.rng('hillSet' + n); let wind = null, bird = null;
  // مستطيل بلون واحد بصيغة القطع، لشريط لون اللاعب على قائمة الدرج
  const white = [7.5 / 8, 1.6 / 8], strip = (w, h, c) => { const g = new T.BufferGeometry(), k = new T.Color(c), a = (v, q) => new T.Float32BufferAttribute(v, q); g.setAttribute('position', a([-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], 3)); g.setAttribute('normal', a([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('color', a([...k.toArray(), ...k.toArray(), ...k.toArray(), ...k.toArray()], 3)); g.setAttribute('uv', a([...white, ...white, ...white, ...white], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  return {
    B,
    // الدرج في شبكة واحدة: مساري أفتح، وشريط لون صاحبه كل أربع درجات
    stairs(PER, clip) {
      const L = [], M = (x, y, z, a = 1) => new T.Matrix4().makeScale(a, 1, 1).setPosition(x, y, z), w = LW - .3, rope = strip(.34, .02, C.tape); void rope;
      for (let i = -4; i <= N + PER + 1; i++) o.list.forEach((p, j) => { L.push({ g: B.geo('step', { wash: p.me ? (i & 1 ? '#FFF1C8' : '#FFE39E') : i & 1 ? '#F2DCC4' : '#DDBE9C' }), m: M(o.X(j), o.Y(i), o.Z(i), w) }); if (!(((i % PER) + PER) % PER)) L.push({ g: strip(w - .06, .24, p.col), m: M(o.X(j), o.Y(i) - .33, o.Z(i) + o.RUN / 2 + .045) }); });
      const m = Sets.far(K, B.Q, { fog: 1, clip: 1 }); m.color.set('#ffffff'); m.clippingPlanes = clip; const q = new T.Mesh(B.Q.merge(L), m), g = new T.Group(); q.castShadow = q.receiveShadow = true; g.add(q); return { g, tint: [m] };
    },
    hill() {
      for (let i = 0; i < 58; i++) { const s = i % 2 ? 1 : -1, x = s * (FX + 2.7 + r() * 17), z = -1.5 - r() * (-ZT - 3), h = onHill(z) - .1, k = i % 8; if (k < 3) B.put('tree', x + s, h, z, r() * 6, 1 + r() * .5); else if (k === 3) B.put('rock', x, h, z, r() * 6, .7 + r() * .6); else if (k === 4) B.put('crate', x, h - .1, z, r() * 1.2, [1.6, 1.25, 1.6]); else if (k === 5) B.put('bush', x, h, z, r() * 6, 1 + r() * .4); else B.put(i % 3 ? 'flo' : 'flo2', x, h, z, r() * 6, 1.7); }
      if (FX - 1.6 - half > .5) for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, z = -1.2 - i * 1.7; B.put(i % 3 ? 'flo' : 'flo2', s * (half + .15 + (FX - 1.7 - half) * .55), onHill(z), z, i, 1.35); }
      // صخور على حافتي الشلالين وعند مصبّهما، ورصيفان عائمان
      [-1, 1].forEach((s) => { for (let z = -.4; z > ZT; z -= 1.55) [-1, 1].forEach((e) => { if (e * s < 0 && FX - 1.6 - half < .5) return; B.put('rock', s * FX + e * (1.55 + r() * .15), onHill(z) - .12, z + r() * .5, r() * 6, .42 + r() * .22); }); [[-1.5, .9, .75], [1.5, .8, .7], [0, 1.4, .5]].forEach(([x, z, q], i) => B.put('rock', s * FX + x, -.3, z, i * 2, q)); });
      const dx = Math.max(half + 2.4, 4.6); [-1, 1].forEach((s) => { B.put('dock', s * (dx + 1.6), .28, 5.6, s * .06, 1); B.put('crate', s * (dx + 2.5), .44, 5.2, .3, .8); B.put('lily', s * (dx + 5.4), .02, 4.2, s, 1.3); B.put('lily', s * (dx + 8.4), .02, 6.4, s * 2, 1.1); B.put('reeds', s * (dx + 4.4), -.1, 8.4, s, 1.1); B.put('reeds', s * (dx + 9.6), -.1, 1.3, s, 1.2); }); for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 4.4 + r(); if (Math.abs(x) > dx + 3) B.put(i % 3 ? 'bush' : 'tree', x, .12, 11 + r() * 3, r() * 6, 1.1 + r() * .3); }
      // القمة: كراتين وشجر ورايات بين نخلتين
      for (let i = -3; i <= 3; i++) if (i) B.put('crate', i * 2.9, YT, ZT - 6 - Math.abs(i) % 2 * .5, (i % 3) * .12, i % 2 ? [2.2, 1.3, 1.9] : [2.1, 1.8, 2]); B.put('crate', 5.9, YT + 1.8, ZT - 6, .3, 1.3); [[-13, 5, 1.7], [-9.5, 9, 2], [-4.5, 10.5, 1.8], [1, 11, 2.1], [6, 10, 1.7], [10.5, 8.5, 2], [14.5, 5, 1.6], [-19, 7, 2], [20, 8, 2.1]].forEach(([x, z, q], i) => B.put('tree', x, YT, ZT - z, i, q * .84)); const px = Math.max(half + 1.2, 4.4); [-1, 1].forEach((s) => B.put('palm', s * px, YT - .1, ZT - 2.6, s, .82)); B.done();
      wind = Sets.cloth(K, S, [...Sets.rope([-px + .2, YT + 3.5, ZT - 2.6], [px - .2, YT + 3.5, ZT - 2.6], { n: Math.round(px * 1.8), sag: .7, s: .66 }), { k: 'cut', o: [.06, YT + 5.3, ZT - 5.4], u: [1, 0, .15], w: 2.6, h: 1.5, c: [C.red], a: .2 }], { shadow: false });
      bird = Sets.birds(K, S, [{ x: -5, y: YT + 5, z: ZT - 4, r: 6, s: .9, v: .45 }, { x: 6, y: YT * .5 + 6, z: ZT * .5, r: 7, s: .8, v: .4 }], { tip: '#8C8F98' });
    },
    pole(put, x, h, z) { put(K.cyl(.09, .11, 5.4, C.cream, 8), x, h + 2.7, z); put(K.ball(.2, C.yel, .05), x, h + 5.5, z); },
    // يتشبّث بحبلي الجانبين: يداه مفرودتان تتبادلان المسك، وجسمه يميل مع كل درجة
    cling(h, t, up) { if (K.still) return; const p = h.parts, k = up ? 1 : .35, s = Math.sin(t * (up ? 13 : 3.2)); p.al.rotation.z = -1.35 - s * .45 * k; p.ar.rotation.z = 1.35 - s * .45 * k; p.al.rotation.x = p.ar.rotation.x = -.35; p.up.rotation.z += s * .09 * k; p.up.rotation.x += up ? .1 : .03; },
    boat: () => { const g = new T.Group(), m = B.mesh('boat'), d = B.mesh('duck'); g.add(m); d.scale.setScalar(.62); d.position.set(-2.4, -.05, .5); g.add(d); return g; },
    tick(t) { wind.tick(t); bird.tick(t); }
  };
};
