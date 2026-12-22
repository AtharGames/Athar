"""اختبار «مرّرها»: الحكم كدالة صافية، ثم غرفة حقيقية (متصفحان وآليان) على المحاكي بالقواعد الفعلية.
التشغيل: python3 tests/pass.py [كل|حكم|غرفة|حامل|قائد|اثنان]   لقطات في /tmp/ps"""
import asyncio, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
OUT = '/tmp/ps/'; os.makedirs(OUT, exist_ok=True)
RULE = """()=>{ const {replay,result,FIRST,GAP}=Core.list.pass.sim, G=Core.list.pass, ids=['aaaaaaa1','aaaaaaa2','aaaaaaa3','aaaaaaa4'], o={}, R=(W,t,l=ids)=>replay(l,'k',W,t);
 let s=R([],FIRST+10), a=s.pots[0].c, B=s.B, [b,c,d]=ids.filter(i=>i!==a); o.start=s.ph==='hold'&&s.pots.length===1;
 const e=(id,to,t,q=0,j)=>({id,to,t,q,...(j===undefined?{}:{j})}), t1=FIRST+500;
 o.pass=R([e(a,b,t1)],t1).pots[0].c===b;
 o.noBack=R([e(a,b,t1),e(b,a,t1+600)],t1+700).pots[0].c===b; o.backLater=R([e(a,b,t1),e(b,a,t1+1300)],t1+1400).pots[0].c===a;
 o.notCarrier=R([e(a,b,t1),e(a,c,t1+50)],t1+60).pots[0].c===b;
 o.lock=R([],B+5000).ph==='lock'&&!Object.keys(R([],B+5000).out).length;
 o.lastMoment=R([e(a,b,B-20),e(b,b,B,3,0)],B+500).out[b]&&!R([e(a,b,B-20),e(b,b,B,3,0)],B+500).out[a];
 o.lateAfterSeal=!!R([e(a,a,B,3,0),e(a,b,B-20)],B+500).out[a]; o.afterB=!!R([e(a,b,B+30),e(a,a,B,3,0)],B+500).out[a];
 o.doubleSeal=R([e(a,a,B,3,0),e(a,a,B,3,0)],B+500).wave===1; const n=R([e(a,a,B,3,0)],B+GAP+5); o.next=n.pots.length===1&&n.pots[0].c!==a&&n.ph==='hold';
 const lv=R([e(a,b,t1+100,2)],t1+200); o.leave=lv.out[a].left===1&&lv.pots[0].c===b;
 const two=ids.slice(0,2); let W=[],k=0,z; for(;;){ z=R(W,60000,two); if(z.over||k++>5)break; W.push(e(two[0],two[0],z.B,3,z.wave)); } o.two=!!z.over&&z.hits.length>=2&&z.hits.length<=3&&z.over<=40000; o.twoLast=z.life[z.hits[z.hits.length-1].id]===0;
 for(const n of [3,5,6,7,8]){ const l=[...Array(n)].map((_,i)=>'bbbbbbb'+i); W=[];k=0; let mx=0; for(;;){ z=R(W,60000,l); if(z.over||k++>9)break; mx=Math.max(mx,z.pots.length); W.push(e(l[0],l[0],z.B,3,z.wave)); } const f={}; l.forEach(i=>f[i]={f:result(z,i)}); const r=G.rank({act:l.join(',')},f); o['n'+n]=!!z.over&&z.over<=40000&&mx===(n>=6?2:1)&&f[r.ord[0]].f.o===1&&r.ok[r.ord[0]]===1&&new Set(Object.values(r.place)).size===n; }
 const e0=G.rank({act:ids.join(',')},null); o.empty=e0.ord.length===4&&e0.ok[e0.ord[0]]===1; return o; }"""
