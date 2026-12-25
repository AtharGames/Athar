"""أعلام الدول: مباريات كاملة في المتصفح مع مطابقة النقاط المعروضة للقواعد.
  python3 aalam/tests/play.py            كل الحالات (بلا حركة، نحو دقيقتين)
  python3 aalam/tests/play.py --motion   ومعها ثلاث مباريات بالحركة كاملة على ٣٩٠ و١٢٨٠ و١٩٢٠"""
import asyncio, json, pathlib, random, sys, time
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tests'))
from playwright.async_api import async_playwright
from common import BASE, SEEN, SHOTS, serve
AR = str.maketrans('٠١٢٣٤٥٦٧٨٩−', '0123456789-'); num = lambda s: int(''.join(c for c in s.translate(AR) if c in '-0123456789') or 0)
fails = []
def ck(ok, name, extra=''):
    print(('✓ ' if ok else '✗ ') + name, extra, flush=True)
    if not ok: fails.append(name)
async def opened(b, w=1280, h=800, teams=4, n=12, src='none', motion=False, twins=False, groups=('gulf', 'arab', 'islam'), start=True):
    c = await b.new_context(viewport={'width': w, 'height': h}, reduced_motion='no-preference' if motion else 'reduce')
    await c.add_init_script(SEEN + "if(!localStorage.getItem('zt')){localStorage.setItem('zt','1');localStorage.setItem('athar-aalam-cfg','%s');localStorage.setItem('athar-quiz-aalam','%s');}" % (json.dumps(dict(teams=teams, n=n, twins=twins, groups=groups)), json.dumps(dict(src=src))))
    q = await c.new_page(); q.err = []; q.on('pageerror', lambda e: q.err.append(str(e)[:200])); q.on('console', lambda m: q.err.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text and '404' not in m.text else None)
    await q.goto(BASE() + 'aalam/'); await q.wait_for_timeout(500)
    if start: await q.click('#startBtn'); await q.wait_for_selector('#screen-game.active'); await idle(q)
    return q
async def idle(q):
    await q.wait_for_function('!__aalam.busy', timeout=20000); await q.wait_for_timeout(40)
G = lambda q: q.evaluate('__aalam.G')
NAME = lambda q, i: q.evaluate('i=>AalamFlags.BY[__aalam.G.flags[i].c].n', i)
async def shown(q): return [num(t) for t in await q.eval_on_selector_all('.team .sc', 'e=>e.map(x=>x.textContent)')]
# كل ما يقرؤه أو يسمعه الحاضرون في شاشة اللعب: النص والتسميات
SEEN_TXT = "(()=>{const s=document.querySelector('#screen-game');return s.innerText+' '+[...s.querySelectorAll('[aria-label],[title],[alt]')].map(e=>[e.getAttribute('aria-label'),e.title,e.alt].join(' ')).join(' ')})()"
async def same(q, where):
    g = await G(q); s = await shown(q); w = [t['score'] for t in g['teams']]
    if s != w: ck(False, f'النقاط المعروضة {where}', f'{s} بدل {w}')
    for i, t in enumerate(g['teams']):
        p = sum(g['flags'][f]['pts'] for f in t['got'])
        if p != t['score']: ck(False, f'مجموع أعلام الفريق {i + 1} {where}', f'{p} بدل {t["score"]}')
    if await q.evaluate('document.documentElement.scrollWidth-innerWidth') > 1: ck(False, f'تمرير أفقي {where}')
    # لا يظهر اسم علم لم يُعرف بعد
    txt = await q.evaluate(SEEN_TXT); hid = [await NAME(q, i) for i, f in enumerate(g['flags']) if f['st'] == 'up']; leak = [n for n in hid if f' {n} ' in f' {txt} '.replace('\n', ' ')]
    if leak: ck(False, f'اسم ظاهر قبل وقته {where}', str(leak))
async def step(q, r, ok=None):
    """خطوة واحدة بحسب المرحلة"""
    g = await G(q); p = g['phase']
    if p == 'ask':
        if await q.locator('[data-aq="show"]').count(): await q.click('[data-aq="show"]')
        await q.locator('[data-aq="judge"],[data-aq="opt"]').nth(r.randrange(2)).click(); await q.click('[data-aq="done"]')
    elif p == 'pick':
        o = await q.eval_on_selector_all('#plaza [data-f]:not(:disabled)', 'e=>e.map(x=>+x.dataset.f)'); block = g['teams'][g['turn']]['block']
        if block in o or not o: ck(False, 'المتاح للاختيار', f'{o} والمحجوز {block}')
        await q.click(f'[data-f="{r.choice(o)}"]')
    elif p == 'answer': await q.click('[data-a="yes"]' if (r.random() < .62 if ok is None else ok) else '[data-a="no"]')
    elif p == 'result': await q.click('[data-a="next"]')
    await idle(q)
