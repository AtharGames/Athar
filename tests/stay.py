"""تحديث الصفحة لا يطرد: نلعب بضع خطوات، نحدّث الصفحة، ونتأكد أن اللعبة رجعت لمكانها.
  python3 tests/stay.py [ألعاب بعينها]"""
import asyncio, inspect, sys
from playwright.async_api import async_playwright
import bot
from common import BASE, SEEN, serve
LOCAL = 'tarabee telephone snakes sahm mines qafla maarek haraj hex crime barbarossa beijing sak hibr zarf aalam kashta'.split()
SIG = "(()=>{const s=document.querySelector('.screen.active');return [s&&s.id,(s?s.innerText:'').replace(/\\s+/g,' ').slice(0,1500)]})()"
async def hook(q, g, steps):
    """بعد خطوات اللعب: تحديث، ثم مقارنة الشاشة"""
    await q.wait_for_timeout(2600); a = await q.evaluate(SIG); await q.reload(); await q.wait_for_timeout(2600); b = await q.evaluate(SIG)
    # الخروج لصفحة ثانية ثم العودة لا يُدخل اللعبة وحده
    if DIFF: print(' قبل:', a[1][:420]); print(' بعد:', b[1][:420])
    A, B = set(a[1].split()), set(b[1].split()); same = len(A & B) / max(1, len(A | B))
    await q.screenshot(path=f'{bot.O}stay_{g}.png'); HIT.append((g, steps, a[0], b[0], round(same, 2))); return []
HIT = []; DIFF = '-v' in sys.argv
src = inspect.getsource(bot.play); assert 'await c.close()' in src
exec(compile(src.replace("await c.close()", "await HOOK(q,g,n); await c.close()", 1).replace('async def play', 'async def play_stay'), 'stay', 'exec'), bot.__dict__); bot.HOOK = hook
AR = '٠١٢٣٤٥٦٧٨٩'; en = lambda s: ''.join(str(AR.index(c)) if c in AR else c for c in s)
WHERE = "((document.querySelector('.screen.active')||document.querySelector('[data-scene]')||{}).id||(document.querySelector('[data-scene]')||{dataset:{}}).dataset.scene||'')"
async def rooms_stay(b, g):
    """غرفة بمقدّم وجوال في الوضع المحلي: نحدّث كلًّا منهما"""
    er = []; mk = lambda: b.new_context(viewport={'width': 390, 'height': 844}); c = await mk(); await c.add_init_script(SEEN)
    async def tab(u):
        q = await c.new_page(); q.on('pageerror', lambda e: er.append(str(e)[:140])); await q.goto(BASE() + u); await q.wait_for_timeout(1100); return q
    a = await tab(g + '/?net=local'); ph = None
    if g in ('buzzer', 'huroof'):
        await a.click('#createBtn'); await a.wait_for_timeout(1100); code = en(await a.evaluate("(document.querySelector('#screen-room').innerText.match(/[0-9٠-٩]{5}/)||[''])[0]"))
        ph = await tab(g + '/play.html?net=local'); await ph.fill('#codeInput', code); await ph.fill('#nameInput', 'فهد'); await ph.click('#joinBtn')
    elif g == 'segal':
        await a.click('#openRoom'); await a.wait_for_selector('#screen-lobby.active'); code = en((await a.inner_text('#roomCode')).strip())
        ph = await tab(f'segal/play.html?net=local&r={code}'); await ph.fill('#nameIn', 'فهد'); await ph.wait_for_timeout(300); await ph.click('#joinForm .btn-gold'); await ph.wait_for_timeout(500)
        if await ph.locator('.tpick').count(): await ph.locator('.tpick').first.click()
    elif g == 'habka': await a.fill('#nameIn', 'محمد'); await a.click('#createBtn')
    elif g == 'fleet':
        await a.click('#startBtn'); await a.wait_for_timeout(400); await a.click('[data-mode="C"]'); await a.wait_for_timeout(300); await a.click('#setupNext'); await a.wait_for_timeout(900)
        cd = (await a.eval_on_selector_all('.tcode', 'e=>e.map(x=>x.innerText.trim())'))[0]; ph = await tab('fleet/play.html?net=local&c=' + cd.replace('-', ''))
    elif g == 'crime':
        await a.locator('[data-mode="phones"]').click(); await a.click('#startBtn'); await a.wait_for_timeout(1500); await a.click('#prepNext'); await a.wait_for_timeout(900)
        cd = (await a.eval_on_selector_all('.join-card .code', 'e=>e.map(x=>x.innerText.trim())'))[0]; ph = await tab('crime/team.html?net=local#' + cd.replace('-', ''))
    out = []; await a.wait_for_timeout(1500)
    for n, q in (('المقدّم', a), ('الجوال', ph)):
        if not q: continue
        await q.bring_to_front(); x = await q.evaluate(WHERE); await q.reload(); await q.wait_for_timeout(3000); y = await q.evaluate(WHERE); out.append((n, x, y, x == y and not any(k in x for k in ('intro', 'setup', 'join', 'home'))))
    # الخروج لصفحة ثانية ثم العودة: لا يدخل وحده إلا ألعاب ترجع أصلًا
    await c.close(); return out, er
async def main():
    serve(); only = [a for a in sys.argv[1:] if a != '-v']; bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        for g in [x for x in LOCAL if not only or x in only]:
            HIT.clear(); r = await bot.play_stay(b, g, 390, 844, 60, 4 if g == 'beijing' else 16); h = HIT[-1]; ok = h[2] == h[3] and 'setup' not in h[2] and 'intro' not in h[2] and not [x for x in r['bad'] if 'PAGEERR' in x]
            print(('✓ ' if ok else '✗ ') + g, f'خطوات {h[1]}، قبل {h[2]}، بعد {h[3]}، تطابق النص {h[4]}', [x for x in r['bad'] if 'PAGEERR' in x or 'CONSOLE' in x], flush=True); bad += [] if ok else [g]
        for g in [x for x in 'buzzer huroof fleet crime segal habka'.split() if not only or x in only]:
            o, er = await rooms_stay(b, g); ok = all(x[3] for x in o) and not er; print(('✓ ' if ok else '✗ ') + g, '، '.join(f'{n}: {x} ← {y}' for n, x, y, _ in o), er[:2], flush=True); bad += [] if ok else [g]
        await b.close()
    print('الخلاصة:', 'سليم' if not bad else bad); return bool(bad)
if __name__ == '__main__': sys.exit(asyncio.run(main()))
