/* =========================================================
   صدى | الاستبيان: عشرة أسئلة، وكل جواب يُحفظ على الجهاز أولًا ثم يُرفع في الخلفية.
   - إغلاق الصفحة أو تحديثها أو انقطاع الشبكة لا يضيّع شيئًا: ما لم يُرفع يُرفع عند العودة.
   - لا يُطلب معرّف إلا بعد «يلا نبدأ»، ولا يُجمع اسم ولا رقم ولا إحصاءات زوار.
   ========================================================= */
(() => {
  'use strict';
  const N = window.SadaNet, Q = window.SADA_Q, K = window.SadaPick, KEY = 'athar-sada-survey';
  const $ = (s) => document.querySelector(s), ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]), text = (id) => Q.list.find((x) => x.id === id).q;
  let S = N.ls.get(KEY), counts = null, off = null, sending = false, wait = 0; // S: { qs, i, a: [{ t, up }] , end }
  const save = () => N.ls.set(KEY, S), left = () => (S ? S.a.filter((x) => x && x.t && !x.up).length : 0);
  const show = (id) => { document.querySelectorAll('section').forEach((s) => s.classList.toggle('on', s.id === 's-' + id)); };
  function hill() {
    const rows = [[9], [7, 8], [4, 5, 6], [0, 1, 2, 3]], a = S ? S.a : [], i = S ? S.i : -1;
    $('#hill').innerHTML = rows.map((r) => `<div>${r.map((k) => `<i class="${a[k] ? (a[k].t ? 'on' : 'no') : k === i && S && !S.end ? 'now' : ''}" data-k="${k}"></i>`).join('')}</div>`).join('');
    $('#hill').setAttribute('aria-label', `أجبت عن ${ar(a.filter((x) => x && x.t).length)} من ${ar(K.EACH)}`);
  }
  const msg = (t, p, again) => { $('#msgT').textContent = t; $('#msgP').textContent = p; $('#again').hidden = !again; show('msg'); };

  // جواب مقبول؟ نفس حدود القواعد في القاعدة، برسالة مفهومة
  const clean = (t) => t.normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  function why(t) {
    if (t.length < 2) return 'اكتب كلمة على الأقل'; if (/[0-9٠-٩۰-۹]{5}/.test(t.replace(/[\s-]/g, ''))) return 'لا تكتب أرقام جوال'; if (/[<>@]|https?:|www\./i.test(t)) return 'كلمات فقط، بدون روابط ولا رموز';
    if (!/[\u0621-\u064Aa-z]/i.test(t)) return 'اكتبها بالحروف'; if (/^(.)\1{2,}$/.test(t.replace(/ /g, ''))) return 'جواب مفهوم الله يعافيك'; return '';
  }
  function ask() {
    if (S.i >= S.qs.length) { S.end = true; save(); done(); return; }
    $('#count').textContent = `السؤال ${ar(S.i + 1)} من ${ar(S.qs.length)}`; $('#q').textContent = text(S.qs[S.i]); $('#t').value = ''; $('#err').textContent = ''; $('#next').textContent = S.i === S.qs.length - 1 ? 'خلّصت' : 'التالي'; show('q'); hill(); $('#t').focus({ preventScroll: true });
  }
  function answer(t) {
    const k = S.i; S.a[k] = t ? { t } : { t: '' }; S.i++; save(); if (t) send(); ask();
    const e = $(`#hill [data-k="${k}"]`); if (e && t) e.classList.add('up');
  }
  $('#form').addEventListener('submit', (e) => { e.preventDefault(); const t = clean($('#t').value), w = why(t); if (w) { $('#err').textContent = w; $('#t').focus(); return; } answer(t); });
  $('#t').addEventListener('input', () => { $('#err').textContent = ''; });
  $('#skip').addEventListener('click', () => answer(''));

  // ---------- الرفع ----------
  async function send() {
    if (sending || !left() || N.mode === 'none') return; sending = true; clearTimeout(wait); let retry = 0;
    try {
      let me = await N.anon();
      for (let k = 0; k < S.a.length; k++) {
        const x = S.a[k], q = S.qs[k]; if (!x || !x.t || x.up) continue; const body = { [`a/${q}/${me.uid}`]: { t: x.t, s: String(k), at: N.TS }, [`p/${me.uid}/${k}`]: q, [`n/${q}`]: N.INC };
        try { await N.patch(body, me.token); x.up = 1; } catch (e) {
          if (e.code !== 'denied') throw e;
          // رُفض: قد يكون الدخول انتهى، أو أُقفل الاستبيان، أو الجواب محفوظ من قبل (انقطعت الشبكة بعد وصوله)
          me = await N.anon(true); try { await N.patch({ ...body }, me.token); x.up = 1; } catch (f) { if (f.code !== 'denied') throw f; x.up = 2; }
        }
        save(); pend();
      }
    } catch (e) { retry = e.code === 'busy' ? 60000 : 4000; } finally { sending = false; }
    pend(retry > 4000); if (left()) wait = setTimeout(send, retry || 1000);
  }
  function pend(busy) { const n = left(); $('#pend').textContent = !n ? '' : busy ? `الضغط كبير الحين. خلّ الصفحة مفتوحة، أو ارجع للرابط بعد شوي وتنرفع الباقي (${ar(n)})` : `نرفع أجوبتك… باقي ${ar(n)}`; }
  addEventListener('online', send); addEventListener('beforeunload', (e) => { if (S && S.end && left()) e.preventDefault(); });

  // ---------- النهاية والمشاركة ----------
  const link = () => location.origin + location.pathname;
  function done() {
    const n = S.a.filter((x) => x && x.t).length; if (!n) { msg('ولا جواب!', 'ما كتبت شي هالمرة. جرّب مرة ثانية؟', true); hill(); return; }
    $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(`وش أول جواب يجي في بالك؟ ١٠ أسئلة سريعة، بدون اسم ولا رقم، وأجوبتنا تصير لعبة:\n${link()}`); show('done'); hill(); pend(); send();
  }
  $('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(link()); $('#copy').textContent = 'انتسخ الرابط'; } catch { $('#copy').textContent = link(); } });
  $('#again').addEventListener('click', () => { if (S && S.end && !S.a.some((x) => x && x.t)) { S = null; N.ls.del(KEY); } boot(); });

  $('#start').addEventListener('click', () => { S = { qs: K.pick(Q.order, counts, off), i: 0, a: [] }; save(); ask(); if (N.mode === 'firebase') N.anon().catch(() => {}); });
  async function boot() {
    hill(); $('#trial').hidden = N.mode !== 'local' && N.mode !== 'emu'; if (S && (!Array.isArray(S.qs) || !Array.isArray(S.a) || S.qs.some((id) => !Q.order.includes(id)))) S = null;
    if (S && S.end) { if (S.a.some((x) => x && x.t)) { done(); if (!left()) { $('#s-done .big').textContent = 'جاوبت من قبل، كفيت ووفيت'; } } else msg('ولا جواب!', 'جرّب مرة ثانية؟', true); return; }
    if (N.mode === 'none') { msg('ترقبوه', 'الاستبيان ما بدأ بعد.'); return; }
    try { const [open, n, o] = await Promise.all([N.get('open'), N.get('n'), N.get('off')]); counts = n; off = o; if (open !== true) { msg('الاستبيان مقفل الحين', 'ترقبوا لعبة «صدى».'); return; } } catch { if (!S) { msg('ما قدرنا نوصل', 'تأكد من الشبكة.', true); return; } }
    if (S) { send(); ask(); } else show('intro');
  }
  boot();
})();
