"""الجولات نفسها على مشروع Firebase الحقيقي (دخول مجهول حقيقي)، وتُحذف كل غرفة تجريبية بعد انتهائها.
  python3 -m http.server 8123   (من جذر المستودع)
  python3 lamma/tests/live.py [min drop host night habka hmin smin kmin]
كل نافذة تفتح حسابًا مجهولًا، والحد ١٠٠ حساب في الساعة لكل شبكة: لا تشغّلوها كلها مرات متتالية."""
import asyncio, json, os, re, sys, urllib.error, urllib.request
import rooms
CF = (rooms.D / 'firebase-config.js').read_text(); val = lambda k: re.search(k + r': "([^"]+)"', CF).group(1)
DB, KEY = val('databaseURL'), val('apiKey'); GAMES, tok = [], None
def call(url, method='GET', body=None):
    r = urllib.request.Request(url, method=method, data=None if body is None else json.dumps(body).encode(), headers={'Content-Type': 'application/json'}); return json.loads(urllib.request.urlopen(r, timeout=20).read() or 'null')
def own(m, p, v=None):
    """قارئ عادي داخل بحساب مجهول، بلا أي صلاحية زائدة"""
    global tok
    assert m == 'GET'; tok = tok or call(f'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}', 'POST', {'returnSecureToken': True})['idToken']
    try: r = call(f'{DB}/{p}.json?auth={tok}')
    except urllib.error.HTTPError as e:
        if e.code == 401 and '/sec/' in p: return None  # السر مرفوض حتى على قارئ الاختبار
        raise
    assert '/sec/' not in p, 'قارئ عادي قرأ السر'; return r
rooms.BASE, rooms.own = 'http://127.0.0.1:8123/lamma/?live=1', own
_player, _close = rooms.Game.player, rooms.Game.close
async def player(s, i, code=None, w=390, h=844):
    if s not in GAMES: GAMES.append(s)
    q = await _player(s, i, code, w, h); q.uid = await q.evaluate('LammaApp.net.uid'); s.all = getattr(s, 'all', []) + [q]; return q
async def wipe(s):
    code = getattr(s, 'code', None)
    if not code or getattr(s, 'clean', False): return
    for q in s.all:
        try: await q.evaluate("(c)=>LammaApp.net.set(c,null)", code); break
        except Exception: pass
    await asyncio.sleep(.8); left = own('GET', f'lamma/{code}/pub'); s.clean = left is None; print('   الغرفة', code, 'انحذفت' if s.clean else f'باقية: {json.dumps(left)[:200]}', flush=True)
async def close(s):
    await wipe(s)
    for q in s.pg:
        try: await q.evaluate("""async()=>{const v='https://www.gstatic.com/firebasejs/13.4.0/',A=await import(v+'firebase-app.js'),U=await import(v+'firebase-auth.js');await U.deleteUser(U.getAuth(A.getApp('athar-lamma')).currentUser)}""")
        except Exception as e: print('   حساب تجريبي باقٍ:', str(e)[:120])
    await _close(s)
rooms.Game.player, rooms.Game.close = player, close
import games, habka
async def hlive(b):
    """حَبْكَة: أربعة لاعبين، ولا أحد يقرأ الصحيحة ولا أصحاب التمويهات قبل الكشف"""
    g = await habka.begin(b, 4, 'hlive', R=1); await habka.cat(g); await g.until('hw'); S = ['h', 'ht', 'hs', 'hz', 'hv']
    for q in g.pg: await q.wait_for_selector('#hi'); x = await habka.spies(q, g.code, '1', S); assert not any(x.values()), x; await q.fill('#hi', habka.FAKE[q.i]); await q.click('#hb'); await q.wait_for_timeout(250)
    await g.until('hv'); await g.pg[0].wait_for_selector('.hop'); T = [t for t in await g.pg[0].locator('.hop>b').all_inner_texts() if t not in habka.FAKE[:4]]; assert len(T) == 1, T
    for q in g.pg: await q.wait_for_selector('.hop'); x = await habka.spies(q, g.code, '1', S); assert x == {'h': 1, 'ht': 0, 'hs': 0, 'hz': 0, 'hv': 0}, x; await q.locator('.hop:not([disabled])').filter(has=q.get_by_text(T[0] if q.i else habka.FAKE[1], exact=True)).click(); await q.wait_for_timeout(200)
    U = [q.uid for q in g.pg]; x = await habka.fin(g, '1', {U[1]: 3, U[2]: 2, U[3]: 2}); assert x['t'] == T[0]; await g.close(); return 'أربعة لاعبين: السر مرفوض وقت الكتابة والتصويت، والنقاط صحيحة'
ALL = {'min': lambda b: rooms.full(b, 3, 'min'), 'tie': rooms.tie, 'drop': rooms.drop, 'host': rooms.host, 'habka': hlive, **games.T}
async def main():
    bad = 0
    for p in ('.json', 'lamma.json', 'lamma/12345/sec.json'):
        try: call(f'{DB}/{p}'); bad += 1; print('✗ مقروء بلا دخول:', p)
        except urllib.error.HTTPError as e: print('✓ مرفوض بلا دخول:', p, e.code)
    async with rooms.async_playwright() as p:
        px = os.environ.get('HTTPS_PROXY'); b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--mute-audio'], proxy={'server': px, 'bypass': '127.0.0.1,localhost'} if px else None)
        for k in sys.argv[1:] or ['min', 'drop', 'host', 'night', 'habka', 'hmin', 'smin', 'kmin']:
            try: print('✓', k, await ALL[k](b), flush=True)
            except Exception as e: bad += 1; import traceback; print('✗', k, type(e).__name__, str(e)[:500], traceback.extract_tb(e.__traceback__)[-1].line[:200], flush=True)
            for g in GAMES: await wipe(g)
        await b.close()
    if tok: call(f'https://identitytoolkit.googleapis.com/v1/accounts:delete?key={KEY}', 'POST', {'idToken': tok})
    sys.exit(bad)
if __name__ == '__main__': asyncio.run(main())
