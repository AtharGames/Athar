"""نظّف منصتك: python3 tests/tidy.py [demo|look|solo|small|room|tv|odd]  الصور في /tmp/shots/tidy-*.png"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
G='tidy'; OUT='/tmp/shots'; os.makedirs(OUT,exist_ok=True); URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only={G}'
U=f'Core.list.{G}.ui'; READY=f'{U}.cur&&{U}.cur.st'; NOW=f"({U}.cur?{U}.cur.now():-1)"
# طيار آلي باللمس: يسحب أثقل غرض نحو الأخف كل gap مث
PILOT='''(gap)=>{ clearInterval(window.__p); const U=Core.list.tidy.ui; window.__p=setInterval(()=>{ const V=U.cur,f=document.querySelector('.field'); if(!V||!V.st||!f)return; const me=V.PL.findIndex(p=>p.x===0&&p.z===6),P=V.st.P[me],x=P&&P.items.filter(q=>q.v).slice(-1)[0]; if(!x)return;
  const o=V.st.P.map((p,i)=>i).filter(i=>i!==me).sort((a,b)=>V.st.P[a].score-V.st.P[b].score)[0],r=f.getBoundingClientRect(),A=V.S.toScreen(x.v.x,x.v.y,x.v.z),B=V.xy(o),px=q=>[r.left+q[0]/100*r.width,r.top+q[1]/100*r.height],a=px(A),b=px(B);
  const ev=(t,q)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:q[0],clientY:q[1],bubbles:true})),mid=[a[0]+(b[0]-a[0])*.5,a[1]+(b[1]-a[1])*.5]; ev('pointerdown',a); ev('pointermove',mid); setTimeout(()=>ev('pointerup',mid),110); },gap); }'''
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
        c,p=await start(b,w,h,g); await p.click('#sk'); await p.wait_for_function(READY,timeout=20000); await p.wait_for_timeout(900); await shot(p,g+'-intro')
        await p.wait_for_function(f"{NOW}>4500",timeout=60000); await shot(p,g+'-0')
        await p.evaluate("(()=>{const V=Core.list.tidy.ui.cur,f=document.querySelector('.field'),r=f.getBoundingClientRect(),x=V.st.P[0].items.slice(-1)[0],A=V.S.toScreen(x.v.x,x.v.y,x.v.z),e=(t,a,b)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:r.left+a/100*r.width,clientY:r.top+b/100*r.height,bubbles:true}));e('pointerdown',A[0],A[1]);e('pointermove',A[0]+16,A[1]-13)})()"); await p.wait_for_timeout(500); await shot(p,g+'-aim'); await p.evaluate("document.querySelector('.field').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,isPrimary:true,clientX:0,clientY:0,bubbles:true}))")
        await p.wait_for_function(f"{NOW}>14000",timeout=60000); await shot(p,g+'-1'); o=await ov(p); ok(max(o)<=0,f'لا تمرير {w}×{h} {o}'); print('رسم',await p.evaluate(f"(r=>[r.calls,r.triangles])({U}.cur.S.renderer.info.render)")); await c.close()
async def solo(b,w,h,tag,gap=700):
    c,p=await start(b,w,h,tag); await p.click('#sk'); await p.wait_for_function(READY,timeout=20000); seen=set(); t0=time.time()
    if gap: await p.evaluate(PILOT,gap)
    while time.time()-t0<70:
        x=await p.evaluate(f"(()=>{{const V={U}.cur;if(!V||!V.st)return null;return {{t:V.now(),bur:V.st.P.findIndex(q=>q.until>V.now()+600),P:V.st.P.map(q=>[q.load,q.bury,q.sent])}}}})()")
        if not x: break
        for n,cnd in (('mid',x['t']>17000),('bury',x['bur']>=0),('bury0',x['bur']==0),('last',x['t']>27500),('end',x['t']>32300)):
            if cnd and n not in seen: seen.add(n); await shot(p,f'{tag}-{n}'); print(tag,n,x,flush=True)
        await p.wait_for_timeout(120)
    await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(2300); await shot(p,f'{tag}-show'); t=(await p.inner_text('.res')).replace('\n',' | '); print(tag,t); ok('+5' in t,tag+': الأول أخذ 5'); await c.close()
ST=f"(()=>{{const V={U}.cur;return V&&V.st&&{{t:V.now(),P:V.st.P.map(q=>[q.load,q.bury,q.items.map(i=>i.id).sort((a,b)=>a-b).join()])}}}})()"
async def rooms(b):
    ps=[await new(b,n,300,430) for n in('محمد','سعد')]; A,B=ps; await A.open(); await A.p.click('#mk'); await A.who(); await A.p.wait_for_selector('.ticket'); k=await A.p.evaluate("localStorage.getItem('khabsa-seat')")
    await B.open('&g='+k); await B.who(); await B.p.wait_for_selector('.ticket'); ia,ib=await A.id(),await B.id()
    for i in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await begin(k,ps,G,5); K=s['k']; ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    for x in ps: await x.p.wait_for_function(READY,timeout=30000); await x.p.evaluate(PILOT,900)
    await B.p.wait_for_function(f"{NOW}>12000",timeout=40000); await B.p.reload(); await B.p.wait_for_timeout(300)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(READY,timeout=30000); await asyncio.sleep(.5); a,c=await A.p.evaluate(ST),await B.p.evaluate(ST); print('بعد التحديث',a,c); ok([p[1] for p in a['P']]==[p[1] for p in c['P']],'رجع سعد في منتصف الجولة بنفس الأحوال'); await B.p.evaluate(PILOT,900); await shot(A.p,'room-A'); await shot(B.p,'room-B')
    last=[None,None]
    while True:
        s=st(k)
        if s['ph']!='play' or s['k']!=K: break
        for i,x in enumerate(ps):
            try: q=await x.p.evaluate(ST); last[i]=q if q and q['t']>31200 else last[i]
            except Exception: pass
        await asyncio.sleep(.25)
    s=await until(k,lambda s:s['ph'] in('show','board'),10); a=db(f'{k}/a/{K}'); r=s['res']; ids=s['act'].split(','); print('النتيجة',r); ok(all(a.get(i,{}).get('f') for i in ids),'كل لاعب كتب نتيجته'); print('رميات',{i:len(a[i].get('s',[])) for i in ids})
    ok(last[0] and last[1] and last[0]['P']==last[1]['P'],'الشاشتان متفقتان على كل الأحمال والأغراض'); sc=[p[0]+10*p[1] for p in last[0]['P']]; ok(all(r['n'][i]==sc[j] for j,i in enumerate(ids)),f'الحمل المعروض هو المحسوب {sc}'); o=r['ord'].split(','); ok([r['n'][i] for i in o]==sorted(sc),'الأخف أولًا'); ok(r['ok'][o[0]]==1 and sum(r['ok'].values())==2 and r['gain'][o[0]]==5,'نصف اللاعبين ناجحون')
    if s['ph']=='show': await asyncio.sleep(1.6); t=[(await x.p.inner_text('.res')) for x in ps]; ok(t[0]==t[1],'لوحة النتيجة متطابقة'); print(t[0].replace('\n',' | ')); await shot(A.p,'room-show')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await A.p.wait_for_function(READY,timeout=30000); await A.p.evaluate(PILOT,900); await B.p.close(); t0=time.time(); s=await until(k,lambda s:s['ph']=='show',60); r=s['res']; ok(len(r['ord'].split(','))==4 and r['ord'].split(',')[0]!=ib,f'غياب سعد لا يعطل الجولة ({time.time()-t0:.0f} ث) ولا يفوز'); await A.c.close()
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.4)
    await begin(k,[A],G,3); await A.p.wait_for_function(READY,timeout=30000); await A.p.evaluate(PILOT,900); await A.p.wait_for_function(f"{NOW}>9000",timeout=30000); await shot(A.p,'eight'); await until(k,lambda s:s['ph']=='show',60); await A.p.set_viewport_size({'width':375,'height':600}); await A.p.wait_for_timeout(2800); await shot(A.p,'eight-show')
    T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await until(k,lambda s:s['ph']=='play' and s['r']==1,40); await T.p.wait_for_function(U+'.cur',timeout=30000)
    for i,t in enumerate((3500,14000,32300)): await T.p.wait_for_function(f"{NOW}>{t}",timeout=40000); await shot(T.p,f'tv{i}')
    await T.c.close(); await A.c.close()
async def odd(b):
    for tag,js,rm in(('nogl',"HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)",'no-preference'),('still',None,'reduce')):
        c,p=await start(b,375,600,tag,js,rm); await p.wait_for_timeout(2500); await shot(p,tag+'-demo'); await p.click('#sk'); await p.wait_for_selector('#dots'); await p.wait_for_timeout(5000); await shot(p,tag); await p.wait_for_selector('.res',timeout=60000); print(tag,(await p.inner_text('.res')).replace('\n',' | ')); ok(True,tag+' تنتهي'); await c.close()
async def main():
    what=sys.argv[1] if len(sys.argv)>1 else 'solo'
    async with async_playwright() as pw:
        b=await launch(pw)
        await {'demo':lambda: demo(b),'look':lambda: look(b),'solo':lambda: solo(b,390,760,'solo'),'small':lambda: solo(b,375,600,'small',0),'room':lambda: rooms(b),'tv':lambda: tv(b),'odd':lambda: odd(b)}[what](); await b.close()
    errs[:]=[e for e in errs if 'ReadPixels' not in e]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
