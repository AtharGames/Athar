"""عمر الغرفة: القديمة تُحذف من القاعدة ولا يدخلها أحد، والحية لا تُمس. على محاكي Firebase بقواعد المستودع نفسها.
  التشغيل كما في tests/crowd.py:  FBSDK=<المجلد> python3 tests/expire.py [ألعاب بعينها]"""
import asyncio, json, sys, time
from playwright.async_api import async_playwright
import crowd
from crowd import NS, ROOT, Room, bad, gate, hidden, ok, own
from common import serve
NS.setdefault('nuqra', 'nuqra-test'); H = 3600e3; TTL = {'khabsa': 2, 'nuqra': 2}
TREE = {'segal': 'fazaa'}
def nodes(g, c):
    r = TREE.get(g, g); return own(g, 'GET', f'{r}/{c}') if g not in ('fleet', 'crime') else {k: v for k, v in (own(g, 'GET', r) or {}).items() if k.startswith(c[:5])} or None
def aged(v, ms):
    """الغرفة نفسها كأن آخر حركة فيها قبل ms"""
    lim = time.time() * 1000 - 40 * 864e5
    if isinstance(v, dict): return {k: aged(x, ms) for k, x in v.items()}
    if isinstance(v, list): return [aged(x, ms) for x in v]
    return v - ms if isinstance(v, (int, float)) and not isinstance(v, bool) and lim < v < lim * 2 else v
def age(g, c, h):
    r = TREE.get(g, g)
    if g in ('fleet', 'crime'): [own(g, 'PUT', f'{r}/{k}', aged(v, h * H)) for k, v in (nodes(g, c) or {}).items()]
    else: own(g, 'PUT', f'{r}/{c}', aged(nodes(g, c), h * H))
async def gone(g, c, t=14):
    for _ in range(int(t * 5)):
        if nodes(g, c) is None: return True
        await asyncio.sleep(.2)
    return False
LS = """([h])=>{for(const k of Object.keys(localStorage)){try{const v=JSON.parse(localStorage[k]);const f=(o)=>{for(const i in o){if(o[i]&&typeof o[i]==='object')f(o[i]);else if(typeof o[i]==='number'&&o[i]>1.7e12)o[i]-=h*36e5}};if(v&&typeof v==='object'){f(v);localStorage[k]=JSON.stringify(v)}}catch{}}}"""
async def text(q): return ' '.join((await q.inner_text('body')).split())
async def game(b, g):
    r = Room(b, g, 'hide:600000,idle:600000,free:2500'); own(g, 'PUT', '.settings/rules', (ROOT / g / 'database.rules.json' if g != 'crime' else ROOT / 'database.rules.json').read_bytes())
    host = dict(w=1280, h=800) if g not in ('habka', 'khabsa', 'lamma', 'nuqra') else {}; ex = '&g=barra&uid=one' if g == 'lamma' else ''; old = TTL.get(g, 12) + 1; young = TTL.get(g, 12) - 1
    async def new():
        a = await r.page('', ex, **host); await r.make(a); c = await r.code(a); await a.wait_for_timeout(1200); return a, c
    away = lambda q: q.goto(crowd.BASE() + 'docs/')
    # ١) الحية: مضى عليها أقل من المدة، فلا تُحذف، ويدخلها لاعب، ويرجع لها صاحبها
    a, c = await new(); await away(a); age(g, c, young); q = await r.join(c); ok(await r.inside(q) and nodes(g, c), f'{g}: غرفة عمرها {young} ساعة باقية ويدخلها اللاعب')
    await q.context.close(); await a.goto(r.url('', ex)); await a.wait_for_timeout(5000); ok(nodes(g, c) is not None, f'{g}: رجع صاحبها قبل انتهاء المدة فبقيت'); await a.context.close()
    # ٢) القديمة: لاعب يدخل برمزها
    a, c = await new(); await a.context.close(); age(g, c, old)
    if g not in ('fleet', 'crime', 'lamma'): # هذه الثلاث لا يحذفها إلا صاحبها، كما في قواعدها
        q = await r.join(c); d = await gone(g, c); await q.wait_for_timeout(500); t = await text(q); ok(d and ('انته' in t or 'ما لقينا' in t), f'{g}: لاعب دخل برمز غرفة عمرها {old} ساعة فحُذفت، ورأى: ' + next((s for s in ('انتهت هذه الغرفة', 'هالغرفة انتهت', 'ما لقينا') if s in t), 'بلا رسالة')); await crowd.shot(q, f'{g}_expired'); await q.context.close()
    else:
        q = await r.join(c); await q.wait_for_timeout(3500); ok(not await r.inside(q, 1) or 'انتهت' in await text(q), f'{g}: لاعب لا يدخل غرفة عمرها {old} ساعة'); await crowd.shot(q, f'{g}_expired'); await q.context.close()
    # ٣) صاحبها أغلق الصفحة ثم رجع للعبة بعد المدة: تُحذف ولا يبقى زر المتابعة
    a, c = await new(); await away(a); age(g, c, old); await a.evaluate(LS, [old]); await a.evaluate('sessionStorage.clear()'); await a.goto(r.url('', ex)); d = await gone(g, c); await a.wait_for_timeout(600)
    btn = await a.evaluate("[...document.querySelectorAll('#resumeCard,#resumeBtn,#ret')].some(e=>e.offsetParent)"); ok(d and not btn, f'{g}: رجع صاحبها بعد {old} ساعة فحُذفت ولا زر متابعة (حُذفت {d}، زر {btn})'); await crowd.shot(a, f'{g}_back'); await a.context.close()
    # ٤) الصفحة بقيت مفتوحة في الجوال أيامًا ثم رجع لها (ما حدث لصاحب المشروع)
    a = await r.page('', ex, go=False, **host); await a.clock.install(); await a.goto(r.url('', ex)); await a.clock.run_for(900); await a.wait_for_timeout(900); await r.make(a); c = await r.code(a); await a.wait_for_timeout(1200)
    await hidden(a, True); age(g, c, 24 * 7); await a.clock.set_system_time(time.time() * 1000 + 24 * 7 * H)
    await a.evaluate("0"); await hidden(a, False); d = await gone(g, c); await a.wait_for_timeout(900); t = await text(a)
    ok(d and c not in t, f'{g}: صفحة تُركت أسبوعًا ثم فُتحت، فحُذفت غرفتها ورجعت للبداية (حُذفت {d}، {await a.evaluate("(document.querySelector(\'.screen.active\')||{}).id||\'\'")})'); await crowd.shot(a, f'{g}_week'); await a.context.close()
    ok(not r.er, f'{g}: بلا أخطاء {r.er[:2]}')