async def match(b, name, reload=False, undo=False, **k):
    r = random.Random(sum(map(ord, name))); q = await opened(b, **k); t0 = time.time(); seen = {}; shots = 0; end = {}; firsts = []
    g = await G(q); ck(len(g['flags']) == k.get('n', 12) and len({f['c'] for f in g['flags']}) == len(g['flags']), f'{name}: عدد الأعلام بلا تكرار', str(len(g['flags'])))
    while True:
        g = await G(q)
        if g['over']: break
        p = g['phase']; seen[p] = seen.get(p, 0) + 1
        if p == 'result': end[g['last']['k']] = end.get(g['last']['k'], 0) + 1
        if p == 'pick' and g['at'] == 0 and g['round']:  # بداية الجولة: الأقل نقاطًا أولًا
            s = [t['score'] for t in g['teams']]; o = [s[i] for i in g['order']]
            if o != sorted(o): ck(False, f'{name}: ترتيب الجولة', str(o))
        if k.get('motion') and seen[p] in (1, 6) and shots < 14: shots += 1; await q.wait_for_timeout(250); await q.screenshot(path=f"{SHOTS}/aalam_{k['w']}_{p}_{seen[p]}.png")
        if reload and seen[p] == 2:  # تحديث الصفحة في كل مرحلة يرجع لنفس المكان
            a = json.dumps(g, sort_keys=True); await q.reload(); await q.wait_for_selector('#screen-game.active', timeout=5000); await idle(q); b2 = json.dumps(await G(q), sort_keys=True); ck(a == b2, f'{name}: تحديث في مرحلة {p}')
        if undo and p in ('answer', 'result') and seen[p] in (3, 7):  # تراجع خطوة ثم إعادتها
            await q.click('#undoBtn'); await idle(q); g2 = await G(q); await same(q, f'بعد التراجع من {p}'); ck({'answer': 'pick', 'result': 'answer'}[p] == g2['phase'], f'{name}: تراجع من {p} إلى {g2["phase"]}')
            if p == 'result':
                await q.click('#undoBtn'); await idle(q); g3 = await G(q); f = lambda x: sorted((e['lv'], e['pts']) for e in x['flags'] if e['st'] == 'up'); ck(g3['phase'] == 'pick' and f(g3) == f(g2), f'{name}: تراجع خطوتين، والنقاط المخفية نفسها مخلوطة')
        await step(q, r)
        if not (await G(q))['over']: await same(q, f'{name} في {p}')
    g = await G(q); await q.wait_for_selector('#screen-victory.active'); ck(all(f['st'] != 'up' for f in g['flags']), f'{name}: ما بقي علم معلّق')
    if k.get('motion'): await q.wait_for_timeout(2500); await q.screenshot(path=f"{SHOTS}/aalam_{k['w']}_finale.png"); await q.click('.fin-skip'); await q.wait_for_timeout(2600)
    await q.screenshot(path=f"{SHOTS}/aalam_{k.get('w', 1280)}_end.png", full_page=True)
    top = max(t['score'] for t in g['teams']); win = await q.inner_text('#winnerName'); ck(all(t['name'] in win for t in g['teams'] if t['score'] == top), f'{name}: الفائز صحيح', win.strip())
    ck(not q.err, f'{name}: بلا أخطاء', ' | '.join(q.err)); print('   ', round(time.time() - t0), 'ث', seen, end); await q.context.close(); return g
