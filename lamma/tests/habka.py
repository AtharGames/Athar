"""«حَبْكَة» بعدة نوافذ على محاكي Firebase بالقواعد الحقيقية (التشغيل مثل rooms.py):
  python3 lamma/tests/habka.py [two five max same quiet drop hostw hostv away tv night]"""
import rooms
from rooms import *
def pub(g, k, r=None): return own('GET', f'lamma/{g.code}/pub/{k}' + (f'/{r}' if r else ''))
def sec(g, k, r='1'): return own('GET', f'lamma/{g.code}/sec/{r}/{k}')
def L(x): return {str(i): v for i, v in enumerate(x) if v is not None} if isinstance(x, list) else {str(k): v for k, v in (x or {}).items()}
FAKE = ['شاي بالنعناع', 'ثلاث نخلات', 'سيارة جدي', 'مفتاح ضايع', 'قمر صناعي', 'خمسين ريال', 'كبسة باردة', 'مدينة تحت', 'حذاء أيمن', 'باب خشب', 'كتاب مقلوب', 'ساعة رملية']
async def shot(g, k, n): await g.pg[k].wait_for_timeout(600); await g.pg[k].screenshot(path=f'{SH}/hb_{g.tag}_{n}.png')
def me(g, q, r='1'): return pub(g, 'rd', r)['u'][q.uid]
async def begin(b, n, tag, **kw):
    g = Game(b, tag, 'habka'); g.pg = [await g.player(0)]; g.code = await g.pg[0].evaluate('LammaApp.code')
    for i in range(1, n): g.pg.append(await g.player(i, g.code))
    await g.pg[0].evaluate('(o)=>LammaApp.net.update(LammaApp.code+"/pub/set",o)', dict(dict(R=2, hk=45, hc='hbk,a14,a17', hd=0), **kw)); await g.pg[0].wait_for_timeout(700); await g.go('#stB'); return g
async def cat(g, r='1', live=None):
    await g.until('hc|hw')
    if g.st()['ph'] != 'hc': return
    c = pub(g, 'hc', r); q = [x for x in live or g.pg if me(g, x, r) == c['i']][0]; other = [x for x in live or g.pg if x is not q][0]; await q.wait_for_selector('.hcats .opt:not([disabled])'); await other.wait_for_selector('.hcats .opt'); assert not await other.locator('.hcats .opt:not([disabled])').count(), 'غير صاحب الدور يقدر يختار'; await q.locator('.hcats .opt').last.click(); await g.until('hw')
    assert pub(g, 'hq', r)['c'] in await q.inner_text('.hq'); return c['i']
async def spies(q, code, r, l): return await q.evaluate("""async([c,r,l])=>{const o={};for(const p of l)try{await LammaApp.net.get(c+'/sec/'+r+'/'+p);o[p]=1}catch(e){o[p]=0}return o}""", [code, r, l])
async def write(g, r='1', texts=None, live=None, tried=True):
    await g.until('hw'); tr = sec(g, 'h', r)[sec(g, 'ht', r)]['t']
    for q in live or g.pg:
        t = (texts or {}).get(q.i, FAKE[q.i]); 
        if t is None: continue
        await q.wait_for_selector('#hi'); assert not any((await spies(q, g.code, r, ['h', 'ht', 'hs', 'hz', 'hv'])).values()), 'سر انقرأ وقت الكتابة'
        if tried and q.i == 1: await q.fill('#hi', tr); await q.click('#hb'); await q.wait_for_function("document.querySelector('#er').textContent.includes('الصحيحة نفسها')"); await q.wait_for_selector('#hb:not([disabled])'); await q.fill('#hi', 'كلب'); await q.click('#hb'); await q.wait_for_timeout(120); assert await q.locator('#hi').count()
        if me(g, q, r) != 0 and q.i: assert tr not in await q.evaluate('JSON.stringify([LammaApp.X.sec||0,localStorage,sessionStorage])+document.body.innerHTML') or tried and q.i == 1, 'الصحيحة على جهاز لاعب'
        await q.fill('#hi', t); await q.click('#hb')
        if g.st()['ph'] == 'hw' and q is not (live or g.pg)[-1]: await q.wait_for_selector('.hwait')
    return tr
async def vote(g, plan, r='1', live=None):
    """plan(i) يعيد نص الخيار أو None لمن لا يصوّت"""
    await g.until('hv')
    for q in live or g.pg:
        await q.wait_for_selector('.hop'); t = plan(q.i)
        if t is None: continue
        x = await spies(q, g.code, r, ['h', 'ht', 'hs', 'hz', 'hv']); assert x == {'h': 1, 'ht': 0, 'hs': 0, 'hz': 0, 'hv': 0}, x
        await q.locator('.hop:not([disabled])').filter(has=q.get_by_text(t, exact=True)).click(); await q.wait_for_timeout(120)
