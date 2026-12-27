"""القطار جاي: python3 tests/train.py [look|small|solo|lose|demo|room|tv|odd]  الصور في /tmp/train"""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT='/tmp/train'; os.makedirs(OUT,exist_ok=True)
URL='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=train'
# طيار آلي باللمس الحقيقي: يركض لأقرب أخضر فيه مكان، وإن كان زائدًا دفع. stop: من أي موجة يقف على السكة
PILOT='''(stop)=>{ if(window.__p)clearInterval(window.__p); let down=false,tp=0; const T=Core.list.train.T, ev=(f,t,x,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,clientX:x,clientY:y,bubbles:true}));
 window.__p=setInterval(()=>{ const U=Core.list.train.ui,B=U.me,G=U.G,f=document.querySelector('.field'); if(!B||!U.cur||B.out||!f){down=false;return;} const me=localStorage.getItem('khabsa-id'),t=B.t,w=G.W.find(q=>t>=q.t0+300&&t<q.T),r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.7; let dx=0,dz=0;
  if(w&&w.i<stop){ const cp=G.caps(w.i),Q=k=>T.queue(G.list(w.i,me,B),k),mine=B.h&&cp[B.h-1]&&Q(B.h-1).findIndex(a=>a.id===me); if(B.h&&cp[B.h-1]&&mine<cp[B.h-1]){} else if(B.h&&cp[B.h-1]&&performance.now()-tp>1100){ tp=performance.now(); if(down){ev(f,'pointerup',cx,cy);down=false;} ev(f,'pointerdown',cx,cy); ev(f,'pointerup',cx,cy); window.__taps=(window.__taps||0)+1; return; }
   else if(!(B.h&&cp[B.h-1])){ const k=Object.keys(cp).map(Number).sort((a,b)=>(Q(a).length>=cp[a])*50-(Q(b).length>=cp[b])*50+Math.hypot(T.NX(a)*3-B.x,T.NR(a)-B.z)-Math.hypot(T.NX(b)*3-B.x,T.NR(b)-B.z))[0]; const z=T.NR(k),o=Math.abs(B.z-z)>.9; dx=(o?0:T.NX(k)*4)-B.x; dz=z-B.z; if(B.h){dx=-B.x;dz=0;} } }
  const l=Math.hypot(dx,dz); if(l<.3){ if(down){ev(f,'pointerup',cx,cy);down=false;} return; } const m=Math.min(46,l*30); if(!down){ev(f,'pointerdown',cx,cy);down=true;} ev(f,'pointermove',cx+dx/l*m,cy+dz/l*m); },40); }'''
UP="Core.list.train.ui.cur&&Core.list.train.ui.G"
ST="(()=>{const U=Core.list.train.ui,B=U.me,V=U.cur; if(!V)return null; const t=V.now(),w=U.G.W.find(q=>t>=q.t0&&t<q.end); return {t,w:w&&w.i,u:w&&t-w.T,h:B&&B.h,out:B&&B.out,fr:V.S.time/(t/1000)}})()"
async def shot(p,n): await p.screenshot(path=f'{OUT}/{n}.png')
def watch(p,tag): p.on('pageerror',lambda e: errs.append(tag+' '+str(e))); p.on('console',lambda m: errs.append(tag+' '+m.text) if m.type in('error','warning') else None)
async def start(b,w,h,tag,js=None,rm='no-preference',skip=True):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion=rm); p=await c.new_page(); watch(p,tag)
    if js: await p.add_init_script(js)
    await p.goto(URL); await p.wait_for_timeout(500); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk')
    if skip: await p.evaluate("document.querySelector('#sk').click()"); await p.wait_for_selector('#dots',timeout=15000)
    return c,p
async def solo(b,w,h,tag,stop=99,shots=True):
    c,p=await start(b,w,h,tag); await p.wait_for_function(UP,timeout=30000); await p.evaluate(PILOT,stop); await p.wait_for_timeout(300); seen=set(); await shot(p,f'{tag}-intro'); t0=time.time(); pr=0
    while time.time()-t0<60:
        x=await p.evaluate(ST)
        if not x: break
        if x['w'] is not None:
            u=x['u']; n=f"w{x['w']}-"+('a' if u<-1400 else 'b' if u<0 else 'c' if u<750 else 'd' if u<1700 else 'e')
            if shots and n not in seen and not(n[-1]=='a' and u<-3000): seen.add(n); await shot(p,f'{tag}-{n}')
        if x['out'] and not pr: pr=1; print(tag,'نتيجتي',x['out'],'سرعة',round(x['fr'],2),flush=True)
        await p.wait_for_timeout(60)
    ov=await p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]"); ok(max(ov)<=0,f'{tag}: لا تمرير {ov}')
    await p.wait_for_selector('.res',timeout=20000); await p.wait_for_timeout(1800); await shot(p,f'{tag}-show'); print(tag,(await p.inner_text('.res')).replace('\n',' | '),'دفعات',await p.evaluate('window.__taps||0'),flush=True); await c.close()
