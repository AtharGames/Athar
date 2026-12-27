"""سلّم بالمقلوب: الترتيب، ثم جولة فردية، ثم غرفة حقيقية (لاعبان + آليان) مع تحديث الصفحة في منتصف الجولة، ثم ثمانية لاعبين مع شاشة العرض.
python3 tests/climb.py [unit] [solo] [room] [tv]   والصور في /tmp/climb-*.png"""
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
SOLO='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=climb'
# لاعب آلي داخل المتصفح يضغط الأزرار الفعلية: r ضغطة في الثانية، e نسبة الخطأ
AUTO='''([r,e])=>{const G=Core.list.climb;clearInterval(window._a);window._a=setInterval(()=>{const u=G.ui.cur;if(!u||!u.M)return;const t=u.time(),w=u.P.q[u.M.i],rv=u.P.rev.some(([a,b])=>t>=a&&t<b);let d=rv?(w+2)%4:w;if(Math.random()<e)d=(d+1)%4;const b=document.querySelector(`.climb>.cpad [data-d="${d}"]`);if(b)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}))},1000/r)}'''
CUR='(()=>{const u=Core.list.climb.ui.cur;return u&&u.M?{t:u.time(),c:u.M.c,i:u.M.i,h:u.h(),f:u.M.f,wet:u.M.wet}:null})()'
real=lambda: [e for e in errs if 'GPU stall' not in e and 'GroupMarker' not in e]
async def fits(p,t):
    v=await p.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,Math.min(...[...document.querySelectorAll('.climb>.cpad button')].map(b=>Math.min(b.offsetWidth,b.offsetHeight)))]")
    ok(v[0]<=0 and v[1]<=0 and v[2]>=64,f'{t}: لا تمرير، وأصغر زر {v[2]} بكسل')
async def go(k,ps,gs): # مثل begin، ولا يفشل إن انتهى الشرح قبل الضغط (الجهاز بطيء)
    s=st(k); db(k+'/s','PATCH',{'gs':gs,'g':gs,'R':3}); await asyncio.sleep(.5); await ps[0].p.evaluate("document.querySelector('#st').click()"); await until(k,lambda s:s['ph'] in('demo','play'))
    for p in ps: await p.p.evaluate("(()=>{const b=document.querySelector('#sk');if(b)b.click()})()")
    return await until(k,lambda s:s['ph']=='play')
async def unit(b):
    p=await new(b,'و'); await p.open(); ev=p.p.evaluate
    R=lambda act,a: ev("([s,a])=>Core.list.climb.rank(s,a)",[{'act':act},a]); f=lambda o,n,t,d=0:{'f':{'o':o,'n':n,'t':t,'d':d}}
    r=await R('a,b,c,d',{'a':f(0,12,28000,20),'b':f(1,30,21000),'c':f(1,30,19000),'d':f(0,14,28000,14)}); ok(r['ord']==['c','b','d','a'] and r['ok']=={'a':0,'b':1,'c':1,'d':0},'الواصل أولًا بالوقت ثم الأعلى')
    r=await R('a,b,c,d',{'a':f(0,12,1,20),'b':f(0,12,1,22),'c':f(0,3,1,3)}); ok(r['ord'][:3]==['b','a','c'] and r['ok']=={'a':1,'b':1,'c':0,'d':0} and r['n']['d']==0,'لا أحد وصل: النصف الأعلى ناجح، ومن لم يكتب شيئًا في الأخير')
    r=await R('a,b',None); ok(r['place']=={'a':0,'b':0} and r['ok']=={'a':0,'b':0},'ما لعب أحد: تعادل بلا نجاح')
    r=await R('a,b',{'a':{'m':{'c':40,'i':50,'b':22}},'b':f(0,5,1,9)}); ok(r['ord'][0]=='a' and 5<r['n']['a']<30,'المنقطع يُحسب من آخر موضع')
    x=await ev("[1,2,3,4,5,6].map(i=>{const p=Core.list.climb.plan({seed:'s'+i,k:'1-0-0'});return [p.q.slice(),p.rev]})"); ok(all(a[1][0][0]>=8 and a[1][1][1]<28.4 for a in x),'أول مقلوب بعد 8 ثوانٍ، والثاني ينتهي قبل نهاية الجولة'); ok(all(all(len(set(q[i:i+3]))>1 for i in range(len(q)-2)) for q,_ in x),'لا يتكرر السهم ثلاثًا')
    await p.c.close()
