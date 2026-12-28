"""لا يشوفك: القواعد، ثم جولة فردية، ثم غرفة حقيقية (لاعبان + آليان) مع تحديث الصفحة في منتصف الجولة، ثم ثمانية مع شاشة العرض.
python3 tests/sneak.py [unit] [solo] [room] [tv]   والصور في /tmp/shots/sneak-*.png"""
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
SOLO='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=sneak'; OUT='/tmp/shots'; os.makedirs(OUT,exist_ok=True)
# لاعب داخل المتصفح يضغط الزر الفعلي: يرفع قبل الطلّة بـ early مث (سالب = يتأخر وينكشف)
AUTO='''(early)=>{window._e=early;if(window._a)return;let d=false;window._a=setInterval(()=>{const u=Core.list.sneak.ui.cur,b=document.querySelector('.snk>.skb');if(!u||!u.B||!b){d=false;return;}const t=u.now(),q=u.P.E.find(e=>!e.f&&t>=e.b-window._e&&t<e.c+260),w=!window._stop&&t>2450&&!q&&!u.B.out;if(w!==u.B.hold){if(w)b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,isPrimary:true,pointerId:5}));b.dispatchEvent(new PointerEvent(w?'pointerdown':'pointerup',{bubbles:true,isPrimary:true,pointerId:5}))}},30)}'''
CUR='(()=>{const u=Core.list.sneak.ui.cur;return u&&u.B?{t:u.now(),p:u.B.p,u:u.B.u,c:u.B.c,h:u.B.hold,out:u.B.out}:null})()'
READY='Core.list.sneak.ui.cur&&Core.list.sneak.ui.cur.V&&Core.list.sneak.ui.cur.V.ready()'
real=lambda: [e for e in errs if 'GPU stall' not in e and 'GroupMarker' not in e]
async def fits(p,t):
    v=await p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,(document.querySelector('.snk>.skb')||{}).offsetHeight||99]"); ok(v[0]<=0 and v[1]<=0 and v[2]>=64,f'{t}: لا تمرير، وارتفاع الزر {v[2]}')
async def unit(b):
    p=await new(b,'و'); await p.open(); ev=p.p.evaluate; f=lambda o,n,t,d=0:{'f':{'o':o,'n':n,'t':t,'d':d}}
    R=lambda act,a: ev("([s,a])=>Core.list.sneak.rank(s,a)",[{'act':act},a])
    r=await R('a,b,c,d',{'a':f(0,700,30000,2),'b':f(1,1000,21000),'c':f(1,1000,19500,1),'d':f(0,850,30000)}); ok(r['ord']==['c','b','d','a'] and r['ok']=={'a':0,'b':1,'c':1,'d':0},'الأسرع أولًا ثم الأكثر أكلًا')
    r=await R('a,b,c,d',{'a':f(0,700,30000,2),'b':f(0,700,30000,1),'c':{'m':{'p':810,'e':1,'u':0,'c':0}}}); ok(r['ord']==['c','b','a','d'] and r['ok']=={'a':0,'b':1,'c':1,'d':0} and r['n']['d']==0,'لم يخلّص أحد: النصف الأعلى، والمنقطع من آخر ما أكل')
    r=await R('a,b',None); ok(r['place']=={'a':0,'b':0} and r['ok']=={'a':0,'b':0},'ما أكل أحد: تعادل بلا نجاح')
    x=await ev("[...Array(300)].map((_,i)=>{const P=Core.list.sneak.plan({seed:'s'+i,k:'1-0-0'});return P.E.map(e=>[e.a,e.b,e.c,e.f?1:0])})"); ok(all(all(500-2<=e[1]-e[0]<=901 for e in E) for E in x),'الصرير قبل كل طلّة بين نصف ثانية و0.9'); ok(all(E[0][3]==0 and E[0][0]>=4000 and not any(a[3] and c[3] for a,c in zip(E,E[1:])) and all(c[0]-a[2]>=780 for a,c in zip(E,E[1:])) for E in x),'أول طلّة حقيقية، ولا خدعتان متتاليتان، وبينها فسحة')
    g=await ev("""(()=>{const G=Core.list.sneak,P=G.plan({seed:'q',k:'1-0-0'}),e=P.E.find(x=>!x.f),run=(up)=>{const B=G.eater();G.step(B,P,e.c+100,(t)=>t<up);return [B.c,B.p]};return [run(e.b+G.GRACE-20),run(e.b+G.GRACE+40)]})()"""); ok(g[0][0]==0 and g[1][0]==1 and g[1][1]<g[0][1],f'سماح 180 مث: قبله ناجٍ وبعده ينكشف ويزيد صحنه {g}')
    g=await ev("[...Array(200)].map((_,i)=>{const G=Core.list.sneak,P=G.plan({seed:'h'+i,k:'1-0-0'}),B=G.eater();G.step(B,P,2600);B.hold=true;G.step(B,P,30000);return [B.out?1:0,B.c]})"); ok(all(x==[0,1] for x in g),'من لا يرفع إصبعه أبدًا ينكشف مرة ويتوقف حتى يضغط من جديد')
    await p.c.close()
