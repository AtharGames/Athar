"""وضع الفرق ولعبة سريعة بغرف حقيقية: غرفة الانتظار، ثم جولة من كل لعبة بلاعبين وآليين اثنين.
   python3 khabsa/tests/teams.py [lobby] [لعبة …]   (بلا أسماء: الكل)"""
import sys
from lib import *
ALL='lobby golf salt duo tile pass climb carve trap sneak sort train race bounce lift slide pin half stack tidy build wagha habsha thalj'.split()
def team(s): T=s['act'].split('|'); return [x.split(',') for x in T],{i:t for t,l in enumerate(T) for i in l.split(',')}
def rows(v): return [x for x in (v if isinstance(v,list) else (v or {}).values()) if x] # القاعدة ترجع المفاتيح المتتابعة قائمة
def check(g,k,s):
    """لا أحد في السجل يضر خويه"""
    T,S=team(s); act=T[0]+T[1]; a=(db(k+'/a') or {}).get(s['k']) or {}; w=rows((db(k+'/w') or {}).get(s['k'])); n=0; bad_=[]
    def ev(i,j,what):
        nonlocal n; n+=1
        if i!=j and i in S and j in S and S[i]==S[j]: bad_.append((what,i,j))
    for i in act:
        q=(a.get(i) or {}).get('s') or {}; q=enumerate(q) if isinstance(q,list) else ((int(x),y) for x,y in q.items())
        for x,e in q:
            if not isinstance(e,dict): continue
            if x>=750 and 'j' in e and g!='wagha': ev(act[int(e['j'])],i,'رمية شاغب')
            elif g=='tidy' and 'to' in e and isinstance(e['to'],(int,float)) and 0<=e['to']<len(act): ev(i,act[int(e['to'])],'رمى عليه')
            elif g=='pin' and x<500 and 'j' in e: ev(i,act[int(e['j'])],'طق بالونته')
            elif g=='wagha' and e.get('k')==1: ev(i,act[int(e['j'])],'ضربه')
    for e in w:
        if g=='pass' and e.get('q')==0: ev(e['id'],e['to'],'مرّر له')
        if g=='lift' and e.get('q')==0 and e.get('to'): ev(e['id'],e['to'],'سرق منه')
        if g=='habsha' and e.get('z')!=3 and e.get('to'): ev(e['id'],e['to'],'مسكه')
    return n,bad_
