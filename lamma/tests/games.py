"""«الحرباء» و«شخبطة» و«كمّلها» بعدة نوافذ على محاكي Firebase (التشغيل مثل rooms.py):
  python3 lamma/tests/games.py [hmin hmax hslow smin smax sdrop kmin kmax kgone night]"""
import rooms
from rooms import *
def res(g, r='1'): return own('GET', f'lamma/{g.code}/pub/res/{r}')
def nd(g, k, r='1'): return own('GET', f'lamma/{g.code}/pub/{k}/{r}')
FREE = ['غريب', 'واضح', 'بعيد', 'جميل', 'ثقيل', 'نادر', 'لذيذ', 'مزعج']
async def shot(g, k, n): await g.pg[k].wait_for_timeout(500); await g.pg[k].screenshot(path=f'{SH}/g_{g.tag}_{n}.png')

async def words(g, skip=(), roles=None):
    await g.until('word'); said = []
    for _ in range(400):
        st = g.st()
        if st['ph'] != 'word': return said
        for q in g.pg:
            if q.i in skip or not await q.locator('#wi:not([disabled])').count(): continue
            if roles and roles[q.i] and not said: # المنع: السر نفسه، وكلمتان، ثم تكرار كلمة سابقة
                await q.fill('#wi', roles[q.i].split(' ')[0]); await q.keyboard.press('Enter'); e = await q.inner_text('#we'); assert 'تفضح' in e, (roles[q.i], e); await q.fill('#wi', 'كلمة ثانية'); await q.keyboard.press('Enter'); assert 'كلمة وحدة' in await q.inner_text('#we')
            if said: await q.fill('#wi', said[-1][1]); await q.keyboard.press('Enter'); e = await q.inner_text('#we'); assert 'انقالت' in e, (said, e)
            w = FREE[q.i]; await q.fill('#wi', w); await q.keyboard.press('Enter'); said.append((q.i, w)); await q.wait_for_timeout(250)
        await asyncio.sleep(.12)
async def hirba(b, n, tag):
    g = Game(b, tag, 'hirba'); await g.start(n, cats='an,fd', td=15)
    for r in ('1', '2'):
        roles = await g.look(); f = [i for i, w in roles.items() if w is None][0]; word = [w for w in roles.values() if w][0]; said = await words(g, roles=roles); assert len(said) == n and said[0][0] != f, ('الحرباء بدأت!', said, f)
        if r == '1': await shot(g, 0, 'talk')
        for q in g.pg: x, html = await g.spy(q, f); assert x['w'] == (0 if q.i == f else 1) and x['f'] == 0; assert q.i != f or not re.search(r'(?<![\u0600-\u06ff])' + re.escape(word) + r'(?![\u0600-\u06ff])', await q.inner_text('#stage')), ('السر على شاشة المزيف', word, await q.inner_text('#stage'))
        await g.until('talk'); await g.go('#vb'); await g.vote(lambda i: f if i != f else (f + 1) % n); await g.until('out'); await g.pg[0].wait_for_timeout(5500); await shot(g, 0, 'out' + r); await g.until('guess'); q = g.pg[f]; await q.wait_for_selector('#six .opt:not([disabled])')
        if r == '1': await q.locator('#six .opt').filter(has=q.get_by_text(word, exact=True)).click()
        else: ops = await q.locator('#six .opt').all_inner_texts(); await q.locator('#six .opt').nth([i for i, o in enumerate(ops) if o != word][0]).click()
        await g.until('end'); x = res(g, r); assert x['x'] == ('gok' if r == '1' else 'gno') and x['t'] == word, x; 
        if r == '1': await g.pg[0].wait_for_timeout(500); await shot(g, 0, 'tongue'); await g.go('#nb')
    await g.close(); return f'{n} لاعبين، جولتان، كل واحد كلمة، والحرباء ما بدأت'
async def hslow(b):
    """لاعب ما كتب شيء: يتخطاه الدور بعد ١٥ ثانية. ولاعب كتب ولم يرسل: تُرسل كلمته وحدها"""
    g = Game(b, 'hslow', 'hirba'); await g.start(3, td=15, tw=10); await g.look(); await g.until('word'); go = nd(g, 'go'); typed = False
    for _ in range(300):
        if g.st()['ph'] != 'word': break
        q = [x for x in g.pg if await x.locator('#wi:not([disabled])').count()]
        if q and not typed and nd(g, 'qs')['i'] == 1: await q[0].fill('#wi', 'سلام'); typed = True
        await asyncio.sleep(.2)
    hw = json.dumps(nd(g, 'hw'), ensure_ascii=False); assert 'سلام' in hw and hw.count('"') in (2, 4), hw; assert g.st()['ph'] in ('talk', 'vote'); await shot(g, 0, 'talk'); await g.close(); return 'الساكت تخطّاه الدور، واللي كتب ونسي يرسل انحسبت كلمته'
async def stroke(q, a, b, wig=.08):
    x = await q.locator('#pad').bounding_box(); await q.mouse.move(x['x'] + x['width'] * a[0], x['y'] + x['height'] * a[1]); await q.mouse.down()
    for k in range(1, 15): await q.mouse.move(x['x'] + x['width'] * (a[0] + (b[0] - a[0]) * k / 14), x['y'] + x['height'] * (a[1] + (b[1] - a[1]) * k / 14 + wig * (k % 2))); await q.wait_for_timeout(15)
