"""ممر المفاجآت: القواعد، ثم جولة فردية بنقر حقيقي، ثم غرفة حقيقية (لاعبان + آليان) مع تحديث الصفحة، ثم ثمانية مع شاشة العرض.
/tmp/slot.sh python3 tests/trap.py [unit] [solo] [room] [tv]   والصور في /tmp/shots/trap-*.png"""
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
SOLO='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=trap'; X='/tmp/shots/trap-'
CUR='(()=>{const u=Core.list.trap.ui.cur;return u&&u.P&&u.time?{t:u.time(),c:u.A?u.A.c:null,r:u.A?u.A.r:null,best:u.A&&u.A.best,hits:u.A&&u.A.hits,path:u.A&&u.A.path.slice(),f:u.A&&u.A.f||null,ready:!!(u.A&&u.V&&u.ready()),v:!!u.V,trap:u.P.trap,open:[...u.open]}:null})()'
# أأمن خانة (sk=1) أو مفاجأة (bad)، من حل اللوح نفسه
AUTO='''([gap,bad])=>{const T=Core.list.trap.T;clearInterval(window._a);let b=bad;window._a=setInterval(()=>{const u=Core.list.trap.ui.cur;if(!u||!u.A||!u.V||!u.ready())return;const l=u.go();if(b>0){const q=l.find(m=>m[1]<T.ROWS&&u.P.trap[T.idx(m[0],m[1])]);if(q){b--;u.start(q);return}}
const D=(c,r,s)=>{if(r===T.ROWS)return 0;const Q=[[c,r,0]],S=new Set([c+','+r]);while(Q.length){const [x,y,d]=Q.shift();if(y===T.ROWS)return d;for(const m of T.next(x,y)){const k=m.join();if(S.has(k)||(m[1]<T.ROWS&&u.P.trap[T.idx(m[0],m[1])]))continue;S.add(k);Q.push([m[0],m[1],d+1])}}return 99};
const g=l.filter(m=>m[1]===T.ROWS||!u.P.trap[T.idx(m[0],m[1])]).sort((p,q)=>D(...p)-D(...q));if(g[0])u.start(g[0])},gap)}'''
real=lambda: [e for e in errs if 'GPU stall' not in e and 'GroupMarker' not in e]
async def spot(p,m): return await p.p.evaluate("(m)=>{const u=Core.list.trap.ui.cur,b=document.querySelector('#fld .field').getBoundingClientRect(),q=u.V.scr(m[0],m[1]);return [b.left+q[0]/100*b.width,b.top+q[1]/100*b.height]}",m)
async def rdy(p): await p.p.wait_for_function(f'({CUR}||{{}}).ready',timeout=30000)
async def fits(p,t):
    v=await p.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth]"); ok(v[0]<=0 and v[1]<=0,f'{t}: لا تمرير {v}')
async def go(k,ps,gs):
    db(k+'/s','PATCH',{'gs':gs,'g':gs,'R':3}); await asyncio.sleep(.5); await ps[0].p.evaluate("document.querySelector('#st').click()"); await until(k,lambda s:s['ph'] in('demo','play'))
    for p in ps: await p.p.evaluate("(()=>{const b=document.querySelector('#sk');if(b)b.click()})()")
    return await until(k,lambda s:s['ph']=='play')
async def unit(b):
    p=await new(b,'و'); await p.open(); ev=p.p.evaluate; f=lambda o,n,t,d=0:{'f':{'o':o,'n':n,'t':t,'d':d}}; S={'act':'a,b,c,d','seed':'x','k':'1-0-0'}; R=lambda a: ev("([s,a])=>Core.list.trap.rank(s,a)",[S,a])
    r=await R({'a':f(0,7,20000),'b':f(1,10,30000),'c':f(1,10,25000),'d':f(0,7,15000)}); ok(r['ord']==['c','b','d','a'] and r['ok']=={'a':0,'b':1,'c':1,'d':0},'الواصل بالوقت، ثم الأبعد')
    r=await R({'a':{'m':{'x':1,'y':3,'a':0,'b':0,'h':6,'w':9000}},'b':f(0,2,1)}); ok(r['ord'][0]=='a' and r['ok']['a']==1 and r['n']['a']==6,'المنقطع يُحسب من أبعد صف وصله')
    n=await ev("(()=>{const T=Core.list.trap.T;let n=0;for(let i=0;i<400;i++)if(T.solvable(T.plan({seed:'u'+i,k:'2-1-0'}).trap))n++;return n})()"); ok(n==400,'400 لوح كلها لها حل من كل خانة'); await p.c.close()
