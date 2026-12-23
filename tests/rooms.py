"""ألعاب الجوالات: شاشة مقدّم وجوالات مشاركين في الوضع المحلي (?net=local) بلا اتصال بقاعدة البيانات."""
from common import SEEN, BASE, SHOTS
import asyncio,sys,random,re
from playwright.async_api import async_playwright
def watch(pg,n,er):
    pg.on('pageerror',lambda e:er.append(n+' PAGEERR '+str(e)[:200]))
    pg.on('console',lambda m:er.append(n+' '+m.text[:160]) if m.type=='error' and '404' not in m.text and 'ERR_' not in m.text else None)
async def crown(a, er, must=True):
    # منصة التتويج مفتوحة: نتخطاها من زرها
    if await a.locator('.fin .fin-skip').count(): await a.click('.fin .fin-skip'); await a.wait_for_timeout(500)
    elif must: er.append('التتويج ما فتح')
async def ov(p,n,w,bad):
    s=await p.evaluate('document.documentElement.scrollWidth')
    if s>w+1: bad.append((n,s))
async def snap(p,n): return None
async def new(c,w,h,n,er,url):
    p=await c.new_page()
    if 'play.html' in url and 'fleet' not in url:
        await p.goto(BASE()+'assets/athar.css'); await p.evaluate("Object.keys(localStorage).filter(k=>/(me|player)$/i.test(k)).forEach(k=>localStorage.removeItem(k))")
    p.on('close',lambda _:None); await p.set_viewport_size({'width':w,'height':h}); watch(p,n,er); await p.goto(url); await p.wait_for_timeout(900); return p
async def buzzer(b,w,h):
    er=[];bad=[];c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(SEEN)
    a=await new(c,w,h,'host',er,BASE()+'buzzer/?net=local'); await a.click('#createBtn'); await a.wait_for_timeout(900)
    code=await a.evaluate("(document.body.innerText.match(/[0-9٠-٩]{5}/)||[''])[0]"); code=''.join(str('٠١٢٣٤٥٦٧٨٩'.index(x)) if x in '٠١٢٣٤٥٦٧٨٩' else x for x in code)
    ps=[]
    for n in ('فهد','سعد','نورة'):
        q=await new(c,390,844,n,er,BASE()+'buzzer/play.html?net=local'); await q.fill('#codeInput',code); await q.fill('#nameInput',n); await q.click('#joinBtn'); await q.wait_for_timeout(600); ps.append(q)
    await a.bring_to_front(); await a.wait_for_timeout(500); await snap(a,f'buzzer_{w}_lobby'); res=[]
    for r in range(3):
        random.seed(r); od=ps[:]; random.shuffle(od)
        for q in od: await q.evaluate("document.querySelector('#bell').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,isPrimary:true,button:0})); document.querySelector('#bell').click()"); await q.wait_for_timeout(70)
        await a.wait_for_timeout(900)
        t=await a.evaluate("document.querySelector('#screen-room').innerText"); res.append(t.replace('\n',' | ')[:260])
        await snap(a,f'buzzer_{w}_press{r}')
        if r==0: await snap(ps[0],f'buzzer_{w}_phone')
        if r==1: await a.click('#wrongBtn'); await a.wait_for_timeout(500); await snap(a,f'buzzer_{w}_wrong'); await snap(od[0],f'buzzer_{w}_phonewrong')
        await a.click('#resetBtn'); await a.wait_for_timeout(500)
    await ov(a,'host',w,bad); await ov(ps[0],'ph',390,bad)
    return dict(bad=er+[f'تمرير أفقي {x}' for x in bad]+([] if len(res)==3 else ['الجولات ما اكتملت']))