async def fin(g, r, exp):
    await g.until('end', 60); x = pub(g, 'res', r); d = {u: v for u, v in (x.get('d') or {}).items() if v}; assert d == {u: v for u, v in exp.items() if v}, (d, exp); assert x['x'] == 'hb'; return x
def score(g, votes, tr, texts=None, m=1):
    """نفس قاعدة النقاط محسوبة مستقلة: نقطتان لمن صاد، ونقطة لصاحب التمويه عن كل من انخدع"""
    U = {q.i: q.uid for q in g.pg}; tx = {i: (texts or {}).get(i, FAKE[i]) for i in U}; o = {u: 0 for u in U.values()}
    for i, t in votes.items():
        if t == tr: o[U[i]] += 2 * m
        else:
            for j, y in tx.items():
                if y == t and j != i: o[U[j]] += m
    return o
async def full(b, n, tag):
    g = await begin(b, n, tag, hd=1); tot = {}; first = None
    for r in ('1', '2'):
        c = await cat(g, r); assert first is None or c != first, 'نفس اللاعب اختار مرتين'; first = c; tr = await write(g, r, tried=r == '1'); 
        v = {i: tr if i % 3 == 0 else FAKE[(i + 1) % n] for i in range(n)}; await g.until('hv'); await g.pg[0].wait_for_selector('.hop'); k = await g.pg[0].locator('.hop').count(); assert k == max(4, n + 1), k; seen = {tuple(await q.locator('.hop>b').all_inner_texts()) for q in g.pg if [await q.wait_for_selector('.hop')]}; assert len(seen) == 1, 'ترتيب الخيارات يختلف بين الجوالات'
        if r == '1': await shot(g, 0, 'vote')
        await vote(g, lambda i: v[i], r); await g.until('hr'); assert all((await spies(g.pg[-1], g.code, r, ['h', 'ht', 'hs', 'hv'])).values())
        if r == '1': await g.pg[0].wait_for_timeout(5200); await shot(g, 0, 'reveal')
        x = await fin(g, r, score(g, v, tr, m=int(r))); assert x['t'] == tr; [tot.__setitem__(u, tot.get(u, 0) + z) for u, z in (x.get('d') or {}).items()]; await g.pg[0].wait_for_timeout(1500)
        if r == '1': await shot(g, 0, 'end'); await g.go('#nb')
    t = await g.pg[1].evaluate('Object.fromEntries(LammaApp.X.ranking().filter(p=>p.s).map(p=>[p.id,p.s]))'); assert t == {u: v for u, v in tot.items() if v}, (t, tot); q1 = [z['q'] for z in L(pub(g, 'hq')).values()]; assert len(set(q1)) == len(q1), 'سؤال تكرر'
    await g.go('#eb' if await g.pg[0].locator('#eb').count() else '#nb'); await g.until('podium'); await g.close(); return f'{n} لاعبين، جولتان، الأخيرة مضاعفة، الخيارات متطابقة والنقاط مطابقة: {sorted(tot.values(), reverse=True)}'
async def same(b):
    """لاعبان كتبا نفس الجواب بتشكيل مختلف: خيار واحد، ولا يصوّت له أي منهما، والاثنان يكسبان"""
    g = await begin(b, 4, 'same'); await cat(g); tx = {2: 'سبع بقرات', 3: 'سَبع بقراتْ'}; tr = await write(g, texts=tx, tried=False); await g.until('hv')
    for q in g.pg: await q.wait_for_selector('.hop'); assert await q.locator('.hop').count() == 4; 
    for k in (2, 3): assert 'حبكتك' in await g.pg[k].locator('.hop[disabled]').inner_text()
    txt = [t for t in await g.pg[0].locator('.hop>b').all_inner_texts() if 'بقرات' in t][0]; await vote(g, lambda i: txt if i < 2 else tr); U = [q.uid for q in g.pg]; await fin(g, '1', {U[2]: 4, U[3]: 4}); await g.pg[0].wait_for_timeout(300); await g.close(); return 'نفس الجواب من اثنين: خيار واحد، ولكل منهما نقاط كل من انخدع'
async def quiet(b):
    """واحد ما كتب، وواحد ما صوّت: الوقت يمشي والجولة تكمل"""
    g = await begin(b, 4, 'quiet', hk=15); await cat(g); tr = await write(g, texts={2: None}, tried=False); await g.until('hv', 40); await vote(g, lambda i: {0: tr, 1: tr, 2: FAKE[0], 3: None}[i]); U = [q.uid for q in g.pg]; await fin(g, '1', {U[0]: 3, U[1]: 2}); t = await g.pg[3].locator('#stage').inner_text(); assert 'ما صوّت' in t, t; await g.close(); return 'من سكت ما وقّف اللعب، والنقاط لمن لعب'
