/* =========================================================
   سِجَال | فقرة «على الجمر»
   لكل واحد دلّة على جمر واحد، ومحد يعرف متى تفور. آخر من يشيل دلّته قبل الفوران يأخذ الأكثر، ومن فارت دلّته صفر.
   وقت الفوران سر عند المقدّم، والجوال زر واحد. وللجمر هزّات كذّابة.
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, { $, $$, ar, plus, rng, FX } = F;
  const PTS = [100, 80, 65, 50, 40, 30, 25, 20, 15, 10], GRACE = 120;

  const dallah = (tc) => `<svg class="jm-d" viewBox="0 0 120 130" aria-hidden="true"><g class="stm"><path d="M52 18q-8-8 0-16M66 16q8-8 0-15" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/></g>
    <g class="lid"><path d="M44 40h34l-7-15H51z" fill="#E8C66B" stroke="#7A5210" stroke-width="3" stroke-linejoin="round"/><circle cx="61" cy="20" r="6" fill="${tc}" stroke="#7A5210" stroke-width="3"/></g>
    <path d="M82 52q26 2 22 32t-20 24" fill="none" stroke="#7A5210" stroke-width="10" stroke-linecap="round"/><path d="M82 52q26 2 22 32t-20 24" fill="none" stroke="#C8963A" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M40 62L8 40l-4 8 30 34z" fill="#C8963A" stroke="#7A5210" stroke-width="3" stroke-linejoin="round"/>
    <path d="M42 42h38q-4 22 8 40t2 36H32q-10-18 2-36t8-40z" fill="#D9A93F" stroke="#7A5210" stroke-width="3.5" stroke-linejoin="round"/><path d="M36 88h50" stroke="${tc}" stroke-width="9"/><path d="M48 50q-2 18-10 32" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g class="foam"><path d="M38 42q4-14 14-9 6-9 15-1 12-4 12 10 6 12-2 22-6-10-9-2-6 12-11-1-8-6-12 3-9-6-7-22z" fill="#8A4B1E"/><path d="M44 40q4-8 10-4 6-6 12 0 8-2 8 6" fill="none" stroke="#C98B52" stroke-width="4" stroke-linecap="round"/></g></svg>`;

  // وقت الفوران: ٦ ثوانٍ على الأقل، والخطر بعدها ثابت تقريبًا في كل ثانية فلا ينفع الحساب
  function boilAt(r) { return Math.round(Math.min(21, 6 + -Math.log(1 - r() * 0.97) * 5.2) * 1000); }
  const pot = (c, p) => `<div class="jm-p" data-p="${p}" style="--tc:${L.col(c, p)}">${dallah(L.col(c, p))}<span class="lb-f">${window.FZ_CAST.of(p, 1)}<b>${L.nm(c, p)}</b></span></div>`;

  L.reg('jamr', {
    name: 'على الجمر', ico: '☕', rounds: 3, time: 26,
    idea: 'شيل دلّتك قبل ما تفور، والأخير يكسب الأكثر',
    how: 'لكل واحد دلّة على الجمر، ومحد يعرف متى تفور القهوة. اضغط «شيلها» قبل الفوران: آخر من يشيلها ١٠٠ ثم ٨٠ ثم ٦٥… واللي تفور دلّته صفر. وانتبه من الهزّات الكذّابة.',
    make(c) {
      const r = rng(c.seed), T = boilAt(r), f = []; let t = 2600 + r() * 1800;
      while (t < T - 900) { f.push(Math.round(t)); t += 2300 + r() * 2900; }
      return { d: { h: 1 }, k: { T, f } };
    },
    score(c) {
      const T = c.k.T, ans = {}, pp = {};
      // وقت الضغطة نفسها بساعة الجوال المصححة على الخادم، فلا يحترق أحد بسبب بطء شبكته (ما دام الفرق معقولًا)
      Object.keys(c.A || {}).forEach((p) => { if (!c.P[p]) return; const got = c.A[p].t - c.at, v = +c.A[p].v; ans[p] = Math.max(0, v > 0 && v <= got + 250 && got - v < 2500 ? v : got); });
      const safe = Object.keys(ans).filter((p) => ans[p] <= T + GRACE).sort((a, b) => ans[b] - ans[a]);
      Object.keys(c.P).forEach((p) => { if (c.P[p].on !== false) pp[p] = 0; });
      safe.forEach((p, i) => { pp[p] = PTS[i] || 10; });
      return { pp, rev: { T, ans, safe } };
    },
    host(el, c) {
      const ids = Object.keys(c.P).filter((p) => c.P[p].on !== false), T = c.k.T;
      el.innerHTML = `<div class="jm lb-notime"><p class="jm-say">الدلال على الجمر… شيلوها قبل ما تفور</p><div class="jm-row n${Math.min(12, ids.length)}">${ids.map((p) => pot(c, p)).join('')}</div><div class="jm-coal">${'<i></i>'.repeat(26)}</div></div>`;
      const root = $('.jm', el), say = $('.jm-say', root), done = {}; let fk = 0, over = false;
      L.watch(root, 'a', (A) => Object.keys(A).forEach((p) => {
        if (done[p] || over) return; done[p] = 1; const e = $(`.jm-p[data-p="${p}"]`, root); if (!e) return;
        e.classList.add('off'); L.setMood(e, p, 3); FX.play('k-cup', 0.8); say.innerHTML = `${L.nm(c, p)} شالها!`;
      }));
      L.loop(root, () => {
        const ms = L.elapsed(c); if (ms < 0) return;
        root.style.setProperty('--h', Math.min(1, ms / 16000).toFixed(3));
        if (fk < c.k.f.length && ms >= c.k.f[fk]) { fk++; root.classList.remove('jolt'); void root.offsetWidth; root.classList.add('jolt'); FX.play('k-lid', 0.9, 1.1); say.textContent = ['تحركت…', 'لا… لسه', 'سمعتوا؟', 'قربت؟', 'اثبتوا…'][fk % 5]; }
        if (!over && ms >= T) {
          over = true; const left = $$('.jm-p:not(.off)', root); left.forEach((e) => { e.classList.add('boil'); L.setMood(e, e.dataset.p, 4); });
          if (left.length) { say.textContent = 'فاااارت!'; root.classList.add('bang'); FX.play('smash', 0.7); FX.play('fire', 0.8); F.vibrate([80, 40, 120]); }
          L.endNow();
          return false;
        }
      });
    },
    reveal(el, c) {
      const rv = c.rev, T = rv.T, ids = Object.keys(c.pp), safe = rv.safe || [], burnt = ids.filter((p) => !safe.includes(p));
      const x = (ms) => (100 * Math.min(1, ms / T)).toFixed(1), end = safe.slice().reverse();
      el.innerHTML = `<div class="jm rev"><p class="jm-say">${burnt.length ? 'فارت!' : 'الكل شالها… متى كانت بتفور؟'}</p><div class="jm-line"><i class="run"></i><b class="boom">فارت ${L.secs(T)} ث</b>${end.map((p) => `<span class="mk" data-p="${p}" style="right:${x(rv.ans[p])}%;--tc:${L.col(c, p)}">${window.FZ_CAST.of(p, 1)}</span>`).join('')}</div><div class="jm-res"></div></div>`;
      const root = $('.jm', el), run = $('.run', root), say = $('.jm-say', root), alive = () => root.isConnected;
      (async () => {
        await L.wait(400);
        const D = F.reduced() ? 60 : burnt.length ? 1300 : 2600, t0 = performance.now(); let k = 0;
        await new Promise((res) => L.loop(root, (t) => {
          const e = Math.min(1, (t - t0) / D); run.style.width = e * 100 + '%';
          while (k < end.length && rv.ans[end[k]] <= T * e) { const m = $(`.mk[data-p="${end[k]}"]`, root); m.classList.add('on'); FX.tick(0.25); k++; }
          if (e >= 1) { res(); return false; }
        }));
        if (!alive()) return;
        root.classList.add('done'); $$('.mk', root).forEach((m) => m.classList.add('on')); FX.play('stamp', 0.8);
        const w = safe[0], near = w ? T - rv.ans[w] : 0;
        say.innerHTML = !w ? 'فارت على الكل!' : near < 60 ? `${L.nm(c, w)} شالها على آخر لحظة!` : near < 1500 ? `${L.nm(c, w)} شالها قبل الفوران بـ${L.secs(near, 2)} ثانية!` : `${L.nm(c, w)} أصبركم`;
        await L.wait(700); if (!alive()) return;
        const rows = safe.map((p) => ({ pid: p, pts: c.pp[p] })).concat(burnt.map((p) => ({ pid: p, pts: 0 })));
        $('.jm-res', root).innerHTML = L.rank(c, rows, (r) => (safe.includes(r.pid) ? `${L.secs(rv.ans[r.pid])} ث` : 'فارت'));
        if (w) { FX.clap(5); L.party(90); } else FX.wrong();
        await L.wait(1000); if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const lock = L.sent(c) != null;
      el.innerHTML = `<div class="jm-ph lb-notime ${lock ? 'off' : ''}"><div class="jm-mine">${dallah(L.col(c, c.me.pid))}</div>${lock ? '<p class="lb-look">شلتها! عينك على الباقين</p>' : '<button type="button" class="jm-btn" data-bot data-late><b>شيلها!</b></button><p class="lb-look">كل ما صبرت زادت نقاطك… بس لا تفور</p>'}</div>`;
      const b = $('.jm-btn', el); if (!b) return;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); const ms = L.elapsed(c); if (b.disabled || ms < 300) return; b.disabled = true; $('.jm-ph', el).classList.add('off'); F.vibrate(30); FX.play('k-cup', 0.8); L.submit(c, String(Math.round(ms))); });
    },
    phoneRev(el, c) {
      const rv = c.rev, me = c.me.pid, i = (rv.safe || []).indexOf(me), a = (rv.ans || {})[me];
      el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
      (async () => {
        await L.wait(400 + ((rv.safe || []).length < Object.keys(rv.pp || {}).length ? 1300 : 2600) + 500); if (!box.isConnected) return;
        box.innerHTML = i === 0 ? L.myLine('ok', 'أصبركم!', rv.T - a < 60 ? 'شلتها على آخر لحظة' : `شلتها قبل الفوران بـ${L.secs(rv.T - a, 2)} ث`) : i > 0 ? L.myLine('ok', `الـ${ar(i + 1)} في الصبر`, `كان باقي ${L.secs(rv.T - a)} ث`) : L.myLine('no', 'فارت دلّتك!', `فارت بعد ${L.secs(rv.T)} ث`);
        if (i === 0) L.party(60); if (i >= 0) FX.right(); else FX.wrong();
        await L.wait(800); if (box.isConnected && c.done) c.done();
      })();
    }
  });
})();
