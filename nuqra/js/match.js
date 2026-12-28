/* =========================================================
   نُقرة | قواعد اللعب (بلا واجهة ولا شبكة)
   كل ما يحدث في الحفرة دالة من: الحفرة، والإعدادات، وترتيب اللاعبين، وسجل الضربات (كل ضربة بنبضتها).
   فكل جهاز يعيد السجل نفسه ويصل إلى الحال نفسها، ومن انقطع ورجع يعيده فيجد كرته مكانها.
   ضربة وصلت متأخرة: نرجع إلى لقطة قبلها ونعيد من هناك (add).
   ========================================================= */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./sim.js')); else root.Match = make(root.Sim); })(typeof self !== 'undefined' ? self : this, function (P) {
  'use strict';
  const { Sim, TPS, REST } = P, KEEP = 900, EVERY = 20, SKIP = 90; // مدة حفظ اللقطات، وتباعدها، ومهلة الغائب قبل تخطيه
  const DEF = { w: 'dilam', n: 3, pick: null, mode: 'turn', time: 30, cap: 8, sab: 1 }; // الافتراضي: 3 حفر، 30 ثانية، 8 ضربات، والتخريب مفعّل
  // الحد يتبع طول الحفرة: لا يقل عن المقرر وزيادة (٦: ضربتان، ٨: أربع، ١٠: ست)، فلا يُخرج مبتدئًا من حفرة طويلة قبل أن يصل
  const capOf = (cap, par) => (cap ? Math.max(cap, par + cap - (par > 6 ? 3 : 4)) : 0);
  const CLOCK = 8 * TPS; // «الكل معًا»: العالم يتغيّر كل 8 ثوانٍ

  /* حال اللاعب fin: 0 يلعب، 1 دخلت، 2 تجاوز الحد. الطور ph: 'aim' يصوّب، 'roll' الكرة تمشي، 'shift' العالم يتغيّر، 'over' انتهت الحفرة */
  class Hole {
    /* o: { order:[معرّفات], mode, time (ثوانٍ أو 0), cap (أو 0), sab, clock, away:{} } */
    constructor(C, o) {
      this.C = C; this.o = Object.assign({ mode: 'turn', time: 30, cap: 8, sab: 1 }, o); this.o.clock = this.o.clock || CLOCK; this.cap = capOf(this.o.cap, C.par); this.order = o.order.slice(); this.n = this.order.length; this.all = this.o.mode === 'all'; this.log = []; this.sounds = [];
      this.sim = new Sim(C, { clock: this.all && C.K > 1 ? this.o.clock : 0, sab: !!this.o.sab }); for (let i = 0; i < this.n; i++) this.sim.add();
      this.G = { ph: 'aim', cur: 0, t0: 0, end: 0, str: this.order.map(() => 0), fin: this.order.map(() => 0), out: this.order.map(() => 0), go: this.order.map(() => 0), dl: this.order.map(() => 0), away: this.order.map(() => 0), adv: 1, last: -1, li: 0, by: this.order.map(() => -1) };
      const gr = (this.o.grace || 0) * TPS; /* في الغرف: أول ضربة في الحفرة لها ثوانٍ زيادة، فقد يكون جهاز صاحبها ما زال يحمّل */ if (this.all) this.G.dl.fill(this.time() + gr); else { this.begin(0); if (!this.G.away[0]) this.G.t0 += gr; } this.snaps = [this.shot()];
    }
    time() { return this.o.time ? this.o.time * TPS : 1e9; }
    shot() { return { t: this.sim.tick, s: this.sim.save(), G: JSON.stringify(this.G) }; }
    back(q) { this.sim.load(q.s); this.G = JSON.parse(q.G); }
    active() { const r = []; for (let i = 0; i < this.n; i++) if (!this.G.fin[i]) r.push(i); return r; }

    /* ---------- الأدوار ---------- */
    begin(i) { const G = this.G, a = this.active(), K = this.C.K; G.cur = i; G.ph = 'aim'; G.t0 = this.sim.tick; G.last = -1; if (!G.go[i]) this.sim.place(i); // تظهر كرته عند البداية، ولا تُحسب في الملعب حتى يضربها
      // بعد ضربته كم خطوة تتقدم الحالة؟ واحدة، إلا إن كان بين عدد اللاعبين وعدد الحالات قاسم مشترك (فيرى اللاعب بعض الحالات دون بعض دائمًا) فاثنتان عند نهاية الدورة. وفي حفر الحالتين تعني اثنتان: لا يتغيّر شيء هذه المرة
      const after = this.next(i); G.adv = [2, 3].some((p) => K % p === 0 && a.length % p === 0) && after >= 0 && after <= i ? 2 : 1; }
    next(i) { for (let k = 1; k <= this.n; k++) { const j = (i + k) % this.n; if (!this.G.fin[j] && !this.G.away[j]) return j; } for (let k = 1; k <= this.n; k++) { const j = (i + k) % this.n; if (!this.G.fin[j]) return j; } return -1; }
    // حالة العالم بعد الضربة القادمة (يراها اللاعب قبل أن يضرب)
    upcoming() { const S = this.sim.S, K = this.C.K; return this.all ? (S.k + 1) % K : (S.k + this.G.adv) % K; }
    left() { const G = this.G; return this.all ? null : Math.max(0, (G.t0 + this.time() - this.sim.tick) / TPS); }

    /* ---------- نبضة ---------- */
    tick() {
      const G = this.G, s = this.sim, T = s.tick; if (G.ph === 'over') { s.step(); return; }
      while (G.li < this.log.length && this.log[G.li].t <= T) this.take(this.log[G.li++]);
      if (this.all) this.stepAll(T); else this.stepTurn(T);
    }
    take(e) {
      const G = this.G, i = this.order.indexOf(e.p), s = this.sim; if (i < 0) return; if (e.k === 'away') { G.away[i] = e.on ? 0 : 1; if (this.all) { if (e.on && G.dl[i] < 1e9) G.dl[i] = s.tick + this.time(); } else if (G.ph === 'aim' && G.cur === i) G.t0 = s.tick; return; } /* من رجع بدأت مهلته من جديد */ if (G.fin[i]) return;
      const b = s.balls[i]; if (this.all ? !(b.m === 0 || (b.m === 1 && b.rest >= REST)) : !(G.ph === 'aim' && G.cur === i)) return; // ضربة في غير وقتها لا تُحسب
      if (!s.strike(i, e.a, e.w)) return; G.go[i] = 1; G.str[i]++; G.away[i] = 0; if (this.all) G.dl[i] = 1e9; else { G.ph = 'roll'; G.last = i; }
    }
    ins() { const G = this.G, B = this.sim.balls; for (let i = 0; i < this.n; i++) if (B[i].m === 2 && !G.fin[i]) { G.fin[i] = 1; G.by[i] = this.all ? -1 : G.last === i ? -1 : G.last; G.out[i] = this.sim.tick; } } // من دخلت كرته بضربة غيره حُسبت له
    stepTurn(T) {
      const G = this.G, s = this.sim, i = G.cur;
      if (G.ph === 'aim') {
        const lim = G.away[i] ? SKIP : this.time();
        if (T - G.t0 >= lim) { if (!G.go[i]) s.balls[i].m = 0; if (!G.away[i]) { G.str[i]++; this.sounds.push(['late', i]); this.capped(i); s.shift(s.S.k + G.adv); G.ph = 'shift'; } else { const j = this.next(i); if (j < 0 || this.active().every((q) => G.away[q])) this.over(); else this.begin(j); } }
      } else if (G.ph === 'roll') { if (s.quiet()) { this.ins(); this.capped(i); if (this.C.K > 1 && this.active().length) s.shift(s.S.k + G.adv); G.ph = 'shift'; G.t0 = T; } }
      else if (G.ph === 'shift' && s.quiet() && T - G.t0 > 4) { this.ins(); const j = this.next(i); if (j < 0 || this.active().every((q) => G.away[q])) this.over(); else this.begin(j); }
      s.step(); if (G.ph !== 'over') this.ins();
    }
    capped(i) { const G = this.G; if (!G.fin[i] && this.cap && G.str[i] >= this.cap) { G.fin[i] = 2; G.out[i] = this.sim.tick; this.sim.balls[i].m = 0; this.sounds.push(['cap', i]); } }
    stepAll(T) {
      const G = this.G, s = this.sim; s.step(); this.ins();
      for (let i = 0; i < this.n; i++) { if (G.fin[i]) continue; const b = s.balls[i], still = b.m === 0 || (b.m === 1 && b.rest >= REST); if (!still) { G.dl[i] = 1e9; continue; } if (G.dl[i] === 1e9) { this.capped(i); if (G.fin[i]) continue; G.dl[i] = T + this.time(); } if (!G.away[i] && T >= G.dl[i]) { G.str[i]++; this.sounds.push(['late', i]); G.dl[i] = T + this.time(); this.capped(i); } }
      const a = this.active(); if (!a.length || a.every((q) => G.away[q])) this.over();
    }
    over() { const G = this.G; G.ph = 'over'; G.end = this.sim.tick; }
    // نتيجة اللاعب في الحفرة: من لم يكملها يأخذ الحد زائد واحد (وبلا حد: أسوأ نتيجة زائد واحد)
    score(i) { const G = this.G; if (G.fin[i] === 1) return G.str[i]; if (this.cap) return this.cap + 1; let m = 0; for (let j = 0; j < this.n; j++) m = Math.max(m, G.str[j]); return m + 1; }
    scores() { const o = {}; this.order.forEach((p, i) => { o[p] = this.score(i); }); return o; }

    /* ---------- الزمن ---------- */
    to(T) { // نتقدم إلى النبضة T، ونقفز فوق الانتظار الطويل
      const s = this.sim, G = () => this.G; while (s.tick < T) {
        const g = G(); if (!this.all && g.ph === 'aim' && s.tick - g.t0 > 2 && T - s.tick > 8 && s.asleep()) { const ev = g.li < this.log.length ? this.log[g.li].t : 1e12, dl = g.t0 + (g.away[g.cur] ? SKIP : this.time()), n = Math.min(T, ev, dl) - 1; if (n - s.tick > 4) { this.keep(); s.jump(n); } }
        this.tick(); if (s.tick % EVERY === 0) this.keep(); } return this;
    }
    keep() { const S = this.snaps, t = this.sim.tick; if (S.length && S[S.length - 1].t >= t) return; S.push(this.shot()); while (S.length > 2 && S[1].t < t - KEEP) S.splice(1, 1); }
    // ضربة جديدة في السجل. إن سبقت ما حسبناه نرجع ونعيد
    add(e) { const L = this.log; if (L.some((x) => x.p === e.p && x.n === e.n && x.k === e.k)) return false; let i = L.length; while (i > 0 && (L[i - 1].t > e.t || (L[i - 1].t === e.t && L[i - 1].p > e.p))) i--; L.splice(i, 0, e); const T = this.sim.tick; if (e.t < T || i < this.G.li) { let j = this.snaps.length - 1; while (j > 0 && this.snaps[j].t > e.t) j--; this.back(this.snaps[j]); this.snaps.length = j + 1; this.to(T); return 'late'; } return true; }
    drop(e) { const i = this.log.findIndex((x) => x.p === e.p && x.n === e.n && x.k === e.k); if (i < 0) return; const t = this.log[i].t, T = this.sim.tick; this.log.splice(i, 1); let j = this.snaps.length - 1; while (j > 0 && this.snaps[j].t > t) j--; this.back(this.snaps[j]); this.snaps.length = j + 1; this.to(T); }
    can(i) { const G = this.G, b = this.sim.balls[i]; return !G.fin[i] && G.ph !== 'over' && (this.all ? b.m === 0 || (b.m === 1 && b.rest >= REST) : G.ph === 'aim' && G.cur === i); }
    hash() { return this.sim.hash() + ':' + JSON.stringify([this.G.ph, this.G.cur, this.G.str, this.G.fin]); }
  }

  /* ---------- الحفر المختارة ----------
     pick: null من أول العالم، 'mix' خليط من العوالم، أو قائمة «عالم.رقم» يختارها صاحب الغرفة */
  const rnd = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  function course(set, seed, W) {
    if (Array.isArray(set.pick) && set.pick.length) return set.pick.slice(0, 36); const n = Math.max(1, set.n || 3);
    if (set.pick === 'mix') { const ids = W.ids(), r = rnd(seed), bag = ids.map((w) => W.get(w).holes.map((_, i) => [r(), w + '.' + (i + 1)]).sort((a, b) => a[0] - b[0]).map((x) => x[1])), o = []; for (let k = 0; o.length < n && k < 99; k++) { const l = bag[k % bag.length]; if (l.length) o.push(l.shift()); } return o.sort((a, b) => +a.split('.')[1] - +b.split('.')[1]); }
    const L = W.get(set.w).holes.length; return Array.from({ length: Math.min(n, L) }, (_, i) => `${set.w}.${i + 1}`);
  }
  // الحفرة الفاصلة عند التعادل: من العالم نفسه، وغير ما لُعب إن أمكن
  function playoff(list, seed, k, W) { const w = list[list.length - 1].split('.')[0], H = W.get(w).holes, all = H.map((_, i) => `${w}.${i + 1}`), left = all.filter((h) => !list.includes(h)), r = rnd(seed + 'fin' + k), l = left.length ? left : all, par = (h) => H[h.split('.')[1] - 1].par, min = Math.min(...l.map(par)), short = l.filter((h) => par(h) <= min + 1); /* من أقصر ما بقي: الفاصلة للحسم لا لجولة طويلة */ return short[Math.floor(r() * short.length)]; }
  const total = (sc, p) => (sc[p] || []).reduce((a, b) => a + (b || 0), 0);
  // الترتيب النهائي: الأقل مجموعًا، ثم نتيجة الحفر الفاصلة
  function rank(ids, sc, tb = {}) { const key = (p) => [total(sc, p), ...(tb[p] || [])], cmp = (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const u = x[i] === undefined ? 99 : x[i], v = y[i] === undefined ? 99 : y[i]; if (u !== v) return u - v; } return 0; }; const o = ids.slice().sort((a, b) => cmp(a, b) || (a < b ? -1 : 1)), place = {}; o.forEach((p, i) => { place[p] = i && cmp(o[i - 1], p) === 0 ? place[o[i - 1]] : i + 1; }); return { order: o, place }; }
  function leaders(ids, sc, tb) { const r = rank(ids, sc, tb); return r.order.filter((p) => r.place[p] === 1); }

  /* المدة التقريبية بالدقائق. الأرقام من قياس اللاعب الآلي: متوسط الضربات لكل حفرة، وزمن تصويب ومشي وتغيّر */
  function minutes(set, players, holes, W) {
    const T = set.time || 60; let sec = 0; holes.forEach((h) => { const [w, i] = h.split('.'), H = W.get(w).holes[i - 1], avg = Math.min(capOf(set.cap, H.par) || 14, (H.avg || H.par + 0.4) * 1.25), aim = Math.min(T, 6 + T / 10); sec += set.mode === 'all' ? avg * (aim + 5) + 14 : players * avg * (aim * 0.8 + 6.2) + 12; if (H.pre) sec += set.mode === 'all' ? 13 : players * 7 + 3; }); // الرحلة الطويلة: تدحرج أطول وتحليق في البداية
    return Math.max(1, Math.round(sec / 60));
  }
  return { Hole, DEF, CLOCK, SKIP, capOf, course, playoff, rank, leaders, total, minutes, rnd };
});