WORDS={'إنسان':'محمد خالد سعد فهد نورة'.split(),'حيوان':'أسد'.split()}
async def huroof(b,w,h):
    er=[];bad=[];c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(SEEN)
    a=await new(c,w,h,'host',er,BASE()+'huroof/?net=local'); 
    try: await a.click('[data-v="manage"]',timeout=1500)
    except Exception as e: print('manage?',str(e)[:80])
    try: await a.click('[data-v="3"]',timeout=1500)
    except Exception: pass
    await a.click('#createBtn'); await a.wait_for_timeout(1000)
    code=await a.evaluate("(document.querySelector('#screen-room').innerText.match(/[0-9٠-٩]{5}/)||[''])[0]"); code=''.join(str('٠١٢٣٤٥٦٧٨٩'.index(x)) if x in '٠١٢٣٤٥٦٧٨٩' else x for x in code)
    ps=[]
    for n in ('فهد','سعد','نورة'):
        q=await new(c,390,844,n,er,BASE()+'huroof/play.html?net=local'); await q.fill('#codeInput',code); await q.fill('#nameInput',n); await q.click('#joinBtn'); await q.wait_for_timeout(700); ps.append(q)
    await a.bring_to_front(); await a.wait_for_timeout(500); await snap(a,f'huroof_{w}_lobby'); out=[]
    for r in range(3):
        await a.bring_to_front()
        await a.locator('#rollBtn').click(timeout=6000); await a.wait_for_timeout(3800)
        if r==0: await snap(a,f'huroof_{w}_letter')
        if await a.locator('#startBtn').is_visible(): await a.locator('#startBtn').click(timeout=6000)
        await a.wait_for_timeout(1500)
        L=await a.evaluate("document.querySelector('#room').innerText.replace(/\\n/g,' | ').slice(0,120)")
        for i,q in enumerate(ps):
            await q.bring_to_front(); await q.wait_for_timeout(300)
            inp=q.locator('#sheetForm input'); k=await inp.count()
            lt=await q.evaluate("(document.querySelector('#screen-game').innerText.match(/(?:^|\\s)([ا-ي])(?:\\s|$)/)||['','م'])[1]")
            for j in range(k): await inp.nth(j).fill(lt+['امد','وسى','الح'][i if j%2 else 0]+str(j) if False else lt+['ارق','ارق','اسم'][i])
            if r==0 and i==0: await snap(q,f'huroof_{w}_phone')
        await ps[0].bring_to_front(); await ps[0].locator('#doneBtn').click(timeout=5000); await a.bring_to_front(); await a.wait_for_timeout(5500)
        if r==0: await snap(a,f'huroof_{w}_stop')
        await a.wait_for_timeout(2500)
        if await a.locator('#allOk').is_visible(): await a.click('#allOk'); await a.wait_for_timeout(500)
        for s in ('#reviewNow','#approveBtn'):
            if await a.locator(s).is_visible():
                await a.locator(s).scroll_into_view_if_needed(); await snap(a,f'huroof_{w}_grade{r}'); await a.locator(s).click(); break
        await a.wait_for_timeout(1300)
        if await a.locator('#confirmYes').is_visible(): await a.click('#confirmYes'); await a.wait_for_timeout(1200)
        ph=await a.get_attribute('#room','data-ph'); out.append((L[:60],ph)); 
        if r==0: await snap(a,f'huroof_{w}_show')
        if r==2 and await a.locator('#finishBtn').is_visible(): await a.locator('#finishBtn').click(); await a.wait_for_timeout(400); await a.click('#confirmYes')  # ننهي بعد ثلاث جولات ونعلن الفائز
        elif await a.locator('#nextBtn').is_visible(): await a.locator('#nextBtn').click(); await a.wait_for_timeout(1000)
    await a.wait_for_timeout(1500); early=await ps[1].evaluate("document.body.innerText"); await crown(a,er); er+=(['الجوال كشف الفائز قبل الشاشة'] if 'الترتيب النهائي' in early else [])
    await a.wait_for_timeout(1200); er+=([] if 'الترتيب النهائي' in await ps[1].evaluate("document.body.innerText") else ['الجوال ما وصلته النتيجة بعد التتويج']); await snap(a,f'huroof_{w}_end'); await ov(a,'host',w,bad); await ov(ps[1],'ph',390,bad)
    return dict(bad=er+[f'تمرير أفقي {x}' for x in bad]+([] if len(out)==3 else ['الجولات ما اكتملت']))
async def fleet(b,w,h):
    er=[];bad=[];c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(SEEN)
    a=await new(c,w,h,'host',er,BASE()+'fleet/?net=local'); await a.click('#startBtn'); await a.wait_for_timeout(400); await a.click('[data-mode="C"]'); await a.wait_for_timeout(300); await a.click('#setupNext'); await a.wait_for_timeout(900)
    codes=await a.eval_on_selector_all('.tcode','e=>e.map(x=>x.innerText.trim())'); await snap(a,f'fleet_{w}_prep'); ps=[]
    for i,cd in enumerate(codes):
        q=await new(c,390,844,f'T{i}',er,BASE()+'fleet/play.html?net=local&c='+cd.replace('-','')); await q.wait_for_timeout(1200)
        if i==0: await snap(q,f'fleet_{w}_draw')
        try: await q.locator('[data-act="rand"]').first.click(timeout=3000)
        except Exception as e: print('rand',str(e)[:80])
        await q.wait_for_timeout(300); await q.click('#sendFleet'); await q.wait_for_timeout(400)
        if await q.locator('#confirmYes').is_visible(): await q.click('#confirmYes')
        await q.wait_for_timeout(500); ps.append(q)
    await a.bring_to_front(); await a.wait_for_timeout(600); st=await a.eval_on_selector_all('.tcard .st','e=>e.map(x=>x.innerText)'); await a.click('#battleBtn'); await a.wait_for_timeout(700)
    if await a.locator('#confirmYes').is_visible(): await a.click('#confirmYes')
    await a.wait_for_timeout(900); shots=0
    for r in range(10):
        q=ps[r%len(ps)]; await q.bring_to_front(); await q.wait_for_timeout(350)
        cell=q.locator('#screen-team button.cell:not([disabled]), #screen-team [data-cell]:not([disabled]), #screen-team [data-i]:not([disabled])')
        n=await cell.count()
        if n:
            try:
                await cell.nth(random.randrange(n)).click(timeout=1200); await q.wait_for_timeout(200)
                if await q.locator('#pFireBtn').is_enabled(): await q.locator('#pFireBtn').click(); shots+=1
            except Exception as e: pass
        await q.wait_for_timeout(700)
        if r==1: await snap(q,f'fleet_{w}_phone')
    await a.bring_to_front(); await a.wait_for_timeout(600); await snap(a,f'fleet_{w}_battle'); sc=await a.inner_text('#scores')
    await a.locator('#endBtn').click(); await a.wait_for_timeout(500); await a.click('#confirmYes'); await a.wait_for_timeout(1500); await crown(a,er,False); await a.wait_for_timeout(900); er+=([] if await a.locator('#screen-end.active').count() else ['ما ظهرت شاشة النهاية']); await snap(a,f'fleet_{w}_end'); await ov(a,'host',w,bad); await ov(ps[0],'ph',390,bad)
    return dict(bad=er+[f'تمرير أفقي {x}' for x in bad]+([] if shots else ['ما انطلقت أي ضربة']))