async def solo(b,w=375,h=600):
    p=P(await b.new_context(viewport={'width':w,'height':h},has_touch=True),'محمد'); p.p=await p.c.new_page(); p.p.on('pageerror',lambda e: errs.append(str(e))); p.p.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    await p.p.goto(SOLO); await p.p.wait_for_timeout(600); await p.p.click('#solo'); await p.who()
    for i in range(3): await p.p.wait_for_timeout([2300,2500,3700][i]); await p.p.screenshot(path=f'{X}demo{i+1}-{h}.png')
    await p.p.wait_for_function(f'({CUR}||{{}}).v',timeout=15000); await p.p.wait_for_timeout(500); await p.p.screenshot(path=f'{X}intro-{h}.png'); await fits(p,f'{w}×{h}'); await rdy(p); await p.p.wait_for_timeout(400); await p.p.screenshot(path=f'{X}start-{h}.png')
    for i,c in enumerate([2,None]): # نقرتان حقيقيتان على خانتين آمنتين
        x=await p.p.evaluate(CUR); m=[2,0] if i==0 else next([q,1] for q in(2,1,3) if not x['trap'][5+q]); q=await spot(p,m); await p.p.mouse.click(*q); await p.p.wait_for_timeout(200); await rdy(p); await p.p.wait_for_timeout(700); y=await p.p.evaluate(CUR); ok([y['c'],y['r']]==m,f'النقرة تنقله إلى الخانة نفسها {m}')
    await p.p.screenshot(path=f'{X}play-{h}.png')
    q=await p.p.evaluate("(()=>{const e=document.querySelector('.tpk b');return e.textContent})()"); n=await p.p.evaluate("(()=>{const u=Core.list.trap.ui.cur,T=Core.list.trap.T;return T.count(u.P,u.open,u.A.c,u.A.r)})()"); ok(int(q)==n,f'رقم الكاشف صحيح ({q})')
    await p.p.evaluate(AUTO,[150,1]); await p.p.wait_for_function(f'({CUR}||{{}}).hits>0',timeout=20000); await p.p.wait_for_timeout(330); await p.p.screenshot(path=f'{X}trap-{h}.png'); x=await p.p.evaluate(CUR); ok(len(x['open'])>=1 and x['r']<x['best'],f"المفاجأة رجّعته: من {x['best']} إلى {x['r']+1}"); await p.p.evaluate('clearInterval(_a)'); await rdy(p); await p.p.wait_for_timeout(900); await p.p.screenshot(path=f'{X}after-{h}.png')
    await p.p.evaluate(AUTO,[300,0]); await p.p.wait_for_function(f'({CUR}||{{}}).f',timeout=30000); await p.p.wait_for_timeout(1100); await p.p.screenshot(path=f'{X}tent-{h}.png'); x=await p.p.evaluate(CUR); ok(x['f']['o']==1 and x['f']['n']==10,f"وصل الخيمة {x['f']}")
    await p.p.wait_for_selector('.res',timeout=50000); await p.p.wait_for_timeout(1900); await p.p.screenshot(path=f'{X}show-{h}.png'); await fits(p,'لوحة النتيجة'); g=await p.p.evaluate("[...document.querySelectorAll('.pt')].map(e=>+e.textContent)"); ok(len(g)==4 and g==sorted(g,reverse=True) and g[0]==5,f'النقاط {g}'); await p.c.close()
