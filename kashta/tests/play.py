"""كشتة القروم: مباريات كاملة في المتصفح مع مطابقة المعروض للقواعد.
  python3 kashta/tests/play.py            كل الحالات (بلا حركة)
  python3 kashta/tests/play.py --motion   ومعها ثلاث مباريات بالحركة كاملة والتتويج على ٣٩٠ و١٢٨٠ و١٩٢٠"""
import asyncio, json, pathlib, random, re, sys, time
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tests'))
from playwright.async_api import async_playwright
from common import BASE, SEEN, SHOTS as _S, serve
SHOTS = pathlib.Path(_S); SHOTS.mkdir(parents=True, exist_ok=True)
AR = str.maketrans('٠١٢٣٤٥٦٧٨٩−', '0123456789-'); num = lambda s: int(''.join(c for c in s.translate(AR) if c in '-0123456789') or 0)
fails = []
def ck(ok, name, extra=''):
    print(('✓ ' if ok else '✗ ') + name, extra, flush=True)
    if not ok: fails.append(name)
async def opened(b, w=1280, h=800, teams=4, src='none', motion=False, human=False, start=True):
    c = await b.new_context(viewport={'width': w, 'height': h}, reduced_motion='no-preference' if motion else 'reduce')
    await c.add_init_script(SEEN + "if(!localStorage.getItem('zt')){localStorage.setItem('zt','1');localStorage.setItem('athar-kashta-cfg','%s');localStorage.setItem('athar-quiz-kashta','%s');}" % (json.dumps(dict(teams=teams, human=human)), json.dumps(dict(src=src))))
    q = await c.new_page(); q.err = []; q.on('pageerror', lambda e: q.err.append(str(e)[:200])); q.on('console', lambda m: q.err.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text and '404' not in m.text else None)
    await q.goto(BASE() + 'kashta/'); await q.wait_for_timeout(500)
    if start: await q.click('#startBtn'); await q.wait_for_selector('#screen-game.active'); await q.click('#reqGo'); await idle(q)
    return q
async def idle(q): await q.wait_for_function('!__kashta.busy', timeout=20000); await q.wait_for_timeout(40)
G = lambda q: q.evaluate('__kashta.G')
P = lambda q, i: q.evaluate('i=>{const x=KashtaData.BY[i];return [x.p,x.v,x.k,x.br||""]}', i)
wide = lambda q: q.viewport_size['width'] >= 900
async def same(q, where):
    """المعروض هو الحالة، والحالة هي مجموع ما اشتراه الفريق، ولا سر ينكشف قبل وقته"""
    g = await G(q); s = [num(t) for t in await q.eval_on_selector_all('.team .sc', 'e=>e.map(x=>x.textContent)')]; m = [num(t) for t in await q.eval_on_selector_all('.team .mo', 'e=>e.map(x=>x.textContent)')]
    if s != [t['score'] for t in g['teams']]: ck(False, f'النقاط المعروضة {where}', str(s))
    if m != [t['money'] for t in g['teams']]: ck(False, f'الفلوس المعروضة {where}', str(m))
    for i, t in enumerate(g['teams']):
        v = await q.evaluate('l=>l.reduce((a,i)=>[a[0]+KashtaData.BY[i].p,a[1]+KashtaData.BY[i].v],[0,0])', t['items'])
        if 3000 - v[0] != t['money'] or v[1] != t['score'] or len(set(t['items'])) != len(t['items']): ck(False, f'حساب الفريق {i + 1} {where}', f'{v} {t["money"]} {t["score"]}')
    if await q.evaluate('document.documentElement.scrollWidth-innerWidth') > 1: ck(False, f'تمرير أفقي {where}')
    txt = await q.evaluate("(()=>{const s=document.querySelector('#screen-game');return s.innerText+' '+[...s.querySelectorAll('[aria-label],[title]')].map(e=>(e.getAttribute('aria-label')||'')+' '+e.title).join(' ')})()"); w = await q.evaluate('KashtaRules.WISH[__kashta.G.req.wish].n')
    if w in txt or re.search('زينها [٠-٩]', txt): ck(False, f'سر أبو صالح ظهر قبل وقته {where}', w)