async def rooms(b):
    k,ps=await room(b,['محمد','سعد']); A,B=ps; await A.p.set_viewport_size({'width':300,'height':430}); await B.p.set_viewport_size({'width':300,'height':430}); ia,ib=await A.id(),await B.id()
    for i in range(2): await A.p.click('#bot'); await asyncio.sleep(.6)
    s=await begin(k,ps,'train',3); K=s['k']; ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    async def go(x,stop=99): await x.p.wait_for_function(UP,timeout=30000); await x.p.evaluate(PILOT,stop)
    async def check(K,n):
        s2=await until(k,lambda s:s['ph']!='play' or s['k']!=K,70); s2=await until(k,lambda s:s.get('res') and s['ph'] in('show','board'),5); a=db(f"{k}/a/{K}"); r=s2['res']; f={i:v.get('f') for i,v in a.items()}; print(n,json.dumps(f),r,flush=True); o=r['ord'].split(',')
        ok(len(f)==4 and all(f.values()),f'{n}: كل لاعب له نتيجة'); ok(r['ok'][o[0]]==1 and r['gain'][o[0]]==5,f'{n}: الأول أخذ 5'); ok(all(f[i]['n']==r['n'][i] for i in f),f'{n}: الموجات مطابقة'); ok(sum(v['o'] for v in f.values())<=1,f'{n}: ناجٍ واحد على الأكثر')
        # كل جهاز يحسب السعة من نفس البيانات، ولا يزيد الناجون من التجويف على سعته
        cp=await A.p.evaluate("([seed,a,ids])=>{const T=Core.list.train.T,o=[];for(let w=0;w<T.WN;w++){const al=ids.filter(i=>!(a[i].f&&!a[i].f.o&&a[i].f.n<w)),c=T.caps(seed,w,al.length,ids.length),L=al.filter(i=>a[i].s&&a[i].s[w]).map(i=>({id:i,...a[i].s[w]}));if(!L.length)break;const live=al.filter(i=>!(a[i].f&&!a[i].f.o&&a[i].f.n===w)&&a[i].s&&a[i].s[w]);const should=Object.keys(c).flatMap(k=>T.queue(L,+k).slice(0,c[k]).map(q=>q.id)).sort();o.push([w,JSON.stringify(c),should.join()===live.sort().join(),should,live]);}return o}",[s2['seed']+K,a,s2['act'].split(',')])
        for q in cp: ok(q[2],f'{n}: الموجة {q[0]} الناجون هم الأسبق في السعة {q[1]}'+('' if q[2] else str(q[3:])))
        if st(k)['ph']=='show': t=[await x.p.inner_text('.res') for x in ps]; ok(t[0]==t[1],f'{n}: لوحة النتيجة متطابقة')
        cnt=sum(1 for _ in a)
    for x in ps: await go(x)
    await B.p.wait_for_function("(U=>U.cur&&U.cur.now()>9600&&U.me.h&&U.G.caps(1)[U.me.h-1])(Core.list.train.ui)",timeout=30000); await B.p.wait_for_timeout(300); b0=await B.p.evaluate("(({x,z,h,out})=>({x,z,h,out}))(Core.list.train.ui.me)"); await B.p.reload(); await B.p.wait_for_timeout(300)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(UP,timeout=30000); b1=await B.p.evaluate("(({x,z,h,out})=>({x,z,h,out,t:Core.list.train.ui.cur.now()}))(Core.list.train.ui.me)"); print('قبل',b0,'بعد',b1,flush=True); ok(bool(b0['out'])==bool(b1['out']) and (b1['out'] or abs(b0['x']-b1['x'])+abs(b0['z']-b1['z'])<4),'رجع سعد لحاله بعد التحديث'); await go(B)
    async def cmp(): # هل تعرض الشاشتان نفس التجاويف والأماكن؟
        q="(()=>{const U=Core.list.train.ui,G=U.G,t=U.cur&&U.cur.now();if(!t)return null;const w=G.W.find(q=>t>=q.t0+500&&t<q.T);return w?[w.i,JSON.stringify(G.caps(w.i))]:null})()"; x,y=await asyncio.gather(A.p.evaluate(q),B.p.evaluate(q)); return x,y
    n=0
    for _ in range(40):
        if st(k)['ph']!='play': break
        try: x,y=await cmp()
        except Exception: break
        if x and y and x[0]==y[0]: n+=1; (None if x==y else ok(False,f'اختلاف الأماكن {x} {y}'))
        await asyncio.sleep(.5)
    ok(n>3,f'الشاشتان على نفس الأماكن في {n} لقطة'); await check(K,'الأولى')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await go(A,1); await go(B); await check(K,'الثانية')
    s=await until(k,lambda s:s['ph']=='play' and s['k']!=K,40); K=s['k']; await go(A); await A.p.wait_for_timeout(1500); await B.p.close(); s2=await until(k,lambda s:s['ph']=='show',70); a=db(f"{k}/a/{K}"); r=s2['res']; print('غاب سعد',{i:v.get('f') for i,v in a.items()},r); ok(r['ord'].split(',')[0]!=ib and r['ok'][r['ord'].split(',')[0]]==1,'غياب لاعب لا يعطل الجولة ولا يفوز'); await A.c.close()
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for i in range(7): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await begin(k,[A],'train',3); await A.p.set_viewport_size({'width':300,'height':430}); T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await T.p.wait_for_function(UP,timeout=30000); await A.p.wait_for_function(UP,timeout=30000); await A.p.evaluate(PILOT,99); seen=set(); t0=time.time()
    while time.time()-t0<50:
        x=await T.p.evaluate(ST)
        if not x: break
        if x['w'] is not None:
            u=x['u']; n=f"w{x['w']}-"+('b' if -1300<u<0 else 'd' if 900<u<1500 else 'z')
            if n[-1]!='z' and n not in seen: seen.add(n); await shot(T.p,'tv-'+n)
        await T.p.wait_for_timeout(60)
    await T.p.wait_for_selector('.res',timeout=30000); await T.p.wait_for_timeout(2500); await shot(T.p,'tv-show'); await A.p.set_viewport_size({'width':375,'height':600}); await shot(A.p,'show8'); await T.c.close(); await A.c.close()
