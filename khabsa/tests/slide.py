"""زحلقة الثلج: python3 tests/slide.py [demo|look|solo|small|room|tv|odd]  الصور في /tmp/shots/slide-*.png"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
G='slide'; OUT='/tmp/shots'; os.makedirs(OUT,exist_ok=True); URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only={G}'
U=f'Core.list.{G}.ui'; READY=f'{U}.cur&&{U}.me'
EV="const ev=(t,x,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:x,clientY:y,bubbles:true}));"
# طيار آلي باللمس: يطارد أقرب لاعب ويبتعد عن الحافة. mode: play يلعب، idle واقف، out ينتحر
PILOT='''(mode)=>{ clearInterval(window.__p); let down=false; const U=Core.list.slide.ui,T=Core.list.slide.T;
 window.__p=setInterval(()=>{ const B=U.me,V=U.cur,f=document.querySelector('.field'); if(!B||!V||B.out||!f||mode==='idle')return; '''+EV+'''
  const r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.7,d=Math.hypot(B.x,B.z); let x=-B.x,z=-B.z;
  if(mode==='out'){x=B.x||1;z=B.z;} else if(d<4.2){ const L=Object.entries(V.H).filter(([i,h])=>h.u<0&&!h.nm===false).map(([i,h])=>h.g.position).filter(p=>p.y>2).sort((a,b)=>Math.hypot(a.x-B.x,a.z-B.z)-Math.hypot(b.x-B.x,b.z-B.z))[0]; if(L){x=L.x-B.x;z=L.z-B.z;} }
  const l=Math.hypot(x,z)||1; if(!down){ev('pointerdown',cx,cy);down=true;} ev('pointermove',cx+x/l*44,cy+z/l*44); },50); }'''
async def shot(p,n): await p.screenshot(path=f'{OUT}/{G}-{n}.png')
def listen(p,tag): p.on('pageerror',lambda e: errs.append(tag+' '+str(e))); p.on('console',lambda m: errs.append(tag+' '+m.text) if m.type in('error','warning') else None)
async def start(b,w,h,tag,js=None,rm='no-preference'):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion=rm); p=await c.new_page(); listen(p,tag)
    if js: await p.add_init_script(js)
    await p.goto(URL); await p.wait_for_timeout(400); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk'); return c,p
ov=lambda p: p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]")
NOW=f"({U}.cur?{U}.cur.now():-1)"
async def demo(b,w=390,h=760,tag='demo'):
    c,p=await start(b,w,h,tag); t0=time.time()
    await p.wait_for_function(f"{U}.cur",timeout=20000)
    for i in range(8): await shot(p,f'{tag}{i}'); await p.wait_for_timeout(700)
    await c.close()
async def look(b):
    for w,h,g in((390,760,'a'),(375,600,'b')):
        c,p=await start(b,w,h,g); await p.click('#sk'); await p.wait_for_function(READY,timeout=20000); await p.wait_for_timeout(900); await shot(p,g+'-intro'); await p.evaluate(PILOT,'play')
        for i,t in enumerate((5200,7600,12500)): await p.wait_for_function(f"{NOW}>{t}||{NOW}<0",timeout=60000); await shot(p,f'{g}-{i}')
        o=await ov(p); ok(max(o)<=0,f'لا تمرير {w}×{h} {o}'); print('رسم',await p.evaluate(f"(r=>[r.calls,r.triangles])({U}.cur.S.renderer.info.render)")); await c.close()
async def solo(b,w,h,tag,mode='play'):
    c,p=await start(b,w,h,tag); await p.click('#sk'); await p.wait_for_function(READY,timeout=20000); await p.evaluate(PILOT,mode); seen=set(); t0=time.time()
    while time.time()-t0<60:
        x=await p.evaluate(f"(()=>{{const B={U}.me,V={U}.cur;if(!B||!V)return null;return {{t:V.now(),out:B.out,x:B.x,z:B.z,left:Object.values(V.H).filter(h=>h.u<0).length}}}})()")
        if not x: break
        k=[('late',x['t']>21000),('out',bool(x['out']) and not x['out']['o']),('win',bool(x['out']) and x['out']['o'])]
        for n,cnd in k:
            if cnd and n not in seen: seen.add(n); await p.wait_for_timeout(350); await shot(p,f'{tag}-{n}'); print(tag,n,x,flush=True)
        if x['out'] and not x['out']['o'] and x['t']-x['out']['t']>3000 and 'ball' not in seen: seen.add('ball'); await shot(p,f'{tag}-ball')
        await p.wait_for_timeout(100)
    await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(2300); await shot(p,f'{tag}-show'); t=(await p.inner_text('.res')).replace('\n',' | '); print(tag,t); ok('+5' in t,tag+': الأول أخذ 5'); await c.close()
CHASE='''(id)=>{ clearInterval(window.__p); let down=false; const U=Core.list.slide.ui; window.__p=setInterval(()=>{ const B=U.me,V=U.cur,f=document.querySelector('.field'); if(!B||!V||B.out||!V.H[id])return; '''+EV+''' const g=V.H[id].g.position,r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.7,x=g.x-B.x,z=g.z-B.z,l=Math.hypot(x,z)||1; if(!down){ev('pointerdown',cx,cy);down=true;} ev('pointermove',cx+x/l*44,cy+z/l*44); },50); }'''
ME=f"(()=>{{const B={U}.me;return B&&{{x:B.x,z:B.z,t:B.t,out:B.out,by:B.by}}}})()"
async def rooms(b):
    ps=[await new(b,n,300,430) for n in('محمد','سعد')]; A,B=ps; await A.open(); await A.p.click('#mk'); await A.who(); await A.p.wait_for_selector('.ticket'); k=await A.p.evaluate("localStorage.getItem('khabsa-seat')")
    await B.open('&g='+k); await B.who(); await B.p.wait_for_selector('.ticket'); ia,ib=await A.id(),await B.id()
    # 1) لاعبان حقيقيان فقط: سعد يطارد محمدًا الواقف حتى يطيح
    s=await begin(k,ps,G,5); K=s['k']
    for x in ps: await x.p.wait_for_function(READY,timeout=30000)
    await A.p.evaluate(PILOT,'idle'); await B.p.evaluate(CHASE,ia); a0=await A.p.evaluate(ME); m=0; hit=None; t0=time.time()
    while time.time()-t0<30:
        a=await A.p.evaluate(ME); 
        if not a: break
        m=max(m,((a['x']-a0['x'])**2+(a['z']-a0['z'])**2)**.5)
        if a['by'] and not hit: hit=a; print('أول صدمة عند محمد',a,flush=True); await shot(A.p,'room-hitA'); await shot(B.p,'room-hitB')
        if a['out']: print('محمد',a['out']); break
        await asyncio.sleep(.15)
    ok(hit and m>1.2,f'صدمة سعد وصلت محمدًا ودفعته {m:.1f} وحدة'); s=await until(k,lambda s:s['ph'] in('show','board'),50); f={i:v.get('f') for i,v in db(f'{k}/a/{K}').items()}; print('مواجهة',f,s['res']); o=s['res']['ord'].split(','); ok(len(f)==2 and all(f.values()),'كلاهما كتب نتيجته'); ok(s['res']['ok'][o[0]]==1 and s['res']['gain'][o[0]]==5,'الأول ناجح')
    # 2) مع آليين وتحديث صفحة في المنتصف
    for i in range(2): db(f'{k}/p/bot0000{i}','PUT',{'n':['طرد','شريط'][i],'av':['20','65'][i],'j':9e12+i,'on':True,'b':True})
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    for x in ps: await x.p.wait_for_function(READY,timeout=30000); await x.p.evaluate(PILOT,'play')
    await B.p.wait_for_function(f"{NOW}>5200",timeout=30000); b0=await B.p.evaluate(ME); await B.p.reload(); await B.p.wait_for_timeout(300)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    if st(k)['k']==K and st(k)['ph']=='play': await B.p.wait_for_function(READY,timeout=30000); b1=await B.p.evaluate(ME); print('قبل',b0,'بعد',b1); ok(bool(b1['out']) or not b0['out'],'رجع سعد في منتصف الجولة'); await B.p.evaluate(PILOT,'play')
    async def outs(x):
        try: return await x.p.evaluate(f"(()=>{{const V={U}.cur;return V&&Object.fromEntries(Object.entries(V.H).map(([i,h])=>[i,h.u>=0]))}})()")
        except Exception: return None
    last=[None,None]
    while True:
        s=st(k)
        if s['ph']!='play' or s['k']!=K: break
        for i,x in enumerate(ps): last[i]=(await outs(x)) or last[i]
        await asyncio.sleep(.25)
    s=await until(k,lambda s:s['ph'] in('show','board'),10); a=db(f'{k}/a/{K}'); f={i:v.get('f') for i,v in a.items()}; r=s['res']; print('النتيجة',f,r); ok(all(f.get(i) for i in s['act'].split(',')),'كل لاعب كتب نتيجته')
    o=r['ord'].split(','); real={i:not f[i]['o'] for i in f}; ok(all(l==real for l in last),f'الشاشتان رأتا السقوط نفسه'); print(last,real); ok(r['ok'][o[0]]==1 and sum(r['ok'].values())==2,'نصف اللاعبين ناجحون'); ok(all(f[o[i]]['t']>=f[o[i+1]]['t'] for i in range(3)),'الترتيب بمدة الصمود')
    await asyncio.sleep(1.8); t=[(await x.p.inner_text('#app')).replace('\n',' | ') for x in ps]; print(t[0][:260]); await shot(A.p,'room-show')
    # 3) انقطاع لاعب
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await A.p.wait_for_function(READY,timeout=30000); await A.p.evaluate(PILOT,'play'); await B.p.close(); t0=time.time(); s=await until(k,lambda s:s['ph']=='show',60); r=s['res']; ok(len(r['ord'].split(','))==4 and r['ord'].split(',')[0]!=ib,f'غياب سعد لا يعطل الجولة ({time.time()-t0:.0f} ث) ولا يفوز'); await A.c.close()
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.4)
    await begin(k,[A],G,3); await A.p.wait_for_function(READY,timeout=30000); await A.p.evaluate(PILOT,'play'); await A.p.wait_for_function(f"{NOW}>4500",timeout=30000); await shot(A.p,'eight'); await until(k,lambda s:s['ph']=='show',60); await A.p.set_viewport_size({'width':375,'height':600}); await A.p.wait_for_timeout(2800); await shot(A.p,'eight-show')
    T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await until(k,lambda s:s['ph']=='play' and s['r']==1,40); await T.p.wait_for_function(U+'.cur',timeout=30000)
    for i,t in enumerate((3500,9500,15500)):
        try: await T.p.wait_for_function(f"{NOW}>{t}",timeout=30000); await shot(T.p,f'tv{i}')
        except Exception as e: print('tv',i,str(e)[:80]); break
    await T.c.close(); await A.c.close()
async def odd(b):
    for tag,js,rm in(('nogl',"HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)",'no-preference'),('still',None,'reduce')):
        c,p=await start(b,375,600,tag,js,rm); await p.wait_for_timeout(2500); await shot(p,tag+'-demo'); await p.click('#sk'); await p.wait_for_selector('#dots'); await p.wait_for_timeout(5000); await shot(p,tag); await p.wait_for_selector('.res',timeout=60000); print(tag,(await p.inner_text('.res')).replace('\n',' | ')); ok(True,tag+' تنتهي'); await c.close()
async def main():
    what=sys.argv[1] if len(sys.argv)>1 else 'solo'
    async with async_playwright() as pw:
        b=await launch(pw)
        await {'demo':lambda: demo(b),'look':lambda: look(b),'solo':lambda: solo(b,390,760,'solo'),'small':lambda: solo(b,375,600,'small','out'),'room':lambda: rooms(b),'tv':lambda: tv(b),'odd':lambda: odd(b)}[what](); await b.close()
    errs[:]=[e for e in errs if 'ReadPixels' not in e]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
