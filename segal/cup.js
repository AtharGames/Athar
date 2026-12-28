/* =========================================================
   سِجَال | البطولة: نتيجة الفقرة والترتيب وإعلان الفائز
   FZ_CUP.board(el, o)   مطبان لكل فريق تنصب فيه نقاط الفقرة ويفور مطبان بطلها،
                         ثم الترتيب العام بصفوف تنبثق وتتجاوز بعضها إلى أماكنها الجديدة
   FZ_CUP.finale(o)      ستارة، ثم المركز الثالث، ثم مواجهة الأول والثاني كتفًا بكتف،
                         ثم يغمر لون الفائز الشاشة
   FZ_CUP.card(o)        صورة النتيجة للحفظ والمشاركة
   كل عرض يرجّع { skip, done }: ضغطة أو Enter توصّل لآخره فورًا.
   النقاط تُحسب في app.js، وهذا الملف للعرض فقط.
   ========================================================= */
window.FZ_CUP = (() => {
  'use strict';
  const F = window.FZ, { esc, ar, FX } = F, num = (n) => F.num(Math.round(n));
  const SPRING = 'cubic-bezier(.34,1.45,.64,1)', OUT = 'cubic-bezier(.16,1,.3,1)';
  const PTS = [5, 3, 1];                       // نقاط البطولة: الأول والثاني والثالث
  const AWARD = ['🥇', '🥈', '🥉'];
  const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];

  // خط زمني يقبل التخطي: كل انتظار ينتهي فورًا بعد skip()
  function line(root) {
    const st = { fast: F.reduced(), subs: new Set() };
    st.wait = (ms) => (st.fast ? Promise.resolve() : new Promise((r) => { const f = () => { clearTimeout(t); st.subs.delete(f); r(); }; const t = setTimeout(f, ms); st.subs.add(f); }));
    st.tween = (ms, fn) => (st.fast ? (fn(1), Promise.resolve()) : new Promise((r) => {
      const t0 = performance.now();
      const step = (t) => { const k = st.fast ? 1 : Math.min(1, (t - t0) / ms); fn(k); if (k < 1 && root.isConnected) requestAnimationFrame(step); else r(); };
      requestAnimationFrame(step);
    }));
    st.play = (...a) => { if (!st.fast) FX.play(...a); };
    st.skip = () => { if (st.fast) return; st.fast = true; root.classList.add('cu-now'); [...st.subs].forEach((f) => f()); };
    if (st.fast) root.classList.add('cu-now');
    return st;
  }
  const plusT = (n) => `\u2066+${num(n)}\u2069`;
  const main = (o, x) => (o.cup ? x.cup : x.pts);
  const same = (o, x, y) => main(o, x) === main(o, y) && x.pts === y.pts;   // تعادل تام
  const place = (o, x) => o.units.findIndex((y) => same(o, x, y)) + 1;       // المتعادلان في مركز واحد
  const unitT = (o, x) => { const n = Math.abs(main(o, x)), w = n >= 3 && n <= 10 ? 'نقاط' : 'نقطة'; return o.cup ? w + ' بطولة' : w; };

  // =========================================================
  // نتيجة الفقرة ثم الترتيب
  // =========================================================
  const WAVE = '<svg class="cu-wave" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10Q15 0 30 10T60 10T90 10T120 10T150 10T180 10T210 10T240 10V20H0Z"/></svg>';
  const jar = (u, o) => `<div class="cu-jar" data-u="${esc(u.id)}" style="--tc:${u.c}">
    <div class="cu-av">${o.av(u.id, 1)}</div>
    <div class="cu-glass"><div class="cu-liq">${WAVE}</div><i class="cu-shine"></i><b class="cu-n">٠</b></div>
    <div class="cu-foam" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <strong>${esc(u.n)}</strong><span class="cu-med"></span></div>`;

  function row(u, o, pos, val, pts) {
    return `<li class="cu-row" data-u="${esc(u.id)}" style="--tc:${u.c}">
      <span class="cu-pos">${ar(pos + 1)}</span><span class="cu-rav">${o.av(u.id, null)}</span>
      <span class="cu-nm"><b>${esc(u.n)}</b><small class="cu-gap"></small></span><span class="cu-bar"><i></i></span>
      <span class="cu-pt"><b>${num(val)}</b><small>${o.cup ? `${num(pts)} نقطة` : 'نقطة'}</small></span><em class="cu-mv" hidden></em></li>`;
  }

  /* o: { units:[{id,n,c,gp,medal,joker,pts,cup,was:{pts,cup}}] بالترتيب الحالي، cup, av(id,mood), last } */
  function board(el, o) {
    el.className = 'cu-board'; el.innerHTML = '';
    const tl = line(el), units = o.units;
    const top = units.slice().sort((a, b) => b.gp - a.gp), best = top[0] ? top[0].gp : 0;
    const show = top.filter((u) => u.gp > 0 || units.length <= 6).slice(0, 6);
    const old = units.slice().sort((a, b) => (o.cup ? b.was.cup - a.was.cup : 0) || (b.was.pts - a.was.pts) || (units.indexOf(a) - units.indexOf(b)));
    const maxNow = Math.max(1, ...units.map((u) => main(o, u)));

    const jars = async () => {
      if (!(best > 0)) return;
      const order = units.filter((u) => show.includes(u)); // بلا ترتيب يكشف الفائز
      el.innerHTML = `<div class="cu-jars" style="--n:${show.length}">${F.shuffle(order).map((u) => jar(u, o)).join('')}</div>`;
      const J = show.map((u) => ({ u, e: el.querySelector(`.cu-jar[data-u="${CSS.escape(u.id)}"]`) }));
      J.forEach((j, i) => { j.n = j.e.querySelector('.cu-n'); j.l = j.e.querySelector('.cu-liq'); j.e.style.setProperty('--i', i); });
      await tl.wait(650);
      // الكرات تنزل طول الصب، والمستوى يطلع مع العدّ، والأبطأ آخره
      let lastCoin = 0;
      await tl.tween(2300, (k) => {
        const e = 1 - Math.pow(1 - k, 2.2);
        J.forEach((j) => { const g = j.u.gp * e; j.l.style.height = (6 + g / best * 76) + '%'; j.n.textContent = num(g); });
        const t = performance.now();
        if (k < 0.92 && !tl.fast && t - lastCoin > 90) {
          lastCoin = t; FX.play(Math.random() < 0.5 ? 'coin1' : 'coin2', 0.35, 0.8 + k * 0.7);
          J.forEach((j) => { if (j.u.gp * e < j.u.gp * 0.97 && j.u.gp > 0) { const m = document.createElement('i'); m.className = 'cu-drop'; m.style.left = 28 + Math.random() * 44 + '%'; j.e.querySelector('.cu-glass').append(m); setTimeout(() => m.remove(), 480); } });
        }
      });
      await tl.wait(260);
      // بطل الفقرة: المطبان يفور
      J.forEach((j) => {
        const win = j.u.gp === best;
        j.e.classList.add(win ? 'win' : 'lose');
        if (win) j.l.style.height = '100%';
        j.e.querySelector('.cu-av').innerHTML = o.av(j.u.id, win ? 0 : j.u.gp > 0 ? 3 : 4);
        if (o.cup && j.u.medal) j.e.querySelector('.cu-med').innerHTML = `${plusT(j.u.medal)} بطولة${j.u.joker ? ' <b class="cu-jk">الجوكر ×٢</b>' : ''}`;
        else if (o.cup && j.u.joker) j.e.querySelector('.cu-med').innerHTML = '<b class="cu-jk">راح الجوكر</b>';
      });
      tl.play('smash', 0.45, 1.25); tl.play('wbig', 0.55); if (!tl.fast) { FX.clap(5); if (window.FZ_STAGES) FZ_STAGES.cheer(el, J.filter((j) => j.u.gp === best).map((j) => j.u)); }
      await tl.wait(o.cup ? 2300 : 1900);
      const box = el.querySelector('.cu-jars');
      if (!tl.fast && box) { box.classList.add('out'); await tl.wait(300); }
    };

    const rank = async () => {
      el.innerHTML = `<ol class="cu-rank${old.length > 6 ? ' two' : ''}" style="--rows:${old.length > 6 ? Math.ceil(old.length / 2) : old.length}">${old.map((u, i) => row(u, o, i, main(o, u.was), u.was.pts)).join('')}</ol>`;
      const list = el.firstElementChild, R = new Map([...list.children].map((r) => [r.dataset.u, r]));
      const bar = (u, v) => R.get(u.id).style.setProperty('--w', (v / maxNow * 100).toFixed(1) + '%');
      old.forEach((u, i) => { const r = R.get(u.id); r.style.setProperty('--d', (old.length - 1 - i) * 90 + 'ms'); bar(u, main(o, u.was)); });
      tl.play('k-deal', 0.7);
      await tl.wait(520 + old.length * 90);
      R.forEach((r) => r.classList.add('in'));
      // النقاط الجديدة تركب على القديمة
      const gain = units.filter((u) => main(o, u) !== main(o, u.was) || u.pts !== u.was.pts);
      gain.forEach((u) => { const d = main(o, u) - main(o, u.was); if (d) { const c = document.createElement('span'); c.className = 'cu-add'; c.textContent = plusT(d); R.get(u.id).append(c); } bar(u, main(o, u)); });
      if (gain.length) tl.play('coin2', 0.8);
      await tl.tween(800, (k) => {
        const e = 1 - Math.pow(1 - k, 3);
        units.forEach((u) => { const r = R.get(u.id), a = main(o, u.was), b = main(o, u); r.querySelector('.cu-pt b').textContent = num(a + (b - a) * e); if (o.cup) r.querySelector('.cu-pt small').textContent = `${num(u.was.pts + (u.pts - u.was.pts) * e)} نقطة`; });
      });
      await tl.wait(420);
      // التجاوز: كل صف ينزلق لمكانه الجديد، والصاعد يرتفع فوق غيره
      const from = new Map([...R].map(([k, r]) => [k, r.getBoundingClientRect()]));
      units.forEach((u) => list.append(R.get(u.id)));
      el.querySelectorAll('.cu-add').forEach((c) => c.remove());
      let moved = 0;
      units.forEach((u, i) => {
        const r = R.get(u.id), f = from.get(u.id), b = r.getBoundingClientRect(), dy = f.top - b.top, dx = f.left - b.left, at = `translate(${dx}px,${dy}px)`, up = old.indexOf(u) - i;
        r.classList.toggle('first', i === 0 && main(o, u) > 0);
        r.querySelector('.cu-pos').textContent = ar(place(o, u));
        const mv = r.querySelector('.cu-mv');
        if (up && old.some((x) => main(o, x.was) > 0)) { mv.hidden = false; mv.className = 'cu-mv ' + (up > 0 ? 'up' : 'dn'); mv.textContent = (up > 0 ? '▲ ' : '▼ ') + ar(Math.abs(up)); }
        const gapE = r.querySelector('.cu-gap');
        if (i === 0) gapE.textContent = main(o, u) > 0 ? (units[1] && same(o, units[1], u) ? 'الصدارة مشتركة' : 'في الصدارة') : '';
        else { const g = main(o, units[0]) - main(o, u); gapE.textContent = g > 0 ? `باقي ${num(g)} عن الصدارة` : o.cup && units[0].pts > u.pts ? `الفرق ${num(units[0].pts - u.pts)} نقطة` : main(o, u) > 0 ? 'الصدارة مشتركة' : ''; }
        if (Math.abs(dy) + Math.abs(dx) > 2 && !tl.fast) {
          moved++;
          if (up > 0) r.classList.add('rise');
          r.animate(up > 0
            ? [{ transform: at }, { transform: `${at} scale(1.035)`, offset: 0.2 }, { transform: 'translateY(-4px) scale(1.035)', offset: 0.78 }, { transform: 'none' }]
            : [{ transform: at }, { transform: at, offset: 0.2 }, { transform: 'none' }], { duration: 950, easing: OUT });
        }
      });
      if (moved) { tl.play('whoosh', 0.7); await tl.wait(820); tl.play('k-stamp', 0.6); }
      R.forEach((r) => r.classList.remove('rise'));
      el.classList.add('settled');
    };
    const done = (async () => { await jars(); await rank(); })();
    return { skip: tl.skip, done };
  }

  // =========================================================
  // إعلان الفائز
  // =========================================================
  /* o: { units: بالترتيب، cup, av, members(id) } */
  // التتويج المشترك (assets/athar-finale.js ومشهده finale.js): المواجهة بالمطابن مع العدّ والمذيع والمنصة. يرجع null إذا تعذّر فيعمل العرض القديم
  function crown(o) {
    const F2 = window.AtharFinale; if (!F2 || o.units.length < 2 || !(main(o, o.units[0]) > 0)) return null;
    const svgs = (id, m) => String(o.av(id, m)).match(/<svg[\s\S]*?<\/svg>/g) || [];
    let wonR, live = false; const won = new Promise((r) => { wonR = r; });
    const list = o.units.map((x) => { const n = svgs(x.id, 0).length; return { name: x.n, color: x.c, place: place(o, x), text: `${num(main(o, x))} ${unitT(o, x)}`, art: n ? (m) => svgs(x.id, m)[0] : null, crew: Array.from({ length: Math.max(0, n - 1) }, (_, i) => (m) => svgs(x.id, m)[i + 1]) }; });
    const done = F2.play({ list, team: !o.ind, onWin: wonR, again: '#cardBtn', cls: 'tactile' }).then((r) => { live = false; wonR(); return r; });
    if (!F2.playing) return null; live = true;
    return { skip: () => { if (live) F2.stop(); }, won, done };
  }
  function finale(o) {
    const top = crown(o); if (top) return top;
    const u = o.units.filter((x) => x.pts > 0), [a, b, c] = u;
    const root = document.createElement('div');
    root.className = 'cu-fin'; root.setAttribute('role', 'status');
    root.innerHTML = '<div class="cu-cur r"></div><div class="cu-cur l"></div><div class="cu-act"></div><button class="cu-skip" type="button">اضغط للتخطي</button>';
    document.body.append(root); document.body.classList.add('cu-on');
    const tl = line(root), act = root.querySelector('.cu-act');
    root.addEventListener('click', () => tl.skip());
    const champs = u.filter((x) => same(o, x, a)), tie = champs.length > 1, many = champs.length > 2;
    const conf = document.getElementById('confetti');
    const face = (x, m) => o.av(x.id, m);
    const crew = (x, m) => o.members(x.id).slice(0, 5).map((p, i) => `<span style="--i:${i}">${o.avp(p, m)}</span>`).join('') || `<span>${face(x, m)}</span>`;

    let wonR; const won = new Promise((r) => { wonR = r; });
    const run = async () => {
      // الستارة تقفل
      tl.play('k-slide', 0.8);
      await tl.wait(620);
      act.innerHTML = `<h2 class="cu-q">${b ? 'مين البطل؟' : 'وصلنا للنهاية!'}</h2>`;
      tl.play('hit', 0.6);
      await tl.wait(1150);
      if (c && !many) {
        act.innerHTML = `<div class="cu-third" style="--tc:${c.c}"><span class="cu-md">${AWARD[place(o, c) - 1]}</span><div class="cu-crew">${crew(c, 1)}</div><small>${place(o, c) === 2 ? 'المركز الثاني مشترك' : 'المركز الثالث'}</small><b>${esc(c.n)}</b><em>${num(main(o, c))} ${unitT(o, c)}</em></div>`;
        tl.play('k-stamp', 0.8); if (!tl.fast) FX.clap(4);
        await tl.wait(1900);
      }
      if (b && !many) {
        // المواجهة: عمودان يتسابقان والصدارة تتبدل بينهما
        const side = F.shuffle([a, b]), mx = Math.max(main(o, a), main(o, b), 1);
        act.innerHTML = `<div class="cu-duel">${side.map((x) => `<div class="cu-side" data-u="${esc(x.id)}" style="--tc:${x.c}"><div class="cu-tower"><i></i><div class="cu-crew">${crew(x, 2)}</div></div><b>${esc(x.n)}</b><em>٠</em></div>`).join('')}<span class="cu-vs">ضد</span></div>`;
        const E = side.map((x) => { const e = act.querySelector(`.cu-side[data-u="${CSS.escape(x.id)}"]`); return { x, e, t: e.querySelector('.cu-tower'), n: e.querySelector('em') }; });
        tl.play('whoosh', 0.7);
        await tl.wait(650);
        const beat = (async () => { for (let i = 0; i < 7 && !tl.fast; i++) { tl.play('heart', 0.9, 1 + i * 0.07); await tl.wait(560 - i * 45); } })();
        await tl.tween(3300, (k) => {
          const e = k < 1 ? 1 - Math.pow(1 - k, 1.7) : 1;
          E.forEach((s, i) => {
            const swing = Math.sin(k * Math.PI * 5) * (i ? -1 : 1) * 0.09 * (1 - k) * (k < 1 ? 1 : 0);
            // قبل النهاية يبقى الاثنان متقاربين حتى ما ينكشف الفائز
            const goal = main(o, s.x) / mx, near = 0.94 * Math.min(1, e * 1.02), blend = Math.max(0, (k - 0.86) / 0.14);
            const v = Math.max(0, (near * (1 - blend) + goal * blend) * (k < 0.86 ? e : 1) + swing);
            s.t.style.setProperty('--h', (18 + Math.min(1, v) * 82).toFixed(1) + '%');
            s.n.textContent = num(Math.round(Math.max(0, Math.min(mx, v * mx))));
          });
        });
        await beat;
        E.forEach((s) => { s.n.textContent = num(main(o, s.x)); s.t.style.setProperty('--h', 18 + main(o, s.x) / mx * 82 + '%'); s.e.classList.add(tie || s.x === a ? 'up' : 'down'); if (!tie && s.x !== a) s.e.querySelector('.cu-crew').innerHTML = crew(s.x, 4); });
        tl.play('riser', 0.6);
        await tl.wait(900);
      }
      // لون الفائز يغمر الشاشة
      const W = champs;
      const f = document.createElement('div'); f.className = 'cu-flood' + (tie ? ' two' : ''); f.style.setProperty('--tc', a.c); if (tie) f.style.setProperty('--tc2', b.c);
      f.innerHTML = `<i class="cu-rays"></i><div class="cu-win"><span class="cu-tro">🏆</span><small>${tie ? many ? `تعادل… والأبطال ${num(champs.length)}!` : 'تعادل… والبطل اثنان!' : o.ind ? 'بطل سِجَال' : 'أبطال سِجَال'}</small>
        <h2>${W.map((x) => `<span>${esc(x.n)}</span>`).join('<i> و</i>')}</h2><div class="cu-crew big">${W.map((x) => (tie ? face(x, 0) : crew(x, 0))).join('')}</div><em>${num(main(o, a))} ${unitT(o, a)}</em></div>`;
      root.append(f); wonR();
      if (!tl.fast) { FX.play('boom', 0.5, 1.2); FX.play('stamp', 0.8); window.AtharSound.winner(); F.vibrate([80, 60, 160]); }
      root.classList.add('won');
      if (!tl.fast) { [0, 600, 1300, 2100].forEach((ms, i) => setTimeout(() => { if (root.isConnected && !tl.fast) { F.confetti(conf, { x: [0.5, 0.2, 0.8, 0.5][i] }); FX.play('fire', 0.5, 0.9 + i * 0.08); } }, ms)); }
      await tl.wait(4300);
      root.classList.add('bye');
      await tl.wait(420);
      root.remove(); document.body.classList.remove('cu-on');
    };
    return { skip: tl.skip, won, done: run().catch((e) => { console.error(e); wonR(); root.remove(); document.body.classList.remove('cu-on'); }) };
  }

  // =========================================================
  // صورة النتيجة
  // =========================================================
  async function card(o) {
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), u = o.units.slice(0, 6), a = u[0], ff = getComputedStyle(document.body).fontFamily;
    try { await document.fonts.ready; } catch { /* تجاهل */ }
    const T = (t, px, py, size, col, al = 'center', w = 800) => { x.font = `${w} ${size}px ${ff}`; x.fillStyle = col; x.textAlign = al; x.direction = 'rtl'; x.fillText(t, px, py); };
    const fit = (t, max, size, w = 800) => { do { x.font = `${w} ${size}px ${ff}`; } while (x.measureText(t).width > max && (size -= 3) > 20); return size; };
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2A1B63'); g.addColorStop(1, '#0E0922'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // أشعة بلون الفائز
    x.save(); x.translate(W / 2, 430); for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.beginPath(); x.moveTo(0, 0); x.lineTo(-70, -1300); x.lineTo(70, -1300); x.closePath(); x.globalAlpha = 0.13; x.fillStyle = a.c; if (i % 2) x.fill(); } x.restore();
    const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
    const lg = await img(o.logo); if (lg) { const h = 130, w = lg.width / lg.height * h; x.drawImage(lg, (W - w) / 2, 60, w, h); }
    T(o.ind ? 'بطل سِجَال' : 'أبطال سِجَال', W / 2, 290, 54, '#FFC94A');
    const s = await img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg(a.id)));
    x.beginPath(); x.arc(W / 2, 450, 122, 0, 7); x.fillStyle = a.c; x.fill(); x.lineWidth = 10; x.strokeStyle = '#FFC94A'; x.stroke();
    if (s) x.drawImage(s, W / 2 - 88, 450 - 92, 176, 183);
    T(a.n, W / 2, 680, fit(a.n, 900, 104), '#FFF7E8');
    u.forEach((r, i) => {
      const y = 740 + i * 88; x.fillStyle = i ? 'rgba(255,240,220,.09)' : 'rgba(255,201,74,.22)'; x.beginPath(); x.roundRect(90, y, W - 180, 76, 24); x.fill();
      x.fillStyle = r.c; x.beginPath(); x.roundRect(W - 104, y, 14, 76, 7); x.fill();
      T(ar(i + 1), W - 150, y + 52, 38, '#FFC94A'); T(r.n, W - 200, y + 52, fit(r.n, 480, 40, 700), '#FFF7E8', 'right', 700); T(num(main(o, r)), 180, y + 53, 42, '#FFF7E8');
    });
    T(`${new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-arab', { day: 'numeric', month: 'long', year: 'numeric' })} · athar-games.com`, W / 2, H - 42, 30, 'rgba(255,247,232,.75)', 'center', 600);
    return new Promise((r) => cv.toBlob(r, 'image/png'));
  }
  return { board, finale, card, PTS, ORD };
})();
