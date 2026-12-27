"""خط الفرز: القواعد، ثم جولة فردية (أزرار ولمس وسحب ولوحة مفاتيح)، ثم غرفة حقيقية (لاعبان + آليان) مع تحديث الصفحة، ثم ثمانية مع شاشة العرض.
python3 tests/sort.py [unit] [solo] [room] [tv]   والصور في /tmp/shots/sort-*.png"""
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
SOLO='http://127.0.0.1:'+__import__('os').environ.get('KH_PORT','8124')+f'/khabsa/index.html?lite=1&only=sort'; OUT='/tmp/shots'; os.makedirs(OUT,exist_ok=True)
# لاعب داخل المتصفح يضغط الأزرار الفعلية: err نسبة الغلط، و_bad عدد غلطات متتالية مطلوبة
AUTO='''(err)=>{window._err=err;window._bad=window._bad||0;if(window._a)return;window._a=setInterval(()=>{const G=Core.list.sort,u=G.ui.cur;if(!u||!u.B||u.B.out||window._stop)return;const t=u.now(),x=u.P.I[u.B.i];if(!x||t<u.B.u||G.prog(x,t)<.6)return;let d=x.d;if(window._bad>0){window._bad--;d=(d+1)%2;}else if(Math.random()<window._err)d=(d+1)%2;const b=document.querySelector(`.srt>.srp [data-d="${d}"]`);if(b)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}))},40)}'''
CUR='(()=>{const u=Core.list.sort.ui.cur;return u&&u.B?{t:u.now(),i:u.B.i,s:u.B.s,w:u.B.w,u:u.B.u,q:u.B.q,out:u.B.out,x:u.P.I[u.B.i]||null}:null})()'
NEXT='(()=>{const G=Core.list.sort,u=G.ui.cur,x=u&&u.P.I[u.B.i];return !!x&&G.prog(x,u.now())>.45&&G.prog(x,u.now())<.8})()'
READY='Core.list.sort.ui.cur&&Core.list.sort.ui.cur.V&&Core.list.sort.ui.cur.V.ready()'
real=lambda: [e for e in errs if 'GPU stall' not in e and 'GroupMarker' not in e]
async def fits(p,t):
    v=await p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,Math.min(...[...document.querySelectorAll('.srt>.srp button')].map(b=>Math.min(b.offsetWidth,b.offsetHeight)))]"); ok(v[0]<=0 and v[1]<=0 and v[2]>=64,f'{t}: لا تمرير، وأصغر زر {v[2]}')
