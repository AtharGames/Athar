/* نُقرة | العالم الأول: الدلم. مزارع وسواقٍ وأبراج الحمام
   at مكان الحفرة في العالم [x, y, z]، و rot دورانها بالدرجات. وكل ما بداخل build بإحداثيات الحفرة نفسها. */
(function () {
  'use strict';
  const C = typeof require === 'function' ? require('../course.js') : window.Course, W = typeof global !== 'undefined' && global.Worlds ? global.Worlds : window.Worlds;
  const { arc, circle, rect } = C, PI = 3.141592653589793;
  const holes = [];

  /* ١) بوابة الساقية: ثلاث بوابات خشب، واحدة مرفوعة فقط، وتتبدّل بعد كل ضربة.
     آمن: من البوابة المفتوحة. خطر: لوح القفز فوق الساقية، ومن قصّر طاح في الماء. */
  holes.push({ id: 'saqiya', name: 'بوابة الساقية', tip: 'البوابة المرفوعة تتبدّل بعد كل ضربة', par: 2, K: 3, at: [-3, -20.5, 0], rot: 90,
    build(b) {
      b.floor([[-1.3, -1], [1.3, -1], [1.3, 1.5, 'o'], [1.3, 3], [1.3, 5.7, 'o'], [-1.3, 5.7]], { tag: 'a' });
      b.floor([[-1.3, 5.7, 'o'], [1.3, 5.7], [1.3, 6.9, 'o'], [3.2, 6.9], [3.2, 11.4], [-1.3, 11.4]], { tag: 'b' });
      b.path([[1.3, 2.25, 0], [2.3, 2.25, 0, 0.75], [2.3, 3.4, 0.12], [2.3, 5, 0.56]], { w: 1.2, soft: 0.35, mat: 'wood', skin: 'plank' });
      b.pool(rect(1.6, 5.05, 4.4, 6.85), { z: -0.52, skin: 'canal' });
      const X = [-0.87, 0, 0.87], st = [[0, 0.72, 0], [0, 0, 0.72], [0.72, 0, 0]]; // أي بوابة مرفوعة في كل حالة
      X.forEach((x, i) => b.mover('gate' + i, { mov: [0, 0, 1], by: { st: [st[0][i], st[1][i], st[2][i]], d0: i * 6, dur: 54 } }, (m) => m.wall([[x - 0.37, 5.7], [x + 0.37, 5.7]], { h: 0.46, down: -0.02, t: 0.1, mat: 'dead', skin: 'gate' })));
      for (const x of [-0.435, 0.435]) b.box(x, 5.7, 0.09, 0.2, 0.9, { mat: 'wall', skin: 'gatepost' });
      b.tee(0, 0).cup(0.35, 10.1);
    } });

  /* ٢) الرشاش المحوري: صحن مزروع يلف سدس دورة بعد كل ضربة، وفيه ممر محصود سريع، وذراع الرشاش تدور فوقه طول الوقت.
     آمن: الحلقة الملساء حول الحقل. خطر: من وسط الحقل بين العجلات والممر مستقيم الآن، وبعد ضربتك يلف. */
  holes.push({ id: 'pivot', name: 'الرشاش المحوري', tip: 'الممر المحصود يلف بعد كل ضربة، والعجلات تدفع كرتك', par: 3, K: 3, at: [-20.5, -13.5, 0], rot: 0,
    build(b) {
      const r1 = 4.9, r0 = 3.55, th = 12, w = 0.8, h = Math.sqrt(r0 * r0 - w * w) - 0.012, a = Math.asin(w / r0) * 180 / PI;
      const ring = [...arc(0, 0, r1, -90 + th, 90 - th, 7), [1.05, 6.3], [-1.05, 6.3], ...arc(0, 0, r1, 90 + th, 270 - th, 7), [-1.05, -7.4], [1.05, -7.4]];
      b.floor(ring, { holes: [circle(0, 0, r0, 44)], tag: 'ring' });
      b.mover('plate', { axis: 'z', piv: [0, 0, 0], rot: { st: [0, PI / 3, -PI / 3] } }, (m) => { // الممر المحصود مستقيم في الحالة الأولى
        m.floor([[w, -h], [w, h], [-w, h], [-w, -h]], { wall: false, th: 0.3, skin: 'mown', tag: 'mown' });
        m.floor(arc(0, 0, r0 - 0.012, 90 + a, 270 - a, 7), { wall: false, th: 0.3, mat: 'slow', skin: 'crop', tag: 'crop' });
        m.floor(arc(0, 0, r0 - 0.012, -90 + a, 90 - a, 7), { wall: false, th: 0.3, mat: 'slow', skin: 'crop', tag: 'crop' });
      });
      b.mover('arm', { axis: 'z', piv: [0, 0, 0], rot: { spin: 1, per: 780, ph: 0.12 } }, (m) => { for (const r of [1.3, 2.5, 3.7]) m.post(r, 0, 0.16, 0.5, { mat: 'dead', skin: 'wheel' }); });
      b.post(0, 0, 0.22, 1.2, { mat: 'wall', skin: 'pivot' });
      b.tee(0, -6.6).cup(0, 5.6);
    } });

  /* ٣) أبراج القن: من الباب الصغير تدخل برجًا أوسع من داخله، تنزل على رفّه الحلزوني، وتطلع على السطح بين الأبراج.
     آمن: الباب (يُقفل كل ثالث ضربة). خطر: لوح القفز إلى الفتحة العليا، تطلعك جنب الحفرة، ومن أخطأها طاح في الحوض. */
  holes.push({ id: 'towers', name: 'أبراج القن', tip: 'الباب صغير، والعالم داخله كبير', par: 3, K: 3, at: [0, -10.2, 0], rot: 0, inner: true,
    build(b) {
      // الساحة، والباب في جدار المبنى عند y = 9.2
      b.floor([[-1.5, -1], [1.9, -1], [1.9, 7.3, 'o'], [0.35, 7.3], [0.35, 8.7, 'o'], [-1.05, 8.7], [-1.5, 8]], { tag: 'yard' });
      b.path([[0.76, 3.9, 0], [0.96, 5.4, 0.12], [1.16, 7, 0.7]], { w: 1, soft: 0.35, mat: 'wood', skin: 'plank' });
      b.pool(rect(0.4, 7.35, 3.2, 9.2), { z: -0.5, skin: 'trough' });
      b.wall([[-3, 9.28], [-0.72, 9.28]], { h: 3, art: false, mat: 'dead' }); b.wall([[0.02, 9.28], [1.02, 9.28]], { h: 3, art: false, mat: 'dead' }); b.wall([[1.92, 9.28], [4.4, 9.28]], { h: 3, art: false, mat: 'dead' });
      b.wall([[-0.72, 9.75], [1.92, 9.75]], { h: 3, art: false, mat: 'dead' }); b.block(rect(1.02, 9.2, 1.92, 9.7), 0.7, { z: -0.3, down: 0.4, mat: 'dead', flat: true, skin: 'none' }); b.block(rect(-0.72, 9.2, 0.02, 9.7), 0.4, { z: 0.75, down: 0, mat: 'dead', flat: true, skin: 'none' });
      b.mover('door', { mov: [0, 0, 1], by: { st: [0.72, 0.72, 0], dur: 40 } }, (m) => m.wall([[-0.72, 9.24], [0.02, 9.24]], { h: 0.66, down: 0, t: 0.1, mat: 'dead', skin: 'door' }));
      b.gate({ at: [-0.35, 9.42, 0.1], r: 0.3, out: [57.1, 0.2, 3.16], d: [-0.03, 1, 0], t: 70, v0: 3, v1: 4.4, name: 'in', area: [0, 1] });
      b.gate({ at: [1.47, 9.36, 0.74], r: 0.25, out: [-1.6, 11.9, 1.87], d: [-1, 0, 0], t: 46, k: 0.56, v0: 1.5, v1: 6, name: 'window' });
      // داخل البرج: مركزه (60, 0). رفّ حلزوني من z=3 إلى الأرض، والمخرج قرب نهايته
      const cx = 60, R0 = 3.05, w = 1.35, N = 46, a0 = 180, a1 = -200, z = (u) => 3.02 * (1 - u), at = (u, d) => { const q = (a0 + (a1 - a0) * u) / 180 * PI, r = R0 + d; return [cx + r * Math.cos(q), r * Math.sin(q)]; };
      b.patch((u, v) => [...at(u, (v - 0.5) * w), z(u) + (v - 0.5) * 0.1], N, 2, { th: 0.3, under: true, tag: 'ledge', skin: 'ledge', mat: 'wood' });
      b.wall(Array.from({ length: N + 1 }, (_, i) => [...at(i / N, w / 2 + 0.05), z(i / N) + 0.05]), { h: 0.7, t: 0.1, skin: 'niche', art: false });
      b.wall([[cx - R0 + w / 2, -0.12, 3.02], [cx - R0 - w / 2, -0.12, 3.02]], { h: 0.5, t: 0.1, art: false });
      b.floor(circle(cx, 0, 3.75, 44), { z: 0, wall: 0.6, skin: 'straw', tag: 'well', wskin: 'niche' });
      b.mover('beam', { mov: [1, 0, 0], by: { st: [0, -4.9, -4.9] } }, (m) => m.floor([[cx - 2.36, 0.34, 'o'], [cx - 2.36, -0.34], [cx + 2.3, -0.34, 'o'], [cx + 2.3, 0.34]], { z: { z: 2.52, gx: -0.13, gy: 0, x: cx - 2.36, y: 0 }, th: 0.14, under: true, wall: 0.12, mat: 'wood', skin: 'beam' }));
      b.gate({ at: [cx - 0.75, 3.4, 0.1], r: 0.5, out: [5.7, 11.9, 1.86], d: [-1, 0, 0], t: 60, v0: 2.8, v1: 4.6, name: 'out', area: [1, 0] });
      // السطح بين صفّي الأبراج
      b.floor([[-6.4, 11.05], [6.3, 11.05], [6.3, 12.75], [-6.4, 12.75]], { z: 1.75, tag: 'roof', skin: 'roof' });
      b.tee(0.25, 0).cup(-4.9, 11.9, 1.75);
    } });

  W.add({ id: 'dilam', name: 'الدلم', place: 'محافظة الدلم، جنوب الرياض', line: 'مزارع وسواقٍ، وأبراج الحمام المشهورة', holes });
})();
