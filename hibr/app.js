/* =========================================================
   حِبْر | لوحة الفئات على طاولة الخطّاط
   ٦ فئات، وفي كل فئة خانات ٢٠٠ و٤٠٠ و٦٠٠ (سهل ومتوسط وصعب من بنوك أثَر)
   - الفريق يختار خانة ويجاوب في وقته، وإن أخطأ فللفريق التالي فرصة واحدة ١٠ ثوانٍ
   - الصح ياخذ النقاط ويستولي على الخانة بحبره، وإن ما جاوب أحد جفّت الخانة
   - ختم الفئة: ٤ خانات من ٦ (أو ٢ من ٣ في السريعة) = ٣٠٠ زيادة
   - ثلاث وسائل لكل فريق مرة واحدة: دبل (قبل السؤال)، جوابين، حبر سري (وقت السؤال)
   الحالة كلها في G، وكل خطوة تُحفظ مع سجل التراجع، فيرجع كل شيء بعد إغلاق الصفحة.
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const K = window.HibrInk, SND = window.AtharSound, Q = window.AtharQuiz, BK = window.ATHAR_BANKS, FEEL = window.AtharFeel, KD = window.HibrKinds;
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const num = (n) => ar(Math.round(n).toLocaleString('en-US')).replace(/,/g, '٬').replace('-', '−');
  const cnt = (n, one, two, many) => (!n ? '' : n === 1 ? one : n === 2 ? two : `${ar(n)} ${n > 10 ? one : many}`);
  const plus = (n) => `\u2066+${num(n)}\u2069`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };
  const KC = 'athar-hibr-cfg', KG = 'athar-hibr-game', KU = 'athar-hibr-undo', KT = 'athar-hibr-theme';

  // ---------- ثوابت اللعبة ----------
  const INKS = [['#B8322A', 'أحمر قرمزي'], ['#1B5E9E', 'أزرق لازوردي'], ['#1C7A4F', 'أخضر زمردي'], ['#6B3A93', 'بنفسجي'], ['#B25A0C', 'زعفراني'], ['#0E6E78', 'فيروزي غامق']];
  const NAMES = ['النماء', 'الإخاء', 'العطاء', 'الوفاء'], VALS = [200, 400, 600], LV = ['سهل', 'متوسط', 'صعب'];
  const STEAL = 10, SEAL_PTS = 300, NCAT = 6, TIMES = [30, 45, 60, 90, 0];
  const HELP = {
    dbl: { t: 'دبل', s: 'قبل ما تختارون الخانة', d: '<path class="f" d="M15 6Q24 18 24 25A9 9 0 0 1 6 25Q6 18 15 6Z"/><path class="f" d="M33 14Q42 26 42 33A9 9 0 0 1 24 33Q24 26 33 14Z"/>' },
    two: { t: 'جوابين', s: 'وقت السؤال', d: '<path class="f" d="M6 8H34Q38 8 38 12V22Q38 26 34 26H20L12 33V26H10Q6 26 6 22Z"/><path d="M42 18V34Q42 38 38 38H36V43L29 38H22M14 17H30"/>' },
    sec: { t: 'حبر سري', s: 'وقت السؤال', d: '<path class="f" d="M24 5Q38 22 38 30A14 14 0 0 1 10 30Q10 22 24 5Z"/><path d="M8 42L40 10M19 30q0 6 6 6"/>' }
  };
  const TX = {
    turn: ['يله دوركم يا {t}', 'ورّونا شطارتكم يا {t}', 'السؤال عليكم يا {t}، ركّزوا', 'دور الأساطير {t}'],
    right: ['كفو يا {t}!', 'يا سلام عليكم يا {t}!', 'ضربة معلّم يا {t}!', 'ما شاء الله عليكم يا {t}!', 'هذا الشغل يا {t}!'],
    wrong: ['أفا! الجواب غلط', 'معليش، الجايات أكثر'],
    steal: ['فرصتكم يا {t}… لا تضيّعونها', '{t}، الخانة عندكم'],
    stole: ['سرقة عيني عينك يا {t}!', 'يا ساتر! {t} شالوا الخانة'],
    dry: ['جفّ الحبر… ما أحد أخذها', 'الخانة نشفت، والجايات أكثر'],
    seal: ['{t} ختموا «{c}»!', 'انختمت «{c}» لـ{t}!']
  };
  const say = (k, t = '', c = '') => pick(TX[k]).replace('{t}', t).replace('{c}', c).replace(/لـال/g, 'لل');

  // ---------- الأصوات ----------
  const FX = (() => {
    const BASE = new URL('sounds/', document.baseURI).href, buf = {}; let ctx = null;
    const N = ['quill1', 'quill2', 'quill-long', 'scratch', 'seal', 'sheet', 'glass', 'tick', 'drop1', 'drop2', 'blot'];
    const ac = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch { return null; } } if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; };
    const load = () => N.forEach((n) => { if (buf[n]) return; buf[n] = fetch(BASE + n + '.mp3').then((r) => r.arrayBuffer()).then((a) => ac().decodeAudioData(a)).catch(() => null); });
    addEventListener('pointerdown', () => { ac(); load(); }, { once: true, capture: true });
    function play(n, vol = 0.7, rate = 1) {
      if (!SND || !SND.on) return null; const c = ac(); if (!c) return null; if (!buf[n]) load();
      let node = null, dead = false;
      Promise.resolve(buf[n]).then((b) => { if (!b || dead || !SND.on) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(c.destination); s.start(); node = { s, g }; });
      return { stop() { dead = true; if (node) { try { node.g.gain.linearRampToValueAtTime(0, c.currentTime + 0.08); node.s.stop(c.currentTime + 0.1); } catch { /* انتهى */ } } } };
    }
    return { play, quill: (T) => (T > 900 ? play('quill-long', 0.75, Math.max(0.9, Math.min(1.5, 1900 / T))) : play(Math.random() < 0.5 ? 'quill1' : 'quill2', 0.7, 0.95 + Math.random() * 0.15)) };
  })();

  // ---------- الإعدادات ----------
  const cfg = Object.assign({ n: 2, names: NAMES.slice(), inks: [0, 1, 2, 3], mode: 'full', src: 'bank', time: 60, seal: true, opts: true }, store.get(KC, {}) || {});
  if (![2, 3, 4].includes(cfg.n)) cfg.n = 2;
  if (!Q || !Q.available) cfg.src = 'host';
  const saveCfg = () => store.set(KC, cfg);
  const per = () => (cfg.mode === 'fast' ? 1 : 2);      // أسئلة كل مستوى في الفئة

  let G = null, HIST = [], show_ = 'setup';
  const save = () => { if (G) { store.set(KG, G); store.set(KU, HIST); } };
  const snap = () => { HIST.push(JSON.stringify(G)); if (HIST.length > 14) HIST.shift(); };
  const T = (i = G.turn) => G.teams[i];
  const next = (i) => (i + 1) % G.teams.length;
  // حرف الفريق: أول حرف بلا «ال». الألف نحيفة لا تُرى من بعيد فنأخذ ما بعدها، وكذلك إذا تكرر الحرف
  function letters(names) {
    const used = new Set();
    return names.map((n) => { const w = n.replace(/[\u064B-\u0652]/g, '').replace(/^(فريق|أسرة|اسرة)\s+/, '').replace(/^ال(?=..)/, '').replace(/[^\u0621-\u064Aa-zA-Z]/g, ''); const L = [...w], l = L.find((c) => !used.has(c) && !'اأإآى'.includes(c)) || L.find((c) => !used.has(c)) || w[0] || '•'; used.add(l); return l; });
  }

  // =========================================================
  // التجهيز
  // =========================================================
  const chips = (box, list, cur, on) => { box.innerHTML = list.map(([v, t, s]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${String(v) === String(cur())}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`).join(''); box.onclick = (e) => { const b = e.target.closest('.chip'); if (!b || b.disabled) return; on(b.dataset.v); $$('.chip', box).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); saveCfg(); }; };
  const DROP = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 2Q22 14 22 19A10 9 0 0 1 2 19Q2 14 12 2Z"/></svg>';
  function renderTeams() {
    $('#teamInputs').innerHTML = Array.from({ length: cfg.n }, (_, i) => `<div class="tin" style="--ink:${INKS[cfg.inks[i]][0]}"><button type="button" class="ink-drop" data-i="${i}" aria-label="لون الحبر: ${INKS[cfg.inks[i]][1]}. اضغط لتغييره">${DROP}</button><input type="text" maxlength="16" data-i="${i}" value="${esc(cfg.names[i] || NAMES[i])}" aria-label="اسم الفريق ${ar(i + 1)}"></div>`).join('');
  }
  $('#teamInputs').addEventListener('input', (e) => { if (e.target.matches('input')) { cfg.names[+e.target.dataset.i] = e.target.value; saveCfg(); } });
  $('#teamInputs').addEventListener('click', (e) => {
    const b = e.target.closest('.ink-drop'); if (!b) return; const i = +b.dataset.i, used = cfg.inks.slice(0, cfg.n);
    let k = cfg.inks[i]; do k = (k + 1) % INKS.length; while (used.includes(k)); cfg.inks[i] = k;
    // لا يتكرر اللون مع الفرق المخفية لو رجعت
    for (let j = cfg.n; j < 4; j++) if (cfg.inks.slice(0, j).includes(cfg.inks[j])) cfg.inks[j] = INKS.findIndex((_, x) => !cfg.inks.slice(0, j).includes(x));
    saveCfg(); renderTeams(); FX.play('drop1', 0.7);
  });
  function notes() {
    const c = NCAT * 3 * per();
    $('#modeNote').textContent = cfg.mode === 'fast' && cfg.n === 4 ? '١٨ خانة على ٤ فرق: أول فريقين يختارون خمس خانات، والباقي أربع.' : `${ar(NCAT)} فئات و${ar(c)} ${c === 36 ? 'سؤالًا' : 'سؤالًا'}، ${ar(c / cfg.n)} لكل فريق.`;
    $('#sealNote').textContent = cfg.mode === 'fast' ? 'من يملك خانتين من ٣ يختم الفئة ويكسب ٣٠٠' : 'من يملك ٤ خانات من ٦ يختم الفئة ويكسب ٣٠٠';
    $('#optsRow').hidden = cfg.src === 'host';
  }
  function renderSetup() {
    chips($('#counts'), [[2, 'فريقين'], [3, '٣ فرق'], [4, '٤ فرق']], () => cfg.n, (v) => { cfg.n = +v; renderTeams(); notes(); });
    chips($('#modes'), [['full', 'الأصلية', '٣٦ سؤالًا'], ['fast', 'على السريع', '١٨ سؤالًا']], () => cfg.mode, (v) => { cfg.mode = v; notes(); });
    chips($('#srcs'), [['bank', 'من البنوك', 'بنك أثر وديوان'], ['host', 'من المقدّم', 'يسأل ويحكم بنفسه']], () => cfg.src, (v) => { cfg.src = v; notes(); });
    if (!Q || !Q.available) $('#srcs .chip').disabled = true;
    chips($('#times'), TIMES.map((t) => [t, t ? ar(t) : 'بلا وقت', t ? 'ثانية' : '']), () => cfg.time, (v) => { cfg.time = +v; });
    $('#sealSw').checked = cfg.seal; $('#optsSw').checked = cfg.opts;
    renderTeams(); notes();
    const s = store.get(KG, null), ok = s && s.v === 1 && s.phase !== 'over';
    $('#resumeCard').hidden = !ok;
    if (ok) $('#resumeText').textContent = `${s.teams.map((t) => `${t.n} ${num(t.score)}`).join('، ')}. باقي ${ar(s.cells.filter((c) => c.st == null).length)} خانة.`;
  }
  $('#sealSw').addEventListener('change', (e) => { cfg.seal = e.target.checked; saveCfg(); });
  $('#optsSw').addEventListener('change', (e) => { cfg.opts = e.target.checked; saveCfg(); });

  // =========================================================
  // اختيار الفئات
  // =========================================================
  let P = null;  // { cats: [{id,name,by}], start }
  const GROUPS = [
    ['إسلامي', ['islami', 'a01', 'amma', 'tabarak', 'a02', 'qari', 'a03', 'a04', 'a05', 'a06', 'a07', 'a08', 'a10', 'tarteeb_i']],
    ['السعودية', ['a13', 'haramain', 'shiarat_sa', 'matam', 'supermarket', 'hala', 'majd']],
    ['عام', ['a17', 'man', 'a09', 'a15', 'a11', 'nahw', 'shir', 'a12', 'tech', 'apps', 'logos', 'cars', 'otoor_ar', 'otoor_w', 'a19', 'a16', 'a20', 'tarteeb']],
    ['دول', ['awasem', 'flags', 'flagcolor', 'maps', 'a14']],
    ['ركّزوا وخمّنوا', ['tahaddi', 'a18', 'mathal', 'rakkez', 'rebus', 'sound', 'zoom', 'rev']],
    ['حروف وتمثيل', ['letters', 'word', 'wordg']]
  ];
  const SHORT = { a01: 'القرآن', a02: 'معاني القرآن', a03: 'أحاديث', a06: 'السيرة النبوية', a09: 'تاريخ إسلامي', a15: 'تاريخ عام', a11: 'لغة وأدب', a17: 'معلومات عامة', a18: 'ألغاز', a19: 'عالم الحيوان' };   // أسماء بنك أثر داخل حِبْر
  const bankCat = (id) => (Q ? Q.cats.find((c) => c.id === id) : null);
  const catInfo = (id) => { const own = KD.info(id); if (own) return own; const c = bankCat(id); return c && SHORT[id] ? { ...c, short: SHORT[id] } : c; };
  // فئات البنك الإسلامية أسئلتها أسهل من مستواها، فنرفعها درجة: السهل من (سهل ومتوسط)، والمتوسط من (متوسط وصعب)، والصعب من الصعب وحده
  const RAISE = new Set(['a01', 'a02', 'a03', 'a04', 'a05', 'a06', 'a07', 'a08', 'a10']);
  const UP = [[0, 1], [1, 2], [2]], isUp = (id) => RAISE.has(id), lvOf = (id, l) => (isUp(id) ? UP[l] : [l]);
  const cntOf = (id, lv) => (KD.info(id) ? KD.count(id, lv) : BK && BK.count ? BK.count(id, [...new Set(lv.flatMap((l) => lvOf(id, l)))]) : per());
  // الفئة تظهر إذا كفت أسئلتها في كل مستوى
  const enough = (id) => [0, 1, 2].every((l) => cntOf(id, [l]) >= per());
  function groupList() {
    const out = GROUPS.map(([t, ids]) => [t, ids.filter((id) => catInfo(id) && enough(id))]);
    const known = new Set(GROUPS.flatMap((g) => g[1]));
    const more = Q ? Q.cats.filter((c) => c.bank === 'athar' && !known.has(c.id) && enough(c.id)).map((c) => c.id) : [];
    if (more.length) out.push(['فئات أخرى', more]);
    if (Q) out.push(['ديوان', Q.cats.filter((c) => c.bank === 'diwan' && enough(c.id)).map((c) => c.id)]);   // ديوان آخر القائمة دائمًا
    return out.filter((g) => g[1].length);
  }
  const cntTxt = (id) => (id === 'rakkez' ? 'مشهد جديد كل مرة' : `${num(cntOf(id, [0, 1, 2]))} ${['word', 'wordg'].includes(id) ? 'كلمة' : 'سؤال'}`);
  const pTeam = () => (P.cats.length % cfg.n);
  function startPick() { P = { cats: [] }; saveCfg(); show('pick'); renderPick(true); }
  function renderPick(first) {
    const full = P.cats.length >= NCAT, i = pTeam(), nm = (cfg.names[i] || NAMES[i]).trim() || NAMES[i];
    $('#pickTurn').innerHTML = full ? '<b>الفئات جاهزة</b><span>جاهزين يا إخوان؟</span>' : `<i class="pd" style="--ink:${INKS[cfg.inks[i]][0]}">${DROP}</i><b>${esc(nm)}، اختاروا فئة</b><span>${ar(P.cats.length)} من ${ar(NCAT)}</span>`;
    $('#slots').innerHTML = Array.from({ length: NCAT }, (_, k) => { const c = P.cats[k]; return c ? `<li class="on" style="--ink:${INKS[cfg.inks[c.by]][0]}">${K.icon(c.id)}<b>${esc(c.name)}</b></li>` : `<li><span>${ar(k + 1)}</span></li>`; }).join('');
    const box = $('#groups'), openT = first ? null : ($('details[open]', box) || { dataset: {} }).dataset.g;
    box.innerHTML = groupList().map(([t, ids]) => {
      const left = ids.filter((id) => !P.cats.some((c) => c.id === id)).length;
      return `<details class="grp" name="hg" data-g="${t}" ${openT === t || (first && t === 'إسلامي') ? 'open' : ''}><summary><b>${t}</b><small>${ar(left)} ${left > 10 ? 'فئة' : 'فئات'}</small><i class="aq-chev" aria-hidden="true"></i></summary><div class="cats">${ids.map((id) => { const c = catInfo(id), n = P.cats.some((x) => x.id === id); return `<button type="button" class="cat" data-c="${id}" ${n || full ? 'disabled' : ''} aria-pressed="${n}">${K.icon(id)}<b>${esc(c.short)}</b>${cfg.src === 'bank' && BK ? `<small>${cntTxt(id)}</small>` : ''}</button>`; }).join('')}</div></details>`;
    }).join('');
    $('#customCat').hidden = cfg.src !== 'host' || full;
    $('#pickGo').disabled = !full; $('#pickUndo').disabled = !P.cats.length; $('#pickRand').disabled = full;
  }
  const addCat = (id, name) => { P.cats.push({ id, name, by: pTeam() }); if (cfg.src === 'bank') { KD.need([id]); if (BK && BK.need) BK.need([id]); } };
  $('#groups').addEventListener('click', (e) => {
    const b = e.target.closest('.cat'); if (!b || b.disabled) return;
    addCat(b.dataset.c, catInfo(b.dataset.c).short); FX.play('drop1', 0.8, 0.9 + Math.random() * 0.2); renderPick(); landSlot();
  });
  function landSlot() { const l = $$('#slots .on').pop(); if (l && !K.reduced()) l.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: FEEL ? FEEL.spring : 'ease-out' }); }
  $('#customCat').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#customName'), v = i.value.trim(); if (!v || P.cats.length >= NCAT) return; addCat('u' + Date.now(), v); i.value = ''; FX.play('drop1', 0.8); renderPick(); landSlot(); });
  $('#pickUndo').addEventListener('click', () => { P.cats.pop(); renderPick(); });
  $('#pickBack').addEventListener('click', () => { show('setup'); renderSetup(); });
  $('#pickRand').addEventListener('click', () => { const pool = shuffle(groupList().filter((g) => g[0] !== 'ديوان').flatMap((g) => g[1]).filter((id) => !P.cats.some((c) => c.id === id || c.name === catInfo(id).short))); while (P.cats.length < NCAT && pool.length) { const id = pool.pop(); addCat(id, catInfo(id).short); } FX.play('drop2', 0.8); renderPick(); landSlot(); });
  $('#pickGo').addEventListener('click', openGame);

  let opening = false;
  async function openGame() {
    if (opening || P.cats.length < NCAT) return; opening = true;
    if (cfg.src === 'bank' && BK && BK.ready) { const ids = P.cats.map((c) => c.id); await Promise.race([Promise.all([BK.ready(ids), KD.ready(ids)]), new Promise((r) => setTimeout(r, 4000))]); }
    opening = false;
    const names = Array.from({ length: cfg.n }, (_, i) => (cfg.names[i] || '').trim() || NAMES[i]), L = letters(names);
    G = {
      v: 1, mode: cfg.mode, src: cfg.src, time: cfg.time, seal: cfg.seal, opts: cfg.opts,
      teams: names.map((n, i) => ({ n, l: L[i], c: INKS[cfg.inks[i]][0], score: 0, help: { dbl: 1, two: 1, sec: 1 }, seals: 0, steals: 0, cells: 0 })),
      cats: P.cats.map((c) => ({ id: c.id, name: c.name, seal: null })), cells: [], turn: 0, arm: false, phase: 'board', cur: null, used: []
    };
    G.cats.forEach((_, c) => VALS.forEach((v, l) => { for (let k = 0; k < per(); k++) G.cells.push({ c, v, l, st: null, q: null }); }));
    await K.ready(); HIST = []; save(); show('board'); renderBoard(true); FX.play('sheet', 0.7);
  }

  // =========================================================
  // اللوحة
  // =========================================================
  const need = () => (G.mode === 'fast' ? 2 : 4);
  const NUQ = (v) => `<span class="nq" aria-hidden="true">${'<i></i>'.repeat(v / 200)}</span>`;
  const cellTag = (c, i) => {
    const t = typeof c.st === 'number' ? G.teams[c.st] : null;
    const lab = `${G.cats[c.c].name}، ${num(c.v)}${t ? `، أخذها ${t.n}` : c.st === 'dry' ? '، جفّت' : ''}`;
    return `<button type="button" class="cell ${t ? 'own' : c.st === 'dry' ? 'dry' : ''}" data-i="${i}" ${t ? `style="--ink:${t.c}"` : ''} ${c.st != null ? 'disabled' : ''} aria-label="${esc(lab)}">${t ? `<span class="ltr">${K.still(t.l, '#FFF8E8')}</span>` : c.st === 'dry' ? '<svg class="crk" viewBox="0 0 64 44" aria-hidden="true"><path class="bl" d="M14 12Q20 3 30 7 41 0 48 9 60 10 57 21 62 32 49 35 40 44 31 37 18 43 13 33 2 30 7 20 5 13 14 12Z"/><path d="M22 10l5 9-7 6 6 10M27 19l12 2 5-8M39 21l3 9 8 1M20 25l-9 0"/></svg>' : `<b>${num(c.v)}</b>${NUQ(c.v)}`}</button>`;
  };
  function renderBoard(first) {
    if (!G) return;
    $('#sheets').className = 'sheets ' + G.mode + (first && !K.reduced() ? ' deal' : '');
    $('#sheets').innerHTML = G.cats.map((cat, c) => {
      const s = cat.seal != null ? G.teams[cat.seal] : null;
      return `<article class="sheet ${s ? 'sealed' : ''}" data-c="${c}" style="--s:${c};${s ? `--ink:${s.c}` : ''}"><header>${K.icon(cat.id)}<h3>${esc(cat.name)}</h3>${s ? `<span class="mini-seal" aria-label="ختمها ${esc(s.n)}">${K.seal(s.l)}</span>` : ''}</header><div class="cells">${G.cells.map((x, i) => (x.c === c ? cellTag(x, i) : '')).join('')}</div></article>`;
    }).join('');
    if (first) setTimeout(() => $('#sheets').classList.remove('deal'), 420);
    renderSide();
    if (G.cells.every((c) => c.st != null) && G.phase === 'board') $('#turnBox').innerHTML = '<button class="btn btn-primary btn-big" id="resBtn">ورّني النتيجة</button>';
  }
  const level = (s) => { const top = Math.max(2400, ...G.teams.map((t) => t.score)); return Math.max(4, Math.min(100, s / top * 100)); };
  let turnTxt = '', turnKey = '';
  function renderSide() {
    const t = T(), key = `${G.turn}|${G.cells.filter((c) => c.st != null).length}`;
    if (key !== turnKey) { turnKey = key; turnTxt = say('turn', t.n); }
    $('#turnBox').innerHTML = `<p style="--ink:${t.c}">${esc(turnTxt)}</p>`;
    $('#wells').innerHTML = G.teams.map((x, i) => `<button type="button" class="well ${i === G.turn ? 'now' : ''}" data-i="${i}" style="--ink:${x.c};--h:${level(x.score).toFixed(1)}%" aria-label="${esc(x.n)}، ${num(x.score)} نقطة. اضغط لتعديل النقاط">
      <span class="jar"><i class="liq"></i><i class="shine"></i><em>${K.still(x.l, '#FFF8E8', x.c)}</em></span><span class="wn"><b>${esc(x.n)}</b><strong data-s="${x.score}">${num(x.score)}</strong><small class="hd">${['dbl', 'two', 'sec'].map((h) => `<i class="${x.help[h] ? 'on' : ''}"></i>`).join('')}${x.seals ? `<span>${cnt(x.seals, 'ختم', 'ختمين', 'أختام')}</span>` : ''}</small></span></button>`).join('');
    $('#helps').innerHTML = Object.keys(HELP).map((h) => { const o = t.help[h], a = h === 'dbl' && G.arm; return `<button type="button" class="help ${a ? 'armed' : ''} ${o ? '' : 'gone'}" data-h="${h}" ${h === 'dbl' && (o || a) && G.phase === 'board' ? '' : 'disabled'} ${h === 'dbl' ? `aria-pressed="${!!a}"` : ''}><svg class="hi" viewBox="0 0 48 48" aria-hidden="true">${HELP[h].d}</svg><b>${HELP[h].t}</b><small>${a ? 'الخانة الجاية بضعفها' : o ? HELP[h].s : 'راحت'}</small></button>`; }).join('');
    $('#helps').style.setProperty('--ink', t.c);
    $('#undoBtn').disabled = !HIST.length;
  }
  $('#helps').addEventListener('click', (e) => {
    const b = e.target.closest('[data-h="dbl"]'); if (!b || b.disabled || G.phase !== 'board') return;
    G.arm = !G.arm; FX.play('glass', 0.8, G.arm ? 1 : 0.8); save(); renderSide();
  });

  // اختيار الخانة: قطرة تنزل فورًا، ثم تكبر الخانة إلى رقعة السؤال
  $('#sheets').addEventListener('pointerdown', (e) => { const b = e.target.closest('.cell'); if (b && !b.disabled) b.classList.add('press'); }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((k) => $('#sheets').addEventListener(k, () => $$('.cell.press').forEach((b) => b.classList.remove('press')), true));
  $('#sheets').addEventListener('click', (e) => { const b = e.target.closest('.cell'); if (b && !b.disabled && G.phase === 'board') openCell(+b.dataset.i, b); });
  $('#turnBox').addEventListener('click', (e) => { if (e.target.id === 'resBtn') endGame(); });

  function drawQ(cell) {
    if (G.src !== 'bank' || !Q) return null;
    const id = G.cats[cell.c].id; if (KD.info(id)) return KD.draw(id, cell.l, G.used);
    const x = Q.next({ cats: [id], levels: lvOf(id, cell.l) }, { filter: (r) => !G.used.includes(r[3]) });
    if (x) G.used.push(x.q);
    return x ? { q: x.q, o: x.opts, k: x.correct, a: x.answer, cite: x.cite || '' } : null;
  }
  const optsOn = (cell) => G.opts && !(cell.l === 2 && cell.q && cell.q.t === 'mix');   // الصعب من «تحدي الصور» يبدأ بلا خيارات، ويكشفها زر «اعرض الخيارات»
  function openCell(i, el) {
    const cell = G.cells[i], t = T(), r = el ? el.getBoundingClientRect() : null, own = G.src === 'bank' && KD.info(G.cats[cell.c].id);
    if (own && !KD.loaded(own.id)) { KD.need([own.id]); toast('الأسئلة قاعدة توصل… جرّبوا بعد ثانية'); return; }
    seq++;
    const w8 = $('.sheet.waiting'); if (w8) { const c = G.cats[+w8.dataset.c]; toast(`${say('seal', G.teams[c.seal].n, c.name)} ${plus(SEAL_PTS)}`); }   // ختم لم ينزل بعد: نعلنه ونكمل
    $$('.big-seal,.ghost').forEach((x) => x.remove()); if (w8 || $('.cblob')) renderBoard();
    if (!cell.q) cell.q = drawQ(cell);          // قبل اللقطة: السؤال يثبت على خانته حتى لو تراجع المقدّم
    snap();
    const dbl = !!G.arm; if (dbl) { t.help.dbl = 0; G.arm = false; }
    G.cur = { i, team: G.turn, dbl, two: false, twoN: 0, sec: false, wrong: [], seen: false, opts: optsOn(cell), left: G.time, res: null };
    G.phase = 'q'; save();
    FX.play('drop1', 0.9, 0.92 + Math.random() * 0.16);
    renderQ(true, r); begin();
  }

  // ---------- بداية السؤال حسب نوعه: التمثيل ينتظر الممثّل، والمشهد يظهر ثم يختفي، والصوت يُسمع أولًا، ثم يمشي الوقت ----------
  const PREP = { act: 'act', scene: 'scene', snd: 'snd', rev: 'snd', qari: 'snd' };
  let lookT = 0;
  const cq = () => (G && G.cur ? G.cells[G.cur.i].q : null);
  function begin() {
    const q = cq(), p = q && PREP[q.t]; G.cur.prep = p || ''; G.cur.heard = false; G.cur.look = false; G.cur.ord = []; clearTimeout(lookT);
    if (!p) { clock(true); return; }
    clock(false); save(); renderQ();
    if (p === 'scene') setTimeout(() => { if (cq() === q && G.cur.prep === 'scene' && !G.cur.look) look(); }, K.reduced() ? 0 : 320);
    if (p === 'snd' && KD.on()) setTimeout(() => { if (cq() === q && G.cur.prep === 'snd') hear(); }, 420);
  }
  function go() { if (!G.cur) return; clearTimeout(lookT); G.cur.prep = ''; G.cur.look = false; save(); renderQ(); clock(true); }
  function look() {
    const q = cq(), s = q.s; G.cur.look = true; renderQ();
    Promise.all($$('.scn img', card).map((i) => i.decode().catch(() => {}))).then(() => { if (cq() !== q || !G.cur.look) return; const b = $('.scn-t', card); if (b) b.classList.add('run'); lookT = setTimeout(() => { if (cq() === q && G.cur && G.cur.look) { FX.play('sheet', 0.6); go(); } }, s.sec * 1000); });
  }
  function hear(fwd) {
    const q = cq(), C = G.cur; if (!q) return;
    if (!KD.on()) { SND.toggle(); ps(); }                         // ضغط زر التشغيل وهو مكتوم: يبي يسمع
    KD.play(q, (err) => { if (err) toast('الصوت ما اشتغل… جرّبوا مرة ثانية أو غيّروا السؤال'); if (G && G.cur === C && !C.heard) { C.heard = !err; if (C.prep === 'snd' && G.phase === 'q') go(); else renderQ(); } }, fwd);
    const b = $(`.q-play[data-a="${fwd ? 'fwd' : 'play'}"]`, card); if (b) b.classList.add('on');
  }


  // =========================================================
  // رقعة السؤال
  // =========================================================
  const wrap = $('#qwrap'), card = $('#qcard');
  const who = () => (G.phase === 'steal' ? next(G.cur.team) : G.cur.team);
  const worth = () => G.cells[G.cur.i].v * (G.cur.dbl && G.phase !== 'steal' ? 2 : 1);
  function renderQ(fresh, from) {
    const C = G.cur; if (!C) return;
    const cell = G.cells[C.i], cat = G.cats[cell.c], q = cell.q, st = G.phase, tm = G.teams[who()], done = st === 'done';
    const wait = !done && (C.prep === 'act' || C.prep === 'scene'), open = done || C.seen, showO = q && q.o && !wait && (C.opts || open) && !(open && q.t === 'mix'), res = C.res;
    const color = done ? (res.t != null ? G.teams[res.t].c : 'var(--dry)') : tm.c;
    card.style.setProperty('--ink', color); card.className = 'qcard ' + st + (q && q.t ? ` k-${q.t}${q.ph ? ' ph' : ''}${open ? ' lit' : ''}${fresh ? ' new' : ''}` : '') + (wait ? ' wait' : '') + (done ? (res.t != null ? ' won' : ' none') : '');
    card.innerHTML = `
      <header class="q-top"><span class="q-cat">${K.icon(cat.id)}<b>${esc(cat.name)}</b></span><span class="q-val">${num(done ? cell.v * (C.dbl && !res.steal ? 2 : 1) : worth())}${NUQ(cell.v)}${C.dbl && st !== 'steal' && !(done && res.steal) ? '<em>دبل</em>' : ''}</span></header>
      ${done ? '' : `<div class="q-clock"><button type="button" class="ck" data-a="pause" aria-label="وقّف الوقت أو كمّله"><b id="ckN"></b><small id="ckS"></small></button><div class="ink-line"><i id="ckI"></i></div></div>`}
      <p class="q-who" aria-live="assertive">${done ? esc(res.msg) : `<i class="pd">${DROP}</i>${esc(C.msg || (st === 'steal' ? say('steal', tm.n) : `الجواب عند ${tm.n}`))}`}</p>
      <div class="q-body">${q ? `${q.t === 'seq' ? '' : KD.media(q, C, open)}<p class="q-text ${q.q.length > 110 ? 'long' : ''} ${q.t || q.y ? 'sub' : ''}">${esc(wait && q.t === 'scene' ? (C.look ? 'ركّزوا… بيختفي بعد شوي' : 'مشهد فيه رسوم، شوفوه زين ثم يختفي') : q.q)}</p>${q.t === 'seq' ? KD.media(q, C, open) : ''}` : `<p class="q-text host">اسألهم يا مقدّم… واحكم على جوابهم</p>`}
      ${showO ? `<div class="q-opts ${q.oy ? 'ayat' : ''}">${q.o.map((o, k) => `<button type="button" class="opt ${C.wrong.includes(k) ? 'no' : ''} ${(done || C.seen) && k === q.k ? 'ok' : ''}" data-k="${k}" ${done || C.wrong.includes(k) ? 'disabled' : ''}><i>${'أبجدهـ'[k]}</i><span>${esc(o)}</span></button>`).join('')}</div>` : q && q.o && !wait && !open ? '<button type="button" class="btn q-showo" data-a="opts">اعرض الخيارات</button>' : ''}
      ${q && !showO && open && q.t !== 'seq' ? `<p class="q-ans">${esc(q.a)}</p>` : ''}${done && q && q.cite ? `<p class="q-cite">${esc(q.cite)}</p>` : ''}</div>
      ${done ? `<div class="q-foot one">${res.t != null ? `<strong class="gain">${plus(res.p)}</strong>` : ''}<button type="button" class="btn btn-primary btn-big" data-a="next">تمام، نكمّل</button><button type="button" class="btn btn-sm" data-a="undo">تراجع</button></div>` : `
      <div class="q-helps" role="group" aria-label="وسائل وقت السؤال">${st === 'q' ? ['two', 'sec'].map((h) => { const on = C[h], has = tm.help[h]; return `<button type="button" class="help sm ${on ? 'armed' : ''} ${has || on ? '' : 'gone'}" data-h="${h}" ${has && !on && !C.seen ? '' : 'disabled'}><svg class="hi" viewBox="0 0 48 48" aria-hidden="true">${HELP[h].d}</svg><b>${HELP[h].t}</b><small>${on ? 'شغّالة' : has ? 'استعملوها' : 'راحت'}</small></button>`; }).join('') : ''}</div>
      <div class="q-foot"><button type="button" class="btn ok" data-a="yes" ${wait ? 'disabled' : ''}><svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>صح</button><button type="button" class="btn bad" data-a="no" ${wait ? 'disabled' : ''}><svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>غلط</button>
      ${q ? `<button type="button" class="btn btn-sm" data-a="seen" ${C.seen ? 'disabled' : ''}>اكشف الجواب</button><button type="button" class="btn btn-sm" data-a="swap">غيّر السؤال</button>` : ''}<button type="button" class="btn btn-sm" data-a="undo">تراجع</button></div>`}`;
    if (fresh) {
      wrap.hidden = false; document.documentElement.classList.add('q-open');
      if (from && !K.reduced()) {
        const r = card.getBoundingClientRect(), sx = from.width / r.width, sy = from.height / r.height;
        card.animate([{ transform: `translate(${from.left + from.width / 2 - r.left - r.width / 2}px,${from.top + from.height / 2 - r.top - r.height / 2}px) scale(${sx},${sy})`, opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.16,1,.3,1)' });
        wrap.animate([{ backgroundColor: 'transparent' }, {}], { duration: 200 }); setTimeout(() => FX.play('sheet', 0.55), 60);
      }
      const f = $('.q-text', card); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
    }
    if (KD.playing()) { const b = $('.q-play', card); if (b) b.classList.add('on'); }
    paintClock();
  }

  // ---------- الوقت ----------
  let tick = 0, running = false, lastS = -1, endAt = 0;
  const limit = () => (G.phase === 'steal' ? STEAL : G.time);
  function clock(on) {
    clearInterval(tick); running = false; if (!G || !G.cur || G.phase === 'done' || !limit()) { paintClock(); return; }
    if (on) { running = true; lastS = Math.ceil(G.cur.left); endAt = performance.now() + G.cur.left * 1000; tick = setInterval(beat, 100); }
    paintClock();
  }
  function beat() {
    if (!G || !G.cur) { clearInterval(tick); return; }
    G.cur.left = Math.max(0, (endAt - performance.now()) / 1000);
    const s = Math.ceil(G.cur.left);
    if (s !== lastS) { lastS = s; if (s > 0 && s <= 5) FX.play('tick', 0.9, s === 1 ? 1.25 : 1); if (s % 5 === 0) save(); }
    paintClock();
    if (G.cur.left <= 0) { clearInterval(tick); running = false; timeout(); }
  }
  function paintClock() {
    const n = $('#ckN', card); if (!n) return; const L = limit(), C = G.cur;
    if (!L) { n.textContent = '∞'; $('#ckS', card).textContent = 'بلا وقت'; $('#ckI', card).style.transform = 'none'; return; }
    n.textContent = ar(Math.ceil(C.left)); $('#ckS', card).textContent = running ? 'اضغط للإيقاف' : C.prep ? 'واقف' : 'كمّل الوقت';
    $('#ckI', card).style.transform = `scaleX(${(C.left / L).toFixed(4)})`; card.classList.toggle('hot', running && C.left <= 5); card.classList.toggle('held', !running);
  }

  // ---------- التحكيم ----------
  let click = null;   // موضع آخر ضغطة: منها تنتشر بقعة الحبر
  function finishQ(t, steal, msg) {
    const C = G.cur, cell = G.cells[C.i], p = t != null ? cell.v * (C.dbl && !steal ? 2 : 1) : 0;
    clearInterval(tick); running = false; KD.stop(); clearTimeout(lookT);
    if (t != null) { G.teams[t].score += p; G.teams[t].cells++; if (steal) G.teams[t].steals++; }
    C.res = { t, p, steal, msg }; G.phase = 'done'; save(); renderQ();
    if (t != null) inkCard(G.teams[t].c); else { FX.play('blot', 0.6, 0.8); }
  }
  function inkCard(color) {
    FX.play('scratch', 0.8); if (SND && SND.on) setTimeout(() => FX.play('drop2', 0.7), 60);
    if (K.reduced()) return;
    const r = card.getBoundingClientRect(), x = click ? click.x : r.left + r.width / 2, y = click ? click.y : r.top + r.height / 2;
    const s = document.createElement('span'); s.className = 'splat'; s.style.cssText = `left:${x - r.left}px;top:${y - r.top}px;--ink:${color}`; s.innerHTML = K.blob(20); card.append(s);
    const big = Math.hypot(r.width, r.height) / 74;
    s.firstElementChild.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: `scale(${big * 0.62})`, opacity: 1, offset: 0.55 }, { transform: `scale(${big})`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => s.remove();
    K.splash(x, y, color, 26);
  }
  function judge(ok, k = null) {
    const C = G.cur; if (!C || (G.phase !== 'q' && G.phase !== 'steal')) return;
    snap(); C.msg = '';
    if (ok) {
      const st = G.phase === 'steal', t = who(); finishQ(t, st, say(st ? 'stole' : 'right', G.teams[t].n)); return;
    }
    if (k != null && k >= 0) C.wrong.push(k); C.ord = [];
    FX.play('blot', 0.9);
    if (click) K.splash(click.x, click.y, G.teams[who()].c, 9, 0.5);
    if (!K.reduced()) card.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 260 });
    if (G.phase === 'q' && C.two && !C.twoN && !C.seen) { C.twoN = 1; C.msg = 'أفا! باقي لكم جواب ثاني'; save(); renderQ(); return; }
    miss(pick(TX.wrong));
  }
  // الفريق ما أصاب: فرصة للتالي، أو تجف الخانة
  function miss(msg) {
    const C = G.cur;
    if (G.phase === 'steal') { finishQ(null, false, say('dry')); return; }
    if (C.seen) { finishQ(null, false, say('dry')); return; }          // الجواب انكشف
    if (C.sec) { finishQ(null, false, 'حبر سري… ما فيه سرقة، والخانة جفّت'); return; }
    G.phase = 'steal'; C.left = STEAL; C.msg = `${msg}… ${say('steal', G.teams[next(C.team)].n)}`; save(); renderQ(); clock(true);
  }
  function timeout() { snap(); FX.play('blot', 0.7, 1.2); miss('خلص الوقت!'); }

  function useHelp(h) {
    const C = G.cur, t = G.teams[C.team]; if (G.phase !== 'q' || !t.help[h] || C[h] || C.seen) return;
    snap(); t.help[h] = 0; C[h] = true; C.msg = h === 'two' ? 'معكم جوابين، فكّروا زين' : 'حبر سري… ما أحد يسرقها منكم'; FX.play('glass', 0.8); save(); renderQ();
  }

  // إغلاق الرقعة: ترجع إلى خانتها، ينتشر الحبر، ثم يُكتب الحرف، ثم الختم إن وُجد
  let anims = [], fast = false, seq = 0;   // fast: ضغطة أثناء الحركة تختصر ما بقي منها. seq: فتح سؤال جديد يلغيها
  const skipAll = () => { fast = true; const l = anims; anims = []; l.forEach((a) => a()); };
  addEventListener('pointerdown', () => skipAll(), true);
  function nextTurn() {
    const C = G.cur; if (!C || G.phase !== 'done') return;
    snap();
    const cell = G.cells[C.i], cat = G.cats[cell.c], t = C.res.t; let sealed = false;
    cell.st = t != null ? t : 'dry';
    if (t != null && G.seal && cat.seal == null && G.cells.filter((x) => x.c === cell.c && x.st === t).length >= need()) { cat.seal = t; G.teams[t].score += SEAL_PTS; G.teams[t].seals++; sealed = true; }
    const i = C.i; G.cur = null; G.phase = 'board'; G.turn = next(C.team); save();
    fast = false; const my = ++seq, from = card.getBoundingClientRect(); wrap.hidden = true; document.documentElement.classList.remove('q-open');
    renderBoard();
    const el = $(`.cell[data-i="${i}"]`), sh = el.closest('.sheet');
    if (sealed) sh.classList.add('waiting');
    countUp();
    if (K.reduced()) { if (sealed) { FX.play('seal', 1); toast(say('seal', G.teams[t].n, cat.name) + ' ' + plus(SEAL_PTS)); sh.classList.remove('waiting'); } return; }
    const to = el.getBoundingClientRect(), gh = document.createElement('div'); gh.className = 'ghost'; gh.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px`; document.body.append(gh);
    gh.animate([{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width},${from.height / to.height})`, opacity: 0.9 }, { transform: 'none', opacity: 0.4 }], { duration: 230, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = () => gh.remove();
    if (t != null) {
      const l = $('.ltr', el); l.textContent = ''; el.classList.add('fill');
      const b = document.createElement('span'); b.className = 'cblob'; b.innerHTML = K.blob(14); el.prepend(b);
      const k = Math.hypot(to.width, to.height) / 66;
      const a = b.firstElementChild.animate([{ transform: 'scale(0)' }, { transform: `scale(${k})` }], { duration: 420, delay: 160, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
      let w = null; const letter = () => { if (!el.isConnected || my !== seq) return; el.classList.remove('fill'); b.remove(); if (fast) { l.innerHTML = K.still(G.teams[t].l, '#FFF8E8'); if (sealed) stamp(sh, t, cat); return; } w = K.write(l, G.teams[t].l, { color: '#FFF8E8', play: FX.quill, ms: 520 }); w.done.then(() => { if (sealed && my === seq) stamp(sh, t, cat); }); anims.push(() => w.skip()); };
      setTimeout(() => FX.play('scratch', 0.6), 160); a.onfinish = letter; anims.push(() => a.finish());
    } else { FX.play('blot', 0.5, 0.7); el.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 220 }); }
  }

  // ختم الفئة: الحركة المميزة. ينزل كبيرًا بقوة، تهتز الرقعة، ويترك أثره
  function stamp(sh, t, cat) {
    if (!sh.isConnected) return;
    if (fast) { FX.play('seal', 1); sh.classList.remove('waiting'); toast(`${say('seal', G.teams[t].n, cat.name)} ${plus(SEAL_PTS)}`); return; }
    const r = sh.getBoundingClientRect(), s = document.createElement('div'), z = Math.min(r.width, r.height) * 0.98;
    s.className = 'big-seal'; s.style.cssText = `--ink:${G.teams[t].c};width:${z}px;height:${z}px;left:${r.left + r.width / 2 - z / 2}px;top:${r.top + r.height / 2 - z / 2}px`; s.innerHTML = K.seal(G.teams[t].l); document.body.append(s);
    const settle = () => { s.remove(); sh.classList.remove('waiting'); };
    const a = s.animate([{ transform: 'translateY(-60px) scale(3.4) rotate(-26deg)', opacity: 0 }, { transform: 'translateY(-60px) scale(3) rotate(-22deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(.94) rotate(-9deg)', opacity: 1, offset: 0.8 }, { transform: 'scale(1) rotate(-9deg)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.7,0,.9,.5)', fill: 'forwards' });
    let hit = false; const land = () => {
      if (hit) return; hit = true; FX.play('seal', 1); if (navigator.vibrate) try { navigator.vibrate([40, 30, 70]); } catch { /* تجاهل */ }
      K.splash(r.left + r.width / 2, r.top + r.height / 2, G.teams[t].c, 40, 1.3);
      sh.animate([{ transform: 'none' }, { transform: 'translateY(7px) rotate(.7deg) scale(.985)' }, { transform: 'translateY(-3px) rotate(-.4deg)' }, { transform: 'none' }], { duration: 320 });
      $('.sheets').animate([{ transform: 'none' }, { transform: 'translateY(4px)' }, { transform: 'none' }], { duration: 200 });
      toast(`${say('seal', G.teams[t].n, cat.name)} ${plus(SEAL_PTS)}`);
      const o = s.animate([{ opacity: 1 }, { opacity: 1, offset: 0.65 }, { opacity: 0, transform: 'scale(.5) rotate(-9deg)' }], { duration: 1150, easing: 'ease-in', fill: 'forwards' }); o.onfinish = settle; anims.push(() => o.finish());
    };
    setTimeout(land, 300); a.onfinish = land; anims.push(() => a.finish());
  }
  let shown = {};
  function countUp() {
    G.teams.forEach((x, i) => { const e = $(`.well[data-i="${i}"] strong`), a = shown[i] == null ? x.score : shown[i]; shown[i] = x.score; if (!e || a === x.score || K.reduced()) return; const t0 = performance.now(), st = (t) => { if (!e.isConnected) return; const k = Math.min(1, (t - t0) / 600); e.textContent = num(a + (x.score - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); const w = e.closest('.well'), l = $('.liq', w), h = w.style.getPropertyValue('--h'); w.style.setProperty('--h', Math.max(4, a / Math.max(2400, ...G.teams.map((z) => z.score)) * 100) + '%'); void l.offsetWidth; w.style.setProperty('--h', h); });
  }

  // ضغط مطوّل يكشف كلمة التمثيل ما دام الإصبع عليها
  card.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-peek]'); if (b) b.classList.add('peek'); });
  ['pointerup', 'pointercancel', 'blur'].forEach((k) => addEventListener(k, () => $$('.peek').forEach((b) => b.classList.remove('peek'))));
  card.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-peek]')) e.preventDefault(); });
  card.addEventListener('pointerdown', (e) => { click = { x: e.clientX, y: e.clientY }; });
  card.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (b.dataset.s != null) { const o = G.cur.ord = G.cur.ord || [], v = +b.dataset.s, n = o.indexOf(v); if (n >= 0) o.splice(n, 1); else o.push(v); FX.play('drop2', 0.5, 1 + o.length * 0.06); save(); renderQ(); return; }
    if (b.dataset.k != null) { const k = +b.dataset.k; judge(k === G.cells[G.cur.i].q.k, k); return; }
    if (b.dataset.h) { useHelp(b.dataset.h); return; }
    if (a === 'yes') judge(true);
    else if (a === 'no') judge(false);
    else if (a === 'play' || a === 'fwd') hear(a === 'fwd');
    else if (a === 'look') look();
    else if (a === 'go') go();
    else if (a === 'ord') judge(G.cur.ord.every((v, k) => v === k));
    else if (a === 'pause' && G.cur.prep) { if (G.cur.prep === 'snd') go(); }
    else if (a === 'pause') { FX.play('drop2', 0.4, 1.2); clock(!running); save(); }
    else if (a === 'opts') { snap(); G.cur.opts = true; save(); renderQ(); }
    else if (a === 'seen') { snap(); clearTimeout(lookT); G.cur.prep = ''; G.cur.look = false; G.cur.seen = true; clock(false); save(); renderQ(); }
    else if (a === 'swap') { const c = G.cells[G.cur.i], q = drawQ(c); if (!q) { toast('ما بقي سؤال ثاني بهذا المستوى'); return; } snap(); KD.stop(); c.q = q; G.cur.wrong = []; G.cur.seen = false; if (G.opts) G.cur.opts = optsOn(c); G.cur.left = limit(); save(); renderQ(); if (G.phase === 'q') begin(); else { G.cur.prep = ''; clock(true); } }
    else if (a === 'next') nextTurn();
    else if (a === 'undo') undo();
  });
  addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea') || !$('#confirm').hidden || !$('#scoreModal').hidden) return;
    if (!G || wrap.hidden) return;
    if (e.key === 'Enter' && G.phase === 'done' && !e.target.closest('button')) { e.preventDefault(); nextTurn(); }
    if (e.key === ' ' && G.phase !== 'done' && !G.cur.prep && !e.target.closest('button')) { e.preventDefault(); clock(!running); }
  });

  // ---------- التراجع والتعديل ----------
  function undo() {
    if (!HIST.length) { toast('ما فيه شي نتراجع عنه!'); return; }
    skipAll(); $$('.big-seal,.ghost').forEach((x) => x.remove()); clearInterval(tick); running = false;
    KD.stop(); clearTimeout(lookT); G = JSON.parse(HIST.pop()); if (G.cur) G.cur.look = false; shown = {}; save(); show('board'); renderBoard();
    if (G.cur) { renderQ(wrap.hidden); clock(false); } else { wrap.hidden = true; document.documentElement.classList.remove('q-open'); }
    toast('رجّعنا الحركة… ولا كأن شي صار');
  }
  $('#undoBtn').addEventListener('click', undo);
  let scI = 0;
  $('#wells').addEventListener('click', (e) => { const b = e.target.closest('.well'); if (!b) return; scI = +b.dataset.i; snap(); $('#scT').textContent = `نقاط ${G.teams[scI].n}`; $('#scV').textContent = num(G.teams[scI].score); $('#scoreModal').dataset.v = G.teams[scI].score; $('#scoreModal').hidden = false; $('#scOk').focus(); });
  $('#scoreModal').addEventListener('click', (e) => {
    const d = e.target.closest('[data-d]'); if (d) { G.teams[scI].score += +d.dataset.d; $('#scV').textContent = num(G.teams[scI].score); return; }
    if (e.target.id === 'scOk' || e.target.id === 'scoreModal') { $('#scoreModal').hidden = true; if (+$('#scoreModal').dataset.v === G.teams[scI].score) HIST.pop(); shown = {}; save(); renderBoard(); }
  });

  // =========================================================
  // النهاية
  // =========================================================
  let winW = [];
  function endGame() {
    clearInterval(tick); G.phase = 'over'; G.cur = null; save(); store.del(KG); store.del(KU);
    const R = G.teams.map((t, i) => ({ t, i })).sort((a, b) => b.t.score - a.t.score), top = R[0].t.score, W = R.filter((x) => x.t.score === top), tie = W.length > 1, none = top <= 0;
    $('#toast').hidden = true; show('victory'); const box = $('#winBox');
    box.innerHTML = `<article class="diploma" style="--ink:${W[0].t.c}">
      <p class="w-kick">${none ? 'ولا نقطة!؟' : tie ? 'راس براس!' : 'الفائز بلا منازع'}</p>
      <div class="w-names">${none ? '<p>نعيدها؟</p>' : W.map((x) => `<div class="w-name" style="--ink:${x.t.c}" data-n="${esc(x.t.n)}"></div>`).join('<span class="w-and">و</span>')}</div>
      ${none ? '' : `<p class="w-pts">${tie ? `كل فريق بـ${num(top)}… ما أحد غلب أحد!` : `${num(top)} نقطة وتستاهلون!`}</p><div class="w-seal" hidden>${K.seal(W[0].t.l)}</div>`}
      <ol class="w-list">${R.map((x) => `<li style="--ink:${x.t.c}"><b>${ar(R.findIndex((y) => y.t.score === x.t.score) + 1)}</b><span>${esc(x.t.n)}</span><small>${cnt(x.t.cells, 'خانة', 'خانتين', 'خانات') || 'بلا خانات'}${x.t.steals ? `، منها ${cnt(x.t.steals, 'سرقة', 'سرقتين', 'سرقات')}` : ''}${x.t.seals ? `، و${cnt(x.t.seals, 'ختم', 'ختمين', 'أختام')}` : ''}</small><strong>${num(x.t.score)}</strong></li>`).join('')}</ol>
      <div class="w-btns"><button class="btn btn-primary btn-big" id="againBtn">نعيدها؟</button><button class="btn" id="teamsBtn">نغيّر الفرق</button></div></article>`;
    if (none) return;
    (async () => {
      const r = window.AtharFinale ? await AtharFinale.play({ list: R.map((x) => ({ name: x.t.n, color: x.t.c, pts: x.t.score, text: `${num(x.t.score)} نقطة` })), team: true, again: '#againBtn', cls: 'btn' }) : 'off';
      if (!box.isConnected || show_ !== 'victory') return;
      winW = [];
      for (const e of $$('.w-name', box)) { const w = K.write(e, e.dataset.n, { color: getComputedStyle(e).getPropertyValue('--ink').trim(), play: FX.quill, ms: 1500 }); anims.push(() => w.skip()); await w.done; }
      if (!box.isConnected || show_ !== 'victory') return;
      const cols = W.map((x) => x.t.c).concat('#C79A3B', '#FFF1CC'); if (SND && r !== 'done') SND.winner();
      K.confetti(cols); const b = $('.w-names', box).getBoundingClientRect(); K.splash(b.left + b.width * 0.2, b.top + b.height / 2, W[0].t.c, 34, 1.2); K.splash(b.left + b.width * 0.8, b.top + b.height / 2, W[W.length - 1].t.c, 34, 1.2);
      const s = $('.w-seal', box); if (s && !tie) { s.hidden = false; if (!K.reduced()) s.animate([{ transform: 'scale(3) rotate(-24deg)', opacity: 0 }, { transform: 'scale(.94) rotate(-10deg)', opacity: 1, offset: 0.8 }, { transform: 'rotate(-10deg)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.7,0,.9,.5)' }); setTimeout(() => FX.play('seal', 0.9), 240); }
      setTimeout(() => { if (show_ === 'victory') K.confetti(cols, 60); }, 900);
    })();
  }
  $('#winBox').addEventListener('click', (e) => { if (e.target.id === 'againBtn') { startPick(); } if (e.target.id === 'teamsBtn') { show('setup'); renderSetup(); } });

  // =========================================================
  // عام
  // =========================================================
  function show(id) { show_ = id; $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + id)); scrollTo(0, 0); if (id === 'setup') hero(); }
  let tst = 0; function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tst); tst = setTimeout(() => { e.hidden = true; }, 2600); }
  function ask(t, p, y, n) { return new Promise((res) => { const m = $('#confirm'); $('#cfT').textContent = t; $('#cfP').textContent = p; $('#cfY').textContent = y; $('#cfN').textContent = n; m.hidden = false; $('#cfY').focus(); const end = (v) => { m.hidden = true; $('#cfY').onclick = $('#cfN').onclick = null; res(v); }; $('#cfY').onclick = () => end(true); $('#cfN').onclick = () => end(false); }); }
  $('#endBtn').addEventListener('click', async () => { if (await ask('خلاص، نوقف هنا؟', 'بنعدّ ونعلن الفائز قدّام الكل', 'إيه، علّن الفائز', 'لا، كمّلوا')) endGame(); });
  $('#homeBtn').addEventListener('click', async () => { if (await ask('تبي تطلع من اللعبة يا معلم؟', 'اللعبة محفوظة، تقدر تكمّلها بعدين', 'إيه، طلّعني', 'لا، هوّنت')) { show('setup'); renderSetup(); } });
  $('#startBtn').addEventListener('click', async () => { const s = store.get(KG, null); if (s && s.phase !== 'over' && !(await ask('تبي تهدم كل شي وتبدأ من جديد؟', 'اللعبة المحفوظة بتروح عليكم', 'إيه، من جديد', 'لا، هوّنت'))) return; store.del(KG); store.del(KU); G = null; HIST = []; $('#resumeCard').hidden = true; startPick(); });
  $('#resumeBtn').addEventListener('click', async () => {
    await K.ready();
    G = store.get(KG, null); if (!G) return renderSetup(); HIST = store.get(KU, []) || []; shown = {};
    const old = G.cats.find((c) => c.id === 'nasheed'); if (old) { const id = ['islami', 'shir', 'mathal', 'hala', 'awasem', 'flags', 'maps'].find((x) => !G.cats.some((c) => c.id === x)); Object.assign(old, { id, name: KD.info(id).name }); HIST = []; }   // لعبة محفوظة قبل حذف «أناشيد»: تحل محلها فئة ثانية
    turnKey = ''; show('board'); renderBoard(true);
    if (G.src === 'bank') { KD.need(G.cats.map((c) => c.id)); if (BK && BK.need) BK.need(G.cats.map((c) => c.id)); } if (G.cur) G.cur.look = false;
    if (G.cur) { renderQ(true); clock(false); }   // السؤال يرجع والوقت واقف حتى يكمّله المقدّم
  });
  $('#discardBtn').addEventListener('click', async () => { if (await ask('نشيل اللعبة المحفوظة؟', 'اللعبة الحالية بتروح عليكم', 'إيه، شيلها', 'لا، هوّنت')) { store.del(KG); store.del(KU); G = null; HIST = []; renderSetup(); } });
  addEventListener('pagehide', save);

  const themes = () => $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === document.documentElement.dataset.theme)));
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { const t = b.dataset.setTheme; document.documentElement.dataset.theme = t; try { localStorage.setItem(KT, t); if (t !== 'hibr') localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ } themes(); }));
  const sb = $('#soundBtn'), ps = () => sb.setAttribute('aria-pressed', String(!!(SND && SND.on)));
  sb.addEventListener('click', () => { if (SND) { SND.toggle(); if (!SND.on) KD.stop(); toast(SND.on ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم'); } ps(); });
  function hero() { const h = $('#heroWord'); if (h) K.write(h, 'حِبْر', { color: 'var(--word)', ms: 1500 }); }
  themes(); ps(); renderSetup(); hero();
  window.__HIBR = { get G() { return G; }, get H() { return HIST; }, set left(v) { if (G && G.cur) { G.cur.left = v; endAt = performance.now() + v * 1000; } } };
})();