INK = "(s)=>{const c=document.querySelector(s),d=c.getContext('2d').getImageData(0,0,800,800).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i+3]>20&&d[i]+d[i+1]+d[i+2]<720)n++;return n}"
async def draws(g, n, checks=True, live=None, stop=99):
    await g.until('draw'); order = []; seen = False
    for _ in range(900):
        if g.st()['ph'] != 'draw' or len(order) >= stop: return order, seen
        for q in live or g.pg:
            if not await q.locator('#pad.me').count() or await q.locator('#snd').count(): continue
            t = len(order); a = (.15 + .1 * (t % 7), .2 + .07 * (t % 9)); await stroke(q, a, (a[0] + .3, a[1] + .15))
            if checks and t == 0:
                await q.wait_for_timeout(700); o = [x for x in g.pg if x is not q][0]; seen = await o.evaluate(INK, '#pad .pt') > 20; await o.screenshot(path=f'{SH}/g_{g.tag}_live.png')
            await q.mouse.up(); await q.wait_for_selector('#snd')
            if checks and t == 0:
                n1 = await q.evaluate(INK, '#pad .pb'); await stroke(q, (.8, .8), (.9, .2)); await q.mouse.up(); assert await q.evaluate(INK, '#pad .pb') == n1, 'انرسم خط ثانٍ في نفس الدور'
                y = await q.evaluate('scrollY'); assert y == 0; await q.click('#und'); assert await q.evaluate(INK, '#pad .pb') < n1; await stroke(q, a, (.6, .6)); await q.mouse.up()
            await q.click('#snd'); order.append(q.i); await q.wait_for_timeout(350)
        await asyncio.sleep(.08)
async def shakh(b, n, tag):
    g = Game(b, tag, 'shakh'); await g.start(n, cats='an,th'); roles = await g.look(); f = [i for i, w in roles.items() if w is None][0]; word = [w for w in roles.values() if w][0]
    for q in g.pg: x, _ = await g.spy(q, f); assert x['w'] == (0 if q.i == f else 1) and x['f'] == 0
    order, seen = await draws(g, n); assert seen, 'الخط ما ظهر حيًّا عند الباقين'; assert len(order) == 2 * n and order[0] != f and order[:n] == order[n:] and len(set(order)) == n, (order, f); await g.until('vote'); await shot(g, 1, 'vote')
    ds = nd(g, 'ds'); ds = [x for x in (ds if isinstance(ds, list) else ds.values()) if x]; assert len(ds) == 2 * n and max(map(len, ds)) <= 1400; same = {await q.evaluate(INK, '#vc') for q in g.pg}; assert len(same) == 1, ('اللوحة تختلف بين الجوالات', same)
    await g.vote(lambda i: f if i != f else (f + 1) % n); await g.until('out'); await g.pg[0].wait_for_timeout(6000); await shot(g, 0, 'replay'); await g.until('guess', 60); await shot(g, f, 'guess'); q = g.pg[f]; await q.wait_for_selector('#six .opt:not([disabled])'); await q.locator('#six .opt').filter(has=q.get_by_text(word, exact=True)).click(); await g.until('end'); x = res(g); assert x['x'] == 'gok', x; await g.pg[0].wait_for_timeout(1500); await shot(g, 0, 'end')
    await g.close(); return f'{n} لاعبين، {2 * n} خط بالدور، حيّ عند الكل، واللوحة نفسها على كل الجوالات، والمزيف ما بدأ (أكبر خط {max(map(len, ds))} حرف)'
async def sdrop(b):
    """لاعب ينقطع وسط الرسم ويرجع، ولاعب ما يرسم، ولاعب يطلع نهائيًا"""
    for t in range(10):
        g = Game(b, f'sd{t}', 'shakh'); await g.start(4, ts=10); roles = await g.look(); f = [i for i, w in roles.items() if w is None][0]
        if f == 1: await g.close(); continue
        order, _ = await draws(g, 4, checks=False, stop=2); q = g.pg[2]; u = q.url; await q.goto('about:blank'); await g.pg[0].wait_for_timeout(1500); await q.goto(u); await q.wait_for_selector('#pad', timeout=15000); await q.wait_for_timeout(1500); assert await q.evaluate(INK, '#pad .pb') > 20, 'اللوحة ما رجعت له'
        k = g.pg[1]; await k.click('.brand'); await k.click('#modalYes'); live = [x for x in g.pg if x is not k]; i0 = nd(g, 'qs')['i']; await draws(g, 4, checks=False, live=live); await g.until('vote', 60); assert 'safe' in json.dumps(nd(g, 'lv')); assert await g.pg[0].locator('.votes .opt').count() == 2; await g.vote(lambda i: f if i != f else [j for j in (0, 2, 3) if j != f][0], live); await g.until('guess', 60); await g.close(); return 'رجع المنقطع ولوحته كاملة، واللي طلع تخطّاه الدور وانشال من التصويت'
T = {'smin': lambda b: shakh(b, 3, 'smin'), 'smax': lambda b: shakh(b, 8, 'smax'), 'sdrop': sdrop, 'hmin': lambda b: hirba(b, 3, 'hmin'), 'hmax': lambda b: hirba(b, 8, 'hmax'), 'hslow': hslow}
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--mute-audio'], proxy={'server': os.environ['HTTPS_PROXY'], 'bypass': '127.0.0.1,localhost'} if os.environ.get('HTTPS_PROXY') else None)
        for k in sys.argv[1:] or T:
            try: print('✓', k, await T[k](b), flush=True)
            except Exception as e: bad += 1; import traceback; print('✗', k, type(e).__name__, str(e)[:600], traceback.extract_tb(e.__traceback__)[-1].line[:200], flush=True)
        await b.close()
    sys.exit(bad)
if __name__ == '__main__': asyncio.run(main())
