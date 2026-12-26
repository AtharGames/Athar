"""جولات كاملة بعدة نوافذ على محاكي Firebase بالقواعد الحقيقية.
  java -jar firebase-database-emulator-*.jar --host 127.0.0.1 --port 9000
  python3 -m http.server 8123   (من جذر المستودع)
  python3 lamma/tests/rooms.py [min max tie drop fake few host]"""
import asyncio, json, re, os, pathlib, random, sys, urllib.request
from playwright.async_api import async_playwright
D = pathlib.Path(__file__).resolve().parent.parent; SH = os.environ.get('SHOTS', '/tmp'); BASE = 'http://127.0.0.1:8123/lamma/?fbemu=127.0.0.1:9000'
NAMES = ['محمد', 'خالد', 'سعد', 'نورة', 'فهد', 'سارة', 'عمر', 'ليان', 'بدر', 'هند', 'ريم', 'زياد']
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def own(m, p, v=None):
    r = urllib.request.Request(f'http://127.0.0.1:9000/{p}.json?ns=athar-lamma', method=m, data=None if v is None else json.dumps(v).encode(), headers={'Authorization': 'Bearer owner'}); return json.loads(op.open(r).read())
class Game:
    def __init__(s, b, tag, g='barra'): s.g = g; s.b, s.tag, s.er, s.pg, s.log = b, tag, [], [], []
    async def player(s, i, code=None, w=390, h=844):
        c = await s.b.new_context(viewport={'width': w, 'height': h}, ignore_https_errors=True); q = await c.new_page()
        await q.add_init_script("try{['barra','hirba','shakh','kamml','habka'].forEach(g=>localStorage.setItem('athar-xp-lamma-'+g,'1'))}catch(e){}")
        q.on('pageerror', lambda e: s.er.append(f'{i}: {str(e)[:200]}')); q.uid = f'{s.tag}player{i}'; q.i = i
        await q.goto(f'{BASE}&g={s.g}&uid={q.uid}' + (f'&r={code}' if code else ''), wait_until='domcontentloaded'); await q.wait_for_selector('#nm'); await q.wait_for_timeout(500); await q.fill('#nm', NAMES[i]); await q.click('#goB'); await q.wait_for_selector('#pls', timeout=20000); return q
    async def start(s, n, **kw):
        s.pg = [await s.player(0)]; s.code = await s.pg[0].evaluate('LammaApp.code')
        for i in range(1, n): s.pg.append(await s.player(i, s.code))
        if kw: await s.pg[0].evaluate('(o)=>LammaApp.net.update(LammaApp.code+"/pub/set",o)', kw)
        await s.pg[0].wait_for_timeout(700); await s.go('#stB')
    async def go(s, sel, k=0): await s.pg[k].wait_for_selector(sel + ':not([disabled])', timeout=15000); await s.pg[k].click(sel)
    def st(s): return own('GET', f'lamma/{s.code}/pub/st')
    async def until(s, ph, t=40):
        for _ in range(t * 5):
            if s.st()['ph'] in ph.split('|'): await s.pg[0].wait_for_timeout(500); return s.st()['ph']
            await asyncio.sleep(.2)
        raise Exception(f'{s.tag}: ما وصلنا {ph}، المرحلة {s.st()}')
    async def look(s, who=None):
        await s.until('look'); roles = {}
        for q in s.pg if who is None else who:
            await q.wait_for_selector('#hold'); await q.wait_for_timeout(700); b = await q.locator('#hold').bounding_box(); await q.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); await q.mouse.down(); await q.wait_for_timeout(450)
            t = await q.locator('#hold .room').inner_text(); await q.mouse.up(); await q.wait_for_timeout(60); assert (await q.locator('#hold .room').inner_text()).strip() == '', 'السر باقٍ بعد رفع الإصبع'
            roles[q.i] = None if 'أنت ' in t else t.split('\n')[1]; await q.click('#okBtn')
        return roles
    def rd(s): r = s.st()['r']; x = own('GET', f'lamma/{s.code}/pub/rd/{r}'); return r, x
    async def ask(s, live=None):
        await s.until('ask'); n = 0
        for _ in range(200):
            if s.st()['ph'] != 'ask': return n
            for q in live or s.pg:
                if await q.locator('#nx.main:not([disabled])').count():
                    h = await q.locator('h2').first.inner_text()
                    if h.startswith('اسأل'):
                        try: await q.click('#nx', timeout=700); n += 1
                        except Exception: pass
            await asyncio.sleep(.15)
    async def vote(s, plan, live=None):
        await s.until('vote')
        for q in live or s.pg:
            await q.wait_for_selector('.votes .opt'); t = plan(q.i); await q.locator('.votes .opt', has_text=NAMES[t]).click(); await q.click('#vb')
    async def shot(s, k, n): await s.pg[k].screenshot(path=f'{SH}/r_{s.tag}_{n}.png')
    async def spy(s, q, fake):
        """من داخل صفحة اللاعب نفسه: يحاول يقرأ كل ما لا يحق له"""
        r = s.st()['r']; res = await q.evaluate("""async([c,r])=>{const o={};for(const p of ['w','w/0','f','f/1','v','out'])try{await LammaApp.net.get(c+'/sec/'+r+'/'+p);o[p]=1}catch(e){o[p]=0}return o}""", [s.code, r]); html = await q.content(); return res, html
    async def close(s):
        for q in s.pg: await q.context.close()
        assert not s.er, s.er