# قائد آلي داخل الصفحة يضغط الأسهم كما يفعل لاعب على الحاسوب، فيمر عبر Live.pad
AUTO = """(mode)=>{ const K={}; const key=(c,v)=>{ if(!!K[c]===v)return; K[c]=v; dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c})); };
 clearInterval(window._au); window._au=setInterval(()=>{ const R=Core.list.pass.ui.cur; if(!R||!R.st||!R.me)return; const s=R.st,me=R.c.me,hot=s.pots.some(p=>p.c===me); let x=0,z=0,b=null,d=99; const want=Object.keys(s.life).filter(i=>i!==me&&s.life[i]>0&&(hot?true:s.pots.some(p=>p.c===i)));
  want.forEach(i=>{const q=Math.hypot(R.P[i].x-R.me.x,R.P[i].z-R.me.z); if(q<d){d=q;b=i;}}); if(b){x=R.P[b].x-R.me.x;z=R.P[b].z-R.me.z;} if(!hot){x=-x-R.me.x*.6;z=-z-R.me.z*.6;} if(mode==='stay'||(!hot&&(d>4.5||mode==='bait'))){x=z=0;} const l=Math.hypot(x,z)||1; x/=l;z/=l;
  key('ArrowRight',x>.35);key('ArrowLeft',x<-.35);key('ArrowDown',z>.35);key('ArrowUp',z<-.35); },80); }"""
STATE = "(()=>{const r=Core.list.pass.ui.cur;if(!r||!r.V)return null;const s=r.st;return {t:Math.round(r.T()),ph:s.ph,w:s.wave,n:s.n,p:s.pots.map(p=>p.c+':'+p.n),out:Object.keys(s.out).sort(),over:s.over,pos:Object.fromEntries(Object.entries(r.P).map(([k,v])=>[k,[+v.x.toFixed(1),+v.z.toFixed(1)]])),f:Object.fromEntries(Object.entries(r.c.a||{}).map(([k,v])=>[k,v.f||null]))}})()"
get = lambda p: p.p.evaluate(STATE)
SHOTS = '--shots' in sys.argv; SIZE = (390, 760) if SHOTS else (260, 520) # نافذة صغيرة حتى يخف الرسم
import lib as _l; _new = _l.new; _l.new = lambda b, n, w=390, h=760: _new(b, n, *SIZE)
def clean(): return [e for e in errs if 'ReadPixels' not in e and 'WebGL context' not in e and not ('permission_denied' in e and '/w/' in e)] # رفض ثاني كاتب للحدث المشترك مقصود
async def begin(k, ps, gs, R=3): # الجهاز البطيء يُنهي الشرح قبل الضغط، فنتخطى بالقاعدة مباشرة
    db(k+'/s', 'PATCH', {'gs': gs, 'g': gs, 'R': R}); await asyncio.sleep(.5); await ps[0].p.click('#st'); await until(k, lambda s: s['ph'] == 'demo')
    for p in ps: await p.p.evaluate("document.querySelector('#sk')&&document.querySelector('#sk').click()")
    return await until(k, lambda s: s['ph'] == 'play')
async def ready(ps):
    for p in ps: await p.p.wait_for_function("(()=>{const r=Core.list.pass.ui.cur;return r&&r.V&&r.st})()", timeout=20000)
# كل صفحة تسجّل ما تراه، ثم نقارن اللقطات المتقاربة زمنًا
LOG = "(()=>{window._lg=[];clearInterval(window._li);window._li=setInterval(()=>{const v="+STATE+";if(v)window._lg.push(v);},150)})()"
def agree(X, Y):
    same = tot = 0; far = [] # نقارن كل لقطة من X بما قبلها وما بعدها مباشرة عند Y
    for x in X:
        i = next((i for i, v in enumerate(Y) if v['t'] >= x['t']), None)
        if not i or Y[i]['t']-Y[i-1]['t'] > 900: continue
        u, v = Y[i-1], Y[i]; k = (x['t']-u['t'])/max(1, v['t']-u['t']); tot += 1; same += any(x['p'] == q['p'] and x['out'] == q['out'] for q in (u, v))
        far += [((x['pos'][n][0]-u['pos'][n][0]*(1-k)-v['pos'][n][0]*k)**2+(x['pos'][n][1]-u['pos'][n][1]*(1-k)-v['pos'][n][1]*k)**2)**.5 for n in x['pos']]
        for n in x['pos']:
            if '-v' in sys.argv and max(abs(x['pos'][n][0]-u['pos'][n][0]), abs(x['pos'][n][1]-u['pos'][n][1])) > 2.5: print('   ', x['t'], u['t'], v['t'], n, x['pos'][n], u['pos'][n], v['pos'][n], 'خارج' if n in x['out'] else '')
    return same, tot, sorted(far) or [0]
