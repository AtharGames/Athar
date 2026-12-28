/* =========================================================
   خبصة | مشهد «فيها ملح»: مجلس طين في أشيقر بجدار جص منقوش ووجار ودلال، من kits/salt.py
   Sets.salt(S, K, B, { BW جدار المجلس، CZ مركز الصينية، TR نصف قطرها، seats }) → { tray, pot, cup(), tick(t, مرحلة اللعب) }
   ========================================================= */
window.Sets = window.Sets || {};
Sets.salt = (S, K, B, o) => {
  'use strict';
  const { T, C } = K, { BW, CZ, TR, Q } = o, put = B.put, W0 = BW + .25;
  // السجادة: سدو أحمر بأشرطة معيّنات، وأهداب، على أرض طين
  const fl = S.add(Rkn.floor(K, 17, 17, 1024, (x, w) => { x.fillStyle = '#B9824C'; x.fillRect(0, 0, w, w); const a = 78, b = w - 78, d = b - a; x.strokeStyle = '#FFF0D2'; x.lineWidth = 6; for (let i = a; i < b; i += 19) { x.beginPath(); x.moveTo(i + 6, a - 32); x.lineTo(i + 6, a); x.moveTo(i + 6, b); x.lineTo(i + 6, b + 32); x.stroke(); }
    x.fillStyle = '#2B2118'; x.fillRect(a - 6, a - 6, d + 12, d + 12); x.fillStyle = '#B8352B'; x.fillRect(a, a, d, d); x.fillStyle = 'rgba(90,20,14,.16)'; for (let y = a; y < b; y += 8) x.fillRect(a, y, d, 3);
    const dark = { bg: '#2B2118', ink: '#1C1410', c1: '#FFF6E3', c2: '#F7C94B' }; Rkn.sadu(x, a, a, d, 104, 14, dark); Rkn.sadu(x, a, b - 104, d, 104, 14, dark); Rkn.sadu(x, a, a + 218, d, 84, 18, { bg: '#8E2C25' }); Rkn.sadu(x, a, b - 302, d, 84, 18, { bg: '#8E2C25' });
    [a + 160, b - 172].forEach((y) => { for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#F7C94B' : '#FFF6E3'; const c = a + (i + .5) * d / 26; x.beginPath(); x.moveTo(c - 9, y + 12); x.lineTo(c, y); x.lineTo(c + 9, y + 12); x.fill(); } }); }, { sq: 1, warm: 4, k: .35 })); fl.position.set(0, 0, .6);
  put('mjd', 0, 0, W0); put('bab', 2.9, 0, W0 + .05); put('wjr', -4.1, 0, W0); [-1, 1].forEach((s) => put('mjd', s * 8.05, 0, .1, -s * Math.PI / 2, [15 / 17, 1, 1]));
  [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) put('msn', s * 7.5, 0, -4.4 + i * 2.05, s > 0 ? 0 : Math.PI, 1, i % 2 ? { tint: '#FFE9C8' } : {}); put('fns', s * 6.6, 0, -5.9, s, 1.08); }); put('mbk', -1.1, 0, W0 + .9, .4, 1.15); put('dlh', 5.4, 0, W0 + 1.0, .5, .8); put('kob', 6.0, 0, W0 + 1.35, 0, .55); put('kob', 4.75, 0, W0 + 1.4, 0, .55);
  o.seats.forEach((p, i) => { const r = .95 * Q + .12; put('qad', p.x, 0, p.z, i, [r, .32, r], { tint: i % 2 ? '#BFE9DF' : '#FFE9B0' }); });
  B.done(); const back = new T.Mesh(new T.PlaneGeometry(60, 40), K.mat('#8A5B33')); back.position.set(0, 10, BW - 3); S.add(back); const under = new T.Mesh(new T.PlaneGeometry(60, 60), K.mat('#A8743F')); under.rotation.x = -Math.PI / 2; under.position.y = -.05; under.receiveShadow = true; S.add(under);
  const G = [[-6.6, 2.45, -5.5, 3.6], [6.6, 2.45, -5.5, 3.6], [-3.1, 1.25, W0 + 1.1, 3.2]].map(([x, y, z, d], i) => { const g = K.glow(d, i === 2 ? '#FF8A2C' : '#FFC24A', .6); g.position.set(x, y, z); S.add(g); return g; });
  // شمس العصر من النوافذ المثلثة، وهباء يطفو فيها
  Rkn.shafts(K, S, [-4.6, -1.54, 1.54, 4.6].map((x) => ({ a: [x, 6.5, W0 + .1], b: [x + 3.4, .2, W0 + 6.5], w0: .3, w1: 1.15 })), '#FFDf9C'.toUpperCase(), .2); const mote = Rkn.motes(K, S, { box: [-6, .6, W0 + .6, 6, 5.2, W0 + 7], n: 30, size: .13, op: .55, up: .018 });
  const steam = Rkn.steam(K, S, [{ x: -3.35, y: 2.0, z: W0 + .75, r: .13, h: 1.3, n: 4 }, { x: -2.8, y: 1.8, z: W0 + .9, r: .1, h: 1.1, n: 3 }, { x: -1.1, y: .85, z: W0 + .9, r: .12, h: 2.2, n: 6, v: .2 }, { x: 0, y: 1.35, z: CZ, r: .15, h: 1.5, n: 5 }], { op: .3 });
  const tray = B.one('snp'); tray.scale.set(TR, 1, TR); tray.position.y = .04; const pot = B.one('brd');
  return { tray, pot, cup: () => B.one('kob'), tick(t) { B.tick(t); mote(t); steam(t); if (!K.still) { const q = Math.floor(t * 12) / 12; G.forEach((g, i) => { g.material.opacity = (i === 2 ? .55 : .5) + .09 * Math.sin(q * (i === 2 ? 11 : 6) + i * 2); }); } } };
};
