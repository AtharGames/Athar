/* =========================================================
   سِجَال | فقرة «زحمة كراسي»
   كراسي بقيم مختلفة، وكل واحد يختار كرسيه بالسر: لحالك عليه تأخذ نقاطه، وإن زاحمك أحد انكسر وطحتوا كلكم.
   آخر جولة فيها كرسي ذهبي بـ٢٠٠.
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, { $, $$, ar, plus, rng, FX } = F;

  // عدد الكراسي حسب الحضور: بالمحاكاة يجلس لحاله ٣٠ إلى ٧٠٪ من اللاعبين، وينكسر كرسي إلى ثلاثة كل جولة
  const seatsFor = (n) => (n <= 2 ? 4 : n <= 4 ? n + 2 : n <= 6 ? n + 1 : Math.min(10, n));
  const valuesFor = (m) => Array.from({ length: m }, (_, i) => Math.round((100 - i * (80 / (m - 1))) / 5) * 5);
  const TINT = ['#E8554E', '#1FA971', '#0FA3B1', '#8257E5', '#E59A1C', '#E0559B', '#3B82F6', '#D97706', '#16A34A', '#DB2777'];

  // كرسي شعبي بظهر منسوج: قطعه منفصلة حتى ينكسر
  const chair = (i, gold) => {
    const c = gold ? '#FFC94A' : TINT[i % TINT.length], w = gold ? '#8A5A00' : '#7A4A2B', d = gold ? '#B9781A' : '#4E2C17';
    return `<svg class="kr-ch" viewBox="0 0 120 132" aria-hidden="true"><ellipse class="sh" cx="60" cy="126" rx="42" ry="5" fill="#000" opacity=".28"/>
      <g class="lg l"><path d="M34 84L28 124M50 86L48 122" stroke="${d}" stroke-width="8" stroke-linecap="round"/></g><g class="lg r"><path d="M86 84L92 124M70 86L72 122" stroke="${d}" stroke-width="8" stroke-linecap="round"/></g>
      <g class="bk"><path d="M30 80V16M90 80V16" stroke="${w}" stroke-width="9" stroke-linecap="round"/><circle cx="30" cy="11" r="7" fill="${c}"/><circle cx="90" cy="11" r="7" fill="${c}"/><rect x="33" y="20" width="54" height="44" rx="5" fill="${c}"/><path d="M33 29l9-7 9 7 9-7 9 7 9-7 9 7M33 57l9 6 9-6 9 6 9-6 9 6 9-6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/></g>
      <g class="st"><path d="M24 74h72l5 14H19z" fill="${w}"/><path d="M27 77h66M24 83h72" stroke="${c}" stroke-width="3" stroke-dasharray="7 5"/></g></svg>`;
  };
  // ترتيب الكشف من الأرخص للأغلى، ومدة كل كرسي (نفسها على الشاشة والجوال)
  function plan(d, picks) {
    const on = d.v.map(() => []); Object.keys(picks || {}).forEach((p) => { const i = +picks[p]; if (on[i]) on[i].push(p); });
    return d.v.map((v, i) => i).sort((a, b) => d.v[a] - d.v[b]).map((i) => ({ i, v: d.v[i], who: on[i], ms: on[i].length === 0 ? 900 : on[i].length === 1 ? 1500 : 1900 + on[i].length * 90 }));
  }
  const row = (d) => `<div class="kr-row n${d.v.length}">${d.v.map((v, i) => `<div class="kr-seat ${v > 100 ? 'gold' : ''}" data-i="${i}"><div class="kr-top"></div>${chair(i, v > 100)}<b class="kr-v">${ar(v)}</b></div>`).join('')}</div>`;

  L.reg('krasi', {
    name: 'زحمة كراسي', ico: '🪑', rounds: 3, time: 12,
    idea: 'اختر كرسيك بالسر، وانتبه لا يزاحمك أحد',
    how: 'كل واحد يختار كرسيه بالسر من جواله. إن كنت لحالك عليه أخذت نقاطه، وإن جاء معك أحد انكسر وطحتوا كلكم بصفر. وآخر جولة فيها كرسي ذهبي بـ٢٠٠.',
    make(c) {
      const r = rng(c.seed), m = seatsFor(L.online().length || 3), v = valuesFor(m), gold = !!(c.last && c.rounds > 1);
      if (gold) v[0] = 200;
      return { d: { v: r.shuffle(v), g: gold ? 1 : 0 }, k: {} };
    },
    score(c) {
      const picks = {}, pp = {};
      Object.keys(c.A || {}).forEach((p) => { if (c.P[p] && c.d.v[+c.A[p].v] != null) picks[p] = +c.A[p].v; });
      const n = {}; Object.values(picks).forEach((i) => { n[i] = (n[i] || 0) + 1; });
      Object.keys(picks).forEach((p) => { pp[p] = n[picks[p]] === 1 ? c.d.v[picks[p]] : 0; });
      return { pp, rev: { picks } };
    },
    host(el, c) {
      el.innerHTML = `<div class="kr">${c.d.g ? '<span class="q-gold">جولة الكرسي الذهبي</span>' : ''}<div class="q-big">وين بتجلس؟</div>${row(c.d)}<p class="kr-tip">لحالك تأخذ نقاطه، ومع غيرك تطيحون كلكم</p></div>`;
    },
    reveal(el, c) {
      const pl = plan(c.d, c.rev.picks);
      el.innerHTML = `<div class="kr rev"><div class="q-big kr-say">نشوف مين زاحم مين…</div>${row(c.d)}</div>`;
      const root = $('.kr', el), say = $('.kr-say', root), alive = () => root.isConnected;
      (async () => {
        await L.wait(700);
        for (const s of pl) {
          if (!alive()) return;
          const seat = $(`.kr-seat[data-i="${s.i}"]`, root), top = $('.kr-top', seat);
          $$('.kr-seat', root).forEach((x) => x.classList.remove('now')); seat.classList.add('now'); FX.tick(0.2);
          await L.wait(320);
          const step = s.who.length > 3 ? 110 : 190;
          for (const p of s.who) { if (!alive()) return; top.insertAdjacentHTML('beforeend', L.face(c, p, 1)); FX.pop(520); await L.wait(step); }
          if (!s.who.length) { seat.classList.add('empty'); say.textContent = s.v >= 100 ? `كرسي الـ${ar(s.v)} محد تجرأ عليه!` : 'فاضي…'; await L.wait(520); continue; }
          await L.wait(360);
          if (!alive()) return;
          if (s.who.length === 1) {
            seat.classList.add('win'); L.setMood($('.lb-f', top), s.who[0], 0); $('.kr-v', seat).innerHTML = plus(s.v);
            say.innerHTML = `${L.nm(c, s.who[0])} جلس لحاله!`; if (s.v >= 100) FX.clap(4); else FX.right();
          } else {
            seat.classList.add('crash'); s.who.forEach((p) => L.setMood($(`.lb-f[data-p="${p}"]`, top), p, 4)); FX.play('smash', 0.9); F.vibrate([40, 30, 80]);
            say.textContent = s.who.length === 2 ? 'زحمة! انكسر الكرسي' : `${ar(s.who.length)} على كرسي واحد!`;
          }
          await L.wait(s.who.length === 1 ? 640 : 1000);
        }
        $$('.kr-seat', root).forEach((x) => x.classList.remove('now'));
        const best = pl.filter((s) => s.who.length === 1).pop();
        say.innerHTML = best ? `أحسن جلسة: ${L.nm(c, best.who[0])}` : 'محد لقى له مكان!';
        if (best) L.party(80);
        await L.wait(700); if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const lock = L.sent(c) != null;
      el.innerHTML = `<div class="q-big">وين تجلس؟</div><p class="hint">${lock ? 'سرّك محفوظ، لا تعلّم أحد' : 'اختر بالسر، وخمّن وين بيروحون'}</p>
        <div class="kr-grid">${c.d.v.map((v, i) => `<button type="button" class="kr-pick tactile ${v > 100 ? 'gold' : ''} ${lock && +L.sent(c) === i ? 'picked' : ''}" ${lock ? 'disabled' : 'data-bot'} data-i="${i}">${chair(i, v > 100)}<b>${ar(v)}</b></button>`).join('')}</div>`;
      $$('.kr-pick', el).forEach((b) => b.addEventListener('click', () => {
        if (b.disabled) return;
        $$('.kr-pick', el).forEach((x) => { x.disabled = true; }); b.classList.add('picked'); FX.tick(0.25); L.submit(c, b.dataset.i);
      }));
    },
    phoneRev(el, c) {
      const pk = c.rev.picks || {}, my = pk[c.me.pid], pl = plan(c.d, pk);
      el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>';
      const box = $('.kr-me', el);
      let ms = 700; for (const s of pl) { ms += s.ms; if (s.i === my) break; }
      (async () => {
        await L.wait(ms); if (!box.isConnected) return;
        if (my == null) { box.innerHTML = L.myLine('none', 'ما جلست', 'لا تتأخر الجولة الجاية'); } else {
          const v = c.d.v[my], w = pl.find((s) => s.i === my).who.filter((p) => p !== c.me.pid), ok = !w.length;
          box.innerHTML = `<div class="kr-big ${ok ? 'win' : 'crash'} kr-seat">${chair(my, v > 100)}</div>${ok ? L.myLine('ok', 'لحالك عليه!', plus(v)) : L.myLine('no', 'زاحموك!', w.slice(0, 4).map((p) => L.nm(c, p)).join('، '))}`;
          if (ok) { FX.right(); L.party(50); } else { FX.wrong(); F.vibrate([60, 40, 120]); }
        }
        const rest = pl.reduce((a, s) => a + s.ms, 700) - ms + 900;
        await L.wait(Math.max(300, rest)); if (box.isConnected && c.done) c.done();
      })();
    }
  });
})();