async def unit(b):
    p=await new(b,'و'); await p.open(); ev=p.p.evaluate; f=lambda n,d,t=9000:{'f':{'o':1 if n or d else 0,'n':n,'t':t,'d':d}}
    R=lambda act,a: ev("([s,a])=>Core.list.sort.rank(s,a)",[{'act':act},a])
    r=await R('a,b,c,d',{'a':f(18,2),'b':f(20,3),'c':f(18,1),'d':f(18,2,8000)}); ok(r['ord']==['b','c','d','a'] and r['ok']=={'a':0,'b':1,'c':1,'d':0},'النقاط ثم الأقل غلطًا ثم الأسرع، والنصف الأعلى ناجح')
    r=await R('a,b,c',{'a':{'m':{'i':9,'s':8,'w':1,'u':0,'q':100,'d':0,'g':1}},'b':f(3,4)}); ok(r['ord']==['a','b','c'] and r['n']=={'a':7,'b':3,'c':0},'المنقطع يُحسب من آخر ما فرز، ومن لم يلعب في الأخير')
    r=await R('a,b',None); ok(r['place']=={'a':0,'b':0} and r['ok']=={'a':0,'b':0},'ما فرز أحد: تعادل بلا نجاح')
    x=await ev("""[...Array(300)].map((_,i)=>{const P=Core.list.sort.plan({seed:'s'+i,k:'1-0-0'});return {n:P.F.map(f=>f.cats.length),end:P.end,I:P.I.map(x=>[x.T,x.f,x.d,x.k,x.c,P.F[x.f].cats[x.d]]),at:P.F.map(f=>f.at)}})""")
    ok(all(y['n']==[2,2,3] and y['end']<30800 for y in x),'جهتان ثم جهتان ثم ثلاث، وتنتهي القطع قبل الوقت'); ok(all(all(q[5] in (q[3],q[4]) for q in y['I']) for y in x),'كل قطعة تطابق لوحة جهتها'); ok(all(all(b[0]-a[0]>=600 for a,b in zip(y['I'],y['I'][1:])) for y in x),'بين كل قطعتين 0.6 ثانية على الأقل')
    ok(all(all(not(y['at'][f]<q[0]<y['at'][f]+1500) for q in y['I'] for f in (1,2)) for y in x),'لا تصل قطعة وقت إعلان القاعدة'); ok(all(all(len({q[2] for q in y['I'] if q[1]==f})==y['n'][f] for f in range(3)) for y in x),'كل الجهات مستعملة في كل مرحلة')
    g=await ev("""(()=>{const G=Core.list.sort,P=G.plan({seed:'q',k:'1-0-0'}),B=G.sorter(),r=[];for(let i=0;i<3;i++)r.push(G.act(B,P,P.I[i].T-300,1-P.I[i].d));const u=B.u,t=P.I[2].T-300,no=G.act(B,P,t+800,0);G.step(B,P,u-10);const w=B.w,sk=B.i;return {b:r.map(x=>!!x.bury),len:u-t,no,w,sk}})()"""); ok(g['b']==[False,False,True] and abs(g['len']-1500)<2 and g['no'] is None and g['w']==3 and g['sk']>=4,f'ثلاث غلطات سريعة تطمره 1.5 ثانية، وما يفوته وقتها ما ينحسب عليه {g}')
    g=await ev("""(()=>{const G=Core.list.sort,P=G.plan({seed:'q',k:'1-0-0'}),B=G.sorter();const e=G.act(B,P,P.I[0].T-P.I[0].V*.9,0);G.step(B,P,99999);return [e,B.w,B.s,B.out]})()"""); ok(g[0] is None and g[2]==0 and g[3]['n']==0 and g[3]['o']==0,f'ضغطة قبل ظهور القطعة لا تُحسب، والواقف يفوته كل شيء {g[3]}'); await p.c.close()
