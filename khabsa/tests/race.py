"""سباق العقبات: python3 tests/race.py [look|small|solo|idle|demo|touch|room|tv|odd]  الصور في /tmp/race"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT='/tmp/race'; os.makedirs(OUT,exist_ok=True)
URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=race'
# طيار آلي باللمس الحقيقي: يفكر بدالة اللعبة نفسها ثم يسحب وينقر
PILOT='''()=>{ if(window.__p)clearInterval(window.__p); const T=Core.list.race.T, ev=(f,t,x,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:x,clientY:y,bubbles:true})); let down=false,cx=0;
 window.__p=setInterval(()=>{ const U=Core.list.race.ui,B=U.me,I=U.inp,f=document.querySelector('.field'); if(!B||!U.cur||B.out||!f||B.t<T.START||B.s||B.j){return;} const r=f.getBoundingClientRect(),y=r.top+r.height*.6,p=T.think(B,U.cur.C,B.t,{err:60}); if(!p)return;
  if(p.jd===0){ if(down){ev(f,'pointerup',cx,y);down=false;} cx=r.left+r.width/2; ev(f,'pointerdown',cx,y); ev(f,'pointerup',cx,y); return; }
  const d=(p.tx-I.tx)*r.width/9.6; if(Math.abs(d)<3){ if(p.slow!==I.slow&&down) ev(f,'pointermove',cx,y+(p.slow?60:0)); return; } if(!down){cx=r.left+r.width/2;ev(f,'pointerdown',cx,y);down=true;} cx+=d; ev(f,'pointermove',cx,y+(p.slow?60:0)); },90); }'''
UP="Core.list.race.ui.cur"
ST="(()=>{const U=Core.list.race.ui,B=U.me,V=U.cur; if(!V)return null; const t=V.now(); return {t,y:B&&B.y,x:B&&B.x,s:B&&B.s,c:B&&B.c,hits:B&&B.hits,out:B&&B.out,k:V.C.order,fr:V.S.time/(t/1000)}})()"
async def shot(p,n): await p.screenshot(path=f'{OUT}/{n}.png')
def watch(p,tag): p.on('pageerror',lambda e: errs.append(tag+' '+str(e))); p.on('console',lambda m: errs.append(tag+' '+m.text) if m.type in('error','warning') else None)
async def start(b,w,h,tag,js=None,rm='no-preference',skip=True):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion=rm); p=await c.new_page(); watch(p,tag)
    if js: await p.add_init_script(js)
    await p.goto(URL); await p.wait_for_timeout(500); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk')
    if skip: await p.evaluate("document.querySelector('#sk').click()"); await p.wait_for_selector('#dots',timeout=15000)
    return c,p
async def solo(b,w,h,tag,pilot=True,shots=True):
    c,p=await start(b,w,h,tag); await p.wait_for_function(UP,timeout=30000); 
    if pilot: await p.evaluate(PILOT)
    await p.wait_for_timeout(300); seen={}; await shot(p,f'{tag}-intro'); t0=time.time(); pr=0; st0=0
    while time.time()-t0<70:
        x=await p.evaluate(ST)
        if not x: break
        if shots and x['y'] is not None:
            k=x['k'][x['c']-1] if x['c'] else 'start'; n=seen.get(k,0); sub=(x['y']-9)%20
            if (k=='start' and n<1 and x['t']>2300) or (k!='start' and n<2 and sub>(2 if n==0 else 9)): seen[k]=n+1; await shot(p,f'{tag}-{k}{n}')
            if x['s'] and st0<4: st0+=1; await shot(p,f'{tag}-hit{st0}')
        if x['out'] and not pr: pr=1; print(tag,'نتيجتي',x['out'],'ضربات',x['hits'],'سرعة',round(x['fr'],2),flush=True); await p.wait_for_timeout(700); await shot(p,f'{tag}-fin')
        await p.wait_for_timeout(60)
    print(tag,'النهاية',x and x['y'])
    await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(1800); await shot(p,f'{tag}-show'); print(tag,(await p.inner_text('.res')).replace('\n',' | '),flush=True); await c.close()
async def rooms(b):
    k,ps=await room(b,['محمد','سعد']); A,B=ps; ia,ib=await A.id(),await B.id()
    for x in ps: await x.p.set_viewport_size({'width':300,'height':430})
    for i in range(2): await A.p.click('#bot'); await asyncio.sleep(.6)
    s=await begin(k,ps,'race',3); K=s['k']; ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    async def go(x): await x.p.wait_for_function(UP,timeout=30000); await x.p.evaluate(PILOT)
    async def check(K,n):
        s2=await until(k,lambda s:s['ph']!='play' or s['k']!=K,80); s2=await until(k,lambda s:s.get('res') and s['ph'] in('show','board'),5); a=db(f"{k}/a/{K}"); r=s2['res']; f={i:v.get('f') for i,v in a.items()}; print(n,json.dumps(f),r,flush=True); o=r['ord'].split(',')
        ok(len(f)==4 and all(f.values()),f'{n}: كل لاعب له نتيجة'); ok(r['ok'][o[0]]==1 and r['gain'][o[0]]>=5,f'{n}: الأول أخذ أعلى النقاط'); fin=[f[i]['t'] for i in o if f[i]['o']]; ok(fin==sorted(fin) and [f[i]['o'] for i in o]==sorted([f[i]['o'] for i in o],reverse=True),f'{n}: الترتيب بالوقت ثم المسافة')
        if st(k)['ph']=='show': t=[await x.p.inner_text('.res') for x in ps]; ok(t[0]==t[1],f'{n}: لوحة النتيجة متطابقة')
    for x in ps: await go(x)
    async def pos(x): return await x.p.evaluate("(()=>{const U=Core.list.race.ui,V=U.cur;if(!V)return null;const o={t:V.now()};Object.entries(V.H).forEach(([i,h])=>{o[i]=[+h.x.toFixed(2),+h.y.toFixed(2)]});return o})()")
    far=[]; 
    for _ in range(14):
        x,y=await asyncio.gather(pos(A),pos(B)); 
        if x and y and ia in x and ia in y: far.append(abs(x[ia][1]-y[ia][1]))
        await asyncio.sleep(.6)
    far.sort(); print('بُعد موضع محمد بين الشاشتين (الوسيط)',far[len(far)//2] if far else None); ok(far and far[len(far)//2]<6,'الشاشتان تعرضان محمدًا في الموضع نفسه تقريبًا')
    b0=await B.p.evaluate(ST); await B.p.goto('about:blank'); await asyncio.sleep(.8); my=db(f'{k}/a/{K}/{ib}/m/y'); await B.p.goto(BASE+'&g='+k); await B.p.wait_for_timeout(300); tl=await B.p.evaluate("(U=>U.cur?U.cur.now():0)(Core.list.race.ui)") or (time.time()*1000-st(k)['t0'])
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(UP,timeout=30000); b1=await B.p.evaluate(ST); print('قبل',b0['y'],'بعد',b1['y'],flush=True); ok(st(k)['k']==K and my-4<=b1['y']<=my+7.4*(b1['t']-tl)/1000+1,f'رجع سعد لموضعه المكتوب {my} بعد التحديث وأكمل منه'); await go(B); await check(K,'الأولى')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await go(A); await B.p.wait_for_function(UP,timeout=30000); await check(K,'الثانية (سعد واقف بلا لمس)')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await go(A); await A.p.wait_for_timeout(4000); await B.p.close(); s2=await until(k,lambda s:s['ph']=='show',80); r=s2['res']; print('غاب سعد',r); ok(r['ord'].split(',')[-1]==ib and r['ok'][ib]==0,'الغائب أخير ولا يعطل الجولة'); await A.c.close()
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await begin(k,[A],'race',3); await A.p.set_viewport_size({'width':300,'height':430}); T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await T.p.wait_for_function(UP,timeout=30000); await A.p.wait_for_function(UP,timeout=30000); await A.p.evaluate(PILOT)
    for i in range(5): await T.p.wait_for_timeout(4500); await shot(T.p,f'tv{i}')
    await A.p.set_viewport_size({'width':375,'height':600}); await T.p.wait_for_selector('.res',timeout=60000); await T.p.wait_for_timeout(2500); await shot(T.p,'tv-show'); await shot(A.p,'show8'); ov=await A.p.evaluate("document.documentElement.scrollHeight-innerHeight"); ok(ov<=0,f'لوحة ثمانية بلا تمرير على 375×600 ({ov})'); await T.c.close(); await A.c.close()
async def main():
    what=sys.argv[1] if len(sys.argv)>1 else 'look'
    async with async_playwright() as pw:
        b=await launch(pw)
        if what=='look': await solo(b,390,760,'big')
        if what=='small': await solo(b,375,600,'small')
        if what=='solo': await solo(b,300,430,'s',True,False)
        if what=='idle': await solo(b,300,430,'idle',False,False)
        if what=='demo':
            c,p=await start(b,390,760,'demo',skip=False)
            for i in range(20): await p.wait_for_timeout(280); await shot(p,f'demo{i:02d}')
            await c.close()
        if what=='touch':
            c,p=await start(b,375,600,'touch'); await p.wait_for_function("Core.list.race.ui.cur&&Core.list.race.ui.cur.now()>3300",timeout=30000); ov=await p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]"); ok(max(ov)<=0,f'لا تمرير على 375×600 {ov}'); G=lambda: p.evaluate("(({x,y,j,h},i)=>({x,y,j,h,tx:i.tx,slow:i.slow}))(Core.list.race.ui.me,Core.list.race.ui.inp)"); r=await p.evaluate("(r=>[r.left+r.width/2,r.top+r.height*.6])(document.querySelector('.field').getBoundingClientRect())")
            a=await G(); await p.mouse.move(*r); await p.mouse.down(); D=-1 if a['x']>0 else 1; await p.mouse.move(r[0]+70*D,r[1],steps=4); await p.wait_for_timeout(350); d=await G(); ok((d['x']-a['x'])*D>1,f"السحب يحرّك مع الإصبع {a['x']:.1f} ← {d['x']:.1f}"); await p.mouse.move(r[0]+70*D,r[1]+60,steps=3); d=await G(); ok(d['slow']==1,'النزول بالإصبع يمهّل'); await p.mouse.up(); d=await G(); ok(d['slow']==0,'رفع الإصبع يرجّع السرعة'); Z="(()=>{const B=Core.list.race.ui.me;B.y=3.2;B.x=0;B.s=B.j=0;B.kx=B.ky=B.vy=0;Core.list.race.ui.inp.tx=0;Core.list.race.ui.inp.slow=1})()"; await p.evaluate(Z)
            await p.touchscreen.tap(*r); j=0
            for _ in range(8): await p.wait_for_timeout(40); j=max(j,(await G())['h'])
            ok(j>.5,f'النقرة تقفز {j:.2f}'); await p.wait_for_timeout(700); await p.evaluate(Z); await p.mouse.move(*r); await p.mouse.down(); await p.mouse.move(r[0],r[1]-60,steps=3); j=0
            for _ in range(16): await p.wait_for_timeout(40); j=max(j,(await G())['h'])
            await p.mouse.up(); ok(j>.5,f'السحبة لفوق تقفز {j:.2f}'); await c.close()
        if what=='room': await rooms(b)
        if what=='tv': await tv(b)
        if what=='odd':
            for tag,js,rm in(('nogl',"HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)",'no-preference'),('still','1','reduce')):
                c,p=await start(b,375,600,tag,js,rm); await p.wait_for_timeout(7000); await shot(p,tag); await p.wait_for_selector('.res',timeout=60000); print(tag,(await p.inner_text('.res')).replace('\n',' | ')); ok(True,tag+' تنتهي الجولة'); await c.close()
        await b.close()
    errs[:]=[e for e in errs if 'ReadPixels' not in e and 'permission_denied' not in e.lower()]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
