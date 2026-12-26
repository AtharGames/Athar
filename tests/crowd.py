"""الازدحام والخمول في ألعاب الغرف، على محاكي Firebase بقواعد المستودع نفسها (بلا اتصال بقواعد البيانات الحقيقية).
  java -jar firebase-database-emulator-*.jar --host 127.0.0.1 --port 9000
  FBSDK=<مجلد فيه firebase-app.js و firebase-database.js و firebase-auth.js> python3 tests/crowd.py [ألعاب بعينها، أو extra للحالات الخاصة، أو proof لـ App Check، أو solo لتجربة لَمّة الفردية]
بين المتصفح والمحاكي وسيط يعدّ الاتصالات ويرفض ما زاد على السعة، كما تفعل الخطة المجانية:
  kill  رفض صريح (تتوقف بعده مكتبة Firebase نهائيًا)      drop  إغلاق بلا رد"""
import asyncio, base64, hashlib, json, os, pathlib, re, sys, urllib.request
from playwright.async_api import async_playwright
from common import BASE, ROOT, SEEN, SHOTS, serve
SDK = pathlib.Path(os.environ.get('FBSDK', '/tmp/fbsdk')); EMU = ('127.0.0.1', 9000); PORT = 9001
NS = {'segal': 'athar-segal-default-rtdb', 'habka': 'athar-habka-default-rtdb', 'huroof': 'athar-huroof-default-rtdb', 'buzzer': 'athar-buzzer-51284-default-rtdb',
      'crime': 'athar-gamesmsr7-default-rtdb', 'fleet': 'athar-ship-default-rtdb', 'khabsa': 'khabsa-test', 'lamma': 'athar-lamma'}
