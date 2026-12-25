"""الظرف السري: مباريات كاملة في المتصفح مع مطابقة النقاط المعروضة للقواعد.
  python3 zarf/tests/play.py            كل الحالات (بلا حركة، نحو دقيقتين)
  python3 zarf/tests/play.py --motion   ومعها ثلاث مباريات بالحركة كاملة على ٣٩٠ و١٢٨٠ و١٩٢٠"""
import asyncio, json, pathlib, random, sys, time
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tests'))
from playwright.async_api import async_playwright
from common import BASE, SEEN, SHOTS, serve
AR = str.maketrans('٠١٢٣٤٥٦٧٨٩−', '0123456789-'); num = lambda s: int(''.join(c for c in s.translate(AR) if c in '-0123456789') or 0)
fails = []
def ck(ok, name, extra=''):
    print(('✓ ' if ok else '✗ ') + name, extra, flush=True)
    if not ok: fails.append(name)
async def opened(b, w=1280, h=800, teams=4, n=16, adv='auto', src='none', motion=False):
    c = await b.new_context(viewport={'width': w, 'height': h}, reduced_motion='no-preference' if motion else 'reduce')
    await c.add_init_script(SEEN + "if(!localStorage.getItem('zt')){localStorage.setItem('zt','1');localStorage.setItem('athar-zarf-cfg','%s');localStorage.setItem('athar-quiz-zarf','%s');}" % (json.dumps(dict(teams=teams, n=n, adv=adv, advName='أبو فهد')), json.dumps(dict(src=src))))
    q = await c.new_page(); q.err = []; q.on('pageerror', lambda e: q.err.append(str(e)[:200])); q.on('console', lambda m: q.err.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text and '404' not in m.text else None)
    await q.goto(BASE() + 'zarf/'); await q.wait_for_timeout(500); await q.click('#startBtn'); await q.wait_for_selector('#screen-game.active'); await idle(q); return q
async def idle(q):
    await q.wait_for_function('!__zarf.busy', timeout=20000); await q.wait_for_timeout(40)
G = lambda q: q.evaluate('__zarf.G')
async def shown(q): return [num(t) for t in await q.eval_on_selector_all('.team .sc', 'e=>e.map(x=>x.textContent)')]
async def same(q, where):
    g = await G(q); s = await shown(q); w = [t['score'] for t in g['teams']]
    if s != w: ck(False, f'النقاط المعروضة {where}', f'{s} بدل {w}')
    over = await q.evaluate('document.documentElement.scrollWidth-innerWidth')
    if over > 1: ck(False, f'تمرير أفقي {where}', str(over))
async def step(q, r, give=None):
    """خطوة واحدة بحسب المرحلة"""
    g = await G(q); p = g['phase']
    if p == 'ask':
        if await q.locator('[data-aq="show"]').count(): await q.click('[data-aq="show"]')
        await q.locator('[data-aq="judge"],[data-aq="opt"]').nth(r.randrange(2)).click(); await q.click('[data-aq="done"]')
    elif p == 'pick': await q.click(f'[data-e="{r.choice([i for i, e in enumerate(g["env"]) if not e["open"]])}"]')
    elif p == 'advise':
        if give or (give is None and r.random() < .4):
            await q.click('[data-a="give"]')
            if len(g['teams']) > 2: await q.locator('#act .target').nth(r.randrange(len(g['teams']) - 1)).click()
        else: await q.click('[data-a="take"]')
    elif p == 'sealed': await q.click('#act [data-a="break"]')
    elif p == 'swap': await q.locator('#act .target, #act [data-a="keep"]').nth(r.randrange(len(g['teams']))).click()
    elif p == 'result': await q.click('#act [data-a="next"]')
    await idle(q)
