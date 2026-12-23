/* =========================================================
   خبصة | عدّة العالم ثلاثي الأبعاد، مشتركة بين كل الألعاب
   W3.load() → Promise<K>  ثم  K.stage(host, opt) يفتح مشهدًا جاهزًا (إضاءة، سماء، عشب، ظل)
   المظهر: كرتون بحد أسود سميك وثلاث درجات ظل. وحدة القياس: عرض ملعب القولف 18.
   three.js 0.188 (رخصة MIT، lib/three-LICENSE.txt)
   ========================================================= */
window.W3 = (() => {
  'use strict';
  const INK = '#2B2118', C = { ink: INK, kraft: '#D9A566', dark: '#B97F40', light: '#E9BF85', tape: '#F2E3B6', cream: '#FFF6E3', red: '#E8593F', yel: '#F7C94B', blue: '#4DB2E3', foam: '#BFE9FA', grass: '#7CC957', grass2: '#86D160', leaf: '#3D9A44', leaf2: '#59B552', stone: '#B9C4C9', soil: '#5E8F3A', sky: '#BFE8F7' };
  const src = new URL('lib/three.js', document.currentScript.src).href;
  const glOK = (() => { let r; return () => { if (r === undefined) try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); r = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch { r = false; } return r; }; })();
  let job = null;
  const load = () => job || (job = glOK() ? import(src).then(kit).catch((e) => { job = null; throw e; }) : Promise.reject(new Error('no webgl')));

  function kit(T) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const grad = new T.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, T.RedFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
    const mats = {}, mat = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o))); };
    const flat = (c, o = {}) => { const k = 'f' + c + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshBasicMaterial(Object.assign({ color: c }, o))); };
    const inkM = flat(INK, { side: T.BackSide }), LW = .075; // سماكة الحد
    const shadow = (m) => { m.castShadow = m.receiveShadow = true; return m; };
    // قطعة بحدّها الأسود: g الشكل، big الشكل نفسه مكبّرًا بسماكة الحد
    const part = (g, big, c) => { const q = new T.Group(), m = shadow(new T.Mesh(g, typeof c === 'string' ? mat(c) : c)); q.add(m); if (big) q.add(new T.Mesh(big, inkM)); q.body = m; return q; };
    /* الأشكال: كلها ترجع Group مركزه وسط القطعة. w العرض(x) h الارتفاع(y) d العمق(z) */
    const box = (w, h, d, c, l = LW) => part(new T.BoxGeometry(w, h, d), l && new T.BoxGeometry(w + l * 2, h + l * 2, d + l * 2), c);
    const cyl = (r1, r2, h, c, n = 20, l = LW) => part(new T.CylinderGeometry(r1, r2, h, n), l && new T.CylinderGeometry(r1 + l, r2 + l, h + l * 2, n), c);
    let SG = [20, 14]; const lod = (f) => { SG = [10, 7]; try { return f(); } finally { SG = [20, 14]; } }; // كرات أخف للعوالم الكبيرة
    const ball = (r, c, l = LW) => part(new T.SphereGeometry(r, ...SG), l && new T.SphereGeometry(r + l, ...SG), c);
    const cone = (r, h, c, n = 20, l = LW) => part(new T.ConeGeometry(r, h, n), l && new T.ConeGeometry(r + l * 1.4, h + l * 3, n), c);
    const at = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; return o; };
    const group = (...a) => { const g = new T.Group(); a.forEach((x) => x && g.add(x)); return g; };
    // دمج مجموعة ثابتة في شبكتين (ملوّن وحد) حتى يخف الرسم على الجوال
    function bake(root) {
      root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), sets = {}, keep = [], N = new T.Vector3(), V = new T.Vector3(), M = new T.Matrix4();
      root.traverse((o) => { if (!o.isMesh) return; if (o.material.map || o.material.transparent || o.userData.live) { keep.push(o); return; } const k = o.material === inkM ? 'ink' : o.material.isMeshBasicMaterial ? 'flat' : 'toon'; (sets[k] = sets[k] || []).push(o); });
      const out = new T.Group(); keep.forEach((o) => { const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); const c = o.clone(); c.matrixAutoUpdate = true; m.decompose(c.position, c.quaternion, c.scale); out.add(c); });
      Object.keys(sets).forEach((k) => { const P = [], NN = [], CC = []; sets[k].forEach((o) => { M.multiplyMatrices(inv, o.matrixWorld); const nm = new T.Matrix4().copy(M).invert().transpose(), g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color;
          for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(M); P.push(V.x, V.y, V.z); N.fromBufferAttribute(n, i).transformDirection(nm); NN.push(N.x, N.y, N.z); CC.push(c.r, c.g, c.b); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); if (k !== 'ink') g.setAttribute('color', new T.Float32BufferAttribute(CC, 3));
        const m = new T.Mesh(g, k === 'ink' ? inkM : k === 'flat' ? flat('#fff', { vertexColors: true, side: T.DoubleSide }) : mat('#fff', { vertexColors: true })); if (k === 'toon') shadow(m); out.add(m); });
      return out;
    }
    // لوحة قماش إلى خامة. draw(ctx, w, h)
    const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const svgTex = (svg, w, h, after) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(canvasTex(w, h, (x) => { x.drawImage(i, 0, 0, w, h); if (after) after(x, w, h); })); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    const decal = (w, h, draw, px = 128) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTex(Math.round(px * w / h), px, draw), transparent: true })); return m; };
    // نص عربي مجسّم على لوحة: K.label('سعد', { bg, color, h }) يواجه الكاميرا دائمًا
    function label(text, o = {}) { const h = o.h || .62, px = 64; const m = document.createElement('canvas').getContext('2d'), f = `400 ${px * .72}px Lalezar,Tahoma,sans-serif`; m.font = f; const w = Math.ceil(m.measureText(text).width + px * .7);
      const t = canvasTex(w, px, (x) => { x.fillStyle = o.bg || C.cream; x.strokeStyle = INK; x.lineWidth = 7; x.fillRect(0, 0, w, px); x.strokeRect(3, 3, w - 6, px - 6); x.fillStyle = o.color || INK; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(text, w / 2, px * .52); });
      const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: !o.top })); s.scale.set(h * w / px, h, 1); s.renderOrder = o.top ? 9 : 0; return s; }

    /* ---------- الطبيعة والكراتين ---------- */
    const tree = (r = 1) => { const g = group(at(cyl(.2 * r, .26 * r, .9 * r, C.dark, 10), 0, .45 * r)); [[0, 1.5, 0, .95, C.leaf], [.6, 1.15, .25, .66, C.leaf], [-.62, 1.2, .1, .7, C.leaf], [.05, 1.1, .6, .68, C.leaf], [-.12, 2.05, .1, .6, C.leaf2]].forEach(([x, y, z, q, c]) => g.add(at(ball(q * r, c), x * r, y * r, z * r))); return g; };
    const stone = (r = .6) => { const g = ball(r, C.stone); g.scale.y = .72; g.position.y = r * .42; return group(g); };
    const flower = (c = C.cream) => { const g = group(at(cyl(.04, .04, .42, C.leaf, 6, 0), 0, .21)); for (let i = 0; i < 5; i++) { const a = i * 1.257; g.add(at(ball(.11, c, .03), Math.cos(a) * .15, .46, Math.sin(a) * .15)); } g.add(at(ball(.09, C.yel, .02), 0, .5)); return g; };
    const tuft = () => { const g = new T.Group(); [-.12, 0, .12].forEach((x, i) => { const m = cone(.05, .34 + (i === 1 ? .1 : 0), C.leaf, 5, 0); m.position.set(x, .17, 0); m.rotation.z = -x * 2.4; g.add(m); }); return g; };
    // كرتونة مقفولة بشريط: القاعدة على الأرض
    const crate = (w = 2, h = 1.6, d = 2, tape = C.tape) => { const g = group(at(box(w, h, d, C.kraft), 0, h / 2)); const s = Math.min(.55, Math.min(w, d) * .28), al = w >= d; g.add(at(box(al ? w + .02 : s, .02, al ? s : d + .02, tape, 0), 0, h + .012)); g.add(at(box(al ? .02 : s, h * .4, al ? s : .02, tape, 0), al ? w / 2 + .012 : 0, h * .8, al ? 0 : d / 2 + .012)); if (!al) return g; g.add(at(box(.02, h * .4, s, tape, 0), -w / 2 - .012, h * .8)); return g; };
    // كرتونة مفتوحة من فوق، يختبئ أو يسقط فيها أحد
    const openBox = (w = 2, h = 1.4, d = 2, c = C.kraft) => { const g = new T.Group(), k = .12; g.add(at(box(w, k, d, C.dark), 0, k / 2)); [[0, d / 2, w, k], [0, -d / 2, w, k], [w / 2, 0, k, d], [-w / 2, 0, k, d]].forEach(([x, z, a, b]) => g.add(at(box(a, h, b, c), x, h / 2, z))); [[0, d / 2, 0], [0, -d / 2, Math.PI], [w / 2, 0, Math.PI / 2], [-w / 2, 0, -Math.PI / 2]].forEach(([x, z, r]) => { const f = box((r % Math.PI ? d : w) * .96, .08, .7, C.light), p = group(at(f, 0, 0, .34)); p.position.set(x, h, z); p.rotation.set(0, r, 0); const q = group(p); p.children[0].rotation.x = .5; g.add(q); }); return g; };
    const flag = (c = C.red, h = 2.6) => { const g = group(at(cyl(.06, .06, h, C.cream, 8), 0, h / 2)); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1.3, -.42); s.lineTo(0, -.86); const e = (t) => { const x = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); x.translate(0, 0, -t / 2); return x; }; const f = shadow(new T.Mesh(e(.09), mat(c, { side: T.DoubleSide }))), k = new T.Mesh(e(.05), flat(INK, { side: T.DoubleSide })); k.scale.set(1.12, 1.16, 1); k.position.set(-.02, .06, 0); const p = group(f, k); p.position.y = h - .04; g.add(p); g.cloth = p; return g; };

    /* ---------- الشخصيات ---------- الرسم والحركة في hero.js
       h = K.hero('3140')  ← مجموعة ارتفاعها نحو 2 (وأعلى قليلًا مع غطاء الرأس) وقاعدتها على الأرض ووجهها نحو +z
       h.mood('happy'|'idle'|'shock'|'dizzy'|'sly'|'wink'|'think'|'sleep'|'sour'|'angry')
       h.anim('idle'|'run'|'cheer'|'fall'|'wave'|'swing'|'ice')، و h.tick(الزمن بالثواني) كل إطار، و h.parts الأطراف للحركات الخاصة */
    const faces = {}; const faceTex = (m, mk = 0) => faces[m + mk] || (faces[m + mk] = (() => { const t = canvasTex(256, 192, () => {}), i = new Image(); i.onload = () => { t.image.getContext('2d').drawImage(i, 0, 0, 256, 192); t.needsUpdate = true; }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="192" viewBox="26 34 68 51">${Cast.face(m, 60, 54, 16, 1, mk)}</svg>`); return t; })());
    // صندوق بحواف ناعمة
    const soft = (w, h, d, r) => { const q = r * .55, x = w / 2 - q, y = h / 2 - q, R = Math.max(.02, r - q), p = new T.Shape(); p.moveTo(-x + R, -y); p.lineTo(x - R, -y); p.quadraticCurveTo(x, -y, x, -y + R); p.lineTo(x, y - R); p.quadraticCurveTo(x, y, x - R, y); p.lineTo(-x + R, y); p.quadraticCurveTo(-x, y, -x, y - R); p.lineTo(-x, -y + R); p.quadraticCurveTo(-x, -y, -x + R, -y); const g = new T.ExtrudeGeometry(p, { depth: d - q * 2, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -d / 2 + q); return g; };
    const rbox = (w, h, d, c, r = .16, l = LW) => part(soft(w, h, d, r), l && soft(w + l * 2, h + l * 2, d + l * 2, r + l), c);

    /* ---------- المشهد ----------
       S = K.stage(host, { ground: true, theme, sky, fov, clear خلفية شفافة })  theme من Land(K).themes
       S.scene, S.cam, S.add(...), S.fit(points, dir) يضع الكاميرا لتحتوي النقاط، S.loop((t, dt) => …), S.toScreen(x,y,z) → [%,%],
       S.ground(e) موضع اللمسة على الأرض {x,z}، S.puff(x,y,z,ألوان,عدد,قوة) قصاصات، S.shake(قوة), S.stop() */
    function stage(host, o = {}) {
      const r = new T.WebGLRenderer({ antialias: true, alpha: !!o.clear, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping;
      const el = r.domElement; el.className = 'gl'; host.append(el); let pr = Math.min(2, devicePixelRatio || 1);
      const th = Object.assign({ sky: C.sky, ground: '#79C653', bounce: '#a8d68a', sun: '#fff3d6' }, o.theme), sky = o.sky || th.sky, scene = new T.Scene(); scene.background = o.clear ? null : new T.Color(sky); scene.fog = new T.Fog(sky, 60, 130);
      const cam = new T.PerspectiveCamera(o.fov || 38, 1, .5, 220);
      scene.add(new T.HemisphereLight('#ffffff', th.bounce, 1.7)); const sun = new T.DirectionalLight(th.sun, 2.1); sun.position.set(-11, 24, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const q = o.reach || 16; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 70 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
      if (o.ground !== false) { const g = new T.Mesh(new T.PlaneGeometry(260, 260), mat(th.ground)); g.rotation.x = -Math.PI / 2; g.position.y = o.groundY === undefined ? 0 : o.groundY; g.receiveShadow = true; scene.add(g); }
      let live = true, raf = 0, fn = null, last = 0, t = 0, slow = 0, n = 0, bits = [], shk = 0, fitA = null; const base = new T.Vector3(), look = new T.Vector3(), ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), V = new T.Vector3();
      const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setPixelRatio(pr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (fitA) S.fit(...fitA); };
      const ro = new ResizeObserver(size); ro.observe(host);
      const bitG = new T.BoxGeometry(.24, .32, .04);
      const S = { T, K, scene, cam, sun, el, renderer: r, add: (...a) => { a.forEach((x) => scene.add(x)); return a[0]; },
        look(p, q2) { base.set(...p); look.set(...q2); cam.position.copy(base); cam.lookAt(look); cam.updateMatrixWorld(); },
        // يبعد الكاميرا في الاتجاه dir حتى تظهر كل النقاط. pad هامش (0..1)
        fit(pts, dir = [0, 1, .85], pad = .04) { fitA = [pts, dir, pad]; const D = new T.Vector3(...dir).normalize(), c = new T.Vector3(); pts.forEach((p) => c.add(V.set(...p))); c.multiplyScalar(1 / pts.length); let lo = 4, hi = 150; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; let mx = -9, mn = 9; for (let j = 0; j < 3; j++) { S.look(c.clone().addScaledVector(D, m).toArray(), c.toArray()); mx = -9; mn = 9; pts.forEach((p) => { V.set(...p).project(cam); mx = Math.max(mx, V.y); mn = Math.min(mn, V.y); }); const up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), sh = (mx + mn) / 2 * m * Math.tan(cam.fov * Math.PI / 360); c.addScaledVector(up, sh); } S.look(c.clone().addScaledVector(D, m).toArray(), c.toArray()); const ok = pts.every((p) => { V.set(...p).project(cam); return Math.abs(V.x) < 1 - pad && Math.abs(V.y) < 1 - pad && V.z < 1; }); ok ? hi = m : lo = m; } S.look(c.clone().addScaledVector(D, hi).toArray(), c.toArray()); return S; },
        get home() { return { p: base.clone(), l: look.clone() }; },
        loop(f) { fn = f; }, get time() { return t; },
        toScreen(x, y, z) { V.set(x, y, z).project(cam); return [(V.x + 1) * 50, (1 - V.y) * 50]; },
        ground(e, y = 0) { const b = el.getBoundingClientRect(); pl.constant = -y; ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const p = new T.Vector3(); return ray.ray.intersectPlane(pl, p) ? p : null; },
        hit(e, list) { const b = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return ray.intersectObjects(list, true)[0] || null; },
        puff(x, y, z, cols, k = 12, pw = 4) { if (still) return; for (let i = 0; i < k && bits.length < 90; i++) { const m = new T.Mesh(bitG, flat(cols[i % cols.length])); m.position.set(x, y, z); const a = i / k * 6.283 + Math.random(), v = pw * (.4 + Math.random() * .6); m.userData = { v: [Math.cos(a) * v, pw * (.8 + Math.random() * .9), Math.sin(a) * v], t: .7 + Math.random() * .5, r: Math.random() * 9 }; scene.add(m); bits.push(m); } },
        shake(p = .3) { if (!still) shk = p; },
        stop() { if (!live) return; live = false; cancelAnimationFrame(raf); ro.disconnect(); scene.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map && !Object.values(faces).includes(m.material.map) && !m.material.userData.keep) m.material.map.dispose(); }); r.dispose(); r.forceContextLoss(); el.remove(); } };
      const step = (ts) => { if (!live) return; raf = requestAnimationFrame(step); const raw = (ts - last) / 1000 || 0, dt = Math.min(.05, raw); last = ts; t += dt;
        // جوال ضعيف: نخفف الدقة ثم الظل
        if (raw < .5 && ++n > 20) { slow = slow * .95 + raw * .05; if (n > 80 && slow > .03) { n = 0; slow = 0; if (pr > 1) { pr = Math.max(1, pr * .7); size(); } else if (r.shadowMap.enabled) { r.shadowMap.enabled = false; scene.traverse((m) => { if (m.material) m.material.needsUpdate = true; }); } } }
        bits = bits.filter((m) => { const u = m.userData; u.t -= dt; if (u.t <= 0) { scene.remove(m); return false; } u.v[1] -= 13 * dt; m.position.x += u.v[0] * dt; m.position.y = Math.max(.05, m.position.y + u.v[1] * dt); m.position.z += u.v[2] * dt; m.rotation.set(u.r + t * 6, u.r, t * 5); return true; });
        if (fn) fn(t, dt); if (shk > .01) { cam.position.x += (Math.random() - .5) * shk; cam.position.y += (Math.random() - .5) * shk; shk *= .88; } r.render(scene, cam); };
      size(); raf = requestAnimationFrame(step); return S;
    }
    const K = { T, C, INK, still, mat, flat, part, box, cyl, ball, lod, cone, at, group, bake, canvasTex, svgTex, decal, label, tree, stone, flower, tuft, crate, openBox, flag, rbox, faceTex, stage, shadow };
    return Object.assign(K, Heroes(K, { LW, inkM, shadow, faceTex }));
  }
  return { load, ok: glOK, C };
})();
