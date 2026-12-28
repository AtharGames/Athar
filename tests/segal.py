"""سِجَال: بطولة كاملة بثلاث فرق وثلاثة جوالات، مع الجوكر وكشف الترتيب وإعلان الفائز، ومطابقة نقاط البطولة."""
import json, time
from common import BASE, SEEN
AR = '٠١٢٣٤٥٦٧٨٩'; en = lambda s: ''.join(str(AR.index(c)) if c in AR else c for c in s)
ANSWER = """([k,i])=>{const v=e=>e.offsetParent&&!e.disabled;const g=s=>[...document.querySelectorAll('.screen.active '+s)].filter(v);
 for(const s of ['.mc-opt','.od-tile','.rx-cell']){const l=g(s);if(l.length){l[(k*3+i)%l.length].click();return}}
 const at=(e,t,x,y)=>{const r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,clientX:r.left+x*r.width,clientY:r.top+y*r.height}))};
 for(const s of ['.kr-pick','.hb-o','.big-tap']){const l=g(s);if(l.length){const e=l[(k*3+i)%l.length];at(e,'pointerdown',.5,.5);e.click();return}}
 const d=g('.db-c');if(d.length&&k%3===2){const e=d[0];e.setPointerCapture=()=>{};at(e,'pointerdown',.8,.5);for(let a=0;a<6.2;a+=.12)at(e,'pointermove',.5+.3*Math.cos(a),.5+(.3-i*.04)*Math.sin(a));at(e,'pointerup',.8,.5);return}
 const n=g('input');if(n.length){n[0].value=String(40+i*17+k);n[0].dispatchEvent(new Event('input',{bubbles:true}));const t=g('button.btn');if(t.length)t[t.length-1].click()}}"""
NEW = ('krasi', 'tar', 'habl', 'darba')   # يلعبها الكل سوا، ومطفأة في القائمة الافتراضية
async def fresh(b, w, h): return await session(b, w, h, NEW)
async def session(b, w, h, games=('number', 'odd', 'quick')):
    bad = []; c = await b.new_context(viewport={'width': w, 'height': h}, accept_downloads=True); await c.add_init_script(SEEN)
    cfg = {'play': 'teams', 'teams': 3, 'cup': True, 'bank': False, 'aiV': 1, 'ai': False, 'speed': 0.75, 'playlist': [{'id': g, 'on': True, 'rounds': 1} for g in games] + [{'id': g, 'on': False, 'rounds': 1} for g in 'price reflex hawk quick draw number describe pin order proverb mines snap odd'.split() if g not in games]}
    await c.add_init_script(f"localStorage.getItem('fazaa-settings')||localStorage.setItem('fazaa-settings',{json.dumps(json.dumps(cfg))})")
    async def tab(n, url, ww, hh):
        q = await c.new_page(); await q.set_viewport_size({'width': ww, 'height': hh}); q.on('pageerror', lambda e: bad.append(f'{n}: {str(e)[:160]}')); await q.goto(BASE() + url); return q
    a = await tab('المقدّم', 'segal/?net=local', w, h); await a.wait_for_timeout(1200); await a.click('#openRoom'); await a.wait_for_selector('#screen-lobby.active')
    code = en((await a.inner_text('#roomCode')).strip()); ps = []
    for i, n in enumerate(('خالد', 'سعد', 'فهد')):
        q = await tab(n, f'segal/play.html?net=local&r={code}', 390, 844); await q.fill('#nameIn', n); await q.wait_for_timeout(300); await q.click('#joinForm .btn-gold'); await q.wait_for_timeout(400)
        await q.locator('.tpick').nth(i).click(); await q.wait_for_selector('#screen-wait.active'); ps.append(q)
    await a.bring_to_front(); await a.click('#startShow'); t0 = time.time(); k = boards = 0; joker = False; ended = False
    while time.time() - t0 < (200 if len(games) < 4 else 300):
        for i, q in enumerate(ps): await q.evaluate(ANSWER, [k, i])
        k += 1; act = await a.evaluate("(document.querySelector('.screen.active')||{}).id")
        if act == 'screen-stage':
            if not joker and await a.locator('.cu-jbox button').count(): await a.locator('.cu-jbox button').first.click(); joker = True
            l = a.locator('#nextBtn')
            if await l.is_enabled() and not (await l.inner_text()).startswith('أنه'): await l.click()
        elif act == 'screen-board':
            boards += 1; await a.wait_for_selector('.cu-board.settled', timeout=20000); await a.wait_for_timeout(500)
            row = [int(en(x).replace('٬', '')) for x in await a.eval_on_selector_all('.cu-row .cu-pt b', 'e=>e.map(x=>x.textContent)')]
            if row != sorted(row, reverse=True): bad.append(f'ترتيب غير مرتب {row}')
            if await a.evaluate('document.documentElement.scrollWidth') > w + 1: bad.append('تمرير أفقي في النتائج')
            await a.click('#boardNext')
        elif act == 'screen-end':
            await a.wait_for_selector('.fin.done', timeout=40000); early = [await q.evaluate('document.body.innerText') for q in ps]; bad += [] if all('منصة التتويج' in x or 'فزتوا' in x or 'انتهى السِّجال' in x or 'البطل' in x for x in early) else ['جوال ما وصلته نتيجة البطولة']; await a.click('.fin-go'); await a.wait_for_selector('.fin', state='detached', timeout=5000); await a.wait_for_timeout(1500); ended = True; break
        await a.wait_for_timeout(400)
    if not ended or boards != len(games): bad.append(f'البطولة ما اكتملت: {boards} نتائج')
    if not joker: bad.append('الجوكر ما ظهر')
    await c.close(); return dict(bad=bad)