async def crime(b,w,h):
    er=[];bad=[];c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(SEEN)
    a=await new(c,w,h,'host',er,BASE()+'crime/?net=local'); await a.locator('[data-mode="phones"]').click(); await a.click('#startBtn'); await a.wait_for_timeout(1500); await snap(a,f'crime_{w}_prep'); await a.click('#prepNext'); await a.wait_for_timeout(900)
    codes=await a.eval_on_selector_all('.join-card .code','e=>e.map(x=>x.innerText.trim())'); await snap(a,f'crime_{w}_lobby'); ps=[]
    for i,cd in enumerate(codes):
        q=await new(c,390,844,f'T{i}',er,BASE()+'crime/team.html?net=local#'+cd.replace('-','')); await q.wait_for_timeout(900)
        if i==0: await snap(q,f'crime_{w}_cards')
        if await q.locator('#cardOk').is_visible(): await q.click('#cardOk')
        ps.append(q)
    await a.bring_to_front(); await a.wait_for_timeout(500); js=await a.eval_on_selector_all('.join-status','e=>e.map(x=>x.innerText)'); await a.click('#lobbyStart'); await a.wait_for_timeout(700)
    if await a.locator('#confirmYes').is_visible(): await a.click('#confirmYes')
    await a.wait_for_timeout(700); t=0
    for k in range(60):
        await a.bring_to_front()
        if await a.locator('[data-act="vote"]').count(): break
        if await a.locator('[data-act="ok"]').count():
            if k==0: await snap(a,f'crime_{w}_ask')
            await a.locator('[data-act="ok"]').first.click(); await a.wait_for_timeout(350)
            for q in ps:
                o=q.locator('[data-opp]:not([disabled]):visible')
                if await o.count(): await q.bring_to_front(); await o.first.click(); await q.wait_for_timeout(500); t+=1
                if await q.locator('#cardOk').is_visible(): await q.click('#cardOk')
            await a.bring_to_front(); await a.wait_for_timeout(300)
        if await a.locator('[data-act="next"]').count(): await a.locator('[data-act="next"]').first.click(); await a.wait_for_timeout(250)
    await snap(a,f'crime_{w}_done'); await a.locator('[data-act="vote"]').first.click(); await a.wait_for_timeout(700)
    kn=await ps[0].evaluate("document.querySelectorAll('.nb-item.known').length+'/'+document.querySelectorAll('.nb-item').length")
    for i,q in enumerate(ps):
        await q.bring_to_front(); await q.wait_for_timeout(400)
        for cat in ('killer','victim','tool','weapon','place','time'):
            o=q.locator(f'.pchip[data-k="{cat}"]:not(.known):not([disabled])')
            if await o.count(): await o.first.click()
        rows=await q.locator('.pick-row').count()
        for rr in range(rows):
            row=q.locator('.pick-row').nth(rr)
            if not await row.locator('[aria-pressed="true"]').count(): await row.locator('.pchip').first.click()
        if i==0: await snap(q,f'crime_{w}_vote')
        await q.click('#voteSend'); await q.wait_for_timeout(300); await q.click('#confirmYes'); await q.wait_for_timeout(400)
    await a.bring_to_front(); await a.wait_for_timeout(600); await a.click('#revealBtn'); await a.wait_for_timeout(500)
    if await a.locator('#confirmYes').is_visible(): await a.click('#confirmYes')
    await a.wait_for_timeout(5500); await snap(a,f'crime_{w}_reveal'); act=await a.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id).join()"); await ov(a,'host',w,bad); await ov(ps[0],'ph',390,bad)
    return dict(bad=er+[f'تمرير أفقي {x}' for x in bad]+([] if 'reveal' in act or 'victory' in act else ['ما وصلت للكشف']))
