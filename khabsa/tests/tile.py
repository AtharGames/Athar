"""البلاطة الآمنة: python3 tests/tile.py [solo|small|demo|room]  الصور في /tmp/tile"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT='/tmp/tile'; os.makedirs(OUT,exist_ok=True)
URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=tile'
# طيار آلي يلعب باللمس الحقيقي: يسحب العصا نحو أقرب بلاطة آمنة. skill: من أي موجة يبدأ يتجاهل
PILOT='''(stopAt)=>{ if(window.__p)clearInterval(window.__p); let down=false; window.__log=[];
 const T=Core.list.tile.T, ev=(f,t,x,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:x,clientY:y,bubbles:true}));
 window.__p=setInterval(()=>{ const U=Core.list.tile.ui,B=U.me,f=document.querySelector('.field'),V=U.cur; if(!B||!V||B.out||!f){down=false;return;}
  const P=V.plan,t=B.t,w=P.W.find(q=>t>=q.t0+350&&t<q.drop); const r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.7;
  let dx=0,dz=0; if(w&&w.i<stopAt){const k=w.safe.slice().sort((a,b)=>Math.hypot(T.TX(a)-B.x,T.TZ(a)-B.z)-Math.hypot(T.TX(b)-B.x,T.TZ(b)-B.z))[0]; dx=T.TX(k)-B.x; dz=T.TZ(k)-B.z;}
  const l=Math.hypot(dx,dz); if(l<.5){ if(down){ev(f,'pointerup',cx,cy);down=false;} return; }
  const m=Math.min(46,l*30); if(!down){ev(f,'pointerdown',cx,cy);down=true;window.__d=performance.now();} ev(f,'pointermove',cx+dx/l*m,cy+dz/l*m); },40); }'''
async def shot(p,n): await p.screenshot(path=f'{OUT}/{n}.png')
async def solo(b,w,h,tag,stop=99,rounds=1):
    P1=await new(b,'محمد',w,h); p=await P1.c.new_page(); P1.p=p
    p.on('pageerror',lambda e: errs.append(tag+' '+str(e))); p.on('console',lambda m: errs.append(tag+' '+m.text) if m.type in('error','warning') else None)
    await p.goto(URL); await p.wait_for_timeout(500); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk')
    if stop is None:
        for i in range(9): await p.wait_for_timeout(1000); await shot(p,f'{tag}-demo{i}')
        return await P1.c.close()
    await p.click('#sk'); await p.wait_for_selector('#dots',timeout=15000)
    for r in range(rounds):
        await p.wait_for_function("Core.list.tile.ui.cur",timeout=20000); await p.evaluate(PILOT,stop); await shot(p,f'{tag}-r{r}-intro')
        last=-1; t0=time.time(); seen=set()
        while time.time()-t0<60:
            x=await p.evaluate("(()=>{const U=Core.list.tile.ui,B=U.me,V=U.cur; if(!V||!B)return null; const w=V.plan.W.find(q=>B.t>=q.t0&&B.t<q.back); return {t:B.t,out:B.out,w:w&&w.i,h:w&&B.t>=w.drop,l:w&&w.drop-B.t,dots:document.querySelectorAll('#dots .ok').length}})()")
            if not x: break
            for k,c in ((f"w{x['w']}",x['w'] is not None and not x['h'] and x['l']<1800),(f"w{x['w']}-hole",x['w'] is not None and x['h']),('out',bool(x['out']))):
                if c and k not in seen: seen.add(k); await shot(p,f'{tag}-r{r}-{k}'); 
            if x['out'] and not x['out']['o'] and 'box' not in seen and last>0 and time.time()-last>2.2: seen.add('box'); await shot(p,f'{tag}-r{r}-box')
            if x['out'] and last<0: last=time.time(); print(tag,'نتيجتي',x['out'],flush=True)
            await p.wait_for_timeout(120)
        ov=await p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]"); 
        await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(1800); await shot(p,f'{tag}-r{r}-show'); print(tag,(await p.inner_text('.res')).replace('\n',' | '),flush=True)
        if r+1<rounds: await p.wait_for_selector('#dots',timeout=40000)
    await P1.c.close()
async def look(b,w,h,tag):
    P1=await new(b,'محمد',w,h); p=await P1.c.new_page(); p.on('pageerror',lambda e: errs.append(tag+' '+str(e)))
    await p.goto(URL); await p.wait_for_timeout(400); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.click('#sk'); await p.wait_for_function("Core.list.tile.ui.cur",timeout=20000); await p.wait_for_timeout(1900); await shot(p,tag+'-0')
    await p.wait_for_timeout(2200); await shot(p,tag+'-1'); await p.wait_for_function("(U=>U.cur&&U.cur.now()>U.cur.plan.W[0].drop+450)(Core.list.tile.ui)"); await shot(p,tag+'-2'); await p.wait_for_timeout(3500); await shot(p,tag+'-3'); await P1.c.close()
CH='''(id)=>{ if(window.__p)clearInterval(window.__p); const ev=(f,t,x,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:x,clientY:y,bubbles:true})); let down=false;
 window.__p=setInterval(()=>{const U=Core.list.tile.ui,B=U.me,V=U.cur,f=document.querySelector('.field'); if(!V||!V.H[id]||!B||B.out)return; const g=V.H[id].g.position,dx=g.x-B.x,dz=g.z-B.z,l=Math.hypot(dx,dz)||1,r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.7; if(!down){ev(f,'pointerdown',cx,cy);down=true;} ev(f,'pointermove',cx+dx/l*46,cy+dz/l*46);},40); }'''
STOP='''()=>{clearInterval(window.__p);const f=document.querySelector('.field');if(f)f.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,isPrimary:true,clientX:0,clientY:0,bubbles:true}))}'''
ME="(()=>{const B=Core.list.tile.ui.me;return B&&{x:B.x,z:B.z,t:B.t,out:B.out}})()"
SEEN="(()=>{const V=Core.list.tile.ui.cur;return V&&Object.fromEntries(Object.entries(V.H).map(([i,h])=>[i,h.u>=0]))})()"
REC="""(()=>{ setInterval(()=>{ try{ const U=window.Core&&Core.list.tile.ui,V=U&&U.cur; if(!V||!window.__k)return; const k=__k(); if(!k)return; const r=JSON.parse(sessionStorage.rec||'{}'),o=r[k]||(r[k]={fr:0});
 o.seen=Object.fromEntries(Object.entries(V.H).map(([i,h])=>[i,h.u>=0])); o.t=Math.round(V.now()); o.me=U.me&&U.me.out; o.fr=V.S.time/(V.now()/1000); sessionStorage.rec=JSON.stringify(r);}catch(e){} },150);
 window.__k=()=>{const P=Core.list.tile.ui.cur&&Core.list.tile.ui.cur.plan; return P&&P.W[0].g.join('')+P.W[0].want}; })()"""
async def rooms(b):
    """سيناريو كامل بلاعبين حقيقيين وآليين. الشاشة صغيرة حتى يلحق المعالج. النتائج تُقارن بعد انتهاء الجولة من سجل كل صفحة"""
    ps=[]
    for n in('محمد','سعد'): x=await new(b,n,300,430); await x.c.add_init_script(REC); ps.append(x)
    A,B=ps; await A.open(); await A.p.click('#mk'); await A.who(); await A.p.wait_for_selector('.ticket'); k=await A.p.evaluate("localStorage.getItem('khabsa-seat')")
    await B.open('&g='+k); await B.who(); await B.p.wait_for_selector('.ticket'); ia,ib=await A.id(),await B.id()
    for i in range(2): await A.p.click('#bot'); await asyncio.sleep(.6)
    s=await begin(k,ps,'tile',5); K=s['k']; ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    for x in ps: await x.p.wait_for_function("Core.list.tile.ui.me&&Core.list.tile.ui.cur",timeout=30000)
    pos=lambda x: x.p.evaluate(ME)
    a0=await pos(A); await B.p.evaluate(CH,ia); a1=a0; t0=time.time()
    while time.time()-t0<4 and ((a0['x']-a1['x'])**2+(a0['z']-a1['z'])**2)**.5<.8: await asyncio.sleep(.2); a1=await pos(A)
    await B.p.evaluate(STOP); d=((a0['x']-a1['x'])**2+(a0['z']-a1['z'])**2)**.5; ok(d>.6,f'سعد دفع محمدًا الواقف {d:.1f} وحدة (عند {a1["t"]:.0f})')
    for x in ps: await x.p.evaluate(PILOT,99)
    await B.p.wait_for_function("(U=>U.cur&&U.cur.now()>U.cur.plan.W[0].back+300)(Core.list.tile.ui)",timeout=30000); b0=await pos(B); await B.p.reload(); await B.p.wait_for_timeout(300)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function("Core.list.tile.ui.cur&&Core.list.tile.ui.me",timeout=30000); b1=await pos(B); now=await B.p.evaluate("Core.list.tile.ui.cur.now()"); print('قبل التحديث',b0,'بعده',b1,'الآن',now,'الجولة',st(k)['k'],flush=True)
    ok(st(k)['k']==K and (bool(b1['out'])==bool(b0['out']) or b1['out']) and (b1['out'] or abs(b0['x']-b1['x'])+abs(b0['z']-b1['z'])<2.5),'رجع سعد لمكانه وحاله بعد تحديث الصفحة'); await B.p.evaluate(PILOT,99)
    async def check(K,n):
        s2=await until(k,lambda s:s['ph']!='play' or s['k']!=K,70); s2=await until(k,lambda s:s.get('res') and s['ph'] in('show','board'),5); a=db(f"{k}/a/{K}"); r=s2['res']; f={i:v['f'] for i,v in a.items() if 'f' in v}; print('النتيجة',f,r)
        ok(len(f)==4,f'{n}: كل لاعب كتب نتيجته'); o=r['ord'].split(','); ok(r['ok'][o[0]]==1 and r['gain'][o[0]]==5,f'{n}: الأول ناجح وأخذ 5'); ok(all(f[i]['n']==r['n'][i] for i in f),f'{n}: الموجات مطابقة')
        ok(all(r['ok'][i] for i in f if f[i]['o']) and any(1 for i in f),f'{n}: كل من صمد ناجح')
        real={i:not f[i]['o'] for i in f}
        for x in ps:
            rec=list(json.loads(await x.p.evaluate("sessionStorage.rec")).values())[-1]; ok(rec['seen']==real,f'{n}: شاشة {x.name} عرضت السقوط نفسه (سرعة {rec["fr"]:.2f})') if rec['seen']==real else ok(False,f'{n}: {x.name} رأى {rec["seen"]} والحقيقة {real}')
        t=[await x.p.inner_text('.res') for x in ps] if st(k)['ph']=='show' else [1,1]; ok(t[0]==t[1],f'{n}: لوحة النتيجة متطابقة'); return r
    await check(K,'الأولى')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']
    for x in ps: await x.p.wait_for_function("Core.list.tile.ui.me&&Core.list.tile.ui.cur",timeout=30000)
    await A.p.evaluate(PILOT,1); await B.p.evaluate(PILOT,99); await check(K,'الثانية'); w=(st(k)['t0']-s['t0'])/1000; print('مدة الثانية',w)
    # كاتب m: كم كتابة في الثانية؟ وآخر جولة: انقطاع لاعب
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await A.p.wait_for_function("Core.list.tile.ui.me&&Core.list.tile.ui.cur",timeout=30000); await A.p.evaluate(PILOT,99); await B.p.close(); ps[:]=[A]
    s2=await until(k,lambda s:s['ph']=='show',70); r=s2['res']; print('غاب سعد',r,(s2['t0']-s['t0'])/1000); ok(len(r['ord'].split(','))==4 and r['ok'][r['ord'].split(',')[0]]==1 and r['ord'].split(',')[0]!=ib,'غياب لاعب لا يعطل الجولة ولا يفوز الغائب')
    await A.c.close()
async def full(b):
    """ثمانية لاعبين، وشاشة العرض"""
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await begin(k,[A],'tile',3); await A.p.wait_for_function("Core.list.tile.ui.me&&Core.list.tile.ui.cur",timeout=30000); await A.p.evaluate(PILOT,99)
    for i in range(3): await A.p.wait_for_function(f"(U=>!U.cur||U.cur.now()>U.cur.plan.W[{i}].drop-700)(Core.list.tile.ui)",timeout=30000); await shot(A.p,f'full{i}')
    print('نداءات الرسم',await A.p.evaluate("(r=>[r.calls,r.triangles])(Core.list.tile.ui.cur.S.renderer.info.render)")); await shot(A.p,'full3'); await until(k,lambda s:s['ph']=='show',60); await A.p.wait_for_timeout(2600); await shot(A.p,'full-show'); await A.p.set_viewport_size({'width':375,'height':600}); await shot(A.p,'full-show-small')
    s=await until(k,lambda s:s['ph']=='play' and s['r']==1,40); await A.p.goto('about:blank'); T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await T.p.wait_for_function("Core.list.tile.ui.cur",timeout=30000); await T.p.wait_for_timeout(3000); await shot(T.p,'tv'); await T.c.close(); await A.c.close()
async def odd(b):
    """بلا 3D، ومع تقليل الحركة، والقواعد"""
    for tag,js,rm in(('nogl',"HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)",'no-preference'),('still','1','reduce')):
        c=await b.new_context(viewport={'width':375,'height':600},has_touch=True,reduced_motion=rm); p=await c.new_page(); await p.add_init_script(js); p.on('pageerror',lambda e: errs.append(tag+' '+str(e)))
        await p.goto(URL); await p.wait_for_timeout(500); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk'); await p.wait_for_timeout(2500); await shot(p,tag+'-demo'); await p.click('#sk'); await p.wait_for_selector('#dots')
        await p.wait_for_timeout(4000); await shot(p,tag); await p.wait_for_selector('.res',timeout=60000); print(tag,(await p.inner_text('.res')).replace('\n',' | ')); ok(True,tag+' تنتهي الجولة بلا تعليق'); await c.close()
async def main():
    what=sys.argv[1] if len(sys.argv)>1 else 'solo'
    async with async_playwright() as pw:
        b=await launch(pw)
        if what=='solo': await solo(b,390,760,'big',99,1)
        if what=='lose': await solo(b,390,760,'lose',2,1)
        if what=='small': await solo(b,375,600,'small',3,1)
        if what=='look':
            for w,h,g in((390,760,'lookA'),(375,600,'lookB')): await look(b,w,h,g)
        if what=='tap':
            P1=await new(b,'محمد',300,430); p=await P1.c.new_page(); await p.goto(URL); await p.wait_for_timeout(400); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.click('#sk'); await p.wait_for_function("Core.list.tile.ui.cur&&Core.list.tile.ui.cur.now()>300",timeout=20000)
            a=await p.evaluate(ME); await p.touchscreen.tap(150,250); await p.wait_for_timeout(700); c=await p.evaluate(ME); ok(abs(a['x']-c['x'])+abs(a['z']-c['z'])>1.5,f'النقرة السريعة تندفع {a["z"]:.1f} ← {c["z"]:.1f}'); await p.keyboard.down('ArrowLeft'); await p.wait_for_timeout(600); await p.keyboard.up('ArrowLeft'); d=await p.evaluate(ME); ok(d['x']<c['x']-1.5,'السهم الأيسر يحرك يسارًا')
            box=await p.evaluate("(()=>{const r=document.querySelector('#app');return [document.documentElement.scrollWidth-innerWidth]})()"); await p.set_viewport_size({'width':375,'height':600}); await p.wait_for_timeout(300); o=await p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]"); ok(max(o)<=0,f'لا تمرير على 375×600 {o}'); await P1.c.close()
        if what=='full': await full(b)
        if what=='odd': await odd(b)
        if what=='room': await rooms(b)
        if what=='demo': await solo(b,390,760,'demo',None)
        await b.close()
    errs[:]=[e for e in errs if 'ReadPixels' not in e]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