async def buy(q, i):
    x = await P(q, i)
    if not wide(q): await q.click(f'.tab[data-tab="{"stock" if x[2] == "s" else "gear"}"]')
    await q.click(f'.it[data-id="{i}"]'); await q.wait_for_selector('#offer:not([hidden])'); t = await q.inner_text('#offer')
    if num(t[t.index('يبقى معكم'):].split('\n')[0]) != (await G(q))['teams'][(await G(q))['turn']]['money'] - x[0]: ck(False, 'الباقي المعروض قبل الشراء', i)
    await q.click('#offer [data-a="buy"]'); await idle(q)
async def turn(q, r, pas=0.08):
    g = await G(q); l = await q.evaluate('KashtaRules.open(__kashta.G)'); left = 8 - g['round']; m = g['teams'][g['turn']]['money']; l = [i for i in l if (await P(q, i))[0] <= max(200, m / left * 1.9)]
    if not l or r.random() < pas: await q.click('#passBtn'); await idle(q)
    else: await buy(q, r.choice(l))
async def judge(q, human=False, r=None):
    """يمر أبو صالح: كل البنود تُكشف، ولا يظهر المجموع"""
    n = len((await G(q))['teams'])
    for i in range(n):
        await q.wait_for_function('i=>__kashta.G.j.at===i', arg=i)
        if human:
            for b in await q.evaluate('KashtaRules.BANDS.map(b=>b.id)'): await q.click(f'#jl li[data-b="{b}"] .cup[data-n="{r.randint(0, 5)}"]')
        else:
            for _ in range(6):
                if (await G(q))['j']['step'] >= 6: break
                await q.click('#jNext')
        t = await q.inner_text('#screen-judge'); tot = await q.evaluate('i=>KashtaRules.total(__kashta.G,i)', i); sh = [num(x) for x in await q.eval_on_selector_all('#jl .pt', 'e=>e.map(x=>x.firstChild.textContent)')]; want = await q.evaluate('i=>KashtaRules.BANDS.map(b=>__kashta.G.j.r[i][b.id])', i)
        if sh != want: ck(False, f'نقاط البنود المعروضة للمخيم {i + 1}', f'{sh} {want}')
        if tot > 70 and str(tot) in t.translate(AR).split():  # ما دونها قد يصادف رقم بند
            ck(False, 'المجموع ظهر قبل التتويج', str(tot))
        if await q.evaluate('document.documentElement.scrollWidth-innerWidth') > 1: ck(False, 'تمرير أفقي في التقييم')
        await q.click('#jNext')
    await q.wait_for_selector('#screen-victory.active')
async def final(q, name):
    g = await G(q); tot = [await q.evaluate('i=>KashtaRules.total(__kashta.G,i)', i) for i in range(len(g['teams']))]; w = await q.inner_text('#winnerName'); best = [t['name'] for t, s in zip(g['teams'], tot) if s == max(tot)]; rows = [num(x) for x in await q.eval_on_selector_all('#finalBoard .sc', 'e=>e.map(x=>x.textContent)')]
    ck(all(b in w for b in best) and rows == sorted(tot, reverse=True), name, f'{w} · {rows}')
async def full(b, w, h, teams, seed, motion=False, human=False, src='none'):
    r = random.Random(seed); q = await opened(b, w, h, teams, src, motion, human); t0 = time.time(); n = 0; tag = f'{teams} فرق على {w}' + (' بالحركة' if motion else '') + (' وأبو صالح منّا' if human else '')
    while (await G(q))['phase'] in ('pick', 'ask') and n < 60:
        if n % (1 if teams == 2 else 5) == 0 and (await G(q))['phase'] == 'pick': await same(q, tag)
        await turn(q, r); n += 1
        if motion and n in (teams * 3, teams * 7): await q.wait_for_timeout(300); await q.screenshot(path=str(SHOTS / f'kashta-{w}-{n}.png'))
    if motion: await q.wait_for_timeout(2400); await q.screenshot(path=str(SHOTS / f'kashta-{w}-judge.png'))
    await judge(q, human, r)
    if motion:
        await q.wait_for_selector('.fin'); await q.wait_for_selector('.fin.done', timeout=60000); await q.screenshot(path=str(SHOTS / f'kashta-{w}-fin.png')); await q.click('.fin-go'); await q.wait_for_timeout(900); await q.screenshot(path=str(SHOTS / f'kashta-{w}-win.png'), full_page=True)
    await final(q, f'مباراة كاملة: {tag}'); ck(not q.err, f'بلا أخطاء: {tag}', str(q.err[:2]) if q.err else f'{n} دور، {time.time() - t0:.0f} ث'); await q.context.close()
