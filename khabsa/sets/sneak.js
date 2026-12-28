/* =========================================================
   خبصة | مشهد «لا يشوفك»: حارة من جدة التاريخية، وحارس الروشن الكرتوني
   Sets.guard(K, B) → الحارس: كرتونة كبيرة غضبانة. g.look(x, y, انفتاح العين)، g.fume(قوة الغضب، t)
   Sets.sneakSign(K, house, y) → house.sign(الحال، t): فانوسان (أخضر نايم، أصفر صحى، أحمر يشوف) وشخيره وعيونه من ورا الخشب
   Sets.sneak(S, K, B, o) → يبني الحارة ويرجع { house, tick }. وإن كانت B فارغة فالحارة القديمة في games/sneak.js
   ========================================================= */
window.Sets = window.Sets || {};
(() => {
  'use strict';
  const disc = (K, r, c, z = 0, s = 24) => { const m = new K.T.Mesh(new K.T.CircleGeometry(r, s), K.flat(c)); m.position.z = z; return m; };
  Sets.guard = (K, B) => {
    const { T, C, at, box, group, flat } = K, g = new T.Group();
    if (B) g.add(B.one('krt')); else g.add(K.bake(group(box(2.1, 1.5, 1.15, C.kraft), at(box(.42, .36, .02, C.tape, 0), 0, .56, .585))));
    const flaps = [1, -1].map((s) => { const f = B ? B.one('lsn') : K.bake(group(at(box(.84, .07, 1.08, C.light, .05), .42, 0, 0))), p = group(group(f)); if (s < 0) p.children[0].rotation.y = Math.PI; at(p, s * 1.02, .76, 0); g.add(p); return p; });
    [-1, 1].forEach((s) => { const h = B ? B.one('kff') : K.bake(group(box(.5, .34, .56, C.kraft, .05))); at(h, s * .92, -.84, .62); h.rotation.z = s * -.1; g.add(h); });
    // الوجه: عينان وحاجبان وفم معقود. الوجه على الكرتون فقط
    const F = group(); F.position.z = .59; g.add(F); const white = group(), pup = group(); [-1, 1].forEach((s) => { white.add(at(disc(K, .36, C.ink), s * .43, 0, 0), at(disc(K, .3, '#FFFFFF'), s * .43, 0, .008)); pup.add(at(disc(K, .135, C.ink), s * .43, 0, .016), at(disc(K, .045, '#FFFFFF'), s * .43 + .05, .05, .022)); });
    const W = K.bake(white), P = K.bake(pup); [W, P].forEach((q) => { q.position.y = .1; F.add(q); }); const brow = [-1, 1].map((s) => { const e = box(.66, .17, .1, C.ink, 0); at(e, s * .44, .44, .05); F.add(e); return e; });
    const mouth = new T.Mesh(new T.TorusGeometry(.25, .055, 6, 14, Math.PI * .86), flat(C.ink)); mouth.rotation.z = Math.PI * .07; at(mouth, 0, -.55, .02); F.add(mouth);
    g.look = (x, y, sq) => { P.position.set(x * .12, .1 + y * .12, 0); W.scale.y = P.scale.y = .72 + .28 * sq; brow.forEach((e, i) => { e.position.y = .19 + .23 * sq; e.rotation.z = (i ? 1 : -1) * (.34 + .16 * (1 - sq)); }); mouth.scale.set(1 + .25 * (1 - sq), 1, 1); };
    g.fume = (k, t) => flaps.forEach((p, i) => { p.rotation.z = (i ? -1 : 1) * (.15 + k * .75 + (K.still ? 0 : Math.sin(t * 21 + i * 2) * .14 * k)); });
    g.look(0, -.5, 1); g.fume(0, 0); return g;
  };
  Sets.sneakSign = (K, house, y) => {
    const { T, C, at } = K, RGB = { eat: '#86E268', wait: '#86E268', tell: '#FFC22E', look: '#FF4A36' }, col = new T.Color(), bulbM = new T.MeshBasicMaterial({ color: RGB.eat }), lamps = [-1, 1].map((s) => { const m = new T.Mesh(new T.SphereGeometry(.2, 12, 9), bulbM), g = K.glow(1.9, RGB.eat, .75); at(m, s * 2.12, y - 2.06, 1.12); at(g, s * 2.12, y - 2.06, 1.25); house.add(m, g); return g; });
    const cage = K.bake(K.group(...[-1, 1].flatMap((s) => [at(K.cyl(.26, .1, .16, '#C98B2E', 8, .04), s * 2.12, y - 1.78, 1.12), at(K.cyl(.1, .22, .1, '#C98B2E', 8, .04), s * 2.12, y - 2.31, 1.12), at(K.box(.03, .3, .03, C.ink, 0), s * 2.12, y - 1.6, 1.12), at(K.box(.7, .1, .1, '#6B4326', .03), s * 1.95, y - 1.44, 1.05)]))); house.add(cage);
    const word = (s, c) => { const t = K.canvasTex(192, 128, (x) => { x.font = '400 86px Lalezar,Tahoma,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.lineJoin = 'round'; x.strokeStyle = C.ink; x.lineWidth = 15; x.strokeText(s, 96, 68); x.fillStyle = c; x.fillText(s, 96, 68); }), m = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); m.visible = false; m.scale.set(1.5, 1, 1); house.add(m); return m; }, zz = word('خخخ', '#BFE9FA'), hm = word('هاه؟', C.yel);
    // عيونه تلمع من ورا خشب الروشن وهو صاحي
    const eyes = K.bake(K.group(...[-1, 1].flatMap((s) => [at(disc(K, .25, C.ink), s * .36, 0, 0), at(disc(K, .2, '#FFF3B0'), s * .36, 0, .01), at(disc(K, .085, C.ink), s * .36, -.04, .02)]))); at(eyes, 0, y + .32, 1.02); eyes.visible = false; house.add(eyes);
    house.sign = (ph, t, sh, o) => { const q = K.still ? 0 : t, k = ph === 'tell' ? (Math.sin(q * 26) > -.2 ? 1 : .35) : 1; bulbM.color.copy(col.set(RGB[ph])).multiplyScalar(.55 + .45 * k); lamps.forEach((g) => { g.material.color.copy(col); g.material.opacity = (ph === 'look' ? .95 : ph === 'tell' ? .85 : .5) * k; g.scale.setScalar(ph === 'look' ? 2.7 : ph === 'tell' ? 2.3 : 1.7); });
      const nap = ph === 'eat' || ph === 'wait', u = (q * .5) % 1; zz.visible = nap && o < .1; zz.position.set(1.0 + u * .7 + Math.sin(u * 6) * .1, y + .75 + u * 1.25, 1.5); const z = (.55 + u * .65); zz.scale.set(1.5 * z, z, 1); zz.material.opacity = K.still ? .9 : Math.min(1, u * 5, (1 - u) * 3);
      hm.visible = ph === 'tell'; hm.position.set(2.3, y + .75 + Math.abs(Math.sin(q * 9)) * .12, 1.5); eyes.visible = ph === 'tell' && o < .15; eyes.scale.y = sh > .5 && Math.sin(q * 11) > .92 ? .12 : 1; };
    house.sign('wait', 0, 0, 0);
  };
  Sets.sneakHouse = (K, B) => { // بيت الروشن من بلندر، بالدوال نفسها التي في البيت القديم
    const { T, at } = K, g = new T.Group(), y = 5.7; g.add(B.one('bayt')); const leaf = [-1, 1].map((q) => { const p = new T.Group(), l = B.one('leaf'); if (q > 0) l.scale.x = -1; p.add(l); at(p, q * 1.44, y - .02, .84); g.add(p); return p; }), cat = Sets.guard(K, B); g.add(cat);
    g.pose = (t, o, k, sh, lk) => { leaf.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * o * 2.35 + (sh ? Math.sin(t * 46 + i * 2) * .07 * sh : 0); }); cat.visible = o > .04; cat.position.set(0, y - .22 - (1 - k) * .55 + k * .1, .02 + k * 1.42); const b = Math.sin(Math.min(1, k) * Math.PI) * .12; cat.scale.set(.86 + k * .42 - b, .86 + k * .42 + b, .86 + k * .42); cat.rotation.set(.2 * k, lk * .3, K.still ? 0 : Math.sin(t * 9) * .02 * k); cat.fume(k, t); };
    g.eyeY = y; g.cat = cat; Sets.sneakSign(K, g, y); return g;
  };
  Sets.sneak = (S, K, B, o) => {
    const { T, C } = K, { HZ, W2, half, two, nf, n, LW, YB, ZB } = o, r = Core.rng('hara'), put = B.put;
    // أرض الحارة: بلاط حجري مرصوف بحواف ومجرى، منقوش
    const fl = S.add(Rkn.floor(K, 42, 40, 1024, (x) => { x.fillStyle = '#D3BF98'; x.fillRect(0, 0, 1024, 1024); const c = ['#EFE1C2', '#E6D5B0', '#EADABA', '#E2CFA8', '#F2E8CE']; for (let j = 0; j < 12; j++) { const h = 1024 / 12; let a = -(j % 2) * 40 - r() * 30; while (a < 1024) { const w = 66 + r() * 74, y = j * h; x.fillStyle = c[r() * 5 | 0]; x.beginPath(); x.roundRect(a + 4, y + 4, w - 8, h - 8, 12); x.fill(); x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.roundRect(a + 7, y + 6, w - 16, 9, 5); x.fill(); x.fillStyle = 'rgba(120,88,50,.14)'; x.beginPath(); x.roundRect(a + 6, y + h - 18, w - 12, 12, 6); x.fill(); a += w; } } }, { sq: 1, rep: [4, 4], warm: 4, k: .5 })); fl.position.set(0, .015, 5);
    // البحر: يفتح عند الرصيف، وخطوط زبد
    const sea = new T.Mesh(new T.PlaneGeometry(200, 90), K.wet(new T.MeshBasicMaterial({ map: K.canvasTex(8, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#2C93C9'); g.addColorStop(.72, '#38ACD6'); g.addColorStop(.95, '#6FD3E4'); g.addColorStop(1, '#A6ECF0'); x.fillStyle = g; x.fillRect(0, 0, 8, 256); }) }))); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .03, HZ - 54); S.add(sea);
    for (let i = -5; i <= 5; i++) put('quay', i * 6, 0, HZ - 9.2, 0, 1, { far: 1 });
    // بيوت الجيران
    put('dar0', -8.5, 0, HZ + 1.3, .16); put('dar0', 8.6, 0, HZ + 1.1, -.16, [1, .86, 1], { paint: '#4FB8AB', tint: '#FFE9D2' }); put('dar2', -11.6, 0, HZ + 6.2, 1.1, [1.1, 1.09, 1]); put('dar0', 11.8, 0, HZ + 6, -1.1, [1.1, 1.16, 1]);
    put('dar2', 14.6, 0, HZ - 4.8, -.3, [.75, .74, .87], { far: 1, paint: '#C2574A' }); put('dar2', -15, 0, HZ - 4.8, .3, [.75, .65, .87], { far: 1, paint: '#4FB8AB' });
    put('habl', 2.9, 0, HZ + .9); put('habl', -2.9, 0, HZ + .5, Math.PI);
    [-1, 1].forEach((s) => { put('fan', s * (W2 + 1.5), 0, -2.4, s > 0 ? Math.PI : 0); put('brm', s * (W2 + 1.6), 0, HZ + 2.2); put('brm', s * (W2 + 2.5), 0, HZ + 2.7, 1, .9); }); put('zb0', -(W2 + .4), 0, HZ + 2.6, 0, 1.05); put('zb1', W2 + .3, 0, HZ + 2.3, 0, 1.05); put('bsta', W2 + 3.6, 0, HZ + 5.4, -.7, 1.1); put('bsta', -(W2 + 3.6), 0, HZ + 5.6, .7, 1.1, { tint: '#FFEFD8' });
    put('palm', -5.1, 0, HZ - 3.4, .4, [1.1, 1.14, 1.1], { wave: { a: .14, y0: 2.2 } }); put('palm', 5.3, 0, HZ - 4.4, 2, [1.05, .96, 1.05], { wave: { a: .14, y0: 2.2 } });
    // المجالس بسدو، ومصطبة الصف الثاني
    o.beans.forEach(({ x, y, z, k }) => put('mj' + k, x, y + .02, z - .1)); if (two) { const w = (n - nf) * LW + 2.2, m = Math.max(1, Math.round(w / 6)); for (let i = 0; i < m; i++) put('quay', -w / 2 + (i + .5) * w / m, 0, ZB + 3.0, 0, [w / m / 6, YB / .5, 1]); }
    B.done();
    const boats = [[-7.4, HZ - 15, .25, 1.35, 1.8, 1.5], [8.6, HZ - 22, Math.PI - .2, 1.0, 0, 0]].map(([x, z, ry, s]) => { const m = B.one('boat', { shadow: false }); m.position.set(x, -.2, z); m.rotation.y = ry; m.scale.setScalar(s); S.add(m); return m; });
    const house = Sets.sneakHouse(K, B); house.position.set(0, 0, HZ); S.add(house); const smoke = Rkn.steam(K, S, [{ x: -.75, y: house.eyeY + 1.1, z: HZ + 1.7, r: .26, h: 1.1, n: 4, v: .9, off: 1 }, { x: .75, y: house.eyeY + 1.1, z: HZ + 1.7, r: .26, h: 1.1, n: 4, v: .8, off: 1 }], { op: .7 });
    return { house, tick(t, ph) { const q = K.still ? 0 : Math.floor(t * 14) / 14; B.tick(t); boats[0].position.y = -.2 + Math.sin(q * 1.8) * .09; boats[0].rotation.z = Math.sin(q * 1.5) * .04; boats[1].position.x = 8.6 - (t * .25 % 6); boats[1].rotation.z = Math.sin(q * 1.3 + 1) * .03; if (smoke.list) { smoke.list.forEach((e) => { e.off = ph !== 'look'; }); smoke(t); } } };
  };
  // الصحن وأكله من بلندر: كل قطعة نداء رسم واحد
  Sets.sneakTray = (K, B, me) => { const g = new K.T.Group(), M = (id) => B.one(id); g.add(M(me ? 'shn1' : 'shn0')); const rg = K.group(M('rz')); rg.position.y = .13; g.add(rg); const it = [...Array(10)].map((_, i) => { const a = i / 10 * 6.283 + .3, m = M(['smb', 'tmr', 'tmt', 'smb', 'tmr'][i % 5]); K.at(m, Math.cos(a) * .72, .12, Math.sin(a) * .72, -a + 1.57); g.add(m); return m; }); return { g, rg, it }; };
})();
