/* صفحة الاختيار: البطاقات، وتشغيل مشهد واحد في كل مرة، والاختيار المحفوظ، والنسخ */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), two = (n) => String(n).padStart(2, '0'), KEY = 'khabsa-afkar';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, flat = still || !W3.ok();
  let S = {}; try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { S = {}; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* التخزين ممنوع: يبقى الاختيار ما دامت الصفحة مفتوحة */ } };
  const PLAY = '<svg viewBox="0 0 20 22"><path d="M2 2l16 9L2 20z" fill="#2B2118" stroke="#2B2118" stroke-width="3" stroke-linejoin="round"/></svg>', list = $('#list'), rack = $('#rack'), cards = {}, all = () => Object.values(cards), ASK = 'المس الصورة وشوف كيف تنلعب';

  IDEAS.forEach((d) => {
    const c = document.createElement('article'); c.className = 'card'; c.id = 'i' + d.n; c.setAttribute('aria-label', `الفكرة ${d.n}: ${d.name}`);
    c.innerHTML = `<i class="flap r"></i><i class="flap l"></i><span class="no">${d.n}</span>${d.pick ? `<span class="best">ترشيحنا ${['الأول', 'الثاني', 'الثالث'][d.pick - 1]}</span>` : ''}
      <div class="field"><img class="po" src="shots/${two(d.n)}.webp" width="600" height="720" alt="${d.name}: ${d.cap[0]}"${d.n > 2 ? ' loading="lazy"' : ''}><button class="play">${PLAY}<span>شوفها</span></button></div>
      <div class="cap"><p>${ASK}</p><div class="bar"><i></i><i></i><i></i></div></div>
      <div class="lbl"><h2>${d.name}</h2><p class="pl">${d.place}</p><p class="why">${d.why}</p>
      <ul class="meta"><li class="${d.old ? 'old' : 'new'}">${d.old ? 'من القديمة، مطوّرة' : 'جديدة'}</li><li>${d.kind}</li><li>${d.how}</li><li>${d.who} لاعبين</li><li>${d.sec} ثانية</li></ul></div>
      <details><summary>القواعد كاملة</summary><ol>${d.rules.map((r) => `<li>${r}</li>`).join('')}</ol></details>
      <div class="acts"><button class="b yes" aria-pressed="false">أبيها</button><button class="b may" aria-pressed="false">يمكن</button></div>`;
    list.append(c); const q = cards[d.n] = { c, d, api: null, f: $('.field', c), p: $('.cap p', c), bars: [...c.querySelectorAll('.bar i')] };
    const r = document.createElement('button'); r.setAttribute('aria-label', d.name); r.innerHTML = `<img src="shots/${two(d.n)}.webp" width="600" height="720" alt=""><b>${d.n}</b>`; r.onclick = () => c.scrollIntoView({ block: 'start' }); rack.append(r); q.r = r;
    if (flat) { c.classList.add('still'); q.f.insertAdjacentHTML('beforeend', `<div class="trio">${d.cap.map((t, i) => `<figure><img src="shots/${two(d.n)}-${i + 1}.webp" width="480" height="576" alt="" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('')}</div>`); }
    else q.f.onclick = () => (q.api ? close(q) : open(q));
    $('.yes', c).onclick = () => set(d.n, 'y'); $('.may', c).onclick = () => set(d.n, 'm');
  });

  /* المشهد */
  function idle(q) { q.c.classList.remove('on', 'live'); q.p.textContent = ASK; q.bars.forEach((b) => b.style.setProperty('--v', 0)); }
  function close(q) { if (q.api) q.api.stop(); }
  function open(q) {
    all().forEach((o) => o !== q && close(o)); q.c.classList.add('on'); q.p.textContent = q.d.cap[0];
    q.api = Show.open(q.f, String(q.d.n), { ready() { q.c.classList.add('live'); }, step(i) { q.p.textContent = q.d.cap[i]; }, bar(i, u) { q.bars.forEach((b, j) => b.style.setProperty('--v', j < i ? 1 : j === i ? u.toFixed(3) : 0)); }, off() { q.api = null; idle(q); }, fail() { close(q); q.p.textContent = 'ما اشتغل المشهد على جهازك'; } });
    const b = q.c.getBoundingClientRect(), e = $('.cap', q.c).getBoundingClientRect().bottom; if (b.top < 0 || e > innerHeight - $('.dock').offsetHeight + 2) q.c.scrollIntoView({ block: 'start' });
  }
  // خرجت البطاقة من الشاشة أو انقفلت الصفحة: يوقف المشهد ويرتاح الجوال
  const io = new IntersectionObserver((l) => l.forEach((e) => { const q = all().find((x) => x.f === e.target); if (q && q.api && e.intersectionRatio < .15) close(q); }), { threshold: [0, .15, .3] }); all().forEach((q) => io.observe(q.f));
  document.addEventListener('visibilitychange', () => { if (document.hidden) all().forEach(close); });

  /* الاختيار */
  const of = (v) => IDEAS.filter((d) => S[d.n] === v).map((d) => d.n);
  function set(n, v) { S[n] = S[n] === v ? undefined : v; keep(); paint(); if (S[n] && window.Snd) Snd.play(v === 'y' ? 'stamp' : 'card', .7); }
  function paint() {
    IDEAS.forEach((d) => { const q = cards[d.n], v = S[d.n]; $('.yes', q.c).setAttribute('aria-pressed', v === 'y'); $('.may', q.c).setAttribute('aria-pressed', v === 'm'); $('.yes', q.c).textContent = v === 'y' ? 'اخترتها' : 'أبيها'; q.r.className = v || ''; if (q.v === v) return; q.v = v; const o = $('.stamp', q.c); if (o) o.remove(); if (v) q.f.insertAdjacentHTML('beforeend', `<span class="stamp${v === 'm' ? ' m' : ''}">${v === 'm' ? 'يمكن' : 'أبيها'}</span>`); });
    const y = of('y').length, m = of('m').length; $('#cnt').innerHTML = y + m ? `<b>${y ? (y === 1 ? 'اخترت فكرة' : y === 2 ? 'اخترت فكرتين' : y < 11 ? `اخترت ${y} أفكار` : `اخترت ${y} فكرة`) : 'ما اخترت للحين'}</b>${m ? `ويمكن: ${m}` : 'انسخها والصقها في المحادثة'}` : '<b>اختر اللي يعجبك</b>زر «أبيها» تحت كل فكرة'; $('#copy').disabled = !(y + m);
  }
  const and = (l) => l.join(' و'), text = () => { const y = of('y'), m = of('m'), nm = [...y, ...m].map((n) => `${n} ${cards[n].d.name}`).join('، '); return `${y.length ? `اخترت: ${and(y)}` : ''}${y.length && m.length ? '، ويمكن: ' : m.length ? 'يمكن: ' : ''}${and(m)}\n(${nm})`; };
  // ورقة الاختيار: النص ظاهر دائمًا، فلو منعت الصفحة النسخ ينسخه بإصبعه
  async function put(t, s) { try { await navigator.clipboard.writeText(s); return true; } catch { t.focus(); t.setSelectionRange(0, s.length); try { return document.execCommand('copy'); } catch { return false; } } }
  $('#copy').onclick = async () => {
    const s = text(), e = document.createElement('div'); e.className = 'sheet'; e.innerHTML = '<div role="dialog" aria-modal="true" aria-label="اختيارك"><h2></h2><textarea readonly></textarea><p></p><div class="two"><button class="b" data-a="copy">انسخ</button><button class="b may" data-a="end">رجوع</button></div></div>'; document.body.append(e);
    const t = $('textarea', e), h = $('h2', e), p = $('p', e), end = () => { e.remove(); removeEventListener('keydown', esc); $('#copy').focus(); }, esc = (k) => { if (k.key === 'Escape') end(); }, go = async () => { const ok = await put(t, s); h.textContent = ok ? 'انتسخ!' : 'انسخه بإصبعك'; p.textContent = ok ? 'ارجع للمحادثة والصقه وأرسله' : 'اضغط مطوّلًا على النص، ثم «نسخ»، والصقه في المحادثة'; if (!ok) { t.focus(); t.setSelectionRange(0, s.length); } };
    t.value = s; addEventListener('keydown', esc); e.onclick = (v) => { const k = v.target.dataset.a; if (k === 'copy') go(); else if (k === 'end' || v.target === e) end(); }; await go();
  };
  const sb = $('#snd'); sb.setAttribute('aria-pressed', Snd.on); sb.onclick = () => sb.setAttribute('aria-pressed', Snd.toggle()); if (flat) sb.hidden = true;
  paint(); window.AFKAR = { cards, open: (n) => open(cards[n]), text };
})();
