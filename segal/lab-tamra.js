/* =========================================================
   سِجَال | فقرة «وين التمرة؟»
   تمرة تحت فنجال مقلوب على الصينية، والفناجيل تتبدل على الشاشة الكبيرة أسرع كل جولة، ثم يختار كل واحد من جواله.
   مكان التمرة وحركات التبديل سر عند المقدّم فقط، ولا تصل للجوال.
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, { $, $$, ar, rng, FX } = F;
  const LV = [{ n: 4, k: 6, D: 520, two: 0 }, { n: 4, k: 8, D: 420, two: 0.25 }, { n: 5, k: 10, D: 340, two: 0.45 }];
  const LEAD = 2300, GAP = 60; let step = 0;

  const cup = (i) => `<svg class="tm-c" viewBox="0 0 100 96" aria-hidden="true"><path d="M30 8h40l4 8H26z" fill="#E9DFC8" stroke="#8A6A2E" stroke-width="3" stroke-linejoin="round"/><path d="M26 15h48q3 44 17 72H9q14-28 17-72z" fill="#FFFDF6" stroke="#8A6A2E" stroke-width="3.5" stroke-linejoin="round"/><path d="M19 58h62l5 15H14z" fill="#1F7A54"/><path d="M19 58l6 15 7-15 7 15 7-15 7 15 7-15 7 15 7-15 6 15" fill="none" stroke="#F2C14E" stroke-width="3" stroke-linejoin="round"/><path d="M33 24q-2 18-7 30" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M9 87h82" stroke="#C8963A" stroke-width="5" stroke-linecap="round"/></svg>`;
  const DATE = '<svg class="tm-d" viewBox="0 0 64 40" aria-hidden="true"><ellipse cx="32" cy="36" rx="24" ry="3.5" fill="#000" opacity=".3"/><path d="M6 21Q8 6 32 6t26 14q0 14-26 14T6 21z" fill="#7A3B16" stroke="#4A1F08" stroke-width="2.5"/><path d="M14 20q8-6 18-5M22 28q12 2 24-3M36 12q9 1 14 6" fill="none" stroke="#4A1F08" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/><path d="M14 14q7-4 15-4" stroke="#E0A070" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M58 20l5-3" stroke="#C9A24A" stroke-width="4" stroke-linecap="round"/></svg>';
  const tray = (n, inner = () => '', num = true) => `<div class="tm-tray n${n}">${Array.from({ length: n }, (_, i) => `<div class="tm-s" data-i="${i}">${inner(i)}<div class="tm-w">${cup(i)}</div>${num ? `<b class="tm-n">${ar(i + 1)}</b>` : ''}</div>`).join('')}</div>`;

  L.reg('tamra', {
    name: 'وين التمرة؟', ico: '☕', rounds: 3, time: 8, view: 6,
    idea: 'لا ترمش! وين راحت التمرة؟',
    how: 'تمرة تحت فنجال، والفناجيل تتبدل قدامكم على الشاشة، وكل جولة أسرع وفناجيلها أكثر. إذا وقفت اختر فنجالك من جوالك. الصح ١٠٠، والأسرع بين المصيبين +٢٠.',
    make(c) {
      const r = rng(c.seed), v = c.last && c.rounds > 1 ? LV[2] : LV[Math.min(step++ % 2, 1)]; if (c.last) step = 0;
      const s = r.int(0, v.n - 1), sw = []; let pos = s, lp = '';
      for (let i = 0; i < v.k; i++) {
        let a, b; do { a = r.int(0, v.n - 1); b = r.int(0, v.n - 1); } while (a === b || `${Math.min(a, b)}${Math.max(a, b)}` === lp); lp = `${Math.min(a, b)}${Math.max(a, b)}`;
        const st = [[a, b]]; if (v.n > 3 && r() < v.two) { const rest = r.shuffle(Array.from({ length: v.n }, (_, x) => x).filter((x) => x !== a && x !== b)); st.push([rest[0], rest[1]]); }
        st.forEach(([x, y]) => { if (pos === x) pos = y; else if (pos === y) pos = x; }); sw.push(st);
      }
      this.view = Math.ceil((LEAD + v.k * (v.D + GAP) + 350) / 1000);
      return { d: { n: v.n }, k: { s, sw, D: v.D, e: pos } };
    },
    score(c) {
      const pp = {}, picks = {}; let f = null;
      Object.keys(c.A || {}).forEach((p) => { if (!c.P[p]) return; picks[p] = +c.A[p].v; const ok = picks[p] === c.k.e; pp[p] = ok ? 100 : 0; if (ok && (!f || c.A[p].t < c.A[f].t)) f = p; });
      if (f && Object.values(pp).filter(Boolean).length > 1) pp[f] += 20; else f = null;
      return { pp, rev: { e: c.k.e, picks, f } };
    },
    host(el, c) {
      const { n } = c.d;
      if (!c.view) { el.innerHTML = `<div class="tm ask"><div class="q-big">وين التمرة؟</div>${tray(n)}<p class="kr-tip">اختاروا من جوالاتكم</p></div>`; return; }
      el.innerHTML = `<div class="tm"><div class="q-big tm-say">شوفوا مكانها زين…</div>${tray(n, (i) => (i === c.k.s ? DATE : ''), false)}</div>`;
      const root = $('.tm', el), S = $$('.tm-s', root), at = S.map((_, i) => i), W = S.map((x) => $('.tm-w', x)), xs = () => S.map((x) => x.offsetLeft); let k = -1, shut = false, up = false;
      const place = (cupI, slot, X) => X[slot] - X[cupI];
      L.loop(root, () => {
        const ms = L.elapsed(c);
        if (!up && ms > 100) { up = true; W[c.k.s].classList.add('lift'); FX.play('k-cup', 0.7); }
        if (!shut && ms > LEAD - 750) { shut = true; W[c.k.s].classList.remove('lift'); FX.play('k-cup', 0.9); setTimeout(() => { const d = $('.tm-d', root); if (d) d.remove(); $('.tm-say', root).textContent = 'لا ترمش!'; }, 260); }
        const i = Math.floor((ms - LEAD) / (c.k.D + GAP)); if (i <= k || i >= c.k.sw.length) return;
        const X = xs();
        for (let q = k + 1; q <= i; q++) c.k.sw[q].forEach(([a, b]) => {
          const ca = at.indexOf(a), cb = at.indexOf(b); at[ca] = b; at[cb] = a; if (q < i) return;
          [[ca, a, b, 1], [cb, b, a, -1]].forEach(([u, from, to, s]) => {
            const x0 = place(u, from, X), x1 = place(u, to, X), e = W[u]; e.style.zIndex = s > 0 ? 3 : 1;
            e.animate([{ transform: `translate(${x0}px,0) scale(1)` }, { transform: `translate(${(x0 + x1) / 2}px,${s * 26}px) scale(${1 + s * 0.09})` }, { transform: `translate(${x1}px,0) scale(1)` }], { duration: c.k.D, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' });
          });
        });
        k = i; FX.play('k-slide', 0.35, 1.1 + i * 0.03);
      });
    },
    reveal(el, c) {
      const { n } = c.d, rv = c.rev, on = Array.from({ length: n }, () => []); Object.keys(rv.picks || {}).forEach((p) => { if (on[rv.picks[p]]) on[rv.picks[p]].push(p); });
      el.innerHTML = `<div class="tm rev"><div class="q-big tm-say">نرفع الفناجيل…</div>${tray(n, (i) => (i === rv.e ? DATE : ''))}</div>`;
      const root = $('.tm', el), S = $$('.tm-s', root), say = $('.tm-say', root), alive = () => root.isConnected;
      S.forEach((s, i) => s.insertAdjacentHTML('beforeend', `<div class="tm-who">${on[i].map((p) => L.face(c, p, 1)).join('')}</div>`));
      (async () => {
        await L.wait(1000);
        const ord = on.map((w, i) => i).filter((i) => i !== rv.e).sort((a, b) => on[a].length - on[b].length);
        for (const i of ord.concat(rv.e)) {
          if (!alive()) return; const s = S[i], ok = i === rv.e; s.classList.add('now');
          for (let q = 0; q < (ok ? 4 : 2); q++) { FX.tick(0.25); await L.wait(ok ? 200 : 170); }
          $('.tm-w', s).classList.add('lift'); s.classList.remove('now'); s.classList.add(ok ? 'yes' : 'no'); FX.play('k-cup', 0.8);
          on[i].forEach((p) => L.setMood($(`.lb-f[data-p="${p}"]`, s), p, ok ? 0 : 4));
          if (ok) { FX.play('stamp', 0.8); FX.clap(5); say.innerHTML = on[i].length ? (on[i].length === 1 ? `${L.nm(c, on[i][0])} لحاله صادها!` : `صادها ${ar(on[i].length)} من ${ar(Object.keys(rv.picks).length)}`) : 'هربت من الكل!'; if (on[i].length) L.party(90); } else if (on[i].length) FX.wrong();
          await L.wait(ok ? 900 : on[i].length ? 900 : 420);
        }
        if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      if (c.view) { el.innerHTML = '<div class="tm-ph"><p class="lb-eyes">عيونك على الشاشة!</p><p class="hint">لا ترمش… التمرة تتحرك</p></div>'; return; }
      const lock = L.sent(c) != null;
      el.innerHTML = `<div class="q-big">وين التمرة؟</div><div class="tm-pick n${c.d.n}">${Array.from({ length: c.d.n }, (_, i) => `<button type="button" class="tm-b tactile ${lock && +L.sent(c) === i ? 'picked' : ''}" ${lock ? 'disabled' : 'data-bot'} data-i="${i}">${cup(i)}<b>${ar(i + 1)}</b></button>`).join('')}</div><p class="hint">نفس ترتيبها على الشاشة</p>`;
      $$('.tm-b', el).forEach((b) => b.addEventListener('click', () => { if (b.disabled) return; $$('.tm-b', el).forEach((x) => { x.disabled = true; }); b.classList.add('picked'); FX.tick(0.25); L.submit(c, b.dataset.i); }));
    },
    phoneRev(el, c) {
      const rv = c.rev, me = c.me.pid, my = (rv.picks || {})[me], ok = my === rv.e;
      const on = {}; Object.values(rv.picks || {}).forEach((i) => { on[i] = (on[i] || 0) + 1; }); let ms = 1000; Array.from({ length: c.d.n }, (_, i) => i).filter((i) => i !== rv.e).forEach((i) => { ms += 340 + (on[i] ? 900 : 420); });
      el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
      (async () => {
        await L.wait(ms + 900); if (!box.isConnected) return;
        box.innerHTML = my == null ? L.myLine('none', 'ما اخترت') : ok ? L.myLine('ok', 'صدتها!', rv.f === me ? 'والأسرع +٢٠' : 'عين ما تخطي') : L.myLine('no', 'هربت منك!', `كانت تحت الفنجال ${ar(rv.e + 1)}`); if (ok) { FX.right(); L.party(60); } else FX.wrong();
        await L.wait(800); if (box.isConnected && c.done) c.done();
      })();
    }
  });
})();