async def match(b, name, reload=False, undo=False, **k):
    r = random.Random(sum(map(ord, name))); q = await opened(b, **k); t0 = time.time(); seen = {}; turns = [0] * k.get('teams', 4); shots = 0
    while True:
        g = await G(q)
        if g['over']: break
        p = g['phase']; seen[p] = seen.get(p, 0) + 1
        if p == 'result': turns[g['turn']] += 1
        if k.get('motion') and seen[p] in (1, 5) and shots < 14: shots += 1; await q.screenshot(path=f"{SHOTS}/zarf_{k['w']}_{p}_{seen[p]}.png")
        if reload and seen[p] == 2:  # تحديث الصفحة في كل مرحلة يرجع لنفس المكان
            a = json.dumps(g, sort_keys=True); await q.reload(); await q.wait_for_selector('#screen-game.active', timeout=5000); await idle(q); b2 = json.dumps(await G(q), sort_keys=True); ck(a == b2, f'{name}: تحديث في مرحلة {p}')
        if undo and p in ('advise', 'sealed', 'swap', 'result') and seen[p] == 3:  # تراجع خطوة ثم إعادتها
            h = [t['score'] for t in g['teams']]; await q.click('#undoBtn'); await idle(q); g2 = await G(q); await same(q, f'بعد التراجع من {p}'); ck({'advise': 'pick', 'sealed': 'advise', 'swap': 'sealed', 'result': 'sealed'}[p] == g2['phase'] or (p == 'result' and g2['phase'] == 'swap'), f'{name}: تراجع من {p} إلى {g2["phase"]}')
            if p == 'advise': ck(sorted(map(str, [(e['k'], e['v']) for e in g['env']])) == sorted(map(str, [(e['k'], e['v']) for e in g2['env']])), f'{name}: الخلط بعد التراجع يحفظ كل الظروف')
            turns = turns if p != 'result' else [t - (i == g['turn']) for i, t in enumerate(turns)]
        await step(q, r)
        if not (await G(q))['over']: await same(q, f'{name} في {p}')
    g = await G(q); await q.wait_for_selector('#screen-victory.active')
    if k.get('motion'): await q.wait_for_timeout(2500); await q.screenshot(path=f"{SHOTS}/zarf_{k['w']}_finale.png"); await q.click('.fin-skip'); await q.wait_for_timeout(500)
    await q.screenshot(path=f"{SHOTS}/zarf_{k.get('w', 1280)}_end.png", full_page=True)
    top = max(t['score'] for t in g['teams']); win = await q.inner_text('#winnerName'); ck(all(t['name'] in win for t in g['teams'] if t['score'] == top), f'{name}: الفائز صحيح', win.strip())
    ck(len(set(turns)) == 1, f'{name}: أدوار متساوية', str(turns)); ck(not q.err, f'{name}: بلا أخطاء', ' | '.join(q.err)); print('   ', round(time.time() - t0), 'ث', seen); await q.context.close(); return g