class Gate:
    """وسيط يقف مكان خادم Firebase: يعدّ المتصلين، ويرفض من يتجاوز السعة"""
    cap, mode, live, refused = 100, 'kill', 0, 0
    async def start(s): s.srv = await asyncio.start_server(s.one, '127.0.0.1', PORT)
    async def one(s, r, w):
        try: head = await r.readuntil(b'\r\n\r\n')
        except Exception: w.close(); return
        ws = b'upgrade: websocket' in head.lower(); lp = b'/.lp' in head.split(b'\r\n')[0]
        if (ws or lp) and s.live >= s.cap:
            s.refused += 1
            if ws and s.mode == 'kill':
                k = re.search(rb'Sec-WebSocket-Key: *(\S+)', head, re.I)[1]; a = base64.b64encode(hashlib.sha1(k + b'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest())
                m = json.dumps({'t': 'c', 'd': {'t': 's', 'd': 'Too many connections'}}).encode()
                w.write(b'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + a + b'\r\n\r\n' + bytes([0x81, len(m)]) + m); await w.drain(); await asyncio.sleep(.3)
            w.close(); return
        try: r2, w2 = await asyncio.open_connection(*EMU)
        except OSError: w.close(); return
        if not ws: head = re.sub(rb'(?i)\r\nconnection: *[^\r]*', b'', head).replace(b'\r\n\r\n', b'\r\nConnection: close\r\n\r\n', 1) # طلب واحد لكل قناة حتى لا يتسلل اتصال بلا عدّ
        w2.write(head); s.live += ws
        async def pipe(a, b):
            try:
                while (d := await a.read(65536)): b.write(d); await b.drain()
            except Exception: pass
            finally: b.close()
        await asyncio.gather(pipe(r, w2), pipe(r2, w)); s.live -= ws
gate = Gate(); bad = []
def ok(c, t): print(('✓ ' if c else '✗ ') + t, flush=True); (None if c else bad.append(t)); return c
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def own(g, m, p, v=None):
    q = urllib.request.Request(f'http://{EMU[0]}:{EMU[1]}/{p}.json?ns={NS[g]}', method=m, data=None if v is None else (v if isinstance(v, bytes) else json.dumps(v).encode()), headers={'Authorization': 'Bearer owner'}); return json.loads(op.open(q).read() or b'null')
async def live(n, t=12):
    for _ in range(int(t * 10)):
        if gate.live == n: return True
        await asyncio.sleep(.1)
    return False
AR = '٠١٢٣٤٥٦٧٨٩'; en = lambda s: ''.join(str(AR.index(c)) if c in AR else c for c in s)
class Room:
    """غرفة حقيقية بمتصفحين: الأول ينشئ، والثاني يدخل"""
    def __init__(s, b, g, nt): s.b, s.g, s.nt, s.er = b, g, nt, []
    def url(s, page, extra=''): return f'{BASE()}{s.g}/{page}?fbemu=127.0.0.1:{PORT}&nt={s.nt}{extra}'
    async def page(s, page='', extra='', w=390, h=844, go=True):
        c = await s.b.new_context(viewport={'width': w, 'height': h}); await c.add_init_script(SEEN)
        await c.add_init_script("try{localStorage.setItem('athar-xp-habka','1');['barra','hirba','shakh','kamml','habka'].forEach(g=>localStorage.setItem('athar-xp-lamma-'+g,'1'))}catch(e){}")
        async def lib(r): await r.fulfill(path=str(SDK / r.request.url.split('/')[-1].split('?')[0]), content_type='text/javascript')
        await c.route('**/firebasejs/13.4.0/*', lib);
        q = await c.new_page(); q.on('pageerror', lambda e: s.er.append(str(e)[:200]))
        if go: await q.goto(s.url(page, extra)); await q.wait_for_timeout(900)
        return q
    async def make(s, q):
        g = s.g
        if g in ('buzzer', 'huroof'): await q.click('#createBtn')
        elif g == 'segal': await q.click('#openRoom')
        elif g == 'habka': await q.fill('#nameIn', 'محمد'); await q.click('#createBtn')
        elif g == 'khabsa': await q.click('#mk'); await q.fill('#nm', 'محمد'); await q.click('#ok')
        elif g == 'lamma': await q.fill('#nm', 'محمد'); await q.click('#goB')
        elif g == 'fleet':
            await q.click('#startBtn'); await q.wait_for_timeout(400); await q.click('[data-mode="C"]'); await q.wait_for_timeout(300); await q.click('#setupNext')
        elif g == 'crime':
            await q.locator('[data-mode="phones"]').click(); await q.click('#startBtn'); await q.wait_for_timeout(1500); await q.click('#prepNext')
    async def code(s, q):
        g = s.g
        if g in ('buzzer', 'huroof'): await q.wait_for_selector('#screen-room.active'); return en((await q.inner_text('#roomCode')).strip())
        if g == 'segal': await q.wait_for_selector('#screen-lobby.active'); return en((await q.inner_text('#roomCode')).strip())
        if g == 'habka': await q.wait_for_function("/غرفة \\d{5}/.test(document.querySelector('#roomChip').textContent)"); return re.search(r'\d{5}', await q.inner_text('#roomChip'))[0]
        if g == 'khabsa': await q.wait_for_selector('.ticket'); return await q.evaluate("localStorage.getItem('khabsa-seat')")
        if g == 'lamma': await q.wait_for_selector('#pls', timeout=20000); return await q.evaluate('LammaApp.code')
        await q.wait_for_timeout(1500); sel = '.tcode' if g == 'fleet' else '.join-card .code'
        return (await q.eval_on_selector_all(sel, 'e=>e.map(x=>x.innerText.trim())'))[0].replace('-', '')
    async def join(s, code, uid='two', **kw):
        g = s.g; n = {'twokill': 'سعد', 'twodrop': 'نورة'}.get(uid, 'فهد')
        if g in ('buzzer', 'huroof'): q = await s.page('play.html', f'&r={code}', **kw); await q.fill('#nameInput', n); await q.click('#joinBtn')
        elif g == 'segal':
            q = await s.page('play.html', f'&r={code}', **kw); await q.fill('#nameIn', n); await q.click('#joinForm .btn-gold')
        elif g == 'habka': q = await s.page('', f'&r={code}', **kw); await q.fill('#nameIn', n); await q.click('#invBtn')
        elif g == 'khabsa': q = await s.page('', f'&g={code}', **kw); await q.fill('#nm', n); await q.click('#ok')
        elif g == 'lamma': q = await s.page('', f'&g=barra&uid={uid}&r={code}', **kw); await q.fill('#nm', n); await q.click('#goB')
        elif g == 'fleet': q = await s.page('play.html', f'&c={code}', **kw)
        else:
            q = await s.page('team.html', '', go=False); await q.goto(s.url('team.html') + '#' + code); await q.wait_for_timeout(900)
        return q
    async def inside(s, q, t=15):
        """اللاعب الثاني داخل الغرفة فعلًا"""
        sel = {'buzzer': '#screen-bell.active', 'huroof': '#screen-game.active', 'segal': '#screen-team.active, #screen-play.active, #screen-game.active, .screen.active:not(#screen-join)', 'habka': '#lobbyPl .pl:nth-child(2), #lobbyPl > *:nth-child(2)', 'khabsa': '.ticket', 'lamma': '#pls', 'fleet': '#screen-team.active', 'crime': '#screen-team.active'}[s.g]
        try: await q.wait_for_selector(sel, timeout=t * 1000); return True
        except Exception: return False
    def seat(s, code):
        """هل الخادم يرى اللاعب الثاني متصلًا؟ (None: اللعبة لا تحفظ حضورًا)"""
        p = {'buzzer': 'buzzer/{}/p', 'huroof': 'huroof/{}/p', 'habka': 'habka/{}/p', 'khabsa': 'khabsa/{}/p', 'lamma': 'lamma/{}/pub/p'}.get(s.g)
        if not p: return None
        v = own(s.g, 'GET', p.format(code)) or {}; return next((x.get('on') for x in v.values() if x.get('n') == 'فهد'), 'غير موجود')
async def shot(q, n): await q.screenshot(path=f'{SHOTS}/crowd_{n}.png')
async def poke(q): await q.evaluate("dispatchEvent(new Event('input'))")
async def hidden(q, v): await q.evaluate("(v)=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))}", v)
async def game(b, g):
    r = Room(b, g, 'hide:3500,idle:12000,free:2500,busy:3000,lost:2500,retry:2500,hint:700'); own(g, 'PUT', '.settings/rules', (ROOT / g / 'database.rules.json' if g != 'crime' else ROOT / 'database.rules.json').read_bytes())
    host = dict(w=1280, h=800) if g not in ('habka', 'khabsa', 'lamma') else {}; ex = '&g=barra&uid=one' if g == 'lamma' else ''; ctx = []
    async def pg(*a, **k): q = await r.page(*a, **k); ctx.append(q.context); return q
    async def jn(c, **k): q = await r.join(c, **k); ctx.append(q.context); return q
    gate.cap, gate.mode, gate.refused = 100, 'kill', 0; await live(0)
    # ١) تأخير الاتصال
    a = await pg('', ex, **host); await a.wait_for_timeout(1500); n0 = gate.live
    if g in ('segal', 'huroof', 'buzzer'): await pg('play.html')
    await asyncio.sleep(1); ok(n0 == 0 and gate.live == 0, f'{g}: فتح الصفحة بلا اتصال (المتصلون {gate.live})')
    await r.make(a); code = await r.code(a); ok(await live(1), f'{g}: إنشاء الغرفة يفتح اتصالًا واحدًا (المتصلون {gate.live})')
    # ٢) الازدحام: الغرفة ممتلئة على اللاعب الثاني
    for mode in ('kill', 'drop'):
        gate.cap, gate.mode, gate.refused = 1, mode, 0
        await poke(a); q = await jn(code, uid='two' + mode)
        try: await q.wait_for_selector('.an-ov', timeout=16000); t = await q.inner_text('.an-ov')
        except Exception: t = ''
        ok('زحمة' in t and 'حِبْر' in t, f'{g}: رسالة الازدحام ({mode})' + ('' if t else ' لم تظهر'))
        await q.wait_for_timeout(300); await shot(q, f'{g}_busy') if mode == 'kill' else None
        await poke(a); gate.cap = 100; await q.wait_for_timeout(200); await q.locator('.an-btns button').first.click() if mode == 'drop' and t else None
        try: await q.wait_for_selector('.an-ov', state='detached', timeout=16000); t = 1
        except Exception: t = 0
        ok(t and await r.inside(q), f'{g}: يدخل وحده أول ما يفضى مكان ({mode})')
        await q.context.close(); ctx.remove(q.context); await live(1)
    await poke(a); q = await jn(code); ok(await r.inside(q), f'{g}: دخول عادي')
    if g == 'segal' and await q.locator('.tpick').count(): await q.locator('.tpick').first.click()
    t = await live(2); await q.wait_for_timeout(1200); on0 = r.seat(code); ok(t and gate.live == 2, f'{g}: اتصال واحد لكل جهاز (المتصلون {gate.live})')
    # ٣) الخمول: صفحة اللاعب مخفية وبلا حركة، ثم يرجع
    where = "((document.querySelector('.screen.active')||{}).id||'')+'|'+location.search.replace(/[?&](fbemu|nt)=[^&]*/g,'')"; w0 = await q.evaluate(where)
    await poke(a); await hidden(q, True); ok(await live(1, 14), f'{g}: الصفحة المتروكة تترك مكانها (المتصلون {gate.live})')
    if on0 is not None: await asyncio.sleep(.5); ok(r.seat(code) is False, f'{g}: يظهر «غير متصل» وهو نائم ({r.seat(code)})')
    await poke(a); await asyncio.sleep(1); await hidden(q, False); ok(await live(2) and await r.inside(q), f'{g}: يرجع لغرفته وحده'); await q.wait_for_timeout(1500)
    if on0 is not None: ok(r.seat(code) is True, f'{g}: يرجع «متصل» في الغرفة ({r.seat(code)})')
    ok(await q.evaluate(where) == w0 and not await q.locator('.an-ov,.an-pill').count(), f'{g}: في الشاشة نفسها بعد الرجوع')
    # ٤) شاشة المقدّم ظاهرة بلا لمس: تنام برسالة، وأول لمسة ترجعها
    await a.bring_to_front()
    await poke(a)
    try: await a.wait_for_selector('.an-ov', timeout=26000); t = await a.inner_text('.an-ov'); await a.wait_for_timeout(350); await shot(a, f'{g}_sleep')
    except Exception: t = ''
    ok('استراحة' in t, f'{g}: الشاشة الخاملة تنام برسالة')
    if t:
        await a.mouse.click(60, 60); await a.wait_for_timeout(2500); ok(not await a.locator('.an-ov').count() and gate.live >= 1, f'{g}: أول لمسة ترجع الاتصال'); c2 = await r.code(a); ok(c2 == code, f'{g}: الغرفة نفسها بعد الرجوع')
    # ٥) انقطاع في وسط الغرفة ثم زحمة عند الرجوع: شريط لا يغطي، ثم رجوع تلقائي
    if g in ('segal', 'habka', 'khabsa', 'crime'):
        await poke(a); gate.cap = 0; await a.context.set_offline(True); await asyncio.sleep(1.2); await a.context.set_offline(False)
        try: await a.wait_for_selector('.an-pill:has-text("زحمة")', timeout=26000); t = 1; await shot(a, f'{g}_pill')
        except Exception: t = 0
        ok(t, f'{g}: زحمة وسط اللعب تظهر شريطًا لا يغطي الشاشة'); gate.cap = 100
        try: await a.wait_for_selector('.an-pill', state='detached', timeout=26000); t = 1
        except Exception: t = 0
        ok(t and await r.code(a) == code, f'{g}: يرجع لغرفته بعد الزحمة')
    ok(not r.er, f'{g}: بلا أخطاء {r.er[:3]}')
    for c in ctx: await c.close()
    ok(await live(0), f'{g}: إغلاق الصفحات يحرر الأماكن')
async def extra(b):
    """حالات خاصة: حروف مع الجرس، والتراجع عن الانتظار، وانقطاع النت، والعودة لغرفة محفوظة وقت الزحمة"""
    nt = 'hide:3500,idle:12000,free:2500,busy:3000,lost:2500,retry:2500,hint:700'; own('buzzer', 'PUT', '.settings/rules', (ROOT / 'buzzer/database.rules.json').read_bytes()); own('habka', 'PUT', '.settings/rules', (ROOT / 'habka/database.rules.json').read_bytes())
    gate.cap, gate.mode = 100, 'kill'; await live(0); h = Room(b, 'hex', nt); q = await h.page('', w=1280, h=800); await q.wait_for_timeout(1500); ok(gate.live == 0, f'hex: فتح الصفحة بلا اتصال (المتصلون {gate.live})')
    await q.evaluate("HexBell.create()"); ok(await live(1), 'hex: غرفة الجرس تفتح اتصالًا واحدًا'); await q.evaluate("HexBell.end()"); ok(await live(0), 'hex: إنهاء الغرفة يحرر المكان وحده')
    await q.evaluate("HexBell.create()"); await live(1); k = await q.evaluate("localStorage.getItem('athar-hex-bell')"); gate.cap = 0; await q.reload(); await q.wait_for_timeout(1000); await q.evaluate("HexBell.resume()"); await q.wait_for_timeout(6000)
    ok(k and await q.evaluate("localStorage.getItem('athar-hex-bell')") == k and not await q.locator('.an-ov').count(), 'hex: الزحمة لا تضيّع غرفة الجرس المحفوظة ولا تقاطع اللعب'); ok(not h.er, f'hex: بلا أخطاء {h.er[:2]}'); await q.context.close()
    r = Room(b, 'habka', nt); q = await r.page(); gate.cap = 0; await r.make(q); await q.wait_for_selector('.an-ov'); await q.click('.an-btns button:nth-child(2)'); await q.wait_for_timeout(700)
    ok(not await q.locator('.an-ov').count() and await q.locator('#createBtn').is_visible(), '«لا، هوّنت» ترجع لصفحة البداية'); gate.cap = 100; await q.wait_for_timeout(5000); ok(gate.live == 0, f'وما تنفتح غرفة بعد التراجع (المتصلون {gate.live})')
    await r.make(q); c = await r.code(q); ok(len(c) == 5, 'والمحاولة الجديدة بعدها تشتغل')
    async def down(x): await x.abort()
    await q.context.route('**/*ns=probe*', down); gate.cap = 0; await q.context.set_offline(True); await q.context.set_offline(False)
    try: await q.wait_for_selector('.an-pill:has-text("النت مقطوع")', timeout=20000); t = 1; await q.click('.an-pill'); await q.wait_for_selector('.an-ov:has-text("النت مقطوع عندك")'); await shot(q, 'net')
    except Exception: t = 0
    ok(t, 'انقطاع النت له رسالته، لا رسالة الزحمة'); await q.context.unroute('**/*ns=probe*'); gate.cap = 100
    try: await q.wait_for_selector('.an-ov,.an-pill', state='detached', timeout=30000); t = 1
    except Exception: t = 0
    ok(t and await r.code(q) == c, 'ويرجع لغرفته أول ما يرجع النت'); ok(not r.er, f'بلا أخطاء {r.er[:2]}'); await q.context.close()
AC = """const M=window.__ac=window.__ac||{n:0};export class ReCaptchaV3Provider{constructor(k){this.k=k}}export class ReCaptchaEnterpriseProvider extends ReCaptchaV3Provider{}
export const initializeAppCheck=(a,o)=>{M.key=o.provider.k;return a};export const getToken=()=>{M.n++;return MODE==='hang'?new Promise(()=>{}):MODE==='bad'?Promise.reject(new Error('403')):Promise.resolve({token:'t'})};"""
async def proof(b):
    """App Check: ينجح، أو يُرفض، أو تحجبه الشبكة، واللاعب يدخل في كل الأحوال. ولا يعمل بلا مفتاح"""
    r = Room(b, 'habka', 'free:2500,busy:3000,retry:2500,hint:700,badge:2000'); own('habka', 'PUT', '.settings/rules', (ROOT / 'habka/database.rules.json').read_bytes()); gate.cap = 100; await live(0)
    for mode, key in (('ok', 1), ('bad', 1), ('hang', 1), ('ok', 0)):
        q = await r.page(go=False)
        async def ac(x): await x.fulfill(body=AC.replace('MODE', f"'{mode}'"), content_type='text/javascript')
        async def cap(x): await x.fulfill(body='', content_type='text/javascript')
        await q.context.route('**/firebase-app-check.js', ac); await q.context.route('**/recaptcha/**', cap)
        if key: await q.add_init_script("window.HABKA_FIREBASE={apiKey:'x',projectId:'athar-habka',appId:'1:1:web:1',databaseURL:'https://athar-habka-default-rtdb.firebaseio.com',appCheckSiteKey:'K',appCheckProvider:'enterprise'}")
        await q.goto(r.url('', '&ac=1')); await q.wait_for_timeout(700); n0 = await q.evaluate('(window.__ac||{n:0}).n'); await r.make(q); c = await r.code(q); n = await q.evaluate('(window.__ac||{n:0}).n')
        ok(len(c) == 5 and n0 == 0 and bool(n) == bool(key), f'App Check ({mode if key else "بلا مفتاح"}): يدخل اللاعب، ولا يُطلب التحقق قبل الغرفة (الطلبات {n})'); await q.context.close(); await live(0)
    ok(not r.er, f'App Check: بلا أخطاء {r.er[:2]}')
async def solo(b):
    """«جرّبها لحالك» في لَمّة: على الجهاز وحده، ولو كانت القاعدة ممتلئة"""
    r = Room(b, 'lamma', 'free:2500,busy:3000'); gate.cap, gate.refused = 0, 0; q = await r.page('', '&g=habka&uid=one'); ws = []; q.on('websocket', lambda w: ws.append(w.url))
    await q.click('#demoB'); await q.wait_for_selector('#pls'); await q.wait_for_timeout(3000); ok(not ws and not gate.refused, f'لَمّة لحالك: بلا اتصال (المحاولات {len(ws)})'); ok(not r.er, f'لَمّة لحالك: بلا أخطاء {r.er[:2]}'); await q.context.close(); gate.cap = 100
async def main():
    serve(); await gate.start(); only = [x for x in sys.argv[1:] if not x.startswith('-')]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        for g in NS:
            if only and g not in only: continue
            try: await game(b, g)
            except Exception as e: ok(False, f'{g}: توقف الاختبار {str(e)[:300]}'); [await c.close() for c in b.contexts]
        for k, f in (('extra', extra), ('proof', proof), ('solo', solo)):
            if only and k not in only: continue
            try: await f(b)
            except Exception as e: ok(False, f'{k}: توقف الاختبار {str(e)[:300]}'); [await c.close() for c in b.contexts]
        await b.close()
    print('الخلاصة:', 'سليم' if not bad else f'{len(bad)} مشكلة'); return bool(bad)
if __name__ == '__main__': sys.exit(asyncio.run(main()))
