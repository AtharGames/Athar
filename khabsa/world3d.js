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

    /* ---------- الشخصيات: نفس أشكال Cast وألوانها وعلامات الوجه وأغطية الرأس، مجسّمة ----------
       h = K.hero('3140')  ← مجموعة ارتفاعها نحو 2 (وأعلى قليلًا مع غطاء الرأس) وقاعدتها على الأرض ووجهها نحو +z
       h.mood('happy'|'idle'|'shock'|'dizzy'|'sly'|'wink'|'think'|'sleep')
       h.anim('idle'|'run'|'cheer'|'fall'|'wave')، و h.tick(الزمن بالثواني) كل إطار */
    const faces = {}; const faceTex = (m, mk = 0) => faces[m + mk] || (faces[m + mk] = (() => { const t = canvasTex(256, 192, () => {}), i = new Image(); i.onload = () => { t.image.getContext('2d').drawImage(i, 0, 0, 256, 192); t.needsUpdate = true; }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="192" viewBox="26 34 68 51">${Cast.face(m, 60, 54, 16, 1, mk)}</svg>`); return t; })());
    // صندوق بحواف ناعمة
    const soft = (w, h, d, r) => { const q = r * .55, x = w / 2 - q, y = h / 2 - q, R = Math.max(.02, r - q), p = new T.Shape(); p.moveTo(-x + R, -y); p.lineTo(x - R, -y); p.quadraticCurveTo(x, -y, x, -y + R); p.lineTo(x, y - R); p.quadraticCurveTo(x, y, x - R, y); p.lineTo(-x + R, y); p.quadraticCurveTo(-x, y, -x, y - R); p.lineTo(-x, -y + R); p.quadraticCurveTo(-x, -y, -x + R, -y); const g = new T.ExtrudeGeometry(p, { depth: d - q * 2, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -d / 2 + q); return g; };
    const rbox = (w, h, d, c, r = .16, l = LW) => part(soft(w, h, d, r), l && soft(w + l * 2, h + l * 2, d + l * 2, r + l), c);
    // قماش الشماغ: خامة مشتركة ورقع متساوية مهما كان المقاس
    let shT = null; const shM = () => { if (!shT) { const t = canvasTex(64, 64, (x) => { x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#D23A2E'; const k = (a, b) => { x.beginPath(); x.moveTo(a, b - 11); x.lineTo(a + 11, b); x.lineTo(a, b + 11); x.lineTo(a - 11, b); x.fill(); }; k(16, 16); k(48, 48); }); t.wrapS = t.wrapT = T.RepeatWrapping; shT = new T.MeshToonMaterial({ map: t, gradientMap: grad, side: T.DoubleSide }); shT.userData.keep = true; } return shT; };
    const sg = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
    // أنبوب رفيع يمر على نقاط (للعقال وحواف القماش)
    const rope = (pts, r, c, close = false) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, close), pts.length * 2, r, 6, close), mat(c)); return m; };
    /* K.hat(رقم الغطاء, { w, d عرض الرأس وعمقه, drop طول تدلّي الشماغ, round رأس مستدير, c لون الشخصية }) والأصل أعلى الرأس */
    function hat(n, o) {
      const { w, d, drop = 1, round = false, c = Cast.COL[1] } = o, g = new T.Group(), k = Math.min(1, w / 1.1), hull = (geo, x, y, z) => { const m = new T.Mesh(geo, inkM); m.position.set(x, y, z); g.add(m); return m; };
      if (n === 5) { const q = '#2F4A8A', b0 = cyl(1, .92, .26, q, 20, .06), t = cyl(1.22, 1.04, .2, q, 20, .06); b0.scale.set(w * .5, 1, d * .54); t.scale.set(w * .5, 1, d * .54); g.add(at(b0, 0, .08, 0), at(t, 0, .3, -.02)); const v = cyl(1, 1, .08, INK, 20, .02); v.scale.set(w * .42, 1, d * .42); v.rotation.x = .2; g.add(at(v, 0, .0, d * .46)); const bd = ball(.13, C.yel, .045); bd.scale.z = .5; g.add(at(bd, 0, .2, d * .6)); }
      else if (n === 1) { const q = c === Cast.COL[1] ? '#3E7FB8' : C.red, dm = ball(1, q, .06); dm.scale.set(w * .53, .4 * k, d * .56); g.add(at(dm, 0, .02, -.02)); const v = cyl(1, 1, .09, new T.Color(q).multiplyScalar(.66).getStyle(), 20, .05); v.scale.set(w * .46, 1, d * .5); v.rotation.x = .16; g.add(at(v, 0, .0, d * .5)); g.add(at(ball(.07, INK, 0), 0, .43 * k, 0)); }
      else if (n === 2) { const q = cyl(.93, 1, .26, '#FFFDF6', 20, .06); q.scale.set(w * .46, 1, d * .5); g.add(at(q, 0, .12, 0)); const t = ball(1, '#FFFDF6', .05); t.scale.set(w * .43, .12, d * .46); g.add(at(t, 0, .25, 0)); const z = cyl(1.03, 1.05, .07, '#D9B77A', 20, 0); z.scale.set(w * .46, 1, d * .5); g.add(at(z, 0, .13, 0)); }
      else if (n > 2 && n < 5) {
        // سطح القماش: قبة فوق الرأس ثم انسدال على الجانبين والخلف، مفتوح عند الوجه. th الزاوية (0 = الأمام)
        const mz = n === 3, A = round ? w / 2 + .1 : w * .57 + .07, B = round ? d / 2 + .1 : d * .57 + .07, e = round ? 1 : .6, N = 32, op = round ? .78 : Math.min(.86, Math.atan2(A * .78, B)), pt = (th, k, l = 0, q = e) => [(A + l) * k * sg(Math.sin(th), q), (B + l) * k * sg(Math.cos(th), q)];
        const top = mz ? .5 : .46, rows = [[.02, top], [.34, top - .04], [.62, top - .13], [.86, top - .27], [1, .05], [1.03, -.05], [1.07, -drop * .55], [1.12, -drop]], ED = 5;
        const S = (i, j, l) => { const th = (i / N) * 6.283 - 3.1416, [k, y0] = rows[j], [x, z] = pt(th, k, l); let y = y0 + (j < 4 ? l : 0) - (j === 7 ? l : 0), zz = z; if (mz && z > -.05 && j < 6) { const q = Math.max(0, 1 - Math.abs(x) / .2); y += q * (j === ED ? .17 : .07); zz += q * (j > 2 ? .07 : 0); } else if (j === ED && Math.abs(th) < op) y += .05 * (1 - Math.abs(th) / op); if (j > 5) { const f = Math.sin(th * 7) * .025; return [x * (1 + f), y, zz * (1 + f)]; } return [x, y, zz]; };
        const mesh = (l, o2) => { const P = [], U = [], I = [], D = 3.9; for (let j = 0; j < rows.length; j++) for (let i = 0; i <= N; i++) { const p = S(i, j, l), th = (i / N) * 6.283 - 3.1416; P.push(...p); if (j < 4) U.push(p[0] * D, p[2] * D); else U.push(th * (A + B) / 2 * D * .95, p[1] * D + .37); } const W1 = N + 1; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const th = ((i + .5) / N) * 6.283 - 3.1416; if (j >= ED && Math.abs(th) < o2) continue; const a0 = j * W1 + i, b0 = a0 + W1; I.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); return q; };
        const cl = new T.Mesh(mesh(0, op), shM()); cl.receiveShadow = true; g.add(cl); g.add(new T.Mesh(mesh(LW * .9, op - .06), inkM));
        const V3 = (p, l = .02) => new T.Vector3(p[0] * (1 + l), p[1], p[2] * (1 + l)), at2 = (i, j) => V3(S(i, j, 0)), i0 = Math.ceil((3.1416 - op) / 6.283 * N - .5), i1 = N - i0, edge = []; for (let j = 7; j > ED; j--) edge.push(at2(i0, j)); for (let i = i0; i <= i1; i++) edge.push(at2(i, ED)); for (let j = ED + 1; j < 8; j++) edge.push(at2(i1, j)); g.add(rope(edge, .034, INK));
        if (mz) [-1, 1].forEach((s) => g.add(rope([[.05, top + .02, -.05], [.09, top - .02, B * .45], [.11, .2, B * .95], [.13, .02, B + .09]].map(([x, y, z]) => new T.Vector3(s * x, y + .06, z)), .022, INK)));
        else [[.97, .11], [.87, .24]].forEach(([k, y]) => { const R = []; for (let i = 0; i < 20; i++) { const [x, z] = pt(i / 20 * 6.283, k, .05, round ? 1 : .78); R.push(new T.Vector3(x, y, z)); } g.add(rope(R, .05, '#1B1511', true)); });
      }
      return g;
    }
    // o.hat غطاء بدل غطائه (5 قبعة شرطي)، o.stick عصا إسفنج بيده
    function hero(av = '00', o = {}) {
      const k = Cast.part(av, 0), c = Cast.COL[Cast.part(av, 1)], mk = Cast.part(av, 2), ht = o.hat === undefined ? Cast.part(av, 3) : o.hat, d = '#' + new T.Color(c).multiplyScalar(.62).getHexString(), b = new T.Group(); let fy = .95, fz = .62, fs = .95, H = null;
      const B = (w, h, z, y, q = c, r = .17) => b.add(at(rbox(w, h, z, q, r), 0, y)), flap = (w, z, x, y, r) => { const f = rbox(w, .09, z, d, .07); f.position.set(x, y, 0); f.rotation.z = r; b.add(f); };
      if (k === 0) { B(1.32, 1.22, 1.05, .98); if (!ht) [-1, 1].forEach((s) => flap(.66, 1, s * .84, 1.8, s * .9)); b.add(at(box(.24, .22, .02, C.tape, 0), 0, 1.46, .54)); fz = .54; fy = .9; H = [1.32, 1.05, 1.58, .78]; }
      else if (k === 1) { B(.98, 1.5, .84, 1.12); if (!ht) [-1, 1].forEach((s) => flap(.46, .76, s * .5, 2.02, s * 1.05)); b.add(at(box(1.0, .32, .86, d, 0), 0, .56)); fz = .44; fy = 1.27; fs = .8; H = [.98, .84, 1.86, .86]; }
      else if (k === 2) { B(1.62, 1.14, .56, .96); const s = new T.Shape(); s.moveTo(-.74, 0); s.lineTo(.74, 0); s.lineTo(0, -.52); const e = shadow(new T.Mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), mat(d))), e2 = new T.Mesh(new T.ShapeGeometry(s), flat(INK)); e2.scale.set(1.05, 1.13, 1); at(e, 0, 1.49, .27); at(e2, 0, 1.51, .285); b.add(e, e2); if (!ht) b.add(at(ball(.1, C.red, .04), 0, 1.06, .33)); fz = .36; fy = .76; fs = .8; H = [1.62, .56, 1.53, .82]; }
      else if (k === 3) { b.add(at(cyl(.72, .5, 1.3, c, 22), 0, 1.05)); b.add(at(cyl(.8, .8, .16, d, 22), 0, 1.74)); if (!ht) b.add(at(cyl(.62, .68, .16, d, 22), 0, 1.9)); b.add(at(cyl(.6, .55, .32, C.cream, 22, .03), 0, .72)); fz = .69; fy = 1.24; fs = .8; H = [1.5, 1.5, 1.8, .74, 1]; }
      else if (k === 4) { B(1.12, 1.08, .92, .92); const s = new T.Shape(), hh = ht ? .2 : .5; s.moveTo(-.6, 0); s.lineTo(.6, 0); s.lineTo(ht ? .44 : .2, hh); s.lineTo(ht ? -.44 : -.2, hh); const e = new T.ExtrudeGeometry(s, { depth: .92, bevelEnabled: false }); e.translate(0, 0, -.46); const m = shadow(new T.Mesh(e, mat(d))), i = new T.Mesh(e, inkM); i.scale.set(1.13, 1.2, 1.16); at(m, 0, 1.44); at(i, 0, 1.42); b.add(m, i); if (!ht) b.add(at(rbox(.62, .28, .3, c, .08), 0, 2.02)); b.add(at(box(1.14, .2, .94, C.cream, 0), 0, .5)); fz = .48; fy = .98; fs = .86; H = [1.06, .9, 1.6, .76]; }
      else if (k === 5) { B(1.16, 1.36, .74, 1.06); if (!ht) { for (let i = 0; i < 5; i++) b.add(at(cone(.13, .26, c, 4, .05), -.45 + i * .225, 1.83, 0)); b.add(at(part(new T.TorusGeometry(.26, .055, 8, 16, Math.PI), null, INK), 0, 1.86, 0)); } b.add(at(box(.14, 1.1, .76, d, 0), .51, 1.04)); b.add(at(ball(.09, C.red, .035), 0, .56, .38)); fz = .39; fy = 1.12; fs = .82; H = [1.16, .74, 1.73, .84]; }
      else if (k === 6) { b.add(at(cyl(.56, .56, 1.5, c, 22), 0, 1.12)); if (!ht) { b.add(at(cyl(.42, .42, .02, d, 16, 0), 0, 1.88)); b.add(at(cyl(.24, .24, .03, INK, 16, 0), 0, 1.89)); } [.5, .62].forEach((y) => b.add(at(cyl(.575, .575, .035, d, 22, 0), 0, y))); fz = .58; fy = 1.24; fs = .74; H = [1.12, 1.12, 1.86, .84, 1]; }
      else { B(1.5, .9, 1.02, .82); b.add(at(rbox(1.7, .3, 1.2, d, .1), 0, 1.36)); [-1, 1].forEach((s) => b.add(at(box(.2, .8, 1.06, C.red, 0), s * .58, .82))); b.add(at(box(.24, .32, 1.24, C.red, 0), 0, 1.36)); if (!ht) [-1, 1].forEach((s) => { const w = ball(.24, C.red, .06); w.scale.set(1.3, .75, .6); w.position.set(s * .28, 1.66, .1); w.rotation.z = s * .4; b.add(w); }); fz = .53; fy = .8; fs = .82; H = [1.62, 1.14, 1.5, .76]; }
      if (ht) b.add(at(hat(ht, { w: H[0], d: H[1], drop: H[3], round: !!H[4], c }), 0, H[2], 0));
      const body = bake(b), F = new T.Mesh(new T.PlaneGeometry(fs * 1.333, fs), new T.MeshBasicMaterial({ map: faceTex('idle', mk), transparent: true, depthWrite: false })); at(F, 0, fy, fz + .035);
      const limb = (x, y, arm) => { const p = new T.Group(), q = new T.Group(), m = part(new T.CylinderGeometry(.085, .085, arm ? .42 : .36, 8), null, INK); m.position.y = arm ? -.21 : -.16; q.add(m); if (arm) q.add(at(ball(.13, c, .05), 0, -.46, 0)); else { const f = ball(.17, ht === 5 ? '#33406B' : ht > 2 ? '#8A5A33' : C.red, .05); f.scale.set(1, .72, 1.35); q.add(at(f, 0, -.36, .07)); } p.add(bake(q)); p.position.set(x, y, 0); return p; };
      const w = [.7, .53, .85, .67, .6, .62, .6, .8][k], L = limb(-.27, .48), R = limb(.27, .48), al = limb(-w, 1.05, 1), ar = limb(w, 1.05, 1), up = group(body, F, al, ar), g = group(up, L, R);
      if (o.stick) { const q = new T.Group(); q.add(at(cyl(.1, .1, .34, INK, 8, .03), 0, 0, 0), at(cyl(.17, .15, .95, C.yel, 12, .06), 0, .6, 0), at(cyl(.175, .175, .1, C.red, 12, 0), 0, .42, 0), at(cyl(.175, .175, .1, C.red, 12, 0), 0, .8, 0)); const s = bake(q); s.position.set(0, -.46, .1); s.rotation.x = 1.25; ar.add(s); }
      let an = 'idle', t0 = 0, now = 0; const ph = Math.random() * 6;
      g.mood = (m) => { F.material.map = faceTex(m, mk); return g; };
      g.anim = (a) => { if (an !== a) { an = a; t0 = now; } return g; };
      g.arm = ar; g.tick = (t) => { now = t; const q = Math.floor(t * 14) / 14, s = q * 11 + ph, e = t - t0; L.rotation.x = R.rotation.x = 0; al.rotation.set(0, 0, -.55); ar.rotation.set(0, 0, .55); up.position.y = 0; up.rotation.set(0, 0, 0); up.scale.set(1, 1, 1);
        if (still) return g;
        if (an === 'run') { L.rotation.x = Math.sin(s) * .9; R.rotation.x = -L.rotation.x; al.rotation.x = -Math.sin(s) * .8; ar.rotation.x = -al.rotation.x; up.position.y = Math.abs(Math.sin(s)) * .12; up.rotation.x = .1; }
        else if (an === 'cheer') { al.rotation.z = -2.5 - Math.sin(s) * .3; ar.rotation.z = 2.5 + Math.sin(s) * .3; up.position.y = Math.abs(Math.sin(s * .55)) * .45; L.position.y = R.position.y = .48 + up.position.y; }
        else if (an === 'swing') { const u = Math.min(1, e / .3); ar.rotation.x = u < .35 ? -2.7 * (u / .35) : -2.7 + 3.1 * ((u - .35) / .65); up.rotation.y = .5 - u * .9; al.rotation.x = -.5; L.rotation.x = -.5; R.rotation.x = .5; if (e > .42) an = 'idle'; }
        else if (an === 'ice') { al.rotation.set(-.6, 0, -1.9); ar.rotation.set(-1.4, 0, 1.2); L.rotation.x = -.6; R.rotation.x = .5; }
        else if (an === 'wave') { ar.rotation.z = 2.4 + Math.sin(s) * .4; }
        else if (an === 'fall') { up.rotation.z = Math.sin(s * 1.6) * .3; al.rotation.z = -2.2; ar.rotation.z = 2.2; L.rotation.x = Math.sin(s * 1.6); R.rotation.x = -L.rotation.x; }
        else { const u = Math.sin(q * 3 + ph) * .03; up.scale.set(1 - u, 1 + u, 1 - u); }
        if (an !== 'cheer') L.position.y = R.position.y = .48; return g; };
      return g;
    }

    /* ---------- المشهد ----------
       S = K.stage(host, { ground: true, theme, sky, fov })  theme من Land(K).themes
       S.scene, S.cam, S.add(...), S.fit(points, dir) يضع الكاميرا لتحتوي النقاط، S.loop((t, dt) => …), S.toScreen(x,y,z) → [%,%],
       S.ground(e) موضع اللمسة على الأرض {x,z}، S.puff(x,y,z,ألوان,عدد,قوة) قصاصات، S.shake(قوة), S.stop() */
    function stage(host, o = {}) {
      const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping;
      const el = r.domElement; el.className = 'gl'; host.append(el); let pr = Math.min(2, devicePixelRatio || 1);
      const th = Object.assign({ sky: C.sky, ground: '#79C653', bounce: '#a8d68a', sun: '#fff3d6' }, o.theme), sky = o.sky || th.sky, scene = new T.Scene(); scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 60, 130);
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
    const K = { T, C, INK, still, mat, flat, part, box, cyl, ball, lod, cone, at, group, bake, canvasTex, svgTex, decal, label, tree, stone, flower, tuft, crate, openBox, flag, hero, hat, rbox, faceTex, stage, shadow };
    return K;
  }
  return { load, ok: glOK, C };
})();