async def segal_more(b):
    r = Room(b, 'segal', 'hide:600000,idle:600000,free:2500'); host = dict(w=1280, h=800)
    # غرفة من قبل هذا التحديث، بلا وقت في حالها: عمرها من آخر من دخلها
    for h, live in ((11, True), (24 * 7, False)):
        a = await r.page('', **host); await r.make(a); c = await r.code(a); q = await r.join(c); await q.wait_for_selector('.screen.active:not(#screen-join)'); 
        if await q.locator('.tpick').count(): await q.locator('.tpick').first.click()
        await q.wait_for_timeout(900); await q.context.close(); await a.goto(crowd.BASE() + 'docs/'); age('segal', c, h); own('segal', 'PUT', f'fazaa/{c}/s', {'ph': 'intro', 'r': '3', 'g': 'mines'})
        await a.goto(r.url('')); await a.wait_for_timeout(6000); ok((nodes('segal', c) is not None) == live, f'segal: غرفة قديمة الصيغة عمرها {h} ساعة ' + ('باقية' if live else 'حُذفت')); await a.context.close()
    # غرفة نسيها صاحبها ثم فتح غيرها: تُحذف القديمة وحدها
    a = await r.page('', **host); await r.make(a); c = await r.code(a); await a.goto(crowd.BASE() + 'docs/'); age('segal', c, 30); await a.evaluate(LS, [30]); await a.evaluate("localStorage.removeItem('fazaa-host-room')")
    await a.goto(r.url('')); await r.make(a); n = await r.code(a); d = await gone('segal', c); ok(d and nodes('segal', n), 'segal: غرفة منسية حُذفت حين رجع صاحبها، وغرفته الجديدة باقية'); await a.context.close(); ok(not r.er, f'segal: بلا أخطاء {r.er[:2]}')
async def nuqra(b):
    own('nuqra', 'PUT', '.settings/rules', (ROOT / 'nuqra/database.rules.json').read_bytes()); r = Room(b, 'nuqra', 'hide:600000,idle:600000'); me = "localStorage.setItem('nuqra-me',JSON.stringify(Object.assign({c:'#FFFFFF',d:1},JSON.parse(localStorage.getItem('nuqra-me')||'{}'),{n:'محمد'})))"
    async def new():
        a = await r.page('', '&uid=one&nodraw=1'); await a.evaluate(me); await a.reload(); await a.wait_for_timeout(1500); await a.click('#roomBtn'); await a.click('.js-new'); await a.wait_for_function('window.NQRoom.R&&window.NQRoom.R.s'); return a, await a.evaluate('window.NQRoom.R.code')
    for h, live in ((1, True), (3, False)):
        a, c = await new(); await a.goto(crowd.BASE() + 'docs/'); age('nuqra', c, h); await a.evaluate(LS, [h]); await a.goto(r.url('', '&uid=one&nodraw=1')); await a.wait_for_timeout(6000)
        ok((nodes('nuqra', c) is not None) == live, f'nuqra: غرفة عمرها {h} ساعة ' + ('باقية' if live else 'حُذفت')); await crowd.shot(a, f'nuqra_{h}'); await a.context.close()
    ok(not r.er, f'nuqra: بلا أخطاء {r.er[:2]}')
async def main():
    serve(); await gate.start(); only = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        for g in NS:
            if only and g not in only: continue
            try: await (nuqra(b) if g == 'nuqra' else game(b, g)); await segal_more(b) if g == 'segal' else None
            except Exception as e: ok(False, f'{g}: توقف الاختبار {str(e)[:300]}')
            [await c.close() for c in b.contexts]
        await b.close()
    print('الخلاصة:', 'سليم' if not bad else f'{len(bad)} مشكلة'); return bool(bad)
if __name__ == '__main__': sys.exit(asyncio.run(main()))