async def bots(h, n):
    for _ in range(n): await h.p.click('#bot'); await h.p.wait_for_timeout(250)
async def drain(k, t=60): return await until(k, lambda s: s['ph'] == 'show', t)

async def rules(b):
    p = await new(b, 'سعد'); await p.open(); o = await p.p.evaluate(RULE); print(o); ok(all(o.values()), 'الحكم: التسليم والمنع والختم والسباقات والأعداد 2–8'); await p.c.close()

async def full(b, nb=2):
    """جولة كاملة: اتفاق الجهازين، وتحديث صفحة في منتصفها، والنتيجة"""
    k, ps = await room(b, ['محمد', 'سعد']); A, B = ps; await bots(A, nb); s = await begin(k, ps, 'pass'); await ready(ps); ids = [await p.id() for p in ps]
    for p in ps: await p.p.evaluate(AUTO, 'play'); await p.p.evaluate(LOG)
    reload = False; shots = 0; LA = []; LB = []
    while st(k)['ph'] == 'play':
        x, y = await asyncio.gather(get(A), get(B))
        if x and y:
            LA = await A.p.evaluate('window._lg') or LA; LB2 = await B.p.evaluate('window._lg||[]')
            if SHOTS and shots < 5 and x['p'] and x['t'] > 5000*(shots+1): await A.p.screenshot(path=f'{OUT}r{nb}-A{shots}.png'); await B.p.screenshot(path=f'{OUT}r{nb}-B{shots}.png'); shots += 1
            if not reload and x['t'] > 13000 and x['ph'] == 'hold':
                reload = True; LB = LB2; LB2 = []; before = await get(B); await B.p.reload(); await B.p.wait_for_timeout(600)
                if await B.p.query_selector('#ret'): await B.p.click('#ret')
                await ready([B]); await asyncio.sleep(.6); a, c = await asyncio.gather(get(A), get(B)); ok(a['out'] == c['out'] and a['w'] == c['w'], f"تحديث الصفحة: عاد لنفس الموجة {c['w']} ونفس الخارجين {len(c['out'])}")
                e = ((before['pos'][ids[1]][0]-c['pos'][ids[1]][0])**2+(before['pos'][ids[1]][1]-c['pos'][ids[1]][1])**2)**.5; ok(e < 2.2, f'وعاد لمكانه (فرق {e:.1f})'); await B.p.evaluate(AUTO, 'play'); await B.p.evaluate(LOG)
        await asyncio.sleep(.25)
    s = await drain(k); a = db(f"{k}/a/{s['k']}"); w = db(f"{k}/w/{s['k']}"); w = w if isinstance(w, list) else list(w.values()); r = s['res']; same, tot, far = agree(LA, LB+LB2)
    print('لقطات', len(LA), len(LB), len(LB2), [v['t'] for v in LA][:12], [v['t'] for v in LB][:12])
    print('f', {i: v.get('f') for i, v in a.items()}); print('أحداث', [(e['id'][-3:], e['to'][-3:], e['t'], e.get('q')) for e in w]); print('ترتيب', r['ord'], r['ok'], r['gain'])
    ok(tot >= 10 and same/tot > .9, f'الجهازان متفقان على الحامل والخارجين في {same}/{tot} لقطة'); ok(far[len(far)//2] < 1.6, 'مواضع الجميع متقاربة على الجهازين'); print(f'فرق المواضع: وسيط {far[len(far)//2]:.2f}، 90% {far[int(len(far)*.9)]:.2f}')
    ok(len([1 for e in w if not e.get('q')]) >= 2, 'حصلت تسليمات'); ok(len(r['ord'].split(',')) == 2+nb and all(v.get('f') for v in a.values()), 'كل لاعب كتب نتيجته'); top = r['ord'].split(',')[0]; ok(r['ok'][top] == 1 and a[top]['f']['o'] == 1 and r['gain'][top] == 5, 'الأول هو الناجي وأخذ 5'); ok(len([1 for v in a.values() if v['f']['o'] == 1]) == 1, 'ناجٍ واحد بالضبط')
    await asyncio.sleep(1.8); await B.p.screenshot(path=f'{OUT}r{nb}-show.png'); print('أخطاء', clean()[:5]); ok(not clean(), 'لا أخطاء في الكونسول')
    for p in ps: await p.c.close()

async def drop(b, who):
    """who=1: الحامل (ليس القائد) يغلق متصفحه. who=0: القائد يغلق متصفحه والآليون معه"""
    errs.clear(); k, ps = await room(b, ['محمد', 'سعد']); await bots(ps[0], 2); await begin(k, ps, 'pass'); await ready(ps); X, Y = ps[who], ps[1-who]; ix = await X.id()
    await X.p.evaluate(AUTO, 'bait' if who else 'play'); await Y.p.evaluate(AUTO, 'play'); t0 = time.time()
    if who: # ننتظر حتى يصير معه الدلو فيقف به
        while True:
            x = await get(X)
            if x and any(q.startswith(ix) for q in x['p']) and x['ph'] == 'hold': break
            if not x or x['over'] or ix in x['out'] or time.time()-t0 > 36: print('لم يصل إليه الدلو في هذه الجولة'); return [await p.c.close() for p in ps] and False
            await asyncio.sleep(.1)
    else: await asyncio.sleep(3)
    m = await get(X); await X.c.close(); t1 = time.time(); got = None; left = None; moved = set(); burst = None
    while st(k)['ph'] == 'play':
        y = await get(Y)
        if y:
            if who and not got and y['w'] == m['w'] and y['p'] and not any(q.startswith(ix) for q in y['p']): got = time.time()-t1
            if y['w'] > m['w'] and burst is None: burst = time.time()-t1
            if ix in y['out'] and left is None: left = time.time()-t1
            moved.add(str([v for i, v in y['pos'].items() if i.startswith('b')]))
        await asyncio.sleep(.2)
    s = await drain(k); w = db(f"{k}/w/{s['k']}"); w = w if isinstance(w, list) else list(w.values())
    print('مرّرها عنه بعد', got, 'خرج بعد', left, 'الموجة انتهت بعد', burst, [(e['id'][-3:], e['to'][-3:], e['t'], e.get('q')) for e in w])
    if who: ok(got is not None or (burst or 99) < 2.5, 'الدلو لم يعلق مع المنقطع')
    else: ok(len(moved) > 8, 'الآليون يكملون على جهاز ثانٍ بعد خروج القائد')
    ok(left is not None and s['res']['ord'].split(',')[0] != ix, 'المنقطع خرج من الجولة ولم يفز، والجولة انتهت'); ok(not clean(), 'لا أخطاء'); print(clean()[:4]); await Y.c.close(); return True

async def main():
    w = sys.argv[1] if len(sys.argv) > 1 else 'كل'
    async with async_playwright() as pw:
        b = await launch(pw)
        if w in ('كل', 'حكم'): await rules(b)
        if w in ('كل', 'غرفة'): await full(b)
        if w in ('كل', 'اثنان'): errs.clear(); await full(b, 0)
        if w == 'ثمانية': await full(b, 6)
        if w in ('كل', 'حامل'):
            for _ in range(4):
                if await drop(b, 1): break
        if w in ('كل', 'قائد'): await drop(b, 0)
        await b.close()
    print('الخلاصة:', 'كلها نجحت' if not bad else bad)
if __name__ == '__main__': asyncio.run(main())