async def solo(b,w,h):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True); p=await c.new_page(); p.on('pageerror',lambda e: errs.append(str(e))); p.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    await p.goto(SOLO); await p.wait_for_timeout(600); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk'); await p.wait_for_timeout(4600); await p.screenshot(path=f'{OUT}/sneak-demo-{h}.png'); await p.evaluate("document.querySelector('#sk')&&document.querySelector('#sk').click()")
    await p.wait_for_function(READY,timeout=20000); await p.screenshot(path=f'{OUT}/sneak-intro-{h}.png'); await fits(p,f'{w}×{h}')
    # يطمع في أول طلّة فينكشف، ثم ينتبه
    await p.evaluate(AUTO,-450); await p.wait_for_function(f'(({CUR})||{{}}).c>0',timeout=15000); x=await p.evaluate(CUR); await p.wait_for_timeout(450); await p.screenshot(path=f'{OUT}/sneak-got-{h}.png'); ok(x['c']==1,f"ينكشف من يأكل والحارس يطلّ (عند {x['t']:.0f})")
    p1=x['p']; await p.wait_for_timeout(700); y=await p.evaluate(CUR); ok(y['t']>y['u'] or abs(y['p']-p1)<.002,'المتجمّد ما يأكل'); await p.evaluate('window._e=200')
    await p.wait_for_function(f"(()=>{{const u=Core.list.sneak.ui.cur;if(!u)return true;const t=u.now();return u.P.E.some(e=>!e.f&&t>e.b+300&&t<e.c&&t>u.B.u+300)}})()",timeout=20000); await p.screenshot(path=f'{OUT}/sneak-look-{h}.png')
    await p.wait_for_function(f"(({CUR})||{{out:1}}).out",timeout=32000); x=await p.evaluate(CUR); ok(x and x['out'] and x['c']==1,f"بعدها ما انكشف ثانية، ونتيجته {x and x['out']}"); await p.wait_for_timeout(700); await p.screenshot(path=f'{OUT}/sneak-done-{h}.png')
    await p.wait_for_selector('.res',timeout=40000); await p.wait_for_timeout(2200); await p.screenshot(path=f'{OUT}/sneak-show-{h}.png'); g=await p.evaluate("[...document.querySelectorAll('.pt')].map(e=>+e.textContent)"); ok(len(g)==4 and g[0]==5 and g==sorted(g,reverse=True),f'النقاط {g}'); print((await p.inner_text('.res')).replace('\n',' | ')); await c.close()
async def go(k,ps,gs):
    s=st(k); db(k+'/s','PATCH',{'gs':gs,'g':gs,'R':3}); await asyncio.sleep(.5); await ps[0].p.evaluate("document.querySelector('#st').click()"); await until(k,lambda s:s['ph'] in('demo','play'))
    for p in ps: await p.p.evaluate("(()=>{const b=document.querySelector('#sk');if(b)b.click()})()")
    return await until(k,lambda s:s['ph']=='play')
async def check(k,A,ps):
    s=await until(k,lambda s:s['ph']=='show',50); a=db(f"{k}/a/{s['k']}"); ok(all(a.get(i,{}).get('f') for i in s['act'].split(',')),'كل واحد كتب نتيجته'); print(json.dumps({i[:4]:a[i]['f'] for i in a}),s['res']['gain'])
    rk=await A.p.evaluate("([s,a])=>Core.list.sneak.rank(s,a)",[s,a]); ok(','.join(rk['ord'])==s['res']['ord'],'الترتيب المحفوظ يطابق الحساب'); tb=[5,3,2,1,1,1,1,1]; ok(all(s['res']['gain'][i]==(tb[rk['place'][i]] if rk['ok'][i] else 1) for i in rk['ord']),'النقاط 5/3/2 للناجحين و1 للبقية')
    await asyncio.sleep(2.4); T=[await p.p.evaluate("[...document.querySelectorAll('.res .nm small')].map(e=>e.textContent).join('|')") for p in ps]; ok(len(set(T))==1 and T[0],'كل الشاشات تعرض نفس النتيجة'); return s