async def special(b):
    """حالات تُصنع عمدًا"""
    async def go(q, i, ok): await q.click(f'[data-f="{i}"]'); await idle(q); await q.click('[data-a="yes"]' if ok else '[data-a="no"]'); await idle(q)
    nxt = lambda q: q.click('[data-a="next"]')
    can = lambda q, i: q.locator(f'[data-f="{i}"]:not(:disabled)').count()
    q = await opened(b, teams=2, n=12); f = (await G(q))['flags']; name = await NAME(q, 0)
    await q.click('[data-f="0"]'); await idle(q); ck(name not in await q.evaluate(SEEN_TXT), 'الاسم مخفي وقت الجواب'); await q.click('[data-a="no"]'); await idle(q)
    ck(name not in await q.evaluate(SEEN_TXT) and await shown(q) == [0, 0], 'الغلط: لا ينكشف الاسم ولا تتغير النقاط'); await q.screenshot(path=f'{SHOTS}/aalam_miss.png'); await nxt(q)
    ck(await can(q, 0) == 1, 'الغلط: الفريق الثاني يقدر يختاره'); await go(q, 1, True); ck(await shown(q) == [0, f[1]['pts']] and await NAME(q, 1) in await q.inner_text('.res'), 'الصح: النقاط والاسم ينكشفان', str(f[1]['pts'])); await nxt(q)
    ck((await G(q))['turn'] == 0 and await can(q, 0) == 0, 'الفريق نفسه ما يختاره في دوره التالي'); await go(q, 2, False); await nxt(q); await go(q, 3, True); await nxt(q)
    ck((await G(q))['turn'] == 0 and await can(q, 0) == 1 and await can(q, 2) == 0, 'وبعد دور واحد يرجع له'); await go(q, 4, True); await nxt(q); await go(q, 0, False)
    g = await G(q); ck(g['flags'][0]['st'] == 'down' and name in await q.inner_text('.res'), 'أخطأ فيه الكل: انطوى وانكشف اسمه', name); await q.screenshot(path=f'{SHOTS}/aalam_down.png'); ck(sum(t['score'] for t in g['teams']) == f[1]['pts'] + f[3]['pts'] + f[4]['pts'], 'المنطوي لا نقاط له')
    s = await shown(q); await q.click('.team[data-i="1"]'); await q.click('.score-edit [data-d="10"]'); await q.fill('#editName', '<b>س</b>'); await q.click('#editSave'); ck((await shown(q))[1] == s[1] + 10 and await q.locator('.team[data-i="1"] .nm b').count() == 0, 'تعديل: النقاط والاسم، والاسم نص لا كود'); await q.click('#undoBtn'); await idle(q); ck(await shown(q) == s, 'تعديل: التراجع')
    # علم واحد باقٍ وأخطأ فيه صاحب الدور قبل قليل: يُتجاوز ولا تعلق اللعبة
    await q.evaluate("(()=>{const g=__aalam.G;g.flags.forEach((f,i)=>{if(i!==5&&f.st==='up'){f.st='won';f.by=0;}});g.phase='pick';g.cur=-1;g.order=[0,1];g.at=0;g.turn=0;g.teams[0].block=-1;g.teams[1].block=-1;g.flags[5].miss=[];__aalam.G=g})()"); await idle(q); await go(q, 5, False); ck((await G(q))['last']['k'] == 'miss', 'العلم الأخير: غلط أول فريق'); await nxt(q); await go(q, 5, False); ck('ورّني النتيجة' in await q.inner_text('.res'), 'العلم الأخير: ينطوي وتنتهي'); await q.click('#undoBtn'); await idle(q); await q.click('[data-a="yes"]'); await idle(q)
    await q.evaluate("(()=>{const g=__aalam.G;g.teams[0].score=g.teams[1].score=250;__aalam.G=g})()"); await nxt(q); await q.wait_for_selector('#screen-victory.active'); t = await q.inner_text('.victory'); ck('راس براس' in t and ' و' in await q.inner_text('#winnerName'), 'تعادل: الفريقان معًا'); await q.screenshot(path=f'{SHOTS}/aalam_tie.png', full_page=True)
    await q.click('#againBtn'); await idle(q); ck(sum(await shown(q)) == 0, 'نعيدها: تبدأ من صفر'); ck(not q.err, 'الحالات الخاصة: بلا أخطاء', ' | '.join(q.err)); await q.context.close()
    # تجاوز فريق لم يبقَ له إلا علمه
    q = await opened(b, teams=3, n=12); await q.evaluate("(()=>{const g=__aalam.G;g.flags.forEach((f,i)=>{if(i>1){f.st='won';f.by=0;}});g.teams[1].block=0;g.flags[0].miss=[1];__aalam.G=g})()"); await idle(q); await go(q, 1, True); await nxt(q); g = await G(q); ck(g['turn'] == 2 and g['skip'] == [1], 'من لم يبقَ له إلا علم أخطأ فيه: يُتجاوز دوره', str(g['skip'])); await q.context.close()
    # الضغط المطوّل على الجوال، والوقت حتى ينتهي
    q = await opened(b, 390, 844, teams=3, n=24); await q.click('[data-f="3"]'); await idle(q); name = await NAME(q, 3); bx = await q.locator('#peekBtn').bounding_box(); txt = lambda: q.inner_text('#peekOut')
    await q.mouse.move(bx['x'] + 40, bx['y'] + 20); await q.mouse.down(); await q.wait_for_timeout(200); ck(name not in await txt(), 'المقدّم: ضغطة قصيرة ما تكشف'); await q.wait_for_timeout(500); ck(name in await txt(), 'المقدّم: الضغط المطوّل يكشف الاسم'); await q.screenshot(path=f'{SHOTS}/aalam_peek.png'); await q.mouse.up(); await q.wait_for_timeout(60); ck(name not in await txt(), 'المقدّم: يختفي مع رفع الإصبع')
    await q.wait_for_timeout(2500); left = num(await q.inner_text('#clock')); ck(9 <= left <= 13, 'الوقت ينقص', str(left)); await q.reload(); await q.wait_for_selector('#screen-game.active'); await idle(q); l2 = num(await q.inner_text('#clock')); ck(left - 3 <= l2 <= left, 'تحديث الصفحة ما يعيد الوقت من أوله', str(l2)); await q.wait_for_timeout(13500); ck('خلص' in await q.inner_text('#clock') and await q.locator('[data-a="yes"]').count() == 1, 'خلص الوقت: والحكم ما زال للمقدّم'); await q.screenshot(path=f'{SHOTS}/aalam_timeout.png')
    await q.click('[data-a="unpick"]'); await idle(q); ck((await G(q))['phase'] == 'pick', 'اختاروا غيره: يرجع للساحة'); ck(not q.err, 'الجوال: بلا أخطاء', ' | '.join(q.err)); await q.context.close()
    # الغلط في سؤال ما قبل الدور: ٨ ثوانٍ
    q = await opened(b, teams=2, n=12, src='host'); await q.click('[data-aq="show"]') if await q.locator('[data-aq="show"]').count() else None; await q.locator('[data-aq="judge"]').last.click(); await q.click('[data-aq="done"]'); await idle(q); g = await G(q); await q.click('[data-f="0"]'); await idle(q); ck(g['time'] in (8, 15) and num(await q.inner_text('#clock')) <= g['time'], 'سؤال قبل الدور: الوقت بحسب الجواب', str(g['time'])); await q.context.close()
    # لفّ الدور على الكل وما أحد عرف: عرض إنزال الباقي
    q = await opened(b, teams=2, n=12)
    for i in range(4): await go(q, i, False); (await nxt(q)) if i < 3 else None
    ck(await q.locator('[data-a="stop"]').count() == 1, 'أربعة أغلاط متتالية: يظهر «ننزّل الباقي»'); await q.click('[data-a="stop"]'); await q.wait_for_selector('#screen-victory.active'); ck(await q.locator('#leftList figure').count() == 12, 'النهاية المبكرة: الأعلام الباقية بأسمائها'); await q.screenshot(path=f'{SHOTS}/aalam_stop.png', full_page=True); await q.context.close()
    # الإعدادات: الأقسام والأحجام
    q = await opened(b, start=False, n=36); await q.click('[data-g="islam"]'); await q.wait_for_timeout(100); c = await q.evaluate("JSON.parse(localStorage.getItem('athar-aalam-cfg'))"); ck(c['groups'] == ['gulf', 'arab'] and await q.locator('#sizeChips .chip:disabled').count() == 2 and await q.locator('#sizeChips [aria-pressed="true"]').get_attribute('data-v') == '12', 'الأقسام: الحجم يصغر مع قلة الأعلام')
    await q.click('[data-g="arab"]'); c = await q.evaluate("JSON.parse(localStorage.getItem('athar-aalam-cfg'))"); ck(c['groups'] == ['gulf', 'arab'], 'الأقسام: الخليجية وحدها ما تكفي'); await q.click('#twinChip'); await q.click('#startBtn'); await idle(q); g = await G(q); ck(g['twins'] and len(g['flags']) == 12, 'المتشابهة مع الخليجية والعربية'); ck(not q.err, 'الإعدادات: بلا أخطاء', ' | '.join(q.err)); await q.context.close()
async def main():
    serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        await special(b)
        await match(b, 'فريقان، ٣٦ علمًا', teams=2, n=36, reload=True); await match(b, '٦ فرق على الجوال', w=390, h=844, teams=6, n=24, undo=True); await match(b, '٥ فرق، متشابهة', teams=5, n=24, twins=True, undo=True)
        await match(b, 'أسئلة المقدّم', teams=3, n=12, src='host', reload=True); await match(b, 'أسئلة البنوك على الجوال', w=390, h=844, teams=2, n=12, src='diwan'); await match(b, 'آيباد', w=820, h=1100, teams=4, n=24, reload=True)
        if '--motion' in sys.argv: await asyncio.gather(match(b, 'بالحركة ٣٩٠', w=390, h=844, teams=4, n=12, motion=True), match(b, 'بالحركة ١٢٨٠', w=1280, h=800, teams=3, n=24, motion=True)); await match(b, 'بالحركة ١٩٢٠', w=1920, h=1080, teams=6, n=24, motion=True)
        await b.close()
    print('\nكل شيء سليم' if not fails else f'\n{len(fails)} مشكلة: ' + '، '.join(fails)); sys.exit(bool(fails))
asyncio.run(main())
