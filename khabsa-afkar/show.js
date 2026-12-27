/* =========================================================
   خبصة | أفكار الجيل الجاي: مشغّل المشاهد القصيرة
   Show.reg('رقم', { T المدة، cut بدايات اللقطات، cam كاميرا كل لقطة، stage خيارات المشهد، build(P) → draw(t, i) أو { draw, late }، hand(t, P)، pops، cues })
   Show.open(field, id, { step(i), ready(), end() }) → { stop(), at(ثانية) }
   كل مشهد دالة من الوقت، فالثانية نفسها تعطي الصورة نفسها (اللقطات الثابتة تؤخذ من at).
   ========================================================= */
window.Core = window.Core || { rng(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; } };
window.Show = (() => {
  'use strict';
  const SC = {}, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, x) => a + (b - a) * x, PI = Math.PI;
  const EASE = { lin: (x) => x, io: (x) => x * x * (3 - 2 * x), out: (x) => 1 - (1 - x) ** 3, in: (x) => x ** 3, back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, boing: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 15)), hold: (x) => (x >= 1 ? 1 : 0) };
  // مفاتيح: k(t, [[0, 1], [2, 5, 'out']]) القيمة رقم أو مصفوفة، والتنعيم للوصول إلى المفتاح
  const k = (t, f) => { if (t <= f[0][0]) return f[0][1]; for (let i = 1; i < f.length; i++) if (t < f[i][0]) { const a = f[i - 1], b = f[i], x = EASE[b[2] || 'io']((t - a[0]) / (b[0] - a[0])); return Array.isArray(a[1]) ? a[1].map((v, j) => mix(v, b[1][j], x)) : mix(a[1], b[1], x); } return f[f.length - 1][1]; };
  const on = (t, a, b = 1e9) => t >= a && t < b, up = (t, a, d = .3, e = 'io') => EASE[e](cl((t - a) / d)), hop = (t, a, d, h) => (on(t, a, a + d) ? Math.sin((t - a) / d * PI) * h : 0);
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  let cur = null;

  function ctx(K, S) {
    const { T, C } = K, E = Land(K), fx = new T.Group(), men = [], bits = [], rnd = Core.rng('afkar'), hemi = S.scene.children.find((x) => x.isHemisphereLight);
    const place = (o, x = 0, y = 0, z = 0, ry = 0, s = 1) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); return o; };
    const P = { K, T, C, E, S, L: E.P, k, on, up, hop, cl, mix, rnd, hemi, PI, at: K.at, box: K.box, cyl: K.cyl, ball: K.ball, cone: K.cone, rbox: K.rbox, flat: K.flat, group: K.group, place,
      put: (o, ...a) => { fx.add(K.group(place(o, ...a))); return o; },            // ثابت يُدمج
      add: (o, ...a) => S.add(place(o, ...a)),                                       // متحرك
      dyn: (o, ...a) => S.add(place(K.group(K.bake(o)), ...a)),                      // قطعة مركّبة تتحرك كجسم واحد
      light(o) { if (o.hemi !== undefined) hemi.intensity = o.hemi; if (o.hc) hemi.color.set(o.hc); if (o.sun !== undefined) S.sun.intensity = o.sun; if (o.pos) S.sun.position.set(...o.pos); if (o.fog) { S.scene.fog.near = o.fog[0]; S.scene.fog.far = o.fog[1]; } if (o.clouds !== undefined) S.scene.children.forEach((x) => { if (x.material && x.material.uniforms && x.material.uniforms.uK) x.material.uniforms.uK.value = o.clouds; }); },
      man(av, o = {}) { const h = K.hero(av, o.o || {}), g = new T.Group(); g.add(h); place(h, 0, 0, 0, 0, o.s || 1); place(g, o.x, o.y, o.z, o.ry); S.add(g); if (o.name) { const l = K.label(o.name, { bg: o.me ? C.yel : C.cream, h: .5 }); l.position.y = (h.top || 2.2) * (o.s || 1) + .5; g.add(l); g.tag = l; } g.h = h; men.push(h); if (o.mood) h.mood(o.mood); if (o.anim) h.anim(o.anim);
        g.mood = (m) => { if (g._m !== m) { g._m = m; h.mood(m); } return g; }; g.anim = (a) => { h.anim(a); return g; }; g.to = (x, y, z, r) => { g.position.set(x, y, z); if (r !== undefined) g.rotation.y = r; return g; }; return g; },
      // قصاصات أو قطرات: دالة من الوقت. { t0, at, cols, n, pw القوة, g الجاذبية, size, dur, drop }
      burst(o) { const n = o.n || 18, geo = o.drop ? new T.SphereGeometry(.13, 8, 6) : new T.BoxGeometry(.26, .34, .05), m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: '#fff' }), n), R = Core.rng('b' + o.t0 + (o.at || []).join()), v = [], c = new T.Color(); m.frustumCulled = false; for (let i = 0; i < n; i++) { const a = R() * 6.283, q = (o.pw || 4) * (.35 + R() * .75), el = o.up || 1; v.push([Math.cos(a) * q, (o.pw || 4) * (.7 + R() * .9) * el, Math.sin(a) * q, R() * 6, .6 + R() * .6]); m.setColorAt(i, c.set(o.cols[i % o.cols.length])); } S.add(m); bits.push({ m, v, n, dur: 1.3, g: 11, size: 1, ...o }); return m; },
      tick(t) { men.forEach((h) => h.tick(t)); const M = new T.Matrix4(), Q = new T.Quaternion(), e = new T.Euler(), V = new T.Vector3(), Z = new T.Vector3(); bits.forEach((b) => { const u = t - b.t0; b.m.visible = u > 0 && u < b.dur; if (!b.m.visible) return; const at = typeof b.at === 'function' ? b.at() : b.at; b.v.forEach((v, i) => { const s = b.size * v[4] * Math.min(1, (b.dur - u) * 4) * Math.min(1, u * 14); e.set(v[3] + u * 6, v[3], u * 5); M.compose(V.set(at[0] + v[0] * u, Math.max(b.floor === undefined ? .06 : b.floor, at[1] + v[1] * u - b.g * u * u / 2), at[2] + v[2] * u), b.drop ? Q.identity() : Q.setFromEuler(e), Z.setScalar(s)); b.m.setMatrixAt(i, M); }); b.m.instanceMatrix.needsUpdate = true; }); },
      done() { S.add(K.bake(fx)); } };
    return P;
  }

  function open(field, id, o = {}) {
    if (cur) cur.stop(); const D = SC[id]; let live = true, S = null, P = null, frozen = null, t0 = 0, last = -1, step = -1, late = null, draw = null, seen = 0, warm = 0;
    const lay = document.createElement('div'), pops = document.createElement('div'), hand = document.createElement('div'); lay.className = 'layer'; pops.className = 'pops'; hand.className = 'hand'; hand.innerHTML = '<i></i>' + HAND; field.append(lay, pops, hand);
    const api = cur = { id, get ok() { return seen > 0; }, get T() { return D.T; }, cut: D.cut, at(t) { frozen = t; seen = 0; warm = 1; }, play() { frozen = null; t0 = performance.now(); }, stop() { if (!live) return; live = false; if (S) S.stop(); [lay, pops, hand].forEach((e) => e.remove()); if (cur === api) { cur = null; if (o.off) o.off(); } } };
    const L = (D.pops || []).map((p) => { const e = document.createElement('div'); e.className = 'say ' + (p.c || ''); e.textContent = p.s; e.hidden = true; pops.append(e); return { ...p, e }; });
    const spot = (a) => (a.length === 3 ? S.toScreen(...a) : a);
    function frame(t) {
      let i = 0; D.cut.forEach((c, j) => { if (t >= c) i = j; }); const c0 = D.cut[i], c1 = D.cut[i + 1] || D.T, u = cl((t - c0) / (c1 - c0)), c = typeof D.cam === 'function' ? D.cam(t, i, u) : D.cam[i], x = c.e ? EASE[c.e](u) : u, lp = (a, b) => (b ? a.map((v, j) => mix(v, b[j], x)) : a);
      const fov = mix(c.fov || 34, c.fov2 || c.fov || 34, x); if (S.cam.fov !== fov) { S.cam.fov = fov; S.cam.updateProjectionMatrix(); }
      draw(t, i, u); P.tick(t); if (late) late(t, i, u); let p = lp(c.p, c.p2), l = lp(c.l, c.l2); const sh = (D.shake || []).reduce((a, q) => a + (on(t, q[0], q[0] + .5) ? (q[1] || .2) * (1 - (t - q[0]) / .5) : 0), 0); if (sh) { p = [p[0] + Math.sin(t * 90) * sh, p[1] + Math.cos(t * 77) * sh, p[2]]; } S.look(p, l);
      L.forEach((q) => { const w = on(t, q.t[0], q.t[1]); q.e.hidden = !w; if (!w) return; const [a, b] = spot(typeof q.at === 'function' ? q.at(t, P) : q.at), z = EASE.back(cl((t - q.t[0]) / .22)) * cl((q.t[1] - t) / .12); q.e.style.left = cl(a, 4, 96) + '%'; q.e.style.top = b + '%'; q.e.style.transform = `translate(-50%,-50%) rotate(${q.r || 0}deg) scale(${z.toFixed(3)})`; });
      const h = D.hand && D.hand(t, P); hand.style.opacity = h ? (h.o === undefined ? 1 : h.o) : 0; if (h) { const [a, b] = spot(h.p); hand.style.left = a + '%'; hand.style.top = b + '%'; hand.classList.toggle('dn', !!h.d); }
      if (i !== step) { step = i; if (o.step) o.step(i); } if (o.bar) o.bar(i, u); return i;
    }
    Promise.all([W3.load(), document.fonts ? Promise.race([document.fonts.load('400 40px Lalezar', 'أنت'), new Promise((r) => setTimeout(r, 1500))]).catch(() => 0) : 0]).then(([K]) => { if (!live || !field.isConnected) return;
      const st = typeof D.stage === 'function' ? D.stage(Land(K)) : D.stage || {}; S = K.stage(lay, { fov: 34, reach: 16, ...st }); P = ctx(K, S); const r = D.build(P); if (typeof r === 'function') draw = r; else { draw = r.draw; late = r.late; } P.done(); api.P = P; t0 = performance.now();
      S.loop(() => { if (!live) return; if (!seen) t0 = performance.now(); let t = frozen === null ? (performance.now() - t0) / 1000 * (o.speed || 1) : frozen; if (frozen === null && t >= D.T) { t0 = performance.now(); last = -1; t = 0; if (o.end) o.end(); }
        if (warm) { warm = 0; for (let q = Math.max(0, t - 1.4); q < t; q += .05) { frame(q); S.scene.updateMatrixWorld(); } }
        frame(t); if (frozen === null) { (D.cues || []).forEach((q) => { if (q[0] > last && q[0] <= t && window.Snd) Snd.play(q[1], q[2] === undefined ? .7 : q[2], q[3] || 1); }); last = t; } seen++; if (seen === 2 && o.ready) o.ready(); });
    }).catch((e) => { console.warn('[khabsa] 3d', e && e.message); if (o.fail) o.fail(); });
    return api;
  }
  return { reg: (id, d) => { SC[id] = d; }, open, list: SC, k, EASE, get cur() { return cur; } };
})();
