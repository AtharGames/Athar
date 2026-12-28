/* =========================================================
   خبصة | القطار جاي
   ممر صخري في العلا وسكة قديمة تمر تحت جبل الفيل. كل موجة تخضرّ تجاويف قليلة وكل تجويف له عدد أماكن.
   الأماكن لمن دخل أولًا، والدفعة (زر «ادفع») تطرد غيرك من التجويف. عند القفل يمر القطار ومن بقي على السكة ينلصق بمقدمته.
   كل جهاز يحكم على شخصيته، والقائد يحكم على الآليين وعلى من غاب:
     m  = { x, y, t, h التجويف+1, e وقت دخوله, q مجموع التأخر, d وقت آخر دفعة, a زاويتها, ox, oy مكانها }
     s/w = { h, e } حال اللاعب لحظة قفل الموجة w، يُكتب مرة واحدة
     f  = { o, n الموجات التي نجا منها, t, d بعده عن الأمان }
   عدد الأماكن في الموجة w محسوب من عدد من بقي (f.n < w)، وf تُكتب قبل بداية الموجة التالية بنحو ثانيتين، فيتفق الجميع.
   ========================================================= */
(() => {
  'use strict';
  const START = 2000, CD = [4500, 4000, 3500, 3000, 2600, 2200], PASS = 2600, WN = CD.length;
  const LATE = 110, JUDGE = 620, GHOST = 1300, SHUT = 650;            // سماح اللحظة، وقت الحكم، حكم القائد على الغائب، زمن ارتفاع الخشب
  const ZC = [-5.3, 0, 5.3], XC = 1.9, XW = 2.4, XB = 5, NZ = 1.3, ZE = 7.9; // مراكز الصفوف، حد الممر، خط الفتحة، قاع التجويف، نصف عرضه، نهاية الممر
  const SP = 8.6, REACH = 3.3, KICK = 18, STUN = 380;
  let Q = 1, R = 1.18; const size = (n) => { Q = Core.room(n); R = 1.18 * Q; };   // الساحة تكبر مع العدد
  const NX = (k) => (k % 2 ? 1 : -1), NR = (k) => ZC[k >> 1];
  const r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const waves = (n) => (n === 1 ? 'قطار واحد' : n === 2 ? 'قطارين' : `${n} قطارات`);

  /* ---------- الخطة: دوال صافية من البذرة وعدد الباقين ---------- */
  const TW = CD.map((c, i) => { const t0 = START + CD.slice(0, i).reduce((a, b) => a + b + PASS, 0); return { i, t0, T: t0 + c, end: t0 + c + PASS }; });
  const memo = {};
  function orders(seed) { // ترتيب التجاويف في كل موجة: الأول دائمًا تجويف لم يكن أخضر في السابقة
    if (memo[seed]) return memo[seed];
    const r = Core.rng(seed + 'train'), O = []; let was = [];
    for (let i = 0; i < WN; i++) { const fresh = Core.shuffle([0, 1, 2, 3, 4, 5].filter((k) => !was.includes(k)), r), old = Core.shuffle(was, r); let o = fresh.slice(0, 2).concat(Core.shuffle(old.concat(fresh.slice(2)), r)); if (i && o[0] >> 1 === o[1] >> 1) { const j = o.findIndex((k, q) => q > 1 && k >> 1 !== o[0] >> 1); [o[1], o[j]] = [o[j], o[1]]; } O.push(o); was = o.slice(0, 3); }
    return (memo[seed] = O);
  }
  function seats(w, left, n) { // كم مكانًا آمنًا والباقون left من n
    if (w === 0) return n + 1; if (w === 1) return n >= 6 ? Math.max(1, left - 1) : Math.max(1, left);
    return Math.max(1, left - Math.max(1, Math.ceil((left - 1) / (WN - w))));
  }
  const split = (s) => ({ 1: [1], 2: [1, 1], 3: [2, 1], 4: [2, 2], 5: [3, 2], 6: [2, 2, 2], 7: [3, 2, 2], 8: [3, 3, 2], 10: [3, 3, 2, 2], 11: [3, 3, 3, 2] }[s] || [3, 3, 3]);
  const caps = (seed, w, left, n) => { const o = {}, r = Core.rng(seed + 'cap' + w)(); let l = split(seats(w, left, n)); if (w > 1 && l.length === 2 && l[0] === 1 && r < .5) l = [2]; l.forEach((c, j) => { o[orders(seed)[w][j]] = c; }); return o; };
  const waveAt = (t) => TW.find((w) => t >= w.t0 && t < w.end) || null;
  // مقدمة القطار بعد القفل بزمن u، وطوله
  const LEN = 10.3, front = (u) => -11 + (u - 700) * .0185;
  // من يأخذ أماكن التجويف k: الأقدم دخولًا. L = [{id,h,e}]
  const queue = (L, k) => L.filter((a) => a.h === k + 1).sort((a, b) => a.e - b.e || (a.id < b.id ? -1 : 1));
  const spawn = (s, id) => { const l = Core.actOf(s), n = l.length > 8 ? 10 : 8, k = Core.shuffle([...Array(n).keys()], Core.rng(s.seed + s.k + 'sp'))[Math.max(0, l.indexOf(id)) % n]; return [k % 2 ? 1 : -1, n > 8 ? (Math.floor(k / 2) - 2) * 2.5 : (Math.floor(k / 2) - 1.5) * 3.1]; };

  /* ---------- الجولة: تجمع الخطة مع ما كتبه اللاعبون ----------
     G.caps(w) أماكن الموجة، G.list(w, me) حال كل باقٍ، G.act(i) */
  function round(c) {
    const seed = c.s.seed + c.s.k, ids = Core.actOf(c.s), M = {}, act = (i) => (c.a && c.a[i]) || {};
    const out = (i) => { const f = act(i).f; return f && !f.o ? f : null }, alive = (w) => ids.filter((i) => { const f = out(i); return !f || f.n >= w; });
    return { W: TW, seed, ids, act, alive,
      caps(w) { return M[w] || (M[w] = caps(seed, w, alive(w).length, ids.length)); },
      list(w, me, B) { return alive(w).filter((i) => c.p[i]).map((i) => { if (i === me) return { id: i, h: B.h, e: B.e }; const x = act(i), s = x.s && x.s[w]; if (s) return { id: i, h: s.h, e: s.e }; const m = x.m; return { id: i, h: m ? m.h || 0 : 0, e: m ? m.e || 0 : 0 }; }); } };
  }

  /* ---------- الشخصية ---------- */
  const body = (x, z, t, m) => ({ x, z, vx: 0, vz: 0, kx: 0, kz: 0, fx: 0, fz: -1, t, h: (m && m.h) || 0, e: (m && m.e) || 0, q: (m && m.q) || 0, w: -1, dash: 0, cd: 0, stun: 0, imm: 0, seen: {}, d: 0, a: 0, ox: 0, oy: 0, bar: 0, out: null });
  const from = (c, id, G) => { const x = G.act(id), m = x.m, s = spawn(c.s, id), B = m ? body(m.x, m.y, m.t || 0, m) : body(s[0], s[1], 0); B.out = x.f || null; Object.keys(x.s || {}).filter((w) => +w < WN).forEach((w) => { B.w = Math.max(B.w, +w); }); B.judged = B.w; return B; }; // رميات «ارجع شاغب» تُحفظ في s أيضًا بأرقام من ٧٥٠
  /* خطوة الحركة. near من حوله، hit(نوع, من). يعيد أحداث القفل عبر ev('lock', w) */
  function step(B, G, now, inp, near, ev) {
    if (B.out) return;
    if (now - B.t > 420) { const a = B.t; B.t = now - 20; locks(B, G, a, B.t, ev); }
    while (B.t < now) {
      const a = B.t, b = B.t = Math.min(now, a + 18), dt = (b - a) / 1000, l = Math.hypot(inp.x, inp.y), w = waveAt(b), cp = w && G.caps(w.i), go = l > .12 && b >= B.stun;
      let gx = 0, gz = 0; if (go) { const m = Math.min(1, l * 1.5) * SP * (inp.k || 1); gx = inp.x / l * m; gz = inp.y / l * m; B.fx = inp.x / l; B.fz = inp.y / l; }
      const e = 1 - Math.exp(-dt * (go ? 15 : 20)); B.vx += (gx - B.vx) * e; B.vz += (gz - B.vz) * e; if (b < B.dash) { B.vx = B.fx * SP * 1.9; B.vz = B.fz * SP * 1.9; }
      near.forEach((o) => {
        if (o.d && !o.m && o.d !== B.seen[o.id]) { B.seen[o.id] = o.d; if (b - o.d < 900 && b > B.imm) { // دفعة وصلتني؟ أقرب نقطة من مسارها
          const ax = Math.sin(o.a / 1000), az = Math.cos(o.a / 1000), px = B.x - o.ox, pz = B.z - o.oy, k = cl(px * ax + pz * az, 0, REACH); if (Math.hypot(px - ax * k, pz - az * k) < 1.3 && !(w && b > w.T)) { B.imm = b + 850; B.stun = b + STUN; const s = Math.sign(B.x); if (B.h) { B.kx = -s * KICK; B.kz = az * 3; } else { B.kx = ax * 12; B.kz = az * 12; } ev('shoved', o); } } }
        let dx = B.x - o.x, dz = B.z - o.z, d = Math.hypot(dx, dz); if (d >= R) return; if (d < .02) { dx = .02; d = .02; } const p = (R - d) * Math.min(1, dt * 8); B.x += dx / d * p; B.z += dz / d * p;
      });
      const f = Math.exp(-dt * 5.5); B.kx *= f; B.kz *= f; const was = B.h; B.x += (B.vx + B.kx) * dt; B.z = cl(B.z + (B.vz + B.kz) * dt, -ZE, ZE);
      // الجدران والتجاويف
      let ax = Math.abs(B.x); const s = Math.sign(B.x) || 1, row = Math.round(cl(B.z / 5.3, -1, 1)) + 1, zc = ZC[row], k = row * 2 + (s > 0 ? 1 : 0), red = !!w && b > w.t0 + 120 && !cp[k], bar = !!w && b > w.T + LATE;
      if (was && red) { ax = Math.max(XC - .1, ax - 10 * dt); if (!B.pop) { B.pop = 1; ev('pop'); } } else if (!was) B.pop = 0;
      if (was && bar && !red) ax = Math.max(ax, XW + .3); else if (!was && (red || bar)) ax = Math.min(ax, XC);
      if (ax > XC) { const oz = Math.abs(B.z - zc) - NZ; if (oz > 0) { if (oz < ax - XC || was) B.z = zc + Math.sign(B.z - zc) * NZ; else { if (go && inp.x * s > .3 * l && oz < 1.2) B.z -= Math.sign(B.z - zc) * 7 * dt; ax = XC; } } }
      B.x = s * Math.min(ax, XB); const inside = Math.abs(B.x) > XW ? k + 1 : 0; if (inside !== B.h) { B.h = inside; B.e = inside ? Math.round(b) : 0; }
      locks(B, G, a, b, ev); if (B.out) return;
    }
  }
  function locks(B, G, a, b, ev) { G.W.forEach((w) => { if (w.i > B.w && w.T + LATE <= b) { B.w = w.i; if (B.h && !G.caps(w.i)[B.h - 1]) B.h = 0; (B.lk || (B.lk = []))[w.i] = B.h; B.q += B.h ? Math.max(0, B.e - w.t0) : CD[w.i] || 0; ev('lock', w); } }); }
  const push = (B, near) => { // دفعة: تصوّب وحدها على أقرب واحد أمامك
    if (B.out || B.t < B.cd || B.t < B.stun) return false; let best = null, bd = 3.1; near.forEach((o) => { if (o.m) return; const x = o.x - B.x, z = o.z - B.z, d = Math.hypot(x, z) || .01, still = Math.hypot(B.vx, B.vz) < 2; if (d < bd && (still || (x * B.fx + z * B.fz) / d > .2)) { bd = d; best = [x / d, z / d]; } }); if (best) { B.fx = best[0]; B.fz = best[1]; }
    B.dash = B.t + (best ? 60 + bd * 45 : 190); B.cd = B.t + 1000; B.d = Math.round(B.t); B.a = Math.round(Math.atan2(B.fx, B.fz) * 1000); B.ox = r2(B.x); B.oy = r2(B.z); return true;
  };
  const wire = (B) => { const m = { x: r2(B.x), y: r2(B.z), t: Math.round(B.t), h: B.h, e: B.e, q: Math.round(B.q) }; if (B.d) Object.assign(m, { d: B.d, a: B.a, ox: B.ox, oy: B.oy }); return m; };
  const sig = (B) => B.h + '|' + B.d, moved = (B) => !B.sent || Math.hypot(B.x - B.sent[0], B.z - B.sent[1]) > .05 || B.sent[2] !== sig(B);
  const send = (c, id, B) => { if (moved(B) && c.live(id, wire(B))) B.sent = [B.x, B.z, sig(B)]; };
  const far = (cp, x, z) => Math.min(...Object.keys(cp).map((k) => Math.hypot(NX(+k) * 3.6 - x, NR(+k) - z)));
  // الحكم بعد القفل: null ما حان، 'safe' نجا، أو نتيجة الخروج
  function judge(B, G, id, now) {
    // كل قطار يُحكم وحده وبالتجويف اللي كان فيه وقتها، فمن غاب جواله ما يعدّي قطارات بلا حكم
    const w = G.W[B.judged + 1]; if (!w || w.i > B.w || now < w.T + JUDGE) return null; B.judged = w.i;
    const cp = G.caps(w.i), lk = B.lk && B.lk[w.i], k = (lk === undefined ? B.h : lk) - 1; if (cp[k]) { const j = queue(G.list(w.i, id, B), k).findIndex((a) => a.id === id); if (j < cp[k]) return 'safe'; return { o: 0, n: w.i, t: Math.round(w.T), d: j }; }
    return { o: 0, n: w.i, t: Math.round(w.T), d: Math.min(9999, 100 + Math.round(far(cp, B.x, B.z) * 100)) };
  }
  const crown = (B, now) => ({ o: 1, n: TW.filter((w) => w.T + JUDGE <= now).length, t: Math.min(99999, Math.round(B.q)), d: 0 });
  function alone(c, G, id, m, now) { const l = G.ids.filter((i) => Core.foe(c.s, i, id) && c.p[i] && !G.act(i).f), here = l.filter((i) => c.p[i].on); if (here.length) { m.al = 0; return false; } if (!m.al) m.al = now + (l.length ? 4000 : 500); return now >= m.al; }

  /* ---------- الترتيب ---------- */
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { const x = (a && a[i]) || {}, f = x.f; v[i] = f ? [f.o, f.n, f.o ? -f.t : -f.d] : [0, Math.max(0, Object.keys(x.s || {}).filter((w) => +w < WN).length - 1), -99999]; });
    const cmp = (p, q) => { for (let i = 0; i < 3; i++) if (v[p][i] !== v[q][i]) return v[q][i] - v[p][i]; return 0; };
    const ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {};
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; n[i] = v[i][1]; ok[i] = v[i][0] || place[i] === 0 || place[i] < l.length / 2 ? 1 : 0; });
    return { ord, place, ok, n };
  }

  /* ---------- المشهد ---------- */
  const CSS = `<style>#fld .field{container-type:inline-size;background:#E3AF72}.tr-chip{position:absolute;top:6px;left:50%;width:max-content;transform:translateX(-50%) rotate(-1deg);background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:1px 16px 11px;pointer-events:none;z-index:2;white-space:nowrap;text-align:center}
.tr-chip b{font:400 27px/1.15 Lalezar,Tahoma,sans-serif;font-size:clamp(23px,7.6cqw,62px)}.tr-chip u{position:absolute;inset:auto 0 0;height:8px;border-top:2.5px solid #2B2118;background:#fff}.tr-chip u::before{content:"";display:block;height:100%;background:#E8593F;transform-origin:100% 50%;transform:scaleX(var(--v,0))}
.tr-chip.in{background:#A9E68C}.tr-chip.bad{background:#FFB9A6}.tr-chip.go{background:#F7C94B}.tr-chip.new{animation:trc .28s steps(5)}
.tr-left{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:#FFF6E3;border:3px solid #2B2118;color:#2B2118;padding:0 10px 2px;font-size:15px;pointer-events:none;z-index:2}
.under.tr{font-size:15px}.under.tr b{font-weight:700;white-space:nowrap}body.tv .tr-left,body.tv .under.tr{font-size:22px}
@keyframes trc{0%{transform:translateX(-50%) scale(1.2) rotate(4deg)}}</style>`;

  // القطار: مقدمته عند z=0 ووجهها نحو +z
  function loco(K, E) {
    const { C, box, cyl, ball, at, group } = K, g = new K.T.Group(), P = E.P, put = (o, x, y, z) => { g.add(at(o, x, y, z)); return o; };
    const wheel = (x, z, r = .55) => { const w = cyl(r, r, .26, C.red, 14, .06), h = cyl(r * .4, r * .4, .34, C.cream, 10, .03); w.rotation.z = h.rotation.z = Math.PI / 2; put(w, x, r, z); put(h, x, r, z); w.rotation.z = h.rotation.z = Math.PI / 2; };
    put(box(2.7, .5, 4.7, P.wood), 0, .95, -2.5); const b = cyl(1.12, 1.12, 2.9, C.kraft, 22); b.rotation.x = Math.PI / 2; put(b, 0, 2.15, -1.75); b.rotation.x = Math.PI / 2;
    [-.75, -2.2].forEach((z) => { const s = cyl(1.17, 1.17, .3, C.tape, 22, .03); s.rotation.x = Math.PI / 2; put(s, 0, 2.15, z); s.rotation.x = Math.PI / 2; });
    const f = cyl(1.3, 1.3, .2, C.light, 24, .08); f.rotation.x = Math.PI / 2; put(f, 0, 2.15, -.2); f.rotation.x = Math.PI / 2;
    put(box(3.3, .5, .35, C.red), 0, .95, -.05); [-1.05, 1.05].forEach((x) => { const q = cyl(.24, .24, .3, C.cream, 12, .05); q.rotation.x = Math.PI / 2; put(q, x, .98, .22); q.rotation.x = Math.PI / 2; });
    [-1.2, -.6, 0, .6, 1.2].forEach((x) => { const q = box(.26, .9, .12, C.yel, .05); q.rotation.x = -.55; put(q, x, .42, .22); q.rotation.x = -.55; });
    put(cyl(.5, .3, .95, C.red, 14), 0, 3.6, -.95); put(cyl(.56, .56, .2, P.wood2, 14, .05), 0, 4.05, -.95); put(ball(.42, C.yel), 0, 3.3, -2.2);
    put(box(2.7, 2.2, 1.5, C.kraft), 0, 2.25, -4); put(box(3.2, .24, 2, C.red), 0, 3.5, -4); [-1, 1].forEach((s) => put(box(.04, .8, .8, C.blue, .05), s * 1.37, 2.7, -4)); put(box(2, .55, .04, C.blue, .05), 0, 2.95, -3.24);
    [-1.2, -2.6, -4].forEach((z) => [-1, 1].forEach((s) => wheel(s * 1.45, z)));
    [[-5.4, 0]].forEach(([z, i]) => { put(box(.4, .2, .9, C.ink, 0), 0, .9, z + .2); put(box(2.7, .4, 4.4, P.wood), 0, .95, z - 2.4); [-1.2, -3.6].forEach((q) => [-1, 1].forEach((s) => wheel(s * 1.42, z + q, .48)));
      if (i) { g.add(at(K.openBox(2.8, 1.3, 4.2), 0, 1.15, z - 2.4)); g.add(at(E.barrel(), -.6, 1.4, z - 1.6)); g.add(at(E.barrel(), .5, 1.4, z - 2.2)); g.add(at(K.crate(1.4, 1.1, 1.3, C.red), 0, 1.4, z - 3.5)); }
      else { put(box(2.8, 2, 4.2, C.kraft), 0, 2.2, z - 2.4); put(box(3.1, .22, 4.5, P.teal), 0, 3.3, z - 2.4); put(box(2.84, .4, 4.24, C.tape, 0), 0, 1.7, z - 2.4); [-1, 0, 1].forEach((q) => [-1, 1].forEach((s) => put(box(.04, .7, .8, C.blue, .05), s * 1.42, 2.5, z - 2.4 + q * 1.3))); } });
    const t = K.bake(g), fc = new K.T.Mesh(new K.T.PlaneGeometry(2.3, 1.72), new K.T.MeshBasicMaterial({ map: K.faceTex('happy'), transparent: true, depthWrite: false })); fc.position.set(0, 2.1, -.06); t.add(fc); t.face = fc; return t;
  }

  /* view(host, K, { G, now(), actors(t, dt), occ(w) → [{id,h,e}], av(id), chip(t, w) → [نص, صنف], say(ev, a), demo }) */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="tr-chip" role="status"><b>استعد!</b><u></u></div><div class="tr-left" hidden></div><div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C, at, box } = K, E = Land(K), P = E.P, G = o.G, still = K.still, S = K.stage(F.querySelector('.layer'), { theme: E.themes.alula, fov: 34, reach: 17 }), chip = F.querySelector('.tr-chip'), pops = F.querySelector('.pops'), add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 46; S.scene.fog.far = 95;
    /* الثابت: السكة والجرف والتجاويف وجبل الفيل والمحطة */
    const fix = new T.Group(), put = (x, a, y, z, ry) => { fix.add(at(x, a, y, z, ry)); return x; }, rr = Core.rng('alula'), Y = Sets.train && Sets.train(K, S, E); // قطع بلندر (sets/train.js)، وبلا الحزمة يبقى الشكل القديم
    put(box(4.5, .06, 90, '#CF9C66', 0), 0, .03, -30); for (let z = 13; z > -44; z -= 1.15) put(box(3.3, .12, .42, P.wood, .05), 0, .1, z); [-1, 1].forEach((s) => put(box(.16, .2, 90, '#6E6A70', .05), s * 1.05, .24, -30));
    const cA = [P.rockL, P.rock, '#E39B5F'], block = (x0, x1, z0, z1, h, i, line = 1) => { const w = x1 - x0, d = z1 - z0; put(box(w, h, d, cA[i % 3], .09), (x0 + x1) / 2, h / 2, (z0 + z1) / 2); if (line) put(box(w + .03, .1, d + .03, P.rock2, 0), (x0 + x1) / 2, h * .6, (z0 + z1) / 2); };
    const WH = 1.15; if (Y) Y.land(WH); [-1, 1].forEach((s) => { const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]); // حواجز الصخر بين التجاويف منخفضة حتى لا تحجب من فيها
      if (!Y) { [[-10.6, -7.1, 0], [-3.5, -1.8, 1], [1.8, 3.5, 2], [7.1, 8.2, 0]].forEach(([a, b, i]) => block(...X(XW, 5.8), a, b, WH, i + (s > 0 ? 1 : 0)));
      for (let z = -11, i = 0; z < 11; i++) { const d = 1.9 + rr() * 1.3; block(...X(5.8, 9.5 + rr()), z, Math.min(11.4, z + d), 1.5 + rr() * .9 + (z < -5 ? 1 : 0), i + 1); z += d; }
      put(box(3.6, .9, 2.9, P.wood), s * 4.3, .45, 9.85); [-1, 0, 1].forEach((q) => put(box(3.62, .03, .06, P.wood2, 0), s * 4.3, .92, 9.85 + q * .8)); } // رصيف المتفرجين
      put(E.lantern(2.3), s * 2.75, WH, -7.5); });
    if (!Y) { const el = E.elephant(1.72, 3.2); put(el, 1.5, 0, -13.2); put(E.cliff(12, 6, 4, { c: '#F2C79A', c2: '#EAB684' }), -17, 0, -27); put(E.cliff(12, 6, 4, { c: '#F2C79A', c2: '#EAB684' }), 18, 0, -28);
    put(E.rock(1.6), -7.6, 0, -13.5); put(E.rock(1.3), 9, 0, -14.6); put(E.dune(16, 3, 9), -8, 0, -36); put(E.dune(18, 3, 9), 11, 0, -40); put(E.palm(3.6), 7.9, 1.6, -9.6); put(E.acacia(1), -7.4, 2, -8.6);
    [[-2.1, -9], [2.05, -8.5], [-2.1, 3.1], [2.1, -2.6]].forEach(([x, z]) => put(E.shrub(), x, 0, z)); 
    // المحطة الحجرية الصغيرة فوق الجرف يسارًا
    { const g = new T.Group(); g.add(at(box(3.2, 2, 2, '#D8C3A0'), 0, 1, 0), at(box(3.6, .24, 2.4, C.red), 0, 2.1, 0), at(box(.8, 1.3, .1, P.teal), 0, .65, 1.02)); [-1, 1].forEach((s) => { g.add(at(box(.6, .7, .08, P.hole, .05), s * 1.05, 1.1, 1.02)); }); [[-1.2, .4], [1.1, .3], [-.5, 1.7]].forEach(([x, y]) => g.add(at(box(.5, .22, .02, '#C4AB84', 0), x, y, 1.02))); put(g, -4.4, WH, -9.1, .12); } }
    add(K.bake(fix));
    const sign = K.decal(2.9, .62, (x, w, h) => { x.fillStyle = C.cream; x.fillRect(0, 0, w, h); x.strokeStyle = C.ink; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = C.ink; x.font = `400 ${h * .72}px Lalezar,Tahoma,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText('محطة العلا', w / 2, h * .54); }); sign.position.set(-4.3, WH + 2.75, -7.9); sign.rotation.set(-.5, .12, 0); if (Y) { sign.position.set(-4.2, WH + 1.62, -7.36); sign.rotation.set(-.12, .12, 0); sign.scale.setScalar(.92); } add(sign);
    /* التجاويف: أرضية ملوّنة، وصندوق خشب يطلع من الأرض ويسدّها، ومصباح، ولوحة أماكن */
    const padT = (c, d) => K.canvasTex(192, 192, (x) => { x.fillStyle = c; x.fillRect(0, 0, 192, 192); x.strokeStyle = '#FFF6E3'; x.lineWidth = 9; x.setLineDash([22, 14]); x.strokeRect(14, 14, 164, 164); x.setLineDash([]); if (d) { x.lineWidth = 20; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(58, 100); x.lineTo(86, 128); x.lineTo(136, 66); x.stroke(); } }), tG = padT('#5CC24A', 1), tN = padT('#C98F56', 0);
    const lidT = K.canvasTex(192, 192, (x) => { x.fillStyle = '#A9713F'; x.fillRect(0, 0, 192, 192); x.strokeStyle = '#6B4326'; x.lineWidth = 6; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 38.4); x.lineTo(192, i * 38.4); x.stroke(); } x.lineCap = 'round'; [['#2B2118', 40], ['#E8593F', 25]].forEach(([c, l]) => { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(52, 52); x.lineTo(140, 140); x.moveTo(140, 52); x.lineTo(52, 140); x.stroke(); }); });
    const lidG = (() => { if (Y) return Y.lid(lidT); const g = K.bake(box(3.24, 1.3, 3.36, P.wood)), m = new T.Mesh(new T.PlaneGeometry(3.24, 3.36), new T.MeshBasicMaterial({ map: lidT })); m.rotation.x = -Math.PI / 2; m.position.y = .66; g.add(m); return g; }), gm = K.mat('#fff').gradientMap;
    const N = [0, 1, 2, 3, 4, 5].map((k) => { const s = NX(k), z = NR(k), pad = new T.Mesh(new T.PlaneGeometry(3.3, 3.5), new T.MeshToonMaterial({ map: tN, gradientMap: gm })); pad.rotation.x = -Math.PI / 2; pad.position.set(s * 4.1, .04, z); pad.receiveShadow = true; add(pad);
      const lid = lidG(); lid.position.set(s * 4.08, -2, z); add(lid); const lamp = K.group(at(K.cyl(.09, .09, 1.5, P.wood2, 8, .05), 0, .75), at(K.box(.62, .3, .4, C.ink, .04), 0, 1.45)); const L = Y ? Y.lamp() : K.bake(lamp); L.position.set(s * 6.15, 1.6, z - 1.5); add(L); const bulb = K.ball(.36, '#FFF6E3'); bulb.position.set(s * 6.15, 3.4, z - 1.5); add(bulb); bulb.body.material = new T.MeshBasicMaterial({ color: '#FFF6E3' });
      const gate = Y ? Y.gate() : K.bake(K.group(at(box(.18, .8, 3.4, C.yel), 0, .4), at(box(.2, .22, 3.42, C.red, 0), 0, .42))); gate.position.set(s * XW, -1, z); add(gate);
      const cv = document.createElement('canvas'); cv.width = 288; cv.height = 96; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false })); sp.renderOrder = 8; sp.position.set(s * 4.35, 2.5, z - 2); sp.visible = false; add(sp);
      return { k, pad, lid, bulb, gate, cv, tx, sp, y: -2, gy: -1, key: '', on: '' }; });
    function board(n, cap, L) { // دوائر الأماكن: فارغة، أو بلون من حجزها
      const key = cap ? cap + L.map((a) => a.c + (a.me ? '!' : '')).join() : ''; if (key === n.key) return; n.key = key; n.sp.visible = !!cap; if (!cap) return;
      const x = n.cv.getContext('2d'), w = 20 + cap * 84; n.cv.width = w; n.tx.dispose(); x.fillStyle = L.length >= cap ? '#FFB9A6' : C.cream; x.fillRect(0, 0, w, 96); x.strokeStyle = C.ink; x.lineWidth = 9; x.strokeRect(4.5, 4.5, w - 9, 87); for (let i = 0; i < cap; i++) { x.beginPath(); x.arc(52 + i * 84, 48, 27, 0, 7); x.fillStyle = L[i] ? L[i].c : '#fff'; x.fill(); x.lineWidth = 8; x.setLineDash(L[i] ? [] : [12, 9]); x.stroke(); x.setLineDash([]); if (L[i]) { x.fillStyle = C.ink; x.beginPath(); x.arc(43 + i * 84, 44, 4.5, 0, 7); x.arc(61 + i * 84, 44, 4.5, 0, 7); x.fill(); } } n.sp.scale.set(w / 96 * 1.12, 1.12, 1); n.tx.needsUpdate = true;
    }
    /* القطار والدخان */
    const train = Y ? Y.loco() : loco(K, E); train.visible = false; add(train); const slots = [[-.95, .75], [.95, .75], [0, 1.6], [-1, 2.3], [1, 2.3], [0, .3], [-.5, 3], [.5, 3], [-1, 3.7], [1, 3.7]], stuck = []; let trainW = -1;
    const smoke = [...Array(Y ? 0 : 16)].map(() => { const m = K.ball(.5, '#FFFFFF', .07); m.visible = false; m.u = 9; add(m); return m; }); let sn = 0, st = 0; const puff = Y ? Y.smoke(18) : (x, y, z, v = 0) => { const m = smoke[sn++ % 16]; m.u = 0; m.position.set(x, y, z); m.v = v; m.dx = (sn % 3 - 1) * .8; };
    const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, mark = K.group(rg(.8, 1.02, '#fff', .08), rg(.7, 1.12, C.ink, .06)), arrow = K.cone(.3, .5, C.red, 4, .08); arrow.rotation.x = Math.PI; const you = K.label('أنت', { h: 1, bg: C.yel, top: true }); you.renderOrder = 12; S.add(mark, arrow, you);

    const H = {}, SC = 1.04 * Q; let live = true, chipK = '', leftK = '', lastW = -1, told = {}, n0 = o.now(), pan = 0;
    const pop = (x, z, html, cls = '', ms = 1500, y = 2.6) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls === 'mini' ? 12 : 26; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 20, 88) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const mk = (a, i) => { const g = K.hero(a.av); g.scale.setScalar(SC); add(g); const side = i % 2 ? 1 : -1, j = i >> 1; return { g, nm: a.me || !a.name ? null : add(K.label(a.name, { h: .88, top: true })), st: 0, ry: 0, sq: 0, seat: [side * (3.3 + (j % 2) * 1.75), 10.35 - (j >> 1) * 1.25] }; };
    const once = (k, f) => { if (!told[k]) { told[k] = 1; f(); } };

    S.loop((ts, sdt) => {
      if (!live) return; const t = o.now(), dt = cl((t - n0) / 1000, 0, .4); n0 = t; const w = G.W.find((q) => t >= q.t0 && t < q.end), cp = w ? G.caps(w.i) : {}, u = w ? t - w.T : -9e9, q12 = Math.floor(ts * 12) / 12, L = o.actors(t, dt), occ = w ? o.occ(w.i) : [];
      if (w && w.i !== lastW) { lastW = w.i; stuck.length = 0; if (t - w.t0 < 500) o.say('open', w); }
      // التجاويف
      N.forEach((n) => { const green = !!cp[n.k], red = !!w && !green, k = Math.min(1, sdt * 11), ty = red ? .66 : -2; n.y += cl(ty - n.y, -k * 3, k * 2.2); if (!red && n.y < -.8) n.y = -2; n.lid.position.y = n.y; n.lid.visible = n.y > -.7; n.gy += ((green && u > 0 && u < 2350 ? .05 : -1) - n.gy) * k; n.gate.position.y = n.gy; n.gate.visible = n.gy > -.85;
        const on = green ? 'g' : red ? 'r' : ''; if (on !== n.on) { n.on = on; n.pad.material.map = green ? tG : tN; n.bulb.body.material.color.set(green ? '#55E03C' : red ? '#F0402A' : '#FFF6E3'); } const b = green && u < 0 && !still ? 1 + Math.abs(Math.sin(q12 * 6)) * .25 : 1; n.bulb.scale.setScalar(b);
        const Q = green ? queue(occ, n.k).slice(0, cp[n.k]).map((a) => ({ c: o.col(a.id), me: a.id === o.me })) : []; board(n, green ? cp[n.k] : 0, Q); if (green) { n.sp.position.y = 2.5 + (still ? 0 : Math.abs(Math.sin(q12 * 4 + n.k)) * .12); } });
      // القطار
      const fz = w ? front(u) : -99, near = w ? cl(1 + (u + 1000) / 1000, 0, 1) : 0; train.visible = !!w && fz > -30 && fz - LEN < 16;
      if (w && u > -1000 && u < 0) once('h' + w.i, () => { if (u < -500) o.say('horn', w); }); if (w && u > 0) once('l' + w.i, () => { if (u < 500) o.say('lock', w); }); if (w && fz > -11) once('t' + w.i, () => { if (fz < 4) o.say('train', w); });
      if (train.visible) { train.position.set(0, .3 + (still ? 0 : Math.abs(Math.sin(ts * 30)) * .06), fz); train.rotation.z = still ? 0 : Math.sin(ts * 22) * .015; st += sdt; if (st > .055) { st = 0; if (fz - 1 < 12) puff((Math.random() - .5) * .5, 4.6, fz - 1, 2); } }
      else if (w && u > -1500 && u < 0) { st += sdt; if (st > .16) { st = 0; puff((Math.random() - .5) * 2.4, 1 + Math.random() * 2, -14.5, 1.3); } }
      if (Y) Y.tick(ts, sdt, train); smoke.forEach((m) => { m.u += sdt; m.visible = m.u < .85; if (m.visible) { const v = m.u / .85; m.position.y += (2.2 * m.v * sdt) * .7; m.position.x += m.dx * sdt; m.scale.setScalar(v < .6 ? .5 + v * 1.7 : 1.52 * (1 - v) / .4 + .02); } });
      if (!still && w) { const p = u > -1100 && u < 700 ? .05 + .09 * near : u >= 700 && u < 2200 ? .22 : 0; if (p) S.shake(p); }
      // الشخصيات
      let left = 0, me = null, seat = null;
      L.forEach((a, i) => { const h = H[a.id] || (H[a.id] = mk(a, i)), g = h.g; if (!a.out || a.out.o) left++;
        const f = a.out && !a.out.o ? a.out : null, wo = f && G.W[f.n];
        if (f && h.st < 3) { if (!wo || t > wo.T + 2050) h.st = 3; else if (h.st < 2 && fz > a.z - 1 && u > 700) { h.st = 2; h.slot = slots[stuck.length % 10]; h.rz = (Math.random() - .5) * .9; stuck.push(a.id); h.pu = 0; o.say('stick', a); S.puff(a.x, 1.4, a.z, [C.tape, C.cream, C.red], 10, 5); } }
        g.scale.setScalar(SC); g.rotation.set(0, 0, 0); g.visible = true; let hy = 0;
        if (h.st === 2) { h.pu += sdt; const s = Math.min(1, h.pu / .12); g.position.set(h.slot[0], .3 + h.slot[1] - .3, fz + .55); g.scale.set(SC * (1 + .25 * s), SC * (1 + .1 * s), SC * (1 - .72 * s)); g.rotation.z = h.rz; g.anim('wave').mood(h.pu < .35 ? 'shock' : 'dizzy'); if (h.nm) h.nm.visible = false; if (fz > 13.5) h.st = 3; }
        else if (h.st === 3) { h.su = (h.su || 0) + sdt; const v = Math.min(1, h.su / .3); g.position.set(h.seat[0], .95 + (1 - v) * 4, h.seat[1]); g.rotation.y = Math.PI * .88 * -Math.sign(h.seat[0]) * (h.su > 2.4 ? 1 : 0); g.anim(h.su < 1.5 ? 'idle' : 'wave').mood(h.su < 2.4 ? 'dizzy' : 'happy'); if (h.nm) h.nm.visible = false; if (a.me) seat = h; }
        else { const sp = Math.hypot(a.vx || 0, a.vz || 0), win = a.out && a.out.o, saf = w && u > 1500 && a.h, over = f && a.h && u > 0; h.sq = Math.max(0, h.sq - sdt * 3.5); const q = Math.sin(h.sq * 9) * h.sq * .25;
          if (over) { h.ov = (h.ov || 0) + sdt; const v = Math.min(1, h.ov / .28); a.x = a.x + (Math.sign(a.x) * .6 - a.x) * v; hy = Math.sin(v * Math.PI) * 1.7; if (!h.os) { h.os = 1; o.say('over', a); } }
          g.position.set(a.x, .12 + hy, a.z); g.scale.set(SC * (1 + q), SC * (1 - q), SC * (1 + q)); const run = sp > 1.2 && !win, dir = run ? Math.atan2(a.vx, a.vz) : f && u > 0 ? Math.PI : 0; let d = dir - h.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); h.ry += d * Math.min(1, sdt * (run ? 18 : 7)); g.rotation.y = h.ry + (h.sq > .3 && !still ? h.sq * 9 : 0);
          g.anim(win ? 'cheer' : f && u > 0 ? 'fall' : saf ? 'cheer' : run ? 'run' : 'idle').mood(win || saf ? 'happy' : (f && u > 0) || h.sq > .2 ? 'shock' : a.off ? 'sleep' : run ? 'sly' : a.h && w ? 'wink' : 'idle');
          if (win && !h.o) { h.o = 1; S.puff(a.x, 2.4, a.z, [C.yel, C.red, C.cream, '#6FB1E0'], a.me ? 26 : 12, 6); o.say('win', a); }
          if (h.nm) { h.nm.visible = true; h.nm.position.set(a.x, 2.7 + hy, a.z); } if (a.me) { me = a; me.y = hy; } }
        g.tick(ts); });
      Object.keys(H).forEach((i) => { if (!L.some((a) => a.id === i)) { H[i].g.visible = false; if (H[i].nm) H[i].nm.visible = false; } });
      // اللوحة العلوية
      const [tx, kl] = o.chip(t, w); if (tx + kl !== chipK) { chipK = tx + kl; chip.querySelector('b').textContent = tx; chip.className = 'tr-chip ' + kl; void chip.offsetWidth; chip.classList.add('new'); } chip.style.setProperty('--v', w && u < 0 ? Math.max(0, Math.ceil(-u / 100) / ((w.T - w.t0) / 100)).toFixed(3) : 0);
      const lk = L.length > 1 && !o.demo ? left : -1; if (lk !== leftK) { leftK = lk; const e = F.querySelector('.tr-left'); e.hidden = lk < 0; e.textContent = lk === 1 ? 'باقي واحد' : lk === 2 ? 'باقي اثنين' : lk ? `باقي ${lk}` : 'الكل انلصق'; }
      mark.visible = arrow.visible = you.visible = !!me; if (me) { const b = still ? 0 : Math.abs(Math.sin(q12 * 5)) * .22; mark.position.set(me.x, .3, me.z); mark.scale.setScalar(1 + b * .5); arrow.position.set(me.x, 2.45 + b + me.y, me.z); you.position.set(me.x, 3.25 + b + me.y, me.z); } else if (seat) { you.visible = true; you.position.set(seat.seat[0], 3.4, seat.seat[1]); }
      const hm = S.home, e = Math.min(1, t / 1500), z = still || e >= 1 || o.demo ? 1 : 1 - Math.pow(1 - e, 3); pan += ((me ? me.x * .05 : 0) - pan) * Math.min(1, sdt * 2); S.cam.position.copy(hm.p); S.cam.position.x += pan; if (z < 1) S.cam.position.lerp(new T.Vector3(-3, 7, 4), (1 - z) * .8); S.cam.lookAt(hm.l.x, hm.l.y + (1 - z) * 2, hm.l.z - (1 - z) * 9);
    });
    S.fit([[-6.5, 0, 10.2], [6.5, 0, 10.2], [-6.5, 0, -8], [6.5, 0, -8], [0, 10.4, -13]], [0, 1, 1.02], .01);
    return { S, H, pop, F, G, now: o.now, bump(id, s = 1) { if (H[id]) H[id].sq = s; }, dust(x, z) { S.puff(x, .3, z, ['#F1DAA8', C.cream, '#E3AF72'], 7, 2.6); }, stop() { if (!live) return; live = false; S.stop(); } };
  }
  const sounds = (ev) => { if (ev === 'open') { Snd.play('lid'); Snd.play('card', .7); } if (ev === 'horn') Snd.play('slide', .9, 1.7); if (ev === 'lock') Snd.play('thud', .8, 1.2); if (ev === 'train') { Snd.play('slide', 1, .7); Snd.play('tape', .8, .7); } };

  /* ---------- اللعب ---------- */
  const SAY = { stick: ['انلصقت!', 'صرت ملصق!', 'توصيلة مجانية!', 'سلّم على القطار!'], win: ['آخر واحد ناجي!', 'كفووو!', 'ياااسلام!'] };
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  let cur = null, pad = null, un = null, gen = 0, mis = null; const bots = {}; // mis: «ارجع شاغب» (mischief.js)
  const UI = {
    get cur() { return cur; }, waves,
    stop() { gen++; if (mis) mis.stop(); mis = null; if (cur) cur.stop(); cur = null; if (pad) pad.stop(); pad = null; if (un) un(); un = null; UI.sync = null; UI.me = null; UI.G = null; },
    html: (c) => `<div id="fld"><div class="field" style="background:#E3AF72"></div></div>${plays(c) ? '<div class="under tr"><span id="trh">اسحب واركض، والزر يدفع</span><b id="trw"></b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) { size(Core.actOf(c.s).length);
      const my = ++gen, G = round(c), mine = plays(c), box = el.querySelector('#fld'), Tr = Live.track(), now = () => c.now() - c.s.t0, ids = () => G.ids.filter((i) => c.p[i]), act = G.act;
      const sync = () => ids().forEach((i) => { if (i !== c.me) Tr.push(i, act(i).m); }); sync(); UI.sync = sync; UI.G = G;
      let B = null, told = false; const mm = {};
      if (mine) { B = from(c, c.me, G); told = !!B.out; B.sent = act(c.me).m ? [B.x, B.z, sig(B)] : null; UI.me = B; }
      const finish = (f) => { B.out = f; if (told) return; told = true; c.submit('f', f); hint(); };
      const hint = () => { const h = el.querySelector('#trh'); if (h && B && B.out) h.textContent = B.out.o ? 'نجوت! كفو' : 'انلصقت! تفرّج عليهم من الرصيف'; };
      const ev = (e, a) => {
        if (e === 'lock') { if (!(act(c.me).s && act(c.me).s[a.i])) c.submit('s/' + a.i, { h: B.h, e: B.e }); }
        else if (e === 'shoved') { Snd.play('thud', .8, 1.5); buzz([30, 30, 30]); if (cur) { cur.bump(c.me); cur.pop(B.x, B.z, B.h ? 'طردوك!' : 'دفّوك!', 'red mini', 1000); } B.sh = now(); }
        else if (e === 'pop') { Snd.play('lid', .7, 1.4); if (cur) cur.bump(c.me, .6); }
      };
      const over = (t) => { let v; while ((v = judge(B, G, c.me, t)) === 'safe'); if (v && v !== 'safe') finish(v); else if (t >= TW[WN - 1].T + JUDGE && B.judged === WN - 1) finish(crown(B, t)); else if (t > TW[0].t0 && B.judged >= B.w && alone(c, G, c.me, mm, t)) finish(crown(B, t)); };
      if (mine) c.onTimeout(() => { if (told) return; const t = now(); step(B, G, t, { x: 0, y: 0 }, [], ev); if (cur) { over(t); if (!told) finish(crown(B, t)); } else finish({ o: 0, n: 0, t: 0, d: 9999 }); });
      const dead = () => { const h = el.querySelector('#trh'); if (h) h.textContent = ''; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default;background:#E3AF72"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; if (mine && !told) c.later(TW[0].T + JUDGE, () => finish({ o: 0, n: 0, t: 0, d: 9999 })); };
      const S0 = {}, seen = {}; let L = [], wn = '';
      const live = () => Core.kin(c.s, c.me, L.filter((a) => !a.me && !a.out));
      const open = (K) => {
        if (my !== gen || !box.isConnected) return;
        cur = view(box, K, { G, now, me: c.me, col: (i) => Cast.COL[+c.p[i].av[1] || 0], occ: (w) => G.list(w, c.me, B || {}), say(e, a) {
          sounds(e); const who = a && a.id !== undefined ? c.p[a.id] : null;
          if (e === 'horn') cur.pop(0, -9, 'تووووت!', 'gold', 1000, 1);
          if (e === 'stick') { Snd.play('stamp', a.me ? 1 : .6, a.me ? .9 : 1.2); if (a.me) { buzz([40, 40, 90]); cur.pop(0, -4, B.out && B.out.d < 90 ? 'زااايد! انلصقت' : pick(SAY.stick), 'red', 1900); } else if (who) cur.pop(a.x, a.z, `${c.nm(a.id)} انلصق`, 'mini', 1300, 1.6); }
          if (e === 'over') Snd.play('cloth', a.me ? 1 : .5, 1.3);
          if (e === 'win') { Snd.play(a.me ? 'win' : 'stamp', a.me ? 1 : .5); if (a.me) { buzz(40); cur.pop(0, 0, pick(SAY.win), 'gold', 2200); } }
        }, chip(t, w) {
          if (!w) return t < START ? ['استعد!', ''] : [L.some((a) => a.out && a.out.o) ? 'وصلنا المحطة!' : 'انتهت الرحلة', 'go']; const u = t - w.T; if (u > 2000) return ['راح القطار', '']; if (u > 0) return ['القطااااار!', 'go'];
          if (!B || B.out) return ['القطار جاي!', '']; if (!B.h) return ['للأخضر بسرعة!', '']; const cp = G.caps(w.i)[B.h - 1]; if (!cp) return ['للأخضر بسرعة!', '']; return queue(G.list(w.i, c.me, B), B.h - 1).findIndex((a) => a.id === c.me) < cp ? ['مكانك محجوز', 'in'] : ['ملان! ادفع واحد', 'bad'];
        }, actors(t, dt) {
          L = ids().map((i) => { const f = act(i).f, p = c.p[i], m = act(i).m; if (i === c.me) return { id: i, me: true, av: p.av };
            const q = Tr.at(i) || S0[i] || (S0[i] = ((s) => ({ x: s[0], y: s[1] }))(spawn(c.s, i))), s = seen[i] || (seen[i] = { x: q.x, z: q.y, vx: 0, vz: 0 }); if (dt > 0) { s.vx += ((q.x - s.x) / dt - s.vx) * .45; s.vz += ((q.y - s.z) / dt - s.vz) * .45; } s.x = q.x; s.z = q.y;
            if (m && m.d && s.d !== m.d) { if (s.d !== undefined && t - m.d < 700 && cur) { cur.dust(m.ox, m.oy); Snd.play('cloth', .35, 1.5); } s.d = m.d; }
            return { id: i, name: p.n, av: p.av, x: q.x, z: q.y, vx: s.vx, vz: s.vz, h: Math.abs(q.x) > XW ? 1 : 0, d: m && m.d, a: m && m.a, ox: m && m.ox, oy: m && m.oy, out: f || null, off: !p.on }; });
          if (B) {
            if (!B.out) { step(B, G, t, pad || { x: 0, y: 0 }, live(), ev); over(t); if (!B.out) send(c, c.me, B); }
            else if (!B.out.o) { const w = TW[B.out.n]; if (t < w.T + 2000) { const i = pad || { x: 0, y: 0 }, b = B.out; B.out = null; step(B, G, t, i, [], () => {}); B.out = b; } } // يهرب عبثًا قدّام القطار
            if (UI.btn) { UI.btn.show(!B.out); UI.btn.cool((B.cd - B.t) / 1000); } const a = L.find((q) => q.me); if (a) Object.assign(a, { x: B.x, z: B.z, vx: B.out && B.out.o ? 0 : B.vx, vz: B.out && B.out.o ? 0 : B.vz, h: B.h, out: B.out });
            if (mis && mis.on && pad) { pad.stop(); pad = null; } const k = TW.filter((q) => q.t0 <= t).length, x = `القطار ${Math.max(1, k)} من ${WN}`; if (x !== wn) { wn = x; const e = el.querySelector('#trw'); if (e) e.textContent = x; }
          }
          if (mis) mis.tick(t, L); return L;
        } });
        mis = Mischief.play(c, { K, S: cur.S, F: cur.F, under: el.querySelector('.under'), y: .24, r: 1.35, seat: (i) => cur && cur.H[i] && cur.H[i].g.position, keep: (x, z) => [cl(x, -XB, XB), cl(z, -ZE, ZE)], push(i, x, z) { const b = i === c.me ? B : bots[i]; if (b) { b.kx += x * 5; b.kz += z * 5; if (cur) cur.bump(i); } }, pop: (...a) => cur && cur.pop(...a) });
        hint();
        if (B && !B.out) {
          const F = cur.F; pad = Live.pad(F);
          const go = (x, y) => { const l = Math.hypot(x, y); if (l > 12) { B.fx = x / l; B.fz = y / l; } const nr = live(); if (push(B, nr)) { cur.dust(B.x, B.z); Snd.play('cloth', .8, 1.5); send(c, c.me, B); const b = nr.find((o) => { const px = o.x - B.x, pz = o.z - B.z, k = cl(px * B.fx + pz * B.fz, 0, REACH); return Math.hypot(px - B.fx * k, pz - B.fz * k) < 1.3; }); if (b) { cur.bump(b.id); Snd.play('tap2', .9); } } };
          const ky = (e) => { if (e.code === 'Space' && !e.repeat && !(e.target && /INPUT|BUTTON/.test(e.target.tagName))) { e.preventDefault(); go(0, 0); } }; const btn = Live.btn(F, 'ادفع', 'push', () => go(0, 0)); UI.btn = btn;
          addEventListener('keydown', ky); un = () => { UI.btn = null; removeEventListener('keydown', ky); };
        }
        if (now() < START - 700) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>سكة العلا</b><span>ادخل تجويف أخضر قبل القطار</span>'; cur.F.append(e); setTimeout(() => e.remove(), START - now()); }
      };
      if (!W3.ok()) return dead(); Sets.open('train').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() { if (UI.sync) UI.sync(); },

    // الآلي: يتأخر كإنسان، يختار أخضر قريبًا فيه مكان، وإن امتلأ دفع أو غيّر. ويحكم القائد معه على من غاب
    bot(c, id, m, late) { size(Core.actOf(c.s).length);
      if (m.f) return; const t = c.now() - c.s.t0; if (t <= 0) return; const G = m.G || (m.G = round(c)), act = G.act, fin = (f) => { m.f = 1; c.put(id, 'f', f); };
      if (!m.B) { m.B = from(c, id, G); m.sk = .78 + Math.random() * .17; m.pv = {}; } const B = bots[id] = m.B; ghosts(c, G, t);
      const w = TW.find((q) => t >= q.t0 && t < q.T), cp = w && G.caps(w.i), here = G.ids.filter((i) => i !== id && c.p[i] && !act(i).f), men = here.some((i) => !c.p[i].b && c.p[i].on), Q = (k) => queue(G.list(w.i, id, B), k), room = (k) => cp[k] - Q(k).filter((a) => a.id !== id).length;
      const aim = (k) => { m.k = k; m.to = [NX(k) * (3.3 + Math.random() * 1.2), NR(k) + (Math.random() - .5) * 1.8]; }, gr = () => Object.keys(cp).map(Number).sort((a, b) => Math.hypot(NX(a) * 3 - B.x, NR(a) - B.z) - Math.hypot(NX(b) * 3 - B.x, NR(b) - B.z));
      if (w && m.w !== w.i) { m.w = w.i; m.to = null; const lazy = Math.random() < .05 + .03 * w.i || (!men && here.length && Math.random() < .4); m.at = t + 380 + Math.random() * 650 + (lazy ? CD[w.i] * .5 : 0); m.next = 0; }
      if (w && t >= m.at && t > (m.next || 0)) { const g = gr(); if (!m.to || !cp[m.k]) aim(g.find((k) => room(k) > 0 && Math.random() < .85) ?? g[0]);
        else if (B.h && cp[B.h - 1] && Q(B.h - 1).findIndex((a) => a.id === id) >= cp[B.h - 1]) { const o = g.find((k) => room(k) > 0); if (o !== undefined && w.T - t > 900 && Math.random() < .7) aim(o); else m.hitAt = 1; m.next = t + 350 + Math.random() * 500; }
        else if (!B.h && room(m.k) <= 0) { const o = g.find((k) => room(k) > 0); if (o !== undefined && Math.random() < .6) aim(o); m.next = t + 300; } }
      const near = Core.kin(c.s, id, here.map((i) => { const q = act(i).m, s = q ? [q.x, q.y] : spawn(c.s, i); return { id: i, x: s[0], z: s[1], d: q && q.d, a: q && q.a, ox: q && q.ox, oy: q && q.oy }; }));
      if (m.hitAt) { m.hitAt = 0; const v = near.filter((o) => Math.hypot(o.x - B.x, o.z - B.z) < 2.8 && Math.abs(o.x) > XW && !o.m).sort((a, b) => !!c.p[a.id].b < !!c.p[b.id].b ? 1 : -1)[0]; if (v && Math.random() < (c.p[v.id].b ? .75 : .45)) push(B, [v]); }
      let inp = { x: 0, y: 0 }; if (m.to && w) { let [x, z] = m.to; if (!B.h && Math.abs(B.z - NR(m.k)) > .9) x = NX(m.k) * 1.2; if (B.h && B.h - 1 !== m.k) { x = 0; z = NR(B.h - 1); } const dx = x - B.x, dz = z - B.z, l = Math.hypot(dx, dz); if (l > .35) inp = { x: dx / l, y: dz / l, k: Math.min(m.sk, l / (SP * .2)) }; }
      const dg = mis && !(w && w.T - t < 1000) && mis.dodge(id); if (dg) inp = { x: dg.x, y: dg.y, k: m.sk };
      step(B, G, t, inp, near, (e, a) => { if (e === 'lock' && !(act(id).s && act(id).s[a.i])) c.put(id, 's/' + a.i, { h: B.h, e: B.e }); if (e === 'shoved') m.next = t + 250; });
      let v; while ((v = judge(B, G, id, t)) === 'safe'); if (v) return fin(v); if (B.judged === WN - 1 && t >= TW[WN - 1].T + JUDGE) return fin(crown(B, t)); if (t > TW[0].t0 && B.judged >= B.w && alone(c, G, id, m, t)) return fin(crown(B, t)); if (late) return fin(crown(B, t));
      send(c, id, B);
    },
    show(c) {
      const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), in_ = pos >= 0, h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => (c.a && c.a[i] && c.a[i].f) || null, stood = (i) => !!(f(i) && f(i).o), any = stood(top);
      const t = in_ && pos === 0 ? (any ? pk(['القطار ما لحقك!', 'كفو يا معلّم!', 'أسرع من القطار!']) : 'كلكم انلصقتوا!') : in_ && !stood(c.me) ? pk(['توصيلة مجانية!', 'أفا! صرت ملصق', 'القطار يسلّم عليك']) : any ? `${c.nm(top)} ما انلصق!` : 'كلهم انلصقوا!';
      const lose = o.length > 2 ? o[o.length - 1] : null, say = (i) => (stood(i) ? (S.n[i] ? `نجا من ${waves(S.n[i])}` : 'آخر واحد ناجي') : S.n[i] ? `نجا من ${waves(S.n[i])} ثم انلصق` : 'انلصق بأول قطار');
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, stood(i) || n === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}${Mischief.tag(c, i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };
  // من غاب (انقطع أو أخفى الصفحة): القائد يكتب حاله من آخر موضع له، حتى لا تتعطل الموجة التالية
  const gone = {};
  function ghosts(c, G, t) {
    const w = TW.find((q) => t > q.T + GHOST && t < q.end); if (!w) return;
    G.alive(w.i).forEach((i) => { const x = G.act(i), key = G.seed + i + w.i; if (gone[key] || !c.p[i] || c.p[i].b || x.f || (x.s && x.s[w.i])) return; gone[key] = 1; const m = x.m, cp = G.caps(w.i), k = m && m.h ? m.h - 1 : -1;
      if (k >= 0 && cp[k] && queue(G.list(w.i), k).findIndex((a) => a.id === i) < cp[k]) c.put(i, 's/' + w.i, { h: m.h, e: m.e }); else c.put(i, 'f', { o: 0, n: w.i, t: Math.round(w.T), d: 5000 }); });
  }

  /* ---------- الشرح: قطار حقيقي قصير ---------- */
  const STEPS = ['اسحب واركض للأخضر', 'أماكنه قليلة، ادفع!', 'والباقي ينلصق!'];
  function demo(root, av, wait, av2) { size(2);
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field" style="background:#E3AF72"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    wait(2600, () => st(1)); wait(5300, () => st(2)); const V = { stop() { UI.stop(); } };
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;padding:18px;cursor:default;background:#E3AF72'; f.innerHTML = `<div style="width:60%">${Cast.svg(av, 'happy')}</div>`; return V; }
    const t0 = performance.now(), now = () => performance.now() - t0, third = ((Cast.part(av, 0) + 3) % 16).toString(36) + ((+av[1] + 5) % 8), A = [{ id: 'd1', me: true, av, x: -.9, z: 5.6 }, { id: 'd2', name: '', av: av2 || '61', x: .9, z: -3.2 }, { id: 'd3', name: '', av: third, x: 1.2, z: 6.6 }];
    // مسارات: [من, إلى, س, ص]
    const way = { d1: [[1000, 1900, -1, .3], [1900, 2400, -2.9, .5], [3500, 3720, -4, -.3]], d2: [[900, 1500, .4, -.1], [1500, 2100, -3.9, -.5], [3720, 4150, .7, -.5], [5700, 6300, 1.2, 3]], d3: [[1300, 2400, 2.1, 3.9], [2900, 3700, -1.2, 5.6], [4300, 5100, -1, 2]] };
    const G = { W: [{ i: 0, t0: 700, T: 5000, end: 7900 }], caps: () => ({ 2: 1 }) }, first = () => (now() < 3700 ? 'd2' : 'd1');
    Sets.open('train', root).then((K) => {
      if (my !== gen || !root.isConnected) return;
      cur = view(root.querySelector('#fld'), K, { demo: true, G, me: 'd1', now, col: (i) => Cast.COL[+A.find((a) => a.id === i).av[1]], occ: () => A.filter((a) => a.x < -XW).map((a) => ({ id: a.id, h: 3, e: a.id === first() ? 0 : 1 })), chip: (t, w) => (t > 5000 ? (t < 7300 ? ['القطااااار!', 'go'] : ['نجوت!', 'in']) : A[0].x > -XW ? ['للأخضر بسرعة!', ''] : first() === 'd1' ? ['مكانك محجوز', 'in'] : ['ملان! ادفع واحد', 'bad']),
        say(e, a) { sounds(e); if (e === 'horn') cur.pop(0, -9, 'تووووت!', 'gold', 1000, 1); if (e === 'stick') { Snd.play('stamp'); if (!A.p) { A.p = 1; cur.pop(0, -6, 'انلصقوا!', 'red', 1500); } } },
        actors(t) { A.forEach((a) => { a.vx = a.vz = 0; way[a.id].forEach((q) => { if (t < q[0]) return; const s = q.s || (q.s = [a.x, a.z]); if (q.d) return; const k = Math.min(1, (t - q[0]) / (q[1] - q[0])); a.x = s[0] + (q[2] - s[0]) * k; a.z = s[1] + (q[3] - s[1]) * k; if (k === 1) q.d = 1; else { a.vx = (q[2] - s[0]) * 9; a.vz = (q[3] - s[1]) * 9; } }); a.h = Math.abs(a.x) > XW ? 3 : 0; });
          if (t > 3500 && !A.k) { A.k = 1; cur.dust(A[0].x, A[0].z); Snd.play('cloth', .8, 1.5); setTimeout(() => { if (cur && my === gen) { cur.bump('d2'); Snd.play('tap2'); cur.pop(-1, 0, 'برااا!', 'mini', 900); } }, 200); } if (t > 5200) { A[1].out = A[2].out = { o: 0, n: 0 }; } if (t > 7300 && !A[0].out) A[0].out = { o: 1, n: 1 };
          const drag = t > 700 && t < 2500, tap = t > 3200 && t < 3800; hand.style.opacity = drag || tap ? 1 : 0; const k = cl((t - 900) / 500, 0, 1); hand.style.left = (tap ? 50 : 58 - k * 10) + '%'; hand.style.top = (tap ? 76 + (t > 3450 && t < 3620 ? 2.5 : 0) : 80 - k * 10) + '%'; return A; } });
      const hand = document.createElement('div'); hand.className = 'hand'; hand.style.opacity = 0; hand.style.zIndex = 3; hand.innerHTML = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>'; cur.F.append(hand);
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({
    id: 'train', name: 'القطار جاي', time: 39000, ui: UI, demo, rank, STEPS,
    vs: { tip: 'خذوا التجاويف قبلهم، ودفّوا خصومكم برّا. خويك ما تدفّه. الفريق اللي يبقى منه أكثر يفوز', unit: 'باقي', show: Core.left, score: (s, a, fin) => Core.stand(s, a, fin, 39000) },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && !x.f.o ? '×' : ''),
    RULES: ['تخضرّ تجاويف في الصخر، ادخل واحدًا منها قبل يوصل القطار', 'كل تجويف أماكنه معدودة وهي للأسبق، والدوائر فوقه تبيّن الفاضي', 'زر «ادفع» يدفع غيرك وتطلّعه من مكانه', 'اللي يبقى على السكة ينلصق بالقطار ويطلع، والأول آخر من ينجو', Mischief.RULE], mis: true,
    T: { TW, CD, WN, caps, seats, orders, queue, spawn, body, from, step, push, judge, round, crown, far, ZC, XW, SP, NX, NR } // للاختبار
  });
})();
