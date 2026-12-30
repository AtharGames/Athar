/* =========================================================
   حَبْكَة | منطق اللعبة (صفحة واحدة لكل لاعب، ومنشئ الغرفة هو المشرف)
   المراحل: lobby ← cat ← write ← vote ← reveal ← … ← end
   البيانات تحت habka/<رمز الغرفة>:
     s  الحالة والإعدادات   p  اللاعبون   a/<جولة>/<لاعب>  التمويهات
     pk اختيار الفئة        o  الخيارات المخلوطة           v  التصويت
     k  مفتاح الكشف والنقاط  sc المجموع    x  تنبيه «كتبت الصحيحة»
   جهاز المشرف يسحب السؤال ويحتفظ بالإجابة الصحيحة حتى الكشف.
   ========================================================= */
(() => {
  'use strict';
  const N = window.HabkaNet, M = window.HBM, Q = window.AtharQuiz, K = window.HabkaCast;
  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, drop() {}, chirp() {}, sigh() {}, whoosh() {}, gust() {}, winner() {} };
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const stage = $('#stage'), strip = $('#strip');

  // ---------- أدوات ----------
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plus = (n) => '⁦+' + ar(n) + '⁩'; // عزل الإشارة داخل النص العربي
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const list = (o) => (o ? (Array.isArray(o) ? o : Object.keys(o).sort((a, b) => a - b).map((k) => o[k])) : []);
  // توحيد النص للمقارنة: بلا تشكيل ولا تطويل، وتوحيد الألف والياء والتاء المربوطة والأرقام
  const norm = (s) => String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }
  };
  const ss = {
    get(k, d) { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }
  };
  const BOTS = ['سلطان الآلي', 'نورة الآلية', 'فهد الآلي'], BOT_AV = ['140', '361', '632'];

  // ---------- الفئات المناسبة للعبة ----------
  // حَبْكَة تطلب تأليف إجابات غير صحيحة، فاستبعدنا موضوعات القرآن والحديث والعقيدة والفقه والسيرة
  // وقصص الأنبياء والصحابة حتى ما يُؤلَّف فيها كلام غير صحيح ولو على سبيل اللعب.
  const ALLOWED = ['a09', 'a10', 'a11', 'a12', 'a13', 'a14', 'a15', 'a16', 'a17', 'a18'];
  const DEF_CATS = ['hbk', 'a11', 'a13', 'a14', 'a15', 'a16', 'a17', 'a18'];
  // فئة اللعبة الخاصة «غرائب حَبْكَة» (weird.js): أسئلة غريبة بإجابات أغرب، وتظهر دائمًا ضمن الفئات المعروضة للاختيار
  const WEIRD = window.HABKA_WEIRD || [];
  const HBK = { id: 'hbk', short: 'غرائب حَبْكَة', q: WEIRD.map((x) => ['hbk', x.s, 1, x.q, x.a, 0]) };
  const HCATS = (WEIRD.length ? [HBK] : []).concat((Q && Q.cats ? Q.cats : []).filter((c) => ALLOWED.includes(c.id)));
  function nextWeird() {
    let used = ls.get('habka-weird-used', []);
    let left = WEIRD.map((_, i) => i).filter((i) => !used.includes(i));
    if (!left.length) { used = []; left = WEIRD.map((_, i) => i); } // خلصت المئة: نبدأ من جديد
    const i = pick(left), x = WEIRD[i];
    ls.set('habka-weird-used', used.concat(i));
    return { q: x.q, answer: x.a[0], opts: x.a, correct: 0 };
  }
  const BAD = /مما يلي|التالي|الآتي|أي من|أيّ من|ما سبق|جميع ما|كل ما ذكر|صح أم|صواب أم/;
  const OKQ = (x) => !BAD.test(x[3]) && x[4].every((o) => String(o).length <= 30) && !BAD.test(x[4].join(' '));
  // الفئات تكتمل في الخلفية حتى يكون أول سؤال من كل أسئلتها
  if (window.ATHAR_BANKS && ATHAR_BANKS.need) window.addEventListener('load', () => ATHAR_BANKS.need(HCATS.map((c) => c.id)));
  const catName = (id) => { const c = HCATS.find((x) => x.id === id); return c ? c.short : 'ثقافة عامة'; };

  // ---------- الحالة ----------
  // الهوية تُحفظ على الجهاز حتى يرجع اللاعب لمكانه؛ وفي الوضع المحلي لكل تبويب هويته
  const idStore = N.local ? ss : ls;
  const me = { id: idStore.get('habka-pid', null), name: idStore.get('habka-name', '') || ls.get('habka-name', '') };
  if (!/^[a-z0-9]{10}$/.test(me.id || '')) { me.id = Array.from({ length: 10 }, () => pick('abcdefghijklmnopqrstuvwxyz0123456789'.split(''))).join(''); idStore.set('habka-pid', me.id); }
  // الشخصية: تُحفظ على الجهاز، وأول مرة تُختار عشوائيًا
  me.av = idStore.get('habka-av', null) || ls.get('habka-av', null);
  if (!K.ok(me.av)) me.av = K.random();
  const saveAv = () => { ls.set('habka-av', me.av); idStore.set('habka-av', me.av); };
  let code = null, R = null, unwatch = null, offset = 0, phaseKey = '', swapTok = 0, H = null, busy = false, lastX = 0, myVote = null;
  let revealRun = '', fast = false, lastTick = -1, botTimers = [];
  const now = () => Date.now() + offset;
  const isHost = () => !!(R && R.s && R.s.host === me.id);
  const rnd = () => (R && R.s ? String(R.s.r) : '0');
  const shownRound = () => (R && R.s ? (+R.s.r) - (R.s.g || 0) : 0);
  const isDouble = () => !!(R && R.s && R.s.dbl && shownRound() >= R.s.R); // الجولة الأخيرة بنقاط مضاعفة (خيار المشرف)
  const players = () => Object.entries((R && R.p) || {}).filter(([, p]) => p && p.n)
    .sort((a, b) => (a[1].j - b[1].j) || (a[0] < b[0] ? -1 : 1)).map(([id, p]) => { const av = K.fix(p.av, id); return Object.assign({ id, c: K.color(av) }, p, { av }); });
  const active = () => players().filter((p) => p.on !== false);
  const P = (id) => players().find((p) => p.id === id) || { id, n: '؟', c: '#888', av: K.fix('', id) };

  // ---------- تنبيه ونافذة تأكيد ----------
  let toastT = 0;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; M.land(el, { y: -24, scale: 0.9, dur: 400 }); clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2400); }
  function confirmBox(text, yes) {
    const m = $('#modal'); $('#modalText').textContent = text; m.hidden = false; M.land($('.modal-card', m), { y: 30, scale: 0.85 });
    $('#modalYes').onclick = () => { m.hidden = true; yes(); };
    $('#modalNo').onclick = () => { m.hidden = true; };
  }

  // ---------- تبديل المشهد: القديم يخرج بسرعة لليسار والجديد يدخل وهو يتحرك ----------
  async function swap(html, after) {
    const tok = ++swapTok;
    const old = stage.firstElementChild;
    if (old) { M.stitch(); await M.leave(old); }
    if (tok !== swapTok) return;
    stage.innerHTML = html;
    window.scrollTo(0, 0);
    if (after) after(stage.firstElementChild);
    patch();
  }

  // =========================================================
  // الشاشة الأولى
  // =========================================================
  const HERO = `<div class="hero" aria-hidden="true"><svg viewBox="0 0 260 130">
      <path class="thread b" d="M18 96c40-30 60 26 96-8s-10-64 14-70 44 30 6 62 50 40 104 4"/>
      <path class="thread" d="M12 78c44 26 70-34 104-8s4 52 30 40 6-58-22-46-10 50 40 34 46-40 60-58"/>
      <circle class="knot" cx="130" cy="78" r="9"/>
      <g class="needle"><path d="M196 52 240 8l6 6-44 44-10 4z"/><ellipse cx="237" cy="17" rx="2.2" ry="5" transform="rotate(45 237 17)"/></g>
    </svg></div>`;

  // ---------- اختيار الشخصية: الشكل واللون والتعبير ----------
  function castPicker() {
    return `<div class="picker" id="picker">
      <div class="pk-stage"><div class="pk-big" id="pkBig"></div><div class="pk-info"><b id="pkName"></b><small id="pkTag"></small>
        <button type="button" class="btn small ghost" id="pkRnd">شخصية عشوائية</button></div></div>
      <div class="pk-row" role="group" aria-label="اختر الشخصية">${K.CHARS.map((c, i) => `<button type="button" class="pk-ch" data-ch="${i}" aria-label="${c.n}"></button>`).join('')}</div>
      <div class="pk-cols" role="group" aria-label="اللون">${K.COLORS.map((c, i) => `<button type="button" class="pk-col" data-col="${i}" style="--c:${c}" aria-label="${K.COLOR_NAMES[i]}"></button>`).join('')}</div>
      <div class="pk-face"><button type="button" class="pk-ar" data-fc="-1" aria-label="التعبير السابق">‹</button><span>التعبير: <b id="pkFace"></b></span><button type="button" class="pk-ar" data-fc="1" aria-label="التعبير التالي">›</button></div>
    </div>`;
  }
  function bindPicker(sc) {
    const box = $('#picker', sc); if (!box) return;
    const paint = (pop) => {
      const [c, k, f] = [...me.av].map(Number), big = $('#pkBig', box);
      big.innerHTML = K.svg(me.av); big.style.setProperty('--c', K.COLORS[k]);
      $('#pkName', box).textContent = K.CHARS[c].n; $('#pkTag', box).textContent = K.CHARS[c].t; $('#pkFace', box).textContent = K.FACES[f];
      $$('.pk-ch', box).forEach((b, i) => { b.innerHTML = K.svg(`${i}${k}${f}`); b.setAttribute('aria-pressed', String(i === c)); });
      $$('.pk-col', box).forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
      if (pop) { M.pop(big.firstElementChild, 1.12); S.tongue(0, 0.2); }
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const a = [...me.av].map(Number);
      if (b.dataset.ch != null) a[0] = +b.dataset.ch;
      else if (b.dataset.col != null) a[1] = +b.dataset.col;
      else if (b.dataset.fc != null) a[2] = (a[2] + +b.dataset.fc + K.FACES.length) % K.FACES.length;
      else { const was = me.av; let nx; do { nx = K.random(); } while (nx === was); me.av = nx; saveAv(); paint(true); return; }
      me.av = a.join(''); saveAv(); paint(true);
    });
    paint(false);
  }

  function home(msg) {
    if (window.AtharFinale) AtharFinale.stop();
    code = null; R = null; phaseKey = 'home'; H = null; strip.hidden = true; $('#rxBar').hidden = true; ss.set('habka-room', null);
    $('#roomChip').textContent = 'احبكها وخلّهم يصدّقون'; $('#netDot').hidden = true;
    const pre = new URLSearchParams(location.search).get('r') || '';
    const inv = /^\d{5}$/.test(pre); // جاء من رابط دعوة: دخول مباشر بلا خطوات زائدة
    swap(`<section class="scene center" data-scene="home">
      ${inv ? `<div class="invite stitched"><span class="kicker">وصلتك دعوة</span><b>${esc(pre)}</b></div>` : HERO}
      <h1 class="title">حَبْ<b>كَ</b>ة</h1>
      <p class="tag">احبك إجابة مضللة تخدع أصحابك، وصِد الصحيحة من بين التمويهات.</p>
      <div class="steps"${inv ? ' hidden' : ''}>
        <div class="step"><b>${ar(1)}</b><span>يطلع السؤال، وكلٌّ <em>يحبك تمويهًا</em> مقنعًا</span></div>
        <div class="step"><b>${ar(2)}</b><span>تختلط التمويهات بالصحيحة و<em>تصوّتون</em></span></div>
        <div class="step"><b>${ar(3)}</b><span>${plus(2)} لمن صادها و${plus(1)} عن كل من <em>خدعته</em></span></div>
      </div>
      <div class="card stitched" style="width:100%; display:grid; gap:12px; padding:22px 20px;">
        <input class="field" id="nameIn" maxlength="16" placeholder="اسمك في اللعبة" value="${esc(me.name)}" autocomplete="off" enterkeyhint="done">
        ${castPicker()}
        ${inv ? '<button class="btn wide" id="invBtn">ادخل الغرفة</button>' : ''}
        <button class="btn wide${inv ? ' ghost' : ''}" id="createBtn">أنشئ غرفة${inv ? ' جديدة' : ''}</button>
        <div class="row" style="flex-wrap:nowrap;"${inv ? ' hidden' : ''}>
          <input class="field" id="codeIn" inputmode="numeric" maxlength="5" placeholder="رمز الغرفة" value="${esc(pre)}" style="text-align:center; direction:ltr; flex:1 1 0; min-width:0;">
          <button class="btn ghost" id="joinBtn" style="flex:0 0 auto;">ادخل</button>
        </div>
        <button class="btn ghost wide" id="demoBtn">جرّب لحالك ضد الآليين</button>
        <p class="err" id="homeErr">${esc(msg || '')}</p>
      </div>
      ${N.local ? '<p class="note">الوضع المحلي: الغرف تشتغل الآن بين تبويبات هذا المتصفح فقط. اللعب بين الجوالات يحتاج ربط مشروع Firebase الخاص باللعبة.</p>' : ''}
    </section>`, (sc) => {
      M.stagger([$('.title', sc), $('.tag', sc)], M.word);
      M.stagger($$('.step', sc), M.land, { y: 40, scale: 0.8 });
      M.land($('.card', sc), { delay: 160 });
      const err = (t) => { $('#homeErr').textContent = t; M.shake($('.card', sc)); S.sigh(); };
      const name = () => { const v = $('#nameIn').value.trim().slice(0, 16); if (!v) { err('اكتب اسمك أول'); $('#nameIn').focus(); return null; } me.name = v; ls.set('habka-name', v); idStore.set('habka-name', v); saveAv(); return v; };
      bindPicker(sc);
      $('#createBtn').onclick = () => name() && createRoom(false).catch(() => err('ما قدرنا ننشئ الغرفة، جرّب مرة ثانية'));
      $('#demoBtn').onclick = () => name() && createRoom(true).catch(() => err('ما قدرنا نبدأ التجربة'));
      const join = () => { if (!name()) return; const c = $('#codeIn').value.replace(/[٠-٩۰-۹]/g, (d) => d.charCodeAt(0) & 15).trim(); if (!/^\d{5}$/.test(c)) return err('الرمز خمسة أرقام'); joinRoom(c).catch((e) => err(e && e.code === 'cancelled' ? 'جرّب بعد شوي، الرمز محفوظ عندك' : 'ما لقينا غرفة بهذا الرمز')); };
      $('#joinBtn').onclick = join;
      const ib = $('#invBtn'); if (ib) ib.onclick = join;
      $('#codeIn').onkeydown = (e) => { if (e.key === 'Enter') join(); };
    });
  }

  // =========================================================
  // الغرف
  // =========================================================
  async function createRoom(demo) {
    S.drop();
    let c;
    for (let i = 0; i < 6; i++) { c = String(10000 + Math.floor(Math.random() * 90000)); if ((await N.rooms.check(c)) !== 'ok') break; }
    const saved = ls.get('habka-set', {});
    const cats = (saved.cats || DEF_CATS).filter((id) => HCATS.some((x) => x.id === id));
    await N.set(c + '/s', { c: N.TS, host: me.id, ph: 'lobby', r: '0', g: 0, R: saved.R || 8, dl: saved.dl || 45, dbl: saved.dbl || 0, vt: 20, cats: (cats.length ? cats : HCATS.map((x) => x.id)).join(','), lv: saved.lv || '012', demo: !!demo });
    if (demo) for (let i = 0; i < BOTS.length; i++) await N.set(`${c}/p/bot000000${i}`, { n: BOTS[i], j: Date.now() + 1 + i, on: true, b: true, av: BOT_AV[i] });
    await joinRoom(c);
  }
  async function joinRoom(c) {
    if ((await N.rooms.check(c)) !== 'ok') throw new Error('none');
    const old = await N.get(`${c}/p/${me.id}`);
    // إذا سبقك لاعب لنفس الشخصية واللون: نعطيك أقرب لون فاضي حتى ما تتشابهون
    const taken = Object.entries((await N.get(c + '/p')) || {}).filter(([id]) => id !== me.id).map(([id, p]) => K.fix(p && p.av, id).slice(0, 2));
    for (let i = 0; i < 8 && taken.includes(me.av.slice(0, 2)); i++) me.av = me.av[0] + ((+me.av[1] + 1) % 8) + me.av[2];
    await N.update(`${c}/p/${me.id}`, { n: me.name || (old && old.n) || 'لاعب', j: (old && old.j) || N.TS, awn: false, av: me.av });
    N.presence(`${c}/p/${me.id}/on`, true, false);
    code = c; ss.set('habka-room', c); H = ss.get('habka-h-' + c, null); phaseKey = ''; lastX = 0;
    try { history.replaceState(null, '', '?r=' + c + (N.local && /[?&]net=local/.test(location.search) ? '&net=local' : '')); } catch { /* تجاهل */ }
    if (unwatch) unwatch();
    unwatch = N.watch(c, onRoom);
    N.rooms.guard(c, () => { if (code === c) onRoom(null); });
    $('#netDot').hidden = false;
  }
  function leave() {
    const c = code, host = isHost(), lobby = R && R.s && R.s.ph === 'lobby';
    if (unwatch) { unwatch(); unwatch = null; }
    botTimers.forEach(clearTimeout); botTimers = [];
    // آخر لاعب متصل يخرج: تُحذف الغرفة حتى لا تتراكم في القاعدة
    const last = R && !Object.entries(R.p || {}).some(([id, p]) => id !== me.id && p && !p.b && p.on);
    if (c) { if ((host && lobby) || last) N.remove(c); else N.remove(`${c}/p/${me.id}`); }
    try { history.replaceState(null, '', location.pathname); } catch { /* تجاهل */ }
    home();
  }

  // =========================================================
  // استقبال حالة الغرفة
  // =========================================================
  function onRoom(v) {
    if (!code) return;
    if (!v || !v.s) { if (unwatch) { unwatch(); unwatch = null; } try { history.replaceState(null, '', location.pathname); } catch { /* تجاهل */ } home('الغرفة انتهت'); return; }
    if (!v.p || !v.p[me.id]) { if (R) { if (unwatch) { unwatch(); unwatch = null; } home(); } return; }
    R = v;
    const key = v.s.ph + ':' + v.s.r + ':' + (v.s.g || 0) + ':' + isHost();
    if (v.p[me.id].on === false && $('#netDot').dataset.on === 'true') N.set(`${code}/p/${me.id}/on`, true).catch(() => {});
    if (key !== phaseKey) { phaseKey = key; enter(v.s.ph); } else patch();
    hostTick();
  }

  function enter(ph) {
    myVote = null; fast = false; lastTick = -1; lastX = 0;
    if (ph !== 'end' && window.AtharFinale) AtharFinale.stop(); // المشرف بدأ جلسة جديدة والتتويج مفتوح عند غيره
    $('#roomChip').textContent = ph === 'lobby' ? 'غرفة ' + code : `الجولة ${ar(shownRound())} من ${ar(R.s.R)}`;
    strip.hidden = ph === 'lobby' || ph === 'end'; moods = {};
    $('#rxBar').hidden = ph === 'end'; if (ph !== 'end') rxBar();
    ({ lobby, cat: catScene, write: writeScene, vote: voteScene, reveal: revealScene, end: endScene }[ph] || lobby)();
  }

  // ---------- أزرار اللاعبين (تحديث بالمفتاح حتى ما تُعاد الحركة) ----------
  // تعبير الوجه يتغير مع ما يحدث: ضاحك لمن كسب، منصدم لمن انخدع (بعد نهاية الكشف فقط)
  let moods = {};
  const moodOf = (id) => (id in moods ? moods[id] : null);
  // التفاعل: وجه اللاعب نفسه يطير من زره ويراه الجميع
  const RX = [6, 4, 2, 3, 5, 1], rxSeen = {};
  function react(el, p) {
    if (!p.rx || rxSeen[p.id] === p.rx.t) return;
    const first = !(p.id in rxSeen); rxSeen[p.id] = p.rx.t;
    if (first && now() - p.rx.t > 4000) return;
    if (!el.closest('#strip, #lobbyPl')) return;
    const rc = el.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'rx-fly'; f.innerHTML = K.svg(p.av, RX[p.rx.k] == null ? 0 : RX[p.rx.k]) + `<b>${esc(p.n)}</b>`;
    f.style.left = rc.left + rc.width / 2 + 'px'; f.style.top = rc.top + rc.height / 2 + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1900);
    if (p.id !== me.id) S.drop(760, 0, 0.16);
  }
  let rxAt = 0;
  function rxBar() {
    const bar = $('#rxBar');
    bar.innerHTML = RX.map((m, i) => `<button type="button" data-rx="${i}" aria-label="تفاعل: ${K.FACES[m]}">${K.svg(me.av, m)}</button>`).join('');
    bar.onclick = (e) => {
      const b = e.target.closest('[data-rx]'); if (!b || !code || Date.now() - rxAt < 1200) return;
      rxAt = Date.now(); M.pop(b, 1.25); S.tongue(0, 0.2);
      N.set(`${code}/p/${me.id}/rx`, { k: +b.dataset.rx, t: N.TS }).catch(() => {});
    };
  }

  function syncPlayers(box, { score = false, status = null } = {}) {
    if (!box) return;
    const first = !box.dataset.ready, seen = new Set();
    players().forEach((p, i) => {
      seen.add(p.id);
      let el = box.querySelector(`[data-pid="${p.id}"]`);
      if (!el) {
        el = document.createElement('div');
        el.className = 'pl'; el.dataset.pid = p.id;
        el.innerHTML = '<div class="bt"><span></span></div><i class="tick">✓</i><span class="nm"></span>' + (score ? '<span class="sc"></span>' : '');
        box.appendChild(el);
        M.land(el, { delay: first ? M.gap(i) : 0, y: 30, scale: 0.4, dur: 520 });
        if (!first) S.drop(620, 0, 0.16);
      }
      el.style.setProperty('--c', p.c);
      const mood = moodOf(p.id), ak = p.av + (mood == null ? '' : 'm' + mood);
      if (el.dataset.av !== ak) { const was = el.dataset.av; el.dataset.av = ak; $('.bt span', el).innerHTML = K.svg(p.av, mood); if (was) M.pop($('.bt', el), 1.15); }
      react(el, p);
      $('.nm', el).textContent = p.n;
      if (score) $('.sc', el).textContent = ar((R.sc && R.sc[p.id]) || 0);
      el.classList.toggle('me', p.id === me.id);
      el.classList.toggle('off', p.on === false);
      const away = !!p.awn && p.on !== false;
      if (away && !el.classList.contains('away')) M.shake(el);
      el.classList.toggle('away', away);
      el.classList.toggle('done', !!(status && status(p.id)));
      let cr = $('.crown', el);
      if ((p.id === R.s.host) !== !!cr) { if (cr) cr.remove(); else { cr = document.createElement('b'); cr.className = 'crown'; cr.textContent = 'مشرف'; el.appendChild(cr); } }
      let ou = $('.outs', el);
      if (p.aw) { if (!ou) { ou = document.createElement('b'); ou.className = 'outs'; el.appendChild(ou); } ou.textContent = 'خرج ×' + ar(p.aw); ou.title = 'عدد مرات الخروج من اللعبة'; } else if (ou) ou.remove();
    });
    $$('.pl', box).forEach((el) => { if (!seen.has(el.dataset.pid)) el.remove(); });
    box.dataset.ready = '1';
  }

  // =========================================================
  // ١) الغرفة والإعدادات
  // =========================================================
  function lobby() {
    const url = location.origin + location.pathname + '?r=' + code;
    swap(`<section class="scene" data-scene="lobby">
      <div class="card stitched code">
        <div><span class="kicker">رمز الغرفة</span><br><b>${esc(code)}</b></div>
        <div class="row" style="flex:1 1 200px;"><button class="btn small ghost" id="shareBtn">شارك رابط الدعوة</button><button class="btn small ghost" id="leaveBtn">اخرج</button></div>
      </div>
      <div><span class="kicker" id="plCount">اللاعبون</span><div class="players" id="lobbyPl" style="margin-top:10px;"></div></div>
      <div class="card" style="display:grid; gap:14px;">
        <div class="set"><span>عدد الجولات</span><div class="chips" data-k="R">${[5, 8, 10, 15].map((n) => `<button class="chip" data-v="${n}">${ar(n)}</button>`).join('')}</div></div>
        <div class="set"><span>وقت كتابة التمويه</span><div class="chips" data-k="dl">${[30, 45, 60, 90].map((n) => `<button class="chip" data-v="${n}">${ar(n)} ثانية</button>`).join('')}</div></div>
        <div class="set"><span>الجولة الأخيرة</span><div class="chips" data-k="dbl"><button class="chip" data-v="0">نقاط عادية</button><button class="chip" data-v="1">نقاط مضاعفة ×٢</button></div></div>
        <div class="set"><span>الفئات</span><div class="chips" data-k="cats">${HCATS.map((c) => `<button class="chip" data-v="${c.id}">${esc(c.short)}</button>`).join('')}</div></div>
        <div class="set"><span>المستوى</span><div class="chips" data-k="lv">${['سهل', 'متوسط', 'صعب'].map((l, i) => `<button class="chip" data-v="${i}">${l}</button>`).join('')}</div></div>
      </div>
      <button class="btn wide" id="startBtn" hidden>يلا نبدأ</button>
      <p class="note" id="lobbyNote"></p>
    </section>`, (sc) => {
      M.land($('.code', sc)); M.land($$('.card', sc)[1], { delay: 90 });
      $('#shareBtn').onclick = async () => {
        const text = `تعال العب معي «حَبْكَة» · رمز الغرفة ${code}`;
        try { if (navigator.share) await navigator.share({ title: 'حَبْكَة', text, url }); else { await navigator.clipboard.writeText(text + '\n' + url); toast('انتسخ رابط الدعوة'); } } catch { /* أُلغي */ }
      };
      $('#leaveBtn').onclick = () => confirmBox(isHost() ? 'تطلع وتقفل الغرفة على الكل؟' : 'تطلع من الغرفة؟', leave);
      sc.addEventListener('click', (e) => {
        const b = e.target.closest('.chip'); if (!b || !isHost()) return;
        const k = b.parentElement.dataset.k, v = b.dataset.v, s = R.s; let val;
        if (k === 'R' || k === 'dl' || k === 'dbl') val = +v;
        else if (k === 'cats') { const cur = s.cats.split(','); val = cur.includes(v) ? cur.filter((x) => x !== v) : cur.concat(v); if (!val.length) return; val = val.join(','); }
        else { const cur = s.lv.split(''); val = cur.includes(v) ? cur.filter((x) => x !== v) : cur.concat(v).sort(); if (!val.length) return; val = val.join(''); }
        S.tongue(0, 0.2); M.pop(b, 1.06);
        N.update(code + '/s', { [k]: val });
        ls.set('habka-set', Object.assign(ls.get('habka-set', {}), { [k]: k === 'cats' ? val.split(',') : val }));
      });
      $('#startBtn').onclick = () => { if (active().length < 2) return; S.whoosh(true); nextRound(); };
    });
  }

  // =========================================================
  // ٢) اختيار الفئة
  // =========================================================
  function roundBanner() { M.banner(`<span class="mb-k">الجولة</span><b>${isDouble() ? 'الأخيرة ×٢' : `${ar(shownRound())} / ${ar(R.s.R)}`}</b>`, { hold: 450 }); S.whoosh(true); }
  function catScene() {
    const ch = P(R.s.ch), mine = R.s.ch === me.id, cc = (R.s.cc || '').split(',').filter((id) => HCATS.some((c) => c.id === id));
    roundBanner();
    swap(`<section class="scene" data-scene="cat">
      <div class="center" style="display:grid;"><span class="kicker">فئة السؤال</span>
        <h2>${mine ? 'الدور عليك، اختر الفئة' : `${esc(ch.n)} يختار الفئة…`}</h2></div>
      <div class="timer" data-dur="12"><div class="track"><div class="fill"></div></div><span class="sec"></span></div>
      <div class="cats">${cc.map((id, i) => `<button class="cat-card" data-cat="${esc(id)}" ${mine ? '' : 'disabled'}><i>${ar(i + 1)}</i><span>${esc(catName(id))}</span></button>`).join('')}</div>
    </section>`, (sc) => {
      M.word($('h2', sc)); M.stagger($$('.cat-card', sc), M.land, { y: 50, scale: 0.7 });
      sc.addEventListener('click', (e) => {
        const b = e.target.closest('.cat-card'); if (!b || !mine || sc.dataset.sent) return;
        sc.dataset.sent = '1'; b.classList.add('picked'); S.drop(); M.pop(b, 1.04);
        N.set(`${code}/pk/${rnd()}`, b.dataset.cat).catch(() => {});
      });
    });
  }

  // =========================================================
  // ٣) كتابة التمويه
  // =========================================================
  const qCard = (mini) => `<div class="card q ${mini ? 'mini' : 'stitched'}"><span class="cat">${esc(R.s.cat || '')}</span><p id="qText">${esc(R.s.q || '')}</p>${!mini && R.s.hw ? `<span class="hint">تلميح: الجواب ${wordsLabel(R.s.hw)}</span>` : ''}</div>`;
  const wordsLabel = (n) => (n === 1 ? 'كلمة واحدة' : n === 2 ? 'كلمتان' : `${ar(n)} كلمات`);
  const timerHTML = (dur) => `<div class="timer" data-dur="${dur}"><div class="track"><div class="fill"></div></div><span class="sec"></span></div>`;
  function writeScene() {
    if (!(R.s.cc)) roundBanner();
    swap(`<section class="scene" data-scene="write">
      ${qCard(false)}
      ${timerHTML(R.s.dl)}
      <div id="writeBox"></div>
    </section>`, (sc) => { M.land($('.q', sc)); M.words($('#qText', sc)); M.row($('.timer', sc), 120); });
  }
  function writeBox() {
    const box = $('#writeBox'); if (!box) return;
    const mine = R.a && R.a[rnd()] && R.a[rnd()][me.id];
    const x = (R.x && R.x[rnd()] && R.x[rnd()][me.id]) || 0;
    const want = mine ? 'wait' : 'form';
    if (box.dataset.mode !== want) {
      box.dataset.mode = want;
      if (mine) {
        box.innerHTML = `<div class="card wait ok"><div class="spool"></div><b>تمويهك محبوك ✓</b><span class="muted">«${esc(mine)}»</span><span class="muted">ننتظر الباقين…</span></div>`;
      } else {
        box.innerHTML = `<form class="scene" id="fakeForm" autocomplete="off" novalidate>
          <input class="field" id="fakeIn" maxlength="40" placeholder="اكتب إجابة مضللة تبدو صحيحة" enterkeyhint="send">
          <p class="err" id="fakeErr"></p>
          <button class="btn wide" type="submit">احبكها</button></form>`;
        $('#fakeForm').onsubmit = (e) => {
          e.preventDefault();
          const v = $('#fakeIn').value.trim().replace(/\s+/g, ' ').slice(0, 40);
          if (!v) { $('#fakeErr').textContent = 'اكتب تمويهك أول'; M.shake($('#fakeIn')); return; }
          S.drop(); $('#fakeErr').textContent = '';
          N.set(`${code}/a/${rnd()}/${me.id}`, v).catch(() => {});
        };
        setTimeout(() => { const i = $('#fakeIn'); if (i && matchMedia('(min-width:700px)').matches) i.focus(); }, 300);
      }
      M.land(box.firstElementChild, { y: 40, scale: 0.85, delay: box.dataset.once ? 0 : 180 });
      box.dataset.once = '1';
      if (mine) { const r = box.getBoundingClientRect(); M.ring(r.left + r.width / 2, r.top + 50, 'var(--ok)', 150); }
    }
    if (!mine && x && x !== lastX) { lastX = x; const er = $('#fakeErr'); if (er) { er.textContent = 'هذي الإجابة الصحيحة نفسها! احبك غيرها'; M.shake($('#fakeIn')); S.sigh(); } }
  }

  // =========================================================
  // ٤) التصويت
  // =========================================================
  function voteScene() {
    const opts = list(R.o && R.o[rnd()]);
    const mineT = norm(R.a && R.a[rnd()] && R.a[rnd()][me.id]);
    swap(`<section class="scene" data-scene="vote">
      ${qCard(true)}
      ${timerHTML(R.s.vt || 20)}
      <span class="kicker">وين الصحيحة؟</span>
      <div class="opts" id="opts">${opts.map((t, i) => { const m = mineT && norm(t) === mineT; return `<button class="opt${m ? ' mine' : ''}" data-i="${i}" ${m ? 'aria-disabled="true"' : ''}><span class="tx">${esc(t)}</span></button>`; }).join('')}</div>
    </section>`, (sc) => {
      M.row($('.q', sc)); M.stagger($$('.opt', sc), M.land, { y: 46, scale: 0.72, dur: 560 }); S.gust();
      $('#opts').addEventListener('click', (e) => {
        const b = e.target.closest('.opt'); if (!b || b.getAttribute('aria-disabled') === 'true' || myVote != null) return;
        myVote = +b.dataset.i; lockVote(b, e);
        N.set(`${code}/v/${rnd()}/${me.id}`, myVote).catch(() => {});
      });
    });
  }
  function lockVote(b, e) {
    b.classList.add('chosen'); $('#opts').classList.add('locked');
    $$('.opt').forEach((o) => o.setAttribute('aria-disabled', 'true'));
    M.pop(b, 1.05); S.drop(520, 0, 0.26);
    const r = b.getBoundingClientRect();
    M.ring(e && e.clientX ? e.clientX : r.left + r.width / 2, e && e.clientY ? e.clientY : r.top + r.height / 2, 'var(--gold)', 170);
  }

  // =========================================================
  // ٥) الكشف والنقاط
  // =========================================================
  function revealScene() {
    const opts = list(R.o && R.o[rnd()]);
    const mv = R.v && R.v[rnd()] ? R.v[rnd()][me.id] : null;
    swap(`<section class="scene" data-scene="reveal">
      ${qCard(true)}
      <span class="kicker">فكّ الحبكة</span>
      <div class="opts locked" id="opts">${opts.map((t, i) => `<div class="opt${mv === i ? ' chosen' : ''}" data-i="${i}" aria-disabled="true"><span class="tx">${esc(t)}</span><div class="meta"></div></div>`).join('')}</div>
      <div id="after" class="scene"></div>
    </section>`, (sc) => { sc.addEventListener('click', () => { fast = true; }); });
  }
  const whoChip = (p, mood) => `<span class="who" style="--c:${p.c}"><i>${K.svg(p.av, mood)}</i>${esc(p.n)}</span>`;
  async function playReveal() {
    const r = rnd(), run = phaseKey, k = R.k[r], votes = (R.v && R.v[r]) || {}, d = k.d || {}, w = k.w || {};
    const alive = () => run === phaseKey && $('#opts');
    const mul = k.m || 1;
    const wait = (ms) => sleep(fast ? 40 : ms);
    const by = {}; Object.entries(votes).forEach(([pid, i]) => { (by[i] = by[i] || []).push(pid); });
    const cards = $$('#opts .opt');
    const stampOn = (c, text) => { const s = document.createElement('b'); s.className = 'stamp'; s.textContent = text; c.appendChild(s); M.stamp(s); };
    const fill = (c, i, label) => {
      const authors = (w[i] || '').split(',').filter(Boolean).map(P), fooled = (by[i] || []).map(P);
      const meta = $('.meta', c);
      meta.innerHTML = (label ? `<span>${label}</span>` : '') + authors.map((p) => whoChip(p, fooled.length ? 2 : 5)).join('') + (fooled.length ? `<span>${i === k.t ? 'صادها:' : 'انخدع:'}</span>` + fooled.map((p) => whoChip(p, i === k.t ? 6 : 4)).join('') : '');
      M.stagger($$('.who', meta), M.land, { y: 16, scale: 0.5, dur: 420 });
      return { authors, fooled };
    };
    await wait(650);
    // التمويهات اللي خدعت أحدًا: من الأقل للأكثر
    const fakes = cards.map((c, i) => i).filter((i) => i !== k.t && (by[i] || []).length).sort((a, b) => by[a].length - by[b].length);
    for (const i of fakes) {
      if (!alive()) return;
      const c = cards[i]; c.classList.add('is-fake'); stampOn(c, 'تمويه');
      const { authors, fooled } = fill(c, i, authors0(w[i]) ? 'حبكها:' : 'تمويه من اللعبة');
      M.shake(c); S.sigh();
      const rc = c.getBoundingClientRect();
      if (authors.length) M.float(rc.left + rc.width / 2, rc.top + 10, '+' + ar(mul * fooled.filter((f) => !authors.some((a) => a.id === f.id)).length), 'var(--lie)');
      await wait(1150);
    }
    if (!alive()) return;
    // التمويهات اللي ما انخدع بها أحد: تنكشف كلها مرة واحدة وتخفت
    cards.forEach((c, i) => { if (i !== k.t && !(by[i] || []).length) { c.classList.add('is-dim'); fill(c, i, authors0(w[i]) ? 'حبكها:' : 'تمويه من اللعبة'); } });
    await wait(500);
    if (!alive()) return;
    // الحقيقة
    const tc = cards[k.t];
    if (tc) {
      tc.classList.remove('is-dim'); tc.classList.add('is-true'); stampOn(tc, 'الصحيحة');
      const { fooled } = fill(tc, k.t, fooled0(by[k.t]) ? '' : 'ما صادها أحد!');
      const rc = tc.getBoundingClientRect(), x = rc.left + rc.width / 2, y = rc.top + rc.height / 2;
      M.pop(tc, 1.06); M.ring(x, y, 'var(--gold)', 220); M.sparks(x, y, ['#F5B83D', '#fff', '#FFD27A', '#2FBF9B'], 18, 110);
      if (fooled.length) M.float(x, rc.top + 10, '+' + ar(2 * mul)); S.right();
    }
    await wait(900);
    if (!alive()) return;
    // حصيلتي + الترتيب
    const mine = d[me.id] || 0, mv = votes[me.id], got = mv === k.t, tricked = Object.values(by).length && Object.entries(by).filter(([i]) => (w[i] || '').split(',').includes(me.id)).reduce((n, [, a]) => n + a.filter((p) => p !== me.id).length, 0);
    const lines = [];
    if (got) lines.push('صدتها! ' + plus(2 * mul));
    else if (mv != null) { const au = (w[mv] || '').split(',').filter(Boolean).map((id) => P(id).n); lines.push(au.length ? `انخدعت بحبكة ${au.join(' و')}` : 'انخدعت بتمويه اللعبة'); }
    else lines.push('ما صوّتت هالجولة');
    if (tricked) lines.push(`وخدعت ${ar(tricked)}! ${plus(tricked * mul)}`);
    const after = $('#after');
    after.innerHTML = `<div class="verdict ${mine ? 'good' : 'bad'}">${lines.map(esc).join('<br>')}</div>
      <span class="kicker">الترتيب</span><div class="board" id="board"></div>
      ${isHost() ? `<button class="btn wide" id="nextBtn">${shownRound() >= R.s.R ? 'النتيجة النهائية' : 'الجولة الجاية'}</button>` : '<p class="note">ننتظر المشرف يكمّل…</p>'}`;
    M.land($('.verdict', after)); if (mine) S.chirp(0.1);
    board($('#board'), d, true);
    const nb = $('#nextBtn'); if (nb) { M.land(nb, { delay: 300 }); nb.onclick = () => { nb.disabled = true; S.whoosh(true); nextRound(); }; }
    // الوجوه تتبع النتيجة: من كسب يضحك، ومن انخدع ينصدم
    players().forEach((p) => { if (d[p.id]) moods[p.id] = 6; else if (votes[p.id] != null) moods[p.id] = 4; });
    syncPlayers(strip, { score: true });
  }
  const authors0 = (s) => !!(s && s.length);
  const fooled0 = (a) => !!(a && a.length);

  // لوحة الترتيب: تُرسم بترتيب ما قبل الجولة، تعدّ النقاط، ثم تعيد ترتيب نفسها (FLIP)
  function board(box, d, animate) {
    const sc = R.sc || {};
    const rows = players().map((p) => ({ p, now: sc[p.id] || 0, was: (sc[p.id] || 0) - ((d && d[p.id]) || 0), dl: (d && d[p.id]) || 0 }));
    const html = (x, i) => `<div class="brow${x.p.id === me.id ? ' me' : ''}" data-pid="${x.p.id}" style="--c:${x.p.c}"><span class="rk">${ar(i + 1)}</span><i>${K.svg(x.p.av)}</i><span class="nm">${esc(x.p.n)}</span>${x.dl ? `<span class="dl">+${ar(x.dl)}</span>` : ''}<span class="pt">${ar(animate ? x.was : x.now)}</span></div>`;
    const sorted = (key) => [...rows].sort((a, b) => b[key] - a[key] || a.p.j - b.p.j);
    box.innerHTML = sorted(animate ? 'was' : 'now').map(html).join('');
    M.stagger($$('.brow', box), M.row);
    if (!animate) { const f = $('.brow', box); if (f) f.classList.add('first'); return; }
    setTimeout(() => {
      if (!box.isConnected) return;
      rows.forEach((x) => { const el = box.querySelector(`[data-pid="${x.p.id}"] .pt`); if (el && x.dl) { M.countUp(el, x.was, x.now, ar, 600); M.pop(el.previousElementSibling, 1.2); } });
      setTimeout(() => {
        if (!box.isConnected) return;
        M.flip($$('.brow', box), () => { sorted('now').forEach((x, i) => { const el = box.querySelector(`[data-pid="${x.p.id}"]`); box.appendChild(el); $('.rk', el).textContent = ar(i + 1); el.classList.toggle('first', i === 0); }); });
      }, 650);
    }, 520);
  }

  // =========================================================
  // ٦) النهاية
  // =========================================================
  function endScene() {
    const sc = R.sc || {};
    const rank = players().map((p) => Object.assign({ pts: sc[p.id] || 0 }, p)).sort((a, b) => b.pts - a.pts || a.j - b.j);
    const top = rank.slice(0, 3), order = [top[1], top[0], top[2]].filter(Boolean);
    const tie = top[1] && top[1].pts === top[0].pts;
    $('#roomChip').textContent = 'انتهت الجلسة';
    swap(`<section class="scene center" data-scene="end">
      <span class="kicker">${tie ? 'تعادل على القمة' : 'أحبك الحابكين'}</span>
      <h2 class="win-name">${esc(tie ? rank.filter((x) => x.pts === top[0].pts).map((x) => x.n).join(' و') : top[0].n)}</h2>
      <div class="podium">${order.map((p) => { const i = top.indexOf(p) + 1; return `<div class="pod p${i}" style="--c:${p.c}"><div class="pl${p.id === me.id ? ' me' : ''}"><div class="bt"><span>${K.svg(p.av, i === 1 ? 6 : i === 2 ? 1 : 0)}</span></div><span class="nm">${esc(p.n)}</span></div><div class="bar">${ar(p.pts)}</div></div>`; }).join('')}</div>
      <div class="board" id="board" style="width:100%;"></div>
      <div class="row" style="width:100%;">${isHost() ? '<button class="btn" id="againBtn">جلسة جديدة بنفس اللاعبين</button>' : ''}<button class="btn ghost" id="leaveBtn">اخرج</button></div>
      ${isHost() ? '<p class="note">الجلسة الجديدة تكمّل بأسئلة ما طلعت لكم.</p>' : ''}
    </section>`, (s) => {
      const enter = (r) => {
      M.word($('.win-name', s));
      $$('.pod', s).forEach((pod) => {
        const i = +pod.className.match(/p(\d)/)[1], delay = [0, 520, 260, 0][i];
        M.anim($('.bar', pod), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 620, delay, easing: M.E.spring });
        M.land($('.pl', pod), { delay: delay + 260, y: 40, scale: 0.3 });
      });
      board($('#board'), null, false);
      setTimeout(() => { if (phaseKey.startsWith('end')) { M.confetti($('#confetti')); if (r !== 'done') S.winner(); } }, r === 'done' ? 100 : 700);
      };
      // التتويج مرة لكل جلسة: من يحدّث الصفحة بعده يرى النتيجة مباشرة
      const mark = `${code}-${R.s.g || 0}-${R.s.r || 0}`, seen = ss.get('habka-fin', '') === mark;
      if (window.AtharFinale && !seen && rank.length > 1 && top[0].pts > 0) {
        ss.set('habka-fin', mark);
        const place = (p) => 1 + rank.filter((x) => x.pts > p.pts).length;
        AtharFinale.play({ list: rank.map((p) => ({ id: p.id, name: p.n, color: p.c, place: place(p), text: `${ar(p.pts)} ${p.pts > 2 && p.pts < 11 ? 'نقاط' : 'نقطة'}`, art: (m) => K.svg(p.av, m) })), me: me.id, seed: mark, again: '#leaveBtn', cls: 'ghost' }).then((r) => { if (s.isConnected && phaseKey.startsWith('end')) enter(r); });
      } else enter();
      $('#leaveBtn').onclick = () => confirmBox('تطلع من الغرفة؟', leave);
      const ab = $('#againBtn');
      if (ab) ab.onclick = async () => { ab.disabled = true; await N.remove(code + '/sc'); await N.update(code + '/s', { ph: 'lobby', g: +R.s.r, q: null, cat: null, cc: null, ch: null }); };
    });
  }

  // =========================================================
  // تحديثات خفيفة داخل المشهد نفسه
  // =========================================================
  function patch() {
    if (!R || !R.s) return;
    const ph = R.s.ph, r = rnd();
    if (ph === 'lobby') {
      const n = players().length, host = isHost();
      syncPlayers($('#lobbyPl'));
      const pc = $('#plCount'); if (pc) pc.textContent = `اللاعبون (${ar(n)})`;
      $$('.chips').forEach((box) => {
        const k = box.dataset.k, v = String(R.s[k] == null ? '' : R.s[k]);
        const on = (x) => (k === 'cats' ? v.split(',').includes(x) : k === 'lv' ? v.includes(x) : v === x);
        $$('.chip', box).forEach((b) => { b.setAttribute('aria-pressed', String(on(b.dataset.v))); b.disabled = !host; });
      });
      const sb = $('#startBtn'); if (sb) { sb.hidden = !host; sb.disabled = active().length < 2; sb.textContent = active().length < 2 ? 'ننتظر لاعبًا ثانيًا…' : 'يلا نبدأ'; }
      const nt = $('#lobbyNote'); if (nt) nt.textContent = R.s.demo ? 'تجربة على هذا الجهاز: تلعب ضد ثلاثة لاعبين آليين.' : host ? 'أنت المشرف: اضبط الإعدادات وابدأ لما يكتمل العدد.' : `ننتظر ${P(R.s.host).n} يبدأ اللعب…`;
      return;
    }
    if (ph === 'end') return;
    const st = ph === 'write' ? (id) => !!(R.a && R.a[r] && R.a[r][id]) : ph === 'vote' ? (id) => !!(R.v && R.v[r] && R.v[r][id] != null) : null;
    syncPlayers(strip, { score: true, status: st });
    if (ph === 'cat') { const pk = R.pk && R.pk[r]; if (pk) $$('.cat-card').forEach((b) => b.classList.toggle('picked', b.dataset.cat === pk)); }
    if (ph === 'write') writeBox();
    if (ph === 'vote' && myVote == null && R.v && R.v[r] && R.v[r][me.id] != null) { myVote = R.v[r][me.id]; const b = $(`.opt[data-i="${myVote}"]`); if (b) lockVote(b); }
    if (ph === 'reveal' && revealRun !== phaseKey && R.k && R.k[r] && $('[data-scene="reveal"]')) { revealRun = phaseKey; playReveal(); }
  }

  // ---------- المؤقت: خيط ينسلّ، وآخر خمس ثوانٍ تحمرّ وتنبض ----------
  function tickLoop() {
    const t = $('.timer');
    if (t && R && R.s && R.s.at) {
      const dur = +t.dataset.dur, left = Math.max(0, dur - (now() - R.s.at) / 1000), sec = Math.ceil(left);
      t.style.setProperty('--p', Math.min(1, left / dur).toFixed(4));
      const hot = left <= 5 && R.s.ph !== 'cat';
      t.classList.toggle('hot', hot);
      if (sec !== lastTick) { lastTick = sec; $('.sec', t).textContent = ar(sec); if (hot && sec > 0) S.tongue(0, 0.22); }
    }
    requestAnimationFrame(tickLoop);
  }

  // =========================================================
  // منطق المشرف
  // =========================================================
  const saveH = () => ss.set('habka-h-' + code, H);
  async function guard(fn) { if (busy) return; busy = true; try { await fn(); } catch (e) { console.warn('[habka]', e && e.message); } finally { busy = false; } }

  function nextRound() {
    return guard(async () => {
      const r = +R.s.r + 1, g = R.s.g || 0;
      if (r - g > R.s.R) { await N.update(code + '/s', { ph: 'end', at: N.TS }); return; }
      const cats = R.s.cats.split(',').filter((id) => HCATS.some((c) => c.id === id));
      if (cats.length <= 1) { await startWrite(String(r), cats[0] || (HCATS[0] && HCATS[0].id), true); return; }
      const order = active(), ch = order[(r - g - 1) % order.length];
      await N.update(code + '/s', { ph: 'cat', r: String(r), cc: (cats.includes('hbk') ? ['hbk'].concat(shuffle(cats.filter((x) => x !== 'hbk')).slice(0, 2)) : shuffle(cats).slice(0, 3)).join(','), ch: ch.id, at: N.TS, q: null, cat: null });
    });
  }
  async function startWrite(r, catId, direct, g) {
    const lv = R.s.lv.split('').map(Number);
    let q = (catId === 'hbk' && WEIRD.length ? nextWeird() : Q.next({ cats: [catId], levels: lv }, { filter: OKQ })) || Q.next({ cats: HCATS.map((c) => c.id), levels: [0, 1, 2] }, { filter: OKQ });
    if (!q) { toast('ما لقينا أسئلة مناسبة'); return; }
    const c = HCATS.find((x) => x.id === catId);
    const pool = c ? shuffle(c.q.filter(OKQ)).slice(0, 12).map((x) => x[4][x[5]]).filter((t) => norm(t) !== norm(q.answer)) : [];
    H = { r, answer: q.answer, decoys: q.opts.filter((_, i) => i !== q.correct), pool, owners: null, t: -1 };
    saveH();
    await N.update(code + '/s', Object.assign({ ph: 'write', r, q: q.q, cat: catName(catId), hw: String(q.answer).trim().split(/\s+/).length, at: N.TS }, direct ? { cc: null, ch: null } : {}, g == null ? {} : { g }));
    runBots('write');
  }
  async function startVote() {
    const r = rnd(), ans = (R.a && R.a[r]) || {}, groups = new Map(), tn = norm(H.answer);
    Object.entries(ans).forEach(([pid, t]) => { const n = norm(t); if (!n || n === tn) return; if (!groups.has(n)) groups.set(n, { t, own: [] }); groups.get(n).own.push(pid); });
    let o = [{ t: H.answer, true: true, own: [] }, ...groups.values()];
    // تمويهات اللعبة تكمّل الخيارات إلى أربعة على الأقل
    for (const d of shuffle(H.decoys)) { if (o.length >= 4) break; if (!o.some((x) => norm(x.t) === norm(d))) o.push({ t: d, own: [] }); }
    o = shuffle(o);
    H.owners = o.map((x) => x.own); H.t = o.findIndex((x) => x.true); saveH();
    await N.update(code, { [`o/${r}`]: o.map((x) => String(x.t).slice(0, 60)), 's/ph': 'vote', 's/at': N.TS });
    runBots('vote');
  }
  async function startReveal() {
    const r = rnd(), votes = (R.v && R.v[r]) || {}, d = {}, w = {};
    const m = isDouble() ? 2 : 1;
    H.owners.forEach((own, i) => { if (own.length) w[i] = own.join(','); });
    Object.entries(votes).forEach(([pid, i]) => {
      if (i === H.t) d[pid] = (d[pid] || 0) + 2 * m;
      else (H.owners[i] || []).forEach((o) => { if (o !== pid) d[o] = (d[o] || 0) + m; });
    });
    const sc = Object.assign({}, R.sc || {});
    Object.keys(d).forEach((pid) => { sc[pid] = (sc[pid] || 0) + d[pid]; });
    await N.update(code, Object.assign({ [`k/${r}`]: { t: H.t, w, d, m }, 's/ph': 'reveal', 's/at': N.TS }, Object.keys(sc).length ? { sc } : {}));
  }

  // المشرف انقطع: أول لاعب متصل يستلم مكانه
  let hostGone = 0;
  function takeOver() {
    const h = R && R.s && R.p && R.p[R.s.host]; if (!R || !R.s || (h && h.on !== false)) { hostGone = 0; return; }
    hostGone = hostGone || Date.now(); const i = active().filter((p) => !p.b).findIndex((p) => p.id === me.id);
    if (i >= 0 && Date.now() - hostGone > 8000 + i * 2500) { hostGone = Date.now(); N.set(code + '/s/host', me.id).then(() => toast('المشرف طلع، وصرت أنت المشرف')).catch(() => {}); }
  }
  function hostTick() {
    if (code && R && !isHost()) return takeOver();
    if (!isHost() || busy || !R || !R.s) return;
    const s = R.s, r = rnd(), el = s.at ? now() - s.at : 0, act = active();
    // الإجابة ضاعت مع جهاز المشرف: نعيد الجولة بسؤال جديد وبنفس رقمها
    if ((s.ph === 'write' && (!H || H.r !== r)) || (s.ph === 'vote' && (!H || H.r !== r || !H.owners))) { guard(() => startWrite(String(+r + 1), pick(s.cats.split(',')), true, (s.g || 0) + 1)); return; }
    if (s.ph === 'cat') {
      const cc = (s.cc || '').split(','), pk = R.pk && R.pk[r], ch = P(s.ch);
      if ((pk && cc.includes(pk)) || el > 12000 || ch.on === false || (ch.b && el > 1800)) guard(() => startWrite(r, pk && cc.includes(pk) ? pk : pick(cc)));
    } else if (s.ph === 'write') {
      if (!H || H.r !== r) return;
      const ans = (R.a && R.a[r]) || {}, tn = norm(H.answer);
      // من كتب الصحيحة نفسها يُطلب منه غيرها
      const hit = Object.entries(ans).find(([, t]) => norm(t) === tn);
      if (hit) { guard(async () => { await N.set(`${code}/x/${r}/${hit[0]}`, ((R.x && R.x[r] && R.x[r][hit[0]]) || 0) + 1); await N.remove(`${code}/a/${r}/${hit[0]}`); }); return; }
      if ((el > 1200 && act.length && act.every((p) => ans[p.id])) || el > s.dl * 1000 + 700) guard(startVote);
    } else if (s.ph === 'vote') {
      if (!H || H.r !== r || !H.owners) return;
      const v = (R.v && R.v[r]) || {};
      if ((el > 800 && act.length && act.every((p) => v[p.id] != null)) || el > (s.vt || 20) * 1000 + 700) guard(startReveal);
    }
  }

  // ---------- اللاعبون الآليون (وضع التجربة فقط، يحرّكهم جهاز المشرف) ----------
  function runBots(ph) {
    if (!R.s.demo) return;
    botTimers.forEach(clearTimeout); botTimers = [];
    const r = rnd(), bots = players().filter((p) => p.b);
    const later = (ms, fn) => botTimers.push(setTimeout(() => { if (code && R && rnd() === r && R.s.ph === ph) fn(); }, ms));
    bots.forEach((b, bi) => {
      if (ph === 'write') {
        const t = H.decoys[bi] || (H.pool && H.pool[bi]) || pick(H.decoys); // تمويه الآلي من بدائل السؤال نفسه حتى يكون مقنعًا
        later(2500 + Math.random() * 5000, () => N.set(`${code}/a/${r}/${b.id}`, t));
        // واحد من الآليين «يطلع من اللعبة» شوي في الجولة الثانية حتى تشوفون شكله
        if (bi === 1 && shownRound() === 2) { later(1500, () => N.update(`${code}/p/${b.id}`, { aw: (b.aw || 0) + 1, awn: true })); botTimers.push(setTimeout(() => code && N.update(`${code}/p/${b.id}`, { awn: false }), 7000)); }
      } else {
        later(1800 + Math.random() * 4200, () => {
          const o = list(R.o && R.o[r]), mine = norm(R.a && R.a[r] && R.a[r][b.id]);
          const ok = o.map((_, i) => i).filter((i) => norm(o[i]) !== mine);
          N.set(`${code}/v/${r}/${b.id}`, Math.random() < 0.42 && ok.includes(H.t) ? H.t : pick(ok));
        });
      }
    });
  }

  // =========================================================
  // الخروج من التطبيق أثناء اللعب: يتغير شكل اللاعب عند الجميع
  // =========================================================
  document.addEventListener('visibilitychange', () => {
    if (!code || !R || !R.s || !R.p || !R.p[me.id]) return;
    const playing = ['cat', 'write', 'vote'].includes(R.s.ph);
    if (document.hidden) { if (playing) N.update(`${code}/p/${me.id}`, { aw: (R.p[me.id].aw || 0) + 1, awn: true }); }
    else if (R.p[me.id].awn) N.update(`${code}/p/${me.id}`, { awn: false });
  });

  // =========================================================
  // تشغيل
  // =========================================================
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('athar-habka-theme', t); if (t !== 'habka') localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#1B1030';
  }
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
  setTheme(document.documentElement.dataset.theme);
  const sb = $('#soundBtn');
  sb.setAttribute('aria-pressed', String(!!S.on));
  sb.addEventListener('click', () => sb.setAttribute('aria-pressed', String(S.toggle())));
  N.onStatus((on) => { $('#netDot').dataset.on = String(on); $('#netText').textContent = on ? (N.local ? 'محلي' : 'متصل') : 'يتصل…'; });
  N.offset((o) => { offset = o; });
  setInterval(hostTick, 400);
  requestAnimationFrame(tickLoop);

  const back = ss.get('habka-room', null);
  if (back && me.name) joinRoom(back).catch(() => home()); else home();
})();