async def special(b):
    """حالات تُصنع عمدًا: دبل، تبديل، فاضي، تعادل، المشاور منّا، تعديل، ومدة الدور الأخير"""
    async def rig(q, k, v=0, **st): await q.evaluate("([k,v,st])=>{const g=__zarf.G;const e=g.env.find(x=>!x.open);Object.assign(e,{k,v});Object.assign(g,st);__zarf.G=g;return 1}", [k, v, st]); return await q.evaluate("__zarf.G.env.findIndex(x=>!x.open)")
    async def play(q, i, give=False, target=0):
        await q.click(f'[data-e="{i}"]'); await idle(q); await q.click(f'[data-a="{"give" if give else "take"}"]')
        if give and (await q.locator('#act .target').count()): await q.locator('#act .target').nth(target).click()
        await idle(q); await q.click('#act [data-a="break"]'); await idle(q)
    nxt = lambda q: q.click('#act [data-a="next"]')
    q = await opened(b, teams=2, n=16); await play(q, await rig(q, 'dbl')); ck((await G(q))['teams'][0]['dbl'], 'دبل: محفوظ للفريق'); await nxt(q); await play(q, await rig(q, 'plus', 100)); await nxt(q); await play(q, await rig(q, 'plus', 150)); ck(await shown(q) == [300, 100], 'دبل: ١٥٠ صارت ٣٠٠', str(await shown(q))); await nxt(q)
    await play(q, await rig(q, 'swap')); ck((await G(q))['phase'] == 'swap', 'تبديل: يسأل مع مين'); await q.screenshot(path=f'{SHOTS}/zarf_swap.png'); await q.locator('#act .target').first.click(); await idle(q); ck(await shown(q) == [100, 300], 'تبديل: النقاط تبدّلت', str(await shown(q))); await q.click('#undoBtn'); await idle(q); ck(await shown(q) == [300, 100], 'تبديل: التراجع يرجّعها'); await q.click('#act [data-a="keep"]'); await idle(q); ck(await shown(q) == [300, 100], 'تبديل: نبقى على نقاطنا'); await nxt(q)
    await play(q, await rig(q, 'empty')); ck(await shown(q) == [300, 100], 'فاضي: ولا نقطة'); await nxt(q); await play(q, await rig(q, 'minus', 200), give=True); ck(await shown(q) == [100, 100], 'نعطيه الخصم مع فريقين: مباشرة للخصم', str(await shown(q)))
    await q.click('.team[data-i="1"]'); await q.click('.score-edit [data-d="50"]'); await q.fill('#editName', '<b>س</b>'); await q.click('#editSave'); ck(await shown(q) == [100, 150] and await q.locator('.team[data-i="1"] .nm b').count() == 0, 'تعديل: النقاط والاسم، والاسم نص لا كود'); await q.click('#undoBtn'); ck(await shown(q) == [100, 100], 'تعديل: التراجع')
    await nxt(q); await play(q, await rig(q, 'dbl', 0, round=7, turn=1)); ck((await shown(q))[1] == 200, 'دبل في آخر دور: ١٠٠ نقطة', str(await shown(q)))
    await q.evaluate("(()=>{const g=__zarf.G;g.teams[0].score=g.teams[1].score=250;__zarf.G=g})()"); await nxt(q); await q.wait_for_selector('#screen-victory.active'); t = await q.inner_text('.victory'); ck('راس براس' in t and 'النماء و' in t, 'تعادل: الفريقان معًا'); await q.screenshot(path=f'{SHOTS}/zarf_tie.png', full_page=True); await q.click('#againBtn'); await idle(q); ck(sum(await shown(q)) == 0, 'نعيدها: تبدأ من صفر'); ck(not q.err, 'الحالات الخاصة: بلا أخطاء', ' | '.join(q.err)); await q.context.close()
    q = await opened(b, 390, 844, teams=3, n=16, adv='human'); i = await rig(q, 'plus', 250); await q.click(f'[data-e="{i}"]'); await idle(q); bx = await q.locator('#peekBtn').bounding_box(); txt = lambda: q.inner_text('#peekOut'); ck('٢٥٠' not in await q.inner_text('body'), 'المشاور منّا: المحتوى مخفي')
    await q.mouse.move(bx['x'] + 40, bx['y'] + 20); await q.mouse.down(); await q.wait_for_timeout(200); ck('٢٥٠' not in await txt(), 'المشاور منّا: ضغطة قصيرة ما تكشف'); await q.wait_for_timeout(500); ck('٢٥٠' in await txt(), 'المشاور منّا: الضغط المطوّل يكشف'); await q.screenshot(path=f'{SHOTS}/zarf_human.png'); await q.mouse.up(); await q.wait_for_timeout(60); ck('٢٥٠' not in await txt(), 'المشاور منّا: يختفي مع رفع الإصبع'); ck(not q.err, 'المشاور منّا: بلا أخطاء', ' | '.join(q.err)); await q.context.close()
async def main():
    serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        await special(b)
        await match(b, 'فريقان، ٣٦ ظرفًا', teams=2, n=36, reload=True); await match(b, '٦ فرق على الجوال', w=390, h=844, teams=6, n=24, undo=True); await match(b, '٥ فرق، ٢٤ ظرفًا', teams=5, n=24, undo=True)
        await match(b, 'أسئلة المقدّم', teams=3, n=16, src='host', reload=True); await match(b, 'أسئلة البنوك على الجوال', w=390, h=844, teams=2, n=16, src='diwan'); await match(b, 'المشاور منّا', teams=4, n=16, adv='human', reload=True)
        if '--motion' in sys.argv: await asyncio.gather(match(b, 'بالحركة ٣٩٠', w=390, h=844, teams=4, n=16, motion=True), match(b, 'بالحركة ١٢٨٠', w=1280, h=800, teams=3, n=24, motion=True)); await match(b, 'بالحركة ١٩٢٠', w=1920, h=1080, teams=6, n=24, motion=True)
        await b.close()
    print('\nكل شيء سليم' if not fails else f'\n{len(fails)} مشكلة: ' + '، '.join(fails)); sys.exit(bool(fails))
asyncio.run(main())
