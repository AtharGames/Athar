"""قولف بالدور: أربع نوافذ بقواعد الحماية الفعلية. python3 tests/golf.py [1|2|3]  (1 أربعة لاعبين، 2 لاعبان، 3 قواعد البيانات)"""
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib; lib.BASE=BASE=BASE+'&flat=1' # منطق الدور بالعرض الخفيف، والعرض ثلاثي الأبعاد له فحص مستقل
OUT='/tmp/m-'
STATE="""(()=>{const V=Golf.ui.cur,s=Golf.ui.st;if(!V||!s)return null;const E=V.E;return JSON.stringify({turn:s.turn,i:E.i,k:E.k,ready:E.ready,n:E.n,b:Object.fromEntries(E.ids.map(i=>{const b=E.balls[i];return [i,b.off?null:b.in?'in':[+b.x.toFixed(1),+b.y.toFixed(1)]]}))})})()"""
async def state(p):
    r=await p.p.evaluate(STATE); return json.loads(r) if r else None
def turns_(k):
    w=db(k+'/w/'+st(k)['k']) or []; return w if isinstance(w,list) else [w[x] for x in sorted(w,key=int)]
async def wait_turn(p,who=None,t=40):
    for _ in range(t*5):
        s=await state(p)
        if s and s['turn'] and (who is None or s['turn']==who): return s
        await asyncio.sleep(.2)
    raise Exception('ما جاء الدور')
async def shoot(p,smart=True): return await p.p.evaluate("(()=>{const V=Golf.ui.cur,E=V.E,b=E.balls[V.E.ids.find(i=>i===Golf.ui.st.c.me)];const s=Golf.think(V.L,b,E.k,30,.4);return V.hit(s.a,s.b,Math.hypot(s.a,s.b)/Golf.MAXV)})()")
async def finish(k,ps,ids,limit=170):
    """يلعب كل واحد في دوره حتى تنتهي الحفرة"""
    r=st(k)['r'],st(k).get('duel',{}).get('i') if st(k).get('duel') else None; me={ids[p.name]:p for p in ps}
    for _ in range(limit*4):
        s=st(k)
        if s['ph']!='play': return s
        for i,p in me.items():
            try: z=await state(p)
            except Exception: continue
            if z and z['turn']==i: await shoot(p); break
        await asyncio.sleep(.25)
    raise Exception('ما انتهت الحفرة')
