"""ورشة التجميع: python3 tests/build.py [demo|look|toys|solo|small|room|tv|odd]  الصور في /tmp/shots/build-*.png"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
G='build'; OUT='/tmp/shots'; os.makedirs(OUT,exist_ok=True); URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only={G}'
U=f'Core.list.{G}.ui'; READY=f'{U}.cur&&{U}.cur.st'; NOW=f"({U}.cur?{U}.cur.now():-1)"
# طيار آلي باللمس: ينقر أو يسحب القطعة المطلوبة كل gap مث، ويغلط كل bad قطع
PILOT='''([gap,bad])=>{ clearInterval(window.__p); const U=Core.list.build.ui; let i=0; window.__p=setInterval(()=>{ const V=U.cur,f=document.querySelector('.field'); if(!V||!f||!V.bits||V.stun)return; const w=V.want(); if(!w)return; i++;
  const rest=V.bits.filter(b=>b.st==='rest'),b=(bad&&i%bad===0?rest.find(q=>q.k!==w):0)||rest.find(q=>q.k===w); if(!b)return; const r=f.getBoundingClientRect(),px=q=>[r.left+q[0]/100*r.width,r.top+q[1]/100*r.height],a=px(V.scr(b)),t=px(V.toy());
  const ev=(k,q)=>f.dispatchEvent(new PointerEvent(k,{pointerId:7,isPrimary:true,clientX:q[0],clientY:q[1],bubbles:true})); ev('pointerdown',a); if(i%2){ev('pointermove',t);setTimeout(()=>ev('pointerup',t),130);}else ev('pointerup',a); },gap); }'''
async def shot(p,n): await p.screenshot(path=f'{OUT}/{G}-{n}.png')
def listen(p,tag): p.on('pageerror',lambda e: errs.append(tag+' '+str(e))); p.on('console',lambda m: errs.append(tag+' '+m.text) if m.type in('error','warning') else None)
async def start(b,w,h,tag,js=None,rm='no-preference'):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion=rm); p=await c.new_page(); listen(p,tag)
    if js: await p.add_init_script(js)
    await p.goto(URL); await p.wait_for_timeout(400); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk'); return c,p
ov=lambda p: p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]")
async def demo(b,w=390,h=760,tag='demo'):
    c,p=await start(b,w,h,tag); await p.wait_for_function(f"{U}.cur",timeout=20000)
    for i in range(9): await shot(p,f'{tag}{i}'); await p.wait_for_timeout(500)
    await c.close()
async def look(b):
    for w,h,g in((390,760,'a'),(375,600,'b')):
        c,p=await start(b,w,h,g); await p.click('#sk'); await p.wait_for_function(f"{U}.cur",timeout=20000); await p.wait_for_timeout(900); await shot(p,g+'-intro'); await p.wait_for_function(f"{NOW}>2700",timeout=60000); await shot(p,g+'-0'); await p.evaluate(PILOT,[900,4])
        for i,t in enumerate((5000,6500,11000,17000)): await p.wait_for_function(f"{NOW}>{t}",timeout=60000); await shot(p,f'{g}-{i+1}')
        o=await ov(p); ok(max(o)<=0,f'لا تمرير {w}×{h} {o}'); print('رسم',await p.evaluate(f"(r=>[r.calls,r.triangles])({U}.cur.S.renderer.info.render)"),'قطع',await p.evaluate(U+'.my')); await c.close()
async def toys(b):
    """كل الألعاب السبع كاملة، من لوح المخطط"""
    c,p=await start(b,390,760,'toys'); await p.click('#sk'); await p.wait_for_function(f"{NOW}>2600",timeout=20000)
    await p.evaluate(PILOT,[260,0]); last=-1; t0=time.time()
    while time.time()-t0<34:
        i=await p.evaluate("(()=>{const e=document.querySelector('.bd-top');return e?e.querySelectorAll('i:not(.on)').length:null})()")
        if i is None: break
        if i==1: await shot(p,f'toy{int(time.time()-t0)}'); await p.wait_for_timeout(500)
        await p.wait_for_timeout(60)
    await c.close()
async def solo(b,w,h,tag,arg=[900,6]):
    c,p=await start(b,w,h,tag); await p.click('#sk'); await p.wait_for_function(f"{U}.cur",timeout=20000); 
    if arg: await p.evaluate(PILOT,arg)
    await p.wait_for_function(f"{NOW}>33000",timeout=60000); print(tag,await p.evaluate(U+'.my')); m=await p.evaluate(U+'.my'); await shot(p,tag+'-last')
    await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(2300); await shot(p,f'{tag}-show'); t=(await p.inner_text('.res')).replace('\n',' | '); print(tag,t); ok('+5' in t,tag+': الأول أخذ 5'); await c.close()
async def rooms(b):
    ps=[await new(b,n,300,430) for n in('محمد','سعد')]; A,B=ps; await A.open(); await A.p.click('#mk'); await A.who(); await A.p.wait_for_selector('.ticket'); k=await A.p.evaluate("localStorage.getItem('khabsa-seat')")
    await B.open('&g='+k); await B.who(); await B.p.wait_for_selector('.ticket'); ia,ib=await A.id(),await B.id()
    for i in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await begin(k,ps,G,5); K=s['k']; ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    for x,g in zip(ps,([800,0],[1200,5])): await x.p.wait_for_function(f"{U}.cur",timeout=30000); await x.p.evaluate(PILOT,g)
    ka,kb=[await x.p.evaluate("(()=>{const c=Core.list.build.ui.cur;return document.querySelector('.bd-top b').textContent})()") for x in ps]; ok(ka==kb,f'نفس اللعبة عند الاثنين: {ka}')
    await B.p.wait_for_function(f"{NOW}>13000",timeout=40000); await B.p.evaluate("clearInterval(window.__p)"); await asyncio.sleep(.6); n0=(await B.p.evaluate(U+'.my'))['n']; await B.p.reload(); await B.p.wait_for_timeout(300)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(f"{U}.cur&&{U}.my",timeout=30000); n1=(await B.p.evaluate(U+'.my'))['n']; ok(n0==n1 and n0>0,f'رجع سعد بنفس قطعه {n0} و{n1}'); await B.p.evaluate(PILOT,[1200,5]); await asyncio.sleep(1.5); await shot(A.p,'room-A'); await shot(B.p,'room-B')
    s=await until(k,lambda s:s['ph']!='play' or s['k']!=K,60); s=await until(k,lambda s:s['ph'] in('show','board'),10); a=db(f'{k}/a/{K}'); r=s['res']; ids=s['act'].split(','); f={i:a[i].get('f') for i in ids}; print('النتيجة',f,r); ok(all(f.values()),'كل لاعب كتب نتيجته'); ok(all(len(a[i].get('s',[]))==f[i]['n']==r['n'][i] for i in ids),'عدد القطع مطابق للسجل')
    o=r['ord'].split(','); ok([r['n'][i] for i in o]==sorted(r['n'].values(),reverse=True),'الأكثر أولًا'); ok(r['ok'][o[0]]==1 and sum(r['ok'].values())==2 and r['gain'][o[0]]==5,'نصف اللاعبين ناجحون'); ok(f[ib]['d']>0,f"أغلاط سعد محسوبة {f[ib]['d']}")
    if s['ph']=='show': await asyncio.sleep(1.6); t=[(await x.p.inner_text('.res')) for x in ps]; ok(t[0]==t[1],'لوحة النتيجة متطابقة'); print(t[0].replace('\n',' | ')); await shot(A.p,'room-show')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await A.p.wait_for_function(f"{U}.cur",timeout=30000); await A.p.evaluate(PILOT,[900,0]); await B.p.close(); t0=time.time(); s=await until(k,lambda s:s['ph']=='show',60); r=s['res']; ok(len(r['ord'].split(','))==4 and r['ord'].split(',')[0]!=ib,f'غياب سعد لا يعطل الجولة ({time.time()-t0:.0f} ث) ولا يفوز'); await A.c.close()
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.4)
    await begin(k,[A],G,3); await A.p.wait_for_function(U+'.cur',timeout=30000); await A.p.evaluate(PILOT,[900,6]); await A.p.wait_for_function(f"{NOW}>9000",timeout=30000); await shot(A.p,'eight'); await until(k,lambda s:s['ph']=='show',60); await A.p.set_viewport_size({'width':375,'height':600}); await A.p.wait_for_timeout(2800); await shot(A.p,'eight-show')
    T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await until(k,lambda s:s['ph']=='play' and s['r']==1,40); await T.p.wait_for_function(U+'.cur',timeout=30000)
    for i,t in enumerate((3500,14000,30000)): await T.p.wait_for_function(f"{NOW}>{t}",timeout=40000); await shot(T.p,f'tv{i}')
    await T.c.close(); await A.c.close()
async def odd(b):
    for tag,js,rm in(('nogl',"HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)",'no-preference'),('still',None,'reduce')):
        c,p=await start(b,375,600,tag,js,rm); await p.wait_for_timeout(2500); await shot(p,tag+'-demo'); await p.click('#sk'); await p.wait_for_selector('#dots'); await p.wait_for_timeout(5000); await shot(p,tag); await p.wait_for_selector('.res',timeout=60000); print(tag,(await p.inner_text('.res')).replace('\n',' | ')); ok(True,tag+' تنتهي'); await c.close()
async def main():
    what=sys.argv[1] if len(sys.argv)>1 else 'solo'
    async with async_playwright() as pw:
        b=await launch(pw)
        await {'demo':lambda: demo(b),'look':lambda: look(b),'toys':lambda: toys(b),'solo':lambda: solo(b,390,760,'solo'),'small':lambda: solo(b,375,600,'small',None),'room':lambda: rooms(b),'tv':lambda: tv(b),'odd':lambda: odd(b)}[what](); await b.close()
    errs[:]=[e for e in errs if 'ReadPixels' not in e]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