async def drop(b):
    """تحديث الصفحة في كل مرحلة، وانقطاع ثم رجوع: لا يكتب مرتين ولا يصوّت مرتين ولا يخرج"""
    g = await begin(b, 4, 'drop'); await g.until('hc'); await g.pg[2].reload(wait_until='domcontentloaded'); await g.pg[2].wait_for_selector('.hcats .opt'); await cat(g); q = g.pg[2]; await q.wait_for_selector('#hi'); await q.reload(wait_until='domcontentloaded'); await q.wait_for_selector('#hi')
    await q.fill('#hi', FAKE[2]); await q.click('#hb'); await q.wait_for_selector('.hwait'); u = q.url; await q.reload(wait_until='domcontentloaded'); await q.wait_for_selector('.hwait'); assert not await q.locator('#hi').count(); await q.goto('about:blank'); await g.pg[0].wait_for_timeout(2500); assert pub(g, f'p/{q.uid}')['on'] is False
    tr = await write(g, live=[g.pg[0], g.pg[1], g.pg[3]], tried=False); await q.goto(u); await g.until('hv'); await q.wait_for_selector('.hop'); assert 'حبكتك' in await q.locator('.hop[disabled]').inner_text()
    await q.locator('.hop:not([disabled])').filter(has=q.get_by_text(tr, exact=True)).click(); await q.wait_for_timeout(700); await q.reload(wait_until='domcontentloaded'); await q.wait_for_selector('.hop'); await q.wait_for_timeout(500); assert await q.locator('.hop:not([disabled])').count() == 0 and tr in await q.locator('.hop[aria-pressed="true"]').inner_text(), 'التصويت ضاع بعد التحديث'
    await vote(g, lambda i: tr, live=[g.pg[0], g.pg[1], g.pg[3]]); await g.until('hr'); await q.reload(wait_until='domcontentloaded'); await q.wait_for_selector('.hop,.word'); await fin(g, '1', {x.uid: 2 for x in g.pg}); await q.reload(wait_until='domcontentloaded'); await q.wait_for_selector('.word'); assert 'صدتها' in await q.inner_text('#stage'); await g.close(); return 'تحديث في الفئة والكتابة والانتظار والتصويت والكشف والنتيجة، ورجوع بعد انقطاع'
async def hostgone(b, when):
    """المشرف ينقطع نهائيًا وسط الجولة: ينتقل الإشراف وتكمل الجولة بلا كشف الصحيحة للمشرف الجديد"""
    g = await begin(b, 4, 'host' + when, hk=60); await cat(g); live = g.pg[1:]
    if when == 'w': await g.pg[0].context.close(); g.pg = live; tr = await write(g, tried=False)
    else: tr = await write(g, tried=False); await g.until('hv'); await g.pg[0].context.close(); g.pg = live
    await g.until('hv', 60); await vote(g, lambda i: {1: tr, 2: FAKE[1], 3: tr}[i], live=live); h = pub(g, 'host'); await g.until('end', 70); h = pub(g, 'host'); assert h != 'host' + when + 'player0', h; U = {q.i: q.uid for q in g.pg}; x = pub(g, 'res', '1'); assert x['d'] == {U[1]: 3, U[3]: 2}, x
    nq = [q for q in live if q.uid == h][0]; await nq.wait_for_selector('#nb'); await nq.click('#nb'); await g.until('hc|hw', 30); assert pub(g, 'rd', '2')['n'] == 3; await g.close(); return 'انتقل الإشراف، والنقاط صحيحة، والجولة الثانية بدأت بثلاثة'
async def awayx(b):
    """الخروج من الصفحة وقت الكتابة يظهر عند الباقين ويُعدّ، والتفاعل السريع يطير عند الكل"""
    g = await begin(b, 3, 'away'); await cat(g); q = g.pg[1]; hide = "(h)=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))}"
    await q.evaluate(hide, True); await g.pg[2].wait_for_selector('.pl.awn', timeout=5000); await shot(g, 2, 'away'); await q.evaluate(hide, False); await g.pg[2].wait_for_selector('.pl.awn', state='detached', timeout=5000); assert 'خرج ×١' in await g.pg[2].locator('.strip').inner_text(); await q.evaluate(hide, True); await q.wait_for_timeout(400); await q.evaluate(hide, False); await q.wait_for_timeout(500); assert pub(g, f'p/{q.uid}')['aw'] == 2
    await g.pg[2].fill('#hi', FAKE[2]); await g.pg[2].click('#hb'); await g.pg[2].wait_for_selector('.rxb button'); await g.pg[2].locator('.rxb button').nth(1).click(); await g.pg[0].wait_for_selector('.rxf', timeout=4000); await q.wait_for_selector('.rxf', timeout=4000); await g.close(); return 'خرج مرتين وظهر العدد، والتفاعل وصل للكل'