async def four(b):
    # خمس حفر من الخمس عشرة: فحص الصدمة يضع كرتين عند (300,400)، وفي بقية الحفر هناك مبنى، أو نهر يرجع الكرة لمكانها
    k,ps=await room(b,['محمد','سعد','فهد','ريان']); A,B,C,D=ps; ids={p.name:await p.id() for p in ps}; by={ids[p.name]:p for p in ps}
    s=await begin(k,ps,'golf.ev4',4); z=await wait_turn(A); first=z['turn']; ok(all([(await wait_turn(p))['turn']==first for p in ps]),'الأجهزة الأربعة متفقة على صاحب الدور')
    other=[p for i,p in by.items() if i!=first][0]; r=await other.p.evaluate("(()=>{const r=document.querySelector('.field').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); x,y=r[0]+r[2]/2,r[1]+r[3]*.55
    async def drag(p): await p.p.mouse.move(x,y); await p.p.mouse.down(); await p.p.mouse.move(x,y+80,steps=4); await p.p.mouse.up()
    await drag(other); await asyncio.sleep(1); ok(len(turns_(k))==0,'من ليس دوره لا يقدر يضرب'); await A.p.screenshot(path=OUT+'turn.png')
    await drag(by[first]); await asyncio.sleep(1); ok(len(turns_(k))==1,'صاحب الدور يضرب بالسحب'); seq=[first]
    for _ in range(3): z=await wait_turn(A); seq.append(z['turn']); await wait_turn(by[z['turn']],z['turn']); await shoot(by[z['turn']]); await asyncio.sleep(.8) # يضرب حين يصل الدور إلى شاشته هو
    ok(sorted(seq)==sorted(ids.values()),'الدور مرّ على الأربعة بلا تكرار'); await wait_turn(A); await asyncio.sleep(.5); q=[await state(p) for p in ps]; ok(all(v['b']==q[0]['b'] for v in q),'مواضع الكرات متطابقة على الأجهزة'); await A.p.screenshot(path=OUT+'r1.png')
    # اصطدام: نضع كرتين متقاربتين عبر سجل الدور ونضرب واحدة على الثانية
    z=await wait_turn(A); me=z['turn']; idx=st(k)['act'].split(','); vic=[i for i in idx if i!=me and z['b'][i] not in('in',None)][0]; rec={'id':me,'k':z['k'],'a':0,'b':-380,'h':sum(1<<n for n,i in enumerate(idx) if z['b'][i]=='in')}
    for n,i in enumerate(idx): v=z['b'][i]; rec[f'x{n}'],rec[f'y{n}']=(60+n*30,440) if v in(None,'in') else v
    rec[f'x{idx.index(me)}'],rec[f'y{idx.index(me)}']=300,440; rec[f'x{idx.index(vic)}'],rec[f'y{idx.index(vic)}']=300,400
    db(f"{k}/w/{st(k)['k']}/{z['i']}",'PUT',rec); await asyncio.sleep(3.5); q=[await state(p) for p in ps]; v=q[0]['b'][vic]; ok(v=='in' or abs(v[1]-400)>25 or abs(v[0]-300)>25,f'الكرة المصدومة تغيّر مكانها: من [300,400] إلى {v}'); ok(all(u['b']==q[0]['b'] for u in q),'والكل يراها في مكانها الجديد')
    # صاحب الدور يغلق المتصفح: يمر الدور ولا تتوقف اللعبة
    z=await wait_turn(A); g=by[z['turn']]; n0=len(turns_(k)); await g.p.close(); rest=[p for p in ps if p is not g]; t0=asyncio.get_event_loop().time()
    for _ in range(60):
        y2=await state(rest[0])
        if y2 and y2['turn'] and y2['turn']!=z['turn']: break
        await asyncio.sleep(.2)
    ok(asyncio.get_event_loop().time()-t0<8,'خروج صاحب الدور ينقله لمن بعده'); before=(await state(rest[0]))['n'][z['turn']]
    await g.open('&g='+k); await wait_turn(g); y3=await state(g); y4=await state(rest[0]); ok(y3['n']==y4['n'] and y3['b']==y4['b'],'رجع ويرى نفس الكرات والضربات')
    s=await finish(k,ps,ids); r=s['res']; print('     ',{n:(r['n'][i],r['ok'][i],r['gain'][i]) for n,i in ids.items()}); ok(s['ph']=='show','انتهت الحفرة ووصلت النتائج')
    # الجولة 2: أحدهم لا يضرب: تنتهي مهلته ويضيع دوره
    s=await until(k,lambda s:s['ph']=='play' and s['r']==1); z=await wait_turn(A); t0=asyncio.get_event_loop().time()
    while len(turns_(k))==0 and asyncio.get_event_loop().time()-t0<20: await asyncio.sleep(.3)
    w=turns_(k); ok(len(w)==1 and w[0].get('z')==1 and 9<asyncio.get_event_loop().time()-t0<17,'انتهاء المهلة يمرّر الدور')
    await A.p.close(); s=await finish(k,[B,C,D],ids); ok(s['ph']=='show' and s['res']['n'].get(ids['محمد']) is not None,'خروج القائد لا يوقف الحفرة'); await A.open('&g='+k)
    s=await until(k,lambda s:s['ph']=='play' and s['r']==2); s=await finish(k,ps,ids); s=await until(k,lambda s:s['ph']=='play' and s['r']==3); s=await finish(k,ps,ids); s=await until(k,lambda s:s['ph']=='end',20); w=s['win'].split(','); ok(all(s['sc'][x]==max(s['sc'].values()) for x in w),'الفائز صاحب أعلى رصيد')
    for p in ps: await p.c.close()
async def two(b):
    k,ps=await room(b,['نواف','تركي']); A,B=ps; ids={p.name:await p.id() for p in ps}; await A.p.click('#bot'); await asyncio.sleep(.5); s=await begin(k,ps,'golf',2); s=await finish(k,ps,ids); bot=[i for i in s['act'].split(',') if i not in ids.values()][0]; ok(s['res']['n'][bot]>=1,f"الآلي لعب أدواره: {s['res']['n'][bot]} ضربات، دخلت {s['res']['ok'][bot]}")
    db(f'{k}/p/{bot}','DELETE'); await B.p.close(); await until(k,lambda s:s['ph']=='wait',40); await B.open('&g='+k); s=await until(k,lambda s:s['ph']=='play',15); ok(bool(s.get('duel')),'بقاء واحد يوقف الغرفة، وعودة الثاني تفتح المواجهة'); n=0
    while st(k)['ph']!='end' and n<4: await until(k,lambda s:s['ph']=='play'); await finish(k,ps,ids); await until(k,lambda s:s['ph'] in('play','end'),14); n+=1
    ok(st(k)['ph']=='end',f'المواجهة انحسمت بعد {n}')
async def rules():
    now={'.sv':'timestamp'}; L={'v':1,'ph':'lobby','g':'golf','gs':'golf','gm':1,'r':0,'R':5,'seed':'x','t0':now,'d':0,'host':'aaaaaaaa','at':now}; k='abcd'; no=(401,403); F={'o':1,'n':1,'t':1,'d':0}; T={'id':'aaaaaaaa','k':9,'a':1.5,'b':-2,'h':0,'x0':5,'y0':6}
    ok(db('','GET',None,False) in no,'قراءة كل الغرف مرفوضة'); ok(db('zzzz/s','PUT',L,False) in no,'رمز غير صالح مرفوض'); db(k,'DELETE'); ok(isinstance(db(k+'/s','PUT',L,False),dict),'إنشاء غرفة مسموح'); ok(db(k+'/s','PUT',{**L,'v':5},False) in no,'قفز المراحل مرفوض'); ok(db(k,'DELETE',None,False) in no,'حذف غرفة نشطة مرفوض')
    db(k+'/p/aaaaaaaa','PUT',{'n':'س','j':1,'av':'00','on':True},False); ok(db(k+'/a/1-0-0/aaaaaaaa/f','PUT',F,False) in no,'نتيجة خارج وقت اللعب مرفوضة'); db(k+'/s','PATCH',{'ph':'play','k':'1-0-0','d':400000}); ok(isinstance(db(k+'/a/1-0-0/aaaaaaaa/f','PUT',F,False),dict),'نتيجة في وقتها مقبولة'); ok(db(k+'/a/1-0-0/aaaaaaaa/f','PUT',F,False) in no,'تغيير النتيجة مرفوض')
    ok(isinstance(db(k+'/w/1-0-0/0','PUT',T,False),dict),'سجل الدور مقبول'); ok(db(k+'/w/1-0-0/0','PUT',T,False) in no,'تغيير دور سابق مرفوض'); ok(db(k+'/w/1-0-0/1','PUT',{**T,'msg':'نص'},False) in no,'نص غريب في السجل مرفوض'); db(k+'/s/at','PUT',1); ok(db(k,'DELETE',None,False) is None,'الغرفة المنتهية تُحذف')
async def main():
    part=sys.argv[1] if len(sys.argv)>1 else '123'
    async with async_playwright() as pw:
        b=await launch(pw)
        if '1' in part: await four(b)
        if '2' in part: await two(b)
        if '3' in part: await rules()
        await b.close()
    print('أخطاء الكونسول:',[e for e in errs if 'GPU' not in e][:6]); print('الخلاصة:','كلها نجحت' if not bad else 'فشل: '+' | '.join(bad))
asyncio.run(main())
