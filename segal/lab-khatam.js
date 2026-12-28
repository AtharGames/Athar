/* =========================================================
   سِجَال | نموذجا «مين معه الخاتم؟» و«كم واحد فينا؟» (للتجربة والمقارنة)
   الخاتم: خاتم في يد واحد منكم بالسر، والباقون يقرؤون الوجوه بلا كلام ثم يصوّتون.
   كم واحد فينا: كل واحد يجاوب عن نفسه بالسر، ثم يخمّن العدد. لا يظهر اسم أحد، العدد فقط.
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, { $, $$, ar, plus, rng, FX } = F;
  // رمز حامل الخاتم في البيانات العامة مبهم: كل جوال يعرف نفسه فقط ولا يُقرأ الاسم بالعين
  const mask = (s, p) => { let h = s >>> 0; String(p).split('').forEach((x) => { h = Math.imul(h ^ x.charCodeAt(0), 0x01000193) >>> 0; h ^= h >>> 15; }); return (h >>> 0).toString(36); };
  const fist = (open, ring) => `<svg class="kh-f" viewBox="0 0 100 100" aria-hidden="true">${open ? `<path d="M22 58q-2-26 4-40 6-5 10 1l3 26 3-34q6-7 12 0l1 33 6-30q7-5 11 2l-3 34 9-14q8-3 10 5-6 24-18 40-14 14-30 6-14-8-18-29z" fill="#D9A06B" stroke="#6B3F1D" stroke-width="4" stroke-linejoin="round"/>${ring ? '<g class="ring"><circle cx="50" cy="64" r="11" fill="none" stroke="#FFC94A" stroke-width="6"/><path d="M50 44l8 8-8 8-8-8z" fill="#5CC2F5" stroke="#fff" stroke-width="2"/></g>' : ''}` : '<path d="M20 46q0-20 14-22 4-8 14-5 6-6 14-1 9-3 13 6 11 2 9 20 2 34-24 40-34 4-40-38z" fill="#D9A06B" stroke="#6B3F1D" stroke-width="4" stroke-linejoin="round"/><path d="M34 25v22M48 20v25M62 19v26M22 56q16-8 32 2" fill="none" stroke="#6B3F1D" stroke-width="3.5" stroke-linecap="round"/>'}</svg>`;

  L.reg('khatam', {
    name: 'مين معه الخاتم؟', ico: '✋', rounds: 3, time: 24,
    idea: 'اقرأ الوجوه: مين يخبّي الخاتم؟',
    how: 'خاتم في يد واحد منكم بالسر. اضغط مطوّلًا وشف يدك، ثم بدون كلام: اقرأ الوجوه وصوّت على اللي تشك فيه. الصح ٧٠، وصاحب الخاتم يكسب على كل من انخدع.',
    make(c) { const ids = L.online(), r = rng(c.seed), h = r.pick(ids), s = r.int(1, 1e9); return { d: { s, h: mask(s, h) }, k: { h } }; },
    score(c) {
      const pp = {}, v = {}, h = c.k.h, all = Object.keys(c.P).filter((p) => c.P[p].on !== false && p !== h);
      Object.keys(c.A || {}).forEach((p) => { if (c.P[p] && p !== h && c.P[c.A[p].v]) v[p] = c.A[p].v; });
      const got = all.filter((p) => v[p] === h); all.forEach((p) => { pp[p] = v[p] === h ? 70 : 0; }); if (c.P[h]) pp[h] = all.length ? Math.round((100 * (all.length - got.length)) / all.length / 5) * 5 : 0;
      return { pp, rev: { h, v, got: got.length } };
    },
    host(el, c) { const ids = Object.keys(c.P).filter((p) => c.P[p].on !== false); el.innerHTML = `<div class="kh"><div class="q-big">بدون كلام… اقرؤوا الوجوه</div><div class="kh-row n${Math.min(12, ids.length)}">${ids.map((p) => `<div class="kh-p" data-p="${p}">${fist(false)}${L.face(c, p, 6)}</div>`).join('')}</div><p class="kr-tip">واحد منكم معه الخاتم. مين؟</p></div>`; },
    reveal(el, c) {
      const rv = c.rev, ids = Object.keys(c.P).filter((p) => c.P[p].on !== false), n = {}; Object.values(rv.v || {}).forEach((p) => { n[p] = (n[p] || 0) + 1; });
      el.innerHTML = `<div class="kh rev"><div class="q-big kh-say">افتحوا أيديكم…</div><div class="kh-row n${Math.min(12, ids.length)}">${ids.map((p) => `<div class="kh-p" data-p="${p}">${fist(false)}${L.face(c, p, 1)}<b class="kh-n">${n[p] ? `${ar(n[p])} شكّوا` : ''}</b></div>`).join('')}</div></div>`;
      const root = $('.kh', el), say = $('.kh-say', root), alive = () => root.isConnected;
      (async () => {
        await L.wait(1000); const ord = ids.filter((p) => p !== rv.h).sort((a, b) => (n[a] || 0) - (n[b] || 0)).concat(rv.h);
        for (const p of ord) {
          if (!alive()) return; const e = $(`.kh-p[data-p="${p}"]`, root), ring = p === rv.h; if (!e) continue; e.classList.add('now');
          for (let q = 0; q < (ring ? 4 : n[p] ? 2 : 1); q++) { FX.tick(0.25); await L.wait(ring ? 220 : 140); }
          $('.kh-f', e).outerHTML = fist(true, ring); e.classList.remove('now'); e.classList.add(ring ? 'yes' : 'no'); L.setMood(e, p, ring ? 6 : 0);
          if (ring) { FX.play('stamp', 0.8); FX.clap(5); say.innerHTML = rv.got ? `الخاتم مع ${L.nm(c, p)}! كشفه ${ar(rv.got)}` : `الخاتم مع ${L.nm(c, p)}! وما كشفه أحد`; L.party(90); } else { FX.pop(440); if (n[p]) say.textContent = 'فاضية!'; }
          await L.wait(ring ? 1100 : n[p] ? 620 : 260);
        }
        if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const has = mask(c.d.s, c.me.pid) === c.d.h, lock = L.sent(c) != null, ids = Object.keys(c.P).filter((p) => p !== c.me.pid && c.P[p].on !== false);
      el.innerHTML = `<div class="kh-ph"><button type="button" class="kh-peek">${fist(false)}<b>اضغط مطوّلًا وشف يدك</b></button><p class="hint">${lock ? 'صوتك وصل. لا تبيّن شي!' : 'لا تتكلم… مين تشك فيه؟'}</p><div class="kh-grid">${ids.map((p) => `<button type="button" class="kh-b tactile ${lock && L.sent(c) === p ? 'picked' : ''}" data-p="${p}" ${lock ? 'disabled' : 'data-bot'}>${L.face(c, p)}</button>`).join('')}</div></div>`;
      const pk = $('.kh-peek', el), show = (o) => { pk.innerHTML = `${fist(o, has)}<b>${o ? (has ? 'الخاتم معك! لا تبيّن' : 'يدك فاضية') : 'اضغط مطوّلًا وشف يدك'}</b>`; pk.classList.toggle('has', o && has); };
      pk.addEventListener('pointerdown', (e) => { e.preventDefault(); show(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((x) => pk.addEventListener(x, () => show(false)));
      $$('.kh-b', el).forEach((b) => b.addEventListener('click', () => { if (b.disabled) return; $$('.kh-b', el).forEach((x) => { x.disabled = true; }); b.classList.add('picked'); FX.tick(0.25); L.submit(c, b.dataset.p); }));
    },
    phoneRev(el, c) {
      const rv = c.rev, me = c.me.pid; el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
      (async () => {
        await L.wait(3800); if (!box.isConnected) return; const tot = Object.keys(c.P).length - 1;
        box.innerHTML = me === rv.h ? L.myLine(rv.got < tot / 2 ? 'ok' : 'no', rv.got ? `كشفك ${ar(rv.got)}` : 'ما أحد كشفك!', 'الخاتم كان معك') : rv.v[me] === rv.h ? L.myLine('ok', 'كشفته!', 'عينك ما تخطي') : L.myLine('no', 'خدعك!', `الخاتم مع ${L.nm(c, rv.h)}`);
        if ((c.rev.pp || {})[me] > 0) { FX.right(); L.party(50); } else FX.wrong(); await L.wait(800); if (box.isConnected && c.done) c.done();
      })();
    }
  });

  // ---------- كم واحد فينا؟ (عبارات خفيفة لا تحرج أحدًا، والاسم لا يظهر أبدًا) ----------
  const ASK = ['شرب قهوة اليوم', 'جواله الحين تحت ٣٠٪', 'يعرف يطبخ كبسة كاملة', 'ركب جمل ولو مرة', 'يصحى بدون منبّه', 'نسي وين حط شي اليوم', 'يحب الشاي أكثر من القهوة', 'شاف الثلج بعينه', 'يحفظ رقم أمه غيب', 'كسر شاشة جوال قبل', 'ضاع في سوق وهو صغير', 'أكل حلا اليوم', 'ينام والمكيف على ١٨', 'يعرف يربط شماغه من أول مرة', 'سافر بالقطار', 'عنده رسائل ما ردّ عليها', 'يقدر يصفّر بصوت عالي', 'زار أبها', 'يخاف من القطط', 'يذكر اسم أول معلم درّسه'];
  L.reg('kam', {
    name: 'كم واحد فينا؟', ico: '👥', rounds: 4, time: 18,
    idea: 'جاوب عن نفسك بالسر، وخمّن كم واحد مثلك',
    how: 'تطلع عبارة مثل «كم واحد فينا ركب جمل؟». جاوب عن نفسك بالسر، ثم خمّن العدد. بالضبط ١٠٠، وبفرق واحد ٥٠. الأسماء ما تظهر أبدًا.',
    make(c) { return { d: { q: c.pick('kam', ASK)[1], n: Math.max(2, L.online().length) }, k: {} }; },
    score(c) { const g = {}, pp = {}; let n = 0; Object.keys(c.A || {}).forEach((p) => { if (!c.P[p]) return; const [y, k] = String(c.A[p].v).split(',').map(Number); if (y) n++; g[p] = k; }); Object.keys(g).forEach((p) => { const d = Math.abs(g[p] - n); pp[p] = d === 0 ? 100 : d === 1 ? 50 : 0; }); return { pp, rev: { n, g, of: Object.keys(g).length } }; },
    host(el, c) { el.innerHTML = `<div class="kh"><p class="kr-tip">كم واحد فينا…</p><div class="q-big">${c.d.q}؟</div><div class="km-l">${'<i></i>'.repeat(c.d.n)}</div></div>`; },
    reveal(el, c) {
      const rv = c.rev; el.innerHTML = `<div class="kh rev"><div class="q-big small">${c.d.q}</div><div class="km-l">${'<i></i>'.repeat(Math.max(1, rv.of))}</div><b class="km-c">٠</b><div class="tr-res"></div></div>`;
      const root = $('.kh', el), li = $$('.km-l i', root), cnt = $('.km-c', root), alive = () => root.isConnected;
      (async () => {
        await L.wait(900); for (let i = 0; i < rv.n; i++) { if (!alive()) return; for (let q = 0; q < 2; q++) { FX.tick(0.2); await L.wait(190 + i * 25); } li[i].classList.add('on'); cnt.textContent = ar(i + 1); FX.pop(460 + i * 60); }
        await L.wait(900); if (!alive()) return; cnt.classList.add('end'); FX.play('stamp', 0.8); if (rv.n) { cnt.textContent = `${ar(rv.n)} من ${ar(rv.of)}! مين هم؟`; } else cnt.textContent = 'ولا واحد!';
        await L.wait(700); $('.tr-res', root).innerHTML = L.rank(c, Object.keys(rv.g).map((p) => ({ pid: p, pts: c.pp[p] || 0 })).sort((a, b) => b.pts - a.pts), (x) => `خمّن ${ar(rv.g[x.pid])}`); FX.clap(4); await L.wait(900); if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const st = L.mem(c.r, {}), lock = L.sent(c) != null;
      el.innerHTML = `<div class="kh-ph"><div class="q-big">${c.d.q}</div><div class="km-y"><button type="button" class="btn tactile" data-bot data-v="1">أنا منهم</button><button type="button" class="btn tactile" data-bot data-v="0">لا، مو أنا</button></div><p class="hint">كم واحد بيقول «أنا منهم»؟</p><div class="km-n">${Array.from({ length: c.d.n + 1 }, (_, i) => `<button type="button" class="chip" data-n="${i}" ${st.y == null || lock ? 'disabled' : 'data-bot'}>${ar(i)}</button>`).join('')}</div><p class="lb-look">${lock ? 'وصلت، واسمك ما يظهر' : ''}</p></div>`;
      $$('.km-y button', el).forEach((b) => { b.disabled = lock || st.y != null; b.setAttribute('aria-pressed', String(st.y === b.dataset.v)); b.addEventListener('click', () => { st.y = b.dataset.v; this.phone(el, c); FX.tick(0.2); }); });
      $$('.km-n button', el).forEach((b) => b.addEventListener('click', () => { if (b.disabled) return; $$('.km-n button', el).forEach((x) => { x.disabled = true; }); b.classList.add('on'); L.submit(c, `${st.y},${b.dataset.n}`); }));
    },
    phoneRev(el, c) {
      const rv = c.rev, me = c.me.pid, g = (rv.g || {})[me]; el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
      (async () => { await L.wait(1900 + rv.n * 480); if (!box.isConnected) return; const p = (rv.pp || {})[me] || 0; box.innerHTML = g == null ? L.myLine('none', 'ما وصل تخمينك') : L.myLine(p ? 'ok' : 'no', p === 100 ? 'بالضبط!' : p ? 'قريب بواحد' : 'بعيد', `خمّنت ${ar(g)} والعدد ${ar(rv.n)}`); if (p) FX.right(); else FX.wrong(); await L.wait(800); if (box.isConnected && c.done) c.done(); })();
    }
  });
})();