async def tv(b):
    g = await begin(b, 3, 'tv'); c = await b.new_context(viewport={'width': 1920, 'height': 1080}, ignore_https_errors=True); t = await c.new_page(); t.on('pageerror', lambda e: g.er.append('tv ' + str(e)[:200])); await t.goto(f'{BASE}&g=habka&uid=tvscreen&r={g.code}&tv=1', wait_until='domcontentloaded'); await cat(g); await t.wait_for_selector('.hwait'); await t.wait_for_timeout(1200); await t.screenshot(path=f'{SH}/hb_tv_write.png'); assert not await t.locator('#hi').count()
    tr = await write(g, tried=False); await g.until('hv'); await t.wait_for_selector('.hop'); await t.wait_for_timeout(900); await t.screenshot(path=f'{SH}/hb_tv_vote.png'); assert not await t.locator('.hop:not([disabled])').count(); assert not (await spies(t, g.code, '1', ['ht']))['ht']; await vote(g, lambda i: tr if i else FAKE[1]); await g.until('hr'); await t.wait_for_timeout(6200); await t.screenshot(path=f'{SH}/hb_tv_reveal.png'); await g.until('end'); await t.wait_for_timeout(1500); await t.screenshot(path=f'{SH}/hb_tv_end.png'); assert 'صادها' in await t.inner_text('#stage'); await c.close(); await g.close(); return 'شاشة العرض تعرض ولا تصوّت ولا تعرف الصحيحة'
async def night(b):
    """حَبْكَة ثم برا السالفة بنفس الرمز: الترتيب يتجمع"""
    g = await begin(b, 4, 'hnight', R=1); await cat(g); tr = await write(g, tried=False); v = {0: tr, 1: tr, 2: FAKE[0], 3: FAKE[0]}; await vote(g, lambda i: v[i]); tot = dict((await fin(g, '1', score(g, v, tr)))['d'])
    async def back():
        await g.go('#eb' if await g.pg[0].locator('#eb').count() else '#nb'); await g.until('podium'); await g.pg[0].wait_for_timeout(900)
        for q in g.pg: await q.evaluate('AtharFinale.stop()')
        await g.pg[0].wait_for_timeout(400); await g.go('#bk'); await g.until('lobby'); await g.pg[0].wait_for_timeout(600)
    await back(); await g.pg[0].click('.gm[data-g="barra"]'); await g.pg[2].wait_for_function("document.documentElement.dataset.theme==='barra'"); await g.go('#stB'); roles = await g.look(); f = [i for i, w in roles.items() if w is None][0]; await g.ask(); await g.go('#vb'); await g.vote(lambda i: (i + 1) % 4); await g.until('guess|end', 60)
    if g.st()['ph'] == 'guess': await g.pg[f].wait_for_selector('#six .opt:not([disabled])'); await g.pg[f].locator('#six .opt').first.click()
    await g.until('end'); [tot.__setitem__(u, tot.get(u, 0) + z) for u, z in (pub(g, 'res', '2').get('d') or {}).items()]; await g.pg[0].wait_for_timeout(700); t = await g.pg[1].evaluate('Object.fromEntries(LammaApp.X.ranking().map(p=>[p.id,p.s]))'); assert {u: z for u, z in t.items() if z} == {u: z for u, z in tot.items() if z}, (t, tot); await g.close(); return 'النقاط من اللعبتين تجمعت على كل الجوالات'
T = {'two': lambda b: full(b, 2, 'two'), 'five': lambda b: full(b, 5, 'five'), 'max': lambda b: full(b, 12, 'max'), 'same': same, 'quiet': quiet, 'drop': drop, 'hostw': lambda b: hostgone(b, 'w'), 'hostv': lambda b: hostgone(b, 'v'), 'away': awayx, 'tv': tv, 'night': night}
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling'], proxy={'server': os.environ['HTTPS_PROXY'], 'bypass': '127.0.0.1,localhost'} if os.environ.get('HTTPS_PROXY') else None)
        for k in sys.argv[1:] or T:
            try: print('✓', k, await T[k](b), flush=True)
            except Exception as e:
                bad += 1; import traceback; print('✗', k, type(e).__name__, str(e)[:700], ' | '.join(x.line[:160] for x in traceback.extract_tb(e.__traceback__)[-2:]), flush=True)
                for c in b.contexts: await c.close()
        await b.close()
    sys.exit(bad)
if __name__ == '__main__': asyncio.run(main())