async def full(b, n, tag):
    g = Game(b, tag); await g.start(n, q=1 if n > 5 else 2, cats='an,fd'); roles = await g.look(); fake = [i for i, w in roles.items() if w is None]; words = {w for w in roles.values() if w}
    assert len(fake) == 1 and len(words) == 1, roles; f = fake[0]; word = words.pop()
    for q in g.pg:
        res, html = await g.spy(q, f); isf = q.i == f; assert res == {'w': 0 if isf else 1, 'w/0': 0 if isf else 1, 'f': 0, 'f/1': 0, 'v': 0, 'out': 1 if isf else 0}, (q.i, isf, res); assert not re.search(r'(?<![\u0600-\u06ff])' + re.escape(word) + r'(?![\u0600-\u06ff])', html), 'الكلمة مكتوبة في الصفحة: ' + word + ' ' + html[max(0, html.find(word) - 60):html.find(word) + 60]
    mem = await g.pg[f].evaluate('JSON.stringify([LammaApp.X.sec, LammaApp.X.secret()])'); assert word not in mem
    k = await g.ask(); assert k == n * (1 if n > 5 else 2), k; await g.go('#vb')
    await g.vote(lambda i: f if i != f else (f + 1) % n); await g.until('out'); await g.shot(0, 'out'); ph = await g.until('guess|end'); assert ph == 'guess'
    q = g.pg[f]; await q.wait_for_selector('#six .opt:not([disabled])'); ops = await q.locator('#six .opt').all_inner_texts(); assert len(ops) == 6 and word in ops; res, _ = await g.spy(q, f); assert res['w'] == 0, 'المزيف قرأ الكلمة وقت التخمين'
    await g.shot(f, 'guess'); await q.locator('#six .opt', has_text=[o for o in ops if o != word][0]).first.click(); await g.until('end'); r = own('GET', f'lamma/{g.code}/pub/res/1'); names = {q.uid: q.i for q in g.pg}
    assert r['x'] == 'gno' and r['t'] == word and names[r['f']] == f and all(v == (0 if names[u] == f else 2) for u, v in r['d'].items()), r; await g.pg[0].wait_for_timeout(2300); await g.shot(0, 'end')
    # جولة ثانية: التخمين صحيح، والكلمة لا تتكرر
    await g.go('#nb'); roles = await g.look(); f = [i for i, w in roles.items() if w is None][0]; w2 = [w for w in roles.values() if w][0]; assert w2 != word; await g.ask(); await g.go('#vb'); other = (f + 1) % n
    await g.vote(lambda i: f if i not in (f, other) or (i == other and n == 3) else ((f + 2) % n if i == other else other)); await g.until('guess'); q = g.pg[f]; await q.wait_for_selector('#six .opt:not([disabled])'); await q.locator('#six .opt').filter(has=q.get_by_text(w2, exact=True)).click(); await g.until('end'); r = own('GET', f'lamma/{g.code}/pub/res/2'); assert r['x'] == 'gok' and r['d'][q.uid] == 2 and sum(r['d'].values()) == 2, r
    await g.close(); return f'{n} لاعبين، جولتان كاملتان، الأسئلة {k}، والسر مرفوض للمزيف ({len(g.pg)} نافذة)'
async def tie(b):
    g = Game(b, 'tie'); await g.start(4); roles = await g.look(); f = [i for i, w in roles.items() if w is None][0]; await g.ask(); await g.go('#vb'); o = [i for i in range(4) if i != f]
    await g.vote(lambda i: {f: o[0], o[0]: f, o[1]: f, o[2]: o[0]}[i]); await g.until('end'); r = own('GET', f'lamma/{g.code}/pub/res/1'); assert r['x'] == 'esc' and r['tie'] and sum(r['d'].values()) == 3 and r['d'][g.pg[f].uid] == 3, r; await g.close(); return 'تعادل ٢-٢: نجا وأخذ ٣'
