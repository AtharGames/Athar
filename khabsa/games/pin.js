/* =========================================================
   خبصة | دبّوس وبالونة، ليل الثمامة
   كل واحد على دبّاب بر: قدّامه دبّوس ووراه بالونتان. طق بوالين غيرك واحمِ بوالينك، والكفرات تضيّق الساحة.
   كل جهاز يحرّك دبّابه فقط، والقائد يحرّك الآليين بنفس الدوال.
   التحكم زر واحد: الدبّاب يلف حول نفسه، واضغط فينطلق قدّامه، وارفع فيرجع يلف للجهة الثانية. وكل ما طال الضغط زادت السرعة حتى تصير «دعسة».
     m = { x, y الموضع، u, v السرعة، h الاتجاه، w جهة اللفّة (1 أو -1، وصفر إذا منطلق)، t الوقت، g وقت آخر صدمة، j المصدوم، p, q دفعته }  (الصدمة كما في زحلقة الثلج)
   الطقّة يكتبها صاحب الدبّوس مرة واحدة: s/0.. = { t الوقت، j رقم صاحب البالونة في actOf }
   والحكم كله في replay: دالة صافية من السجلات مرتبة بوقت الخادم، فتتفق الأجهزة ولو اختلف وصولها.
   ========================================================= */
