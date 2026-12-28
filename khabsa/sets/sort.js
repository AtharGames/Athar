/* =========================================================
   خبصة | مشهد «خط الفرز»: مزرعة تمر بالأحساء تحت مظلة سعف وجبل القارة، من kits/half.py
   Sets.sort(S, K, B, { me, n, CX مكان الساقي، SHED مكان المظلة، SW عرضها، top ارتفاعها }) → { tick(t) }
   Sets.sortLine(K, B, g0, { main, bx, BW, len, Z1 }) هيكل السير وصندوقاه وحصير اللاعب: نداء رسم واحد لكل محطة
   ========================================================= */
window.Sets = window.Sets || {};
Sets.sort = (S, K, B, o) => {
  'use strict';
  const { put } = B, { me, n, CX, SHED, SW, top } = o, r = Core.rng('ahsa3');
  [-1, 1].forEach((s) => [-1, 1].forEach((e) => { for (let i = 0; i < 7; i++) put('sqy', s * CX + e * 1.02, 0, -13 + i * 3.9, 0, [1, 1, .98]); }));
  const near = [[-CX - 1.9, 1.2, 3.7], [CX + 2, .6, 3.9], [-CX - 2, -8.6, 4.5], [CX + 1.9, -10, 4.7], [-CX - 2.5, 4.8, 3.2], [CX + 2.5, 4.4, 3.3], [-CX + 1.5, SHED - 3.6, 5.6], [CX - 1.5, SHED - 3.4, 5.4]], far = [[-1.9, SHED - 4.8, 6.2], [2.2, SHED - 5.4, 6], [-CX - 4.6, -9, 5], [CX + 5.2, -11.4, 5], [-CX - 7.4, -6, 4.6], [CX + 8.4, -8, 4.6], [-CX - 8, 0, 4], [CX + 7.6, 1, 4.2], [-CX - 10, -11, 5.4], [CX + 11, -12, 5.6], [-6, SHED - 6, 6.4], [6.4, SHED - 6.6, 6.6], [-11, SHED - 5, 5.6], [11.4, SHED - 5, 5.8]]; if (!me) [-7, -3.6, .2, 3.9, 7.2].forEach((x, i) => far.push([x, SHED - 2.8 - (i % 2), 7.4 + (i % 2) * 1.3]));
  near.forEach(([x, z, h], i) => put('nkl0', x, 0, z, i * 1.1, [1.05, h / 4.4, 1.05], { wave: { a: .14, y0: 2.2 } })); far.forEach(([x, z, h], i) => put('nkl1', x, 0, z, i * 1.7, [1.1, h / 4.4, 1.1], { wave: { a: .16, y0: 2.2 } }));
  for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, x = s * (CX + 1.5 + r() * 8), z = 5.4 - r() * 16; put(i % 3 ? 'tuft' : 'flo', x, 0, z, r() * 6, i % 3 ? 1.5 + r() * .6 : 1.25); } for (let i = 0; i < 26; i++) { const x = (r() - .5) * (CX * 2 - 3), z = -4.4 + r() * 6; if (me ? Math.abs(Math.abs(x) - 2.75) < 1.3 && z > -.6 : z > -2) continue; put('tuft', x, 0, z, r() * 6, 1 + r() * .4, { tint: '#E6FFD0' }); }
  [-1, 1].forEach((s) => { put('tmr', s * (CX + 3.6), 0, me ? 3.4 : 2.6, s * .3, 1.1); put('khs', s * (CX - 1.6), 0, me ? 4.4 : 3.8, s, .8, { tint: '#FFE9CC' }); put('skh', s * (CX + 6.2), 0, -3.4, s, .7); put('fkh', s * (CX + 2.1), 0, -4.2, s * .4, .95, { red: '#7A3F1E' }); });
  // جبل القارة: كتل متدرّجة من الحجر الرملي الفاتح
  [[-17, 6, 1.5], [-13, 7, 1.3], [-8.6, 9, 1.25], [-4, 7.6, 1.2], [.6, 9.8, 1.35], [5.4, 8, 1.3], [9.8, 10, 1.3], [14.4, 7.4, 1.4], [19, 6, 1.6]].forEach(([x, h, w], i) => { put('jrf', x, 0, SHED - 9.6 - (i % 3) * 1.1, (i % 2 - .5) * .24, [w, h * .062, .9], { far: 1, tint: '#FFF3DC' }); put('jrf', x + 1.6, 0, SHED - 13 - (i % 2) * 1.4, (i % 3 - 1) * .2, [w * 1.1, h * .1, 1], { far: 1, tint: '#FFEBC8' }); });
  const m = Math.max(1, Math.round((SW + 1.2) / 3.2)), w = (SW + 1.2) / m; for (let i = 0; i < m; i++) put('mzl', (i - (m - 1) / 2) * w, 0, SHED, 0, [w / 3.2, top / 4.25, 1]);
  B.done(); const mote = Rkn.motes(K, S, { box: [-7, .8, -8, 7, 5, 3], n: 20, size: .12, op: .55, up: .02, color: '#FFF6C8' }); return { tick(t) { B.tick(t); mote(t); } };
};
Sets.sortLine = (K, B, g0, o) => { const { main, bx, BW, len, Z1 } = o, n = Math.max(1, Math.round(len / 2.4)), l = len / n; for (let i = 0; i < n; i++) B.put('syr', 0, 0, Z1 - l * (i + .5), 0, [BW / 1.7, 1, l / 2.4]); const s = main ? [1, 1, 1] : [1.05 / 1.9, .9 / 1.25, 1.1 / 1.8]; [-1, 1].forEach((k) => B.put('sdq', k * bx, 0, main ? .75 : 1.2, 0, s)); B.put('mdr', 0, 0, 3.05, 0, main ? [1, 1, 1] : [.86, 1, .86]); B.done(g0); };
