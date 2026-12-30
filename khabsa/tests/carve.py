"""نسخة طبق: القواعد، ثم جولة فردية، ثم غرفة حقيقية (لاعبان + آليان) مع تحديث الصفحة في منتصف النحت، ثم ثمانية مع شاشة العرض.
/tmp/slot.sh python3 tests/carve.py [unit] [solo] [room] [tv]   والصور في /tmp/shots/carve-*.png"""
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
SOLO='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=carve'; X='/tmp/shots/carve-'
CUR='(()=>{const u=Core.list.carve.ui.cur;return u&&u.A?{n:u.now(),out:u.A.out.slice(),done:u.A.done,f:u.A.f,keep:u.P.keep,v:!!u.V,r0:u.R0===Infinity?0:u.R0,art:u.P.n}:null})()'
real=lambda: [e for e in errs if 'GPU stall' not in e and 'GroupMarker' not in e]
async def spot(p,i): # موضع الخانة على الشاشة
    return await p.p.evaluate("(i)=>{const u=Core.list.carve.ui.cur,b=document.querySelector('#fld .field').getBoundingClientRect(),q=u.V.scr(i%6,i/6|0);return [b.left+q[0]/100*b.width,b.top+q[1]/100*b.height]}",i)
async def when(p,ms): await p.p.wait_for_function(f"(()=>{{const u=Core.list.carve.ui.cur;return u&&u.V&&u.now&&u.now()>{ms}}})()",timeout=60000)
AUTO='''([wrong,gap])=>{const u=Core.list.carve.ui.cur,l=u.P.keep.map((k,i)=>k?-1:i).filter(i=>i>=0).slice(wrong);clearInterval(window._a);window._a=setInterval(()=>{const i=l.shift();if(i===undefined){clearInterval(window._a);const b=document.querySelector('#cvd');if(b)b.click();return}u.hit(i)},gap)}'''
async def fits(p,t):
    v=await p.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth]"); ok(v[0]<=0 and v[1]<=0,f'{t}: لا تمرير {v}')
async def go(k,ps,gs):
    db(k+'/s','PATCH',{'gs':gs,'g':gs,'R':3}); await asyncio.sleep(.5); await ps[0].p.evaluate("document.querySelector('#st').click()"); await until(k,lambda s:s['ph'] in('demo','play'))
    for p in ps: await p.p.evaluate("(()=>{const b=document.querySelector('#sk');if(b)b.click()})()")
    return await until(k,lambda s:s['ph']=='play')
async def unit(b):
    p=await new(b,'و'); await p.open(); ev=p.p.evaluate; f=lambda n,t:{'f':{'o':int(n>=50),'n':n,'t':t,'d':0}}; S={'act':'a,b,c,d','seed':'x','k':'1-0-0','r':0,'gm':1}
    R=lambda a,**k: ev("([s,a])=>Core.list.carve.rank(s,a)",[{**S,**k},a])
    r=await R({'a':f(80,9000),'b':f(80,8000),'c':f(95,17000),'d':f(20,3000)}); ok(r['ord']==['c','b','a','d'] and r['ok']=={'a':0,'b':1,'c':1,'d':0},'الأقرب ثم الأسرع')
    r=await R(None); ok(set(r['ok'].values())=={0} and set(r['place'].values())=={0},'ما لعب أحد')
    v=await ev("(()=>{const T=Core.list.carve.T;return T.ART.map(a=>{const P=T.make(a,true);return [T.score(P,P.keep.map(k=>k?0:1)).n,T.score(P,Array(36).fill(0)).n,T.score(P,Array(36).fill(1)).n]})})()"); ok(len(v)>=10 and all(x==[100,0,0] for x in v),f'{len(v)} تمثالًا: الكامل 100، والحجر كما هو 0، والممسوح 0'); await p.c.close()
