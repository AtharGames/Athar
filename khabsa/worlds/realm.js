/* =========================================================
   خبصة | محرّك العوالم الكبيرة: «حبشة» و«ثلج مويه»
   عالم واسع بكاميرا خلف اللاعب: الإبهام الأيسر يمشي، والأيمن يدير النظر، وزر الفعل على اليمين.
   اللعبة تعطي قواعدها (R) والمحرّك يتولى الخريطة والحركة والاصطدام والكاميرا والشبكة والآليين.
     m = { x, y (= z في المشهد), a الاتجاه, … ما تضيفه اللعبة }      w = سجل الأحداث بالتسلسل، أول كاتب يفوز
     f = النتيجة، يكتبها كل جهاز عن نفسه من السجل نفسه فتتفق الأجهزة
   ========================================================= */
window.Realm = (() => {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), pick = (a) => a[Math.random() * a.length | 0];
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const RAD = .62, LAG = 320;

  /* ---------- الخريطة: كائنات صلبة وتجزئة مكانية وطريق ----------
     M = { S نصف العالم, solid: [{x,z,r,h} دائرة | {x,z,w,d,h} مستطيل], … } */
  function index(M) {
    const C = 5, H = {}, k = (x, z) => Math.floor(x / C) + ',' + Math.floor(z / C);
    M.solid.forEach((o) => { const a = (o.r || o.w / 2) + 1.6, b = (o.r || o.d / 2) + 1.6; for (let i = Math.floor((o.x - a) / C); i <= Math.floor((o.x + a) / C); i++) for (let j = Math.floor((o.z - b) / C); j <= Math.floor((o.z + b) / C); j++) (H[i + ',' + j] = H[i + ',' + j] || []).push(o); });
    const none = []; M.near = (x, z) => H[k(x, z)] || none;
    // يخرج الجسم من كل ما يصدمه
    M.fix = (o, q = RAD) => { for (const s of M.near(o.x, o.z)) { if (s.r) { const x = o.x - s.x, z = o.z - s.z, d = Math.hypot(x, z) || .01, m = s.r + q; if (d < m) { o.x = s.x + x / d * m; o.z = s.z + z / d * m; } } else { const x = o.x - s.x, z = o.z - s.z, cx = cl(x, -s.w / 2, s.w / 2), cz = cl(z, -s.d / 2, s.d / 2), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d >= q) continue; if (d > .001) { o.x = s.x + cx + dx / d * q; o.z = s.z + cz + dz / d * q; } else if (s.w / 2 - Math.abs(x) < s.d / 2 - Math.abs(z)) o.x = s.x + (x < 0 ? -1 : 1) * (s.w / 2 + q); else o.z = s.z + (z < 0 ? -1 : 1) * (s.d / 2 + q); } } const L = M.S - q; o.x = cl(o.x, -L, L); o.z = cl(o.z, -L, L); };
    M.free = (x, z, q = RAD) => Math.abs(x) < M.S - q && Math.abs(z) < M.S - q && !M.near(x, z).some((s) => (s.r ? Math.hypot(x - s.x, z - s.z) < s.r + q : Math.hypot(Math.max(0, Math.abs(x - s.x) - s.w / 2), Math.max(0, Math.abs(z - s.z) - s.d / 2)) < q));
    M.tall = (x, y, z) => M.near(x, z).some((s) => (s.h || 1) > y && !(s.r < .5) && (s.r ? Math.hypot(x - s.x, z - s.z) < s.r + .15 : Math.abs(x - s.x) < s.w / 2 + .15 && Math.abs(z - s.z) < s.d / 2 + .15));
    // أقرب مكان فاضٍ (لبداية الجولة)
    M.clear = (o) => { M.fix(o); if (M.free(o.x, o.z)) return o; for (let q = .8; q < 9; q += .8) for (let i = 0; i < 12; i++) { const x = o.x + Math.sin(i * .5236) * q, z = o.z + Math.cos(i * .5236) * q; if (M.free(x, z)) { o.x = x; o.z = z; return o; } } return o; };
    // شبكة الطريق للآليين
    const U = M.cell || 1.5, G = Math.ceil(M.S * 2 / U), bad = new Uint8Array(G * G), px = (i) => (i + .5) * U - M.S, cell = (v) => cl(Math.floor((v + M.S) / U), 0, G - 1); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) bad[j * G + i] = M.free(px(i), px(j), M.cell ? .68 : .8) ? 0 : 1;
    const open = (x, z) => { let i = cell(x), j = cell(z); if (!bad[j * G + i]) return j * G + i; for (let r = 1; r < 6; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < G && v < G && !bad[v * G + u]) return v * G + u; } return j * G + i; };
    const g = new Float32Array(G * G), from = new Int32Array(G * G), seen = new Uint32Array(G * G); let run = 0;
    M.path = (x0, z0, x1, z1) => { // A* على الشبكة، ويرجع نقاطًا قليلة
      const s = open(x0, z0), e = open(x1, z1), ex = e % G, ey = e / G | 0, Q = [[0, s]]; run++; g[s] = 0; from[s] = -1; seen[s] = run; let n = 0;
      const push = (it) => { Q.push(it); let i = Q.length - 1; while (i) { const p = (i - 1) >> 1; if (Q[p][0] <= Q[i][0]) break; [Q[p], Q[i]] = [Q[i], Q[p]]; i = p; } }, pop = () => { const t = Q[0], l = Q.pop(); if (Q.length) { Q[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[i][0] <= Q[c][0]) break; [Q[i], Q[c]] = [Q[c], Q[i]]; i = c; } } return t; };
      while (Q.length && n++ < 14000) { const c = pop()[1]; if (c === e) break; const cx = c % G, cy = c / G | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b) continue; const u = cx + a, v = cy + b, k = v * G + u; if (u < 0 || v < 0 || u >= G || v >= G || bad[k] || (a && b && (bad[cy * G + u] || bad[v * G + cx]))) continue; const w = g[c] + (a && b ? 1.414 : 1); if (seen[k] === run && g[k] <= w) continue; seen[k] = run; g[k] = w; from[k] = c; push([w + Math.hypot(u - ex, v - ey), k]); } }
      if (seen[e] !== run) return [[x1, z1]]; const P = []; for (let c = e; c !== -1; c = from[c]) P.push([px(c % G), px(c / G | 0)]); P.reverse(); const out = []; for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], d = P[i + 1]; if ((b[0] - a[0]) * (d[1] - b[1]) !== (b[1] - a[1]) * (d[0] - b[0])) out.push(b); } out.push(M.free(x1, z1) ? [x1, z1] : P[P.length - 1]); return out; };
    return M;
  }

  /* ---------- الجسم ---------- */
  const body = (x, z, a = 0) => ({ x, z, a, vx: 0, vz: 0 });
  // ix, iz اتجاه العالم (طوله حتى 1)
  function walk(B, M, ix, iz, sp, dt) {
    const l = Math.hypot(ix, iz), k = l > 1 ? 1 / l : 1, e = 1 - Math.exp(-dt * 13); B.vx += (ix * k * sp - B.vx) * e; B.vz += (iz * k * sp - B.vz) * e;
    const n = Math.max(1, Math.ceil(Math.hypot(B.vx, B.vz) * dt / .4)); for (let i = 0; i < n; i++) { B.x += B.vx * dt / n; B.z += B.vz * dt / n; M.fix(B); }
    if (l > .1) B.a = wrap(B.a + wrap(Math.atan2(ix, iz) - B.a) * Math.min(1, dt * 14));
  }

  /* ---------- الآلي: يمشي إلى هدف عبر الطريق ---------- */
  function go(m, B, M, x, z, t) { // يرجع [ix, iz] أو null إذا وصل
    if (Math.hypot(x - B.x, z - B.z) < (m.stop || .9)) { m.way = null; return null; }
    if (!m.way || Math.hypot(m.gx - x, m.gz - z) > 2.5 || t > m.redo) { m.way = M.path(B.x, B.z, x, z); m.gx = x; m.gz = z; m.redo = t + 2600 + Math.random() * 1200; }
    while (m.way.length > 1 && Math.hypot(m.way[0][0] - B.x, m.way[0][1] - B.z) < 1.1) m.way.shift();
    const p = m.way[0], dx = p[0] - B.x, dz = p[1] - B.z, d = Math.hypot(dx, dz); if (d < .5 && m.way.length === 1) { m.way = null; return null; }
    if (Math.hypot(B.x - (m.ox || 0), B.z - (m.oz || 0)) > .5) { m.ox = B.x; m.oz = B.z; m.ot = t; } else if (t - (m.ot || t) > 900) { m.redo = 0; m.ot = t; const a = Math.random() * 6.28; return [Math.cos(a), Math.sin(a)]; }
    return [dx / d, dz / d];
  }

  /* ---------- المشهد ---------- */
  const CSS = `<style>
.field.big{position:absolute;inset:0;aspect-ratio:auto;border:0;box-shadow:none;cursor:default;background:#BFE8F7}
.big .wz{position:absolute;top:0;bottom:0;touch-action:none}.big .wz.l{left:0;width:58%}.big .wz.r{right:0;width:42%}
.big .pops{z-index:5}.big .say{font-size:clamp(24px,7.4vw,40px)}
.w-chip{position:absolute;z-index:4;top:calc(max(12px,env(safe-area-inset-top)) + 96px);left:50%;transform:translateX(-50%) rotate(-1deg);width:max-content;max-width:calc(100% - 206px);text-align:center;background:var(--cream);color:var(--ink);border:3px solid var(--ink);padding:1px 10px 6px;font:400 22px/1.2 Lalezar,Tahoma,sans-serif;pointer-events:none}.w-chip.red{background:#F0705A}.w-chip.blue{background:#8AD3F0}.w-chip.gold{background:var(--yel)}
.w-map{position:absolute;z-index:4;left:12px;top:calc(max(12px,env(safe-area-inset-top)) + 98px);width:86px;height:86px;border:3px solid var(--ink);background:#8CC25A;pointer-events:none}
.w-cnt{position:absolute;z-index:4;right:12px;top:calc(max(12px,env(safe-area-inset-top)) + 98px);display:grid;gap:5px;pointer-events:none;justify-items:end}.w-cnt span{display:flex;align-items:center;gap:6px;background:var(--cream);color:var(--ink);border:3px solid var(--ink);padding:0 9px 3px;font:400 20px/1.25 Lalezar,Tahoma,sans-serif}.w-cnt i{width:15px;height:15px;border-radius:50%;border:2.500px solid var(--ink)}
.w-ar{position:absolute;z-index:4;width:46px;height:46px;margin:-23px;pointer-events:none}.w-ar svg{width:100%;height:100%}
.w-skins{position:absolute;z-index:6;left:8px;right:8px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 2px);display:grid;grid-template-columns:repeat(5,1fr);gap:6px;background:var(--cream);border:4px solid var(--ink);padding:8px}.w-skins button{border:3px solid var(--ink);background:#CFE8A8;padding:0 0 3px;font-size:13px;line-height:1.3;color:var(--ink)}.w-skins button[aria-pressed=true]{background:var(--yel)}.w-skins img{display:block;width:100%;aspect-ratio:1.25;object-fit:contain}
.w-cover{position:absolute;inset:0;z-index:5;display:grid;place-content:center;justify-items:center;gap:10px;text-align:center;background:rgba(22,30,52,.94);color:var(--cream);pointer-events:none}.w-cover b{font:400 128px/1 Lalezar,Tahoma,sans-serif;color:var(--yel)}.w-cover h2{font-size:34px}
.big .act{right:16px;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 4px);width:102px}.big .act.two{right:130px;width:80px;font-size:17px}
.w-tip{position:absolute;z-index:4;left:50%;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 124px);transform:translateX(-50%);background:var(--ink);color:var(--cream);padding:4px 14px 7px;font-size:15px;white-space:nowrap;pointer-events:none}
body.tv .w-chip{top:130px;font-size:44px}body.tv .w-map{width:230px;height:230px;top:96px;left:28px}body.tv .w-cnt{top:28px;right:28px}body.tv .w-cnt span{font-size:36px}
</style>`;
  const ARROW = (c) => `<svg viewBox="0 0 46 46"><path d="M23 4 40 38 23 30 6 38Z" fill="${c}" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>`;

  /* view(host, K, E, M, o)  o: { theme, paint(x, X, Y, U) رسم الأرض, me } */
  function view(host, K, E, M, o) {
    host.innerHTML = `${CSS}<div class="field big"><div class="layer"></div><div class="wz l"></div><div class="wz r"></div><div class="pops"></div><div class="w-chip" role="status" hidden></div><canvas class="w-map" width="172" height="172"></canvas><div class="w-cnt"></div></div>`;
    const { T, C } = K, F = host.querySelector('.field'), q = (s) => F.querySelector(s), pops = q('.pops'), chip = q('.w-chip'), mapC = q('.w-map'), cnt = q('.w-cnt'), S = K.stage(q('.layer'), { theme: o.theme, fov: 54, reach: 26, groundY: -.05 }), still = K.still, add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 46; S.scene.fog.far = 96; S.cam.far = 130;
    // أرض العالم في خامة واحدة، ونسخة مصغّرة منها للخريطة
    const PX = 2048, W = M.S * 2 + 12, U = PX / W, X = (v) => (v + W / 2) * U, tex = K.canvasTex(PX, PX, (x) => { x.lineJoin = x.lineCap = 'round'; o.paint(x, X, U, W); }), gm = K.mat('#fff').gradientMap, land = new T.Mesh(new T.PlaneGeometry(W, W), K.naqsh(new T.MeshToonMaterial({ map: tex, gradientMap: gm }))); land.rotation.x = -Math.PI / 2; land.receiveShadow = true; add(land);
    const small = document.createElement('canvas'); small.width = small.height = 172; small.getContext('2d').drawImage(tex.image, 0, 0, 172, 172); (o.marks || (() => {}))(small.getContext('2d'), (v) => (v + W / 2) / W * 172, 172 / W);
    /* نسخ كثيرة من قطعة واحدة، ولا يُرسم إلا القريب أمام الكاميرا. cut للأشجار: مربع المسافة التي تختفي دونها */
    const sets = [], M4 = new T.Matrix4(), QN = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P3 = new T.Vector3(), S3 = new T.Vector3();
    function many(build, list, far = 62, cut = 0) { if (!list.length) return; const b = K.bake(K.lod(build)), ms = b.children.map((m) => { const i = new T.InstancedMesh(m.geometry, m.material, list.length); i.castShadow = m.castShadow; i.receiveShadow = m.receiveShadow; i.frustumCulled = false; i.count = 0; m.updateMatrix(); i.userData.base = m.matrix.clone(); return add(i); }); const L = list.map((p) => { QN.setFromAxisAngle(UP, p.ry || 0); const s = p.s || 1; return { x: p.x, z: p.z, q: 1, m: new T.Matrix4().compose(P3.set(p.x, p.y || 0, p.z), QN, S3.set(s, s * (p.sy || 1), s)) }; }); sets.push({ ms, L, far, cut }); return sets[sets.length - 1]; }
    /* قطع بلندر (kit.js): levels نسخ القطعة من القريب إلى البعيد [[هندسة, حتى أي مسافة], …]، ولكل نسخة نداء رسم واحد مع حدّها.
       list: { x, z, y, ry, s: [عرض, ارتفاع, عمق], c لون يلوّنها }   r نصف قطر القطعة مع ظلها، وبه يُستبعد ما هو خارج الشاشة   flat بلا ظل (عشب وزهور)
       ظل القريب ترميه نسخته البعيدة: تُلحق نسخ القريب بآخر قائمة البعيد، ويزيد عددها أثناء رسم الظل فقط */
    function kits(mat, levels, list, { far = 62, cut = 0, r = 3, flat = 0 } = {}) { if (!list.length) return; const near = W3.low ? .55 : 1, lv = levels.map(([g, to], k) => { const i = new T.InstancedMesh(g, mat, list.length); i.castShadow = !flat; i.receiveShadow = true; i.frustumCulled = false; i.count = 0; if (list[0].c) i.setColorAt(0, list[0].c); return { m: add(i), to: k === levels.length - 1 ? 1e9 : (to * near) ** 2, n: 0 }; }), Z = lv[lv.length - 1]; if (lv.length > 1) { lv.forEach((l) => { l.m.castShadow = l === Z; }); Z.m.onBeforeShadow = () => { Z.m.count = Z.all; }; Z.m.onAfterShadow = () => { Z.m.count = Z.n; }; }
      const L = list.map((p) => { const s = p.s || [1, 1, 1]; QN.setFromAxisAngle(UP, p.ry || 0); return { x: p.x, z: p.z, q: 1, c: p.c, k: Math.max(...s), m: new T.Matrix4().compose(P3.set(p.x, p.y || 0, p.z), QN, S3.set(...s)) }; }); sets.push({ lv, L, far, cut, r }); }
    const drawKit = (s) => { const x = cullX, z = cullZ, fx = Math.sin(cullA), fz = Math.cos(cullA), H = cam.D + 2, w = Math.tan(Math.atan(Math.tan(S.cam.fov * Math.PI / 360) * Math.max(S.cam.aspect, S.el.clientWidth / (S.el.clientHeight || 1))) + .16), Z = s.lv[s.lv.length - 1], sh = []; s.lv.forEach((l) => { l.n = 0; });
      s.L.forEach((p) => { const dx = p.x - x, dz = p.z - z, d = dx * dx + dz * dz; if (d > s.far * s.far || d < s.cut) return; const e = s.r * p.k + 2.6, u = dx * fx + dz * fz; if (d > (9 + e) ** 2 && (u < -e || Math.abs(dx * fz - dz * fx) > Math.hypot(Math.max(u, 0), H) * w + e)) return;
        const l = s.lv.find((o) => d < o.to); M4.copy(p.m); if (p.q < 1) M4.multiply(M5.makeScale(p.q, p.q, p.q)); if (p.c) l.m.setColorAt(l.n, p.c); l.m.setMatrixAt(l.n++, M4); if (l !== Z) sh.push(M4.clone()); });
      Z.all = Z.n; sh.forEach((m) => Z.m.setMatrixAt(Z.all++, m));
      s.lv.forEach((l) => { l.m.count = l.n; l.m.visible = (l === Z ? Z.all : l.n) > 0; l.m.instanceMatrix.needsUpdate = true; if (l.m.instanceColor) l.m.instanceColor.needsUpdate = true; }); };
    let cullX = 1e9, cullZ = 0, cullA = 9; const M5 = new T.Matrix4(), draw = (s) => { if (s.lv) return drawKit(s); const x = cullX, z = cullZ, fx = Math.sin(cullA), fz = Math.cos(cullA), f = s.far * s.far; let n = 0; s.L.forEach((p) => { const dx = p.x - x, dz = p.z - z, d = dx * dx + dz * dz; if (d > f || d < s.cut) return; if (d > 110) { const u = dx * fx + dz * fz; if (u < 0 || u * u < d * .3) return; } s.ms.forEach((m) => { M4.copy(p.m); if (p.q < 1) M4.multiply(M5.makeScale(p.q, p.q, p.q)); m.setMatrixAt(n, M4.multiply(m.userData.base)); }); n++; }); s.ms.forEach((m) => { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }); };
    const cull = (x, z, a) => { if (Math.hypot(x - cullX, z - cullZ) < 2.5 && Math.abs(wrap(a - cullA)) < .14) return; cullX = x; cullZ = z; cullA = a; sets.forEach(draw); };
    // الشجرة التي بين الكاميرا واللاعب تصغر حتى يبان، ثم ترجع لحجمها (للقطع التي لها cut)
    // veil: لوحة أو سقف يختفي إذا صار بين الكاميرا واللاعب
    const veils = [], veil = (o, x, z, w = 3) => { veils.push([o, x, z, w]); return o; };
    const trim = (x, z, px, pz, dt) => { const L = Math.hypot(px - x, pz - z) || 1, fx = (px - x) / L, fz = (pz - z) / L; veils.forEach(([o, a, b, w]) => { const dx = a - x, dz = b - z, u = dx * fx + dz * fz; o.visible = !(u > -3 && u < L + 1 && Math.abs(dx * fz - dz * fx) < w); }); sets.forEach((s) => { if (!s.cut) return; let c = 0; s.L.forEach((p) => { const dx = p.x - x, dz = p.z - z, u = dx * fx + dz * fz, t = u > L - 9 && u < L - .3 && Math.abs(dx * fz - dz * fx) < 2.3 ? .3 : 1; if (p.q !== t) { p.q = still || Math.abs(t - p.q) < dt * 5 ? t : p.q + Math.sign(t - p.q) * dt * 5; c = 1; } }); if (c) draw(s); }); };

    /* الكاميرا خلف اللاعب: إذا سدّها جدار ارتفعت فوقه، وإن لم يكفِ اقتربت */
    const cam = { yaw: o.yaw || 0, pitch: .46, d: 14, x: 0, z: 0, h: 1.7, D: o.dist || 11, hold: 0, q: 0 }, eye = new T.Vector3();
    const reach = (p, bx, bz) => { const cp = Math.cos(p), sp = Math.sin(p); let d = 1.6; while (d < cam.D && !M.tall(cam.x + bx * cp * (d + .5), cam.h * .45 + sp * (d + .5), cam.z + bz * cp * (d + .5))) d += .5; return Math.min(cam.D, d); };
    function follow(x, z, dt, snap) { const e = snap ? 1 : 1 - Math.exp(-dt * 12); cam.x += (x - cam.x) * e; cam.z += (z - cam.z) * e; const bx = -Math.sin(cam.yaw), bz = -Math.cos(cam.yaw), need = cam.D * .55; let p = cam.pitch, d = reach(p, bx, bz), bp = p, bd = d; while (bd < need && p < 1.5) { p = Math.min(1.5, p + .13); d = reach(p, bx, bz); if (d > bd + .4) { bd = d; bp = p; } } if (snap || !cam.q) cam.q = bp; cam.q += (bp - cam.q) * (1 - Math.exp(-dt * (bp > cam.q ? 9 : 3))); d = Math.max(Math.min(bd, 3), reach(cam.q, bx, bz)); const cp = Math.cos(cam.q), sp = Math.sin(cam.q); cam.d += (d - cam.d) * (snap ? 1 : 1 - Math.exp(-dt * (d < cam.d ? 18 : 4))); eye.set(cam.x + bx * cp * cam.d, cam.h + sp * cam.d, cam.z + bz * cp * cam.d); S.cam.position.copy(eye); S.cam.lookAt(cam.x - bx * 1.6, cam.h * .9, cam.z - bz * 1.6); S.cam.updateMatrixWorld(); S.sun.position.set(cam.x - 11 - bx * 6, 26, cam.z + 9 - bz * 6); S.sun.target.position.set(cam.x - bx * 6, 0, cam.z - bz * 6); cull(eye.x, eye.z, cam.yaw); trim(eye.x, eye.z, cam.x, cam.z, dt); }

    /* الشخصيات */
    const H = {}; const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, mark = add(K.group(rg(.8, 1.02, C.yel, .07), rg(.7, 1.12, C.ink, .05))); const tip = new T.Group(); [[.36, .62, C.ink], [.24, .44, C.yel]].forEach(([r, h, c], i) => { const m = new T.Mesh(new T.ConeGeometry(r, h, 4), new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); m.rotation.x = Math.PI; m.renderOrder = 20 + i; tip.add(m); }); add(tip); tip.visible = false;
    // a: { id, av, x, z, a, v سرعته, name?, col?, key شكله, make() مجسّمه, hide, mood, anim, bob, spin }
    function actor(a, t, dt) {
      const h = H[a.id] || (H[a.id] = { g: add(new T.Group()), k: null, x: a.x, z: a.z, nm: null, sq: 0 }); if (h.k !== a.key) { if (h.o) h.g.remove(h.o); h.o = a.make(); h.g.add(h.o); h.k = a.key; h.sq = 1; } h.seen = t;
      h.g.visible = !a.hide; const tx = a.name && !a.hide ? a.name + '|' + (a.col || '') : ''; if (h.t !== tx) { if (h.nm) { S.scene.remove(h.nm); h.nm.material.map.dispose(); h.nm.material.dispose(); h.nm = null; } h.t = tx; if (tx) h.nm = add(K.label(a.name, { h: .56, bg: a.col || C.cream, top: true })); }
      if (h.nm) { h.nm.visible = !a.hide; h.nm.position.set(a.x, (a.top || 2.7), a.z); } if (a.hide) return h; h.sq = Math.max(0, h.sq - dt * 3); const sq = Math.sin(h.sq * Math.PI) * .25; h.g.position.set(a.x, a.y || 0, a.z); h.g.rotation.set(0, a.a || 0, 0);
      if (h.o.tick) { h.o.mood(a.mood || 'idle').anim(a.anim || (a.v > .7 ? 'run' : 'idle')); h.o.tick(t); h.g.scale.set(1 + sq, 1 - sq, 1 + sq); } else { const s = still ? 0 : a.v > .4 ? Math.abs(Math.sin(t * 11 + a.x)) : 0; h.o.position.y = s * .3 * (a.bob === undefined ? 1 : a.bob); h.o.rotation.z = still || a.v < .4 ? 0 : Math.sin(t * 11 + a.x) * .1; h.g.scale.set(1 + sq, 1 - sq, 1 + sq); }
      return h;
    }
    const sweep = (t) => Object.keys(H).forEach((i) => { if (H[i].seen !== t) { H[i].g.visible = false; if (H[i].nm) H[i].nm.visible = false; } });

    const pop = (x, y, z, html, cls = '', ms = 1500) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z); e.style.left = cl(l, 24, 76) + '%'; e.style.top = cl(t, 24, 74) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const shout = (html, cls = 'gold', ms = 2200) => { const e = document.createElement('div'); e.className = 'say ' + cls; e.style.left = '50%'; e.style.top = '40%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    // سهم على طرف الشاشة يدل على مكان في العالم
    const arrows = {}; function point(id, x, z, col, until) { const a = arrows[id] || (arrows[id] = (() => { const e = document.createElement('div'); e.className = 'w-ar'; e.innerHTML = ARROW(col); F.append(e); return { e }; })()); a.x = x; a.z = z; a.u = until; }
    function aim(t) { const w = F.clientWidth, h = F.clientHeight; Object.keys(arrows).forEach((i) => { const a = arrows[i]; if (t > a.u) { a.e.remove(); delete arrows[i]; return; } const r = wrap(Math.atan2(a.x - cam.x, a.z - cam.z) - cam.yaw), sx = -Math.sin(r), sy = -Math.cos(r), k = Math.min((w / 2 - 34) / (Math.abs(sx) || .01), (h * .28) / (Math.abs(sy) || .01)); a.e.style.left = w / 2 + sx * k + 'px'; a.e.style.top = h * .5 + sy * k + 'px'; a.e.style.transform = `rotate(${Math.atan2(sx, -sy)}rad)`; }); }
    const ring = (x, z, col, r = 5) => { const m = new T.Mesh(new T.RingGeometry(.82, 1, 32), new T.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .12, z); m.userData = { u: 0, r }; add(m); rings.push(m); }; let rings = [];
    let ck = '', ct = ''; const say = (t, c = '') => { if (t + c === ck) return; ck = t + c; chip.hidden = !t; chip.textContent = t; chip.className = 'w-chip ' + c; }, count = (l) => { const h = l.map(([c, t]) => `<span>${t}<i style="background:${c}"></i></span>`).join(''); if (h !== ct) { ct = h; cnt.innerHTML = h; } };
    let mt = 0; function map(t, dots) { if (t - mt < .12) return; mt = t; const x = mapC.getContext('2d'), P = (v) => (v + W / 2) / W * 172; x.drawImage(small, 0, 0); x.lineWidth = 5; x.strokeStyle = C.ink; dots.forEach((d) => { x.fillStyle = d.c; x.save(); x.translate(P(d.x), P(d.z)); if (d.a !== undefined) { x.rotate(-d.a); x.beginPath(); x.moveTo(0, 13); x.lineTo(9, -9); x.lineTo(-9, -9); x.closePath(); } else { x.beginPath(); x.arc(0, 0, 7, 0, 7); } x.stroke(); x.fill(); x.restore(); }); }
    let live = true, fn = null; S.loop((t, dt) => { if (!live) return; if (fn) fn(t, dt); rings = rings.filter((m) => { const u = m.userData; u.u += dt; if (u.u > 1.1) { S.scene.remove(m); m.geometry.dispose(); m.material.dispose(); return false; } m.scale.setScalar(.5 + u.u * u.r); m.material.opacity = 1 - u.u / 1.1; return true; }); });
    // موضع سمعي: قوة ويمين/يسار بالنسبة للكاميرا
    const ear = (x, z, far = 55) => { const dx = x - cam.x, dz = z - cam.z, d = Math.hypot(dx, dz), r = wrap(Math.atan2(dx, dz) - cam.yaw); return { v: Math.pow(Math.max(0, 1 - d / far), 1.5), p: d < 2 ? 0 : -Math.sin(r) * .9, d }; };
    // النظر بالإبهام الأيمن
    let lk = null; const R = q('.wz.r'), dn = (e) => { if (lk) return; lk = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { R.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } }, mv = (e) => { if (!lk || e.pointerId !== lk.id) return; cam.yaw = wrap(cam.yaw - (e.clientX - lk.x) * .0072); cam.pitch = cl(cam.pitch + (e.clientY - lk.y) * .004, .26, 1.05); lk.x = e.clientX; lk.y = e.clientY; cam.hold = performance.now(); }, up = (e) => { if (lk && e.pointerId === lk.id) lk = null; };
    R.addEventListener('pointerdown', dn); R.addEventListener('pointermove', mv); R.addEventListener('pointerup', up); R.addEventListener('pointercancel', up); F.addEventListener('contextmenu', (e) => e.preventDefault());
    const keys = {}, kd = (e) => { if (e.code === 'KeyQ' || e.code === 'KeyE') keys[e.code] = 1; }, ku = (e) => { delete keys[e.code]; }; addEventListener('keydown', kd); addEventListener('keyup', ku);
    // صورة صغيرة لقطعة (لأزرار التنكّر)
    const shot = (g, w = 150, h = 120) => { const sc = new T.Scene(), c = new T.PerspectiveCamera(30, w / h, .1, 60); sc.add(new T.HemisphereLight('#fff', '#c8d8a8', 2)); const l = new T.DirectionalLight('#fff', 2); l.position.set(-3, 6, 5); sc.add(l, g); const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()).length(); c.position.set(m.x + z * .72, m.y + z * .6, m.z + z * 1.2); c.lookAt(m); const r = S.renderer, sz = r.getSize(new T.Vector2()), pr = r.getPixelRatio(); r.setPixelRatio(1); r.setSize(w, h, false); r.setClearColor('#CFE8A8', 1); r.render(sc, c); const u = r.domElement.toDataURL(); sc.remove(g); r.setPixelRatio(pr); r.setSize(sz.x, sz.y, false); return u; };
    return { S, K, E, F, M, H, cam, mark, tip, many, kits, veil, actor, sweep, pop, shout, point, aim, ring, say, count, map, ear, follow, shot, add, L: q('.wz.l'), keys, loop(f) { fn = f; }, get turning() { return !!lk; }, stop() { if (!live) return; live = false; removeEventListener('keydown', kd); removeEventListener('keyup', ku); S.stop(); } };
  }

  /* ---------- التشغيل ----------
     R = { theme(E), map(s) → M, paint, marks, build(V) المشهد, start(s, id) → [x, z, a],
           replay(s, W) → st, speed(st, id, t, B) 0 = واقف, enter(X) الأزرار, frame(X, t, dt, ts), look(X, id, q, t) → مظهر اللاعب,
           bot(X, id, m, t) → [ix, iz], extra(X, id) حقول m, final(X, st, id, t) → f أو null } */
  let cur = null, gen = 0;
  function play(c, el, R) {
    stop(); const my = ++gen, s = c.s, ids = Core.actOf(s), mine = !!c.me && ids.includes(c.me), box = el.querySelector('#fld'), now = () => c.now() - s.t0, act = (i) => (c.a && c.a[i]) || {}, M = R.map(s), Tr = Live.track(LAG), pend = {}, bots = {}, fin = {};
    const W = () => { const o = []; for (let i = 0; ; i++) { const e = (c.w && c.w[i]) || pend[i]; if (!e) return o; o.push(e); } };
    const X = { c, s, ids, me: mine ? c.me : null, M, now, act, st: null, V: null, B: null, inp: { x: 0, y: 0 }, bots, mem: {}, log: -1,
      // حدث مشترك: يُكتب في أول خانة فاضية، وإن سبقنا غيرنا يُعاد الحكم في اللحظة التالية
      send(e, n = 0) { const l = W(), i = l.length; if (i > 990 || my !== gen) return; if (!n) e.t = Math.max(0, Math.round(now())); pend[i] = e; X.st = R.replay(s, W()); c.share(i, e).then((ok) => { if (!ok) { delete pend[i]; X.log = -1; if (n < 4) setTimeout(() => X.send(e, n + 1), 60 + Math.random() * 90); } }); },
      at(id) { if (id === X.me && X.B) return X.B; const b = bots[id] && bots[id].B; if (b && c.boss() && !X.V) return b; const q = Tr.at(id) || act(id).m; if (q) return { x: q.x, z: q.y, a: q.a || 0, m: q }; const p = R.start(s, id); return { x: p[0], z: p[1], a: p[2] || 0, m: {} }; },
      // أحدث موضع معروف بلا تنعيم: للحكم وللآليين
      real(id) { if (id === X.me && X.B) return X.B; if (bots[id] && c.boss()) return bots[id].B; const q = act(id).m; return q ? { x: q.x, z: q.y, a: q.a || 0, m: q } : X.at(id); },
      name: (id) => (c.p[id] ? c.p[id].n : 'لاعب'), online: (id) => !!(c.p[id] && c.p[id].on), put(id, f) { if (fin[id] || act(id).f) return; fin[id] = 1; id === c.me ? c.submit('f', f) : c.put(id, 'f', f); } };
    const sync = () => { ids.forEach((i) => { if (i !== c.me) Tr.push(i, act(i).m); }); const n = W().length; if (n !== X.log) { X.log = n; const was = X.st; X.st = R.replay(s, W()); if (was && R.news) R.news(X, was, X.st, now()); } }; X.sync = sync; sync();
    const spot = (id) => { const m = act(id).m, p = R.start(s, id); return m ? body(m.x, m.y, m.a) : body(p[0], p[1], p[2]); };
    if (mine) X.B = spot(c.me);
    let sent = '', st0 = 0; const post = (id, B, f) => { const m = Object.assign({ x: r2(B.x), y: r2(B.z), a: r2(B.a) }, R.extra ? R.extra(X, id) : {}), k = JSON.stringify(m); if (k === f.k) return; if (c.live(id, m)) f.k = k; };
    const ends = (t) => { ids.forEach((id) => { const own = id === c.me, dep = c.boss() && (!c.p[id] || c.p[id].b || !X.online(id)); if (!own && !dep) return; const f = R.final(X, X.st, id, t); if (f) X.put(id, f); }); };
    X.over = () => { const t = now(); ends(X.st && X.st.over ? t : Math.max(t, s.d)); }; c.onTimeout(X.over); X.ends = ends;
    // الآليون: خطوة كل نداء من القشرة
    X.drive = (id, late) => { if (fin[id] || !X.st) return; const t = now(); if (R.tick) R.tick(X, t); if (X.st.over && t > X.st.over + 1600) return ends(t); const b = bots[id] || (bots[id] = { B: spot(id), t, m: { r: Math.random() }, k: {} }); const dt = cl((t - b.t) / 1000, 0, .6); b.t = t; if (late) return ends(Math.max(t, s.d)); const n = Math.max(1, Math.ceil(dt / .06)); for (let i = 0; i < n; i++) { const v = R.bot(X, id, b.m, b.B, t - (n - 1 - i) * dt / n * 1000), sp = R.speed(X, id, t, b.B); walk(b.B, M, v && sp ? v[0] : 0, v && sp ? v[1] : 0, sp || 1, dt / n); } post(id, b.B, b.k); };
    const dead = () => { if (my === gen && box.isConnected) box.innerHTML = '<div class="field big" style="position:fixed;display:grid;place-items:center;padding:24px"><h2 class="c">جوالك ما يدعم العالم ثلاثي الأبعاد</h2></div>'; };
    const mf = {};
    const open = (K) => {
      if (my !== gen || !box.isConnected) return; const E = Land(K), me0 = X.B || body(0, 0), V = X.V = view(box, K, E, M, { theme: R.theme(E, M), paint: (x, a, u, w) => R.paint(M, x, a, u, w), marks: (x, a, u) => R.marks && R.marks(M, x, a, u), yaw: R.yaw ? R.yaw(X) : me0.a, dist: c.tv ? 20 : 14.5 }); R.build(V, X);
      if (c.tv) V.cam.pitch = .75; const pad = mine ? Live.pad(V.L, 52) : null; if (mine) R.enter(X); X.pad = pad; let t0 = 0, first = true, tvId = null, tvT = 0;
      V.loop((ts, dt) => {
        const t = now(), B = X.B, st = X.st; V.cam.yaw = wrap(V.cam.yaw + ((V.keys.KeyQ ? 1 : 0) - (V.keys.KeyE ? 1 : 0)) * dt * 2.2);
        if (B) { const i = pad, sp = R.speed(X, c.me, t, B), sn = Math.sin(V.cam.yaw), cs = Math.cos(V.cam.yaw), ix = -i.x * cs - i.y * sn, iz = i.x * sn - i.y * cs; walk(B, M, sp ? ix : 0, sp ? iz : 0, sp || 1, dt); if (sp && !V.turning && performance.now() - V.cam.hold > 900) V.cam.yaw = wrap(V.cam.yaw - i.x * dt * (i.y > .5 ? .4 : 1.15)); if (t < s.d && !fin[c.me]) post(c.me, B, mf); }
        let f = B; if (!f) { if (ts > tvT || !tvId || !X.online(tvId)) { const l = (R.watch ? R.watch(X) : ids).filter(X.online); tvId = l[Math.floor(Math.random() * l.length)] || ids[0]; tvT = ts + 11; } f = X.at(tvId); if (c.tv) V.cam.yaw = wrap(V.cam.yaw + dt * .06); }
        X.eye = f; V.follow(f.x, f.z, dt, first); first = false; V.mark.visible = !!B; if (B) V.mark.position.set(B.x, .02, B.z);
        ids.forEach((id) => { const q = X.at(id), h = X.mem[id] || (X.mem[id] = { x: q.x, z: q.z, v: 0 }); if (dt > 0) h.v += (Math.min(12, Math.hypot(q.x - h.x, q.z - h.z) / dt) - h.v) * Math.min(1, dt * 9); h.x = q.x; h.z = q.z; const a = R.look(X, id, q, t); if (a) V.actor(Object.assign({ id, x: q.x, z: q.z, a: q.a, v: h.v }, a), ts, dt); });
        R.frame(X, t, dt, ts); V.sweep(ts); V.aim(ts); if (X.st && X.st.over && t > X.st.over + 1600) ends(t);
      });
    };
    cur = X; if (!W3.ok()) return dead(); W3.load().then((K) => { const p = R.load && R.load(M); return p ? Promise.race([p.catch(() => 0), new Promise((r) => setTimeout(r, 1500))]).then(() => open(K)) : open(K); }).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
  }
  function stop() { gen++; const X = cur; cur = null; if (!X) return; if (X.btns) X.btns.forEach((b) => b.stop()); if (X.pad) X.pad.stop(); if (X.off) X.off(); if (X.V) X.V.stop(); }
  /* ---------- نتيجة الجولة: مشتركة بين اللعبتين ---------- */
  function board(c, title, say) { const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]); return `<h1>${title}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.2 + (o.length - 1 - n) * .16}s"><div>${Cast.svg(c.p[i].av, S.ok[i] ? 'happy' : 'dizzy')}</div><span class="nm">${c.nm(i)}<small>${say(i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`; }
  const tidyRank = (l, v, ok) => { const ord = l.slice().sort((p, q) => v[q] - v[p] || (p < q ? -1 : 1)), place = {}, o = {}; ord.forEach((i, k) => { place[i] = k && v[ord[k - 1]] === v[i] ? place[ord[k - 1]] : k; o[i] = ok(i, place[i]) ? 1 : 0; }); return { ord, place, ok: o }; };
  return { cl, r2, wrap, pick, buzz, index, body, walk, go, view, play, stop, board, tidyRank, RAD, get cur() { return cur; } };
})();