def side(j): f=j%1; return .25 if .2<f<.3 else .5 if .45<f<.55 else 0 # الفريق من كسر وقت الدخول، وفوقه تتمّة رمز الكرتون (Core.flag)
async def lobby(b):
    k,(A,B,C)=await room(b,['محمد','سعد','فهد']); await A.p.click('#q5'); s=await until(k,lambda s:'five' in s['gs'],10); ok(s['gs']=='five' and s['R']==5,'لعبة سريعة: خمس عشوائية')
    await A.p.click('[data-vs="1"]'); s=await until(k,lambda s:'vs' in s['gs'],10); ok(s['gs']=='five,vs','مع الفرق'); await A.p.wait_for_timeout(1500)
    P=db(k+'/p'); fr={side(P[i]['j']) for i in P}; ok(fr=={.25,.5},'كل واحد في فريق، والفريقان موجودان'); i=await B.id(); f0=side(P[i]['j'])
    await B.p.click(f'[data-seat="{i}"]'); await B.p.wait_for_timeout(800); ok(side(db(k+'/p/'+i)['j'])==.75-f0,'اللاعب يبدّل فريقه بنفسه')
    await A.p.click('#bot'); await A.p.wait_for_timeout(1200); P=db(k+'/p'); ok(all(side(P[x]['j']) for x in P),'الآلي ينضم للفريق الأقل')
    await A.p.click(f'[data-seat="{i}"]'); await A.p.wait_for_timeout(400); await A.p.click('[data-flip]'); await A.p.wait_for_timeout(800); ok(side(db(k+'/p/'+i)['j'])==f0,'والقائد ينقله')
    sd=await A.p.evaluate("([s,p])=>{for(let i=0;i<99;i++)if(Core.start(Object.assign({},s,{seed:'tm'+i}),p,0,false).g!=='golf')return 'tm'+i}",[st(k),db(k+'/p')]); db(k+'/s','PATCH',{'seed':sd}); await A.p.wait_for_timeout(500) # القولف أول لعبة يطيل الجولة لأن اللاعبين هنا واقفون
    await A.p.click('#st'); s=await until(k,lambda s:s['ph']=='demo',15); L=await new(b,'متأخر'); await L.open('&g='+k); await L.who(); await L.p.wait_for_timeout(2500); j=await L.id(); ok(side(db(k+'/p/'+j)['j']) in(.25,.5),'من دخل متأخرًا انضم لفريق')
    for x in (A,B,C,L):
        try: await x.p.click('#sk',timeout=6000)
        except Exception: pass
    s=await until(k,lambda s:s['ph']=='play',40); ok(s['act'].count('|')==1 and j in s['act'] and set(s['sc'])>={'teamred0','teamblu1'},'الجولة بفريقين، والمتأخر معهم')
    await B.p.reload(); await B.p.wait_for_selector('#vsb',timeout=40000); ok(True,'حدّث الصفحة ورجع لفريقه'); s=await until(k,lambda s:s['ph']=='show',150); g=s['res']['gain']; ok(g['teamred0']+g['teamblu1'] in(1,2),f"نقطة الجولة {g['teamred0']}-{g['teamblu1']}")
    s=await until(k,lambda s:s['ph']=='board',30); T,S=team(s); two=[x for x in (A,B,C,L) if S[await x.id()]==1]; bots=[i for i in T[1] if db(k+'/p/'+i).get('b')]
    for i in bots: db(k+'/p/'+i+'/on','PUT',False)
    for x in two: await x.p.close()
    if A not in two:
        s=await until(k,lambda s:s['ph']=='wait',90); await A.p.wait_for_timeout(900); ok('غاب' in await A.p.inner_text('h1'),'خرج فريق كامل: الغرفة تنتظره')
        for i in bots: db(k+'/p/'+i+'/on','PUT',True)
        if two: await two[0].open('&g='+k); 
        s=await until(k,lambda s:s['ph'] in('play','demo'),40); ok(True,'رجع واحد منهم فكملت')
async def one(b,g):
    k,ps=await room(b,['محمد','سعد']); A,B=ps; big=g in('wagha','habsha','thalj'); db(k+'/s','PATCH',{'gs':g+',vs','g':g,'R':2 if big else 3}); await A.p.wait_for_timeout(1500)
    for _ in range(2): await A.p.click('#bot'); await A.p.wait_for_timeout(900)
    s=await begin(k,ps,g+',vs',2 if g in('habsha','thalj') else 3); T,S=team(s); ok(len(T)==2 and len(T[0])==len(T[1])==2,f'{g}: اثنان ضد اثنين')
    await A.p.wait_for_timeout(5000); await A.p.screenshot(path=f'/tmp/kt/T_{g}.jpg',type='jpeg',quality=80)
    e=s; s=await until(k,lambda s:s['ph']=='show',260); n,x=check(g,k,e); r=s['res']; v=[r['n']['teamred0'],r['n']['teamblu1']]; q=[r['gain']['teamred0'],r['gain']['teamblu1']]
    ok(not x,f'{g}: لا ضرر بين الخويين ({n} حدث) {x[:3]}'); ok(sum(q)==10 if g in('habsha','thalj') else q==[int(v[0]>=v[1]),int(v[1]>=v[0])],f'{g}: النتيجة {v} والنقاط {q}')
    await A.p.wait_for_timeout(1500); h=await A.p.inner_text('h1'); ok(('تعادل' in h) if v[0]==v[1] else ('الصقور' in h or 'للصقور' in h)==(v[0]>v[1]),f'{g}: العنوان «{h}»')
    z=[x for x in errs if 'GPU' not in x and '404' not in x and 'permission_denied' not in x.lower()]; errs.clear(); ok(not z,f'{g}: بلا أخطاء {z[:3]}') # الرفض: كاتب ثانٍ سبقه غيره
async def main():
    async with async_playwright() as pw:
        b=await launch(pw)
        for g in (sys.argv[1:] or ALL):
            try: await (lobby(b) if g=='lobby' else one(b,g))
            except Exception as e: ok(False,f'{g}: توقف {str(e)[:200]}')
            for c in list(b.contexts): await c.close()
        print('فشل' if bad else 'نجح الكل',bad); await b.close(); sys.exit(bool(bad))
asyncio.run(main())
