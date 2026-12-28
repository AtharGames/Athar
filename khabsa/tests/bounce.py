"""الكرات المرتدة: /tmp/slot.sh python3 tests/bounce.py [demo|solo|small|full|room|odd]  الصور في /tmp/bounce"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
G='bounce'; OUT='/tmp/'+G; os.makedirs(OUT,exist_ok=True); URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only='+G
READY=f"Core.list.{G}.ui.cur&&Core.list.{G}.ui.eng"
# طيار يلعب بلمس حقيقي على العصا، ويفكر كما يفكر الآلي. mode: 1 يراوغ، 0 واقف
PILOT='''(mode)=>{ if(window.__p)clearInterval(window.__p); let down=false; const m={}; const T=Core.list.bounce.T,U=Core.list.bounce.ui,ev=(f,t,x,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:x,clientY:y,bubbles:true}));
 window.__p=setInterval(()=>{ const R=U.eng,f=document.querySelector('.field'); if(!R||!R.B||!f||R.B.out||!mode){down=false;return;} const t=R.now(); if(t<300)return; m.sk=1; m.zz=1e9; const i=T.think(R.B,R.P,t,m,R.here().filter(q=>q!==__me()&&!R.act(q).f).map(R.where)); const r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.75;
  if(!i.x&&!i.y){ if(down){ev(f,'pointerup',cx,cy);down=false;} return; } if(!down){ev(f,'pointerdown',cx,cy);down=true;} ev(f,'pointermove',cx+i.x*46,cy+i.y*46); },90); window.__me=()=>localStorage.getItem('khabsa-id'); }'''
INFO="(()=>{const U=Core.list.bounce.ui,R=U.eng; if(!R||!U.cur)return null; const B=R.B; return {t:Math.round(R.now()),x:B&&B.x,z:B&&B.z,h:B&&B.h.length,out:B&&B.out,n:R.P.B.filter(b=>R.now()>=b.at).length,fr:U.cur.S.renderer.info.render.frame,calls:U.cur.S.renderer.info.render.calls}})()"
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
async def solo(b,w,h,tag,mode=1,times=(600,3400,9000,15000,20000)):
    p=await start(b,w,h,tag); await p.click('#sk'); await p.wait_for_function(READY,timeout=30000); await p.evaluate(PILOT,mode); todo=list(times); hs=0; f0=await p.evaluate(INFO); fly=None
    while True:
        x=await p.evaluate(INFO)
        if not x: break
        if todo and x['t']>=todo[0]: await shot(p,f'{tag}-t{todo.pop(0)}')
        if x['h'] and x['h']>hs: hs=x['h']; await p.wait_for_timeout(150); await shot(p,f'{tag}-hit{hs}'); print(tag,'ضربة',x,flush=True)
        if x['out'] and fly is None: fly=time.time(); print(tag,'نتيجتي',x['out'],flush=True)
        if fly and fly>0 and time.time()-fly>.9: await shot(p,f'{tag}-fly'); fly=-time.time()
        if fly and fly<0 and time.time()+fly>2: await shot(p,f'{tag}-float'); fly=0
        f1=x; await p.wait_for_timeout(110)
    print(tag,'إطارات في الثانية',round((f1['fr']-f0['fr'])/((f1['t']-f0['t'])/1000),1),'نداءات',f1['calls'],flush=True)
    ov=await p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]"); ok(max(ov)<=0,f'{tag}: لا تمرير {ov}')
    await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(1900); await shot(p,f'{tag}-show'); print(tag,(await p.inner_text('.res')).replace('\n',' | '),flush=True); await p.context.close()
async def check(k,K,ps,n,N=4):
    await until(k,lambda s:s['k']!=K or s['ph']!='play',60); s=await until(k,lambda s:s.get('res'),5); a=db(f"{k}/a/{K}"); r=s['res']; f={i:v['f'] for i,v in a.items() if 'f' in v}; print(n,'النتيجة',json.dumps(f),json.dumps(r),'المدة',flush=True)
    o=r['ord'].split(','); ok(len(f)==N,f'{n}: كل لاعب كتب نتيجته ({len(f)})'); ok(r['ok'][o[0]]==1 and r['gain'][o[0]]==5,f'{n}: الأول ناجح وأخذ 5'); ok(sum(r['ok'].values())>=1 and all(f[i]['o'] or not any(f[j]['o'] for j in o[o.index(i):]) for i in f),f'{n}: الصامد قبل من طار')
    ok(all(len(a[i].get('s',{}))==f[i]['d'] if f[i]['d']<9 else True for i in f),f'{n}: عدد الضربات المكتوبة يطابق النتيجة')
    await asyncio.sleep(1.6); t=[await x.p.inner_text('.res') if await x.p.query_selector('.res') else '' for x in ps]; ok(len(set(t))==1 and t[0],f'{n}: لوحة النتيجة متطابقة'); return s
async def rooms(b):
    k,ps=await room(b,['محمد','سعد']); A,B=ps; ia,ib=await A.id(),await B.id()
    for x in ps: await x.p.set_viewport_size({'width':300,'height':460})
    for i in range(2): await A.p.click('#bot'); await asyncio.sleep(.6)
    s=await begin(k,ps,G,5); K=s['k']
    for x in ps: await x.p.wait_for_function(READY,timeout=40000); await x.p.evaluate(PILOT,1)
    PB="Core.list.bounce.ui.eng.P.B.map(b=>[b.X[2300],b.Z[2300]])"; q=[await x.p.evaluate(PB) for x in ps]; ok(q[0]==q[1],'مسار الكرات متطابق في المتصفحين حتى آخر الجولة')
    w0=time.time(); n0=json.dumps(db(f'{k}/a/{K}'))
    await B.p.wait_for_function("Core.list.bounce.ui.eng.now()>4500",timeout=30000); b0=await B.p.evaluate(INFO); await B.p.reload(); await B.p.wait_for_timeout(300); await B.p.wait_for_function(READY,timeout=40000); b1=await B.p.evaluate(INFO); print('قبل التحديث',b0,'بعده',b1,flush=True)
    ok(b1['h']>=b0['h'] and abs(b0['x']-b1['x'])+abs(b0['z']-b1['z'])<3.5,'رجع سعد لمكانه وقواقعه'); await B.p.evaluate(PILOT,1)
    # مواضع الناس كما يراها الجهازان
    await asyncio.sleep(1.5); WH="(i=>{const R=Core.list.bounce.ui.eng;return R?[R.where(i).x,R.where(i).z,R.hitsOf(i).length]:null})"; u=await A.p.evaluate(WH+f"('{ib}')"); v=await B.p.evaluate(WH+f"('{ib}')"); print('سعد عند محمد',u,'وعند نفسه',v,flush=True)
    await shot(A.p,'room-A'); await shot(B.p,'room-B'); await check(k,K,ps,'الأولى')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']
    for x in ps: await x.p.wait_for_function(READY,timeout=40000)
    await A.p.evaluate(PILOT,0); await B.p.evaluate(PILOT,1); await check(k,K,ps,'الثانية')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await A.p.wait_for_function(READY,timeout=40000); await A.p.evaluate(PILOT,1); await B.c.close(); s2=await until(k,lambda s:s['ph']=='show',70); r=s2['res']; o=r['ord'].split(','); print('غاب سعد',r,(s2['t0']-s['t0'])/1000); ok(len(o)==4 and r['ok'][o[0]]==1 and o[0]!=ib,'غياب لاعب لا يعطل الجولة ولا يفوز الغائب')
    await A.c.close()
async def full(b):
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await begin(k,[A],G,3); await A.p.wait_for_function(READY,timeout=40000); await A.p.evaluate(PILOT,1); T=None
    for t in (5000,12000,17000): await A.p.wait_for_function(f"!Core.list.{G}.ui.eng||Core.list.{G}.ui.eng.now()>{t}",timeout=60000); await shot(A.p,f'full{t}')
    await until(k,lambda s:s['ph']=='show',60); await A.p.wait_for_timeout(2600); await shot(A.p,'full-show'); await A.p.set_viewport_size({'width':375,'height':600}); await A.p.wait_for_timeout(200); await shot(A.p,'full-show-small'); await A.p.set_viewport_size({'width':300,'height':430})
    s=await until(k,lambda s:s['ph']=='play' and s['r']==1,40); T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await T.p.wait_for_function(f"Core.list.{G}.ui.cur",timeout=40000)
    await A.p.evaluate(PILOT,1)
    for i in range(3): await T.p.wait_for_timeout(3500); await shot(T.p,f'tv{i}')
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
    errs[:]=[e for e in errs if 'ReadPixels' not in e]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
