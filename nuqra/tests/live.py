"""فحص الغرف على مشروع Firebase الحقيقي (athar-nuqra): python3 nuqra/tests/live.py
الدخول المجهول مفعّل، والقواعد المنشورة هي قواعدنا، ومباراة كاملة بأربعة أجهزة ينقطع أحدها ويرجع."""
import asyncio, functools, http.server, json, os, re, sys, threading, urllib.request, urllib.error
import rooms as R
from playwright.async_api import async_playwright
conf = dict(re.findall(r"(\w+): '([^']+)'", (R.ROOT / 'nuqra/firebase-config.js').read_text())); DB = conf['databaseURL']; ok = R.ok; toks = {}
def call(url, method='GET', v=None):
    r = urllib.request.Request(url, method=method, data=None if v is None else json.dumps(v).encode(), headers={'Content-Type': 'application/json'})
    try: return json.loads(urllib.request.urlopen(r, timeout=30).read())
    except urllib.error.HTTPError as e:
        if 'signUp' in url: print('الدخول المجهول:', json.loads(e.read())['error']['message'])
        return e.code
def dev(n):
    if n not in toks: x = call('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + conf['apiKey'], 'POST', {'returnSecureToken': True}); toks[n] = (x['localId'], x['idToken']) if isinstance(x, dict) else None
    return toks[n]
def db(p, method='GET', v=None, who=None): return call(f'{DB}/{p}.json' + (f'?auth={dev(who)[1]}' if who else ''), method, v)
no = lambda q: isinstance(q, int) and q in (401, 403)
def rules(code, host):
    """الغرفة قائمة وصاحبها جهاز آخر: نجرّب العبث بها من جهازين غريبين"""
    r = f'nuqra/{code}'; TS = {'.sv': 'timestamp'}; pid = 'zzzzzzzz'; s = db(r + '/s', who='x'); pl = lambda n: dict(n=n, c='#F2453D', d=3, j=TS)
    ok(no(db(r)), 'بلا هوية لا تُقرأ الغرفة'); ok(isinstance(s, dict), 'من معه الرمز يقرؤها'); ok(no(db('nuqra', who='x')), 'لا تُقرأ كل الغرف'); ok(no(db('', who='x')), 'ولا القاعدة كلها')
    ok(no(db(f'{r}/u/{host}', 'PUT', dev('x')[0], 'x')), 'لا يأخذ غريب مقعد المنشئ'); ok(no(db(f'{r}/p/{host}', 'PUT', pl('غيره'), 'x')), 'ولا يغيّر اسمه'); ok(no(db(r + '/s', 'PUT', dict(s, v=s['v'] + 1, at=TS, host=host), 'x')), 'ولا يغيّر حال الغرفة'); ok(no(db(r, 'DELETE', None, 'x')), 'ولا يحذفها')
    ok(no(db(f'{r}/p/{pid}', 'PUT', pl('س'), 'x')), 'ولا يكتب في مقعد لم يأخذه'); ok(no(db(r + '/xx', 'PUT', 5, 'x')), 'ولا يكتب حقلًا غير معروف'); ok(no(db('other/a', 'PUT', 1, 'x')), 'ولا خارج مكان اللعبة')
async def main():
    if not dev('x'): ok(False, 'الدخول المجهول غير مفعّل'); sys.exit(1)
    ok(True, 'الدخول المجهول مفعّل'); R.Q = 'nodraw=1'; s = http.server.ThreadingHTTPServer(('127.0.0.1', R.PORT), functools.partial(R.H, directory=str(R.ROOT))); s.daemon_threads = True; threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as pw:
        px = os.environ.get('HTTPS_PROXY'); b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'], **({'proxy': {'server': px, 'bypass': '127.0.0.1,localhost'}} if px else {}))
        try:
            code, ps = await R.make(b, ['محمد', 'سعد', 'فهد', 'خالد']); h = ps[0]; ok(await R.until(ps, "()=>document.querySelectorAll('.room .ppl li').length===4"), f'غرفة حقيقية ({code}) فيها أربعة يرون بعضهم'); await h.p.screenshot(path='/tmp/live_room.jpg', type='jpeg', quality=85)
            await asyncio.to_thread(rules, code, await h.ev('NQRoom.R.pid')); print('فرق ساعة الخادم:', await h.ev('NQRoom.R.off'), 'م.ث')
            await R.setroom(h, dict(n=2, time=30, cap=8, sab=1)); ok(await R.until(ps, "()=>JSON.parse(NQRoom.R.s.set).n===2"), 'الإعدادات تصل للجميع'); await h.p.click('.js-go'); await R.play(ps, 'بالدور', cut=ps[2])
            await R.to_lobby(h, ps); await R.setroom(h, dict(mode='all', n=1)); await R.until(ps, "()=>JSON.parse(NQRoom.R.s.set).mode==='all'"); await h.p.click('.js-go'); await R.play(ps, 'الكل معًا')
            await ps[3].ev('()=>NQRoom.leave()'); await asyncio.sleep(2); ok(db(f"nuqra/{code}/on", who='x') and sum(db(f'nuqra/{code}/on', who='x').values()) == 3, 'خرج أحدهم فظهر غائبًا')
        except Exception as e: ok(False, f'{type(e).__name__} {str(e)[:300]}')
        await b.close()
    for e in list(dict.fromkeys(R.errs))[:20]: print('!', e)
    ok(not R.errs, 'بلا أخطاء في الصفحات'); print(f'\n{len(R.bad)} مشكلة' if R.bad else '\nالخادم الحقيقي سليم'); sys.exit(1 if R.bad else 0)
if __name__ == '__main__': asyncio.run(main())
