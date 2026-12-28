/* =========================================================
   خبصة | التطبيق: الدخول، غرفة الانتظار، محرّك المراحل، والترتيب
   ========================================================= */
(() => {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q), app = $('#app');
  const q = new URLSearchParams(location.search);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k) { try { return localStorage.getItem('khabsa-' + k); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('khabsa-' + k) : localStorage.setItem('khabsa-' + k, v); } catch { /* تجاهل */ } } };
  // مكاني في هذا التبويب: مفتاح الغرفة أو solo، حتى لا يخرجني تحديث الصفحة
  const tab = { get(k) { try { return sessionStorage.getItem('khabsa-' + k); } catch { return null; } }, set(k, v) { try { v === null ? sessionStorage.removeItem('khabsa-' + k) : sessionStorage.setItem('khabsa-' + k, v); } catch { /* تجاهل */ } } };
  const rnd = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((x) => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join(''); };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // الرمز: 4 حروف عربية للناس، ومفتاح لاتيني للرابط وقاعدة البيانات
  const AR = 'بدرسصطعفقكلمنهوي', EN = 'abcdefghijklmnop';
  const toAr = (k) => [...k].map((c) => AR[EN.indexOf(c)]).join('');
  const toEn = (t) => { const k = [...t.replace(/[\s\u0640\u064B-\u065F]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و')].map((c) => EN[AR.indexOf(c)] || '?').join(''); return /^[a-p]{4}$/.test(k) ? k : null; };
  const newKey = () => { for (;;) { const a = new Uint8Array(4); crypto.getRandomValues(a); const k = [...a].map((x) => EN[x % 16]).join(''); if (!Names.bad(toAr(k))) return k; } };

  let ME = store.get('id'); if (!/^[a-z0-9]{8}$/.test(ME || '')) { ME = rnd(8); store.set('id', ME); }
  const prof = { n: store.get('name') || '', av: Cast.valid(store.get('av2')) ? store.get('av2') : Cast.old(store.get('av')) || Cast.rand() }; // av2 رمز الكراتين، وav ما حفظه الجهاز قبلها

  const MAX = 10;          // أكثر عدد في الغرفة
  let A = null;            // الغرفة الحالية
  let fin = null, pv = null, timers = [], key = '', timeoutFn = null, tick = -1;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const wipe = () => { if (pv) { pv.stop(); pv = null; } if (fin) { fin.stop(); fin = null; } Object.values(Core.list).forEach((g) => g.ui && g.ui.stop && g.ui.stop()); timers.forEach(clearTimeout); timers = []; timeoutFn = null; tick = -1; };

  /* ---------- أدوات الواجهة ---------- */
  const I = {
    on: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9c1.500 1.800 1.500 4.200 0 6M19.500 6.500c3 3.200 3 7.800 0 11"/></svg>',
    off: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>', back: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
  };
  const mute = () => `<button class="ic" data-mute aria-label="${Snd.on ? 'كتم الصوت' : 'تشغيل الصوت'}">${Snd.on ? I.on : I.off}</button>`;
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-mute]'); if (!b) return; Snd.toggle(); document.querySelectorAll('[data-mute]').forEach((m) => { m.outerHTML = mute(); }); if (Snd.on) Snd.play('tap2'); });
  let tt = 0; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2800); };
  function sheet(html, bind, bye) {
    const s = $('#sheet'), old = document.activeElement; s.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; s.hidden = false;
    const close = () => { s.hidden = true; s.innerHTML = ''; if (bye) bye(); if (old && old.isConnected) old.focus({ preventScroll: true }); };
    s.onclick = (e) => { if (e.target === s || e.target.closest('[data-no]')) close(); };
    s.onkeydown = (e) => { if (e.key === 'Escape') close(); };
    const f = $('button', s); if (f) f.focus({ preventScroll: true }); if (bind) bind(s, close); return close;
  }
  const ask = (t, sub, yes, no, fn) => sheet(`<h2>${t}</h2><p>${sub}</p><button class="btn red" data-yes>${yes}</button><button class="btn" data-no>${no}</button>`, (s, close) => { $('[data-yes]', s).onclick = () => { close(); fn(); }; });
  function paint(theme, html, anim = true) {
    wipe(); document.body.dataset.t = theme; { const ph = theme === 'play' && A && A.s && A.s.ph, on = ph === 'play', w = !!ph && !!Core.game(A.s).world; document.body.classList.toggle('bigw', on && w); document.body.classList.toggle('full', !!ph && !(on && w)); document.body.classList.toggle('demo', ph === 'demo'); document.body.classList.toggle('vsw', on && w && !!live()); if (theme === 'play') W3.shot = null; }
    { const o = $('#world .shot'), on = A && A.s && /^(show|board)$/.test(A.s.ph) && W3.shot; if (o) o.remove(); if (on) { on.className = 'shot'; $('#world').append(on); } document.body.classList.toggle('shotbg', !!on); } app.innerHTML = html; app.className = '';
    document.body.classList.toggle('lock', !!(A && A.s && A.s.ph !== 'lobby') || theme === 'play' || theme === 'end'); // من الشرح إلى النهاية
    unzoom();
    if (anim) { void app.offsetWidth; app.className = 'in'; }
    const m = $('meta[name=theme-color]'); if (m) m.content = { last: '#17352B' }[theme] || '#86D160';
  }

  /* ---------- الشرح المتحرك: كل لعبة تأتي بشرحها (demo) وقواعدها (RULES) ---------- */
  const PTS = `<li>النقاط كل جولة: 5 ثم 3 ثم 2، والبقية 1</li><li>قبل الأخيرة نلمّ الشمل: البعيد عن الأول يأخذ دفعة بسيطة، ${Core.LIFT} نقاط كحد أقصى</li><li>الأخيرة نقاطها مضاعفة: 10 ثم 6 ثم 4</li>`;
  const games = () => Object.values(Core.list).filter((g) => !g.world), worlds = () => Object.values(Core.list).filter((g) => g.world), listOf = (l) => l.map((g) => g.id).join(',');
  // ثلاثة أوضاع: الألعاب السريعة، وكل لعبة كبيرة لحالها
  const modeOf = (gs) => { const g = Core.list[Core.names(gs)[0]]; return g && g.world ? g.id : 'quick'; }, ROUNDS = { quick: [3, 5, 10], w: [2, 3, 5], turn: [2, 4, 6] };
  // gs = الألعاب + الإضافات: five خمس عشوائية، وvs فريقان. في «حبشة» و«ثلج مويه» يتبادل الفريقان الدور، فالجولات زوجية
  const packGs = (l, m, five, vs) => [five ? 'five' : withMaps(l, m), vs && 'vs'].filter(Boolean).join(','), turny = (id, vs) => !!(vs && Core.list[id] && Core.list[id].vs && Core.list[id].vs.turn), roundsOf = (md, vs) => (md === 'quick' ? ROUNDS.quick : turny(md, vs) ? ROUNDS.turn : ROUNDS.w);
  const vsRow = (v) => `<div class="modes two vsr" role="group" aria-label="كيف نتنافس">${[[0, 'كل واحد لحاله', '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 17l8 7 8-15 8 15 8-7-4 22H12z" fill="#F7C94B" stroke="#2B2118" stroke-width="3.500" stroke-linejoin="round"/></svg>'], [1, 'تحدّي فريقين', Cast.badge(0) + Cast.badge(1)]].map(([k, n, ic]) => `<button data-vs="${k}" aria-pressed="${!!k === !!v}"><span class="ics">${ic}</span>${n}</button>`).join('')}</div>`;
  const DICE = '<svg viewBox="0 0 96 48" aria-hidden="true"><g stroke="#2B2118" stroke-width="3.500" stroke-linejoin="round"><path d="M8 14l20-6 8 26-20 6z" fill="#6FB1E0"/><path d="M60 8l20 6-8 26-20-6z" fill="#F0705A"/><path d="M36 5h24v34H36z" fill="#F7C94B"/></g><path d="M43 17q1-6 6-5t3 7q-4 2-4 6M48 31v1" fill="none" stroke="#2B2118" stroke-width="3.500" stroke-linecap="round"/></svg>';
  // صورة كل لعبة من مشهدها نفسه (img/games)
  const pic = (id) => `<img src="img/games/${id}.webp" alt="" width="400" height="250" loading="lazy" decoding="async" draggable="false">`, NEW = ['wagha', 'pin', 'half', 'stack'];
  const card = (g, attr, on) => `<button class="gc" ${attr}="${g.id}"${on === undefined ? '' : ` aria-pressed="${on}"`}>${pic(g.id)}${NEW.includes(g.id) ? '<i>جديدة</i>' : ''}<b>${g.name}</b></button>`;
  const modes = (m) => `<div class="modes" role="group" aria-label="نوع اللعب">${[['quick', 'سريعة'], ...worlds().map((g) => [g.id, g.name])].map(([k, n]) => `<button data-mode="${k}" aria-pressed="${m === k}">${k === 'quick' ? pic('race') : pic(k)}<span>${n}</span></button>`).join('')}</div>`;
  // ملاعب القولف: رقم يجمع المختار منها، وصفر = منوّع
  const bits = (m) => Golf.HOLES.map((_, i) => i).filter((i) => Math.floor(m / 2 ** i) % 2), withMaps = (l, m) => l.map((i) => ((i === 'golf' || Core.list[i].world) && m ? i + '.' + m.toString(36) : i)).join(',');
  const mapName = (m) => { const b = bits(m); return !b.length ? 'منوّع' : b.length === 1 ? Golf.HOLES[b[0]].n : `${b.length} ملاعب`; };
  // العالم الكبير له أكثر من مكان: رقم المكان داخل gs مثل «habsha.1»، وصفر = المكان الأول
  const PLACE = { 'مزرعة الدلم': '<path d="M10 58V30l12-12 12 12v28z" fill="#EBC791"/><path d="M22 26v1M17 38h1M26 38h1"/><path d="M62 58V36" stroke="#8A5A33" stroke-width="5"/><path d="M62 34q-16-10-22 2 12-6 22-2 0-16 12-16 2 10-12 16 16-6 24 6-14-6-24-6z" fill="#4E9B47"/><path d="M4 58h88"/>',
    'قرية رجال ألمع': '<path d="M14 58 20 14h26l6 44z" fill="#8A7765"/><path d="M17 44h34M19 30h30" stroke="#FFF3DC" stroke-width="4"/><path d="M29 20h8v6h-8z" fill="#E8593F" stroke-width="2.500"/><path d="M60 58 76 24l16 34z" fill="#7FA56E"/><path d="M4 58h88"/>',
    'ساحة الحصن': '<circle cx="76" cy="16" r="7" fill="#F7C94B"/><path d="M20 58V26l5-5 5 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5 5 5v32z" fill="#D9A66A"/><path d="M8 58V18l5-5 5 5 5-5v45zM73 58V13l5 5 5-5 5 5v40z" fill="#EBC791"/><path d="M41 58V44a7 7 0 0 1 14 0v14z" fill="#8A5A33"/><path d="M4 58h88"/>',
    'مخيّم الفرسان': '<path d="M2 2h92v62H2z" fill="#26356B" stroke="none"/><path d="M78 8a9 9 0 1 0 6 15 8 8 0 0 1-6-15z" fill="#FFF3C9"/><path d="M8 56 26 28l18 28z" fill="#3B322C"/><path d="M22 56l4-14 4 14z" fill="#E8593F" stroke-width="2.500"/><path d="M68 56q-11-6-5-17 2 5 5 5-1-9 5-13 0 8 6 12 5 8-3 13z" fill="#F28A3C"/><path d="M4 58h88"/>',
    'سكن جامعة الإمام': '<path d="M8 58V14h22v44z" fill="#E8C6A2"/><path d="M15 22v6M23 22v6M15 35v6M23 35v6"/><path d="M40 58V40h22v18z" fill="#E6CFA6"/><path d="M70 58V22h9v36z" fill="#FBF6EA"/><path d="M70 22q4.500-11 9 0z" fill="#3E9C93"/><path d="M79 58V46h12v12z" fill="#E6CFA6"/><path d="M4 58h88"/>' };
  const placeRow = (id, v) => { const l = Core.list[id] && Core.list[id].places; return l ? `<div class="modes two" role="group" aria-label="المكان">${l.map((n, i) => `<button data-place="${i}" aria-pressed="${v === i}"><svg viewBox="0 0 96 66" aria-hidden="true">${PLACE[n] || (Places.find((p) => p.NAME === n) || {}).ICON || ''}</svg>${n}</button>`).join('')}</div>` : ''; }, placeName = (s) => { const l = Core.game(s).places; return l ? l[Core.opt(s, s.g)] || l[0] : ''; };
  const optRow = (t, map, five) => `<div class="opts"><button class="gbtn" id="q5" aria-pressed="${!!five}"><span>لعبة سريعة</span><b>5 عشوائية</b></button><button class="gbtn" id="og"><span>الألعاب</span><b>${t}</b></button>${map && !five ? `<button class="gbtn" id="mp"><span>اختر الملعب</span><b>${map}</b></button>` : ''}</div>`;
  function pickMaps(m, done) {
    let l = bits(m); const all = Golf.HOLES.map((h, i) => i).sort((a, b) => (Golf.HOLES[b].th ? 1 : 0) - (Golf.HOLES[a].th ? 1 : 0) || a - b);
    sheet(`<h2>اختر الملعب</h2><p class="sm">اختر ملعبًا أو أكثر، ونلعبها بالترتيب عشوائيًا</p><div class="maps"><button data-m="-1"><b>منوّع</b><small>معالم السعودية أولًا</small></button>${all.map((i) => `<button data-m="${i}">${World.mini(Golf.build(Golf.HOLES[i], 'mini'))}<span>${Golf.HOLES[i].n}</span></button>`).join('')}</div><button class="btn s" data-ok>تم</button>`, (s, close) => {
      const draw = () => s.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.m < 0 ? !l.length : l.includes(+b.dataset.m))); draw();
      s.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { Snd.play('stick', .7); const i = +b.dataset.m; l = i < 0 ? [] : l.includes(i) ? l.filter((y) => y !== i) : l.concat(i); draw(); }; });
      $('[data-ok]', s).onclick = () => { close(); done(l.reduce((a, i) => a + 2 ** i, 0)); };
    });
  }
  const howto = (id) => {
    const gs = [...worlds(), ...games()]; let g = Core.list[id] || Core.list[key.split('|')[0] === 'L' && A && A.s.gs.split(',').length === 1 ? A.s.g : 'golf'];
    sheet(`${gs.length > 1 ? `<div class="chips row1">${gs.map((x) => `<button data-g="${x.id}">${x.name}</button>`).join('')}</div>` : ''}<div id="hd" class="col"></div><details><summary>القواعد كاملة</summary><ul id="ru"></ul></details><div class="row"><button class="btn s grow" data-no>فهمت</button><button class="btn s crm" id="re">أعد الشرح</button></div>`, (s) => {
      const go = () => { const run = Symbol(), hd = $('#hd', s); s._r = run; if (g.ui.stop) g.ui.stop(); s.querySelectorAll('[data-g]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === g.id)); $('#ru', s).innerHTML = g.RULES.map((t) => `<li>${t}</li>`).join('') + (g.vs ? `<li><b>في الفرق:</b> ${g.vs.tip}</li>` : '') + PTS; g.demo(hd, '000k', (ms, f) => setTimeout(() => { if (s._r === run && hd.isConnected) f(); }, ms), '9103'); };
      go(); $('#re', s).onclick = go; s.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => { g = Core.list[b.dataset.g]; go(); }; });
    }, () => Object.values(Core.list).forEach((x) => x.ui.stop && x.ui.stop()));
  };

  // اختيار الألعاب: many = أكثر من لعبة. sel معرّفات مختارة، done(القائمة)
  function pickGames(sel, many, done) {
    let l = sel.slice(); const all = games().map((g) => g.id);
    sheet(`<h2>${many ? 'اختر الألعاب' : 'وش تلعب؟'}</h2>${many ? '' : '<button class="btn s allg" data-g="">كلها وتتبدّل كل جولة</button>'}<div class="gcs">${games().map((g) => card(g, 'data-g', false)).join('')}</div>${many ? '<div class="row"><button class="btn s grow" data-ok>تم</button><button class="btn s crm" data-all>الكل</button></div>' : ''}`, (s, close) => {
      const draw = () => s.querySelectorAll('[data-g]').forEach((b) => b.setAttribute('aria-pressed', many ? l.includes(b.dataset.g) : (l[0] || '') === b.dataset.g)); draw();
      s.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => { Snd.play('stick', .7); const i = b.dataset.g; if (!many) { close(); return done(i ? [i] : []); } l = l.includes(i) ? l.filter((y) => y !== i) : l.concat(i); draw(); }; });
      if (!many) return;
      $('[data-all]', s).onclick = () => { l = l.length === all.length ? [] : all.slice(); draw(); };
      $('[data-ok]', s).onclick = () => { if (!l.length) return toast('خلّ لعبة وحدة على الأقل'); close(); done(all.filter((i) => l.includes(i))); };
    });
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    leaveQuiet(); tab.set('in', null); tab.set('solo', null); key = 'home'; document.body.classList.remove('tv');
    const seat = Net.ready ? store.get('seat') : null, up = document.documentElement.dataset.home;
    const all = [...worlds().sort((a, b) => NEW.includes(b.id) - NEW.includes(a.id)), ...games()];
    paint('home', `<div class="cover" aria-hidden="true"><img src="img/cover.webp" alt="" width="1500" height="982" fetchpriority="high" draggable="false"><svg viewBox="0 0 400 46" preserveAspectRatio="none"><path d="M-6 30Q60 4 140 20t130 2 136-6v40H-6z" fill="#86D160" stroke="#2B2118" stroke-width="4" vector-effect="non-scaling-stroke"/></svg></div>
      <div class="top"><button class="btn crm s" id="how">كيف نلعب؟</button>${up ? `<a class="lnk up" href="${up}">ألعاب أثَر</a>` : ''}${mute()}</div>
      <div class="sign" role="heading" aria-level="1">خبصة</div><div class="view"></div>
      <div class="shelf-h"><h2>وش نلعب؟</h2><button class="lnk" id="allg">كل الألعاب (${all.length})</button></div>
      <div class="shelf">${all.map((g) => card(g, 'data-card')).join('')}</div>
      <div class="fast"><button data-fast="five"><span class="ics">${DICE}</span><b>لعبة سريعة</b><small>5 ألعاب عشوائية</small></button><button data-fast="vs"><span class="ics">${Cast.badge(0)}${Cast.badge(1)}</span><b>تحدّي فريقين</b><small>${Cast.SIDE[0].n} ضد ${Cast.SIDE[1].n}</small></button></div>
      <div class="col">${seat ? `<button class="btn red" id="ret">ارجع لغرفة ${toAr(seat)}</button>` : ''}
      ${Net.ready ? `<div class="row"><button class="btn grow" id="mk">سوّ غرفة</button><button class="btn crm" id="solo">لحالك</button></div>
      <form class="row" id="jf"><input id="cd" class="grow" aria-label="رمز الغرفة" placeholder="معك رمز؟ 4 أحرف" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="8"><button class="btn red s" style="min-height:54px">ادخل</button></form>` : '<button class="btn" id="solo">يلا نلعب</button><button class="lnk" id="mk" style="align-self:center">اللعب مع أصحابك بالجوالات: قريبًا</button>'}${lowBtn()}</div>`);
    $('#how').onclick = () => howto(); app.querySelectorAll('[data-fast]').forEach((x) => { x.onclick = () => { Snd.play('card'); fast(x.dataset.fast); }; });
    const locked = () => sheet('<h2>الغرف ما انفتحت بعد</h2><p>نجهّزها لكم: كل واحد يدخل من جواله برمز. الحين العب ضد لاعبين آليين.</p><button class="btn" id="go">يلا نلعب</button><button class="lnk" data-no>بعدين</button>', (s, close) => { $('#go', s).onclick = () => { close(); who(null, 'solo'); }; });
    app.querySelectorAll('[data-card]').forEach((x) => { x.onclick = () => { Snd.play('card'); gameSheet(x.dataset.card); }; }); $('#allg').onclick = () => { Snd.play('page', .8); catalog(all); };
    $('#mk').onclick = () => (Net.ready ? who(null, 'make') : locked());
    $('#solo').onclick = () => who(null, 'solo');
    if ($('#jf')) $('#jf').onsubmit = (e) => { e.preventDefault(); const k = toEn($('#cd').value); if (!k) return toast('الرمز 4 أحرف عربية، راجعه'); Net.ready ? who(k, 'join') : locked(); };
    if (seat) $('#ret').onclick = () => rejoin(seat);
  }

  // «رسم خفيف» لجوال يثقل: دقة أقل وبلا ظلال، ويُطبّق من المشهد التالي
  const lowBtn = () => (W3.ok() ? `<button class="gbtn low" data-low role="switch" aria-checked="${W3.low}"><span>رسم خفيف<small>إذا ثقلت اللعبة على جوالك</small></span><b>${W3.low ? 'شغّال' : 'مطفي'}</b></button>` : '');
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-low]'); if (!b) return; W3.low = !W3.low; Snd.play('tap2'); b.outerHTML = lowBtn(); });
  // الدخول السريع من الرئيسية: خمس ألعاب عشوائية، أو تحدي فريقين
  const FAST = { five: ['لعبة سريعة', ['5 ألعاب عشوائية من كل الألعاب، وكل مباراة تطلع لكم غيرها', 'خمس جولات، والأخيرة نقاطها مضاعفة']], vs: ['تحدّي فريقين', [`فريقين: ${Cast.SIDE[0].n} و${Cast.SIDE[1].n}. كل جولة تعطي الفريق الفائز نقطة، والأخيرة نقطتين`, 'كل لعبة تتغيّر للفرق: ما تأذي خويك، ونتيجتك تنحسب لفريقك', '5 ألعاب عشوائية، وتقدر تغيّرها من الغرفة']] };
  function fast(k) {
    sheet(`<div class="shd"><h2>${FAST[k][0]}</h2><button class="ic" data-no aria-label="إغلاق">${I.x}</button></div><div class="fpic">${Core.shuffle(games(), Math.random).slice(0, 5).map((g) => pic(g.id)).join('')}</div><ul class="gs-r">${FAST[k][1].map((t) => `<li>${t}</li>`).join('')}</ul><div class="row">${Net.ready ? '<button class="btn grow" data-room>سوّ غرفة</button>' : ''}<button class="btn ${Net.ready ? 'crm' : 'grow'}" data-solo>لحالك</button></div>`, (s, close) => { $('[data-solo]', s).onclick = () => { close(); who(null, 'solo', k); }; if (Net.ready) $('[data-room]', s).onclick = () => { close(); who(null, 'make', k); }; });
  }

  // كل الألعاب في لوحة واحدة، وكل لعبة تفتح بطاقتها
  function catalog(all) { sheet(`<div class="shd"><h2>كل الألعاب</h2><button class="ic" data-no aria-label="إغلاق">${I.x}</button></div><div class="gcs tall">${all.map((g) => card(g, 'data-card')).join('')}</div>`, (s, close) => { s.querySelectorAll('[data-card]').forEach((x) => { x.onclick = () => { Snd.play('card'); close(); gameSheet(x.dataset.card); }; }); }); }
  function gameSheet(id) {
    const g = Core.list[id]; sheet(`<div class="gs-pic">${pic(id)}<button class="ic" data-no aria-label="إغلاق">${I.x}</button><h2>${g.name}</h2></div>
      <ul class="gs-r">${g.RULES.slice(0, 3).map((t) => `<li>${t}</li>`).join('')}</ul><button class="lnk" data-demo style="align-self:flex-start">شف الشرح المتحرك</button>
      <div class="row">${Net.ready ? '<button class="btn grow" data-room>سوّ غرفة</button>' : ''}<button class="btn ${Net.ready ? 'crm' : 'grow'}" data-solo>لحالك</button></div>`, (s, close) => { $('[data-demo]', s).onclick = () => { close(); howto(id); }; $('[data-solo]', s).onclick = () => { close(); who(null, 'solo', id); }; if (Net.ready) $('[data-room]', s).onclick = () => { close(); who(null, 'make', id); }; });
  }

  /* ---------- الاسم والشخصية ---------- */
  // معاينة مجسّمة للشخصية على قاعدة، تدور بالإصبع. تبقى الرسمة المسطّحة إن لم يدعمها الجوال
  function preview(box) {
    if (!W3.ok()) return; // عرض صغير يعيد نفسه: يحيّي ويركض ويغضب ويدوخ وينام
    const ACT = [['idle', 'happy'], ['wave', 'happy'], ['idle', 'sly'], ['run', 'happy'], ['idle', 'think'], ['idle', 'shock'], ['cheer', 'happy'], ['idle', 'wink'], ['fall', 'dizzy'], ['idle', 'angry'], ['idle', 'sour'], ['idle', 'sleep'], ['idle', 'idle']];
    let S = null, h = null, was = '', spin = .35, by = 0, dn = null, pop = 0, at0 = -9, sc = 0; const off = () => { live = false; if (S) S.stop(); S = null; }; let live = true;
    W3.load().then((K) => { if (!live || !box.isConnected) return; const { T, C } = K; S = K.stage(box, { ground: false, clear: true, fov: 30, reach: 4 }); const hemi = S.scene.children.find((x) => x.isHemisphereLight); hemi.intensity = 1.5; S.sun.intensity = 2.5; S.sun.position.set(-7, 11, 9);
      const b = new T.Group(); b.add(K.at(K.cyl(1.25, 1.36, .34, '#D9A66A', 30, .06), 0, -.17)); b.add(K.at(K.cyl(1.27, 1.27, .08, C.cream, 30, .02), 0, -.03)); S.add(K.dress(K.bake(b)));
      box.classList.add('live'); const set = () => { if (was === prof.av) return; const first = !was; was = prof.av; if (h) S.scene.remove(h); h = K.hero(prof.av); S.add(h); pop = first ? 0 : 1; at0 = -9; }; set();
      S.loop((t, dt) => { set(); pop = Math.max(0, pop - dt * .7); if (pop > 0) h.anim('cheer').mood('happy'); else { if (at0 < 0) { at0 = t; sc = 1; } if (t - at0 > 2.3) { at0 = t; sc = (sc + 1) % ACT.length; } h.anim(ACT[sc][0]).mood(ACT[sc][1]); } h.tick(t); by += (spin - by) * Math.min(1, dt * 9); h.rotation.y = by + (dn || still ? 0 : Math.sin(t * .8) * .38); const k = 1 + Math.sin(pop * 14) * pop * .10; h.scale.set(2 - k, k, 2 - k); S.look([0, 2.1, 6.3], [0, 1.13, 0]); }); }).catch(() => {});
    box.onpointerdown = (e) => { dn = [e.clientX, spin]; try { box.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } }; box.onpointermove = (e) => { if (dn) spin = dn[1] + (e.clientX - dn[0]) * .02; }; box.onpointerup = box.onpointercancel = () => { dn = null; };
    pv = { stop: off };
  }
  function who(code, mode, pre) {
    key = 'who';
    paint('home', `<div class="top"><button class="ic" id="bk" aria-label="رجوع">${I.back}</button>${code ? `<span class="tag">غرفة ${toAr(code)}</span>` : ''}${mute()}</div>
      <div class="me"><div class="hero" id="hr"><div id="h2"></div></div><div class="col"><div class="mixr"><h1>من أنت؟</h1><button class="mixme" id="rnd"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 14h8c10 0 12 20 22 20h6M6 34h8c4 0 7-3 9-7M27 20c2-3 5-6 9-6h6M36 8l7 6-7 6M36 28l7 6-7 6"/></svg>فاجئني</button></div><label>اسمك<input id="nm" maxlength="12" autocomplete="off" placeholder="12 حرفًا كحد أعلى" value="${esc(prof.n)}"></label></div></div>
      ${mode === 'solo' ? '<div id="gm" class="col"></div>' : pre ? `<div class="gbtn"><span>اللعبة</span><b>${FAST[pre] ? FAST[pre][0] : Core.list[pre].name}</b></div>` : ''}
      <div class="tabs" role="tablist">${['الشكل', 'اللون', 'الوجه', 'الرأس'].map((t, i) => `<button role="tab" data-t="${i}">${t}</button>`).join('')}</div>
      <div id="pk"></div>
      <button class="btn push" id="ok">${{ make: 'سوّ الغرفة', join: 'ادخل', solo: 'نبدأ' }[mode]}</button>`);
    const only = pre || q.get('only'); let five = !!FAST[only], vsm = only === 'vs' || q.get('vs') === '1', one = Core.list[only] ? only : '', gm = one && Core.list[one].world ? one : 'quick', maps = 0, at = +q.get('at') || 0; if (gm !== 'quick') one = '';
    const opts = () => { const b = $('#gm'); if (!b) return; b.innerHTML = `${modes(gm)}${gm === 'quick' ? optRow(one ? Core.list[one].name : `الكل (${games().length})`, (!one || one === 'golf') && mapName(maps), five) : placeRow(gm, at)}${vsRow(vsm)}`; b.querySelectorAll('[data-vs]').forEach((x) => { x.onclick = () => { vsm = x.dataset.vs === '1'; Snd.play('tap2'); opts(); }; }); if ($('#q5')) $('#q5').onclick = () => { five = !five; one = ''; Snd.play('card'); opts(); }; b.querySelectorAll('[data-mode]').forEach((x) => { x.onclick = () => { gm = x.dataset.mode; Snd.play('tap2'); opts(); }; }); b.querySelectorAll('[data-place]').forEach((x) => { x.onclick = () => { at = +x.dataset.place; Snd.play('tap2'); opts(); }; }); if ($('#og')) $('#og').onclick = () => pickGames(one ? [one] : [], false, (l) => { one = l[0] || ''; five = false; opts(); }); if ($('#mp')) $('#mp').onclick = () => pickMaps(maps, (m) => { maps = m; if (m && !one) one = 'golf'; opts(); }); }; opts();
    let tab = 0, seen = -1; const colors = Cast.COL.map((_, i) => `لون ${i + 1}`), set = (i, v) => prof.av.slice(0, i) + v + prof.av.slice(i + 1);
    const draw = () => {
      // [رمز الخانة، الاسم]. مع العباءة لا يظهر من علامات الوجه إلا النظارتان
      const ab = Cast.isAba(prof.av), list = [Cast.NAMES.map((n, i) => [i.toString(36), n]), colors.map((n, i) => ['' + i, n]), Cast.MARKS.map((n, i) => ['' + i, n]).filter(([v]) => !ab || '045'.includes(v)), Cast.HEADS][tab], pk = $('#pk'), box = $('.pick', pk), keep = seen === tab && box ? box.scrollLeft : null;
      $('#h2').innerHTML = Cast.svg(prof.av, 'happy');
      app.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.t === tab));
      pk.innerHTML = tab === 1 ? `<div class="sw">${Cast.COL.map((c, i) => `<button data-v="${i}" aria-label="${colors[i]}" aria-pressed="${prof.av[1] === '' + i}" style="background:${c}"></button>`).join('')}</div>` : `<div class="pick p${tab}${list.length < 9 ? ' few' : ''}">${list.map(([v, n]) => `<button data-v="${v}" aria-label="${n}" aria-pressed="${prof.av[tab] === v}">${Cast.svg(tab ? set(tab, v) : v + prof.av.slice(1, 3) + '0', prof.av[tab] === v ? 'wink' : 'idle', false)}<span>${n}</span></button>`).join('')}</div>`;
      const el = $('.pick', pk), on = el && $('[aria-pressed=true]', el); if (el) { if (keep !== null) el.scrollLeft = keep; if (on) { const a = on.getBoundingClientRect(), b = el.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) el.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; } } seen = tab;
      pk.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { prof.av = set(tab, b.dataset.v); Snd.play(tab === 1 ? 'stick' : tab === 3 ? 'cloth' : 'card', .7); draw(); }; });
    };
    $('#rnd').onclick = () => { let v = prof.av; while (v[0] === prof.av[0]) v = Cast.rand(); prof.av = v; seen = -1; Snd.play('tape', .8, 1.2); draw(); };
    draw(); preview($('#hr'));
    app.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { tab = +b.dataset.t; Snd.play('tap2', .5); draw(); }; });
    $('#bk').onclick = home;
    $('#ok').onclick = async () => {
      const n = Names.clean($('#nm').value);
      if (!n) { $('#nm').focus(); return toast('اكتب اسمك أول'); }
      if (Names.bad(n)) { $('#nm').focus(); return toast('اختر اسمًا غيره يا غالي'); }
      prof.n = n; store.set('name', n); store.set('av2', prof.av);
      if (mode === 'solo') return solo(gm === 'quick' ? one : gm, gm === 'quick' ? maps : at, gm === 'quick' && five, vsm);
      const b = $('#ok'); b.disabled = true; b.textContent = 'لحظة…';
      const slow = setTimeout(() => toast('الاتصال بطيء، ننتظر…'), 6000);
      try { mode === 'make' ? await make(pre) : await join(code); } catch (e) { console.warn(e); toast(e.say || 'ما قدرنا نتصل. جرّب مرة ثانية'); if (b.isConnected) { b.disabled = false; b.textContent = 'جرّب ثانية'; } }
      clearTimeout(slow);
    };
  }

  /* ---------- الدخول والخروج ---------- */
  let CL = null; const cloud = () => CL || (CL = Net.cloud());
  const oops = (t) => Object.assign(new Error(t), { say: t });
  const OLD = 7200000;
  async function make(pre) {
    const net = cloud(); let k;
    for (let i = 0; i < 6; i++) { k = newKey(); const at = await net.get(k + '/s/at'); if (!at) break; if (at < Date.now() - OLD) { await net.remove(k); break; } k = null; }
    if (!k) throw oops('جرّب مرة ثانية');
    const s = Core.lobby(ME, pre && Core.list[pre] && Core.list[pre].world ? 3 : 5, 0, rnd(10), FAST[pre] ? packGs([], 0, true, pre === 'vs') : pre || listOf(games())); s.t0 = s.at = net.TS;
    await net.set(k + '/s', s); await sit(net, k, null);
  }
  async function join(k) {
    const net = cloud(), s = await net.get(k + '/s');
    if (!s || s.at < Date.now() - OLD) throw oops('ما لقينا غرفة بهالرمز');
    if (await net.get(k + '/x/' + ME)) throw oops('ما تقدر تدخل هالغرفة');
    const p = (await net.get(k + '/p')) || {};
    if (!p[ME] && Object.keys(p).length >= MAX) throw oops(`الغرفة ممتلئة، ${MAX} لاعبين`);
    if (Object.keys(p).some((i) => i !== ME && Names.norm(p[i].n) === Names.norm(prof.n))) throw oops('فيه واحد بنفس الاسم، غيّره شوي');
    await sit(net, k, p[ME]);
  }
  // يكتب اللاعب، ثم يضيف تتمّة شكله إلى كسر وقت دخوله (الوقت نفسه من الخادم). الإضافة ذرية فلا تمحو فريقًا كُتب قبلها
  async function seatIn(net, path, full, o) { const [av, e] = Cast.pack(full); await net.set(path, Object.assign(o, { av, j: o.j ? Core.withExtra(o.j, e) : net.TS })); if (e && Core.extra(o.j) !== e) await net.tx(path + '/j', (j) => (typeof j === 'number' ? Core.withExtra(j, e) : j)).catch((x) => console.warn('[khabsa] av', x && x.message)); }
  async function sit(net, k, old) {
    await seatIn(net, `${k}/p/${ME}`, prof.av, Object.assign({}, old, { n: prof.n, on: true }));
    store.set('seat', k); open(net, k, ME);
  }
  async function rejoin(k) {
    key = 'back'; let gone = false; paint('home', '<h1 class="push">نرجّعك لغرفتك…</h1><p class="c">ثواني بس</p><button class="btn crm push" id="nb">لا، ودّني للرئيسية</button>', false); $('#nb').onclick = () => { gone = true; home(); };
    try { const net = cloud(), s = await net.get(k + '/s'), p = await net.get(`${k}/p/${ME}`); if (!s || !p || s.at < Date.now() - OLD) throw oops('الغرفة انتهت'); if (gone) return; await net.presence(`${k}/p/${ME}/on`); if (!gone) open(net, k, ME); }
    catch (e) { if (gone) return; if (e.say) store.set('seat', null); toast(e.say || 'الاتصال ضعيف، ارجع من الزر بعد شوي'); home(); }
  }
  function solo(one, maps, five, vs) {
    const net = Net.memory(), k = 'solo', s = Core.lobby(ME, one ? (turny(one, vs) ? 2 : 3) : 5, Date.now(), rnd(10), packGs(one ? [one] : games().map((g) => g.id), maps, five, vs)), p = {};
    const pool = Core.shuffle(Cast.NAMES.map((_, i) => i.toString(36)), Math.random).filter((x) => x !== prof.av[0]), man = (av, j, t, o) => { const [a, e] = Cast.pack(av), q = Core.withExtra(j, e); return Object.assign({ av: a, j: vs ? Core.withSide(q, t) : q, on: true }, o); };
    p[ME] = man(prof.av, 1, 0, { n: prof.n });
    ['طرد', 'شريط', 'بكرة', 'كرتونة', 'ملصق'].slice(0, one && Core.list[one].world ? 5 : 3).forEach((n, i) => { p['bot0000' + i] = man(pool[i] + ((+prof.av[1] + 2 * i + 1) % 8) + (Math.random() * 8 | 0) + '3k01h'[i], 2 + i, i % 2 ? 0 : 1, { n, b: true }); });
    net.set(k + '/s', Core.start(s, p, Date.now(), true)); net.set(k + '/p', p); open(net, k, ME);
  }
  // اللعب الفردي: نحفظ الجولة في التبويب، ونوقف ساعتها وقت التحديث
  function keepSolo() { if (A && A.k === 'solo' && A.s && A.net.dump) tab.set('solo', JSON.stringify({ at: Date.now(), t: A.net.dump().solo })); }
  function backSolo() {
    let d = null; try { d = JSON.parse(tab.get('solo')); } catch { /* تجاهل */ }
    if (!d || !d.t || !d.t.s || !d.t.p || !d.t.p[ME] || !Core.list[d.t.s.g]) return false;
    const gap = Date.now() - d.at; d.t.s.t0 += gap; d.t.s.at += gap; open(Net.memory({ solo: d.t }), 'solo', ME); return true;
  }
  addEventListener('pagehide', keepSolo); document.addEventListener('visibilitychange', () => { if (document.hidden) keepSolo(); }); setInterval(keepSolo, 2000);
  function open(net, k, me) {
    leaveQuiet();
    const R = A = { net, k, me, tv: !me, s: null, p: {}, a: null, w: null, hk: '', got: 0, off: 0, conn: true, subs: [], hs: [], busy: 0, bots: {}, seen: false };
    const guard = (f) => (v) => { if (A === R) f(v); };
    R.subs.push(net.offset(guard((v) => { R.off = v; })));
    R.subs.push(net.status(guard((v) => { R.conn = v; netBar(); if (v && me && R.seen) net.presence(`${k}/p/${me}/on`).catch(() => {}); })));
    R.subs.push(net.watch(k + '/p', guard((v) => {
      R.p = {}; Object.keys(v || {}).forEach((i) => { R.p[i] = Object.assign({}, v[i], { av: Cast.open(v[i].av, Core.extra(v[i].j)) }); });
      if (me) {
        const m = R.p[me];
        if (m && !R.seen) { R.seen = true; net.presence(`${k}/p/${me}/on`).catch(() => {}); }
        else if (!m && R.seen) { store.set('seat', null); toast('طلّعك القائد من الغرفة'); return home(); }
        else if (m && !m.on && R.conn) net.presence(`${k}/p/${me}/on`).catch(() => {});
      }
      render();
    })));
    R.subs.push(net.watch(k + '/s', guard((v) => {
      if (!v) { if (R.s) { store.set('seat', null); toast('انتهت الغرفة'); home(); } return; }
      R.s = v;
      if (v.k && v.k !== R.hk) {
        R.hs.forEach((f) => f()); R.a = R.w = null; R.hk = v.k; R.got = 0;
        R.hs = ['a', 'w'].map((c) => net.watch(`${k}/${c}/${v.k}`, guard((x) => { if (R.hk !== v.k) return; R[c] = x; R.got |= c === 'a' ? 1 : 2; render(); })));
      }
      render();
    })));
    if (me) tab.set('in', k);
    key = ''; if ('wakeLock' in navigator) navigator.wakeLock.request('screen').catch(() => {});
    paint('home', '<h1 class="push">لحظة…</h1><div class="push"></div>');
  }
  function leaveQuiet() { if (!A) return; A.subs.forEach((f) => f()); A.hs.forEach((f) => f()); A = null; netBar(); }
  function quit() {
    const R = A; if (!R || !R.s) return home();
    const go = () => {
      if (R.net.cloud && R.me) {
        const pth = `${R.k}/p/${R.me}`;
        if (R.s.ph === 'lobby') { store.set('seat', null); R.net.leave(pth + '/on').then(() => R.net.remove(pth)).catch(() => {}); } else R.net.leave(pth + '/on').catch(() => {});
      }
      home();
    };
    if (R.tv) return go();
    ask('تبي تطلع من اللعبة يا معلم؟', R.net.cloud ? (R.s.ph === 'lobby' ? 'تقدر ترجع بنفس الرمز.' : 'مكانك ونقاطك محفوظة، وترجع لها من نفس الجهاز.') : 'اللعبة الحالية بتروح عليك.', 'إيه، طلّعني', 'لا، هوّنت', go);
  }
  function netBar() { let b = $('.net'); const show = A && !A.conn; if (show && !b) { b = document.createElement('div'); b.className = 'net'; b.textContent = 'انقطع اتصالك، نرجّعك…'; document.body.append(b); } else if (!show && b) b.remove(); }

  /* ---------- حالة الغرفة ---------- */
  const now = () => Date.now() + (A ? A.off : 0);
  const nm = (id) => (A.p[id] ? `<bdi>${esc(A.p[id].n)}</bdi>` : 'لاعب');
  /* وضع الفرق: كل لاعب يلبس لون فريقه في كل الألعاب (tm رقم الفريق)، والأصل في A.p لا يتغير */
  const SD = Cast.SIDE, vsOn = () => !!(A && A.s && Core.has(A.s, 'vs')); let tint = null;
  const P = () => { if (!vsOn()) return A.p; const k = A.s.act || ''; if (tint && tint.p === A.p && tint.k === k) return tint.o; const S = Core.sides(A.p), o = {}; Object.keys(A.p).forEach((i) => { const t0 = Core.side(A.s, i), t = t0 < 0 ? S[i] : t0; o[i] = Object.assign({}, A.p[i], { av: A.p[i].av[0] + SD[t].c + (A.p[i].av + '00').slice(2, 4), tm: t }); }); tint = { p: A.p, k, o }; return o; };
  const myside = () => (A.me && P()[A.me] ? P()[A.me].tm : -1);
  const setSides = (m) => Promise.all(Object.keys(m).filter((i) => A.p[i]).map((i) => A.net.tx(`${A.k}/p/${i}/j`, (j) => (typeof j === 'number' ? Core.withSide(j, m[i]) : j)))).catch((e) => console.warn('[khabsa] side', e && e.message));
  // من دخل بلا فريق يضمّه جهاز القائد للأقل عددًا، مرة واحدة
  const placeNew = () => { if (!vsOn() || !isBoss()) return; const S = Core.sides(A.p), l = Core.ids(A.p), nw = l.filter((i) => Core.flag(A.p[i]) < 0 && !(A.put || (A.put = {}))[i]); if (!nw.length) return; const n = [0, 0], m = {}; l.forEach((i) => { if (!nw.includes(i)) n[S[i]]++; }); nw.forEach((i) => { const t = n[1] < n[0] ? 1 : 0; n[t]++; m[i] = t; A.put[i] = 1; }); setSides(m); };
  const people = () => Core.online(A.p).filter((k) => !A.p[k].b);
  const boss = () => (A.p[A.s.host] && A.p[A.s.host].on ? A.s.host : people()[0]);
  const isBoss = () => A.me && boss() === A.me;
  const move = async (fn) => { // نقلة ذرية: تُرفض إذا سبقنا جهاز آخر
    const R = A, v = R.s.v; if (R.busy === v) return; R.busy = v;
    try { await R.net.tx(R.k + '/s', (c) => { if (!c) return c; if (c.v !== v) return undefined; const n = fn(c); if (!n) return undefined; n.t0 = n.at = R.net.TS; Object.keys(n).forEach((x) => { if (n[x] === undefined || n[x] === null) delete n[x]; }); return n; }); }
    catch (e) { console.warn('[khabsa] move', e && e.message); }
    if (R.busy === v) R.busy = 0;
  };
  const bump = (c, o) => Object.assign({}, c, o, { v: c.v + 1 });
  /* ما تأخذه كل لعبة (c):
     s الحالة، p اللاعبون، a أفعالهم {id:{s:{0:…},m:{…},f:{…}}}، w أحداث مشتركة {0:…} أول كاتب يفوز بها، me أنا، tv شاشة عرض
     put(id,'s/0',v) | put(id,'f',v) | live(id,v) موضع لحظي حتى 8 مرات في الثانية | share(i,v) حدث مشترك | boss() هل أنا من يحرّك الآليين */
  const ctx = () => { const R = A, k = R.s.k, warn = (e) => console.warn('[khabsa] put', e && e.message), last = {};
    const put = (id, path, v) => R.net.set(`${R.k}/a/${k}/${id}/${path}`, v).catch(warn);
    return { get s() { return R.s; }, get p() { return R === A ? P() : R.p; }, get a() { return R.hk === k ? R.a : null; }, get w() { return R.hk === k ? R.w : null; }, me: R.me, tv: R.tv, nm, now, toast, dots, put,
      submit: (path, v) => put(R.me, path, v),
      live(id, v) { const t = Date.now(); if (t - (last[id] || 0) < 120) return false; last[id] = t; put(id, 'm', v); return true; },
      share: (i, v) => R.net.set(`${R.k}/w/${k}/${i}`, v).then(() => true, () => false),
      boss: () => !!R.me && R.conn && people()[0] === R.me,
      onTimeout(f) { timeoutFn = f; }, later(ms, f) { later(Math.max(0, ms - (now() - R.s.t0)), f); } }; };
  // lead في تعريف اللعبة: الرقم الأعلى فوق الشخصية متصدّر، فيلبس تاجًا
  const dotList = () => { const g = Core.game(A.s), act = Core.actOf(A.s).filter((i) => A.p[i]), bg = {}; act.forEach((i) => { bg[i] = g.badge ? g.badge(A.a && A.a[i], i, A) : ''; }); const mx = g.lead ? Math.max(0, ...act.map((i) => +bg[i] || 0)) : 0, few = act.filter((i) => +bg[i] === mx).length * 2 <= act.length; return act.map((i) => { const x = A.a && A.a[i], ok = g.done(x), t = bg[i], ld = mx > 0 && few && +t === mx, on = g.ui.turn && A.s.ph === 'play' && g.ui.turn(A) === i; return `<div class="${A.p[i].on ? '' : 'off '}${ok ? 'ok' : ''}${ok && x.f && !x.f.o ? ' out' : ''}${on ? ' turn' : ''}${ld ? ' ld' : ''}${P()[i].tm >= 0 ? ' s' + P()[i].tm : ''}">${Cast.svg(P()[i].av, !A.p[i].on ? 'sleep' : ok ? (x && x.f && x.f.o ? 'happy' : 'dizzy') : 'idle', false)}<div class="nm">${i === A.me ? 'أنت' : nm(i)}</div>${t !== '' ? `<b>${t}</b>` : ''}</div>`; }).join(''); };
  // ستارة كراتين تنفتح عن المشهد وهو يُبنى، ومعها اسم اللعبة في بداية شرحها
  const curtain = (name) => { if (still || A.tv) return; const e = document.createElement('div'); e.className = 'curt'; e.innerHTML = '<i></i>'.repeat(5) + (name ? `<b>${name}</b>` : ''); document.body.append(e); setTimeout(() => e.remove(), name ? 1500 : 620); };
  // شريط يعبر الشاشة في اللحظات الحاسمة: آخر 10 ثوانٍ، وحين يبقى اثنان
  const rib = (t, c = '') => { const e = document.createElement('div'); e.className = 'rib ' + c; e.setAttribute('role', 'status'); e.innerHTML = `<b>${t}</b>`; document.body.append(e); setTimeout(() => e.remove(), 1700); };
  const tense = (s, left) => { const g = Core.game(s), R = A; if (g.world || key !== 'play|' + s.v || R.got !== 3) return; if (R.rk !== s.k) { R.rk = s.k; R.r10 = left < 9000; R.r2 = false; }
    if (!R.r10 && left <= 10000 && left > 8000 && s.d >= 24000 && !Core.ready(s, R.p, R.a)) { R.r10 = true; rib('آخر 10 ثواني!', 'hot'); Snd.play('swing', .7, .8); Snd.play('thud', .5, .9); }
    if (g.mis && !R.r2) { const act = Core.actOf(s), up = act.filter((i) => R.p[i] && !g.done(R.a && R.a[i])); if (Core.vs(s)) { const t = [0, 1].find((k) => !up.some((i) => Core.side(s, i) === k)); if (t !== undefined && up.length) { R.r2 = true; if (left > 4000) { rib(`${SD[t].n} طلعوا كلهم!`, 's' + t); Snd.play('stamp', .6); } } else if (!up.length) R.r2 = true; } else if (act.length > 2 && up.length === 2) { R.r2 = true; if (left > 4000) { rib(`${nm(up[0])} <i>ضد</i> ${nm(up[1])}`); Snd.play('swing', .7); Snd.play('stamp', .5); } } else if (up.length < 2) R.r2 = true; } };
  // أسماء اللاعبين ولون لوحة كل فريق، ليعرفها المشهد المجسّم
  const names = () => { const o = { خويك: null, جارك: null }; Object.values(P()).forEach((x) => { o[x.n] = x.tm >= 0 ? SD[x.tm].t : null; }); return o; };
  const dots = () => `<div class="dots" id="dots">${dotList()}</div>`;

  /* ---------- الشاشات ---------- */
  const total = () => (A.s.r === A.s.R - 1 ? (A.s.duel && A.s.duel.i ? `الأخيرة، محاولة ${A.s.duel.i + 1}` : 'الأخيرة ×2') : `الجولة ${A.s.r + 1} من ${A.s.R}`);
  const tsc = (t) => (A.s.sc && A.s.sc[Core.TEAM[t]]) || 0;
  const bar = () => `<div class="top"><button class="ic" data-quit aria-label="اطلع من اللعبة">${I.x}</button><span class="tag">${vsOn() ? `<i class="ts s0">${Cast.badge(0)}${tsc(0)}</i>` : ''}${total()}${vsOn() ? `<i class="ts s1">${tsc(1)}${Cast.badge(1)}</i>` : ''}</span>${mute()}</div>`;
  // شدّ الحبل: نتيجة الفريقين في الجولة لحظة بلحظة
  const live = () => (vsOn() && !(Core.game(A.s).vs && Core.game(A.s).vs.calm) ? '<div class="vsb" id="vsb" aria-hidden="true"><b class="s0">0</b><div><i></i></div><b class="s1">0</b></div>' : '');
  let vt = 0; const pull = (s) => { const e = $('#vsb'); if (!e || A.got !== 3 || Date.now() - vt < 400) return; vt = Date.now(); let v; try { v = Core.duelOf(s, A.a, null, Math.max(0, now() - s.t0)); } catch { return; } const u = Core.game(s).vs && Core.game(s).vs.show, w = u ? u(v) : v, b = e.querySelectorAll('b'), k = v[0] + v[1] ? v[0] / (v[0] + v[1]) : .5; b.forEach((x, i) => { if (x.textContent !== '' + w[i]) { x.textContent = w[i]; x.classList.remove('up'); void x.offsetWidth; x.classList.add('up'); } x.classList.toggle('ld', v[i] > v[1 - i]); }); e.querySelector('i').style.width = Math.max(6, Math.min(94, k * 100)) + '%'; };
  const clock = () => '<div class="time"><div class="bar"><i></i></div><b id="tm"></b></div>';
  const order = (sc) => Object.keys(sc).filter((i) => A.p[i]).sort((a, b) => sc[b] - sc[a] || A.p[a].j - A.p[b].j);
  const rows = (sc, gain, mood) => order(sc).map((i, n) => `<div class="rk ${i === A.me ? 'me' : ''} ${A.p[i].on ? '' : 'off'}" data-i="${i}"><span class="pos">${n + 1}</span><div>${Cast.svg(P()[i].av, mood ? mood(i, n) : 'idle', false)}</div><span class="nm">${nm(i)}</span><span>${gain && gain[i] ? `<span class="gn">+${gain[i]}</span>` : ''}</span><b class="num">${sc[i]}</b></div>`).join('');

  /* ---------- شاشات الفريقين ---------- */
  const vsBig = (sc, g = {}) => `<div class="vsh">${[0, 1].map((t) => { const n = sc[Core.TEAM[t]] || 0, m = sc[Core.TEAM[1 - t]] || 0; return `<div class="s${t} ${n > m ? 'ld' : ''}">${Cast.badge(t)}<span>${SD[t].n}</span><b>${n}</b>${g[Core.TEAM[t]] ? `<em>+${g[Core.TEAM[t]]}</em>` : ''}</div>`; }).join('<u>ضد</u>')}</div>`;
  const squads = (sc, gain = {}) => { const o = order(sc), hi = Math.max(...o.map((i) => sc[i])); return `<div class="sqs">${[0, 1].map((t) => `<div class="s${t}">${o.filter((i) => P()[i].tm === t).map((i) => `<div class="sq ${i === A.me ? 'me' : ''} ${A.p[i].on ? '' : 'off'}"><div>${Cast.svg(P()[i].av, sc[i] === hi && hi ? 'happy' : 'idle', false)}</div><span class="nm">${nm(i)}</span>${gain[i] ? `<small>+${gain[i]}</small>` : ''}<b>${sc[i]}</b></div>`).join('')}</div>`).join('')}</div>`; };
  const lastTip = () => { const d = tsc(0) - tsc(1), w = Core.TLAST, g = Core.game(A.s); if (g.vs && g.vs.gain) return 'كل شي ينحسم الآن!'; return Math.abs(d) > w ? 'نلعبها للكرامة!' : d === 0 ? 'متعادلين! اللي يفوز بها ياخذها كلها' : `بنقطتين! ${SD[d > 0 ? 1 : 0].n} ${Math.abs(d) < w ? 'يقدرون يقلبونها' : 'يقدرون يعادلون، والفوز بها يحسم التعادل'}`; };
  const nextUp = () => { const s = A.s; if (s.r + 1 >= s.R || order(s.sc).length > 7) return ''; const id = Core.gameAt(Object.assign({}, s, { r: s.r + 1 })); return Core.names(s.gs).length > 1 ? `<div class="nxt">${pic(id)}<span>الجاية</span><b>${Core.list[id].name}</b></div>` : ''; };
  function vsShow(g) { // عنوان الجولة للفريق، والقائمة تحته لإنجاز كل لاعب
    const r = A.s.res, v = Core.TEAM.map((k) => r.n[k] || 0), t = v[0] === v[1] ? -1 : v[0] > v[1] ? 0 : 1, h = $('h1'), w = g.vs && g.vs.show ? g.vs.show(v) : v, mine = myside(), top = r.ord.split(',').filter((i) => A.p[i] && (t < 0 || P()[i].tm === t))[0];
    if (h) { h.textContent = t < 0 ? 'تعادل الفريقين!' : `الجولة ل${SD[t].n.replace(/^ال/, 'ل')}!`; h.insertAdjacentHTML('afterend', `<div class="vsh rnd">${[0, 1].map((k) => `<div class="s${k} ${k === t ? 'ld' : ''}">${Cast.badge(k)}<span>${g.vs && g.vs.unit ? g.vs.unit : SD[k].n}</span><b>${w[k]}</b>${r.gain[Core.TEAM[k]] ? `<em>+${r.gain[Core.TEAM[k]]}</em>` : ''}</div>`).join('<u>ضد</u>')}</div>${top ? `<p class="star">نجم الجولة: ${nm(top)}</p>` : ''}`); }
    const by = {}; Object.keys(A.p).forEach((i) => { by[A.p[i].n] = P()[i].tm; }); app.querySelectorAll('.res .line').forEach((x) => { const n = x.querySelector('bdi'), k = n ? by[n.textContent] : x.classList.contains('me') ? mine : undefined; if (k !== undefined) x.classList.add('s' + k); });
    Snd.play(t >= 0 && t === mine ? 'win' : 'page', t === mine ? .7 : 1); if (g.ui.shown) g.ui.shown(ctx(), app);
  }
  function vsBoard() { const sc = A.s.sc, g = A.s.res.gain, old = {}; Object.keys(sc).forEach((i) => { old[i] = sc[i] - (g[i] || 0); }); paint('home', `${bar()}<h1>النتيجة</h1>${vsBig(old)}${squads(sc, g)}${nextUp()}`); Snd.play('page'); later(Math.max(0, 900 - (now() - A.s.t0)), () => { const e = $('.vsh'); if (!e) return; e.outerHTML = vsBig(sc, g); Snd.play('stamp', .9); }); }
  // غرفة الانتظار: عمودان، والقائد يلمس اللاعب فينقله أو يخرجه، وكل واحد يقدر يبدّل فريقه
  const sideSeats = (b) => { const S = Core.sides(A.p), l = Core.ids(A.p); return `<div class="sides">${[0, 1].map((t) => { const L = l.filter((i) => S[i] === t); return `<div class="sd s${t}"><h3>${Cast.badge(t)}${SD[t].n}<small>${L.length}</small></h3><div>${L.map((id) => { const k = b || id === A.me; return `<${k ? 'button' : 'div'} class="seat ${A.p[id].on ? '' : 'off'}" ${k ? `data-seat="${id}"` : ''}>${id === boss() ? '<i>القائد</i>' : id === A.me ? '<i>أنت</i>' : A.p[id].b ? '<i>آلي</i>' : ''}${Cast.svg(P()[id].av, A.p[id].on ? 'happy' : 'sleep')}<span class="nm">${nm(id)}</span></${k ? 'button' : 'div'}>`; }).join('') || '<div class="seat no">ناقصه لاعب</div>'}</div></div>`; }).join('')}</div>${b ? '<button class="btn s crm" id="mix">وزّع الفريقين من جديد</button>' : A.tv ? '' : '<p class="c sm">المس نفسك وتبدّل فريقك</p>'}`; };
  function seatSheet(id, b) {
    const flip = () => { const S = Core.sides(A.p), m = {}; Core.ids(A.p).forEach((i) => { if (Core.flag(A.p[i]) < 0) m[i] = S[i]; }); m[id] = 1 - S[id]; if (!b) setSides({ [id]: m[id] }); else setSides(m); Snd.play('card'); }; if (id === A.me || !b) return flip();
    sheet(`<h2>${nm(id)}</h2><button class="btn" data-flip>انقله إلى ${SD[1 - Core.sides(A.p)[id]].n}</button><button class="btn red s" data-out>أخرجه من الغرفة</button><button class="lnk" data-no>خلّه</button>`, (s, close) => { $('[data-flip]', s).onclick = () => { close(); if (A && A.p[id]) flip(); }; $('[data-out]', s).onclick = async () => { close(); if (!A || !A.p[id]) return; if (!A.p[id].b) await A.net.set(`${A.k}/x/${id}`, true); A.net.remove(`${A.k}/p/${id}`); }; });
  }

  const S = {
    lobby() {
      const ids = Core.ids(A.p), b = isBoss(), url = `${location.origin}${location.pathname}?g=${A.k}`, n = Core.online(A.p).length, GL = Core.names(A.s.gs), five = Core.has(A.s, 'five'), VS = vsOn(), md = modeOf(A.s.gs), T2 = VS ? Core.sides(A.p) : null, full = VS && [0, 1].every((t) => Core.online(A.p).some((i) => T2[i] === t)), can = n > 1 && (!VS || full), opts2 = modeOf(A.s.gs) !== 'quick' ? placeRow(modeOf(A.s.gs), Core.opt(A.s, modeOf(A.s.gs))) : optRow(GL.length === games().length ? `الكل (${GL.length})` : GL.length === 1 ? Core.game(A.s).name : `${GL.length} من ${games().length}`, GL.includes('golf') && mapName(Core.opt(A.s, 'golf')), five);
      const Q = qrcode(0, 'M'); Q.addData(url); Q.make();
      paint('home', `<div class="top"><button class="ic" data-quit aria-label="اطلع">${I.x}</button><h2>${A.tv ? 'ادخلوا من جوالاتكم' : 'غرفة الانتظار'}</h2>${mute()}</div>
        <div class="ticket"><div class="col"><span>رمز الغرفة</span><div class="code" aria-label="${toAr(A.k)}">${[...toAr(A.k)].map((c) => `<b>${c}</b>`).join('')}</div></div><div class="qr">${Q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div></div>
        ${A.tv ? '' : `<div class="row"><button class="btn s crm grow" id="cp">انسخ الرابط</button>${navigator.share ? '<button class="btn s crm grow" id="sh">أرسله</button>' : ''}<button class="btn s crm grow" id="tv">شاشة العرض</button></div>`}
        ${b ? modes(md) + opts2 + vsRow(VS) : ''}
        ${VS ? sideSeats(b) : `<div class="seats">${[...Array(MAX)].map((_, i) => { const id = ids[i]; if (!id) return '<div class="seat no">فاضي</div>'; const t = b && id !== A.me; return `<${t ? 'button' : 'div'} class="seat ${A.p[id].on ? '' : 'off'}" ${t ? `data-kick="${id}" aria-label="أخرج ${esc(A.p[id].n)}"` : ''}>${id === boss() ? '<i>القائد</i>' : id === A.me ? '<i>أنت</i>' : A.p[id].b ? '<i>آلي</i>' : ''}${Cast.svg(P()[id].av, A.p[id].on ? 'happy' : 'sleep')}<span class="nm">${nm(id)}</span></${t ? 'button' : 'div'}>`; }).join('')}</div>`}
        ${b ? `<div class="row"><div class="seg" role="group" aria-label="عدد الجولات">${(five ? [5] : roundsOf(md, VS)).map((r) => `<button data-r="${r}" aria-pressed="${A.s.R === r}" aria-label="${r} جولات">${r}</button>`).join('')}</div><span>جولات</span><button class="btn s crm grow" id="bot" ${ids.length >= MAX ? 'disabled' : ''}>+ لاعب آلي</button></div>${lowBtn()}
          <button class="btn push" id="st" ${can ? '' : 'disabled'}>${n < 2 ? 'باقي لاعب واحد' : can ? 'توكلنا على الله، نبدأ' : 'لازم لاعب في كل فريق'}</button>` : `<p class="c push">${md === 'quick' ? (five ? 'لعبة سريعة: 5 ألعاب عشوائية. ' : '') : `نلعب «${Core.game(A.s).name}» في ${placeName(A.s)}. `}${boss() ? `ننتظر ${nm(boss())} يبدأ`   : 'ننتظر القائد'}</p>${A.tv ? '' : lowBtn()}`}`, key.split('|')[0] !== 'L');
      const copy = (t, m) => navigator.clipboard.writeText(t).then(() => toast(m)).catch(() => sheet(`<h2>انسخ الرابط</h2><input readonly dir="ltr" value="${esc(t)}"><button class="btn" data-no>تم</button>`, (s) => $('input', s).select()));
      if ($('#cp')) $('#cp').onclick = () => copy(url, 'نسخناه، أرسله لهم');
      if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: 'خبصة', text: `تعال العب خبصة، الرمز ${toAr(A.k)}`, url }).catch(() => {});
      if ($('#tv')) $('#tv').onclick = () => copy(url + '&tv=1', 'افتح الرابط على الشاشة الكبيرة');
      app.querySelectorAll('[data-seat]').forEach((x) => { x.onclick = () => seatSheet(x.dataset.seat, b); });
      if (!b) return;
      app.querySelectorAll('[data-r]').forEach((x) => { x.onclick = () => { Snd.play('tap2'); move((c) => bump(c, { R: +x.dataset.r })); }; });
      const setGs = (l, m, R, f5 = false, v = VS) => { if (!A || A.s.ph !== 'lobby') return; const gs = packGs(l, m, f5, v), k = modeOf(gs), ok = f5 ? [5] : roundsOf(k, v); let n = R || A.s.R; if (!ok.includes(n)) n = ok.find((x) => x >= n) || ok[ok.length - 1]; move((c) => bump(c, { gs, g: Core.names(gs)[0], R: n })); }, mk = Core.opt(A.s, 'golf');
      app.querySelectorAll('[data-mode]').forEach((x) => { x.onclick = () => { const k = x.dataset.mode; if (k === md) return; Snd.play('tap2'); k === 'quick' ? setGs(games().map((g) => g.id), 0, 5) : setGs([k], 0, turny(k, VS) ? 4 : 3); }; });
      if ($('#q5')) $('#q5').onclick = () => { Snd.play('card'); five ? setGs(games().map((g) => g.id), 0) : setGs([], 0, 5, true); };
      app.querySelectorAll('[data-vs]').forEach((x) => { x.onclick = () => { const v = x.dataset.vs === '1'; if (v === VS) return; Snd.play('tap2'); setGs(five ? [] : GL, md === 'quick' ? mk : Core.opt(A.s, md), 0, five, v); }; });
      if ($('#mix')) $('#mix').onclick = () => { Snd.play('card'); const m = {}, l = Core.shuffle(Core.ids(A.p), Math.random).sort((a, z) => !!A.p[a].b - !!A.p[z].b); l.forEach((i, j) => { m[i] = j % 2; }); if (Math.random() < .5) l.forEach((i) => { m[i] = 1 - m[i]; }); setSides(m); };
      app.querySelectorAll('[data-place]').forEach((x) => { x.onclick = () => { const v = +x.dataset.place, m = modeOf(A.s.gs); if (v === Core.opt(A.s, m)) return; Snd.play('tap2'); setGs([m], v); }; });
      if ($('#og')) $('#og').onclick = () => pickGames(five ? games().map((g) => g.id) : GL, true, (l) => setGs(l, mk));
      if ($('#mp')) $('#mp').onclick = () => pickMaps(mk, (m) => setGs(m ? ['golf', ...GL.filter((i) => i !== 'golf')] : GL, m));
      app.querySelectorAll('[data-kick]').forEach((x) => { x.onclick = () => { const id = x.dataset.kick, bt = A.p[id].b, go = async () => { if (!A) return; if (!bt) await A.net.set(`${A.k}/x/${id}`, true); A.net.remove(`${A.k}/p/${id}`); }; bt ? go() : ask(`نطلّع ${nm(id)}؟`, 'ما يقدر يرجع لهالغرفة من نفس الجهاز.', 'إيه، طلّعه', 'لا، خلّه', go); }; });
      $('#bot').onclick = () => { const free = (at, m) => Core.shuffle([...Array(m)].map((_, v) => v.toString(36)), Math.random).find((v, k) => k === m - 1 || !ids.some((i) => A.p[i].av[at] === v)), have = ids.map((i) => A.p[i].n), n = ['طرد', 'شريط', 'بكرة', 'كرتونة', 'ملصق', 'مقص', 'صمغ', 'خيط', 'طابع'].find((x) => !have.includes(x)); if (n) seatIn(A.net, `${A.k}/p/b${rnd(7)}`, free(0, Cast.n) + free(1, 8) + Cast.rand().slice(2), { n, on: true, b: true }); };
      $('#st').onclick = () => { Snd.play('tape'); move((c) => Core.start(Object.assign({}, c, { host: A.me }), A.p, 0, false)); };
    },
    demo() {
      const g = Core.game(A.s), av = A.me ? P()[A.me].av : P()[Core.online(A.p)[0]].av, other = P()[Core.online(A.p).find((i) => i !== A.me && (!vsOn() || P()[i].tm !== myside()))] || { av: '9103' }, c = ctx();
      paint('play', `<div class="top"><button class="ic" data-quit aria-label="اطلع">${I.x}</button><span class="tag">${g.name}</span>${mute()}</div><div id="hd" class="col"></div>${vsOn() && g.vs ? `<p class="vtip">${Cast.badge(0)}<span>${g.vs.tip}</span>${Cast.badge(1)}</p>` : ''}${A.tv ? '' : '<button class="btn push" id="sk">تخطّ، فاهمها</button>'}`); W3.who = names();
      curtain(g.name); g.demo($('#hd'), av, c.later, other.av, !!g.world && !Core.opt(A.s, g.id)); // الأخير: حمّل قطع المكان الأول لأن الجولة فيه
      const k = $('#sk'); if (!k) return;
      const wait = () => { k.disabled = true; k.textContent = 'ننتظر البقية…'; };
      if (A.p[A.me].rd === Core.tag(A.s)) wait();
      k.onclick = () => { wait(); A.net.set(`${A.k}/p/${A.me}/rd`, Core.tag(A.s)); };
    },
    play() { const c = ctx(), g = Core.game(A.s); paint('play', `${bar()}${clock()}${live()}<div class="game">${g.ui.html(c)}</div>${dots()}`); A.c = c; W3.who = names(); vt = 0; Snd.play('slide'); if (now() - A.s.t0 < 2500) curtain(); g.ui.play(c, app); },
    show() { const c = ctx(), g = Core.game(A.s); paint('show', bar() + g.ui.show(c)); if (Core.vs(A.s)) vsShow(g); else { // بطل الجولة على صندوقه فوق القائمة، إن بقي في الشاشة مكان
        const r = A.s.res, o = r.ord.split(',').filter((i) => A.p[i]), mx = Math.max(...o.map((i) => r.gain[i] || 0)), w = o.filter((i) => r.ok[i] && r.gain[i] === mx).slice(0, 2), h = $('h1'); if (w.length && h && r.done) h.insertAdjacentHTML('afterend', `<div class="win" aria-hidden="true"><i class="ry"></i>${w.map((i) => `<div class="wn"><div class="wc">${Cast.svg(P()[i].av, 'happy')}</div><b>+${mx}</b></div>`).join('')}</div>`); } Snd.play(c.me && A.s.res.ok[c.me] ? 'stamp' : 'page'); if (g.ui.shown) g.ui.shown(c, app); },
    board() {
      if (vsOn()) return vsBoard();
      const sc = A.s.sc, gain = A.s.res.gain, old = {}; A.was = sc; Object.keys(sc).forEach((i) => { old[i] = sc[i] - (gain[i] || 0); });
      paint('home', `${bar()}<h1>الترتيب</h1>${nextUp()}<div class="rank" id="rk" style="--n:${order(old).length + (order(old).length < 8 ? .9 : 0)}">${rows(old, gain)}</div>`);
      Snd.play('page');
      later(Math.max(0, 1100 - (now() - A.s.t0)), () => { // كل صف ينزلق إلى مركزه الجديد
        const box = $('#rk'), y = {}; [...box.children].forEach((e) => { y[e.dataset.i] = e.getBoundingClientRect().top; });
        const o = order(sc); box.innerHTML = rows(sc, gain, (i, n) => (n === 0 ? 'happy' : n === o.length - 1 && o.length > 2 ? 'dizzy' : 'idle'));
        if (!still) [...box.children].forEach((e) => { const d = y[e.dataset.i] - e.getBoundingClientRect().top; if (d) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 480, easing: 'steps(8)' }); });
        Snd.play('card');
      });
    },
    last() {
      if (vsOn()) { paint('last', `${bar()}<h1>الجولة الأخيرة!</h1>${vsBig(A.s.sc)}<p class="c" style="font-size:20px">${lastTip()}</p>${squads(A.s.sc)}`); Snd.play('tape'); later(500, () => Snd.play('snip')); Snd.voices(['podium', 'firsts', 'bravos']); return; }
      const d = A.s.duel, w = d && Object.keys(d.need), up = {}; Object.keys(A.s.sc).forEach((i) => { up[i] = A.was && A.was[i] !== undefined ? A.s.sc[i] - A.was[i] : 0; }); const any = Object.values(up).some((x) => x > 0);
      paint('last', `${bar()}<h1>لمّينا الشمل!</h1><p class="c" style="font-size:19px">${d ? (d.need[w[0]] === d.need[w[1]] ? 'متساويين. اللي يفوز بمحاولة يكسب اللعبة' : `${nm(w.find((i) => d.need[i] === 1))} يكفيه فوز واحد، و${nm(w.find((i) => d.need[i] === 2))} يحتاج فوزين`) : `${any ? 'دفعة بسيطة للمتأخرين. ' : ''}الأخيرة نقاطها مضاعفة: 10 ثم 6 ثم 4`}</p><div class="rank" style="--n:${order(A.s.sc).length}">${rows(A.s.sc, up)}</div>`);
      Snd.play('tape'); later(500, () => Snd.play('snip')); Snd.voices(['podium', 'third', 'second', 'first', 'bravo', 'firsts', 'bravos']);
    },
    wait() {
      paint('home', `${bar()}<h1>${vsOn() ? 'فيه فريق غاب!' : 'باقي لحالك؟'}</h1><p class="c">${vsOn() ? 'نكمل أول ما يرجع واحد منه' : 'نكمل أول ما يرجع لاعب'}. الرمز:</p><div class="card"><div class="code" style="justify-content:center">${[...toAr(A.k)].map((c) => `<b>${c}</b>`).join('')}</div></div>${A.s.sc && vsOn() ? vsBig(A.s.sc) : A.s.sc ? `<div class="rank" style="--n:${order(A.s.sc).length}">${rows(A.s.sc)}</div>` : ''}${A.tv ? '' : '<button class="btn push" id="fin">خلاص، علّن الفائز</button>'}`);
      if ($('#fin')) $('#fin').onclick = () => move((c) => Core.finish(c, A.p, 0));
    },
    end() {
      const w = (A.s.win || '').split(',').filter((i) => A.p[i]), sc = A.s.sc || {}, g = (A.s.res && A.s.res.gain) || {}, me = w.includes(A.me);
      // الترتيب النهائي: الفائز أولًا، ثم النقاط، ثم نقاط الجولة الأخيرة
      const l = Object.keys(sc).filter((i) => A.p[i]).sort((a, b) => w.includes(b) - w.includes(a) || sc[b] - sc[a] || (g[b] || 0) - (g[a] || 0) || A.p[a].j - A.p[b].j), same = (a, b) => w.includes(a) && w.includes(b) || (!w.includes(a) && !w.includes(b) && sc[a] === sc[b] && (g[a] || 0) === (g[b] || 0)), place = {}; l.forEach((i, n) => { place[i] = n && same(l[n - 1], i) ? place[l[n - 1]] : n + 1; });
      const T = vsOn() ? [0, 1].map(tsc) : null, both = T && w.length && new Set(w.map((i) => P()[i].tm)).size > 1, wt = T && w.length && !both ? P()[w[0]].tm : -1;
      const title = T ? (both || !w.length ? 'تعادل الفريقين!' : `فاز ${SD[wt].n}!`) : me ? (w.length > 1 ? 'أنتم الأبطال!' : 'الفااائز أنت!') : w.length > 1 ? 'تعادل الأبطال!' : `الفااائز ${w.length ? nm(w[0]) : ''}`, list = l.map((i) => `<div class="fk ${P()[i].tm >= 0 ? 's' + P()[i].tm : ''} ${i === A.me ? 'me' : ''} ${A.p[i].on ? '' : 'off'}"><span class="pos">${place[i]}</span><div>${Cast.svg(P()[i].av, 'happy', false)}</div><span class="nm">${nm(i)}</span><b class="num">${sc[i]}</b></div>`).join('');
      paint('end', `<div class="top"><button class="ic" data-quit aria-label="اطلع">${I.x}</button><button class="btn s crm" id="skf">تخطّ</button>${mute()}</div><div id="fin"></div><h1 class="fint">${title}</h1><div class="finp">${T ? vsBig(sc) : ''}<div class="fks">${list}</div><div id="ef"></div></div>`, false); endFoot();
      const wide = innerWidth > innerHeight * 1.1; document.body.classList.toggle('wide', wide);
      if (l.length) { fin = Finale.play($('#fin'), { list: l.map((i) => ({ id: i, n: A.p[i].n, av: P()[i].av, pts: sc[i], place: place[i] })), u: Math.max(0, (now() - A.s.t0) / 1000), seed: A.s.seed + A.s.gm, me: A.me, wide, team: T ? { n: wt < 0 ? 'تعادل الفريقين' : SD[wt].n, names: SD.map((x) => x.n), s: `${Math.max(...T)} مقابل ${Math.min(...T)}` } : null, done: () => app.classList.add('fdone') }); $('#skf').onclick = () => fin && fin.skip(); } else app.classList.add('fdone');
    }
  };
  // «لعبة ثانية» عند القائد وحده، وإذا طلع القائد تنتقل للي بعده بلا إعادة رسم التتويج. والغايب يبقى مكانه في الغرفة، والقائد يقدر يطلّعه من هناك
  function endFoot() {
    const e = $('#ef'); if (!e) return;
    const h = isBoss() ? '<button class="btn red" id="ag">لعبة ثانية</button>' : A.tv ? '' : `<p class="c">${boss() ? `${nm(boss())} يقدر يبدأ لعبة ثانية` : ''}</p>`;
    if (e._h === h) return; e._h = h; e.innerHTML = h;
    if ($('#ag')) $('#ag').onclick = async () => {
      const R = A;
      if (!R.net.cloud) return move((c) => Core.start(Core.again(c, 0, rnd(10)), R.p, 0, false));
      move((c) => Object.assign(Core.again(c, 0, rnd(10)), { host: R.me }));
    };
  }
  app.addEventListener('click', (e) => { if (e.target.closest('[data-quit]')) quit(); });

  function render() {
    if (!A || !A.s || (A.me && !A.p[A.me])) return;
    const s = A.s, game = s.ph === 'play' || s.ph === 'show'; document.body.classList.toggle('vs', vsOn()); placeNew();
    document.body.classList.toggle('tv', A.tv);
    if (game && A.got !== 3) return; // ننتظر بيانات الجولة
    const sig = s.ph === 'lobby' ? 'L|' + s.v + JSON.stringify(A.p) : s.ph + '|' + s.v;
    if (sig !== key) { if (S[s.ph]) S[s.ph](); key = sig; loop(); return; }
    if (s.ph === 'end') endFoot();
    const d = $('#dots'), h = d && dotList(); if (d && d._h !== h) { d._h = h; d.innerHTML = h; }
    const u = s.ph === 'play' && Core.game(s).ui; if (u && u.update) u.update(A.c, app);
  }

  /* ---------- المحرّك: ساعة الخادم والانتقال والآليون ---------- */
  function loop() {
    if (!A || !A.s) return;
    const s = A.s, t = now() - s.t0, leftMs = s.d - t;
    const tm = $('#tm'), ck = tm && s.ph === 'play' && Core.game(s).ui.clock, cv = ck ? ck(A.c) : null; // لعبة الدور تعرض وقت الدور
    if (tm) {
      const L = cv ? cv.left : leftMs, D = cv ? cv.of : s.d, n = Math.max(0, Math.ceil(L / 1000)); tm.textContent = n;
      $('.bar i').style.transform = `scaleX(${Math.max(0, Math.min(1, L / D))})`;
      $('.time').classList.toggle('hot', n <= 4 && !(cv && cv.calm));
      if (n !== tick) { if (n <= 4 && n > 0 && tick > 0 && !(cv && cv.calm)) Snd.play('tap2', .6, n === 1 ? 1.4 : 1); tick = n; }
      if (!cv && s.ph === 'play') tense(s, leftMs); if (s.ph === 'play') pull(s);
      if (leftMs <= 0 && timeoutFn) { const f = timeoutFn; timeoutFn = null; f(); }
    }
    const gu = s.ph === 'play' && Core.game(s).ui; if (gu && gu.turn) { const d = $('#dots'), h = d && dotList(); if (d && d._h !== h) { d._h = h; d.innerHTML = h; } }
    if (!A.me || !A.conn) return;
    const rank = people().indexOf(A.me); if (rank < 0) return;
    if (rank === 0) bots();
    const done = Core.ready(s, A.p, A.a), slow = s.ph === 'play';
    let due = Infinity;
    if (s.d > 0) due = s.d + (slow && !done ? Core.T.grace : 0);
    if (done && !(slow && A.got !== 3)) due = Math.min(due, Math.max(1500, (A.doneAt = A.doneV === s.v ? A.doneAt : t, A.doneV = s.v, A.doneAt) + (slow ? 1800 : 500)));
    if (t >= due + rank * 700) move((c) => Core.next(c, A.p, A.a, 0));
  }
  function bots() { // كل لعبة تعرف كيف يلعب الآلي (ui.bot)، والقائد يحركهم
    const s = A.s; if (s.ph !== 'play' || A.got !== 3 || !A.c || key !== 'play|' + s.v) return;
    const g = Core.game(s); Core.actOf(s).forEach((i) => { if (A.p[i] && A.p[i].b && !g.done(A.a && A.a[i])) g.ui.bot(A.c, i, A.bots[s.k + i] || (A.bots[s.k + i] = {}), Math.max(0, now() - s.t0) >= s.d - 400); });
  }
  setInterval(loop, 200);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });

  $('#world').innerHTML = World.back();
  /* ---------- منع تكبير الصفحة أثناء اللعب ----------
     إصبع على العصا وإصبع على الزر يحسبهما الجوال «قرصة» فيكبّر الصفحة. نمنعها من شرح الجولة إلى نهاية المباراة، وإن كبرت نرجّعها. */
  const vv = window.visualViewport, big = () => !!vv && vv.scale > 1.02, locked = () => document.body.classList.contains('lock') && !big();
  ['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (e) => { if (locked()) e.preventDefault(); }, { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && locked() && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', (e) => { if (locked()) e.preventDefault(); });
  let last = 0; document.addEventListener('touchend', (e) => { const t = Date.now(); if (t - last < 320 && document.body.classList.contains('bigw') && locked() && e.cancelable && !e.target.closest('button,a,input')) e.preventDefault(); last = t; }, { passive: false });
  const meta = $('meta[name=viewport]'), view = meta.content; let fix = 0;
  function unzoom() { document.documentElement.classList.toggle('zoomed', big()); if (!big() || fix) return; meta.content = view + ', maximum-scale=1'; fix = setTimeout(() => { meta.content = view; fix = 0; document.documentElement.classList.toggle('zoomed', big()); }, 400); }
  if (vv) vv.addEventListener('resize', () => { document.documentElement.classList.toggle('zoomed', big()); if (document.body.classList.contains('lock')) { clearTimeout(unzoom.t); unzoom.t = setTimeout(unzoom, 350); } });
  /* ---------- البداية ---------- */
  const g = (q.get('g') || '').toLowerCase();
  if (/^[a-p]{4}$/.test(g) && Net.ready) {
    if (q.get('tv')) { document.body.classList.add('tv'); open(cloud(), g, null); }
    else if (store.get('seat') === g) rejoin(g);
    else who(g, 'join');
  } else {
    const at = tab.get('in'); // كنت داخل قبل التحديث
    if (at === 'solo') { if (!backSolo()) home(); } else if (at && Net.ready && store.get('seat') === at) rejoin(at); else home();
  }
})();