async def drop(b):
    """انقطاع لاعب ورجوعه بنفس دوره وبطاقته"""
    g = Game(b, 'drop'); await g.start(4); roles = await g.look(); await g.until('ask'); q = g.pg[2]; u = q.url; await q.goto('about:blank'); await g.pg[0].wait_for_timeout(3000); p = own('GET', f'lamma/{g.code}/pub/p/{q.uid}'); assert p['on'] is False; await g.shot(0, 'offline')
    await q.goto(u); await q.wait_for_timeout(3500); assert await q.evaluate('LammaApp.code') == g.code; p = own('GET', f'lamma/{g.code}/pub/p/{q.uid}'); assert p['on'] is True; s = await q.evaluate('LammaApp.X.secret()'); assert (s['role'] == 'out') == (roles[2] is None) and s.get('t') == roles[2], s
    await g.ask(); await g.go('#vb'); await g.vote(lambda i: (i + 1) % 4); await g.until('end'); await g.close(); return 'انقطع ورجع بنفس بطاقته وكمّل الجولة'
async def gone(b, want):
    """خروج نهائي: want=fake يخرج المزيف، want=safe يخرج واحد من أصحاب السالفة"""
    for t in range(12):
        g = Game(b, f'{want}{t}'); await g.start(4); roles = await g.look(); f = [i for i, w in roles.items() if w is None][0]; k = f if want == 'fake' else [i for i in range(1, 4) if i != f][0]
        if k == 0: await g.close(); continue
        await g.until('ask'); q = g.pg[k]; await q.click('.brand'); await q.click('#modalYes'); live = [x for x in g.pg if x is not q]
        if want == 'fake':
            await g.until('end'); await g.pg[0].wait_for_timeout(1200); t = await g.pg[0].locator('#stage').inner_text(); assert 'كان هو برا السالفة' in t, t; await g.shot(0, 'void'); await g.go('#nb'); g.pg = live; r = await g.look(); assert len([1 for w in r.values() if w is None]) == 1; await g.close(); return 'المزيف طلع: انلغت الجولة بلا نقاط، ووُزّع من جديد على ٣'
        await g.ask(live); lv = own('GET', f'lamma/{g.code}/pub/lv/1'); assert 'safe' in json.dumps(lv); await g.go('#vb'); await g.vote(lambda i: f if i != f else [j for j in range(4) if j not in (f, k)][0], live); await g.until('guess'); await g.close(); return 'لاعب طلع: تجاوزت اللعبة أسئلته وكمّلت'
async def few(b):
    g = Game(b, 'few'); await g.start(3)
    for _ in range(1):
        roles = await g.look(); await g.until('ask'); f = [i for i, w in roles.items() if w is None][0]; k = [i for i in (1, 2) if i != f][0]; await g.pg[k].click('.brand'); await g.pg[k].click('#modalYes'); await g.until('end'); await g.pg[0].wait_for_timeout(1200); t = await g.pg[0].locator('#stage').inner_text(); assert 'أقل من ثلاثة' in t, t; await g.go('#nb'); await g.until('lobby')
    assert await g.pg[0].locator('#stB').is_disabled(); await g.close(); return 'نزلوا لاثنين: انلغت الجولة ورجعوا للغرفة ينتظرون'
async def host(b):
    g = Game(b, 'host'); await g.start(5); roles = await g.look(); await g.until('ask'); h = g.pg[0]; await h.context.close(); await asyncio.sleep(11); n = own('GET', f'lamma/{g.code}/pub/host'); assert n != h.uid, 'الإشراف ما انتقل'
    g.pg = g.pg[1:]; f = [i for i, w in roles.items() if w is None][0]; new = [k for k, q in enumerate(g.pg) if q.uid == n][0]
    if f == 0: await g.until('end', 45); await g.close(); return 'المشرف (وكان المزيف) انقطع: انتقل الإشراف وانلغت الجولة'
    await g.ask(); await g.pg[new].wait_for_timeout(500); await g.go('#vb', new); await g.vote(lambda i: f if i != f else [q.i for q in g.pg if q.i != f][0]); await g.until('guess', 60); await g.close(); return 'المشرف انقطع: انتقل الإشراف وكمّلت الجولة'
async def main():
    own('PUT', '.settings/rules', None) if False else None
    T = {'min': lambda b: full(b, 3, 'min'), 'max': lambda b: full(b, 10, 'max'), 'tie': tie, 'drop': drop, 'safe': lambda b: gone(b, 'safe'), 'fake': lambda b: gone(b, 'fake'), 'few': few, 'host': host}; bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--mute-audio'], proxy={'server': os.environ['HTTPS_PROXY'], 'bypass': '127.0.0.1,localhost'} if os.environ.get('HTTPS_PROXY') else None)
        for k in sys.argv[1:] or T:
            try: print('✓', k, await T[k](b), flush=True)
            except Exception as e: bad += 1; print('✗', k, type(e).__name__, str(e)[:500], flush=True)
        await b.close()
    sys.exit(bad)
if __name__ == '__main__': asyncio.run(main())