(() => {
  'use strict';
  const TIME = 42000, START = 2300, LIFE = 2, PROT = 2100, SPIN = 850;      // بالونتان، وحماية وتدويخ بعد الطقّة
  const R0 = 8.1, R1 = 3.5, S0 = 12000, S1 = 32000;                        // نصف قطر الساحة أول الجولة وآخرها، ومتى تضيق
  const W0 = 2.7, W1 = 3.5, VM = 7.2, VB = 12, ACC = 24, WARM = 380, HEAT = 480, FAST = 9, GRIP = 6, BRK = 3.6, RAM = 7, DAZE = 560; // اللفّة تسرع مع الوقت، والانطلاق ثم «الدعسة» إذا طال الضغط: من تصدمه بها يدوخ، والكفرات تدوّخك أنت
  let D = 1.7, FR = 1.55, BK = 1.2, HR = .8, SC = 1; const size = (n) => { const q = Core.room(n); D = 1.7 * q; FR = 1.55 * q; BK = 1.2 * q; HR = .8 * q; SC = q; };
  const r2 = (v) => Math.round(v * 100) / 100, TAU = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), pick = (a) => a[Math.random() * a.length | 0];
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const ring = (t) => R0 + (R1 - R0) * cl((t - S0) / (S1 - S0), 0, 1), yaw = (t) => W0 + (W1 - W0) * cl((t - S0) / (S1 - S0), 0, 1);
  const spawn = (s, id) => { const l = Core.actOf(s), n = Math.max(2, l.length), o = Core.shuffle(l, Core.rng(s.seed + s.k + 'sp')), i = Math.max(0, o.indexOf(id)), a = Math.PI / 2 + i / n * TAU, r = R0 - 2.1; return [Math.cos(a) * r, Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)) + .9, i % 2 ? 1 : -1]; }; // يبدؤون مائلين فلا دبّوس على بالونة، والرابع جهة اللفّة

  /* ---------- الحكم ---------- */
  function replay(s, a) {
    const l = Core.actOf(s), ev = [], st = { life: {}, last: {}, n: {}, out: {}, by: {}, log: [] }; l.forEach((i) => { st.life[i] = LIFE; st.last[i] = -9e3; st.n[i] = 0; });
    l.forEach((i, k) => { const q = (a && a[i] && a[i].s) || {}; Object.keys(q).forEach((x) => { const e = q[x]; if (+x < 500 && e && e.j >= 0 && l[e.j]) ev.push({ i, k, x: +x, t: e.t, v: l[e.j] }); }); });
    ev.sort((p, q) => p.t - q.t || p.k - q.k || p.x - q.x).forEach((e) => { const { i, v, t } = e; if (t < START || t > TIME + 400 || !Core.foe(s, i, v) || st.out[v] || (st.out[i] && t > st.out[i]) || t - st.last[v] < PROT) return; st.life[v]--; st.last[v] = t; st.n[i]++; st.by[v] = i; st.log.push(e); if (st.life[v] <= 0) st.out[v] = Math.max(1, t); });
    return st;
  }

  /* ---------- الدبّاب ---------- */
  const body = (x, z, h, t, v, dir) => ({ x, z, h, vx: v ? v.u || 0 : 0, vz: v ? v.v || 0 : 0, t, dir: dir || (v && v.w) || 1, go: false, run: 0, boost: 0, spin: 0, k: 0, last: {}, seen: {}, hits: {}, rep: null, out: null, wall: -9e3 });
  // أين صار الآن بناءً على آخر رسالة: المنطلق يكمل قدّامه، واللي يلف يكمل لفّته ويهدأ زحفه
  const pred = (m, t) => { const d = t - (m.t || 0), u = m.u || 0, v = m.v || 0, h = m.h || 0; if (!m.w) { const a = cl(d, 0, 420) / 1000; return { x: m.x + u * a, z: m.y + v * a, vx: u, vz: v, h, w: 0 }; } const a = cl(d, 0, 900) / 1000, k = Math.exp(-BRK * a), e = (1 - k) / BRK; return { x: m.x + u * e, z: m.y + v * e, vx: u * k, vz: v * k, h: h + m.w * yaw(t) * cl(t - Math.max(START, m.t || 0), 0, 1800) / 1000, w: m.w }; };
  const wire = (B) => { const o = { x: r2(B.x), y: r2(B.z), u: r2(B.vx), v: r2(B.vz), h: r2(wrap(B.h)), w: B.go || B.t < B.spin ? 0 : B.dir, t: Math.round(B.t) }; if (B.rep) Object.assign(o, B.rep); return o; };
  const cap = (B, m) => { const v = Math.hypot(B.vx, B.vz); if (v > m) { B.vx *= m / v; B.vz *= m / v; } };
  // هل تغيّر ما لا يتوقعه غيري؟ عندها فقط أرسل
  const news = (w, l, t) => { if (!l || w.w !== l.w || w.g !== l.g || t - l.t > 900) return true; const e = pred(l, w.t); return Math.abs(e.x - w.x) + Math.abs(e.z - w.y) > .07 || Math.abs(wrap(e.h - w.h)) > .09; };
  /* inp: { go هل هو ضاغط؟ }، near: [{ id, j, x, z, vx, vz, h, prot }]، on: { hit(o, قوة, أنا المصدوم؟), wall(قوة), pop(o) } */
  function step(B, now, inp, near, on) {
    if (B.out) return; if (now - B.t > 600) { if (!B.go) B.h += B.dir * yaw(now) * (now - 20 - B.t) / 1000; B.t = now - 20; B.vx = B.vz = 0; } // رجع من انقطاع: كان يلف مكانه
    while (B.t < now) {
      const was = B.t, b = B.t = Math.min(now, was + 16), dt = (b - was) / 1000, go = b >= START && !!inp.go;
      if (b < B.spin) { B.run = 0; B.h += dt * 13 * B.dir; const k = Math.exp(-2.6 * dt); B.vx *= k; B.vz *= k; }
      else if (go) {
        if (!B.go) { B.go = true; B.run = 0; } B.run += dt * 1000; const top = VM + (VB - VM) * cl((B.run - WARM) / HEAT, 0, 1), sx = Math.sin(B.h), sz = Math.cos(B.h); let al = B.vx * sx + B.vz * sz; const px = B.vx - sx * al, pz = B.vz - sz * al, g = Math.exp(-GRIP * dt);
        al += cl(top - al, -9 * dt, ACC * dt); B.vx = sx * al + px * g; B.vz = sz * al + pz * g; B.slip = Math.hypot(px, pz); if (al > FAST) B.boost = b + 40;
      } else { if (B.go) { B.go = false; B.run = 0; B.dir = -B.dir; } if (b >= START) B.h += B.dir * yaw(b) * dt; const k = Math.exp(-BRK * dt); B.vx *= k; B.vz *= k; B.slip = Math.hypot(B.vx, B.vz); }
      const fast = b < B.boost;
      near.forEach((o) => {
        let dx = B.x - o.x, dz = B.z - o.z, d = Math.hypot(dx, dz); if (d < D) { if (d < .02) { dx = .02; dz = 0; d = .02; }
          const nx = dx / d, nz = dz / d, p = (D - d) * Math.min(1, dt * 10); B.x += nx * p; B.z += nz * p; const close = -((B.vx - o.vx) * nx + (B.vz - o.vz) * nz);
          if (!o.m && close > .5 && b - (B.last[o.id] || -9e3) > 420) { const into = -(B.vx * nx + B.vz * nz) > close * .5, ram = into && fast, J = ram ? RAM + 1 : Math.min(RAM - 1, close * .6 + 1.2); B.last[o.id] = b; const k = ram ? .35 : 1; B.vx += nx * J * k; B.vz += nz * J * k; cap(B, 13); B.run = 0; if (ram) B.boost = b; else if (!into && Math.hypot(o.vx, o.vz) > FAST) B.spin = Math.max(B.spin, b + 640); B.rep = { g: Math.round(b), j: o.j, p: r2(-nx * J), q: r2(-nz * J) }; if (on && on.hit) on.hit(o, J, !into); } }
        // الدبّوس على البالونة
        if (o.m || o.prot || b < START + 500 || b < B.spin || b - (B.hits[o.id] || -9e3) < PROT) return; const tx = B.x + Math.sin(B.h) * FR, tz = B.z + Math.cos(B.h) * FR, qx = o.x - Math.sin(o.h) * BK, qz = o.z - Math.cos(o.h) * BK;
        if (Math.hypot(tx - qx, tz - qz) < HR) { B.hits[o.id] = b; if (on && on.pop) on.pop(o, Math.round(b)); }
      });
      B.x += B.vx * dt; B.z += B.vz * dt;
      const R = ring(b) - .85 * SC, r = Math.hypot(B.x, B.z); if (r > R) { const nx = B.x / r, nz = B.z / r, w = B.vx * nx + B.vz * nz; B.x = nx * R; B.z = nz * R; if (w > 0) { B.vx -= nx * w * 1.5; B.vz -= nz * w * 1.5; if (w > 2.4 && b - B.wall > 350) { B.wall = b; B.run = 0; if (w > FAST - 1) { B.spin = Math.max(B.spin, b + DAZE); B.boost = 0; } if (on && on.wall) on.wall(w); } } }
    }
  }
  function take(B, me, id, m, now, hit) { // صدمة اكتشفها جهاز غيري وأنا طرفها
    if (!m || !m.g || B.seen[id] === m.g) return; const first = B.seen[id] === undefined; B.seen[id] = m.g; if (B.out || m.j !== me || now - m.g > (first ? 500 : 900) || Math.abs((B.last[id] || -9e3) - m.g) < 500) return;
    B.last[id] = Math.max(m.g, now - 200); B.vx += m.p; B.vz += m.q; cap(B, 13); const J = Math.hypot(m.p, m.q); if (J > RAM) { B.spin = Math.max(B.spin, now + 640); B.boost = 0; } if (hit) hit(id, J);
  }
  const popped = (B, t, o) => { B.spin = Math.max(B.spin, t + SPIN); B.boost = 0; if (o) { const x = B.x - o.x, z = B.z - o.z, l = Math.hypot(x, z) || 1; B.vx += x / l * 4; B.vz += z / l * 4; cap(B, 10); } };
  // بقي وحده: كل خصومه خرجوا (أو غابوا أكثر من 4 ثوانٍ)
  function alone(c, id, m, now, st) { const l = Core.actOf(c.s).filter((i) => Core.foe(c.s, i, id) && c.p[i] && !st.out[i] && !(c.a && c.a[i] && c.a[i].f && !c.a[i].f.o)), here = l.filter((i) => c.p[i].on); if (here.length) { m.al = 0; return false; } if (!m.al) m.al = now + (l.length ? 4000 : 700); return now >= m.al; }
  const lost = (st, id) => ({ o: 0, n: st.n[id] || 0, t: cl(Math.round(st.out[id]), 0, 99999), d: 0 }), crown = (st, id, t) => ({ o: 1, n: st.n[id] || 0, t: Math.min(TIME, Math.round(t)), d: st.life[id] || 0 });

  /* ---------- عقل الآلي: يلف وينتظر لين يصير دبّوسه على بالونة ثم ينطلق، ويخطئ في التقدير. يرجع: ضاغط أم لا ---------- */
  function think(B, t, near, m) {
    const sx = Math.sin(B.h), sz = Math.cos(B.h), R = ring(t) - .85 * SC, q = B.x * sx + B.z * sz, r2_ = B.x * B.x + B.z * B.z, room = -q + Math.sqrt(Math.max(0, q * q - r2_ + R * R)); // كم قدّامي حتى الكفرات
    const rest = (a, b) => { m.go = false; m.at = t + a + Math.random() * b; m.off = (Math.random() - .5) * m.err; return false; }, run = (ms) => { m.go = true; m.end = t + ms; return true; };
    if (m.go) return t >= m.end || room < .5 + Math.hypot(B.vx, B.vz) * m.see ? rest(90, 260) : true; if (t < (m.at || 0) || t < (m.ck || 0)) return false; m.ck = t + 30 + Math.random() * 20;
    const foes = near.filter((o) => !o.m), bx = B.x - sx * BK, bz = B.z - sz * BK, bad = foes.find((o) => { if (o.w || Math.hypot(o.vx, o.vz) < 2.5) return false; const dx = bx - o.x, dz = bz - o.z, d = Math.hypot(dx, dz); return d < 4.4 && (dx * Math.sin(o.h) + dz * Math.cos(o.h)) / (d || 1) > .85; });
    if (bad && room > 2.4) { if (m.bad !== bad.id) { m.bad = bad.id; if (Math.random() < m.wary) return run(260 + Math.random() * 260); } } else m.bad = 0; // فزعة: أحد منطلق على بوالينه
    let hot = null; for (const o of foes) { if (o.prot) continue; let d = Math.hypot(o.x - B.x, o.z - B.z), px = 0, pz = 0, h = 0, T = 0; for (let k = 0; k < 2; k++) { T = d / VM + .15; h = o.h + (o.w || 0) * yaw(t) * T; const e = o.w ? .24 : Math.min(.6, T); px = o.x + o.vx * e - Math.sin(h) * BK - B.x; pz = o.z + o.vz * e - Math.cos(h) * BK - B.z; d = Math.max(.3, Math.hypot(px, pz) - FR * .7); }
      const l = Math.hypot(px, pz) || 1, a = Math.abs(wrap(Math.atan2(px, pz) + m.off - B.h)), side = (px * Math.sin(h) + pz * Math.cos(h)) / l; if (d < 9 && side > -.35 && a < HR * .62 / Math.max(1.4, l) + .03) { hot = [T * 1000 + 120 + Math.random() * 160, d]; break; }
      if (!hot && l > 3.5 && m.t0 && t - m.t0 > m.wait && Math.abs(wrap(Math.atan2(o.x - B.x, o.z - B.z) + m.off - B.h)) < .16) hot = [d / VM * 1000 + 420, d]; } // طوّل بلا فرصة: يصدمه دعسة
    if (hot && room > Math.min(2.2, hot[1])) { m.t0 = t; m.wait = m.bore * (t > S0 ? .55 : 1) * (.6 + Math.random() * .8); return run(hot[0]); } if (!m.t0) { m.t0 = t; m.wait = m.bore; }
    const r = Math.sqrt(r2_); if (r > R - 1.5 && r > 1.6 && q / r < -.8) return run(160 + r / VM * 520); // قربت منه الكفرات: للوسط
    return false;
  }
  const mind = () => ({ wary: .25 + Math.random() * .35, err: .18 + Math.random() * .34, see: .05 + Math.random() * .1, bore: 1500 + Math.random() * 2000, off: (Math.random() - .5) * .4, at: START + 300 + Math.random() * 1500 });

  /* ---------- الترتيب ---------- */
  function rank(s, a) {
    const l = Core.actOf(s), st = replay(s, a), v = {}; l.forEach((i) => { const x = (a && a[i]) || {}, f = x.f; v[i] = st.out[i] ? [0, 0, st.out[i], st.n[i]] : f && f.o ? [1, st.life[i], 0, st.n[i]] : [0, 0, f ? f.t : Math.min(TIME, (x.m && x.m.t) || 0) / 10, st.n[i]]; });
    const cmp = (p, q) => { for (let k = 0; k < 4; k++) if (v[q][k] !== v[p][k]) return v[q][k] - v[p][k]; return 0; }, ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {}, half = Math.ceil(ord.length / 2);
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; ok[i] = place[i] < half ? 1 : 0; n[i] = st.n[i]; }); return { ord, place, ok, n };
  }

  /* ---------- المشهد ---------- */
  const NIGHT = { sky: '#5B4C93', ground: '#A97B58', bounce: '#9c7a92', sun: '#ffe3b8', a: '#AF815D', b: '#B98B66', zen: '#1C1C4A', kind: 'sand' }, TYRE = '#38323A';
  const CSS = `<style>body.pnp,body.pnp #app,body.pnp #fld *{touch-action:none;-webkit-user-select:none;user-select:none}#fld .field{container-type:inline-size;background:#5B4C93}.pn-top{position:absolute;top:8px;left:50%;transform:translateX(-50%) rotate(-1deg);z-index:2;white-space:nowrap;pointer-events:none;font:400 clamp(19px,6.2cqw,44px)/1.15 Lalezar,Tahoma,sans-serif;background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:1px 14px 5px}.pn-top.hot{background:#F0705A}.pn-top.new{animation:pn .28s steps(5)}
.under.pn{font-size:15px;white-space:nowrap;min-height:0}.under.pn>*{background:var(--cream);color:var(--ink);border:2.5px solid var(--ink);padding:0 9px 2px;line-height:1.6;font-weight:700}.under.pn b{display:flex;align-items:center;gap:4px}.under.pn b i{width:17px;height:20px;border:2.5px solid var(--ink);border-radius:50% 50% 46% 46%;background:var(--c,#E8593F)}.under.pn b i.x{background:none;opacity:.3}body.tv .under.pn{font-size:22px}@keyframes pn{0%{transform:translateX(-50%) scale(1.25) rotate(4deg)}}</style>`;
  const SEATS = [[0, 10.6], [-2.4, 10.5], [2.4, 10.5], [-4.7, 9.9], [4.7, 9.9], [-6.7, 8.5], [6.7, 8.5], [-7.9, 6.6], [7.9, 6.6], [-9, 4.6]];

  /* view(host, K, { now(), ring(t), actors(t, dt) → [{ id, me, name, av, col, x, z, vx, vz, h, life, prot, spin, boost, slip, out, win, off, risk }], say(ev, a) }) */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="pn-top" role="status">استعد!</div><div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C } = K, E = Land(K), still = K.still, S = K.stage(F.querySelector('.layer'), { theme: NIGHT, fov: 34, reach: 15 }), chip = F.querySelector('.pn-top'), pops = F.querySelector('.pops'), add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 46; S.scene.fog.far = 104; const hemi = S.scene.children.find((x) => x.isHemisphereLight); if (hemi) hemi.intensity = 1.5; S.scene.children.forEach((x) => { if (x.material && x.material.uniforms && x.material.uniforms.uK) x.material.uniforms.uK.value = 0; }); // سماء ليل صافية S.sun.intensity = 2.1;
    // أرض الساحة: تراب مدكوك مضاء، وعليه آثار كفرات
    const N0 = 1024, tex = K.canvasTex(N0, N0, (x) => { const r = Core.rng('dirt'), c = N0 / 2; x.fillStyle = '#E9B878'; x.fillRect(0, 0, N0, N0); const g = x.createRadialGradient(c, c, 60, c, c, c); g.addColorStop(0, '#F8D79B'); g.addColorStop(.62, '#EDBE80'); g.addColorStop(1, '#C98F5E'); x.fillStyle = g; x.fillRect(0, 0, N0, N0);
      x.lineCap = 'round'; for (let i = 0; i < 22; i++) { const p = c + (r() - .5) * 700, q = c + (r() - .5) * 700, k = 60 + r() * 190, a = r() * 6, b = a + .8 + r() * 1.5; [0, 26].forEach((d) => { x.strokeStyle = `rgba(150,96,58,${.13 + r() * .12})`; x.lineWidth = 13; x.beginPath(); x.arc(p, q, k + d, a, b); x.stroke(); }); }
      for (let i = 0; i < 130; i++) { x.fillStyle = i % 3 ? 'rgba(150,96,58,.28)' : 'rgba(255,240,205,.5)'; x.beginPath(); x.ellipse(r() * N0, r() * N0, 3 + r() * 7, 2 + r() * 4, r() * 3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,246,227,.75)'; x.lineWidth = 12; x.setLineDash([54, 34]); x.beginPath(); x.arc(c, c, 150, 0, 7); x.stroke(); });
    const floor = new T.Mesh(new T.CircleGeometry(R0 + 1, 56), K.naqsh(new T.MeshToonMaterial({ map: tex, gradientMap: K.mat('#fff').gradientMap }), { warm: 2 })); floor.rotation.x = -Math.PI / 2; floor.position.y = .03; floor.receiveShadow = true; add(floor);
    { const q = K.glow(1, '#FFE3AE', .3).material, m = new T.Mesh(new T.PlaneGeometry(19, 19), new T.MeshBasicMaterial({ map: q.map, color: q.color, transparent: true, opacity: .27, blending: 2, depthWrite: false })); m.material.userData.keep = true; m.rotation.x = -Math.PI / 2; m.position.y = .045; add(m); } // ضوء الكشاف على التراب
    const X = Sets.pin && Sets.pin(K, S, E); // قطع بلندر (sets/pin.js)، وبلا الحزمة يبقى الشكل القديم
    // المخيّم وراء الساحة
    const fix = new T.Group(), put = (x, a, y, z, ry = 0) => { fix.add(K.at(x, a, y, z, ry)); return x; }, DUNE = '#8E6550';
    if (!X) { [[-15, -30, 22, 5.5], [6, -34, 26, 7], [22, -27, 18, 5], [-30, -24, 18, 4.4]].forEach(([x, z, w, h], i) => put(E.dune(w, h, 10, i % 2 ? DUNE : '#9A6F58'), x, -.6, z));
    put(E.tent(6.4, 2.8, 3.4), -5.6, 0, -15.4, .14); put(E.tent(5, 2.4, 3), 5.9, 0, -16.2, -.2); put(E.camel(), 11.6, 0, -13.4, -.7); put(E.dallah(1), -1.1, 0, -12.7, .5);
    [[-11.4, -12.6, 1.25], [13.4, -18, 1.6], [-13.6, -18, 1.7], [13.4, -4.6, 1.1]].forEach(([x, z, h]) => put(E.acacia(h), x, 0, z)); [[-11.2, -4.4], [11.6, 1.4], [-11.4, 5], [10.6, 8.4], [-9.8, 10.6], [9.4, 11.6]].forEach(([x, z], i) => put(i % 2 ? E.shrub() : K.stone(.45), x, 0, z, i)); }
    const POST = [[-9.6, -9.6], [-3.2, -11.8], [3.2, -11.8], [9.6, -9.6]], PH = 4.6; if (X) X.camp(POST, PH); else { POST.forEach(([x, z]) => put(K.cyl(.11, .14, PH, '#6B4326', 8, .06), x, PH / 2, z)); const bulbs = []; // حبال لمبات
    for (let i = 0; i < 3; i++) { const [a, b] = POST[i], [c, d] = POST[i + 1], P = []; for (let k = 0; k <= 8; k++) { const u = k / 8, y = PH - .15 - Math.sin(u * Math.PI) * .9; P.push(new T.Vector3(a + (c - a) * u, y, b + (d - b) * u)); if (k && k < 8) bulbs.push([P[k].x, y - .22, P[k].z, (i * 7 + k) % 4]); } fix.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 18, .035, 5), K.flat(C.ink))); }
    add(K.bake(fix)); const BC = ['#FFD86B', '#FF9D88', '#97D2F6', '#A8E0B0'], bm = BC.map((c) => new T.MeshBasicMaterial({ color: c })), bg = new T.SphereGeometry(.17, 10, 8), bInk = K.flat(C.ink); bulbs.forEach((b) => { const m = new T.Mesh(bg, bm[b[3]]), k = new T.Mesh(bg, bInk); k.scale.setScalar(1.3); k.position.z = -.12; const g = K.group(k, m); g.position.set(b[0], b[1], b[2]); add(g); }); }
    const fire = add(K.fire(1.15)); fire.position.set(1.2, 0, -13.1);
    { const n = 120, P = new Float32Array(n * 3), r = Core.rng('star'); for (let i = 0; i < n; i++) { P[i * 3] = (r() - .5) * 120; P[i * 3 + 1] = 12 + r() * 34; P[i * 3 + 2] = -62; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: '#FFF3D0', size: .42, fog: false })); m.frustumCulled = false; add(m); }
    // سور الكفرات: يتحرك إلى الداخل
    const NT = 34, ty = X ? null : (() => { const g = new T.Group(); [0, .4].forEach((y, i) => { g.add(K.at(K.cyl(.62, .62, .38, i ? '#4A434D' : TYRE, 16, .07), 0, .2 + y, 0)); g.add(K.at(K.cyl(.3, .3, .05, '#221D22', 12, 0), 0, .4 + y, 0)); }); return K.bake(g); })(), ty2 = X ? null : (() => { const g = new T.Group(); g.add(K.at(K.cyl(.62, .62, .38, TYRE, 16, .07), 0, .2, 0), K.at(K.cyl(.62, .62, .38, '#E8593F', 16, .07), 0, .6, 0), K.at(K.cyl(.3, .3, .05, '#FFF6E3', 12, 0), 0, .8, 0)); return K.bake(g); })();
    const TY = X ? X.tyres(NT) : [...Array(NT)].map((_, i) => { const g = i ? (i % 2 ? ty : ty2).clone() : ty2; return add(g); });
    // آثار الكفرات على التراب
    const MK = still ? 0 : 200, mark = MK ? new T.InstancedMesh(new T.PlaneGeometry(.2, .62).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#7A4B30', transparent: true, opacity: .34, depthWrite: false }), MK) : null, M4 = new T.Matrix4(), Qa = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), ONE = new T.Vector3(1, 1, 1); let mi = 0; if (mark) { M4.makeScale(0, 0, 0); for (let i = 0; i < MK; i++) mark.setMatrixAt(i, M4); mark.frustumCulled = false; mark.renderOrder = 1; add(mark); }
    const skid = (x, z, h) => { if (!mark) return; [-.5, .5].forEach((s) => { M4.compose(V1.set(x + Math.cos(h) * s * SC - Math.sin(h) * .55 * SC, .055, z - Math.sin(h) * s * SC - Math.cos(h) * .55 * SC), Qa.setFromEuler(Eu.set(0, h, 0)), ONE); mark.setMatrixAt(mi, M4); mi = (mi + 1) % MK; }); mark.instanceMatrix.needsUpdate = true; };

    /* الدبّاب: جسم بلون صاحبه، أربع كفرات، مقود، دبّوس قدّام، وبوالين مربوطة ورا */
    const quad = (col) => { if (X) return X.quad(col); const g = new T.Group(), a = (x, y, z, m) => g.add(K.at(m, x, y, z)); a(0, .56, 0, K.box(.62, .3, 1.5, col, .06)); [.58, -.58].forEach((z) => a(0, .78, z, K.box(1.3, .15, .62, col, .06))); a(0, .86, -.22, K.box(.5, .2, .8, '#4A3B38', .05)); a(0, .5, 0, K.box(1.0, .1, .7, '#4A434D', .05));
      [[-.6, .6], [.6, .6], [-.6, -.6], [.6, -.6]].forEach(([x, z]) => { const w = K.cyl(.37, .37, .36, TYRE, 14, .06), h = K.cyl(.17, .17, .4, '#FFF6E3', 10, 0); w.rotation.z = h.rotation.z = Math.PI / 2; a(x, .37, z, w); a(x, .37, z, h); });
      const bar = K.box(1.0, .1, .1, '#4A434D', .05); a(0, 1.2, .42, bar); const st = K.cyl(.07, .08, .5, '#4A434D', 8, .05); st.rotation.x = -.35; a(0, 1.0, .5, st); [-.28, .28].forEach((x) => a(x, .8, .9, K.ball(.11, C.yel, .045)));
      const nd = K.cone(.13, 1.05, '#DCE5EC', 10, .055); nd.rotation.x = Math.PI / 2; a(0, .62, 1.32, nd); a(0, .62, .84, K.ball(.22, C.red, .06)); const nb = K.bake(g); return nb; };
    const balloon = (col) => { const b = K.ball(.5, col, .07); b.scale.set(1, 1.16, 1); const k = K.cone(.11, .16, col, 8, .05); k.position.y = -.62; const sh = new T.Mesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); sh.position.set(-.17, .24, .4); sh.scale.set(1, 1.5, .4); return K.group(b, k, sh); };
    const strM = K.flat('#FFF6E3'), strG = new T.CylinderGeometry(.022, .022, 1, 5); strG.translate(0, .5, 0); const Y1 = new T.Vector3(0, 1, 0), A3 = new T.Vector3();
    const starsOf = () => { const g = new T.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.094; g.add(K.at(K.ball(.14, C.yel, .05), Math.cos(a) * .75, 0, Math.sin(a) * .75)); } const b = K.bake(g); b.visible = false; return add(b); };
    const H = {}, V3 = new T.Vector3(); let live = true, chipK = null, pan = 0, n0 = o.now();
    const pop = (x, y, z, html, cls = '', ms = 1500) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls === 'mini' ? 19 : 28; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 18, 88) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const mk = (a, i) => { const g = new T.Group(), q = quad(a.col), h = K.hero(a.av); h.scale.setScalar(.82); h.position.set(0, .52, -.2); const tilt = K.group(q, h); g.add(tilt); add(g); const bs = [0, 1].map(() => { const b = balloon(a.col), s = new T.Mesh(strG, strM); add(b); add(s); return { b, s, on: true, x: 0, y: 0, z: 0, init: false }; }); const nm = a.me || !a.name ? null : add(K.label(a.name, { h: .92, top: true })); return { g, tilt, h, bs, nm, i, st: starsOf(), ry: a.h, sq: 0, u: a.out ? 99 : -1, x: a.x, z: a.z, life: a.life, tr: 0, lean: 0, win: 0 }; };
    // حلقة تحت دبّابي، وسهم فوقي
    const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 30), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, ringW = rg(1.22, 1.44, C.yel, .08), dart = (() => { const sh = (w, d, e) => { const q = new T.Shape(); q.moveTo(-w, 0); q.lineTo(0, w * .9); q.lineTo(w, 0); q.lineTo(w, -d); q.lineTo(0, w * .9 - d); q.lineTo(-w, -d); q.closePath(); const m = new T.Mesh(new T.ShapeGeometry(q), new T.MeshBasicMaterial({ color: e, transparent: true, depthWrite: false })); m.rotation.x = Math.PI / 2; m.scale.z = -1; return m; }, g = new T.Group(); [0, 1, 2].forEach((i) => { const c = new T.Group(), a = sh(.74, .66, C.ink), b = sh(.56, .36, C.yel); a.position.y = .09; b.position.set(0, .1, -.13); a.renderOrder = 2; b.renderOrder = 3; c.add(a, b); c.position.z = 2.5 + i * 1.05; g.add(c); }); g.visible = false; S.add(g); return g; })(), foot = K.group(ringW, rg(1.12, 1.54, C.ink, .07)), you = K.label('أنت', { h: 1, bg: C.yel, top: true }); you.renderOrder = 12; foot.visible = you.visible = false; S.add(foot, you);
    S.loop((ts, sdt) => {
      if (!live) return; const t = o.now(), dt = cl((t - n0) / 1000, 0, .4); n0 = t; const qs = Math.floor(ts * 12) / 12, L = o.actors(t, dt), R = (o.ring || ring)(t) + .1; let left = 0, me = null, seat = null; fire.tick && fire.tick(ts);
      TY.forEach((g, i) => { const a = i / NT * TAU, sh = t > S0 && t < S1 && !still && !o.demo ? Math.sin(ts * 22 + i * 2) * .025 : 0; g.position.set(Math.cos(a) * (R + sh), i % 2 ? .004 : 0, Math.sin(a) * (R + sh)); g.rotation.y = a * 3; }); if (X) X.tick(ts);
      L.filter((a) => a.out).sort((a, b) => a.out - b.out).forEach((a) => { const h = H[a.id]; if (h && h.seat === undefined) { const used = Object.values(H).map((q) => q.seat); h.seat = a.me && !used.includes(0) ? 0 : [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].find((k) => !used.includes(k)); } });
      L.forEach((a, i) => { const h = H[a.id] || (H[a.id] = mk(a, i)), g = h.g; if (!a.out) left++; if (a.life < h.life) { const k = h.life - 1, b = h.bs[Math.max(0, k)]; h.life = a.life; if (b.on) { b.on = false; b.b.visible = b.s.visible = false; S.puff(b.b.position.x, b.b.position.y, b.b.position.z, [a.col, a.col, '#fff'], a.me ? 18 : 12, 5.5); o.say('pop', a, b.b.position); } h.sq = 1; }
        let x = a.x, z = a.z, y = 0, ry = a.h, s = SC, sp = Math.hypot(a.vx || 0, a.vz || 0);
        if (a.out) { // يطير فوق الكفرات إلى مكان المتفرجين
          if (h.seat === undefined) h.seat = Math.min(9, i + 1); if (h.u < 0) { h.u = 0; h.x = g.position.x; h.z = g.position.z; h.r0 = h.ry; o.say('out', a); } h.u += dt; const k = still ? 1 : cl((h.u - .35) / .95, 0, 1), q = SEATS[h.seat]; x = h.x + (q[0] - h.x) * k; z = h.z + (q[1] - h.z) * k; y = Math.sin(k * Math.PI) * 3.6; ry = h.r0 + (1 - k) * 0 + k * 9.2 + (Math.atan2(-q[0] * .25, -1) - h.r0 - 9.2) * (k >= 1 ? 1 : 0); s = SC * (1 - .12 * k); sp = 0; if (k >= 1 && !h.land) { h.land = 1; if (h.u < 4) { S.puff(q[0], .4, q[1], ['#E9B878', '#C98F5E', '#fff'], 12, 4); o.say('land', a); } } if (a.me) seat = [x, z]; h.sx = x; h.sz = z; }
        if (a.out) h.ry = ry; else h.ry += wrap(ry - h.ry) * Math.min(1, sdt * (a.live || a.spin ? 40 : 26)); h.sq = Math.max(0, h.sq - sdt * 2.6); const w = Math.sin(h.sq * 12) * h.sq * .16, da = wrap(h.ry - (h.pr === undefined ? h.ry : h.pr)); h.pr = h.ry; h.lean += (cl(-da / Math.max(.008, sdt) * .05, -.24, .24) - h.lean) * Math.min(1, sdt * 8);
        g.position.set(x, y + (still || a.out ? 0 : Math.abs(Math.sin(ts * 19 + i)) * Math.min(.07, sp * .013)), z); g.rotation.set(0, h.ry, 0); g.scale.set(s * (1 + w), s * (1 - w), s * (1 + w)); h.tilt.rotation.set(a.boost ? -.16 : 0, 0, a.out ? 0 : h.lean); g.visible = !(a.prot && !a.out && Math.floor(t / 90) % 2);
        h.h.anim(a.win ? 'cheer' : a.out && h.land ? 'wave' : a.spin || a.out ? 'fall' : 'idle').mood(a.win ? 'happy' : a.out ? 'dizzy' : a.spin ? 'dizzy' : a.off ? 'sleep' : a.risk ? 'shock' : a.boost ? 'angry' : sp > 1 ? 'sly' : 'idle').tick(ts); { const p = h.h.parts; p.L.rotation.set(-1.2, 0, -.34); p.R.rotation.set(-1.2, 0, .34); p.L.position.y = p.R.position.y = .5; p.up.position.y = 0; if (!a.win && !a.out && !a.spin) { p.al.rotation.set(-1.05, 0, .1); p.ar.rotation.set(-1.05, 0, -.1); if (X) X.ride(h, a); } }
        // البوالين: مربوطة بالمؤخرة وتتأخر عن الحركة
        const n = h.bs.filter((b) => b.on).length; let k = 0; h.bs.forEach((b) => { if (!b.on) return; const sd = n > 1 ? (k++ ? .42 : -.42) : 0, bx = x - Math.sin(h.ry) * BK * (s / SC) + Math.cos(h.ry) * sd * s, bz = z - Math.cos(h.ry) * BK * (s / SC) - Math.sin(h.ry) * sd * s, by = y + (1.62 + (sd > 0 ? .16 : 0) + (still ? 0 : Math.sin(qs * 3 + i + sd) * .05)) * s; if (!b.init) { b.init = true; b.x = bx; b.y = by; b.z = bz; } const e = still ? 1 : Math.min(1, sdt * 13); b.x += (bx - b.x) * e; b.y += (by - b.y) * e; b.z += (bz - b.z) * e; const jt = a.risk && !still ? Math.sin(ts * 50) * .05 : 0;
          b.b.position.set(b.x + jt, b.y, b.z); b.b.scale.setScalar(s); b.b.visible = b.s.visible = g.visible; const ax = x - Math.sin(h.ry) * .8 * s, az = z - Math.cos(h.ry) * .8 * s, ay = y + .82 * s; A3.set(b.x + jt - ax, b.y - .62 * s - ay, b.z - az); const len = A3.length(); b.s.position.set(ax, ay, az); b.s.scale.set(1, Math.max(.05, len), 1); b.s.quaternion.setFromUnitVectors(Y1, A3.normalize()); });
        h.st.visible = !!a.spin && !a.out; if (h.st.visible) { h.st.position.set(x, 2.7 * s, z); h.st.rotation.y = -ts * 8; }
        h.tr += sp * sdt; if (!a.out && h.tr > (a.boost ? .45 : .62)) { h.tr = 0; if (a.slip > 1.1 || a.boost || a.spin || Math.abs(da) > .035) skid(x, z, h.ry); if (sp > 3.2 && Math.random() < (a.boost ? 1 : .45)) S.puff(x - Math.sin(h.ry) * .9, .25, z - Math.cos(h.ry) * .9, ['#E9B878', '#F8D79B', '#D9A56C'], a.boost ? 3 : 1, 2); }
        if (a.win && !h.win) { h.win = 1; S.puff(x, 2.6, z, [C.yel, C.red, '#fff', '#6FB1E0'], a.me ? 26 : 12, 6); o.say('win', a); }
        if (h.nm) { h.nm.visible = !a.out || !!h.land; h.nm.position.set(x, y + 3.05 * s, z); } if (a.me && !a.out) me = a; });
      Object.keys(H).forEach((i) => { if (!L.some((a) => a.id === i)) { const h = H[i]; h.g.visible = h.st.visible = false; h.bs.forEach((b) => { b.b.visible = b.s.visible = false; }); if (h.nm) h.nm.visible = false; } });
      const hot = !!(me && me.risk), k = t < START ? 'استعد!' : o.demo ? '' : hot ? 'وراك!' : t > S0 && t < S0 + 1900 ? 'الساحة تضيق!' : left === 1 ? 'باقي واحد' : left === 2 ? 'باقي اثنين' : left ? `باقي ${left}` : ''; if (k !== chipK) { chipK = k; chip.hidden = !k; chip.textContent = k; chip.classList.toggle('hot', hot || k === 'الساحة تضيق!'); chip.classList.remove('new'); void chip.offsetWidth; chip.classList.add('new'); if (hot) o.say('risk', me); if (k === 'الساحة تضيق!') o.say('ring'); }
      foot.visible = you.visible = !!me; dart.visible = !!me && !me.go && !me.spin && t > START - 1500; if (dart.visible) { dart.position.set(me.x, 0, me.z); dart.rotation.y = me.h; dart.scale.setScalar(SC); dart.children.forEach((q, i) => { const k = still ? 1 : .7 + .3 * Math.max(0, Math.sin(qs * 7 - i * 1.1)); q.children.forEach((z) => { z.material.opacity = k; }); }); } if (me) { const b = still ? 0 : Math.abs(Math.sin(qs * 5)) * .18; foot.position.set(me.x, 0, me.z); foot.scale.setScalar(SC); ringW.material.color.set(hot ? C.red : C.yel); you.position.set(me.x, 3.05 * SC + b, me.z); } else if (seat) { you.visible = true; you.position.set(seat[0], 2.9, seat[1]); }
      const hm = S.home, e = Math.min(1, t / 1700), zz = still || e >= 1 || o.demo ? 1 : 1 - Math.pow(1 - e, 3); pan += ((me ? me.x * .05 : 0) - pan) * Math.min(1, sdt * 2); S.cam.position.copy(hm.p); S.cam.position.x += pan; if (zz < 1) S.cam.position.lerp(V3.set(5, 6, 3), (1 - zz) * .7); S.cam.lookAt(hm.l.x, hm.l.y + (1 - zz) * 2, hm.l.z - (1 - zz) * 12);
    });
    S.fit([[-R0 - .7, 0, 0], [R0 + .7, 0, 0], [-6.9, .4, 9.2], [6.9, .4, 9.2], [0, 0, 11.7], [0, 4.6, -13.4]], [0, 1, 1.12], .012);
    return { S, H, F, pop, now: o.now, bump(id, s = 1) { if (H[id]) H[id].sq = Math.max(H[id].sq, s); }, stop() { if (!live) return; live = false; S.stop(); } };
  }

  /* ---------- اللعب ---------- */
  const SAY = { pop: ['طق!', 'فقعتها!', 'طاااق!'], mine: ['راحت وحدة!', 'انتبه وراك!'], out: ['خلصت بوالينك!', 'ما بقى شي!'], win: ['ملك الثمامة!', 'كفووو!', 'دبّوسك ذهب!'] };
  // زر واحد: الشاشة كلها (عدا الأزرار)، أو المسافة على الحاسوب
  function press(fn) {
    const P = { go: false }, ids = new Set(), btn = (e) => e.target && e.target.closest && e.target.closest('button,a,input,#sheet'); let k = false; const set = () => { const g = k || ids.size > 0; if (g && !P.go && fn) fn(); P.go = g; };
    const dn = (e) => { if (btn(e)) return; ids.add(e.pointerId); set(); }, up = (e) => { if (ids.delete(e.pointerId)) set(); }, key = (v) => (e) => { if (!['Space', 'ArrowUp', 'KeyW'].includes(e.code) || btn(e)) return; e.preventDefault(); k = v; set(); }, kd = key(true), ku = key(false), off = () => { ids.clear(); k = false; set(); }, menu = (e) => { if (!btn(e)) e.preventDefault(); };
    const L = [['pointerdown', dn], ['pointerup', up], ['pointercancel', up], ['keydown', kd], ['keyup', ku], ['blur', off], ['contextmenu', menu]]; L.forEach(([n, f]) => addEventListener(n, f)); document.body.classList.add('pnp');
    P.stop = () => { L.forEach(([n, f]) => removeEventListener(n, f)); document.body.classList.remove('pnp'); }; return P;
  }
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  let cur = null, pad = null, un = null, gen = 0, bots = {}, botK = '', mis = null;

  const UI = {
    get cur() { return cur; }, get bots() { return bots; },
    stop() { gen++; if (mis) mis.stop(); mis = null; if (cur) cur.stop(); cur = null; if (pad) pad.stop(); pad = null; if (un) un(); un = null; UI.me = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? '<div class="under pn"><span id="pnh">اضغط ينطلق، وارفع يلف</span><b id="pnb"><i></i><i></i></b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    // حالة أي لاعب الآن: من جسمه المحلي إن كنت أحركه، وإلا من آخر رسالة
    state(c, id, t) { const l = id === c.me ? UI.me : c.boss() && bots[id] && botK === c.s.k ? bots[id] : null, m = l ? wire(l) : (c.a && c.a[id] && c.a[id].m) || null; if (l) return { x: l.x, z: l.z, vx: l.vx, vz: l.vz, h: l.h, m, boost: l.boost, spin: l.spin, slip: l.slip, w: m.w }; if (!m) { const s = spawn(c.s, id); return { x: s[0], z: s[1], vx: 0, vz: 0, h: s[2] + s[3] * W0 * Math.max(0, t - START) / 1000, w: s[3], m: null }; } return Object.assign(pred(m, t), { m }); },
    play(c, el) { size(Core.actOf(c.s).length);
      const my = ++gen, mine = plays(c), box = el.querySelector('#fld'), now = () => c.now() - c.s.t0, all = Core.actOf(c.s), ids = () => all.filter((i) => c.p[i]), act = (i) => (c.a && c.a[i]) || {}, col = Cast.uniq(all, c.p);
      if (botK !== c.s.k) { bots = {}; botK = c.s.k; }
      let B = null, told = false, sent = null, st = replay(c.s, c.a), lifeK = -1; const mm = {}, J0 = all.indexOf(c.me), shown = {};
      if (mine) { const m = act(c.me).m, s = spawn(c.s, c.me); B = m ? body(m.x, m.y, m.h || 0, m.t || 0, null, m.w) : body(s[0], s[1], s[2], 0, null, s[3]); B.k = Object.keys(act(c.me).s || {}).filter((k) => +k < 500).length; B.out = act(c.me).f || null; B.life = st.life[c.me]; told = !!B.out; if (m && m.g) B.rep = { g: m.g, j: m.j, p: m.p, q: m.q }; UI.me = B; }
      const finish = (f) => { if (told) return; told = true; c.submit('f', f); };
      const hint = () => { const h = el.querySelector('#pnh'), b = el.querySelector('#pnb'); if (b && B) { b.style.setProperty('--c', col[c.me]); const n = st.out[c.me] ? 0 : st.life[c.me]; b.querySelectorAll('i').forEach((x, i) => x.classList.toggle('x', i >= n)); } if (h && B && B.out) h.textContent = B.out.o ? 'بالونتك سليمة! كفو' : 'خلصت بوالينك! تفرّج عليهم'; };
      if (mine) c.onTimeout(() => { if (told) return; st = replay(c.s, c.a); B.out = st.out[c.me] ? lost(st, c.me) : crown(st, c.me, TIME); finish(B.out); hint(); });
      const dead = () => { const h = el.querySelector('.under'); if (h) h.hidden = true; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; if (mine && !told) c.later(9000, () => { B.out = B.out || { o: 0, n: 0, t: 0, d: 0 }; finish(B.out); }); };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return;
        const bang = (id, J, got) => { cur.bump(got ? c.me : id, Math.min(1, .35 + J * .08)); const p = shown[id]; if (p) cur.S.puff((p.x + B.x) / 2, .8, (p.z + B.z) / 2, ['#fff', '#E9B878', '#F7C94B'], J > 5 ? 8 : 4, 2 + J * .35); Snd.play('thud', Math.min(1, .35 + J * .08), 1.4 - J * .04); if (J > 5) cur.S.shake(.12 + J * .02); buzz(got ? 25 : 12); };
        const on = { hit: (o, J, got) => bang(o.id, J, got), wall: (w) => { Snd.play('lid', Math.min(.9, .25 + w * .08), .7); cur.S.puff(B.x, .5, B.z, ['#4A434D', '#E9B878'], 4, 2.4); buzz(10); }, pop: (o, t) => { c.submit('s/' + B.k++, { t, j: o.j }); buzz([20, 20, 40]); } };
        cur = view(box, K, { now, say(ev, a, p) {
          if (ev === 'pop') { const by = st.by[a.id], me = a.me, mineHit = by === c.me; Snd.play('pop', me || mineHit ? 1 : .6, 1 + Math.random() * .2); cur.S.shake(me ? .4 : mineHit ? .25 : .08); if (me) { buzz([40, 30, 60]); cur.pop(a.x, 2.6, a.z, st.life[c.me] > 0 ? (by && c.p[by] ? `فقعها ${c.nm(by)}!` : pick(SAY.mine)) : pick(SAY.out), 'blue', 1700); } else cur.pop(p.x, p.y, p.z, mineHit ? pick(SAY.pop) : 'طق!', mineHit ? 'gold' : 'mini', mineHit ? 1200 : 900); hint(); }
          if (ev === 'out') Snd.play('cloth', a.me ? 1 : .5, 1.2); if (ev === 'land') Snd.play('thud', a.me ? .8 : .35, 1.1); if (ev === 'risk') { Snd.play('stick', .5, 1.5); buzz(15); } if (ev === 'ring') Snd.play('slide', .8, .6);
          if (ev === 'win') { Snd.play(a.me ? 'win' : 'stamp', a.me ? 1 : .5); if (a.me) { buzz(40); cur.pop(0, 3, 2, pick(SAY.win), 'gold', 2200); hint(); } }
        }, actors(t, dt) {
          st = replay(c.s, c.a); const e = 1 - Math.exp(-dt * 13), prot = (i) => t - st.last[i] < PROT, L = ids().map((i) => {
            const p = c.p[i], f = act(i).f, base = { id: i, j: all.indexOf(i), name: p.n, av: p.av, col: col[i], life: st.out[i] ? 0 : st.life[i], prot: prot(i), out: st.out[i] || 0, win: !st.out[i] && !!(i === c.me ? B.out && B.out.o : f && f.o) }; if (i === c.me) return Object.assign(base, { me: true, live: true });
            const q = UI.state(c, i, t), s = shown[i] || (shown[i] = { x: q.x, z: q.z, h: q.h, vx: 0, vz: 0 }); if (!st.out[i]) { s.x += s.vx * dt; s.z += s.vz * dt; s.x += (q.x - s.x) * e; s.z += (q.z - s.z) * e; s.h = q.h; s.vx = q.vx; s.vz = q.vz; }
            return Object.assign(base, { x: s.x, z: s.z, h: s.h, vx: s.vx, vz: s.vz, spin: t - st.last[i] < SPIN, boost: Math.hypot(s.vx, s.vz) > FAST, slip: q.slip || 0, off: !p.on, m0: q.m }); });
          if (B) {
            const inp = pad || { go: false }; if (B.life !== st.life[c.me]) { if (st.life[c.me] < B.life && t - st.last[c.me] < 1500) popped(B, t, L.find((q) => q.id === st.by[c.me])); B.life = st.life[c.me]; }
            if (!B.out) {
              const foes = Core.kin(c.s, c.me, L.filter((a) => !a.me && !a.out)); L.forEach((a) => { if (!a.me && !a.out) take(B, J0, a.id, a.m0, t, (id, J) => bang(id, J, 1)); });
              if (!st.out[c.me]) step(B, t, inp, foes, on); else B.t = t;
              if (st.out[c.me] && t > st.out[c.me] + 350) B.out = lost(st, c.me); else if (!st.out[c.me] && t > START && alone(c, c.me, mm, t, st)) B.out = crown(st, c.me, t);
              if (B.out) { finish(B.out); hint(); } else if (t > START - 200 && !st.out[c.me]) { const w = wire(B); if (news(w, sent, t)) { if (Math.hypot(w.u, w.v) < .12) w.u = w.v = 0; if (c.live(c.me, w)) sent = w; } }
            }
            const a = L.find((q) => q.me); if (a) { const bx = B.x - Math.sin(B.h) * BK, bz = B.z - Math.cos(B.h) * BK; Object.assign(a, { x: B.x, z: B.z, h: B.h, vx: B.out ? 0 : B.vx, vz: B.out ? 0 : B.vz, spin: B.t < B.spin, boost: B.t < B.boost, go: B.go || !!B.out, slip: B.slip || 0, risk: !B.out && !a.out && !a.prot && t > START + 500 && L.some((o) => { if (o.me || o.out || !Core.foe(c.s, o.id, c.me)) return false; const dx = bx - o.x, dz = bz - o.z, d = Math.hypot(dx, dz); return d < 3.7 * SC && (dx * Math.sin(o.h) + dz * Math.cos(o.h)) / (d || 1) > .8; }) }); }
            if (lifeK !== st.life[c.me]) { lifeK = st.life[c.me]; hint(); }
          }
          if (c.boss()) Object.keys(bots).forEach((i) => { const q = bots[i]; if (!q.out && !act(i).f && q.m) drive(c, i, q, t, st); });
          if (mis) { mis.tick(t, L.map((a) => Object.assign({}, a, { out: a.out ? { o: 0 } : a.win ? { o: 1 } : null }))); if (mis.on && pad) { pad.stop(); pad = null; } } return L;
        } });
        mis = Mischief.play(c, { K, S: cur.S, F: cur.F, under: el.querySelector('.under'), y: .05, r: 1.3, seat: (i) => { const h = cur && cur.H[i]; return h && h.g.position; }, keep: (x, z) => { const d = Math.hypot(x, z), m = ring(now()) - 1; return d > m ? [x / d * m, z / d * m] : [x, z]; }, push(i, x, z) { const b = i === c.me ? B : bots[i]; if (b && !b.out) { b.vx += x * 1.3; b.vz += z * 1.3; cap(b, 12); if (cur) cur.bump(i, .7); } }, pop: (x, z, h, k, ms) => cur && cur.pop(x, 2, z, h, k, ms) });
        hint();
        if (B && !B.out) {
          pad = press(() => { if (!B || B.out || now() < START || now() < B.spin) return; cur.S.puff(B.x - Math.sin(B.h), .3, B.z - Math.cos(B.h), ['#F8D79B', '#E9B878', '#fff'], 5, 2.4); Snd.play('slide', .45, 1.5); });
        }
        if (now() < START - 600) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>ليل الثمامة</b><span>طق بوالينهم واحمِ بوالينك!</span>'; cur.F.append(e); setTimeout(() => e.remove(), START - now()); }
      };
      if (!W3.ok()) return dead(); Sets.open('duo').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.stack); dead(); });
    },
    update() {},
    bot(c, id, m, late) { size(Core.actOf(c.s).length);
      if (m.f) return; const t = c.now() - c.s.t0; if (t <= 0) return; if (botK !== c.s.k) { bots = {}; botK = c.s.k; } const st = replay(c.s, c.a);
      let B = bots[id]; if (!B) { const q = c.a && c.a[id], s = spawn(c.s, id); B = bots[id] = q && q.m ? body(q.m.x, q.m.y, q.m.h || 0, q.m.t || 0, q.m) : body(s[0], s[1], s[2], 0, null, s[3]); B.k = Object.keys((q && q.s) || {}).filter((k) => +k < 500).length; B.life = st.life[id]; B.m = mind(); }
      drive(c, id, B, t, st); if (st.out[id]) { if (t > st.out[id] + 350 || late) B.out = lost(st, id); } else if (late || (t > START && alone(c, id, m, t, st))) B.out = crown(st, id, late ? TIME : t);
      if (B.out) { m.f = 1; c.put(id, 'f', B.out); return; }
      const w = wire(B); if (t > START && !st.out[id] && news(w, m.w, t) && c.live(id, w)) m.w = w;
    },
    show(c) {
      const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), in_ = pos >= 0, h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], st = replay(c.s, c.a), n = (k) => (k === 1 ? 'بالونة' : k === 2 ? 'بالونتين' : k <= 10 ? `${k} بوالين` : `${k} بالونة`);
      const t = in_ && pos === 0 ? pk(['ملك الثمامة!', 'كفو يا معلّم!', 'ما أحد لحق وراك!']) : in_ && pos === o.length - 1 ? pk(['طقّوك وراحوا!', 'أفا! ولا بالونة', 'احمِ وراك المرة الجاية']) : `${c.nm(top)} ملك الثمامة!`, lose = o.length > 2 ? o[o.length - 1] : null;
      const say = (i) => { const k = S.n[i] || 0, a = k ? `طق ${n(k)}` : 'ما طق شي'; return st.out[i] ? `${a}${st.by[i] && c.p[st.by[i]] ? `، وفقعه ${c.nm(st.by[i])}` : ''}` : `${a}، وبقى له ${n(st.life[i])}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, k) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - k) * .28}s"><div class="${i === lose ? 'boxed' : k === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, k === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}${Mischief.tag(c, i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };
  // خطوة للآلي: يرى غيره كما يراهم اللاعب
  function drive(c, id, B, t, st) {
    if (B.out) return; if (st.out[id]) { B.t = t; return; } const all = Core.actOf(c.s), me = all.indexOf(id), near = Core.kin(c.s, id, all.filter((i) => i !== id && c.p[i] && !st.out[i]).map((i) => { const q = UI.state(c, i, t); return { id: i, j: all.indexOf(i), x: q.x, z: q.z, vx: q.vx, vz: q.vz, h: q.h, w: q.w, m0: q.m, prot: t - st.last[i] < PROT }; }));
    if (B.life !== st.life[id]) { if (st.life[id] < B.life && t - st.last[id] < 1500) popped(B, t, near.find((q) => q.id === st.by[id])); B.life = st.life[id]; }
    near.forEach((o) => take(B, me, o.id, o.m0, t)); if (!near.some((o) => c.p[o.id] && !c.p[o.id].b) && !B.m.wild) { B.m.wild = 1; B.m.wary *= .3; B.m.bore *= .4; B.m.err *= .6; } // خرج كل الناس: ينتهون بسرعة
    const dg = mis && mis.dodge(id); step(B, t, { go: t >= START && (dg ? (Math.sin(B.h) * dg.x + Math.cos(B.h) * dg.y) / (Math.hypot(dg.x, dg.y) || 1) > .45 : think(B, t, near, B.m)) }, near, { pop: (o, tt) => c.put(id, 's/' + B.k++, { t: tt, j: o.j }) });
  }

  /* ---------- الشرح ---------- */
  const STEPS = ['دبّابك يلف حول نفسه', 'اضغط ينطلق، وارفع يلف', 'طق بوالينهم واحمِ بوالينك!'];
  /* مشهد الشرح يلعب بمحرك اللعبة نفسه: نفس البداية ونفس أوقات الضغط، فتخرج نفس الطقّتين كل مرة */
  function script() {
    size(2); const P = [body(-4.855, 2.131, .558, START, null, 1), body(2.721, -1.325, -2.441, START, null, -1)], GO = [[[2500, 3033], [4718, 5291]], [[7580, 8158]]], pops = []; let at = 0;
    return { P, GO, pops, on: (i, t) => GO[i].some(([a, b]) => t >= a && t < b), run(t) { while (at + 16 <= t) { at += 16; const n = START + at, o = P.map((b, i) => ({ id: 'd' + i, j: i, x: b.x, z: b.z, vx: b.vx, vz: b.vz, h: b.h, prot: pops.some((p) => p.v === i && at - p.t < PROT) })); P.forEach((B, i) => step(B, n, { go: this.on(i, at) }, [o[1 - i]], { pop() { pops.push({ v: 1 - i, t: at }); popped(P[1 - i], n, P[i]); } })); } return P; } };
  }
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  function demo(root, av, wait, av2) { size(2);
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const go = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); }; wait(2400, () => go(1)); wait(4600, () => go(2)); const V = { stop() { UI.stop(); } };
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;padding:20px;cursor:default'; f.innerHTML = `<div style="width:62%">${Cast.svg(av, 'happy')}</div>`; return V; }
    const sim = script(), A = [{ id: 'd1', me: true, av, col: Cast.COL[+av[1]] }, { id: 'd2', name: '', av: av2 || '61', col: Cast.COL[+(av2 || '61')[1]] }];
    const t0 = performance.now(), now = () => performance.now() - t0; let hand = null;
    Sets.open('duo', root).then((K) => {
      if (my !== gen || !root.isConnected) return;
      cur = view(root.querySelector('#fld'), K, { demo: true, ring: () => R0, now: () => now() + START, say(ev, a, p) { if (ev === 'pop') { Snd.play('pop', .9); cur.pop(p.x, p.y, p.z, a.me ? 'راحت وحدة!' : 'طق!', a.me ? 'blue' : 'gold', 1300); cur.S.shake(.2); } },
        actors() { const t = Math.min(now(), 9800), P = sim.run(t), n = START + t; return A.map((a, i) => { const q = P[i], k = sim.pops.filter((p) => p.v === i), hit = k.length && t - k[0].t < PROT; return { id: a.id, me: a.me, name: '', av: a.av, col: a.col, x: q.x, z: q.z, h: q.h, vx: q.vx, vz: q.vz, life: LIFE - k.length, prot: hit && t - k[0].t > SPIN, spin: n < q.spin, boost: n < q.boost, go: q.go, slip: q.slip || 0, out: 0, win: 0, risk: a.me && t > 7300 && !k.length, live: true }; }); } });
      const F = cur.F; hand = document.createElement('div'); hand.className = 'hand'; hand.style.opacity = 0; hand.style.zIndex = 3; hand.innerHTML = HAND; F.append(hand); const tk = () => { if (my !== gen || !hand.isConnected) return; const t = now(), dn = sim.on(0, t); hand.style.opacity = t > 1700 && t < 5700 ? 1 : 0; hand.style.left = '52%'; hand.style.top = dn ? '79%' : '84%'; hand.style.scale = dn ? '.86' : '1'; if (t < 5900) requestAnimationFrame(tk); }; tk();
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({
    id: 'pin', name: 'دبّوس وبالونة', time: TIME, ui: UI, demo, rank, STEPS, mis: true,
    vs: { tip: 'طقّوا بوالين خصومكم، ودبّوسك ما يضر خويك. الفريق اللي يبقى منه أكثر يفوز', unit: 'باقي', show: Core.left, score: (s, a, fin) => Core.stand(s, a, fin, TIME) },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && !x.f.o ? '×' : ''),
    RULES: ['دبّابك يلف حول نفسه. اضغط على الشاشة ينطلق قدّامه، وارفع إصبعك يرجع يلف للجهة الثانية', 'طوّل الضغط يسرع وتصير دعسة: من تصدمه بها يدوخ، وإن دخلت بها في الكفرات تدوخ أنت', 'دبّوسك قدّامك وبوالينك وراك: طق بالونة غيرك من وراه', 'معك بالونتين، وإذا انطقّت وحدة تدوخ ثم تكون محميًا لحظات', 'الكفرات تضيّق الساحة. الأول آخر من تبقى له بالونة، وإن خلص الوقت فالأكثر بوالين ثم الأكثر طقًا، ونصف اللاعبين يأخذون نقاط مراكزهم', Mischief.RULE],
    T: { replay, body, step, take, pred, wire, news, spawn, think, mind, popped, script, ring, yaw, lost, crown, START, TIME, LIFE, PROT, SPIN, R0, R1, size, get D() { return D; } } // للاختبار
  });
})();
