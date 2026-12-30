"""سائق الرافعة: /tmp/slot.sh python3 tests/lift.py [demo|solo|small|full|room|odd]  الصور في /tmp/lift"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
G='lift'; OUT='/tmp/'+G; os.makedirs(OUT,exist_ok=True); URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only='+G
READY=f"Core.list.{G}.ui.cur&&Core.list.{G}.ui.eng"
# طيار يسوق بلمس حقيقي على العصا، ويفكر كما يفكر الآلي. mode: 1 يلعب، 0 واقف
PILOT='''(mode)=>{ if(window.__p)clearInterval(window.__p); let down=false; const m={sk:1,zz:1e9}; const T=Core.list.lift.T,U=Core.list.lift.ui,id=localStorage.getItem('khabsa-id'),ev=(f,t,x,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:x,clientY:y,bubbles:true}));
 window.__p=setInterval(()=>{ const R=U.eng,f=document.querySelector('.field'); if(!R||!R.B||!f||!mode){down=false;return;} const t=R.now(); if(t<900)return; const pos={}; R.ids.forEach(i=>pos[i]=R.where(i)); const i=T.think(R.L,R.st,id,R.B,t,m,pos); const r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.75;
  if(!i.x&&!i.y){ if(down){ev(f,'pointerup',cx,cy);down=false;} return; } if(!down){ev(f,'pointerdown',cx,cy);down=true;} ev(f,'pointermove',cx+i.x*46,cy+i.y*46); },90); }'''
INFO="(()=>{const U=Core.list.lift.ui; const R=U.eng; if(!R||!U.cur)return null; const B=R.B,st=R.st,id=localStorage.getItem('khabsa-id'); return {t:Math.round(R.now()),x:B&&B.x,z:B&&B.z,carry:st.carry[id],n:R.ids.map(i=>st.bay[i].length).join('/'),ev:st.n,sealed:st.sealed,fr:U.cur.S.renderer.info.render.frame,calls:U.cur.S.renderer.info.render.calls}})()"
async def shot(p,n): await p.screenshot(path=f'{OUT}/{n}.png')
def watch(p,tag):
    p.on('pageerror',lambda e: errs.append(tag+' '+str(e))); p.on('console',lambda m: errs.append(tag+' '+m.text) if m.type in('error','warning') else None)
async def start(b,w,h,tag,js=None,**k):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,**k); p=await c.new_page(); watch(p,tag)
    if js: await p.add_init_script(js)
    await p.goto(URL); await p.wait_for_timeout(500); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk'); return p
async def demo(b,w,h,tag):
    p=await start(b,w,h,tag); await p.wait_for_function(f"Core.list.{G}.ui.cur",timeout=20000)
    for i in range(9): await shot(p,f'{tag}-demo{i}'); await p.wait_for_timeout(750)
    await p.context.close()
async def solo(b,w,h,tag,mode=1,times=(600,2600,5000,9000,14000,19300,26000,33000,37900)):
    p=await start(b,w,h,tag); await p.click('#sk'); await p.wait_for_function(READY,timeout=30000); await p.evaluate(PILOT,mode); todo=list(times); f0=await p.evaluate(INFO); f1=f0; got=0
    while True:
        x=await p.evaluate(INFO)
        if not x: break
        if x['carry']>=0 and not got: got=1; await p.wait_for_timeout(500); await shot(p,f'{tag}-carry')
        if todo and x['t']>=todo[0]: await shot(p,f'{tag}-t{todo.pop(0)}'); print(tag,x,flush=True)
        f1=x; await p.wait_for_timeout(110)
    print(tag,'إطارات في الثانية',round((f1['fr']-f0['fr'])/((f1['t']-f0['t'])/1000),1),'نداءات',f1['calls'],flush=True)
    ov=await p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]"); ok(max(ov)<=0,f'{tag}: لا تمرير {ov}')
    await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(1900); await shot(p,f'{tag}-show'); print(tag,(await p.inner_text('.res')).replace('\n',' | '),flush=True); await p.context.close()
# إعادة تشغيل السجل من القاعدة مباشرة، ومقارنته بما كتبه كل لاعب
REPLAY="([seed,K,act,W])=>{const T=Core.list.lift.T,ids=act.split(','),L=T.layout(seed+K+'lift',ids),st=T.replay(L,ids,W);return {n:Object.fromEntries(ids.map(i=>[i,T.result(L,st,i)])),sealed:st.sealed,ev:st.n,kinds:[0,1,2,3].map(q=>st.ev.filter(e=>e.q===q).length),carry:st.carry}}"
async def check(k,K,ps,s0,n,N=4):
    await until(k,lambda s:s['k']!=K or s['ph']!='play',60); s=await until(k,lambda s:s.get('res'),5); a=db(f"{k}/a/{K}"); W=db(f"{k}/w/{K}"); W=W if isinstance(W,dict) else {str(i):v for i,v in enumerate(W or [])}; r=s['res']; f={i:v['f'] for i,v in a.items() if 'f' in v}
    t=await ps[0].p.evaluate(REPLAY,[s0['seed'],K,s0['act'],W]); print(n,'السجل',t,'الترتيب',r['ord'],r['n'],r['gain'],'المدة',(s['t0']-s0['t0'])/1000,flush=True)
    o=r['ord'].split(','); ok(len(f)==N,f'{n}: كل لاعب كتب نتيجته ({len(f)})'); ok(t['sealed']>0,f'{n}: الجولة مختومة'); ok(all(f[i]==t['n'][i] for i in f),f'{n}: نتائج كل الأجهزة تطابق السجل'); ok(all(r['n'][o[i]]>=r['n'][o[i+1]] for i in range(len(o)-1)) and r['gain'][o[0]]==5,f'{n}: الترتيب والنقاط صحيحة'); ok(sorted(W,key=int)==[str(i) for i in range(len(W))],f'{n}: لا فجوات في السجل ({len(W)})')
    await asyncio.sleep(1.6); t=[await x.p.inner_text('.res') if await x.p.query_selector('.res') else '' for x in ps]; ok(len(set(t))==1 and t[0],f'{n}: لوحة النتيجة متطابقة'); return s
async def rooms(b):
    k,ps=await room(b,['محمد','سعد']); A,B=ps; ia,ib=await A.id(),await B.id()
    for x in ps: await x.p.set_viewport_size({'width':300,'height':460})
    for i in range(2): await A.p.click('#bot'); await asyncio.sleep(.6)
    s=await begin(k,ps,G,5); K=s['k']
    for x in ps: await x.p.wait_for_function(READY,timeout=40000); await x.p.evaluate(PILOT,1)
    # تحديث الصفحة وهو حامل كرتونة
    await B.p.wait_for_function(f"(R=>R&&R.now()>5000&&R.now()<30000&&R.st.carry['{ib}']>=0)(Core.list.lift.ui.eng)",timeout=40000,polling=50); b0=await B.p.evaluate(INFO); await B.p.reload(); await B.p.wait_for_timeout(200); await B.p.wait_for_function(READY,timeout=40000); b1=await B.p.evaluate(INFO); print('قبل التحديث',b0,'بعده',b1,flush=True)
    ok(b1['ev']>=b0['ev'] and abs(b0['x']-b1['x'])+abs(b0['z']-b1['z'])<4,'رجع سعد لمكانه والسجل كامل'); await B.p.evaluate(PILOT,1); await asyncio.sleep(3)
    SG="(()=>{const st=Core.list.lift.ui.eng.st;return [st.n,JSON.stringify(st.bay)]})()"; u,v=await asyncio.gather(A.p.evaluate(SG),B.p.evaluate(SG)); print('السجل عندهما',u,v,flush=True); ok(u[0]!=v[0] or u[1]==v[1],'المواقف متطابقة عند الجهازين')
    await shot(A.p,'room-A'); await shot(B.p,'room-B'); await check(k,K,ps,s,'الأولى')
    # ينقطع سعد وهو حامل: ترجع كرتونته للأرض
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']
    for x in ps: await x.p.wait_for_function(READY,timeout=40000); await x.p.evaluate(PILOT,1)
    await B.p.wait_for_function(f"(R=>R&&R.now()>4000&&R.st.carry['{ib}']>=0)(Core.list.lift.ui.eng)",timeout=40000,polling=50); await A.p.wait_for_function(f"Core.list.lift.ui.eng.st.carry['{ib}']>=0",timeout=5000,polling=30); await B.c.close(); await A.p.wait_for_function(f"(R=>!R||R.st.carry['{ib}']<0)(Core.list.lift.ui.eng)",timeout=15000); e=await A.p.evaluate("Core.list.lift.ui.eng.st.ev.slice(-6)"); ev=await A.p.evaluate(f"Core.list.lift.ui.eng.st.ev.filter(e=>e.to==='{ib}'||e.id==='{ib}').slice(-2)"); print('بعد الانقطاع',ev,flush=True); ok(ev[-1]['q'] in(2,3),'كرتونة المنقطع رجعت للأرض')
    await check(k,K,[A],s,'الثانية',3); await A.c.close()
async def full(b):
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await begin(k,[A],G,3); await A.p.wait_for_function(READY,timeout=40000); await A.p.evaluate(PILOT,1); T=None
    for t in (5000,15000,20500,30000): await A.p.wait_for_function(f"!Core.list.{G}.ui.eng||Core.list.{G}.ui.eng.now()>{t}",timeout=60000); await shot(A.p,f'full{t}')
    await until(k,lambda s:s['ph']=='show',60); await A.p.wait_for_timeout(2600); await shot(A.p,'full-show'); await A.p.set_viewport_size({'width':375,'height':600}); await A.p.wait_for_timeout(200); await shot(A.p,'full-show-small'); await A.p.set_viewport_size({'width':300,'height':430})
    s=await until(k,lambda s:s['ph']=='play' and s['r']==1,40); T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await T.p.wait_for_function(f"Core.list.{G}.ui.cur",timeout=40000)
    await A.p.evaluate(PILOT,1)
    for i in range(4): await T.p.wait_for_timeout(3500); await shot(T.p,f'tv{i}')
    await until(k,lambda s:s['ph']=='show',60); await T.p.wait_for_timeout(2600); await shot(T.p,'tv-show'); await T.c.close(); await A.c.close()
async def odd(b):
    for tag,js,rm in(('nogl',"HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)",'no-preference'),('still',None,'reduce')):
        p=await start(b,375,600,tag,js,reduced_motion=rm); await p.wait_for_timeout(2500); await shot(p,tag+'-demo'); await p.click('#sk'); await p.wait_for_selector('#dots'); await p.wait_for_timeout(6500); await shot(p,tag); await p.wait_for_selector('.res',timeout=70000); print(tag,(await p.inner_text('.res')).replace('\n',' | ')); ok(True,tag+' تنتهي الجولة بلا تعليق'); await p.context.close()
async def main():
    what=sys.argv[1] if len(sys.argv)>1 else 'solo'
    async with async_playwright() as pw:
        b=await launch(pw)
        if what=='demo': await demo(b,390,760,'big')
        if what=='solo': await solo(b,390,760,'big')
        if what=='small': await solo(b,375,600,'small')
        if what=='idle': await solo(b,390,760,'idle',0)
        if what=='full': await full(b)
        if what=='room': await rooms(b)
        if what=='odd': await odd(b)
        await b.close()
    lost=[e for e in errs if 'permission_denied' in e and '/w/' in e]; print('سباقات على رقم في السجل (رفض مقصود):',len(lost)); errs[:]=[e for e in errs if 'ReadPixels' not in e and e not in lost]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