async def cases(b):
    r = random.Random(3)
    # التراجع
    q = await opened(b); a = await G(q); await turn(q, r, 0); m = await G(q); await turn(q, r, 0); await q.click('#undoBtn'); x = await G(q); ck(x['teams'] == m['teams'] and x['mkt'] == m['mkt'] and x['turn'] == m['turn'], 'التراجع يرجّع الشراء والفلوس والبضاعة'); await q.click('#undoBtn'); x = await G(q); ck(x['teams'] == a['teams'] and x['mkt'] == a['mkt'], 'تراجع ثانٍ إلى البداية'); ck(await q.is_disabled('#undoBtn'), 'ما بقي شي نتراجع عنه')
    # تمرير ثم تراجع، وتعديل النقاط والفلوس والاسم
    await q.click('#passBtn'); await idle(q); ck((await G(q))['turn'] == 1, 'التمرير ينقل الدور'); await q.click('#undoBtn'); ck((await G(q))['turn'] == 0, 'والتراجع يرجّعه')
    await q.click('.team[data-i="2"]'); await q.click('[data-for="editScore"][data-d="10"]'); await q.click('[data-for="editMoney"][data-d="-50"]'); await q.fill('#editName', 'أهل البر'); await q.click('#editSave'); x = (await G(q))['teams'][2]; ck((x['score'], x['money'], x['name']) == (10, 2950, 'أهل البر'), 'تعديل النقاط والفلوس والاسم'); await q.click('#undoBtn'); ck((await G(q))['teams'][2]['money'] == 3000, 'والتعديل يُتراجع عنه')
    # ما يقدر يشتري الغالي، ولا يكرر الغرض، والمباع ما ينضغط
    await q.evaluate("(()=>{const g=JSON.parse(JSON.stringify(__kashta.G));g.teams[0].money=100;g.teams[0].items=['samr'];g.mkt.alaf=0;__kashta.G=g})()"); await q.click('.it[data-id="shabak"]'); ck(await q.is_hidden('#offer') and 'زيادة' in await q.inner_text('#toast'), 'الغالي ما ينشرى'); await q.click('.it[data-id="samr"]'); ck(await q.is_hidden('#offer'), 'الغرض ما يتكرر عند الفريق'); ck(await q.locator('.it[data-id="alaf"]:not(.sold)').count() == 0, 'المباع خرج من السوق')
    await q.context.close()
    # التحديث وسط السوق ووسط التقييم
    q = await opened(b); [await turn(q, r, 0) for _ in range(5)]; a = await G(q); await q.reload(); await q.wait_for_selector('#screen-game.active', timeout=8000); x = await G(q); ck(x == a, 'التحديث وسط السوق يرجع لنفس المكان'); await same(q, 'بعد التحديث')
    await q.evaluate("__kashta.G"); await q.click('#endBtn'); await q.click('#confirmYes'); await q.wait_for_selector('#screen-judge.active'); await q.click('#undoBtn'); ck((await G(q))['phase'] == 'pick', 'إنهاء السوق بالغلط يُتراجع عنه'); await q.click('#endBtn'); await q.click('#confirmYes'); [await q.click('#jNext') for _ in range(3)]; st = (await G(q))['j']; await q.click('#undoBtn'); ck((await G(q))['phase'] == 'judge', 'بعد ما ينكشف التقييم ما نرجع للسوق'); await q.reload(); await q.wait_for_selector('#screen-judge.active', timeout=8000); x = (await G(q))['j']; ck(x['at'] == st['at'] and x['step'] >= st['step'] and x['r'][0] == st['r'][0], 'التحديث وسط التقييم يكمل من مكانه'); await judge(q); await final(q, 'النتيجة بعد التحديث'); ck(not q.err, 'بلا أخطاء مع التحديث', str(q.err[:2]) if q.err else ''); await q.context.close()
    # التعادل
    q = await opened(b, 390, 844, 3); await q.evaluate("""(()=>{const R=KashtaRules,g=JSON.parse(JSON.stringify(__kashta.G));g.teams[0].items=['samr','dallah'];g.teams[1].items=['samr','dallah'];g.teams[2].items=['head'];g.teams.forEach(t=>{t.score=t.items.reduce((a,i)=>a+R.BY[i].v,0);t.money=500});g.phase='judge';g.j={at:0,step:0,r:[null,null,null]};__kashta.G=g})()"""); await judge(q); k = await q.inner_text('#victoryKicker'); n = await q.inner_text('#winnerName'); ck('راس براس' in k and 'النماء' in n and 'الإخاء' in n and 'العطاء' not in n, 'التعادل: فائزان معًا', n); ck(await q.locator('#finalBoard .first').count() == 2, 'كلاهما في المركز الأول'); await q.context.close()
    # ما أحد اشترى شي
    q = await opened(b, 1280, 800, 2)
    while (await G(q))['phase'] == 'pick': await q.click('#passBtn'); await idle(q)
    ck((await G(q))['round'] == 8, 'التمرير يستهلك الأدوار الثمانية'); await judge(q); ck('ولا مخيم' in await q.inner_text('#winnerName'), 'ما أحد اشترى شي'); ck(not q.err, 'بلا أخطاء في المباراة الفاضية', str(q.err[:2]) if q.err else ''); await q.click('#againBtn'); ck((await G(q))['round'] == 0 and await q.is_visible('#reqModal'), 'نكشت مرة ثانية بطلب جديد'); await q.context.close()
    # السؤال قبل الدور: الغلط يقصّر الوقت
    q = await opened(b, 1280, 800, 2, 'host')
    async def ans(ok):
        await q.wait_for_selector('[data-aq="show"],[data-aq="judge"]', timeout=5000)
        if await q.locator('[data-aq="show"]').count(): await q.click('[data-aq="show"]')
        await q.click(f'[data-aq="judge"][data-v="{1 if ok else 0}"]'); await q.click('[data-aq="done"]'); await q.wait_for_timeout(200)
    await ans(False); g = await G(q); ck(g['phase'] == 'pick' and g['time'] == 12, 'جواب غلط: ١٢ ثانية', f"{g['phase']} {g['time']}"); await q.click('#passBtn'); await q.wait_for_timeout(500); await ans(True); g = await G(q); ck(g['phase'] == 'pick' and g['time'] == 25 and g['turn'] == 1, 'جواب صح: ٢٥ ثانية', f"{g['phase']} {g['time']}"); ck(not q.err, 'بلا أخطاء مع الأسئلة', str(q.err[:2]) if q.err else ''); await q.context.close()
    # الوقت يخلص: يبقى القرار للمقدّم
    q = await opened(b, 1280, 800, 2); await q.evaluate("localStorage.setItem('athar-kashta-left','2')"); await q.click('#req'); await q.click('#reqGo'); await q.wait_for_function("document.querySelector('#passBtn').classList.contains('due')", timeout=6000); g = await G(q); ck(g['turn'] == 0 and 'مرّر الدور' in await q.inner_text('#passBtn'), 'خلص الوقت: زر التمرير ينبّه والدور ما يضيع وحده'); await turn(q, r, 0); ck((await G(q))['turn'] == 1, 'والشراء بعدها يمشي'); await q.context.close()
    # الثيمات الأربعة
    q = await opened(b, 1280, 800, 6)
    for t in ('light', 'navy', 'blue', 'maghrib'): await q.click(f'.theme-dot[data-set-theme="{t}"]'); await q.wait_for_timeout(350); await q.screenshot(path=str(SHOTS / f'kashta-{t}.png'))
    ck(await q.evaluate("localStorage.getItem('athar-kashta-theme')") == 'maghrib' and await q.evaluate("localStorage.getItem('athar-theme')") != 'maghrib', 'الثيم الخاص يُحفظ للعبة وحدها'); await q.context.close()
async def main():
    serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        if '--only-motion' not in sys.argv:
            await cases(b)
            for a in ((390, 844, 2, 1), (1280, 800, 6, 2), (1920, 1080, 4, 3), (820, 1180, 5, 4)): await full(b, *a)
            await full(b, 1280, 720, 3, 5, human=True); await full(b, 390, 844, 2, 6, human=True)
        if '--motion' in sys.argv or '--only-motion' in sys.argv:
            for a in ((390, 844, 2, 11), (1280, 800, 6, 12), (1920, 1080, 4, 13)): await full(b, *a, motion=True)
        await b.close()
    print('كلها نجحت' if not fails else f'فشل {len(fails)}: ' + '، '.join(fails)); sys.exit(1 if fails else 0)
if __name__ == '__main__': asyncio.run(main())
