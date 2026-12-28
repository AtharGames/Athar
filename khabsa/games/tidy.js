/* =========================================================
   خبصة | نظّف منصتك، في رجال ألمع بعسير
   لكل لاعب سطح بيت. الكراكيب تطيح على الكل بالتساوي، وترميها أنت على جيرانك.
   لا مواضع لحظية: السجل كله رميات s/<i> = { to رقم الهدف في actOf، q رقم الغرض، t الوقت }.
   كل جهاز يعيد تشغيل السجل (sim) فيصل إلى نفس الأحمال ونفس الترتيب، والترتيب نفسه يُحسب منه.
   ========================================================= */
(() => {
  'use strict';
  const START = 2400, END = 30000, FLY = 850, LIM = 20, BURY = 2200, FINE = 10, TIME = 34500; // بداية الرمي ونهايته، مدة الطيران، حد السطح، مدة الانطمار وعقوبته
  const COOL = 230, SKY = 900, SHOW = END + FLY + 350, MAXT = 99;
  // خفيفة كلها: وسادة، كبّة صوف، سلة فاضية، كرتونة، عشبة متدحرجة، كرتونة كبيرة. w الوزن، h الارتفاع
  const KIND = [{ w: 1, h: .55 }, { w: 1, h: .92 }, { w: 2, h: .72 }, { w: 2, h: .86 }, { w: 1, h: .96 }, { w: 3, h: 1.16 }];
  const COLX = [-2.25, -.75, .75, 2.25], ROWZ = [1.15, -.25], SLOT = [5, 6, 1, 2, 4, 7, 0, 3];            // ثمانية أعمدة، والأقرب للنص أولًا
  const pick = (a) => a[Math.random() * a.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- ما يطيح من السماء: نفس الشيء على الجميع ---------- */
  const memo = {};
  function plan(seed) {
    if (memo[seed]) return memo[seed]; const r = Core.rng(seed + 'tidy'), drops = []; let bag = [];
    const kind = () => { if (!bag.length) bag = Core.shuffle([0, 0, 1, 1, 2, 3, 4, 4, 5], r); return bag.pop(); };
    [1000, 1350, 1700, 2050].forEach((at) => drops.push({ at, k: kind() })); for (let t = 4300; t < END - 1500;) { drops.push({ at: Math.round(t), k: kind() }); t += 2750 - 1000 * t / END + r() * 500; }
    return (memo[seed] = { drops, start: START, end: END, lim: LIM, show: SHOW });
  }
  const planOf = (s) => plan(s.seed + s.k);
  /* ---------- الحكم: إعادة تشغيل السجل حتى اللحظة now ----------
     P[i] = { items:[{ id, k, at, src, was, col }], load, bury مرات الانطمار، until نهاية الانطمار، area تراكم الحمل، sent } */
  const free = (p) => { const h = Array(8).fill(0); p.items.forEach((x) => { h[x.col] += KIND[x.k].h; }); let b = SLOT[0]; SLOT.forEach((c) => { if (h[c] < h[b] - .01) b = c; }); return b; };
  function sim(L, ids, a, now) {
    const P = ids.map(() => ({ items: [], load: 0, bury: 0, until: -1, area: 0, last: 0, sent: 0, by: -1, hit: -1 })), T = [], air = [], miss = []; let d = 0, x = 0;
    ids.forEach((id, i) => { const s = a && a[id] && a[id].s; if (s) Object.keys(s).forEach((n) => { const e = s[n]; if (e && e.t >= L.start && e.t <= L.end && +n <= MAXT) T.push({ t: e.t, p: i, n: +n, to: e.to | 0, q: e.q | 0 }); }); });
    T.sort((u, v) => u.t - v.t || u.p - v.p || u.n - v.n);
    const acc = (p, t) => { p.area += p.load * (t - p.last); p.last = t; };
    const land = (i, it) => { const p = P[i]; acc(p, it.at); if (it.at < p.until) { miss.push({ to: i, at: it.at, k: it.k }); return; }
      it.col = free(p); p.items.push(it); p.load += KIND[it.k].w; if (it.src >= 0) { p.by = it.src; p.hit = it.at; }
      if (p.load > L.lim) { p.bury++; p.until = it.at + BURY; const keep = p.items.filter((_, j) => j % 2 === 0); p.items = []; keep.forEach((q) => { q.col = free(p); p.items.push(q); }); p.load = keep.reduce((s, q) => s + KIND[q.k].w, 0); } };
    for (;;) {
      const td = d < L.drops.length ? L.drops[d].at : 1e9, ta = air.length ? air[0].at : 1e9, tt = x < T.length ? T[x].t : 1e9, m = Math.min(td, ta, tt); if (m > now || m === 1e9) break;
      if (td === m) { const e = L.drops[d]; P.forEach((_, i) => land(i, { id: d, k: e.k, at: e.at, src: -1, was: null })); d++; }
      else if (ta === m) { const e = air.shift(); land(e.to, e.it); }
      else { const e = T[x++], p = P[e.p]; if (e.t < p.until || !P[e.to] || e.to === e.p) continue; const j = p.items.findIndex((q) => q.id === e.q); if (j < 0) continue; acc(p, e.t); const q = p.items[j]; p.items.splice(j, 1); p.load -= KIND[q.k].w; p.sent++; p.threw = e.t; air.push({ at: e.t + FLY, to: e.to, it: { id: 100 + e.p * 100 + e.n, k: q.k, at: e.t + FLY, src: e.p, was: e.p + ':' + q.id } }); }
    }
    const sky = []; for (let i = d; i < L.drops.length && L.drops[i].at - SKY < now; i++) sky.push({ id: i, k: L.drops[i].k, at: L.drops[i].at });
    P.forEach((p) => { acc(p, Math.min(1e6, Math.max(p.last, now === Infinity ? L.end + FLY : now))); p.score = p.load + FINE * p.bury; });
    return { P, air, sky, miss };
  }
  function table(P) { const o = P.map((_, i) => i).sort((a, b) => P[a].score - P[b].score || P[a].area - P[b].area || a - b), place = []; o.forEach((i, k) => { const j = o[k - 1]; place[i] = k && P[j].score === P[i].score && P[j].area === P[i].area ? place[j] : k; }); return { o, place }; }
  function rank(s, a) {
    const ids = Core.actOf(s), { P } = sim(planOf(s), ids, a, Infinity), t = table(P), half = Math.ceil(ids.length / 2), place = {}, ok = {}, n = {};
    ids.forEach((id, i) => { place[id] = t.place[i]; ok[id] = t.place[i] < half ? 1 : 0; n[id] = Math.min(9999, P[i].score); }); return { ord: t.o.map((i) => ids[i]), place, ok, n };
  }

  /* ---------- أماكن السطوح: سطحي قدّام، والجيران حولي بزوايا متباعدة ---------- */
  const AROUND = [[], [[0, -5.2]], [[-4.6, -4], [4.6, -4]], [[-5.3, -2.4], [0, -6.6], [5.3, -2.4]], [[-6.6, -1.4], [-3, -7], [3, -7], [6.6, -1.4]], [[-6.9, -.9], [-4.4, -7.4], [0, -3.6], [4.4, -7.4], [6.9, -.9]], [[-7.2, -.4], [-7.4, -7.6], [-2.5, -3.4], [2.5, -3.4], [7.4, -7.6], [7.2, -.4]], [[-7.2, -.4], [-7.4, -7.6], [-2.5, -3.2], [0, -9.6], [2.5, -3.2], [7.4, -7.6], [7.2, -.4]], [[-7.2, -.4], [-7.4, -7.2], [-2.5, -3.2], [-2.6, -9.8], [2.6, -9.8], [2.5, -3.2], [7.4, -7.2], [7.2, -.4]], [[-7.2, -.4], [-7.4, -7.2], [-2.5, -3.2], [-2.6, -9.8], [0, -14], [2.6, -9.8], [2.5, -3.2], [7.4, -7.2], [7.2, -.4]]];
  const GRID = [[], [[0, 2]], [[-4.2, 1], [4.2, 1]], [[-5.4, 2], [0, -4.4], [5.4, 2]], [[-4.4, 3.4], [4.4, 3.4], [-4.4, -4.6], [4.4, -4.6]], [[-5.7, 4], [0, 4], [5.7, 4], [-3.4, -4.4], [3.4, -4.4]], [[-5.7, 4], [0, 4], [5.7, 4], [-5.9, -4.4], [0, -4.4], [5.9, -4.4]], [[-7.2, 4], [-2.4, 4], [2.4, 4], [7.2, 4], [-5.7, -4.4], [0, -4.4], [5.7, -4.4]], [[-7.2, 4], [-2.4, 4], [2.4, 4], [7.2, 4], [-7.4, -4.4], [-2.5, -4.4], [2.5, -4.4], [7.4, -4.4]], [[-7.8, 4], [-3.9, 4], [0, 4], [3.9, 4], [7.8, 4], [-6, -4.4], [-2, -4.4], [2, -4.4], [6, -4.4]], [[-7.8, 4], [-3.9, 4], [0, 4], [3.9, 4], [7.8, 4], [-7.8, -4.4], [-3.9, -4.4], [0, -4.4], [3.9, -4.4], [7.8, -4.4]]];
  const rise = (z) => (z > 2 ? 0 : z > -2 ? .7 : z > -6 ? 1.5 : z > -10 ? 2.6 : z > -13.4 ? 3.8 : 5.4);
  function places(n, me) {
    if (me < 0) { const q = n > 8 ? .56 : n > 6 ? .68 : n > 4 ? .8 : .96; return GRID[n].map(([x, z]) => ({ x, z, q, y: 2.4 * q + rise(z) })); }
    const o = AROUND[n - 1], q = n > 8 ? .54 : n > 5 ? .58 : n > 4 ? .66 : .92, out = []; let k = 0; for (let i = 0; i < n; i++) out.push(i === me ? { x: 0, z: 6, q: 1.26, y: 2.6 } : (([x, z]) => ({ x, z, q, y: 2.4 * q + rise(z) }))(o[k++])); return out;
  }

  /* ---------- المشهد ---------- */
  const CSS = `<style>#fld .field{container-type:inline-size;background:#D3E7F0}.td-top{position:absolute;top:8px;left:50%;transform:translateX(-50%) rotate(-1deg);z-index:3;white-space:nowrap;pointer-events:none;font:400 clamp(19px,6.2cqw,44px)/1.15 Lalezar,Tahoma,sans-serif;background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:1px 14px 5px}.td-top.hot{background:#F0705A}.td-top.new{animation:td .28s steps(5)}
.td-m{position:absolute;transform:translate(-50%,-50%);z-index:2;pointer-events:none;background:#FFF6E3;border:2.5px solid #2B2118;color:#2B2118;padding:0 5px 4px;width:19cqw;text-align:center;font:700 3.3cqw/1.45 Marhey,Tahoma,sans-serif}.td-m b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.td-m u{display:block;height:2.7cqw;border:2px solid #2B2118;background:#fff;text-decoration:none;overflow:hidden}.td-m u i{display:block;height:100%;background:#6CC24A;transform-origin:100% 50%;transform:scaleX(var(--v,0))}.td-m.mid u i{background:#F7C94B}.td-m.full u i{background:#E8593F}.td-m.full{animation:tdw .3s steps(3) infinite}.td-m.aim{background:#F7C94B;outline:3px solid #E8593F}
.td-m.few{width:25cqw;font-size:3.7cqw}.td-m.me{width:58cqw;display:grid;grid-template-columns:auto 1fr auto;gap:2cqw;align-items:center;padding:.6cqw 2cqw 1cqw;font-size:4.4cqw;border-width:3px}.td-m.me u{height:4.2cqw}.td-m.me s{text-decoration:none;direction:ltr;unicode-bidi:isolate}.td-m s{text-decoration:none}.td-m em{font-style:normal;direction:ltr;unicode-bidi:isolate;background:#E8593F;color:#2B2118;padding:0 .9cqw;border:2px solid #2B2118;position:absolute;top:-2.6cqw;inset-inline-end:-1.4cqw;line-height:1.25}
.under.td{font-size:15px;white-space:nowrap;min-height:0}.under.td>*{background:var(--cream);color:var(--ink);border:2.5px solid var(--ink);padding:0 9px 2px;line-height:1.5;font-weight:700}body.tv .under.td{font-size:22px}
#fld .intro{z-index:4}@keyframes td{0%{transform:translateX(-50%) scale(1.25) rotate(4deg)}}@keyframes tdw{50%{transform:translate(-50%,-50%) rotate(-2.5deg)}}</style>`;
  const STONE = ['#8A7765', '#7B6958', '#94826F'], QZ = '#FFF3DC';

  /* view(host, K, { plan, n, me رقمي أو -1, now(), state(t), who(i) → { av, name, col, off }, say(ev, i, x) }) */
  function view(host, K, o) {
    const n = o.n, ME = o.me, L = o.plan; host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="td-top" role="status">استعد!</div>${[...Array(n)].map((_, i) => `<div class="td-m ${i === ME ? 'me' : n < 5 ? 'few' : ''}"><b></b><u><i></i></u>${i === ME ? '<s></s>' : ''}</div>`).join('')}<div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C } = K, E = Land(K), still = K.still, S = K.stage(F.querySelector('.layer'), { theme: E.themes.asir, fov: 34, reach: 17 }), chip = F.querySelector('.td-top'), pops = F.querySelector('.pops'), MT = [...F.querySelectorAll('.td-m')], PL = places(n, ME), add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 40; S.scene.fog.far = 86;

    /* جبال عسير ومدرّجاتها وبيوتها */
    const fix = new T.Group(), put = (x, a, y, z, ry = 0) => { fix.add(K.at(x, a, y, z, ry)); return x; }, GR = ['#73B05D', '#7DBB66', '#68A655'], B = Rkn.open(K, S, 'pass'), X = B && Sets.tidy(S, K, B, { rise }); // الجبل والبيوت من بلندر (sets/tidy.js)، وإلا فالشكل القديم
    [[2, .7, 4.2], [-2, 1.5, 4.2], [-6, 2.6, 4.2], [-10, 3.8, 3.6], [-13.4, 5.4, 9]].forEach(([z, y, d], i) => { put(K.box(48, y, d, GR[i % 3], 0), 0, y / 2 - .02, z - d / 2); const pv = [0, .7, 1.5, 2.6, 3.8][i], h = y - pv; if (B) return; put(K.box(48, h, .5, STONE[i % 3], .06), 0, pv + h / 2, z + .05); put(K.box(48, .13, .62, QZ, .04), 0, y - .02, z + .06); });
    if (!B) {
    [[-11, -26, 8.5, 14, '#5E9A56'], [-1.6, -28, 9, 16.5, '#6BA562'], [8.6, -26.5, 8, 14, '#5A9553'], [18, -29, 10, 16, '#76AE6C'], [-20, -29, 10, 16, '#76AE6C']].forEach(([x, z, r, h, c], i) => put(E.peak(r, h, c), x, 0, z, i));
    [[-9.9, -11.9, .95, .25], [-5.2, -15, .95, .1], [5.4, -15.2, 1, -.1], [9.9, -12, .92, -.25], [.4, -15.8, 1.1, 0]].forEach(([x, z, q, a]) => { const h = E.asirHouse(2.7, 4.6, 2.4); h.scale.setScalar(q); put(h, x, rise(z), z, a); });
    [[-8.6, -14.8, 3], [8.8, -15, 3.2], [-2.5, -14.6, 2.6], [3, -14.4, 2.5], [-9.9, -8.6, 2.5], [9.9, -8.4, 2.5], [-9.9, 3.4, 2.3], [9.9, 3.2, 2.3], [-8.6, 7.6, 2.1], [8.6, 7.8, 2.1]].forEach(([x, z, h]) => put(E.juniper(h), x, rise(z), z)); [[-7.4, 9.6], [7.5, 9.4], [-9.6, -4.6], [9.7, -4.4]].forEach(([x, z], i) => { put(K.stone(.5), x, rise(z), z); put(E.shrub(i % 2 ? '#8FBF5A' : '#A8B05A'), x + (x > 0 ? -.9 : .9), rise(z), z + .3); });
    const rr = Core.rng('asir'); for (let i = 0; i < 26; i++) { const x = (rr() - .5) * 21, z = 9 - rr() * 24; put(i % 3 ? K.tuft() : K.flower(['#F49AB1', C.yel, C.cream][i % 9 / 3 | 0]), x, rise(z), z); }
    }
    add(K.bake(fix));
    const fogM = K.flat('#F5FBFE', { transparent: true, opacity: .62, depthWrite: false }), mist = [[-8, 7.4, -18.5, 7, 1], [8, 8.6, -19.5, 7.6, 1.1], [0, 11.4, -22, 9, 1.2], [-12.4, 4.6, -10.6, 4, .5], [12.4, 5, -10.8, 4, .5]].map(([x, y, z, w, h], i) => { const m = new T.Mesh(new T.SphereGeometry(1, 16, 10), fogM); m.scale.set(w, h, 1.6); m.position.set(x, y, z); m.userData.x = x; m.userData.i = i; return add(m); });

    /* السطوح: بيت حجر بخطوط مرو وشبابيك ملوّنة، وفوقه سطح يميل بزخرفة القط العسيري */
    const qatt = K.canvasTex(1024, 128, (x, w, h) => { x.fillStyle = '#FFF6E3'; x.fillRect(0, 0, w, h); const c = ['#E8593F', '#F7C94B', '#2F7F78', '#3B6FB6', '#E8593F', '#4E9B47']; for (let i = 0; i < 16; i++) { const a = i * 64; x.fillStyle = c[i % 6]; x.beginPath(); x.moveTo(a, 104); x.lineTo(a + 32, 26); x.lineTo(a + 64, 104); x.fill(); x.fillStyle = '#FFF6E3'; x.beginPath(); x.moveTo(a + 18, 104); x.lineTo(a + 32, 68); x.lineTo(a + 46, 104); x.fill(); x.fillStyle = c[(i + 2) % 6]; x.beginPath(); x.arc(a + 64, 40, 9, 0, 7); x.fill(); } x.fillStyle = C.ink; x.fillRect(0, 12, w, 9); x.fillRect(0, 106, w, 9); });
    const qm = new T.MeshBasicMaterial({ map: qatt }), W = 6.5, DD = 4.5, WINC = ['#E8593F', '#F7C94B', '#3E9C93'];
    const houseG = B ? B.one('bsl') : (() => { const g = new T.Group(); for (let i = 0; i < 3; i++) { g.add(K.at(K.box(6.1, .8, 4.1, STONE[i]), 0, -.7 - i * .8, 0)); g.add(K.at(K.box(6.22, .1, 4.22, QZ, .03), 0, -1.1 - i * .8, 0)); } [-2.1, -.7, .7, 2.1].forEach((x, i) => { const w = K.group(K.box(.62, .62, .08, WINC[i % 3], .05), K.at(K.box(.3, .34, .05, '#4A3020', 0), 0, 0, .05)); g.add(K.at(w, x, -1.72, 2.08)); }); return K.bake(g); })();
    const slabG = (col) => { if (B) return Sets.roof(B, col); const g = K.group(K.at(K.box(W, .42, DD, '#EBD9B4'), 0, -.21, 0), K.at(K.box(W - 1, .03, DD - 1, col, .04), 0, .01, 0), K.at(K.box(W - 1.5, .02, DD - 1.5, C.cream, 0), 0, .035, 0), K.at(K.box(W - 1.75, .02, DD - 1.75, col, 0), 0, .045, 0)); [[-1, -1], [1, -1]].forEach(([a, b]) => g.add(K.at(K.cone(.3, .6, QZ, 4, .06), a * (W / 2 - .3), .3, b * (DD / 2 - .3)))); const q = K.bake(g), d = new T.Mesh(new T.PlaneGeometry(W, .42), qm); d.position.set(0, -.21, DD / 2 + .012); q.add(d); return q; };
    const plat = PL.map((p, i) => { const w = o.who(i), g = new T.Group(), sl = new T.Group(), h = K.hero(w.av), hw = houseG.clone(); g.position.set(p.x, p.y, p.z); g.scale.setScalar(p.q); sl.add(slabG(w.col)); h.scale.setScalar(.98); h.position.set(0, .05, -1.55); sl.add(h); g.add(hw, sl); add(g); return { g, sl, h, hw, p, load: 0, a: 0, thr: -9e9, sq: 0, until: -1, hi: 0, fold: 0 }; });

    /* الأغراض: نسخ متكررة لكل نوع حتى يخف الرسم */
    const NMAX = 150, mk = [
      () => { const g = K.group(K.at(K.box(1.4, .42, 1.15, '#E8593F'), 0, 0), K.at(K.box(1.42, .12, .2, '#F7C94B', 0), 0, .16)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(K.at(K.ball(.13, '#F7C94B', .04), a * .7, 0, b * .58))); return g; },
      () => { const g = K.group(K.ball(.47, '#6FB1E0')); [0, .8, 1.6].forEach((a) => { const t = K.part(new T.TorusGeometry(.475, .035, 6, 20), null, '#3B7FB4'); t.rotation.set(a, a * .7, 0); g.add(t); }); return g; },
      () => { const g = K.group(K.at(K.cyl(.62, .44, .6, '#EBC791', 14), 0, 0), K.at(K.cyl(.52, .5, .03, '#8A5A33', 14, 0), 0, .31), K.at(K.cyl(.64, .63, .12, '#C48F55', 14, .03), 0, .24), K.at(K.cyl(.54, .52, .1, '#E8593F', 14, .02), 0, -.06)); return g; },
      () => K.at(K.crate(1.1, .82, 1), 0, -.41),
      () => { const g = K.group(K.ball(.36, '#B08D4C', .04)); for (let i = 0; i < 7; i++) { const t = K.part(new T.TorusGeometry(.42 + (i % 3) * .035, .04, 5, 14), new T.TorusGeometry(.42 + (i % 3) * .035, .07, 5, 14), i % 2 ? '#C9A35E' : '#A17B3E'); t.rotation.set(i * .9, i * 1.7, i); g.add(t); } return g; },
      () => K.at(K.crate(1.42, 1.1, 1.25, C.red), 0, -.55)
    ].map((f, k) => (B ? [add(B.many('gh' + k, NMAX))].map((q) => { q.count = 0; return q; }) : K.bake(K.group(f())).children.map((m) => { const q = new T.InstancedMesh(m.geometry, m.material, NMAX); q.frustumCulled = false; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.count = 0; add(q); return q; })));
    const dots = (() => { const b = K.ball(.17, C.yel, .06); return b.children.map((m) => { const q = new T.InstancedMesh(m.geometry, m.material, 12); q.frustumCulled = false; q.count = 0; add(q); return q; }); })();
    const arrow = K.cone(.42, .8, C.red, 4, .09); arrow.rotation.x = Math.PI; arrow.visible = false; add(arrow);

    const M = new T.Matrix4(), M2 = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V = new T.Vector3(), V1 = new T.Vector3(), VIS = {}, cnt = Array(6).fill(0); let live = true, chipK = null, tPrev = o.now(), aim = null, mAt = -9, st = null, ended = 0, born = true;
    const pop = (i, html, cls = '', ms = 1500, up = 2.6) => { const e = document.createElement('div'), p = PL[i]; e.className = 'say ' + cls; const [l, t] = S.toScreen(p.x, p.y + up * p.q, p.z), m = cls === 'mini' ? 17 : 28; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 16, 88) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const local = (c, h) => [COLX[c % 4], h, ROWZ[c < 4 ? 0 : 1]];
    const world = (i, x, y, z) => V.set(x, y, z).applyMatrix4(plat[i].sl.matrixWorld);
    const draw = (k, x, y, z, rx, ry, rz, s) => { if (cnt[k] >= NMAX) return; Q.setFromEuler(EU.set(rx, ry, rz)); M.compose(V1.set(x, y, z), Q, V.set(s, s, s)); mk[k].forEach((q) => q.setMatrixAt(cnt[k], M)); cnt[k]++; };
    // يحرك الغرض نحو موضعه المحسوب بنعومة، ويرث موضع الغرض قبل رميه
    const glide = (key, was, x, y, z, s, e) => { let v = VIS[key]; if (!v) { const w = was && VIS[was]; v = VIS[key] = w ? { x: w.x, y: w.y, z: w.z, s: w.s } : { x, y, z, s }; } v.x += (x - v.x) * e; v.y += (y - v.y) * e; v.z += (z - v.z) * e; v.s += (s - v.s) * e; v.f = fr; return v; }; let fr = 0;

    function meters(t) {
      MT.forEach((e, i) => { const p = PL[i], P = st.P[i], w = o.who(i), v = cl(P.load / L.lim, 0, 1), k = Math.round(v * 40) + '|' + P.bury + w.name + (aim && aim.to === i); if (e._k !== k) { e._k = k; e.querySelector('b').innerHTML = `<bdi></bdi>${P.bury ? `<em>+${P.bury * FINE}</em>` : ''}`; e.querySelector('bdi').textContent = w.name; e.style.setProperty('--v', v.toFixed(3)); e.classList.toggle('mid', v > .45 && v < .8); e.classList.toggle('full', v >= .8); e.classList.toggle('aim', !!aim && aim.to === i); const q = e.querySelector('s'); if (q) q.textContent = `${P.load} / ${L.lim}`; } });
      MT.forEach((e) => { e.style.opacity = t < 1550 && !o.demo && !still ? 0 : 1; }); if (t - mAt < 500 && !(mAt < 1550 && t >= 1550)) return; mAt = t; MT.forEach((e, i) => { const p = PL[i], [l, y] = i === ME ? S.toScreen(p.x, p.y - 2.05 * p.q, p.z + 2.2 * p.q) : S.toScreen(p.x, p.y - 1.75 * p.q, p.z + 2.2 * p.q); e.style.left = cl(l, n < 5 ? 14 : 11, n < 5 ? 86 : 89) + '%'; e.style.top = cl(y, 4, 96) + '%'; });
    }
    S.loop((ts, sdt) => {
      if (!live) return; if (X) X.tick(ts); const t = o.now(), e = 1 - Math.exp(-sdt * 14), qs = Math.floor(ts * 12) / 12; fr++; st = o.state(t); cnt.fill(0);
      const fin = t >= L.show, tb = fin ? table(st.P) : null, worst = tb && st.P[tb.o[n - 1]].score > st.P[tb.o[0]].score ? tb.o[n - 1] : -1;
      if (fin && !ended) { ended = 1; if (worst >= 0) { S.shake(.4); o.say('fold', worst, t - L.show < 700); } o.say('win', tb.o[0], t - L.show < 700); const p = PL[tb.o[0]]; if (t - L.show < 700) S.puff(p.x, p.y + 2.4 * p.q, p.z, [C.yel, C.red, C.cream, '#6FB1E0'], 24, 6); }
      plat.forEach((q, i) => {
        const P = st.P[i], w = o.who(i), r = P.load / L.lim, bur = t < P.until && P.bury, side = i % 2 ? 1 : -1; q.load += (P.load - q.load) * e;
        if (P.until !== q.until) { if (P.bury && t - (P.until - BURY) < 700 && q.until !== undefined && !born) { q.sq = 1; const p = PL[i]; S.puff(p.x, p.y + 1.6 * p.q, p.z, ['#D9A566', '#E8593F', '#6FB1E0', '#C9A35E', '#F2E3B6'], 26, 6); if (i === ME) S.shake(.35); o.say('bury', i); } q.until = P.until; }
        if (P.threw && P.threw !== q.thr) { if (t - P.threw < 900 && !born) { q.hi = 1; o.say('throw', i, P); } q.thr = P.threw; }
        P.items.forEach((x) => { if (x.at > tPrev && x.at <= t + 1 && !born) { q.sq = Math.max(q.sq, .5); const c = local(x.col, .3); world(i, ...c); S.puff(V.x, V.y, V.z, ['#F2E3B6', '#fff'], i === ME ? 5 : 2, 2.2); o.say('land', i, x); } });
        q.sq = Math.max(0, q.sq - sdt * 3); q.hi = Math.max(0, q.hi - sdt * 3);
        if (i === worst) q.fold = Math.min(1, q.fold + sdt * (still ? 9 : 1.1)); const f = q.fold * q.fold, wob = still ? 0 : Math.sin(ts * (4 + r * 7) + i * 2) * Math.max(0, r - .45) * .11 + Math.sin(q.sq * 14) * q.sq * .07;
        q.sl.rotation.set(0, 0, wob + side * Math.max(0, r - .3) * .07 + side * f * .5); q.sl.position.y = -f * 1.2 - Math.sin(q.sq * 3.1) * .06; q.hw.scale.set(1 + f * .18, 1 - f * .5, 1 + f * .1); q.hw.position.y = -f * 1.35; if (fin && i === worst && !still) q.g.rotation.z = Math.sin(ts * 20) * .02 * (1 - q.fold);
        const h = q.h, best = fin && tb.place[i] === 0; h.rotation.set(0, 0, 0); h.position.set(0, .05, -1.55);
        if (bur || (fin && i === worst)) { const k = bur ? Math.min(1, (t - (P.until - BURY)) / 220) : Math.min(1, q.fold * 2); h.rotation.z = Math.PI * k; h.position.set(0, .05 + 2.5 * k, -1.2 + k * .75); h.anim('fall').mood('dizzy'); }
        else { h.anim(best ? 'cheer' : q.hi > 0 ? 'wave' : 'idle').mood(best ? 'happy' : w.off ? 'sleep' : r >= .8 ? 'shock' : r < .3 && t > L.start ? 'happy' : q.hi > 0 ? 'sly' : 'idle'); if (q.hi > 0) h.rotation.x = q.hi * .35; }
        h.tick(ts); if (q.hi > 0 && !bur) Rkn.act.toss(h, q.hi); else if (r >= .8 && !bur && !fin) Rkn.act.shiver(h, .8, ts + i); q.g.updateMatrixWorld(true);
        // الكومة
        const H = Array(8).fill(.06); P.items.forEach((x, j) => { const kd = KIND[x.k], key = i + ':' + x.id, c = local(x.col, H[x.col] + kd.h / 2); H[x.col] += kd.h; const held = aim && i === ME && aim.id === x.id; let [a, b, z] = c; if (held) b += .9; if (f > 0) { a += side * f * (2 + x.id % 3); b -= f * .6; } if (bur) { const u = (t - (P.until - BURY)) / 1000; b += Math.max(0, Math.sin(Math.min(1, u * 2.4) * Math.PI)) * (.8 + x.id % 3 * .4); }
          world(i, a, b, z); const v = glide(key, x.was, V.x, V.y, V.z, PL[i].q * (held ? 1.18 : 1), t - x.at < 160 ? 1 - Math.exp(-sdt * 26) : e * 1.2 > 1 ? 1 : e); x.v = v; const land2 = cl((t - x.at) / 240, 0, 1), up = x.k === 0 || x.k === 2 || x.k === 3 || x.k === 5; draw(x.k, v.x, v.y, v.z, up ? 0 : x.id, up ? (x.id * 1.7 % 1 - .5) * .7 : x.id * 2, q.sl.rotation.z + (held && !still ? Math.sin(ts * 18) * .08 : 0), v.s * (1 + Math.sin(land2 * Math.PI) * .12)); });
        q.top = Math.max(...H);
      });
      // في الهواء: رميات وما يطيح من السماء
      st.air.forEach((a) => { const it = a.it, k = cl((t - (a.at - FLY)) / FLY, 0, 1), src = plat[it.src], dst = plat[a.to], c = local(free(st.P[a.to]), 1); world(a.to, ...c); const X = V.x, Y = V.y, Z = V.z; world(it.src, 0, 1.4, 0); const x = V.x + (X - V.x) * k, z = V.z + (Z - V.z) * k, y = V.y + (Y - V.y) * k + Math.sin(k * Math.PI) * 3.6; const v = glide(a.to + ':' + it.id, it.was, x, y, z, src.p.q + (dst.p.q - src.p.q) * k, 1 - Math.exp(-sdt * 24)); draw(it.k, v.x, v.y, v.z, still ? 0 : k * 7, it.id, still ? 0 : k * 4, v.s * 1.08); });
      st.sky.forEach((d) => { const k = cl((t - (d.at - SKY)) / SKY, 0, 1); plat.forEach((q, i) => { const c = local(free(st.P[i]), .8); world(i, ...c); const y = V.y + (1 - k * k) * 13; const v = VIS[i + ':' + d.id] = { x: V.x, y, z: V.z, s: q.p.q, f: fr }; draw(d.k, v.x, v.y, v.z, still ? 0 : k * 4 + i, d.id, 0, v.s); }); });
      Object.keys(VIS).forEach((k) => { if (fr - VIS[k].f > 3) delete VIS[k]; }); mk.forEach((a, k) => a.forEach((q) => { q.count = cnt[k]; q.instanceMatrix.needsUpdate = true; }));
      // خط الرمية والسهم
      let nd = 0; if (aim && aim.to >= 0 && aim.v) { const p = PL[aim.to]; for (let i = 1; i <= 10; i++) { const k = i / 11; V1.set(aim.v.x + (p.x - aim.v.x) * k, aim.v.y + (p.y + 1 - aim.v.y) * k + Math.sin(k * Math.PI) * 3, aim.v.z + (p.z - aim.v.z) * k); const s = .7 + ((i + Math.floor(ts * 10)) % 4 === 0 ? .7 : 0); M.compose(V1, Q.identity(), V.set(s, s, s)); dots.forEach((q) => q.setMatrixAt(nd, M)); nd++; } arrow.position.set(p.x, p.y + (3.4 + (still ? 0 : Math.abs(Math.sin(qs * 6)) * .5)) * p.q, p.z - 1.2 * p.q); } arrow.visible = nd > 0; dots.forEach((q) => { q.count = nd; q.instanceMatrix.needsUpdate = true; });
      st.miss.forEach((m) => { if (m.at > tPrev && m.at <= t && !born) { const p = PL[m.to]; S.puff(p.x, p.y + 2 * p.q, p.z, ['#D9A566', '#fff'], 4, 4); } });
      meters(t); const left = Math.ceil((L.end - t) / 1000), k = t < L.start ? 'استعد!' : t < L.start + 1300 && !o.demo ? 'نظّف!' : t >= L.end ? (fin ? '' : 'وقفوا!') : left <= 5 && !o.demo ? `باقي ${left}` : ''; if (k !== chipK) { chipK = k; chip.hidden = !k; chip.textContent = k; chip.classList.toggle('hot', left <= 5); chip.classList.remove('new'); void chip.offsetWidth; chip.classList.add('new'); }
      if (!still) mist.forEach((m) => { m.position.x = m.userData.x + Math.sin(qs * .22 + m.userData.i * 2) * 1.8; });
      const hm = S.home, z = cl(t / 1500, 0, 1), zz = still || z >= 1 || o.demo ? 1 : 1 - Math.pow(1 - z, 3); S.cam.position.copy(hm.p); if (zz < 1) S.cam.position.lerp(V1.set(0, 9, 2), (1 - zz) * .6); S.cam.lookAt(hm.l.x, hm.l.y, hm.l.z - (1 - zz) * 8); tPrev = Math.max(tPrev, t); born = false;
    });
    S.fit(ME >= 0 ? [[-5.2, 1, 8], [5.2, 1, 8], [-7.7, 2, -1], [7.7, 2, -1], [0, 0, 9], [0, 10.4, -16]] : [[-8.8, 1, 5.5], [8.8, 1, 5.5], [0, 0, 7.4], [0, 10, -16]], [0, 1, 1.3], .012);
    return { S, F, PL, plat, pop, now: o.now, get st() { return st; }, get aim() { return aim; }, set aim(v) { aim = v; }, xy: (i, up = .6) => S.toScreen(PL[i].x, PL[i].y + up * PL[i].q, PL[i].z), stop() { if (!live) return; live = false; S.stop(); } };
  }
  /* هدف السحبة: الجار الأقرب لاتجاهها، أو من انتهت فوقه. كل القيم بالنسبة المئوية من الملعب */
  function target(V, me, from, to, asp) {
    let b = -1, d = 1e9; V.PL.forEach((_, i) => { if (i === me || (V.mate && V.mate(i))) return; const [x, y] = V.xy(i), near = Math.hypot(x - to[0], (y - to[1]) * asp); let s; if (near < 9) s = near / 100; else { const [mx, my] = V.xy(me); const a = Math.atan2((y - my) * asp, x - mx), g = Math.atan2((to[1] - from[1]) * asp, to[0] - from[0]); s = 1 + Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))); } if (s < d) { d = s; b = i; } }); return d > 2.4 ? -1 : b;
  }

  /* ---------- اللعب ---------- */
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me), SAY = { bury: ['انطمرت!', 'وين راح؟', 'دفنتوه بالكراكيب!'], win: ['سطحك يلمع!', 'كفووو!', 'يا نظافتك!'] };
  const people = (c) => { const ids = Core.actOf(c.s), U = Cast.uniq(ids, c.p); return ids.map((i) => ({ id: i, av: (c.p[i] && c.p[i].av) || '00', name: i === c.me ? 'أنت' : (c.p[i] && c.p[i].n) || 'لاعب', col: U[i] })); };
  let cur = null, un = null, gen = 0, now_ = null;

  const UI = {
    get cur() { return cur; }, get st() { return cur && cur.st; },
    stop() { gen++; if (cur) cur.stop(); cur = null; if (un) un(); un = null; now_ = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? '<div class="under td"><span>اسحب الغرض لجهة جارك</span><b>الأخف يفوز</b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    clock: (c) => { if (!c) return null; const t = c.now() - c.s.t0; return { left: Math.max(0, END - t), of: END, calm: t > END }; },
    play(c, el) {
      const my = ++gen, L = planOf(c.s), ids = Core.actOf(c.s), me = plays(c) ? ids.indexOf(c.me) : -1, box = el.querySelector('#fld'), now = () => c.now() - c.s.t0, W = people(c); let told = !!(c.a && c.a[c.me] && c.a[c.me].f), nx = 0, last = -9e9;
      const finish = () => { if (told || me < 0) return; told = true; c.submit('f', card(c.s, c.a, c.me)); }; if (me >= 0) { c.later(SHOW + 1500, finish); c.onTimeout(finish); }
      const dead = () => { if (my !== gen || !box.isConnected) return; const h = el.querySelector('.under'); if (h) h.hidden = true; box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; };
      let memoT = -1, memoA = null, memoS = null; const state = (t) => { const a = c.a; if (memoS && a === memoA && t - memoT < 40 && t >= memoT) return memoS; memoT = t; memoA = a; return (memoS = sim(L, ids, a, t)); };
      const toss = (id, to) => { const t = now(); if (t < START || t > END || t - last < COOL || to < 0) return false; const P = sim(L, ids, c.a, t).P[me]; if (t < P.until || !P.items.some((x) => x.id === id)) return false; const s = (c.a && c.a[c.me] && c.a[c.me].s) || {}; while (s[nx]) nx++; if (nx > MAXT) return false; last = t; c.submit('s/' + nx++, { to, q: id, t: Math.round(t) }); memoT = -1; return true; };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return; let soft = 0;
        cur = view(box, K, { plan: L, n: ids.length, me, now, state, who: (i) => Object.assign(W[i], { off: !(c.p[ids[i]] && c.p[ids[i]].on) }), say(ev, i, x) {
          const mine = i === me; if (ev === 'throw') Snd.play(mine ? 'cloth' : 'slide', mine ? .9 : .2, mine ? 1.4 : 1.6);
          if (ev === 'land') { const q = performance.now(); if (mine) { Snd.play(x.k === 0 || x.k === 1 || x.k === 4 ? 'cloth' : 'lid', x.src >= 0 ? .9 : .55, .9 + KIND[x.k].w * -.06 + .1); if (x.src >= 0) { buzz(15); if (q - soft > 2600) { soft = q; cur.pop(me, `من ${c.nm(ids[x.src])}!`, 'mini', 1200, 3.3); } } } else if (x.src === me) Snd.play('thud', .45, 1.5); }
          if (ev === 'bury') { Snd.play('thud', mine ? 1 : .6, .8); Snd.play('stick', mine ? .9 : .4, .7); if (mine) buzz([40, 40, 80]); cur.pop(i, mine ? SAY.bury[0] : `${W[i].name} انطمر!`, mine ? 'red' : 'mini', mine ? 1900 : 1500); }
          if (ev === 'fold' && x) { Snd.play('thud', 1, .7); Snd.play('slide', .8, .7); cur.pop(i, mine ? 'السطح طاح بك!' : 'طاح السطح!', 'blue', 2200, 2); }
          if (ev === 'win' && x) { Snd.play(mine ? 'win' : 'stamp', mine ? 1 : .6); cur.pop(i, mine ? pick(SAY.win) : 'الأخف!', mine ? 'gold' : 'gold', 2200, 3.6); }
        } });
        cur.mate = (i) => Core.mate(c.s, ids[i], c.me); if (me >= 0) hands(cur, toss, now); const t = now(); if (t < START - 700) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>رجال ألمع</b><span>ارمِ كراكيبك على جيرانك!</span>'; cur.F.append(e); setTimeout(() => e.remove(), START - t); }
      };
      // السحب: من الغرض نحو الجار. والنقر على سطح الجار يرمي عليه أعلى غرض
      function hands(V, throwIt, clock) {
        const F = V.F, at = (e) => { const r = F.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, r.height / r.width]; }; let g = null;
        const grab = (p) => { const P = V.st && V.st.P[me]; if (!P || !P.items.length || clock() < P.until) return null; let b = null, d = 1e9; const hs = {}; P.items.forEach((x) => { hs[x.col] = x; }); P.items.forEach((x) => { if (!x.v) return; const [a, y] = V.S.toScreen(x.v.x, x.v.y, x.v.z), q = Math.hypot(a - p[0], (y - p[1]) * p[2]) - (hs[x.col] === x ? 4 : 0); if (q < d) { d = q; b = x; } }); return b; };
        const down = (e) => { if (g || !e.isPrimary) return; const p = at(e), t = clock(); if (t > END) return; const x = grab(p); g = { id: e.pointerId, p, t: performance.now(), x }; if (!x) { if (t > START && V.st && !V.st.P[me].items.length) V.pop(me, 'سطحك نظيف!', 'mini', 900); return; } V.aim = { id: x.id, to: -1, v: x.v }; Snd.play('stick', .35, 1.5); try { F.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } };
        const far = (p) => Math.hypot(p[0] - g.p[0], (p[1] - g.p[1]) * p[2]);
        const move = (e) => { if (!g || e.pointerId !== g.id || !g.x) return; const p = at(e); if (V.aim) V.aim.to = far(p) > 5 ? target(V, me, g.p, p, p[2]) : -1; };
        const up = (e, no) => { if (!g || e.pointerId !== g.id) return; const p = at(e); let to = -1; if (g.x && !no) { if (far(p) > 5) to = target(V, me, g.p, p, p[2]); else { let d = 15; V.PL.forEach((_, i) => { if (i === me || (V.mate && V.mate(i))) return; const [x, y] = V.xy(i), q = Math.hypot(x - p[0], (y - p[1]) * p[2]); if (q < d) { d = q; to = i; } }); if (to < 0 && clock() > START) V.pop(me, 'اسحبه لجارك', 'mini', 900); } } const x = g.x; g = null; V.aim = null; if (to >= 0 && throwIt(x.id, to)) buzz(10); };
        const cx = (e) => up(e, true); F.addEventListener('pointerdown', down); F.addEventListener('pointermove', move); F.addEventListener('pointerup', up); F.addEventListener('pointercancel', cx); F.addEventListener('contextmenu', (e) => e.preventDefault());
        // الأسهم والمسافة على الحاسوب: تختار الجار وترمي
        let sel = V.PL.findIndex((_, i) => i !== me && !(V.mate && V.mate(i))); const key = (e) => { if (e.target && /INPUT|BUTTON/.test(e.target.tagName)) return; const o = V.PL.map((p, i) => i).filter((i) => i !== me && !(V.mate && V.mate(i))).sort((a, b) => V.PL[a].x - V.PL[b].x), k = o.indexOf(sel); if (e.code === 'ArrowLeft') sel = o[Math.max(0, k - 1)]; else if (e.code === 'ArrowRight') sel = o[Math.min(o.length - 1, k + 1)]; else if (e.code !== 'Space' || e.repeat) return; e.preventDefault(); const P = V.st && V.st.P[me], x = P && P.items[P.items.length - 1]; if (!x) return; if (e.code === 'Space') { V.aim = null; throwIt(x.id, sel); } else V.aim = { id: x.id, to: sel, v: x.v }; }; addEventListener('keydown', key); un = () => removeEventListener('keydown', key);
      }
      if (!W3.ok()) return dead(); Rkn.go('pass').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() {},
    // الآلي: يرمي على مهله، يحب الأخف ومن رماه، وأحيانًا يسرح
    bot(c, id, m, late) {
      if (m.f) return; const t = c.now() - c.s.t0, ids = Core.actOf(c.s), i = ids.indexOf(id), L = planOf(c.s); if (t > SHOW + 1400 || late) { m.f = 1; return c.put(id, 'f', card(c.s, c.a, id)); } if (t < START || t > END - 60) return;
      if (!m.at) { m.at = START + 300 + Math.random() * 900; m.sp = 640 + Math.random() * 620; } if (t < m.at) return; m.at = t + m.sp * (.6 + Math.random() * .9) + (Math.random() < .08 ? 1500 : 0) - (t > END - 5000 ? 150 : 0);
      const st = sim(L, ids, c.a, t), P = st.P[i]; if (t < P.until || !P.items.length) return; const x = Math.random() < .55 ? P.items.slice().sort((a, b) => KIND[b.k].w - KIND[a.k].w)[0] : pick(P.items), O = ids.map((_, j) => j).filter((j) => Core.foe(c.s, ids[j], id)), r = Math.random();
      const to = r < .38 ? O.slice().sort((a, b) => st.P[a].score - st.P[b].score)[0] : r < .62 && P.by >= 0 && P.by !== i && O.includes(P.by) && t - P.hit < 5000 ? P.by : pick(O); const s = (c.a && c.a[id] && c.a[id].s) || {}; m.n = m.n || 0; while (s[m.n]) m.n++; if (m.n <= MAXT) c.put(id, 's/' + m.n++, { to, q: x.id, t: Math.round(t) });
    },
    show(c) {
      const S = c.s.res, ids = Core.actOf(c.s), { P } = sim(planOf(c.s), ids, c.a, Infinity), o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)];
      const t = pos === 0 ? pk(['أنظف سطح في رجال ألمع!', 'كفو يا معلّم!', 'سطحك يلمع!']) : pos >= 0 && pos === o.length - 1 ? pk(['طاح السطح بك!', 'أفا! كلها عندك', 'كراكيب الحارة عندك']) : `سطح ${c.nm(top)} يلمع!`, lose = o.length > 2 ? o[o.length - 1] : null;
      const say = (i) => { const q = P[ids.indexOf(i)]; return !q ? '' : q.bury ? `حمله ${q.score}، منها ${q.bury * FINE} للانطمار` : q.load ? `حمله ${q.load}` : 'سطحه فاضي!'; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, n === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };
  // بطاقة النهاية. الترتيب نفسه يُحسب من السجل، وهذه علامة انتهاء وشكل الوجه في الشريط
  function card(s, a, id) { const r = rank(s, a), i = Core.actOf(s).indexOf(id), P = sim(planOf(s), Core.actOf(s), a, Infinity).P[i]; return { o: r.ok[id] || 0, n: r.n[id] || 0, t: Math.round(cl(P.area / 100, 0, 99999)), d: P.bury }; }

  /* ---------- الشرح: سجل مكتوب يعيده نفس الحكم ---------- */
  const STEPS = ['الكراكيب تطيح عليكم', 'اسحبها لجيرانك', 'والأخف يفوز!'];
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  function demo(root, av, wait, av2) {
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); }; wait(2500, () => st(1)); wait(6300, () => st(2)); const V = { stop() { UI.stop(); } };
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;padding:20px;cursor:default'; f.innerHTML = `<div style="width:62%">${Cast.svg(av, 'happy')}</div>`; return V; }
    const L = { drops: [[500, 3], [800, 0], [1100, 1], [1400, 5], [1700, 4], [2000, 2]].map(([at, k]) => ({ at, k })), start: 0, end: 6000, lim: 20, show: 6700 }, ids = ['d1', 'd2', 'd3'], thr = [[3000, 1, 3], [3700, 1, 5], [4350, 2, 0], [4900, 1, 1], [5400, 1, 2]], a = { d1: { s: {} }, d2: { s: { 0: { t: 4600, to: 2, q: 1 } } }, d3: { s: { 0: { t: 4100, to: 1, q: 3 } } } }; thr.forEach(([t, to, q], i) => { a.d1.s[i] = { t, to, q }; });
    const t0 = performance.now(), now = () => performance.now() - t0, W = [av, av2 || '61', '1' + ((+av[1] + 4) % 8)].map((v, i) => ({ av: v, name: ['أنت', 'جارك', 'جارك'][i], col: Cast.COL[+v[1]] })); let hand = null;
    Rkn.go('pass', root).then((K) => {
      if (my !== gen || !root.isConnected) return;
      cur = view(root.querySelector('#fld'), K, { demo: true, plan: L, n: 3, me: 0, now, state: (t) => sim(L, ids, a, t), who: (i) => W[i], say(ev, i, x) { if (ev === 'land') Snd.play('lid', i ? .15 : .4, 1.1); if (ev === 'throw' && !i) Snd.play('cloth', .8, 1.4); if (ev === 'fold') { Snd.play('thud', 1, .7); cur.pop(i, 'طاح السطح!', 'blue', 2000, 2); } if (ev === 'win') { Snd.play('stamp'); cur.pop(i, 'الأخف!', 'gold', 2200, 3.4); } } });
      hand = document.createElement('div'); hand.className = 'hand'; hand.style.cssText = 'opacity:0;z-index:3;transition:none'; hand.innerHTML = HAND; cur.F.append(hand);
      const mv = () => { if (my !== gen || !cur || !hand.isConnected) return; const t = now(), e = thr.find(([q]) => t > q - 480 && t < q + 120); if (e) { const k = cl((t - e[0] + 330) / 330, 0, 1), P = cur.st && cur.st.P[0], x = P && P.items.find((q) => q.id === e[2]); if (x && x.v) hand._p = cur.S.toScreen(x.v.x, x.v.y, x.v.z); const p = hand._p || [50, 78], g = cur.xy(e[1]); hand.style.left = p[0] + (g[0] - p[0]) * k * .45 + '%'; hand.style.top = p[1] + (g[1] - p[1]) * k * .45 + '%'; hand.style.opacity = 1; cur.aim = x && k > .15 ? { id: e[2], to: e[1], v: x.v } : null; } else { hand.style.opacity = 0; cur.aim = null; } requestAnimationFrame(mv); }; mv();
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({
    id: 'tidy', name: 'نظّف منصتك', time: TIME, ui: UI, demo, rank, STEPS,
    vs: { tip: 'ارمِ على سطوح الخصوم بس. الفريق اللي سطوحه أخف يفوز', unit: 'فوق الخصم', score: (s, a, fin, t) => { const ids = Core.actOf(s), { P } = sim(planOf(s), ids, a, fin ? Infinity : t); return Core.sum(s, (i) => P[ids.indexOf(i)].score).reverse(); } },
    done: (x) => !!(x && x.f), badge: () => '',
    RULES: ['الكراكيب تطيح على كل السطوح بالتساوي', 'اسحب الغرض لجهة جارك فيطير عليه، أو انقر سطح الجار مباشرة', `إن زاد حملك عن ${LIM} انطمرت ثانيتين، ويروح نصف الكومة، وتُحسب عليك ${FINE} زيادة`, 'الأخف حملًا في النهاية هو الأول، وعند التساوي من كان حمله أخف طول الجولة، ونصف اللاعبين يأخذون نقاط مراكزهم'],
    T: { plan, planOf, sim, table, places, card, KIND, LIM, START, END, FLY, BURY, FINE, TIME } // للاختبار
  });
})();