async def roomy(b):
    k,(A,B)=await room(b,['محمد','عبدالرحمن'])
    for _ in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await go(k,[A,B],'sneak'); ia,ib=await A.id(),await B.id(); ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    for x in(A,B): await x.p.wait_for_function(READY,timeout=25000)
    e=[await x.p.evaluate("JSON.stringify(Core.list.sneak.ui.cur.P)") for x in(A,B)]; ok(e[0]==e[1],'نفس مواعيد الحارس عند اللاعبين')
    await A.p.evaluate(AUTO,250); await B.p.evaluate(AUTO,-420); await B.p.wait_for_function(f'({CUR}).c>0',timeout=15000); await asyncio.sleep(.6); await A.p.screenshot(path=f'{OUT}/sneak-room.png')
    x=await B.p.evaluate(CUR); m=db(f"{k}/a/{s['k']}/{ib}/m"); ok(m['c']==1 and abs(m['u']-x['u'])<3,f'انكشاف عبدالرحمن وصل للجميع {m}')
    await B.p.evaluate('window._e=250'); await asyncio.sleep(4); await B.p.evaluate('window._stop=1'); await asyncio.sleep(.7); x=await B.p.evaluate(CUR); await B.p.reload(); await B.p.wait_for_timeout(500)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(f'({CUR})!==null',timeout=20000); y=await B.p.evaluate(CUR); ok(abs(y['p']-x['p'])<.04 and y['c']==x['c'],f"بعد التحديث رجع لصحنه: {x['p']:.2f} ثم {y['p']:.2f}، ومرات الانكشاف {y['c']}"); await B.p.evaluate(AUTO,250); await B.p.wait_for_timeout(1500); await B.p.screenshot(path=f'{OUT}/sneak-back.png')
    await check(k,A,[A,B]); await A.p.screenshot(path=f'{OUT}/sneak-room-show.png')
    # الجولة الثانية: محمد ما يلمس، وعبدالرحمن يضغط طول الوقت بلا توقف
    await A.p.evaluate('window._stop=1'); await B.p.evaluate('window._e=-99999'); s=await until(k,lambda s:s['ph']=='play' and s['r']==1,25); s=await until(k,lambda s:s['ph']=='show' and s['r']==1,45); a=db(f"{k}/a/{s['k']}"); print({i[:4]:a[i]['f'] for i in a}); ok(s['res']['n'][ia]==0 and s['res']['gain'][ia]==1,'اللي ما أكل: صفر ونقطة مشاركة'); ok(a[ib]['f']['d']>=3 and a[ib]['f']['t']>21500,'الطماع اللي يأكل والحارس يطلّ ينكشف كل مرة ويتأخر')
    for p in(A,B): await p.c.close()
    db(k,'DELETE')
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for _ in range(7): await A.p.click('#bot'); await asyncio.sleep(.6)
    T=await new(b,'شاشة',1280,720); await T.open('&tv=1&g='+k); s=await go(k,[A],'sneak'); ok(len(s['act'].split(','))==8,'ثمانية في الجولة')
    for x in(A,T): await x.p.wait_for_function(READY,timeout=25000)
    await A.p.evaluate(AUTO,150); L="(()=>{const u=Core.list.sneak.ui.cur;if(!u)return true;const t=u.now();return u.P.E.some(e=>!e.f&&t>e.b+350&&t<e.c)})()"
    await asyncio.sleep(1); await T.p.screenshot(path=f'{OUT}/sneak-tv.png'); await T.p.wait_for_function(L,timeout=20000); await T.p.screenshot(path=f'{OUT}/sneak-tv-look.png'); await A.p.screenshot(path=f'{OUT}/sneak-eight.png'); await asyncio.sleep(5); await A.p.screenshot(path=f'{OUT}/sneak-eight2.png')
    v=await T.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('.skb').length]"); ok(v==[0,0,0],'شاشة العرض بلا تمرير ولا أزرار'); await check(k,A,[A,T]); await T.p.screenshot(path=f'{OUT}/sneak-tv-show.png'); await A.p.screenshot(path=f'{OUT}/sneak-eight-show.png')
    for p in(A,T): await p.c.close()
    db(k,'DELETE')
async def main():
    w=sys.argv[1:] or ['unit','solo','room','tv']
    async with async_playwright() as pw:
        b=await launch(pw)
        try:
            if 'unit' in w: await unit(b)
            if 'solo' in w: await solo(b,390,760); await solo(b,375,600)
            if 'room' in w: await roomy(b)
            if 'tv' in w: await tv(b)
        finally: await b.close()
    ok(not real(),'لا أخطاء في الصفحة'); print(real()[:6]); print('الخلاصة:','كلها نجحت' if not bad else bad)
if __name__=='__main__': asyncio.run(main())
