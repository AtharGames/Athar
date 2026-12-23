/* =========================================================
   صدى | صفحة المراجعة: لمحمد وحده. الحماية في قواعد القاعدة، وهذه الصفحة لا تملك شيئًا بلا دخول المالك.
   إجابات الناس الأصلية لا تُعدَّل ولا تُحذف: القرارات تُحفظ في r/ وتُطبَّق فوقها (group.js)، والمعتمد في bank/.
   ========================================================= */
(() => {
  'use strict';
  const N = window.SadaNet, G = window.SadaGroup, Q = window.SADA_Q, SM = window.SADA_SAMPLE, APP = document.getElementById('app');
  const $ = (s, r = document) => r.querySelector(s), ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]), esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LIST = () => (N.mode === 'local' && D.a[SM.id] ? [{ id: SM.id, area: 'تجريبي', q: SM.q }] : []).concat(Q.list);
  const people = (n) => (n === 1 ? 'شخص واحد' : n === 2 ? 'شخصين' : `${ar(n)} ${n % 100 >= 3 && n % 100 <= 10 ? 'أشخاص' : 'شخصًا'}`), ans = (n) => (n === 1 ? 'إجابة واحدة' : n === 2 ? 'إجابتين' : `${ar(n)} ${n % 100 >= 3 && n % 100 <= 10 ? 'إجابات' : 'إجابة'}`);
  const sugs = (n) => (n === 1 ? 'اقتراح دمج واحد' : n === 2 ? 'اقتراحين للدمج' : `${ar(n)} ${n <= 10 ? 'اقتراحات' : 'اقتراحًا'} للدمج`);
  let D = { a: {}, r: { q: {}, u: {}, ok: {} }, bank: {}, open: false, off: {} }, view = 'home', fil = 'all', sel = new Set(), pickS = {}, hist = [];
  let tt = 0; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 2600); };
  const token = () => N.owner.token(), dec = (id) => D.r.q[id] || null, st = (id) => G.build(G.collect(D.a[id], D.r.u), dec(id));

  async function load() {
    const t = await token(), [a, r, bank, open, off] = await Promise.all([N.get('a', t), N.get('r', t), N.get('bank', t), N.get('open'), N.get('off')]);
    D = { a: a || {}, r: { q: (r && r.q) || {}, u: (r && r.u) || {}, ok: (r && r.ok) || {} }, bank: bank || {}, open: open === true, off: off || {} };
  }
  async function put(path, v, say) { try { await N.put(path, v, await token()); if (say) toast(say); return true; } catch (e) { toast(e.code === 'denied' ? 'القاعدة رفضت الحفظ. تأكد من نشر القواعد' : 'ما انحفظ، تأكد من الشبكة'); return false; } }

  // ---------- الحالات قبل الدخول ----------
  const STEPS = '<p>المشروع ما انربط بعد. الخطوات في ملف <code>sada/FIREBASE.md</code>، وبعدها تفتح هذه الصفحة عليك.</p>';
  function gate(u) {
    if (N.mode === 'none') { APP.innerHTML = `<div class="card"><h2>قاعدة البيانات ما انربطت بعد</h2>${STEPS}</div>`; return; }
    if (!u) { APP.innerHTML = '<div class="card"><h2>هذه الصفحة لصاحب اللعبة</h2><p class="lede">ادخل بحساب Google حقك حتى تشوف الإجابات.</p><p style="margin-top:14px"><button class="btn btn-gold btn-big" id="in">دخول Google</button></p><p class="danger" id="inErr" role="alert"></p></div>'; $('#in').onclick = async () => { try { await N.owner.signIn(); } catch (e) { $('#inErr').textContent = { 'auth/popup-blocked': 'المتصفح منع نافذة Google، اسمح بالنوافذ المنبثقة', 'auth/unauthorized-domain': 'أضف نطاق الموقع في Firebase: ‏Authentication ثم Settings ثم Authorized domains', 'auth/operation-not-allowed': 'فعّل Google في Authentication ثم Sign-in method' }[e.code] || 'ما تم الدخول، جرّب مرة ثانية'; } }; return; }
    // دخل، لكن القواعد لا تعرفه: نعطيه القواعد جاهزة بمعرّفه
    APP.innerHTML = `<div class="card"><h2>باقي خطوة: القواعد</h2><p>قاعدة البيانات مقفلة عليك حتى تنشر القواعد. انسخها من هنا، ومعرّفك مكتوب فيها جاهز:</p>
      <ol class="guide"><li><span>اضغط «انسخ القواعد».</span></li><li><span>في Firebase افتح Databases &amp; Storage ثم Realtime Database ثم Rules، وامسح الموجود والصقها.</span></li><li><span>اضغط Publish، ثم ارجع هنا واضغط «جرّبت، افتح».</span></li></ol>
      <div class="rowb"><button class="btn btn-gold" id="cp">انسخ القواعد</button><button class="btn" id="re">جرّبت، افتح</button></div>
      <p class="muted" style="margin-top:12px">معرّفك: <code>${esc(u.uid)}</code><br>إن لم تكن أنت صاحب اللعبة فلن تفتح لك هذه الصفحة شيئًا.</p><textarea class="inp" id="ta" rows="5" dir="ltr" hidden readonly aria-label="نص القواعد"></textarea></div>`;
    $('#cp').onclick = async () => { const s = (await (await fetch('../database.rules.json')).text()).replaceAll('ADMIN_UID', u.uid); try { await navigator.clipboard.writeText(s); toast('انتسخت القواعد، الصقها في Firebase'); } catch { const t = $('#ta'); t.hidden = false; t.value = s; t.select(); toast('انسخها من المربع'); } };
    $('#re').onclick = () => enter(u);
  }

  // ---------- الرئيسية ----------
  function state(x) {
    const s = st(x.id), b = D.bank[x.id], off = D.off[x.id] === true, sug = G.suggest(s.groups, dec(x.id)).length;
    const k = b ? 'done' : s.n >= G.MIN ? 'ready' : 'wait', newer = b && s.n > b.n ? s.n - b.n : 0;
    return { s, b, off, k, sug, line: b ? `معتمد: سألنا ${people(b.n)}${newer ? `، ووصل بعدها ${ans(newer)}` : ''}` : s.n >= G.MIN ? `جاهز للمراجعة${sug ? `، ${sugs(sug)}` : ''}` : `باقي ${ans(G.MIN - s.n)}` };
  }
  function home() {
    view = 'home'; sel.clear(); const L = LIST().map((x) => ({ ...x, z: state(x) })), users = new Set(); Object.values(D.a).forEach((o) => Object.keys(o).forEach((u) => { if (!D.r.u[u]) users.add(u); }));
    const tot = L.reduce((n, x) => n + x.z.s.n, 0), F = { all: ['الكل', () => true], ready: ['جاهزة للمراجعة', (x) => x.z.k === 'ready'], wait: ['تنتظر', (x) => x.z.k === 'wait'], done: ['معتمدة', (x) => x.z.k === 'done'] }, sus = G.suspects(D.a, { ...D.r.u, ...D.r.ok }), outs = Object.keys(D.r.u).length;
    const rank = { ready: 0, wait: 1, done: 2 }, rows = L.filter(F[fil][1]).sort((a, b) => rank[a.z.k] - rank[b.z.k] || b.z.s.n - a.z.s.n), link = new URL('../survey/', location.href).href.replace(/\?.*/, '');
    APP.innerHTML = `${N.mode === 'local' || N.mode === 'emu' ? `<div class="card trial"><span class="tag">تجريبي</span><p>بيانات على هذا الجهاز فقط، وليست إجابات ناس. ${D.a[SM.id] ? '' : '<button class="btn mini" data-a="sample">حمّل إجابات تجريبية</button>'}</p></div>` : ''}
      <div class="tiles"><div class="tile"><b>${ar(users.size)}</b><small>شاركوا</small></div><div class="tile"><b>${ar(tot)}</b><small>إجابة محسوبة</small></div><div class="tile"><b>${ar(L.filter((x) => x.z.k === 'ready').length)}</b><small>جاهزة للمراجعة</small></div><div class="tile"><b>${ar(L.filter((x) => x.z.k === 'done').length)}</b><small>معتمدة للعبة</small></div></div>
      <div class="card"><button class="switch" data-a="open" role="switch" aria-checked="${D.open}"><span><b>الاستبيان ${D.open ? 'مفتوح' : 'مقفل'}</b><small>${D.open ? 'كل من معه الرابط يقدر يجاوب' : 'افتحه قبل إرسال الرابط'}</small></span><i aria-hidden="true"></i></button>
        <div class="rowb" style="margin-top:12px"><button class="btn" data-a="copy" data-l="${esc(link)}">انسخ رابط الاستبيان</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('وش أول جواب يجي في بالك؟ ١٠ أسئلة سريعة، بدون اسم ولا رقم، وأجوبتنا تصير لعبة:\n' + link)}">أرسله بالواتساب</a><button class="btn" data-a="reload">حدّث الإجابات</button></div></div>
      ${sus.length || outs ? `<div class="card"><details ${sus.length ? 'open' : ''}><summary><h2>مشاركات تستاهل نظرة (${ar(sus.length)})</h2><i class="chev" aria-hidden="true"></i></summary>${sus.slice(0, 30).map((x) => `<div class="sus"><p>${x.why.map((t) => ar(esc(t))).join('، ')}</p><div class="forms">${x.list.map((l) => `<span>${esc(l.t)}</span>`).join('')}</div><div class="rowb"><button class="btn mini danger" data-a="out" data-u="${esc(x.u)}">استبعدها كلها</button><button class="btn mini" data-a="fine" data-u="${esc(x.u)}">سليمة</button></div></div>`).join('')}${outs ? `<div class="sus"><p>استبعدتَ ${ar(outs)} مشاركة. <button class="btn mini" data-a="outback">رجّعها كلها</button></p></div>` : ''}</details></div>` : ''}
      <div class="fil" role="group" aria-label="تصفية">${Object.keys(F).map((k) => `<button data-f="${k}" aria-pressed="${k === fil}">${F[k][0]} ${ar(L.filter(F[k][1]).length)}</button>`).join('')}</div>
      <div class="qs">${rows.map((x) => `<button class="qr ${x.z.k} ${x.z.off ? 'offq' : ''}" data-q="${x.id}"><b>${esc(x.q)}</b><span class="num">${ar(x.z.s.n)}${x.z.s.n < G.MIN ? `<small> من ${ar(G.MIN)}</small>` : ''}</span><span class="bar"><i style="--w:${Math.min(100, x.z.s.n * 100 / G.MIN)}%"></i></span><span class="st">${x.z.line}${x.z.off ? '، موقوف' : ''}</span></button>`).join('') || '<div class="card"><p>ما فيه شي هنا للحين.</p></div>'}</div>`;
  }

  // ---------- سؤال ----------
  function question(id) {
    view = id; const x = LIST().find((y) => y.id === id), z = state(x), s = z.s, sug = G.suggest(s.groups, dec(id)), b = G.bankOf(x.q, s), by = Object.fromEntries(s.groups.map((g) => [g.id, g])), main = s.groups.filter((g) => g.n >= G.LEAST), low = s.groups.filter((g) => g.n < G.LEAST);
    sel.forEach((k) => { if (!by[k]) sel.delete(k); });
    const row = (g, i) => { const p = s.n ? Math.round(g.n * 100 / s.n) : 0, f = Object.keys(g.forms).sort((a, c) => g.forms[c] - g.forms[a]); return `<div class="gr ${i < G.BOARD && g.n >= G.LEAST ? 'board' : ''} ${g.n < G.LEAST ? 'low' : ''}"><button class="pickb" data-a="sel" data-g="${esc(g.id)}" aria-pressed="${sel.has(g.id)}" aria-label="حدّد ${esc(g.t)}"></button><button class="gname" data-a="group" data-g="${esc(g.id)}">${esc(g.t)}</button><span class="gnum">${ar(p)}٪<small>${ans(g.n)}</small></span><span class="bar"><i style="--w:${p}%"></i></span>${f.length > 1 ? `<div class="forms">${f.map((t) => `<span>${esc(t)} ${ar(g.forms[t])}</span>`).join('')}</div>` : ''}</div>`; };
    APP.innerHTML = `<div class="card headq"><button class="back" data-a="home">→ كل الأسئلة</button><h2>${esc(x.q)}</h2><p class="asked">${s.n ? `سألنا ${people(s.n)}` : 'ما وصل شي بعد'}${s.removed.length ? `، وحذفتَ ${ans(s.removed.reduce((n, e) => n + e.n, 0))}` : ''}</p></div>
      ${sug.length ? `<div class="card sug"><div class="card-head"><h2>نجمعها؟</h2>${sug.length > 1 ? '<button class="btn mini" data-a="allsug">وافق على الكل</button>' : ''}</div>${sug.map((l, i) => { const off = pickS[l.join('|')] || new Set(); return `<div class="${i ? 'sus' : ''}"><div class="ch">${l.map((k) => `<button class="chip2" data-a="sug" data-i="${i}" data-g="${esc(k)}" aria-pressed="${!off.has(k)}">${esc(by[k].t)} <small>${ar(by[k].n)}</small></button>`).join('')}</div><div class="rowb"><button class="btn btn-gold mini" data-a="yes" data-i="${i}">إيه، اجمعها</button><button class="btn mini" data-a="no" data-i="${i}">لا، مختلفة</button></div></div>`; }).join('')}<p class="muted tiny">اضغط أي كلمة حتى تخرجها من الجمع</p></div>` : ''}
      ${main.length ? main.map((g, i) => (i === G.BOARD ? '<div class="cut">ما بعد السابع لا يظهر على اللوحة</div>' : '') + row(g, i)).join('') : ''}
      ${low.length ? `<div class="cut">قالها شخص واحد: لا تدخل اللوحة</div>${low.map((g) => row(g, 99)).join('')}` : ''}
      ${s.removed.length ? `<div class="card"><details><summary><h2>المحذوفة (${ar(s.removed.length)})</h2><i class="chev" aria-hidden="true"></i></summary><div class="forms" style="margin-top:10px">${s.removed.map((e) => `<button data-a="restore" data-k="${esc(e.k)}">رجّع «${esc(Object.keys(e.forms)[0])}»</button>`).join('')}</div></details></div>` : ''}
      <div class="rowb"><button class="btn mini" data-a="off">${z.off ? 'رجّع السؤال للاستبيان' : 'أوقف السؤال في الاستبيان'}</button>${hist.length ? '<button class="btn mini" data-a="undo">تراجع</button>' : ''}</div>
      <div class="stick"><div class="in2">${sel.size ? `<p>${ar(sel.size)} محددة</p><div class="rowb">${sel.size > 1 ? '<button class="btn btn-gold" data-a="merge">ادمجها</button>' : ''}<button class="btn danger" data-a="del">احذفها</button></div>` : `<p>${b.ok ? (z.b ? z.line : `جاهز. يصلح للجولات: ${G.rounds(b.bank.a.length).map(ar).join('، ')}`) : s.n < G.MIN ? `باقي ${ans(G.MIN - s.n)}` : b.why}</p><button class="btn btn-gold" data-a="approve" ${b.ok ? '' : 'disabled'}>${z.b ? 'حدّث المعتمد' : 'اعتمده للعبة'}</button>`}</div></div>`;
  }
  const draw = () => (view === 'home' ? home() : question(view));
  async function change(d, say) { const id = view, old = dec(id); hist.push([id, old]); if (hist.length > 40) hist.shift(); D.r.q[id] = d; draw(); if (!(await put('r/q/' + id, d, say))) { D.r.q[id] = old; hist.pop(); draw(); } }

  function modal(title, body, acts) { return new Promise((res) => { const m = $('#modal'); $('#mTitle').textContent = title; $('#mBody').innerHTML = body; $('#mActs').innerHTML = acts.map(([t, c], i) => `<button class="btn ${c || ''}" data-m="${i}">${t}</button>`).join(''); m.hidden = false; const f = $('input', m) || $('[data-m]', m); f.focus(); const done = (v) => { const i = $('input', m), val = i ? i.value.trim() : ''; m.hidden = true; m.onclick = m.onkeydown = null; res([v, val]); }; m.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) done(+b.dataset.m); else if (e.target === m) done(-1); }; m.onkeydown = (e) => { if (e.key === 'Escape') done(-1); if (e.key === 'Enter' && e.target.tagName === 'INPUT') done(0); }; }); }
  async function group(g) {
    const parts = g.items.length > 1 ? `<p>الصيغ المجموعة هنا. اضغط صيغة حتى تفصلها:</p><div class="forms">${g.items.map((e) => `<button data-split="${esc(e.k)}">${esc(Object.keys(e.forms).sort((a, b) => e.forms[b] - e.forms[a])[0])} ${ar(e.n)}</button>`).join('')}</div>` : '';
    const p = modal('الاسم على اللوحة', `<input class="inp" maxlength="30" value="${esc(g.t)}" aria-label="الاسم على اللوحة">${parts}`, [['احفظ الاسم', 'btn-gold'], ['احذف الجواب', 'danger'], ['إلغاء']]); let cut = null;
    $('#mBody').onclick = (e) => { const b = e.target.closest('[data-split]'); if (b) { cut = b.dataset.split; $('[data-m="2"]').click(); } };
    const [v, t] = await p; $('#mBody').onclick = null; if (cut) return change(G.edit.split(dec(view), g, cut), 'انفصلت'); if (v === 0 && t && t !== g.t) return change(G.edit.rename(dec(view), g, t), 'تغيّر الاسم'); if (v === 1) return change(G.edit.remove(dec(view), g), 'انحذف، وتقدر ترجّعه من «المحذوفة»');
  }

  APP.addEventListener('click', async (e) => {
    const f = e.target.closest('[data-f]'); if (f) { fil = f.dataset.f; draw(); return; } const r = e.target.closest('[data-q]'); if (r) { hist = []; pickS = {}; question(r.dataset.q); scrollTo(0, 0); return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const k = b.dataset.a;
    if (k === 'home') { home(); scrollTo(0, 0); return; }
    if (k === 'open') { const v = !D.open; if (await put('open', v, v ? 'انفتح الاستبيان، أرسل الرابط' : 'انقفل الاستبيان')) { D.open = v; draw(); } return; }
    if (k === 'copy') { try { await navigator.clipboard.writeText(b.dataset.l); toast('انتسخ الرابط'); } catch { toast(b.dataset.l); } return; }
    if (k === 'reload') { try { await load(); draw(); toast('وصلت آخر الإجابات'); } catch { toast('ما قدرنا نحدّث، تأكد من الشبكة'); } return; }
    if (k === 'sample') { let i = 0; const o = {}; Object.keys(SM.t).forEach((t) => { for (let n = 0; n < SM.t[t]; n++) o['t' + i++] = { t, s: '0', at: 1000 * i * 9 }; }); await put('a/' + SM.id, o); D.a[SM.id] = o; draw(); return; }
    if (k === 'out' || k === 'fine') { const p = k === 'out' ? 'u' : 'ok'; if (await put(`r/${p}/${b.dataset.u}`, true, k === 'out' ? 'انحسبت خارج الأجوبة' : '')) { D.r[p][b.dataset.u] = true; draw(); } return; }
    if (k === 'outback') { if (await put('r/u', null, 'رجعت كلها')) { D.r.u = {}; draw(); } return; }
    const id = view, z = st(id), by = Object.fromEntries(z.groups.map((g) => [g.id, g])), sug = G.suggest(z.groups, dec(id)), of = (l) => { const off = pickS[l.join('|')] || new Set(); return l.filter((x) => !off.has(x)).map((x) => by[x]); };
    if (k === 'sel') { if (sel.has(b.dataset.g)) sel.delete(b.dataset.g); else sel.add(b.dataset.g); draw(); return; }
    if (k === 'sug') { const l = sug[+b.dataset.i], key = l.join('|'), s = pickS[key] = pickS[key] || new Set(); if (s.has(b.dataset.g)) s.delete(b.dataset.g); else s.add(b.dataset.g); draw(); return; }
    if (k === 'yes') { const l = sug[+b.dataset.i], on = of(l), rest = l.map((x) => by[x]).filter((g) => !on.includes(g)); if (on.length < 2) { toast('خلّ كلمتين على الأقل'); return; } let d = G.edit.merge(dec(id), on); rest.forEach((g) => { d = G.edit.reject(d, [{ keys: on.flatMap((o) => o.keys) }, g]); }); change(d, 'انجمعت'); return; }
    if (k === 'no') { change(G.edit.reject(dec(id), sug[+b.dataset.i].map((x) => by[x])), 'خلّيناها مفصولة'); return; }
    if (k === 'allsug') { let d = dec(id); sug.forEach((l) => { const on = of(l); if (on.length > 1) d = G.edit.merge(d, on); }); change(d, 'انجمعت كلها'); return; }
    if (k === 'merge') { const gs = [...sel].map((x) => by[x]).filter(Boolean), [v, t] = await modal('نجمعها تحت اسم واحد', `<p>${gs.map((g) => esc(g.t)).join('، ')}</p><input class="inp" maxlength="30" value="${esc(G.nameOf(gs))}" aria-label="الاسم على اللوحة">`, [['ادمجها', 'btn-gold'], ['إلغاء']]); if (v === 0 && t) { sel.clear(); change(G.edit.merge(dec(id), gs, t), 'انجمعت'); } return; }
    if (k === 'del') { let d = dec(id); [...sel].forEach((x) => { if (by[x]) d = G.edit.remove(d, by[x]); }); sel.clear(); change(d, 'انحذفت، وتقدر ترجّعها'); return; }
    if (k === 'group') { group(by[b.dataset.g]); return; } if (k === 'restore') { change(G.edit.restore(dec(id), b.dataset.k), 'رجعت'); return; }
    if (k === 'undo') { const h = hist.pop(); if (h) { D.r.q[h[0]] = h[1]; draw(); await put('r/q/' + h[0], h[1], 'رجّعنا الخطوة'); } return; }
    if (k === 'off') { const v = !(D.off[id] === true); if (await put('off/' + id, v ? true : null, v ? 'وقف السؤال، وإجاباته محفوظة' : 'رجع السؤال')) { if (v) D.off[id] = true; else delete D.off[id]; draw(); } return; }
    if (k === 'approve') { const x = LIST().find((y) => y.id === id), r = G.bankOf(x.q, z); if (!r.ok) return; if (sug.length) { const [v] = await modal('باقي اقتراحات ما بتّيت فيها', `<p>فيه ${sugs(sug.length)}. نعتمد السؤال كما هو؟</p>`, [['إيه، اعتمده', 'btn-gold'], ['لا، أراجعها']]); if (v !== 0) return; } const bank = { ...r.bank, at: N.TS }; if (await put('bank/' + id, bank, 'اعتمدتَه للعبة')) { D.bank[id] = { ...r.bank, at: Date.now() }; draw(); } }
  });
  $('#outBtn').onclick = () => N.owner.signOut();

  async function enter(u) {
    $('#outBtn').hidden = N.mode !== 'firebase' || !u; $('#who').textContent = u ? u.name : ''; if (!u || N.mode === 'none') { gate(u); return; }
    APP.innerHTML = '<div class="card"><p>نجيب الإجابات…</p></div>'; try { await load(); home(); } catch (e) { if (e.code === 'denied') gate(u); else { APP.innerHTML = '<div class="card"><h2>ما قدرنا نوصل</h2><p>تأكد من الشبكة.</p><p style="margin-top:12px"><button class="btn btn-gold" id="re2">جرّب مرة ثانية</button></p></div>'; $('#re2').onclick = () => enter(u); } }
  }
  window.SadaScene.backdrop($('#scene')); document.querySelectorAll('#scene image').forEach((i) => i.setAttribute('href', '../img/rock.webp'));
  N.owner.watch(enter).catch(() => { APP.innerHTML = '<div class="card"><h2>ما قدرنا نفتح دخول Google</h2><p>تأكد من الشبكة وحدّث الصفحة.</p></div>'; });
})();
