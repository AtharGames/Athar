"""دوس وأنا ألف: python3 tests/duo.py [عدد الآليين] [out|reload]
لاعبان حقيقيان في سيارة واحدة: أحدهما يلف والآخر يدعس من جهاز آخر، ثم التبديل والوصول. out: يقطع أحدهما في النص فيكمل صاحبه مع آلي. reload: يحدّث صاحب الدركسون صفحته في النص"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
S="""(()=>{const u=Core.list.duo.ui,E=u.eng;if(!E||E.mine<0)return null;const k=E.cars[E.mine],S=k.S,C=E.C,t=E.now();if(!S)return null;const d=C.D.find(q=>S.y<q.top+1&&S.y>q.y0-12);
let x=C.cx(S.y+8);C.O.forEach(o=>{if(o.y>S.y-.5&&o.y<S.y+11&&Math.abs(o.x-x)<o.r+1.4)x=o.x+(C.cx(o.y)>=o.x?1:-1)*(o.r+1.6)});
return {t,r:E.role(t),host:!!k.B,x:S.x,y:S.y,v:S.v,b:S.b,aim:x,left:d?d.top-S.y:99,end:!!k.end,L:C.L}})()"""
async def main():
    nb=int(sys.argv[1]) if len(sys.argv)>1 else 0; out='out' in sys.argv; shots=os.environ.get('SHOTS')
    async with async_playwright() as pw:
        b=await launch(pw); k,ps=await room(b,['محمد','سعد'])
        for _ in range(nb): await ps[0].p.click('#bot'); await ps[0].p.wait_for_timeout(250)
        s=await begin(k,ps,'duo',2); B=[None]*2; down=[False]*2; gap=[]; hosts=set(); roles=[set(),set()]; cut=False; pt=[]; again=[0]
        for p in ps: await p.p.wait_for_selector('#fld canvas',timeout=30000); f=await p.p.locator('#fld .field').bounding_box(); pt.append((f['x']+f['width']/2,f['y']+f['height']*.75))
        async def play(i):
            nonlocal cut
            p=ps[i].p; m=p.mouse; x0,y0=pt[i]
            while True:
                try: q=await p.evaluate(S)
                except Exception: return
                if not q or st(k)['ph']!='play': return
                B[i]=q; roles[i].add(q['r']); hosts.add((i,q['r'])) if q['host'] else None
                if out and i==1 and q['t']>14000: cut=True; await ps[1].c.close(); return
                if 'reload' in sys.argv and q['r']=='steer' and not again[0] and q['t']>14000:
                    y0_=q['y']; again[0]=y0_; await m.up(); down[i]=False; await p.reload(); await p.wait_for_function("Core.list.duo&&Core.list.duo.ui.eng&&Core.list.duo.ui.cur",timeout=30000); q=await p.evaluate(S); ok(q and q['y']>y0_-3 and q['b']<=6,f"رجع بعد التحديث في مكانه: قبل {y0_:.0f} وبعد {q['y']:.0f}"); continue
                if B[0] and B[1] and abs(B[0]['t']-B[1]['t'])<250 and q['t']>5000 and not cut: gap.append(abs(B[0]['y']-B[1]['y']))
                want=q['t']>3300 and (q['r']=='steer' or not(q['left']<8 and q['v']>5.5) and q['v']<10.5)
                if 31300<q['t']<33300: want=False
                if want and not down[i]: await m.move(x0,y0); await m.down(); down[i]=True
                if not want and down[i]: await m.up(); down[i]=False
                if q['r']=='steer' and down[i]: await m.move(x0+max(-1,min(1,(q['aim']-q['x'])*.6))*46,y0)
                if shots and i==0 and int(q['t']/9000)!=getattr(play,'n',-1): play.n=int(q['t']/9000); [await z.p.screenshot(path=f'{shots}/duo-r{play.n}-{j}.png') for j,z in enumerate(ps) if not(cut and j)]
                if q['end']: return
                await asyncio.sleep(.04)
        await asyncio.gather(*[play(i) for i in range(2)])
        s=await until(k,lambda s:s['ph']=='show',50); ids=[await p.id() for p in ps[:1 if cut else 2]]; a=db(f"{k}/a/{s['k']}"); R=s['res']; act=s['act'].split(',')
        for i in act: print(i,(a.get(i) or {}).get('f'),'نقاط',R['gain'].get(i))
        ok(all((a.get(i) or {}).get('f') for i in act if not (cut and i not in ids and i==act[1])),'الكل كتب نتيجته')
        f=(a[ids[0]] or {}).get('f'); ok(f and f['o']==1,f"وصلت السيارة، طاح {f and f['d']}")
        if not out:
            ok(R['gain'][ids[0]]==R['gain'][ids[1]] or s.get('duel'),'الاثنان بنفس النقاط'); ok(all('steer' in r and 'pedal' in r for r in roles),'كل واحد لفّ ودعس'); ok({h for h,_ in hosts}=={0,1} and (again[0] or all(r=='steer' for _,r in hosts)),f'صاحب الدركسون يحسب السيارة {sorted(hosts)}')
            gap.sort(); ok(gap and gap[len(gap)//2]<2.5,f"الجهازان يريان السيارة في المكان نفسه (وسيط الفرق {gap[len(gap)//2]:.2f}، 90٪ {gap[int(len(gap)*.9)]:.2f})")
        if shots: await ps[0].p.wait_for_timeout(2500); await ps[0].p.screenshot(path=f'{shots}/duo-res2.png')
        e=[x for x in errs if '404' not in x and 'GPU' not in x and 'ReadPixels' not in x and not (cut and 'سعد' in x)]; ok(not e,f'لا أخطاء {e[:3]}'); await b.close(); print('فشل' if bad else 'تم'); sys.exit(bool(bad))
asyncio.run(main())