async def solo(b,w=375,h=600):
    p=P(await b.new_context(viewport={'width':w,'height':h},has_touch=True),'محمد'); p.p=await p.c.new_page(); p.p.on('pageerror',lambda e: errs.append(str(e))); p.p.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    await p.p.goto(SOLO); await p.p.wait_for_timeout(600); await p.p.click('#solo'); await p.who(); await p.p.wait_for_timeout(2600); await p.p.screenshot(path=f'/tmp/climb-demo-{h}.png'); await p.p.click('#sk')
    await p.p.wait_for_timeout(1500); await fits(p,f'{w}×{h}'); await p.p.wait_for_function(f'({CUR}||{{}}).wet>0',timeout=9000); ok(True,'الواقف ينزل للنهر'); await p.p.wait_for_timeout(500); await p.p.screenshot(path=f'/tmp/climb-wet-{h}.png')
    await p.p.wait_for_function(f'({CUR}||{{}}).wet===0'); x=await p.p.evaluate(CUR); ok(0<x['h']<=2.01,f"يطلع من الماء من أول الدرج ({x['h']:.1f})")
    # لوحة المفاتيح: صح ثم غلط
    K=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']; w0=await p.p.evaluate('(()=>{const u=Core.list.climb.ui.cur;return u.P.q[u.M.i]})()'); a=await p.p.evaluate(CUR); await p.p.keyboard.press(K[w0]); b1=await p.p.evaluate(CUR); ok(b1['c']==a['c']+1 and b1['i']==a['i']+1,'السهم الصحيح من لوحة المفاتيح يطلّع درجة')
    w0=await p.p.evaluate('(()=>{const u=Core.list.climb.ui.cur;return u.P.q[u.M.i]})()'); await p.p.keyboard.press(K[(w0+1)%4]); b2=await p.p.evaluate(CUR); ok(b2['c']==b1['c']-2 and b2['i']==b1['i'],'الغلط ينزّل درجتين والسهم نفسه يبقى')
    await p.p.evaluate(AUTO,[3.4,.04]); await p.p.wait_for_selector('.csg.warn',timeout=12000); await p.p.screenshot(path=f'/tmp/climb-warn-{h}.png'); await p.p.wait_for_selector('.csg.rev'); await p.p.wait_for_timeout(1500); await p.p.screenshot(path=f'/tmp/climb-rev-{h}.png')
    await p.p.wait_for_selector('.res',timeout=40000); await p.p.wait_for_timeout(1800); await p.p.screenshot(path=f'/tmp/climb-show-{h}.png'); g=await p.p.evaluate("[...document.querySelectorAll('.pt')].map(e=>+e.textContent)"); ok(len(g)==4 and g[0]==5 and g==sorted(g,reverse=True),f'النقاط {g}'); await p.c.close()
async def roomy(b):
    k,(A,B)=await room(b,['محمد','عبدالرحمن'])
    for _ in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await go(k,[A,B],'climb'); ia,ib=await A.id(),await B.id(); await asyncio.sleep(2.5)
    ok(len(s['act'].split(','))==4,'أربعة في الجولة'); await A.p.evaluate(AUTO,[3.3,.03]); await B.p.evaluate(AUTO,[2,.05]); await asyncio.sleep(7); await A.p.screenshot(path='/tmp/climb-room.png');
    x=await B.p.evaluate(CUR); m=db(f"{k}/a/{s['k']}/{ib}/m"); await B.p.evaluate('clearInterval(_a)'); await asyncio.sleep(.4); x=await B.p.evaluate(CUR); await B.p.reload(); await B.p.wait_for_timeout(500)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(f'{CUR}!==null',timeout=20000); y=await B.p.evaluate(CUR); ok(y['i']==x['i'] or y['h']<2.1,f"بعد التحديث رجع لمكانه: {x['c']}/{x['i']} ثم {y['c']}/{y['i']}"); await B.p.evaluate(AUTO,[2,.05]); await B.p.wait_for_timeout(2500); await B.p.screenshot(path='/tmp/climb-back.png')
    s=await until(k,lambda s:s['ph']=='show',45); a=db(f"{k}/a/{s['k']}"); ok(all(a[i].get('f') for i in s['act'].split(',')),'كل واحد كتب نتيجته'); print(json.dumps({i[:4]:a[i]['f'] for i in a}),s['res']['gain'])
    rk=await A.p.evaluate("([s,a])=>Core.list.climb.rank(s,a)",[s,a]); ok(','.join(rk['ord'])==s['res']['ord'],'الترتيب المحفوظ يطابق الحساب'); o=rk['ord']; tb=[5,3,2,1]; ok(all(s['res']['gain'][i]==(tb[rk['place'][i]] if rk['ok'][i] else 1) for i in o),'النقاط 5/3/2 للناجحين و1 للبقية')
    await asyncio.sleep(2); await A.p.screenshot(path='/tmp/climb-room-show.png')
    # الجولة الثانية: لا أحد يلعب من البشر
    await A.p.evaluate('clearInterval(_a)'); await B.p.evaluate('clearInterval(_a)'); await until(k,lambda s:s['ph']=='play' and s['r']==1,25); s=await until(k,lambda s:s['ph']=='show' and s['r']==1,45); ok(s['res']['n'][ia]<=2 and s['res']['gain'][ia]==1,f"الواقف يبقى تحت ({s['res']['n'][ia]}) ويأخذ نقطة المشاركة")
    for p in(A,B): await p.c.close()
    db(k,'DELETE')
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for _ in range(7): await A.p.click('#bot'); await asyncio.sleep(.6)
    T=await new(b,'شاشة',1280,720); await T.open('&tv=1&g='+k); s=await go(k,[A],'climb'); ok(len(s['act'].split(','))==8,'ثمانية في الجولة'); await asyncio.sleep(3); await A.p.evaluate(AUTO,[2.6,.05]); await asyncio.sleep(5); await T.p.screenshot(path='/tmp/climb-tv.png'); await A.p.screenshot(path='/tmp/climb-eight.png')
    await asyncio.sleep(9); await T.p.screenshot(path='/tmp/climb-tv2.png'); await A.p.screenshot(path='/tmp/climb-eight2.png'); v=await T.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('.cpad').length]"); ok(v[0]<=0 and v[1]<=0 and v[2]==0,'شاشة العرض بلا تمرير ولا أزرار')
    s=await until(k,lambda s:s['ph']=='show',45); await asyncio.sleep(2.5); await T.p.screenshot(path='/tmp/climb-tv-show.png'); ok(sorted(s['res']['gain'].values(),reverse=True)[:4]==[5,3,2,1],f"نقاط الثمانية {sorted(s['res']['gain'].values())}"); await A.p.screenshot(path='/tmp/climb-eight-show.png')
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
