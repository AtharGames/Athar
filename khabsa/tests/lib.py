"""أدوات الاختبار المشتركة. المحاكي على 9000 والخادم على 8124 (انظر GAMES.md)."""
import asyncio, json, os, urllib.request, urllib.error
from playwright.async_api import async_playwright
Q='lite=1&fbemu=127.0.0.1:9000&sdk=/sdk/'; BASE=f"http://127.0.0.1:{os.environ.get('KH_PORT','8124')}/khabsa/index.html?"+Q
bad=[]; errs=[]
def ok(c,t): print(('نجح  ' if c else 'فشل  ')+t, flush=True); (None if c else bad.append(t))
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def db(p,method='GET',v=None,admin=True):
    r=urllib.request.Request(f'http://127.0.0.1:9000/khabsa/{p}.json?ns=khabsa-test',method=method,data=None if v is None else json.dumps(v).encode())
    if admin: r.add_header('Authorization','Bearer owner')
    try: return json.loads(op.open(r).read())
    except urllib.error.HTTPError as e: return e.code
def st(k): return db(k+'/s')
async def until(k,f,t=60):
    for _ in range(t*5):
        s=st(k)
        if s and f(s): return s
        await asyncio.sleep(.2)
    raise Exception('انتهت المهلة عند '+json.dumps(st(k),ensure_ascii=False)[:300])
class P:
    def __init__(s,ctx,name): s.c=ctx; s.name=name
    async def open(s,extra=''):
        s.p=await s.c.new_page(); s.p.on('pageerror',lambda e: errs.append(s.name+' '+str(e)))
        s.p.on('console',lambda m: errs.append(s.name+' '+m.text) if m.type in('error','warning') else None)
        await s.p.goto(BASE+extra); await s.p.wait_for_timeout(700)
    async def who(s): await s.p.fill('#nm',s.name); await s.p.click('#ok')
    async def id(s): return await s.p.evaluate("localStorage.getItem('khabsa-id')")
async def new(b,name,w=390,h=760): return P(await b.new_context(viewport={'width':w,'height':h},has_touch=True),name)
async def room(b,names):
    """غرفة جديدة بهؤلاء اللاعبين. ترجع (المفتاح، اللاعبين)"""
    ps=[await new(b,n) for n in names]; h=ps[0]; await h.open(); await h.p.click('#mk'); await h.who()
    await h.p.wait_for_selector('.ticket'); k=await h.p.evaluate("localStorage.getItem('khabsa-seat')")
    for p in ps[1:]: await p.open('&g='+k); await p.who(); await p.p.wait_for_selector('.ticket')
    return k,ps
async def begin(k,ps,gs,R=3):
    """يحدد الألعاب والجولات ثم يبدأ ويتخطى الشرح"""
    s=st(k); db(k+'/s','PATCH',{'gs':gs,'g':gs.split(',')[0].split('.')[0],'R':R}); await asyncio.sleep(.5)
    await ps[0].p.click('#st'); await until(k,lambda s:s['ph']=='demo')
    for p in ps:
        try: await p.p.click('#sk',timeout=6000)
        except Exception: pass # انتهى الشرح وحده
    return await until(k,lambda s:s['ph']=='play')
def launch(pw): return pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--no-proxy-server','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-background-timer-throttling','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
