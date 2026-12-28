/* =========================================================
   خبصة | مشهد «مرّرها»: حديقة بجسور خشب ونافورة وشجر وزهور، من kits/pass.py
   Sets.pass(S, K, B, { L خريطة الجولة، AX, AZ, POW حدّ الساحة، RW عرض النهر، edge }) → { tick(t) }
   الكراتين والصخور والجسور بمواضعها ومقاساتها من L، فلا يتغير التصادم.
   ========================================================= */
window.Sets = window.Sets || {};
Sets.pass = (S, K, B, o) => {
  'use strict';
  const { put } = B, { C } = K, { L, AX, AZ, POW, RW, edge } = o, r = Core.rng('garden' + L.box.length + L.zr(1)), wet = (x, z, m) => Math.abs(L.gap(x, z)) < RW / 2 + m, TAPE = (c) => ({ red: c < .3 ? '#E8453A' : c < .5 ? C.yel : c < .75 ? '#F2E3B6' : '#4DB2E3' });
  L.bridge.forEach((b) => { const c = Math.cos(b.a), n = Math.sin(b.a), at = (u, v) => [b.x + u * c + v * n, b.z - u * n + v * c], l = b.h * 2 + .2; put('jsr', b.x, 0, b.z, b.a, [b.w / 1.15, 1, l]); [-1, 1].forEach((s) => { [-.5, .5].forEach((h) => { const [x, z] = at(s * b.w, h * b.h); put('drb', x, 0, z, b.a, [1, 1, b.h]); }); [-1, 0, 1].forEach((k) => { const [x, z] = at(s * b.w, k * b.h); put('qym', x, 0, z, b.a, k ? 1 : .94); }); }); });
  L.box.forEach((b) => { put('krt', b.x, 0, b.z, b.a, [b.w, b.h, b.d], TAPE(b.c)); if (b.c > .72) put('krt', b.x - .2, b.h, b.z, b.a + .5, [.8, .6, .7], TAPE(b.c * .5)); });
  L.stone.forEach((b, i) => put('skh', b.x, 0, b.z, i * 2, [b.q, b.q * .92, b.q]));
  for (let i = 0, k = 40; i < k; i++) { const a = i / k * 6.2832, c = Math.cos(a), s = Math.sin(a), q = Math.pow(Math.pow(Math.abs(c), POW) + Math.pow(Math.abs(s), POW), -1 / POW), x = c * q * (AX + .72), z = s * q * (AZ + .72); if (wet(x, z, .62)) continue; const m = .5 + r() * .2; put(i % 5 === 1 || i % 7 === 3 ? 'shz' : 'shj', x, -.06, z, i * 1.3, [m * 1.06, m * .95, m * 1.06], { tint: i % 3 ? '#FFFFFF' : '#E9FFC9' }); }
  [[-8.6, -9.6, 1.25], [8.7, -9.2, 1.35], [-3.9, -12.4, 1.3], [3.9, -12.6, 1.45], [-9.1, -5, 1], [9.2, -4, .95], [-9.2, 5, 1], [9.2, 5.6, 1.05], [-8.2, 10.2, 1], [8.4, 10.4, .95]].forEach(([x, z, q], i) => { if (!wet(x, z, .9)) put('shr0', x, 0, z, i * 1.7, q * 1.12, { wave: { a: .09, y0: 1 }, tint: i % 3 ? '#FFFFFF' : '#F0FFD2' }); });
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, near = i < 18, x = s * (near ? 11.6 + r() * 8 : 20 + r() * 20), z = near ? -13 + (i >> 1) * 3 + r() * 1.6 : -17 + r() * 34; if (!wet(x, z, 1.3)) put(near ? 'shr0' : 'shr1', x, 0, z, i, near ? 1.15 + r() * .5 : 1.2 + r() * .6, { far: 1, tint: i % 3 ? '#FFFFFF' : '#E6FFC4' }); } for (let i = 0; i < 12; i++) put('shr0', -22 + i * 4 + r() * 2, 0, -16.6 - r() * 4, i, 1.3 + r() * .5, { far: 1, tint: '#DFF5C4' });
  // نافورة ومقعدان وأعمدة إنارة خلف الساحة
  const F = [0, -12.6, .92]; put('nfr', F[0], 0, F[1], 0, F[2]); [-1, 1].forEach((s) => { put('mqd', s * 6.3, 0, -11.2, -s * .25, 1.1); [[7.9, -7.6], [7.9, 8.2]].forEach(([x, z]) => { if (!wet(s * x, z, .7)) put('fan', s * x, 0, z, s, .95); }); }); put('krt', -1.9, 0, -10.7, .25, [1.1, .8, 1], TAPE(.1)); put('krt', -2.0, .8, -10.7, -.2, [.8, .6, .7], TAPE(.9)); put('krt', 2.2, 0, -10.6, -.3, [1.3, 1, 1.1], TAPE(.4));
  for (let i = 0; i < 70; i++) { const x = (r() - .5) * 13.4, z = (r() - .5) * 18; if (edge(x, z) > .84 || wet(x, z, .5) || L.hit(x, z, .3) || L.onBridge(x, z)) continue; put(i % 4 ? 'tuft' : 'flo' + (i >> 2) % 3, x, 0, z, r() * 6, i % 4 ? .85 + r() * .4 : .8 + r() * .25); }
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, x = s * (8.8 + r() * 9), z = -14 + r() * 28; if (!wet(x, z, .8)) put(['tuft', 'bush', 'tuft', 'flo0', 'tuft', 'flo2', 'flo1'][i % 7], x, 0, z, r() * 6, 1.1 + r() * .5); }
  B.done(); const water = window.Green && Green.water({ K, add: (m) => S.add(m) }, { discs: [{ x: F[0], z: F[1], r: 1.72 * F[2], y: .5 * F[2] }], jets: [{ x: F[0], z: F[1], y: 0, s: F[2], k: 'fount' }] }), mote = Rkn.motes(K, S, { glows: [[-7.9, 2.35, -7.6], [7.9, 2.35, -7.6]].filter(([x, , z]) => !wet(x, z, .7)).map((q) => [...q, 2]), box: [-7, .4, -10, 7, 3.6, 9], n: 28, size: .13, op: .6, up: .02, color: '#FFFBD0' });
  return { tick(t) { B.tick(t); mote(t); if (water) water(K.still ? 1 : t, S.cam, Math.PI); } };
};
