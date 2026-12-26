"""اختبار التتويج (assets/athar-finale.js ومشهد كل لعبة): يرسم كل مشهد عند لحظاته كلها في حالات الفوز المختلفة، ويتأكد من ملفات الأصوات والتخطي وأن العدّ يسبق الإعلان عن الثلاثة ثم يأتي الثالث فالثاني فالأول.
  python3 tests/finale.py            كل الألعاب
  python3 tests/finale.py sak hex    ألعاب بعينها"""
import asyncio, sys
from playwright.async_api import async_playwright
from common import BASE, ROOT, SEEN, serve
GAMES = sorted(p.parent.name for p in ROOT.glob('*/finale.js') if p.parent.name != 'khabsa')
CASES = {'خمسة': [24, 21, 18, 15, 9], 'ثلاثة': [30, 22, 11], 'اثنان': [3, 1], 'تعادل على الأول': [12, 12, 5], 'تعادل على الثاني': [20, 12, 12, 3], 'تعادل على الثالث': [9, 8, 5, 5], 'كلهم متعادلون': [7, 7, 7, 7], 'ثمانية': [80, 70, 60, 50, 40, 30, 20, 10]}
JS = """async ([game, pts]) => {
  const N = ['النماء', 'الإخاء', 'العطاء', 'الوفاء', 'الصقور الجارحة من الدلم', 'الرواد', 'النخبة', 'السدرة'], C = ['#E8554E', '#E59A1C', '#1FA971', '#8257E5', '#E0559B', '#0FA3B1', '#5B8DEF', '#7A5C38'], bad = [];
  const list = pts.map((p, i) => ({ name: N[i], color: C[i], pts: p, text: p + ' نقطة' })), solo = game === 'beijing'; if (solo) list.forEach((p, i) => { p.place = i ? null : 1; });
  let won = 0; const done = AtharFinale.play({ game, list: list.slice().reverse(), solo, team: true, seed: 5, onWin: () => won++ }); const c = AtharFinale.cur; if (!c) return ['ما بدأ']; const P = c.P, F = P.F, K = P.C;
  if (Math.max(...pts) !== P.W[0].pts) bad.push('الفائز غلط'); if (P.slots.length > 5) bad.push('المنصة فوق خمسة');
  // العدّ ينتهي قبل ظهور أي أحد على المنصة، والمراكز بالترتيب: الثالث ثم الثاني ثم الأول
  const first = Math.min(...P.slots.map((s) => s.t)); if (!(K.c.length === 3 && K.c[0] > K.sus && K.c[2] < K.t && K.t <= first)) bad.push('العدّ ليس قبل الإعلان');
  const order = P.slots.map((s) => [s.t, s.place]).sort((a, b) => a[0] - b[0]).map((s) => s[1]), want = list.length > 2 ? order.slice().sort((a, b) => b - a) : order.slice().sort((a, b) => a - b); if (order.join() !== want.join()) bad.push('ترتيب الإعلان ' + order.join());
  const A = AtharFinale.A, V = AtharFinale.scenes[game].voice || ['n3', 'n2', 'n1'], heard = []; { A.log.length = 0; for (const q of c.cues.slice().sort((a, b) => a.t - b.t)) { const n = A.log.length; q.f(); A.log.slice(n).forEach((x) => { if (/^v:/.test(x)) heard.push(x.slice(2)); }); } A.hush(); }
  if (P.pre.length) { const at = (n) => heard.indexOf(n); if (V.some((n) => at(n) < 0 || P.pre.some((g) => at(n) > at(g.k === 3 ? 'third' : 'second')))) bad.push('المذيع أعلن قبل العدّ: ' + heard.join(' ')); if (Math.max(at('first'), at('firsts')) < at('second') || Math.max(at('first'), at('firsts')) < at('third')) bad.push('المذيع نادى الفائز قبل غيره'); }
  const T = [0, .1, .6, 1.4, 2.6]; P.pre.concat(P.post).forEach((g) => T.push(g.t - .05, g.t + .1, g.t + .5, g.t + .98, g.t + 1.1, g.t + 2.4)); T.push(K.sus + .1, K.sus + .7, K.sus + 1.2, K.t + .02, K.t + .2, K.t + .6, K.t + .95, F.sus + .1, F.sus + .7, F.sus + 2); K.c.forEach((t) => T.push(t - .05, t + .02, t + .3, t + .95)); T.push(F.t - .02, F.t, F.t + .05, F.t + .2, F.t + .45, F.t + 1, F.t + 1.6, F.t + 2.9, F.t + 3.6, P.END + .2, P.END + 7);
  const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); x.canvas.width = x.canvas.height = 24;
  for (const t of T) { const s = performance.now(); c.freeze(t); const ms = performance.now() - s; if (ms > 260) bad.push(`لقطة بطيئة ${Math.round(ms)}مث عند ${t.toFixed(1)}`); const wipe = P.pre.some((g) => Math.abs(t - g.t) < .35) || Math.abs(t - F.sus) < .35 || Math.abs(t - K.sus) < .35 || (t >= K.t && t < K.t + .45); if (t > .6 && !wipe && (t < F.t - .1 || t > F.t + .6)) { x.drawImage(c.k.x.canvas, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; lo = Math.min(lo, v); hi = Math.max(hi, v); } if (hi - lo < 12) bad.push(`شاشة فارغة عند ${t.toFixed(1)}`); } }
  if (new Set(c.cues.map((q) => Math.round(q.t * 100))).size < 20) bad.push('لحظات الصوت ناقصة');
  c.root.querySelector('.fin-skip').click(); const r = await done; if (r !== 'skip') bad.push('التخطي رجع ' + r); if (won !== 1) bad.push('onWin اشتغلت ' + won); await new Promise((q) => setTimeout(q, 320)); if (document.querySelector('.fin')) bad.push('الستارة ما اختفت'); return bad;
}"""
async def check(b, g):
    out = []
    for name, w, h in (('جوال', 390, 760), ('شاشة', 1280, 720), ('آيباد', 820, 1100)):
        c = await b.new_context(viewport={'width': w, 'height': h}); await c.add_init_script(SEEN); q = await c.new_page()
        q.on('pageerror', lambda e: out.append(f'{name} خطأ: {str(e)[:160]}')); await q.goto(BASE() + g + ('/?old=1' if g == 'habka' else '/')); await q.wait_for_timeout(500)
        if name == "جوال":  # كل ملفات الصوت التي يطلبها المشهد موجودة، وكل مؤثر يُذكر له مصدر
            miss = await q.evaluate("""async (g) => { const d = AtharFinale.scenes[g], bad = []; if (!d) return ['بلا مشهد']; AtharFinale.play({ game: g, list: [{ name: 'أ', color: '#E8554E', pts: 2 }, { name: 'ب', color: '#1FA971', pts: 1 }, { name: 'ج', color: '#1FA971', pts: 0 }, { name: 'د', color: '#1FA971', pts: 0.5 }], }); await new Promise((r) => setTimeout(r, 1800)); const c = AtharFinale.cur, A = AtharFinale.A; if (!c) return ['ما بدأ']; A.log.length = 0; c.cues.forEach((q) => q.f()); c.P.post.concat(c.P.pre).length || bad.push('بلا مراكز'); for (const n of new Set(A.log.concat((d.use || '').split(' ').filter(Boolean), ['v:podium', 'v:third', 'v:second', 'v:first', 'v:firsts', 'v:bravo', 'v:bravos']))) if (!A.buf[n] && !A.syn[n]) bad.push('صوت ما انحمّل: ' + n); AtharFinale.stop(); return bad; }""", g)
            out += [f'{name} {m}' for m in miss]
        for cn, pts in CASES.items(): out += [f'{name} {cn}: {m}' for m in await q.evaluate(JS, [g, pts])]
        await c.close()
    return out
async def run(b, only=None):
    bad = []
    for g in only or GAMES:
        r = await check(b, g); print(('✗ ' if r else '✓ ') + 'تتويج ' + g + ('  ' + ' | '.join(r[:6]) if r else ''), flush=True); bad += [f'{g} {x}' for x in r]
    return bad
if __name__ == '__main__':
    async def main():
        serve()
        async with async_playwright() as p:
            b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']); bad = await run(b, sys.argv[1:]); await b.close()
        sys.exit(1 if bad else 0)
    asyncio.run(main())
