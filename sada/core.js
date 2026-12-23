/* =========================================================
   صدى | قواعد اللعب (بلا واجهة، ويُختبر وحده في Node)
   الحالة كائن بسيط يُحفظ كما هو، وكل حركة ترجع { s, ev }: الحالة الجديدة، وأحداث للعرض.
   مراحل الجولة:
     ready  عنوان الجولة قبل عرض السؤال
     face   ننتظر الأسرع       faceA  الأسرع يجيب       faceB  فرصة الخصم
     choose نلعب أو نمرّر      play   الفريق يجيب بالدور  steal  جواب واحد للسرقة
     over   انتهت الجولة (الباقي ينكشف)                 end    الفائز
   الجواب رقم: ترتيبه على اللوحة من صفر، أو ‎-1 إن لم يكن عليها.
   ========================================================= */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.SadaCore = make();
})(typeof self !== 'undefined' ? self : this, () => {
  'use strict';
  const COUNTS = [7, 6, 5, 4], MULT = [1, 1, 2, 3], TIE = 4, TIE_COUNT = 5, STRIKES = 3;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const other = (t) => 1 - t;

  const countFor = (r) => (r === TIE ? TIE_COUNT : COUNTS[r]);
  // إجابات السؤال: الأعلى أولًا. واللوحة منها بعدد الجولة
  const ranked = (q) => q.answers.map((a, i) => ({ ...a, i })).sort((a, b) => b.p - a.p || a.i - b.i), board = (q, r) => ranked(q).slice(0, countFor(r));

  // سؤال لكل جولة: يكفي عدد إجاباته للوحة، والذي لم يُلعب من قبل أولًا، ومن مجال لم يمر في هذه اللعبة إن أمكن
  function deal(bank, rnd = Math.random, seen = []) {
    const old = new Set(seen), areas = new Set(), free = bank.slice(), prefer = (L, f) => { const x = L.filter(f); return x.length ? x : L; };
    const take = (n) => {
      if (!free.length) return null;
      const L = prefer(prefer(prefer(free, (q) => q.answers.length >= n), (q) => !old.has(q.id)), (q) => !q.area || !areas.has(q.area)), q = L[Math.floor(rnd() * L.length)];
      areas.add(q.area); free.splice(free.indexOf(q), 1); return q.id;
    };
    const rounds = COUNTS.map(take), tie = take(TIE_COUNT), spare = []; while (free.length) spare.push(take(COUNTS[0]));
    return { rounds, tie, spare };
  }

  function create({ teams, rare = false, deal: d }) {
    return {
      v: 1, teams: clone(teams), rare: !!rare, qs: d.rounds.concat(d.tie), spare: d.spare.slice(),
      round: 0, phase: 'ready', scores: [0, 0], turn: [0, 0],
      open: [], by: {}, strikes: 0, control: null, face: null, bank: 0, won: null, winner: null
    };
  }

  const player = (s, t) => { const p = s.teams[t].players; return p[s.turn[t] % p.length]; };
  const active = (s) => (s.phase === 'faceA' ? s.face.first : s.phase === 'faceB' ? other(s.face.first) : s.phase === 'play' ? s.control : s.phase === 'steal' ? other(s.control) : s.phase === 'choose' ? s.face.win : null);
  const mult = (s) => (s.round === TIE ? 0 : MULT[s.round]);
  const isTie = (s) => s.round === TIE;

  function act(s0, a, q) {
    const s = clone(s0), ev = [], L = q ? board(q, s.round) : [], N = L.length;
    const bad = () => ({ s: s0, ev: [], ignored: true });
    const open = (r, t) => { s.open.push(r); s.by[r] = t; s.bank += L[r].p; };
    // نهاية الجولة: النقاط لصاحبها، والباقي ينكشف من الأقل إلى الأعلى
    const finish = (t, how) => {
      const pts = s.bank * mult(s); s.phase = 'over'; s.won = { team: t, pts, how };
      if (isTie(s)) s.winner = t; else s.scores[t] += pts;
      const rest = L.map((_, i) => i).filter((i) => !s.open.includes(i)).reverse();
      ev.push({ type: 'award', team: t, pts, how }, { type: 'rest', order: rest });
    };
    const step = (t) => { s.turn[t] = (s.turn[t] + 1) % s.teams[t].players.length; };
    const faceDone = (t) => {
      s.face.win = t; step(0); step(1);
      ev.push({ type: 'faceWin', team: t });
      if (isTie(s)) finish(t, 'tie'); else s.phase = 'choose';
    };

    if (a.type === 'show') {
      if (s.phase !== 'ready') return bad();
      s.phase = 'face'; ev.push({ type: 'question' });
    } else if (a.type === 'buzz') {
      if (s.phase !== 'face') return bad();
      s.face = { first: a.team, a: null, b: null, win: null }; s.phase = 'faceA'; ev.push({ type: 'buzz', team: a.team });
    } else if (a.type === 'choose') {
      if (s.phase !== 'choose') return bad();
      s.control = a.play ? s.face.win : other(s.face.win); s.strikes = 0; s.phase = 'play';
      ev.push({ type: 'choose', play: !!a.play, team: s.control });
    } else if (a.type === 'answer') {
      const r = a.rank, t = active(s);
      if (!['faceA', 'faceB', 'play', 'steal'].includes(s.phase) || r >= N) return bad();
      if (r >= 0 && s.open.includes(r)) return { s: s0, ev: [{ type: 'dup', team: t, rank: r }], ignored: true };
      const hit = r >= 0;
      if (hit) { open(r, t); ev.push({ type: 'hit', team: t, rank: r }); }
      if (s.phase === 'faceA') {
        if (!hit) ev.push({ type: 'miss', team: t, strike: 0 });
        s.face.a = r;
        if (r === 0) faceDone(t); else s.phase = 'faceB';
      } else if (s.phase === 'faceB') {
        if (!hit) ev.push({ type: 'miss', team: t, strike: 0 });
        s.face.b = r; const A = s.face.a;
        if (!hit && A < 0) { step(0); step(1); s.face = null; s.phase = 'face'; ev.push({ type: 'faceAgain' }); } // ما أصاب أحد: يطلع اثنان غيرهما
        else faceDone(hit && (A < 0 || r < A) ? t : other(t));
      } else if (s.phase === 'play') {
        step(t);
        if (hit) {
          // الصوت النادر: من يكشف أقل إجابة على اللوحة يمحو خطأ واحدًا
          if (s.rare && r === N - 1 && s.strikes > 0) { s.strikes--; ev.push({ type: 'rare', team: t }); }
          if (s.open.length === N) finish(t, 'clear');
        } else {
          s.strikes++; ev.push({ type: 'miss', team: t, strike: s.strikes });
          if (s.strikes >= STRIKES) { s.phase = 'steal'; ev.push({ type: 'steal', team: other(t) }); }
        }
      } else {
        if (hit) finish(t, 'steal'); else { ev.push({ type: 'miss', team: t, strike: 0 }); finish(other(t), 'kept'); }
      }
    } else if (a.type === 'next') {
      if (s.phase !== 'over') return bad();
      if (s.round === TIE) { s.phase = 'end'; ev.push({ type: 'end' }); }
      else if (s.round === 3 && s.scores[0] !== s.scores[1]) { s.winner = s.scores[0] > s.scores[1] ? 0 : 1; s.phase = 'end'; ev.push({ type: 'end' }); }
      else {
        s.round++; s.phase = 'ready'; s.open = []; s.by = {}; s.strikes = 0; s.control = null; s.face = null; s.bank = 0; s.won = null;
        ev.push({ type: 'round', round: s.round });
      }
    } else if (a.type === 'swap') {
      // بدّل السؤال: قبل كشف أي جواب فقط
      if (!['ready', 'face', 'faceA'].includes(s.phase) || s.open.length || !a.id || !s.spare.includes(a.id)) return bad();
      s.spare = s.spare.filter((x) => x !== a.id).concat(s.qs[s.round]); s.qs[s.round] = a.id; s.phase = 'ready'; s.face = null;
      ev.push({ type: 'swap' });
    } else if (a.type === 'adjust') {
      s.scores = s.scores.map((x, i) => Math.max(0, x + (a.d[i] || 0))); ev.push({ type: 'adjust' });
      // تعديل بعد إعلان الجولة الأخيرة أو النهاية يغيّر الفائز
      if (s.phase === 'end') { if (s.scores[0] !== s.scores[1]) s.winner = s.scores[0] > s.scores[1] ? 0 : 1; }
    } else return bad();
    return { s, ev };
  }

  // التراجع: نسخة من الحالة قبل كل حركة
  function game(state, hist = []) {
    let s = state; const h = hist.slice();
    return {
      get s() { return s; }, get hist() { return h; }, get canUndo() { return h.length > 0; },
      do(a, q) { const r = act(s, a, q); if (!r.ignored) { h.push(s); if (h.length > 80) h.shift(); s = r.s; } return r.ev; },
      undo() { if (!h.length) return false; s = h.pop(); return true; }
    };
  }
  return { COUNTS, MULT, TIE, STRIKES, ranked, board, deal, create, act, game, player, active, mult, isTie, other };
});
