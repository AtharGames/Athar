/* =========================================================
   سِجَال | فقرة «طار طار»
   اللعبة الشعبية نفسها: يطلع الشيء على الشاشة الكبيرة، واللي يطير صدق تضغط له، واللي ما يطير لا تلمس.
   الجوال زر واحد كبير فقط، فالعيون كلها على الشاشة، والغلطات تبان قدام الجميع لحظة بلحظة (القناة الحية).
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, { $, $$, ar, plus, rng, FX } = F;

  // [الرسمة، الاسم، مؤنث؟] — ما فيه خلاف عليه فقط: لا بط ولا دجاج ولا نمل
  const FLY = [['plane', 'الطيارة', 1], ['dove', 'الحمامة', 1], ['falcon', 'الصقر', 0], ['owl', 'البومة', 1], ['bee', 'النحلة', 1], ['butterfly', 'الفراشة', 1], ['bat', 'الخفاش', 0], ['rocket', 'الصاروخ', 0]];
  const NOFLY = [['camel', 'الجمل', 0], ['elephant', 'الفيل', 0], ['penguin', 'البطريق', 0], ['turtle', 'السلحفاة', 1], ['house', 'البيت', 0], ['car', 'السيارة', 1], ['kangaroo', 'الكنغر', 0], ['giraffe', 'الزرافة', 1], ['laptop', 'اللابتوب', 0], ['tent', 'الخيمة', 1], ['whale', 'الحوت', 0], ['chest', 'الصندوق', 0], ['cow', 'البقرة', 1], ['rabbit', 'الأرنب', 0], ['bus', 'الباص', 0], ['tree', 'الشجرة', 1], ['sheep', 'الخروف', 0], ['mountain', 'الجبل', 0], ['tv', 'التلفزيون', 0], ['spider', 'العنكبوت', 0]];
  const EAT = [['apple', 'التفاحة', 1], ['banana', 'الموزة', 1], ['watermelon', 'البطيخ', 0], ['grapes', 'العنب', 0], ['carrot', 'الجزر', 0], ['pizza', 'البيتزا', 1], ['cake', 'الكيكة', 1], ['strawberry', 'الفراولة', 1], ['icecream', 'الآيسكريم', 0], ['cucumber', 'الخيار', 0], ['orange', 'البرتقال', 0], ['burger', 'البرقر', 0]];
  const NOEAT = [['key', 'المفتاح', 0], ['hammer', 'المطرقة', 1], ['football', 'الكورة', 1], ['candle', 'الشمعة', 1], ['watch', 'الساعة', 1], ['book', 'الكتاب', 0], ['scissors', 'المقص', 0], ['glasses', 'النظارة', 1], ['car', 'السيارة', 1], ['laptop', 'اللابتوب', 0], ['umbrella', 'المظلة', 1], ['toothbrush', 'الفرشاة', 1], ['chest', 'الصندوق', 0], ['house', 'البيت', 0]];
  // أنماط الجولات: النداء، والزر، والقاعدة، ووصف الغلطة
  const MODE = {
    fly: { y: FLY, n: NOFLY, call: (w, f) => `طار${f ? 'ت' : ''} ${w}!`, btn: 'طار!', rule: 'اضغط إذا كان يطير صدق', bad: (w) => `طيّر ${w}`, title: 'مين طيّر اللي ما يطير؟' },
    eat: { y: EAT, n: NOEAT, call: (w, f) => `${f ? 'تنأكل' : 'ينأكل'} ${w}!`, btn: 'ينأكل!', rule: 'اضغط إذا كان ينأكل', bad: (w) => `أكل ${w}`, title: 'مين أكل اللي ما ينأكل؟' },
    rev: { y: NOFLY, n: FLY, call: (w, f) => `طار${f ? 'ت' : ''} ${w}!`, btn: 'ما يطير!', rule: 'العكس! اضغط على اللي ما يطير', bad: (w) => `قال ${w} ما يطير`, title: 'مين انلخبط؟' }
  };
  const N = 14, YES = 8, HIT = 10, MISS = 10, PERFECT = 20;
  let turn = 0;
  const S36 = (i) => i.toString(36);
  // أي عنصر تخصّه الضغطة؟ ما يُرى قبل ٠٫٢٥ث لا يُحسب عليه، بل على الذي قبله
  const at = (d, k, ms) => { let j = -1; d.T.forEach((t, i) => { if (ms >= (t + 250) * k) j = i; }); return j; };
  const art = (n) => (window.AtharArt ? AtharArt.url(n) : '');
  const tally = (v) => String(v || '').split('').map((x) => parseInt(x, 36));

  L.reg('tar', {
    name: 'طار طار', ico: '🕊', live: true, label: 'الكل يلعب سوا', rounds: 3, time: 22,
    idea: 'يطير؟ اضغط. ما يطير؟ لا تلمس!',
    how: 'يطلع شيء على الشاشة الكبيرة وننادي: طار الصقر! طار الفيل! اضغط إذا كان يطير صدق، ولا تلمس إذا ما يطير. الصح +١٠ والغلط −١٠، واللي بلا ولا غلطة +٢٠. والجولات تتبدل: ينأكل، ثم العكس.',
    make(c) {
      const r = rng(c.seed), m = c.last && c.rounds > 1 ? 'rev' : turn++ % 2 ? 'eat' : 'fly', M = MODE[m];
      const y = r.shuffle(M.y).slice(0, YES).map((x) => [x, 1]), n = r.shuffle(M.n).slice(0, N - YES).map((x) => [x, 0]);
      let it = r.shuffle(y.concat(n)); if (!it[0][1]) { const j = it.findIndex((x) => x[1]); [it[0], it[j]] = [it[j], it[0]]; } // أول واحد سهل
      const T = []; let t = 500; for (let i = 0; i < N; i++) { T.push(Math.round(t)); t += 1650 - (i / (N - 1)) * 700; }
      this.time = Math.ceil((t + 900) / 1000);
      return { d: { m, T, e: Math.round(t), s: this.time * 1000 }, k: { it: it.map((x) => x[0]), ok: it.map((x) => x[1]) } };
    },
    async score(c) {
      const sg = await L.readLive(), pp = {}, hit = {}, bad = {}, all = c.k.ok.filter(Boolean).length;
      Object.keys(c.P).forEach((p) => {
        const v = sg[p] ? tally(sg[p].v) : null; if (!v) return;
        const h = v.filter((i) => c.k.ok[i]).length, b = v.filter((i) => c.k.ok[i] === 0);
        hit[p] = h; bad[p] = b; pp[p] = Math.max(0, h * HIT - b.length * MISS) + (h === all && !b.length ? PERFECT : 0);
      });
      return { pp, rev: { k: c.k, hit, bad, all } };
    },
    host(el, c) {
      const M = MODE[c.d.m], ids = Object.keys(c.P).filter((p) => c.P[p].on !== false), k = c.dl * 1000 / c.d.s, seen = {};
      el.innerHTML = `<div class="tr m-${c.d.m}"><i class="cl a"></i><i class="cl b"></i><p class="tr-rule">${M.rule}</p><div class="tr-sky"><b class="tr-3">${M.btn}</b></div><div class="tr-line n${Math.min(12, ids.length)}">${ids.map((p) => L.face(c, p, 1)).join('')}</div></div>`;
      const root = $('.tr', el), sky = $('.tr-sky', root), F1 = (p) => $(`.lb-f[data-p="${p}"]`, root);
      let cur = -1, data = {};
      const bump = (e, cl, ms) => { e.classList.remove(cl); void e.offsetWidth; e.classList.add(cl); setTimeout(() => e.classList.remove(cl), ms); };
      // الحكم على ضغطة بعد أن يذهب العنصر: لا نكشف الجواب والوقت باقٍ
      const judge = (p, i) => { const e = F1(p); if (!e) return; if (c.k.ok[i]) { bump(e, 'yes', 500); } else { bump(e, 'oops', 900); L.setMood(e, p, 4); setTimeout(() => L.setMood(e, p, 1), 1100); e.dataset.x = ar((+L.toLatin(e.dataset.x || '0')) + 1); FX.tick(0.3); } };
      const take = (sg) => { data = sg; Object.keys(sg).forEach((p) => { const s = seen[p] = seen[p] || {}; tally(sg[p].v).forEach((i) => { if (s[i]) return; s[i] = 1; const e = F1(p); if (e) bump(e, 'up', 420); if (i < cur) { s[i] = 2; judge(p, i); } }); }); };
      const settle = (i) => { Object.keys(seen).forEach((p) => { if (seen[p][i] === 1) { seen[p][i] = 2; judge(p, i); } }); };
      L.watch(root, 'sg', take);
      L.loop(root, () => {
        const ms = L.elapsed(c), i = c.d.T.filter((t) => ms >= t * k).length - 1;
        if (i === cur || ms < 0) return;
        const old = cur; cur = i;
        if (old >= 0) setTimeout(() => settle(old), 260);
        const it = c.k.it[i];
        sky.innerHTML = `<div class="tr-it"><img src="${art(it[0])}" alt=""><b>${M.call(it[1], it[2])}</b></div>`;
        FX.play('k-card', 0.5, 1 + i * 0.02);
        const life = ((c.d.T[i + 1] || c.d.e) - c.d.T[i]) * k - 190;
        setTimeout(() => { const e = $('.tr-it', sky); if (e && cur === i) e.classList.add('out'); }, life);
      });
    },
    reveal(el, c) {
      const rv = c.rev, M = MODE[c.d.m], who = {};
      Object.keys(rv.bad || {}).forEach((p) => rv.bad[p].forEach((i) => { (who[i] = who[i] || []).push(p); }));
      const worst = Object.keys(who).sort((a, b) => who[b].length - who[a].length).slice(0, 4);
      el.innerHTML = `<div class="tr rev m-${c.d.m}"><i class="cl a"></i><i class="cl b"></i><p class="tr-rule">${M.title}</p><div class="tr-sky"></div><div class="tr-res"></div></div>`;
      const root = $('.tr', el), sky = $('.tr-sky', root), alive = () => root.isConnected;
      (async () => {
        await L.wait(500);
        for (const i of worst) {
          if (!alive()) return;
          const it = rv.k.it[i], w = who[i];
          sky.innerHTML = `<div class="tr-fly ${c.d.m}">${c.d.m === 'fly' ? '<span class="wing l"></span>' : ''}<img src="${art(it[0])}" alt="">${c.d.m === 'fly' ? '<span class="wing r"></span>' : ''}</div><p class="tr-who">${w.slice(0, 5).map((p) => L.face(c, p, 4)).join('')}<b>${w.length > 1 ? M.bad(it[1]).replace(/^\S+/, (x) => (x === 'قال' ? 'قالوا' : x + 'وا')) : M.bad(it[1])}!</b></p>`;
          FX.swoosh(); setTimeout(() => FX.pop(420), 250); await L.wait(1900);
        }
        if (!alive()) return;
        sky.innerHTML = worst.length ? '' : '<p class="tr-who"><b>ولا غلطة! عيون صقور</b></p>'; sky.classList.toggle('gone', !!worst.length);
        const rows = Object.keys(rv.hit || {}).map((p) => ({ pid: p, pts: c.pp[p] || 0 })).sort((a, b) => b.pts - a.pts);
        $('.tr-rule', root).textContent = 'عيون مين أصدق؟'; $('.tr-res', root).innerHTML = rows.length ? L.rank(c, rows, (x) => `<i class="g">${ar(rv.hit[x.pid])}</i><i class="b">${ar(rv.bad[x.pid].length)}</i>`) : '<p class="empty">محد ضغط!</p>';
        FX.play('stamp', 0.7); if (rows.length) { FX.clap(5); L.party(90); }
        await L.wait(1100); if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const M = MODE[c.d.m], st = L.mem(c.r, { p: '' }), k = c.dl * 1000 / c.d.s;
      el.innerHTML = `<div class="tr-ph lb-solo m-${c.d.m}"><p class="tr-rule">${M.rule}</p><button type="button" class="tr-btn" data-bot><b>${M.btn}</b></button><p class="lb-look">عيونك على الشاشة الكبيرة</p></div>`;
      const b = $('.tr-btn', el);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); const ms = L.elapsed(c), i = at(c.d, k, ms);
        if (ms > (c.d.e + 400) * k) return;
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); F.vibrate(18); FX.tick(0.25);
        if (i < 0 || st.p.includes(S36(i))) return;
        st.p += S36(i); L.push(c.r, st.p);
      });
    },
    phoneRev(el, c) {
      const rv = c.rev, me = c.me.pid, bad = (rv.bad || {})[me], M = MODE[c.d.m], n = new Set(Object.values(rv.bad || {}).flat()).size;
      el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
      (async () => {
        await L.wait(500 + Math.min(4, n) * 1900); if (!box.isConnected) return;
        if (!bad) box.innerHTML = L.myLine('none', 'ما ضغطت ولا مرة');
        else {
          box.innerHTML = `${L.myLine(bad.length ? 'no' : 'ok', bad.length ? (bad.length > 2 ? 'انلخبطت!' : 'قريب!') : 'عيون صقر!', `${ar(rv.hit[me])} صح من ${ar(rv.all)}`)}${bad.length ? `<div class="tr-mine">${bad.slice(0, 6).map((i) => `<span><img src="${art(rv.k.it[i][0])}" alt=""><b>${rv.k.it[i][1]}</b></span>`).join('')}</div>` : ''}`;
          if (bad.length) FX.wrong(); else { FX.right(); L.party(50); }
        }
        await L.wait(900); if (box.isConnected && c.done) c.done();
      })();
    }
  });
})();