async def solo(b,w,h):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True); p=await c.new_page(); p.on('pageerror',lambda e: errs.append(str(e))); p.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    await p.goto(SOLO); await p.wait_for_timeout(600); await p.click('#solo'); await p.fill('#nm','محمد'); await p.click('#ok'); await p.wait_for_selector('#sk'); await p.wait_for_timeout(3900); await p.screenshot(path=f'{OUT}/sort-demo-{h}.png'); await p.wait_for_timeout(2300); await p.screenshot(path=f'{OUT}/sort-demo2-{h}.png'); await p.evaluate("document.querySelector('#sk')&&document.querySelector('#sk').click()")
    await p.wait_for_function(READY,timeout=20000); await p.screenshot(path=f'{OUT}/sort-intro-{h}.png'); await fits(p,f'{w}×{h}'); r=await p.evaluate("[...document.querySelectorAll('.srt>.srp button')].map(b=>[+b.dataset.d,b.getBoundingClientRect().left])"); ok(r[0][0]==1 and r[0][1]<r[1][1] and r[1][0]==0,'زر اليسار يسار فعلًا واليمين يمين')
    box=await p.locator('.field').bounding_box(); cx,cy=box['x']+box['width']/2,box['y']+box['height']*.6
    async def one(way):
        await p.wait_for_function(NEXT,timeout=15000); x=await p.evaluate(CUR); d=x['x']['d']; s=1 if d==0 else -1
        if way=='key': await p.keyboard.press('ArrowRight' if d==0 else 'ArrowLeft')
        elif way=='swipe': await p.mouse.move(cx,cy); await p.mouse.down(); await p.mouse.move(cx+s*20,cy); await p.mouse.move(cx+s*70,cy); await p.mouse.up()
        else: await p.mouse.click(cx+s*box['width']*.3,cy)
        y=await p.evaluate(CUR); ok(y['s']==x['s']+1 and y['w']==x['w'],{'key':'السهم','swipe':'السحب','tap':'النقر على نصف الملعب'}[way]+' يفرز للجهة الصحيحة')
    for k in ('key','swipe','tap'): await one(k)
    await p.evaluate(AUTO,0); await p.wait_for_selector('.sra',timeout=12000); await p.wait_for_timeout(450); await p.screenshot(path=f'{OUT}/sort-change-{h}.png'); await p.wait_for_function(NEXT,timeout=9000); await p.screenshot(path=f'{OUT}/sort-two-{h}.png'); await p.evaluate('window._bad=3'); await p.wait_for_function(f'(({CUR})||{{}}).u>0&&({CUR}).t>({CUR}).u-1000',timeout=9000); await p.screenshot(path=f'{OUT}/sort-bury-{h}.png'); x=await p.evaluate(CUR); ok(x['w']==3,'ثلاث غلطات متتالية تطمر')
    await p.wait_for_function(f"(()=>{{const G=Core.list.sort,u=G.ui.cur;if(!u)return true;const x=u.P.I[u.B.i];return !!x&&x.f===2&&x.d===2&&G.prog(x,u.now())>.45}})()",timeout=20000); await fits(p,f'{w}×{h} بثلاث جهات'); await p.screenshot(path=f'{OUT}/sort-three-{h}.png')
    await p.wait_for_function(f"(({CUR})||{{out:1}}).out",timeout=32000); x=await p.evaluate(CUR); print(x and x['out'])
    await p.wait_for_selector('.res',timeout=40000); await p.wait_for_timeout(2200); await p.screenshot(path=f'{OUT}/sort-show-{h}.png'); g=await p.evaluate("[...document.querySelectorAll('.pt')].map(e=>+e.textContent)"); ok(len(g)==4 and g[0]==5 and g[1]==3 and g[2:]==[1,1],f'النقاط {g}'); print((await p.inner_text('.res')).replace('\n',' | ')); await c.close()
async def go(k,ps,gs):
    s=st(k); db(k+'/s','PATCH',{'gs':gs,'g':gs,'R':3}); await asyncio.sleep(.5); await ps[0].p.evaluate("document.querySelector('#st').click()"); await until(k,lambda s:s['ph'] in('demo','play'))
    for p in ps: await p.p.evaluate("(()=>{const b=document.querySelector('#sk');if(b)b.click()})()")
    return await until(k,lambda s:s['ph']=='play')
async def check(k,A,ps):
    s=await until(k,lambda s:s['ph']=='show',50); a=db(f"{k}/a/{s['k']}"); ok(all(a.get(i,{}).get('f') for i in s['act'].split(',')),'كل واحد كتب نتيجته'); print(json.dumps({i[:4]:a[i]['f'] for i in a}),s['res']['gain'])
    rk=await A.p.evaluate("([s,a])=>Core.list.sort.rank(s,a)",[s,a]); ok(','.join(rk['ord'])==s['res']['ord'],'الترتيب المحفوظ يطابق الحساب'); tb=[5,3,2,1,1,1,1,1]; ok(all(s['res']['gain'][i]==(tb[rk['place'][i]] if rk['ok'][i] else 1) for i in rk['ord']),'النقاط 5/3/2 للناجحين و1 للبقية')
    await asyncio.sleep(2.4); T=[await p.p.evaluate("[...document.querySelectorAll('.res .nm small')].map(e=>e.textContent).join('|')") for p in ps]; ok(len(set(T))==1 and T[0],'كل الشاشات تعرض نفس النتيجة'); return s