async def solo(b,w=375,h=600):
    p=P(await b.new_context(viewport={'width':w,'height':h},has_touch=True),'محمد'); p.p=await p.c.new_page(); p.p.on('pageerror',lambda e: errs.append(str(e))); p.p.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    await p.p.goto(SOLO); await p.p.wait_for_timeout(600); await p.p.click('#solo'); await p.who()
    for i in range(3): await p.p.wait_for_timeout([1500,2900,3200][i]); await p.p.screenshot(path=f'{X}demo{i+1}-{h}.png')
    await p.p.wait_for_function(f'{CUR}!==null',timeout=15000); await p.p.wait_for_timeout(700); await p.p.screenshot(path=f'{X}intro-{h}.png'); await fits(p,f'{w}×{h}')
    await when(p,4300); await p.p.screenshot(path=f'{X}mem-{h}.png'); q=await spot(p,0); await p.p.mouse.click(*q); ok(sum((await p.p.evaluate(CUR))['out'])==0,'ما ينحت أحد قبل وقته')
    await when(p,7600); x=await p.p.evaluate(CUR); z=[i for i,k in enumerate(x['keep']) if not k]
    q=await spot(p,z[0]); await p.p.mouse.click(*q); y=await p.p.evaluate(CUR); ok([i for i,o in enumerate(y['out']) if o]==[z[0]],'النقرة تشيل خانتها بالضبط')
    pair=next((i for i in z[1:] if i+1 in z and (i+1)%6),None)
    if pair is not None: # سحبة من خانة إلى جارتها
        a,c=await spot(p,pair),await spot(p,pair+1); await p.p.mouse.move(*a); await p.p.mouse.down(); await p.p.mouse.move(*c,steps=4); await p.p.mouse.up(); y=await p.p.evaluate(CUR); ok(y['out'][pair] and y['out'][pair+1] and sum(y['out'])==3-(pair==z[0] or pair+1==z[0]),'السحبة تشيل ما مرت عليه فقط')
    for i in z[:-1]:
        if not (await p.p.evaluate(CUR))['out'][i]: q=await spot(p,i); await p.p.mouse.click(*q)
        if i==z[len(z)//2]: await p.p.screenshot(path=f'{X}cut-{h}.png')
    y=await p.p.evaluate(CUR); ok(sum(y['out'])==len(z)-1,'كل ما نُقر انشال'); await p.p.click('#cvd'); await p.p.wait_for_timeout(700); await p.p.screenshot(path=f'{X}wait-{h}.png')
    await p.p.wait_for_function(f'({CUR}||{{}}).r0>0',timeout=30000)
    for i,t in enumerate([1000,1500]): await p.p.wait_for_timeout(t); await p.p.screenshot(path=f'{X}end{i+1}-{h}.png')
    await p.p.wait_for_selector('.res',timeout=20000); await p.p.wait_for_timeout(1900); await p.p.screenshot(path=f'{X}show-{h}.png'); await fits(p,'لوحة النتيجة'); g=await p.p.evaluate("[...document.querySelectorAll('.pt')].map(e=>+e.textContent)"); ok(len(g)==4 and g==sorted(g,reverse=True) and g[0]==5,f'النقاط {g}')
    # الجولة الثانية: تكسير عشوائي حتى يطيح التمثال
    await p.p.wait_for_function(f'({CUR}||{{}}).n>7200',timeout=40000); await p.p.evaluate("(()=>{const u=Core.list.carve.ui.cur;u.P.keep.forEach((k,i)=>{if(k&&i%4)u.hit(i)});u.finish()})()")
    await p.p.wait_for_function(f'({CUR}||{{}}).r0>0',timeout=30000); await p.p.wait_for_timeout(2700); await p.p.screenshot(path=f'{X}bad-{h}.png'); await p.p.wait_for_selector('.res',timeout=20000); await p.p.wait_for_timeout(1700); await p.p.screenshot(path=f'{X}bad-show-{h}.png'); await p.c.close()
async def roomy(b):
    k,(A,B)=await room(b,['محمد','عبدالرحمن'])
    for _ in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await go(k,[A,B],'carve'); ia,ib=await A.id(),await B.id(); ok(len(s['act'].split(','))==4,'أربعة في الجولة'); await when(A,7300); await when(B,7300)
    ok((await A.p.evaluate(CUR))['keep']==(await B.p.evaluate(CUR))['keep'],'نفس التمثال على الجهازين'); await A.p.evaluate(AUTO,[0,330]); await B.p.evaluate(AUTO,[4,500]); await asyncio.sleep(3); await A.p.screenshot(path=X+'room.png'); await B.p.evaluate('clearInterval(_a)'); await asyncio.sleep(.6)
    x=await B.p.evaluate(CUR); await B.p.reload(); await B.p.wait_for_timeout(500)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(f'({CUR}||{{}}).v',timeout=25000); y=await B.p.evaluate(CUR); ok(y['out']==x['out'] and sum(x['out'])>0,f"بعد التحديث رجع نحته: {sum(x['out'])} ثم {sum(y['out'])}")
    await B.p.evaluate(AUTO,[4,120]); s=await until(k,lambda s:s['ph']=='show',45); a=db(f"{k}/a/{s['k']}"); ok(all(a[i].get('f') for i in s['act'].split(',')),'كل واحد كتب نتيجته'); print(json.dumps({i[:4]:a[i]['f'] for i in a}),s['res']['gain'])
    ok(a[ia]['f']['n']==100 and 0<a[ib]['f']['n']<100,'النسخة الكاملة 100 والناقصة أقل'); rk=await A.p.evaluate("([s,a])=>Core.list.carve.rank(s,a)",[s,a]); rb=await B.p.evaluate("([s,a])=>Core.list.carve.rank(s,a)",[s,a]); ok(rk==rb and ','.join(rk['ord'])==s['res']['ord'],'الترتيب نفسه على الجهازين والمحفوظ'); ok(s['res']['gain'][ia]==5,'الأول 5'); tb=[5,3,2,1]; ok(all(s['res']['gain'][i]==(tb[rk['place'][i]] if rk['ok'][i] else 1) for i in rk['ord']),'النقاط 5/3/2 للناجحين و1 للبقية')
    await asyncio.sleep(2); await B.p.screenshot(path=X+'room-show.png')
    # الجولة الثانية: لا يلعب أحد من البشر
    await until(k,lambda s:s['ph']=='play' and s['r']==1,25); s=await until(k,lambda s:s['ph']=='show' and s['r']==1,60); ok(s['res']['n'][ia]==0 and s['res']['gain'][ia]==1 and s['res']['ok'][ia]==0,'من لم ينحت 0% ونقطة المشاركة')
    for p in(A,B): await p.c.close()
    db(k,'DELETE')
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for _ in range(7): await A.p.click('#bot'); await asyncio.sleep(.6)
    T=await new(b,'شاشة',1280,720); await T.open('&tv=1&g='+k); s=await go(k,[A],'carve'); ok(len(s['act'].split(','))==8,'ثمانية في الجولة'); await when(T,4000); await T.p.screenshot(path=X+'tv-mem.png'); await when(A,7300); await A.p.evaluate(AUTO,[1,600]); await when(T,14000); await T.p.screenshot(path=X+'tv.png'); await A.p.screenshot(path=X+'eight.png')
    v=await T.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('#cvd').length]"); ok(v[0]<=0 and v[1]<=0 and v[2]==0,'شاشة العرض بلا تمرير ولا أزرار')
    await T.p.wait_for_function("Core.list.carve.ui.cur&&Core.list.carve.ui.cur.R0!==Infinity",timeout=40000); await asyncio.sleep(2.6); await T.p.screenshot(path=X+'tv-end.png'); await A.p.screenshot(path=X+'eight-end.png')
    s=await until(k,lambda s:s['ph']=='show',45); await asyncio.sleep(3); await T.p.screenshot(path=X+'tv-show.png'); await A.p.screenshot(path=X+'eight-show.png'); await fits(A,'نتيجة الثمانية'); await fits(T,'نتيجة الثمانية على الشاشة'); print(s['res']['gain'],s['res']['n'])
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
