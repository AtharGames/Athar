/* =========================================================
   حروف | الربط مع «جرس أثَر» (اختياري)
   شاشة حروف تفتح غرفة في قاعدة بيانات الجرس نفسها (../buzzer/net.js)،
   والمشاركون يدخلون من صفحة الجرس المعتادة (../buzzer/play.html?r=الرمز).
   - المقدّم يوزّع المشاركين على الفريقين (الجديد يروح للفريق الأقل)
   - أسرع ضغطة تقفل الجرس وتظهر باسم صاحبها ولون فريقه
   - الغلط: يُستبعد الفريق كله بقواعد قاعدة البيانات (s/ex)، والجرس يفتح للفريق الثاني
   بيانات الغرفة بنفس شكل جرس أثَر: s (الحالة) و p (المشاركون) و x (الممنوعون) و b (الضغطات)
   ========================================================= */
window.HexBell = (() => {
  'use strict';
  const NET = window.BuzzNet;
  const KEY = 'athar-hex-bell';
  const STALE = 12 * 60 * 60 * 1000;
  const $ = (s, r = document) => r.querySelector(s);
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };

  let code = null, room = null, stop = null, online = false, busy = false;
  let teamOf = {};                 // pid → 0 أو 1
  const subs = new Set();
  const boxes = new Set();
  let teamsInfo = () => [{ name: 'الفريق ١', color: '#2FB51D' }, { name: 'الفريق ٢', color: '#FF7A1F' }];

  // ---------- جرس المقدّم المسجّل (من مجلد الجرس) ----------
  const SND = (() => {
    const url = new URL('../buzzer/sounds/bell-host.mp3', location.href).href;
    let raw = null, buf = null, ctx = null;
    fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { raw = b; }).catch(() => {});
    function ensure() {
      try {
        if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        if (raw && !buf) ctx.decodeAudioData(raw.slice(0), (b) => { buf = b; }, () => {});
      } catch { /* تجاهل */ }
      return ctx;
    }
    ['pointerdown', 'keydown'].forEach((e) => document.addEventListener(e, ensure, { capture: true, passive: true }));
    return function ding() {
      if (!window.AtharSound || !AtharSound.on) return;
      const c = ensure();
      if (c && buf) { const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.start(); }
      else { try { const a = new Audio(url); a.play().catch(() => {}); } catch { /* تجاهل */ } }
    };
  })();

  const teamsKey = () => KEY + '-teams-' + code;
  const extra = () => {
    const src = new URLSearchParams(location.search), out = new URLSearchParams();
    ['net', 'fbemu'].forEach((k) => { if (src.get(k)) out.set(k, src.get(k)); });
    return out;
  };
  const joinLink = () => {
    const u = new URL('../buzzer/play.html', location.href);
    const q = extra(); q.set('r', code); u.search = q.toString(); u.hash = '';
    return u.href;
  };
  function qrSVG(text) {
    try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 1, scalable: true, alt: 'رمز QR للدخول' }); } catch { return ''; }
  }

  // ---------- المشاركون والفرق ----------
  function people() {
    const p = (room && room.p) || {};
    return Object.keys(p).sort((a, b) => (p[a].j || 0) - (p[b].j || 0) || (a < b ? -1 : 1))
      .map((id) => ({ id, name: p[id].n || 'مشارك', off: p[id].on === false, team: teamOf[id] }));
  }
  function assignNew() {
    let changed = false;
    const ps = people();
    ps.forEach((x) => {
      if (x.team === 0 || x.team === 1) return;
      const n0 = ps.filter((y) => teamOf[y.id] === 0).length, n1 = ps.filter((y) => teamOf[y.id] === 1).length;
      teamOf[x.id] = n0 <= n1 ? 0 : 1; changed = true;
    });
    if (changed) store.set(teamsKey(), teamOf);
  }
  function setTeam(pid, t) { teamOf[pid] = t; store.set(teamsKey(), teamOf); emit(); }

  // ترتيب ضغطات الجولة الحالية بوقت الخادم
  function queue() {
    if (!room || !room.s) return [];
    const b = (room.b && room.b[room.s.r]) || {}, p = room.p || {};
    return Object.keys(b).map((pid) => ({ pid, t: b[pid].t, name: (p[pid] && p[pid].n) || 'مشارك', team: teamOf[pid] }))
      .filter((x) => typeof x.t === 'number').sort((a, c) => a.t - c.t || (a.pid < c.pid ? -1 : 1));
  }
  function first() {
    const q = queue();
    if (!q.length) return null;
    const f = q[0];
    return Object.assign({ react: room.s.at ? f.t - room.s.at : null, round: room.s.r }, f);
  }

  // ---------- الغرفة ----------
  async function create() {
    if (busy || !NET) return false;
    busy = true; emit();
    try {
      let c = null;
      for (let i = 0; i < 8 && !c; i++) {
        const t = String(10000 + Math.floor(Math.random() * 90000));
        const s = await NET.get(t + '/s');
        if (!s) c = t;
        else if (typeof s.c === 'number' && Date.now() - s.c > STALE) { await NET.remove(t); c = t; }
      }
      if (!c) throw new Error('no-code');
      await NET.set(c + '/s', { r: '1', n: 1, a: false, m: '1', k: 0, at: NET.TS, c: NET.TS });
      store.set(KEY, c);
      attach(c);
      return true;
    } catch (e) {
      console.warn('[hex bell]', e && e.message);
      return false;
    } finally { busy = false; emit(); }
  }
  function attach(c) {
    if (stop) stop();
    code = c; room = null;
    teamOf = store.get(KEY + '-teams-' + c, {}) || {};
    stop = NET.watch(c, (d) => {
      if (!d || !d.s) { if (room) detach(); return; }
      room = d; assignNew(); emit();
    });
    emit();
  }
  function detach() {
    if (stop) { stop(); stop = null; }
    code = null; room = null;
    store.del(KEY);
    emit();
  }
  async function end() {
    const c = code;
    detach();
    if (c) { store.del(KEY + '-teams-' + c); NET.remove(c).catch(() => {}); }
  }
  async function resume() {
    const c = store.get(KEY, null);
    if (!c || !NET || code) return !!code;
    try {
      const s = await NET.get(c + '/s', { quiet: true });
      if (s && !(typeof s.c === 'number' && Date.now() - s.c > STALE)) { attach(c); return true; }
    } catch { return false; } // زحمة أو انقطاع: الغرفة تبقى محفوظة
    store.del(KEY);
    return false;
  }

  // ---------- أوامر الجرس ----------
  // فتح جولة ضغط جديدة. onlyTeam: 0 أو 1 للفريق المسموح له، أو null للفريقين
  function open(onlyTeam = null) {
    if (!room) return Promise.resolve();
    const s = room.s, up = { 's/r': String(+s.r + 1), 's/n': (s.n || 1) + 1, 's/k': 0, 's/a': true, 's/at': NET.TS, 's/ex': null, ['b/' + s.r]: null };
    if (onlyTeam === 0 || onlyTeam === 1) {
      const ex = {};
      people().forEach((x) => { if (teamOf[x.id] !== onlyTeam) ex[x.id] = true; });
      if (Object.keys(ex).length) up['s/ex'] = ex;
    }
    return NET.update(code, up).catch(() => {});
  }
  function lock() { if (room && room.s.a) return NET.update(code, { 's/a': false }).catch(() => {}); return Promise.resolve(); }

  // ---------- الواجهة: لوحة الغرفة ----------
  function mount(box) { boxes.add(box); box.addEventListener('click', onBoxClick); renderBox(box); }
  function onBoxClick(e) {
    const b = e.target.closest('[data-bell]');
    if (!b) return;
    const act = b.dataset.bell;
    if (act === 'create') create().then((ok) => { if (!ok) note('ما قدرنا نفتح الغرفة، تأكد من الإنترنت'); else if (window.AtharSound) AtharSound.whoosh(true); });
    else if (act === 'copy') copy();
    else if (act === 'swap') { const pid = b.dataset.pid; setTeam(pid, teamOf[pid] === 0 ? 1 : 0); if (window.AtharSound) AtharSound.tongue(0, 0.2); }
    else if (act === 'end') { if (window.HexApp && HexApp.confirm) HexApp.confirm({ title: 'تنهي غرفة الجرس؟', text: 'المشاركون يطلعون منها والرمز ما عاد يشتغل.', yes: 'أنهِها', danger: true }).then((ok) => { if (ok) end(); }); else end(); }
  }
  function note(msg) { if (window.HexApp && HexApp.toast) HexApp.toast(msg); }
  async function copy() {
    const link = joinLink();
    try { await navigator.clipboard.writeText(link); note('انتسخ رابط الدخول'); } catch { note(link); }
  }
  function renderBox(box) {
    if (!NET) { box.innerHTML = '<p class="hint">تعذّر تحميل الجرس.</p>'; return; }
    if (!code) {
      box.innerHTML = `<div class="bell-empty">
        <p>افتح غرفة، وكل مشارك يدخل من جواله بالرمز أو QR. أسرع ضغطة تقفل الجرس وتطلع باسمه ولون فريقه.</p>
        <button class="btn btn-primary" data-bell="create" ${busy ? 'disabled' : ''}>${busy ? 'لحظة… نجهّز الغرفة' : 'افتح غرفة الجرس'}</button>
      </div>`;
      return;
    }
    const T = teamsInfo(), ps = people();
    const link = joinLink();
    const col = (t) => {
      const list = ps.filter((x) => x.team === t);
      return `<div class="bt-col" style="--tc:${T[t].color}">
        <div class="bt-head"><i></i><b>${esc(T[t].name)}</b><span>${ar(list.length)}</span></div>
        <ul>${list.map((x) => `<li><button class="bt-p${x.off ? ' off' : ''}" data-bell="swap" data-pid="${x.id}" title="انقل للفريق الثاني">${esc(x.name)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg></button></li>`).join('') || '<li class="bt-none">ما فيه أحد بعد</li>'}</ul>
      </div>`;
    };
    // نحافظ على QR بدون إعادة رسم إذا ما تغيّر الرمز
    const prevQR = box.querySelector('.bq-qr');
    const qr = prevQR && prevQR.dataset.code === code ? prevQR.outerHTML : `<div class="bq-qr" data-code="${code}">${qrSVG(link)}</div>`;
    box.innerHTML = `<div class="bell-room">
      <div class="bq">
        ${qr}
        <div class="bq-info">
          <span class="bq-l">رمز الغرفة</span>
          <b class="bq-code">${ar(code)}</b>
          <span class="bq-url">${esc(link.replace(/^https?:\/\//, '').replace(/\?.*$/, ''))}</span>
          <div class="bq-btns"><button class="btn btn-sm" data-bell="copy">انسخ الرابط</button><button class="btn btn-sm btn-ghost" data-bell="end">أنهِ الغرفة</button></div>
        </div>
      </div>
      <p class="hint">اضغط على اسم أي مشارك تنقله للفريق الثاني.</p>
      <div class="bt">${col(0)}${col(1)}</div>
    </div>`;
  }
  let raf = 0;
  function emit() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      boxes.forEach((b) => { if (b.isConnected) renderBox(b); });
      subs.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
    });
  }

  if (NET) NET.onStatus((on) => { online = on; emit(); });

  return {
    get code() { return code; }, get room() { return room; }, get online() { return online; }, get active() { return !!(code && room); },
    get armed() { return !!(room && room.s && room.s.a); },
    get local() { return !!(NET && NET.local); },
    get count() { return people().length; },
    people, queue, first, create, resume, end, open, lock, mount, ding: SND,
    onChange(f) { subs.add(f); return () => subs.delete(f); },
    setTeams(fn) { teamsInfo = fn; emit(); },
    teamOf: (pid) => teamOf[pid]
  };
})();