async def main():
    what=sys.argv[1] if len(sys.argv)>1 else 'look'
    async with async_playwright() as pw:
        b=await launch(pw)
        if what=='look': await solo(b,390,760,'big')
        if what=='small': await solo(b,375,600,'small')
        if what=='solo': await solo(b,300,430,'s',99,False)
        if what=='lose': await solo(b,390,760,'lose',1)
        if what=='demo':
            c,p=await start(b,390,760,'demo',skip=False)
            for i in range(18): await p.wait_for_timeout(300); await shot(p,f'demo{i:02d}')
            await c.close()
        if what=='push': # نقرة حقيقية بجانب آلي داخل تجويف: يطير برا ويفقد مكانه، ودفعة منه تطيّرني
            c,p=await start(b,300,430,'push'); await p.wait_for_function(UP,timeout=30000)
            J="(()=>{const U=Core.list.train.ui,G=U.G,t=U.cur.now(),w=G.W.find(q=>t>=q.t0+900&&t<q.T-1200);if(!w)return null;const id=G.ids.find(i=>{const m=G.act(i).m;return m&&m.h&&G.caps(w.i)[m.h-1]&&i.startsWith('bot')});if(!id)return null;const m=G.act(id).m,B=U.me;B.x=Math.sign(m.x)*(Math.abs(m.x)>3.8?2.7:4.9);B.z=m.y;B.vx=B.vz=0;B.stun=0;B.cd=0;return {id,h:m.h,x:m.x,w:w.i}})()"
            v=None
            while not v: v=await p.evaluate(J); await p.wait_for_timeout(50)
            await p.wait_for_timeout(120); r=await p.evaluate("(r=>[r.left+r.width/2,r.top+r.height*.7])(document.querySelector('.field').getBoundingClientRect())"); await p.touchscreen.tap(*r); await p.wait_for_timeout(60); print(v,await p.evaluate("(({x,z,d,a,ox,oy,t})=>[x,z,d,a,ox,oy,t])(Core.list.train.ui.me)")); best=9
            for _ in range(14): await p.wait_for_timeout(100); best=min(best,abs(await p.evaluate(f"Core.list.train.ui.G.act('{v['id']}').m.x")))
            ok(best<2.4,f'النقرة طيّرت الآلي من {v["x"]} إلى {best}')
            await p.evaluate("(()=>{const U=Core.list.train.ui,B=U.me;window.__s=0;const id=U.G.ids.find(i=>i.startsWith('bot')),a=U.G.act(id),m=a.m;B.x=-4;B.z=0;B.vx=B.vz=B.kx=0;B.imm=0;m.d=Math.round(U.cur.now());m.a=Math.round(Math.PI/2*1000);m.ox=-4.9;m.oy=0;})()"); lo=9
            for _ in range(10): await p.wait_for_timeout(60); lo=min(lo,abs(await p.evaluate("Core.list.train.ui.me.x")))
            ok(lo<2.4,f'دفعة غيري طيّرتني إلى {lo:.1f}'); await c.close()
        if what=='room': await rooms(b)
        if what=='tv': await tv(b)
        if what=='odd':
            for tag,js,rm in(('nogl',"HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)",'no-preference'),('still','1','reduce')):
                c,p=await start(b,375,600,tag,js,rm); await p.wait_for_timeout(5000); await shot(p,tag); await p.wait_for_selector('.res',timeout=60000); print(tag,(await p.inner_text('.res')).replace('\n',' | ')); ok(True,tag+' تنتهي الجولة'); await c.close()
        await b.close()
    errs[:]=[e for e in errs if 'ReadPixels' not in e and 'permission_denied' not in e.lower()]; print('أخطاء الصفحة:',errs[:6]); print('الخلاصة:','نجحت' if not bad and not errs else bad)
if __name__=='__main__': asyncio.run(main())