async def roomy(b):
    k,(A,B)=await room(b,['محمد','عبدالرحمن'])
    for _ in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await go(k,[A,B],'trap'); ia,ib=await A.id(),await B.id(); ok(len(s['act'].split(','))==4,'أربعة في الجولة'); await rdy(A); await rdy(B); ok((await A.p.evaluate(CUR))['trap']==(await B.p.evaluate(CUR))['trap'],'نفس اللوح على الجهازين')
    await B.p.evaluate(AUTO,[500,1]); await A.p.evaluate(AUTO,[1700,0]); await B.p.wait_for_function(f'({CUR}||{{}}).hits>0',timeout=20000); await A.p.wait_for_timeout(500); await A.p.screenshot(path=X+'room.png'); await B.p.evaluate(AUTO,[400,0]); await B.p.wait_for_function(f'({CUR}||{{}}).r>=3',timeout=25000); await B.p.evaluate('clearInterval(_a)'); await asyncio.sleep(1); x=await B.p.evaluate(CUR); e=db(f"{k}/a/{s['k']}/{ib}/s"); hk=(e[0] if isinstance(e,list) else e['0'])['k']; y=await A.p.evaluate(CUR); ok(hk in y['open'] and x['trap'][hk]>0,'مفاجأة عبدالرحمن انكشفت عند محمد')
    await B.p.reload(); await B.p.wait_for_timeout(500)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(f'({CUR}||{{}}).v',timeout=25000); y=await B.p.evaluate(CUR); ok([y[q] for q in('c','r','path','best','hits')]==[x[q] for q in('c','r','path','best','hits')] and hk in y['open'],f"بعد التحديث رجع لمكانه ({y['c']},{y['r']}) ومساره والمكشوف"); await asyncio.sleep(1); await B.p.screenshot(path=X+'back.png')
    await B.p.evaluate(AUTO,[900,0]); s=await until(k,lambda s:s['ph']=='show',60); a=db(f"{k}/a/{s['k']}"); ok(all(a[i].get('f') for i in s['act'].split(',')),'كل واحد كتب نتيجته'); print(json.dumps({i[:4]:a[i]['f'] for i in a}),s['res']['gain'])
    rk=await A.p.evaluate("([s,a])=>Core.list.trap.rank(s,a)",[s,a]); rb=await B.p.evaluate("([s,a])=>Core.list.trap.rank(s,a)",[s,a]); ok(rk==rb and ','.join(rk['ord'])==s['res']['ord'],'الترتيب نفسه على الجهازين والمحفوظ'); tb=[5,3,2,1]; ok(all(s['res']['gain'][i]==(tb[min(3,rk['place'][i])] if rk['ok'][i] else 1) for i in rk['ord']),'النقاط 5/3/2 للناجحين و1 للبقية'); await asyncio.sleep(2); await B.p.screenshot(path=X+'room-show.png')
    # الجولة الثانية: لا يلعب أحد من البشر
    await A.p.evaluate('clearInterval(_a)'); await B.p.evaluate('clearInterval(_a)'); await until(k,lambda s:s['ph']=='play' and s['r']==1,25); s=await until(k,lambda s:s['ph']=='show' and s['r']==1,60); ok(s['res']['n'][ia]==0 and s['res']['gain'][ia]==1,'الواقف في البداية يأخذ نقطة المشاركة')
    for p in(A,B): await p.c.close()
    db(k,'DELETE')
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for _ in range(7): await A.p.click('#bot'); await asyncio.sleep(.6)
    T=await new(b,'شاشة',1280,720); await T.open('&tv=1&g='+k); s=await go(k,[A],'trap'); ok(len(s['act'].split(','))==8,'ثمانية في الجولة'); await rdy(A); await A.p.screenshot(path=X+'eight-start.png'); await A.p.evaluate(AUTO,[1300,0]); await T.p.wait_for_function(f'({CUR}||{{}}).t>7000',timeout=30000); await T.p.screenshot(path=X+'tv.png'); await A.p.screenshot(path=X+'eight.png')
    v=await T.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('.tpk').length]"); ok(v[0]<=0 and v[1]<=0 and v[2]==0,'شاشة العرض بلا تمرير ولا كاشف'); await T.p.wait_for_function(f'({CUR}||{{}}).t>20000',timeout=30000); await T.p.screenshot(path=X+'tv2.png'); await A.p.screenshot(path=X+'eight2.png')
    s=await until(k,lambda s:s['ph']=='show',50); await asyncio.sleep(3); await T.p.screenshot(path=X+'tv-show.png'); await A.p.screenshot(path=X+'eight-show.png'); await fits(A,'نتيجة الثمانية'); await fits(T,'نتيجة الثمانية على الشاشة'); print(s['res']['gain'],s['res']['n'])
    for p in(A,T): await p.c.close()
    db(k,'DELETE')
async def main():
    w=sys.argv[1:] or ['unit','solo','room','tv']
    async with async_playwright() as pw:
        b=await launch(pw)
        try:
            if 'unit' in w: await unit(b)
            if 'solo' in w: await solo(b); await solo(b,390,760)
            if 'room' in w: await roomy(b)
            if 'tv' in w: await tv(b)
        finally: await b.close()
    ok(not real(),'لا أخطاء في الصفحة'); print(real()[:6]); print('الخلاصة:','كلها نجحت' if not bad else bad)
if __name__=='__main__': asyncio.run(main())