async def roomy(b):
    k,(A,B)=await room(b,['محمد','عبدالرحمن'])
    for _ in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
    s=await go(k,[A,B],'sort'); ia,ib=await A.id(),await B.id(); ok(len(s['act'].split(','))==4,'أربعة في الجولة')
    for x in(A,B): await x.p.wait_for_function(READY,timeout=25000)
    e=[await x.p.evaluate("JSON.stringify(Core.list.sort.ui.cur.P)") for x in(A,B)]; ok(e[0]==e[1],'نفس القطع والقواعد عند اللاعبين')
    await A.p.evaluate(AUTO,.04); await B.p.evaluate(AUTO,0); await B.p.wait_for_function(f'(({CUR})||{{}}).s>=4',timeout=20000); await B.p.evaluate('window._bad=3'); await B.p.wait_for_function(f'(({CUR})||{{}}).u>0',timeout=20000); await asyncio.sleep(.55); await A.p.screenshot(path=f'{OUT}/sort-room.png'); m=db(f"{k}/a/{s['k']}/{ib}/m"); x=await B.p.evaluate(CUR); ok(m['w']==x['w'] and m['u']==x['u'],f'انطمار عبدالرحمن وصل للجميع {m}')
    await B.p.wait_for_function(f'({CUR}).i>=11',timeout=20000); await B.p.evaluate('window._stop=1'); await asyncio.sleep(.4); x=await B.p.evaluate(CUR); await B.p.reload(); await B.p.wait_for_timeout(500)
    if await B.p.query_selector('#ret'): await B.p.click('#ret')
    await B.p.wait_for_function(f'({CUR})!==null',timeout=20000); y=await B.p.evaluate(CUR); ok(y['s']==x['s'] and y['w']-x['w']<=1 and y['i']>=x['i'],f"بعد التحديث رجع بنقاطه: {x['s']}/{x['w']} ثم {y['s']}/{y['w']}، القطعة {x['i']} ثم {y['i']}"); await B.p.evaluate(AUTO,.05); await B.p.wait_for_timeout(1500); await B.p.screenshot(path=f'{OUT}/sort-back.png')
    await check(k,A,[A,B]); await A.p.screenshot(path=f'{OUT}/sort-room-show.png')
    # الجولة الثانية: محمد ما يلمس، وعبدالرحمن يغلط كل شيء
    await A.p.evaluate('window._stop=1'); await B.p.evaluate('window._bad=99'); s=await until(k,lambda s:s['ph']=='play' and s['r']==1,25); s=await until(k,lambda s:s['ph']=='show' and s['r']==1,48); a=db(f"{k}/a/{s['k']}"); print({i[:4]:a[i]['f'] for i in a}); ok(s['res']['n'][ia]==0 and s['res']['gain'][ia]==1 and a[ia]['f']['o']==0,'الواقف: صفر ونقطة مشاركة'); ok(s['res']['n'][ib]==0 and s['res']['gain'][ib]==1,'اللي يغلط كل شيء: صفر بلا سالب')
    for p in(A,B): await p.c.close()
    db(k,'DELETE')
async def tv(b):
    k,(A,)=await room(b,['محمد'])
    for _ in range(7): await A.p.click('#bot'); await asyncio.sleep(.6)
    T=await new(b,'شاشة',1280,720); await T.open('&tv=1&g='+k); s=await go(k,[A],'sort'); ok(len(s['act'].split(','))==8,'ثمانية في الجولة')
    for x in(A,T): await x.p.wait_for_function(READY,timeout=25000)
    await A.p.evaluate(AUTO,.08); at=lambda t: f"(()=>{{const u=Core.list.sort.ui.cur;return !u||u.now()>{t}}})()"
    await T.p.wait_for_function(at(7600),timeout=20000); await T.p.screenshot(path=f'{OUT}/sort-tv.png'); await A.p.screenshot(path=f'{OUT}/sort-eight.png'); await T.p.wait_for_function(at(25500),timeout=30000); await T.p.screenshot(path=f'{OUT}/sort-tv2.png'); await A.p.screenshot(path=f'{OUT}/sort-eight2.png')
    v=await T.p.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('.srp').length]"); ok(v==[0,0,0],'شاشة العرض بلا تمرير ولا أزرار'); await check(k,A,[A,T]); await T.p.screenshot(path=f'{OUT}/sort-tv-show.png'); await A.p.screenshot(path=f'{OUT}/sort-eight-show.png')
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
