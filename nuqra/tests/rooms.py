"""فحص الغرف على المحاكي المحلي: python3 nuqra/tests/rooms.py [اسم الفحص …]
يحتاج مجلدًا فيه db.jar (محاكي قاعدة Firebase) و sdk/ (نسخة من مكتبة Firebase)، ومكانه NQ_FB (الافتراضي /tmp/fb). التفاصيل في PLAN.md."""
import asyncio, functools, http.server, json, os, pathlib, subprocess, sys, threading, time, urllib.request, urllib.error
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent; FB = pathlib.Path(os.environ.get('NQ_FB', '/tmp/fb')); PORT, DB = 8141, 9010; bad = []; errs = []
def ok(c, t): print(('✓ ' if c else '✗ ') + t, flush=True); (None if c else bad.append(t))
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s, p): return str(FB / p.split('?')[0].lstrip('/')) if p.startswith('/sdk/') else super().translate_path(p)
    def log_message(s, *a): pass
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def db(p, method='GET', v=None, admin=True):
    r = urllib.request.Request(f'http://127.0.0.1:{DB}/{p}.json?ns=nuqra-test', method=method, data=None if v is None else json.dumps(v).encode()); r.add_header('Authorization', 'Bearer owner') if admin else None
    try: return json.loads(op.open(r).read())
    except urllib.error.HTTPError as e: return e.code
BOT = '''async (o) => { // لاعب آلي داخل الصفحة: يجرّب ضربات في نسخة جانبية ويختار أقربها من الحفرة
  const c = NQctx, P = c.play; window.botOn = true; const S = Sim.Sim; while (window.botOn) { await new Promise((r) => setTimeout(r, 120)); const i = P.st.on ? P.canHit() : -1; if (i < 0) continue; const H = NQ.H, C = H.C, G = new S(C, { clock: H.all ? H.o.clock || 480 : 0, sab: H.sim.sab, log: false }), snap = H.sim.save(), cup = C.cup, way = C.def.way || []; let best = null;
    for (let k = 0; k < (o.tries || 26); k++) { const b0 = H.sim.balls[i], x = b0.m ? b0.x : C.tee[0], y = b0.m ? b0.y : C.tee[1]; let T = cup; if (k % 2 && way[0] && way[0][1]) T = way[0].find((q) => Math.hypot(q[0] - x, q[1] - y) > 1.5 && q[1] > y - 1) || cup; const a = Math.round((Math.atan2(T[1] - y, T[0] - x) / 6.283185307 * 16384 + (Math.random() - .5) * 1500 + 16384 * 2)) % 16384, w = 180 + Math.floor(Math.random() * 760); G.load(snap); G.strike(i, a, w); let n = 0; const b = G.balls[i]; while (n++ < 600 && !(b.m === 2 || (b.m === 1 && b.rest >= 18))) G.step(); const d = b.m === 2 ? -9 : Math.hypot(b.x - cup[0], b.y - cup[1]) + (b.m === 1 ? 0 : 5) - Math.min(4, b.y * .1); if (!best || d < best[0]) best = [d, a, w]; if (d < 0) break; }
    if (window.botOn && P.canHit() === i && NQ.H === H) P.shoot({ i, a: best[1], w: best[2] }); } }'''
Q = f'nodraw=1&fbemu=127.0.0.1:{DB}&sdk=/sdk/'
class P:
    def __init__(s, c, n): s.c = c; s.n = n
    async def open(s, x=''):
        s.p = await s.c.new_page(); s.p.set_default_timeout(60000); s.p.on('pageerror', lambda e: errs.append(f'{s.n}: {str(e)[:200]}')); s.p.on('console', lambda m: errs.append(f'{s.n}: {m.text[:200]}') if m.type == 'error' and 'Failed to load' not in m.text else None)
        await s.p.goto(f'http://127.0.0.1:{PORT}/nuqra/?{Q}{x}'); await s.p.wait_for_function('window.NQctx')
    async def ev(s, js, a=None): return await s.p.evaluate(js, a)
    async def bot(s, tries=26): await s.p.evaluate(f'(o)=>{{({BOT})(o)}}', dict(tries=tries))
async def make(b, names):
    ps = []
    for i, n in enumerate(names):
        c = await b.new_context(viewport={'width': 390, 'height': 760}); await c.add_init_script(f"if(!localStorage.getItem('nuqra-me'))localStorage.setItem('nuqra-me',JSON.stringify({{n:'{n}',c:'#F2453D',d:{i % 12 + 1}}}));localStorage.setItem('nuqra-hands','0')"); p = P(c, n); ps.append(p)
        if i == 0: await p.open(); await p.p.click('#roomBtn'); await p.p.click('.js-new'); await p.p.wait_for_selector('.room .code'); code = await p.ev('NQRoom.R.code')
        else: await p.open('&r=' + code); await p.p.wait_for_selector('.room .code')
    return code, ps
async def until(ps, js, t=90, a=None):
    t0 = time.time()
    while time.time() - t0 < t:
        r = [await p.ev(js, a) for p in ps]
        if all(r): return True
        await asyncio.sleep(.4)
    print('   انتهت المهلة:', js[:90], r, flush=True); return False
async def settings(h, s): await h.ev('''(s)=>{const R=NQRoom.R,c=NQctx;const n={...c.set,...s};c.saveSet(n);return AtharNet&&1}'''); await h.ev('''async (s)=>{const k=NQRoom.R.code;const L=AtharNet.link?null:0;void L;void k;void s}''', s)
async def setroom(h, s):
    for k, v in s.items():
        sel = f'.setbox .opt[data-k="{k}"][data-v="{v}"]'
        if await h.p.query_selector(sel): await h.p.click(sel); await asyncio.sleep(.35)
STATE = "()=>{const H=NQ.H;return H?JSON.stringify([H.log.length,H.hash()]):''}"
async def same(ps, label):
    """نوقف الجميع عند النبضة نفسها ونقارن: كل جهاز يعيد السجل إلى نبضة واحدة"""
    T = max([await p.ev('()=>NQ.H?NQ.H.sim.tick:0') for p in ps]); r = [await p.ev('(T)=>{const H=NQ.H;if(!H)return "";const M=new Match.Hole(H.C,Object.assign({},H.o,{order:H.order}));H.log.forEach((e)=>M.add({...e}));M.to(T);return M.log.length+"|"+M.hash()}', T) for p in ps]; ok(len(set(r)) == 1 and r[0], f'{label}: الحال نفسها على {len(ps)} أجهزة' + ('' if len(set(r)) == 1 else ' ' + str([x[:60] for x in r]))); return r
async def play(ps, label, cut=None, tries=26, limit=420):
    """يلعب المباراة كاملة، ومع cut يقطع لاعبًا في وسطها ثم يعيده"""
    t0 = time.time(); await until(ps, "()=>NQRoom.R&&NQRoom.R.s&&NQRoom.R.s.ph==='play'&&!!NQ.H", 60); [await p.bot(tries) for p in ps]; holes = 0; did = False; k0 = None
    while time.time() - t0 < limit:
        s = await ps[0].ev('()=>NQRoom.R&&NQRoom.R.s?[NQRoom.R.s.ph,NQRoom.R.s.k,NQRoom.R.s.tie||0]:null'); 
        if not s: await asyncio.sleep(.5); continue
        if s[0] == 'end': break
        if cut and not did and s[0] == 'play' and await cut.ev('()=>{const H=NQ.H;if(!H)return false;const i=H.order.indexOf(NQRoom.R.pid);return H.G.str[i]>=1&&!H.G.fin[i]&&H.sim.balls[i].m===1&&(H.sim.balls[i].rest>=18)&&(H.all||H.G.cur!==i)}'):
            did = True; v = cut; await v.ev('()=>{window.botOn=false}'); await asyncio.sleep(.6); i = await v.ev('()=>NQ.H.order.indexOf(NQRoom.R.pid)'); f = await v.ev('(i)=>NQ.H?NQ.H.G.fin[i]:9', i); await v.p.close(); await asyncio.sleep(1.2); a0 = await ps[0].ev('(i)=>{const b=NQ.H.sim.balls[i];return [b.m,+b.x.toFixed(4),+b.y.toFixed(4),NQ.H.G.str[i]]}', i); n0 = await ps[0].ev('()=>NQ.H.log.filter((e)=>!e.k).length'); await asyncio.sleep(9); n1 = await ps[0].ev('()=>NQ.H?NQ.H.log.filter((e)=>!e.k).length:99'); aw = await ps[0].ev('(i)=>NQ.H?NQ.H.G.away[i]:1', i); dbg = await ps[0].ev('(i)=>JSON.stringify([NQRoom.R.s.ph,NQRoom.R.s.k,NQRoom.R.on,NQ.H&&NQ.H.G,NQ.H&&NQ.H.log.filter((e)=>e.k),NQ.H&&NQ.H.order[i]])', i); (print('  ', dbg[:900]) if aw != 1 else 0); ok(aw == 1 and (n1 > n0 or f), f'انقطع {v.n} فاستمر اللعب ({n1 - n0} ضربة بعده) وتخطاه الدور')
            await v.open('&r=' + await ps[0].ev('NQRoom.R.code')); await v.p.wait_for_function('NQ.H&&NQctx.play.st.on', timeout=60000); await asyncio.sleep(3.5); same_h = await v.ev('()=>NQRoom.R.s.g+"_"+NQRoom.R.s.k') ; a1 = await v.ev('(i)=>{const b=NQ.H.sim.balls[i];return [b.m,+b.x.toFixed(4),+b.y.toFixed(4),NQ.H.G.str[i]]}', i); me = await v.ev('()=>NQ.H.order.indexOf(NQRoom.R.pid)'); print('   قبل', a0, 'بعد', a1, 'حفرة', same_h); ok(me == i and a1[3] >= a0[3], 'رجع إلى مكانه نفسه في الترتيب وعدد ضرباته محفوظ'); ok(await until([ps[0]], f'()=>!NQ.H||NQ.H.G.away[{i}]===0', 15), 'وحُسب حاضرًا من جديد'); await v.bot(tries)
        if s[0] == 'play' and k0 != (s[1], s[2]) and await ps[0].ev("()=>NQ.H&&NQ.H.G.ph==='over'"): k0 = (s[1], s[2]); holes += 1; await same(ps, f'{label}، الحفرة {s[1] + 1}{" الفاصلة" if s[2] else ""}')
        if s[0] == 'board': await ps[0].ev("()=>{const b=document.querySelector('.js-n');if(b&&!b.disabled)b.click()}")
        await asyncio.sleep(.35)
    end = await until(ps, "()=>NQRoom.R&&NQRoom.R.s&&NQRoom.R.s.ph==='end'", 20); sc = [await p.ev('()=>JSON.stringify([NQ.sc,NQ.tb])') for p in ps]; ok(end, f'{label}: انتهت المباراة على كل الأجهزة ({holes} حفر، {round(time.time() - t0)} ث)'); ok(len(set(sc)) == 1, f'{label}: النتائج نفسها عند الجميع'); [await p.ev('()=>{window.botOn=false}') for p in ps]; return json.loads(sc[0])
async def to_lobby(h, ps):
    await h.p.wait_for_selector('.fend.on .js-lob', timeout=30000); await h.p.click('.js-lob'); ok(await until(ps, "()=>NQRoom.R.s.ph==='lobby'&&!!document.querySelector('.room .code')"), 'رجع الجميع إلى غرفة الانتظار نفسها دون غرفة جديدة')

async def t_rules(b):
    r = 'abcd'; TS = {'.sv': 'timestamp'}; s = dict(v=1, ph='lobby', g=0, k=0, t0=TS, at=TS, host='aaaaaaaa', seed='x', set='{}')
    ok(db(f'nuqra/{r}/s', 'PUT', s, False) != 401 and db(f'nuqra/{r}/s') is not None, 'القواعد: إنشاء غرفة مسموح'); ok(db(f'nuqra/{r}/s', 'PUT', dict(s, v=5), False) == 401, 'القواعد: قفز في رقم النسخة ممنوع'); ok(db(f'nuqra/{r}/s', 'PUT', dict(s, v=2, ph='hack'), False) == 401, 'القواعد: مرحلة غير معروفة ممنوعة'); ok(db('nuqra', 'GET', None, False) == 401, 'القواعد: قراءة كل الغرف ممنوعة'); ok(db(f'nuqra/{r}/l/1_0/aaaaaaaa/0', 'PUT', dict(t=5, a=10, w=500), False) == dict(t=5, a=10, w=500), 'القواعد: كتابة ضربة مسموحة'); ok(db(f'nuqra/{r}/l/1_0/aaaaaaaa/0', 'PUT', dict(t=5, a=11, w=500), False) == 401, 'القواعد: تغيير ضربة سابقة ممنوع'); ok(db(f'nuqra/{r}/l/1_0/aaaaaaaa/1', 'PUT', dict(t=5, a=99999, w=500), False) == 401, 'القواعد: ضربة بأرقام خاطئة ممنوعة'); ok(db(f'nuqra/{r}', 'DELETE', None, False) == 401, 'القواعد: حذف غرفة حديثة ممنوع'); ok(db(f'nuqra/{r}/p/aaaaaaaa', 'PUT', dict(n='<b>', c='red', d=1, j=TS), False) == 401, 'القواعد: لون غير صحيح ممنوع'); ok(db(f'nuqra/{r}/xx', 'PUT', 5, False) == 401, 'القواعد: حقل زائد ممنوع'); db(f'nuqra/{r}', 'DELETE')
async def t_eight(b):
    code, ps = await make(b, ['محمد', 'سعد', 'فهد', 'خالد', 'نورة', 'ريم', 'علي', 'سارة']); h = ps[0]; ok(await until(ps, "()=>document.querySelectorAll('.room .ppl li').length===8"), 'غرفة بثمانية لاعبين يرون بعضهم'); await asyncio.sleep(1.5); c = await h.ev("()=>Object.values(NQRoom.R.p).map((x)=>x.c)"); ok(len(set(c)) == 8, 'كلهم اختاروا الأحمر، فصار لكل واحد لون مختلف'); n = await P(await b.new_context(), 'زائد').c.new_page(); await n.goto(f'http://127.0.0.1:{PORT}/nuqra/?{Q}'); await n.close()
    await setroom(h, dict(n=2, time=15, cap=6, sab=1)); ok(await until(ps, "()=>{const s=JSON.parse(NQRoom.R.s.set);return s.n===2&&s.time===15&&s.cap===6}"), 'الجميع يرون الإعدادات بعد كل تغيير'); await h.p.click('.js-go'); await play(ps, 'بالدور، ثمانية', cut=ps[3], tries=14, limit=560); await to_lobby(h, ps)
async def t_all(b):
    code, ps = await make(b, ['محمد', 'سعد', 'فهد', 'خالد']); h = ps[0]; await setroom(h, dict(mode='all', n=2, time=30, cap=8, sab=1)); await until(ps, "()=>JSON.parse(NQRoom.R.s.set).mode==='all'&&JSON.parse(NQRoom.R.s.set).n===2"); await h.p.click('.js-go'); await play(ps, 'الكل معًا، أربعة', cut=ps[2], tries=14); await to_lobby(h, ps)
    await setroom(h, dict(mode='turn', n=1, time=0, cap=0, sab=0)); await until(ps, "()=>{const s=JSON.parse(NQRoom.R.s.set);return s.time===0&&s.cap===0&&s.sab===0&&s.n===1&&s.mode==='turn'}"); await h.p.click('.js-go'); await play(ps, 'بلا مهلة ولا حد ولا تخريب', tries=14)
async def t_host(b):
    code, ps = await make(b, ['محمد', 'سعد', 'فهد']); h = ps[0]; await setroom(h, dict(n=3, time=45, cap=10)); await h.p.click('.js-go'); await until(ps, '()=>!!NQ.H'); [await p.bot(12) for p in ps[1:]]; await asyncio.sleep(3); await h.p.close(); ok(await until(ps[1:], '()=>NQRoom.R.s.host!==Object.keys(NQRoom.R.p).sort((a,b)=>NQRoom.R.p[a].j-NQRoom.R.p[b].j)[0]', 25), 'خرج المنشئ فانتقلت الإدارة لغيره'); n0 = await ps[1].ev('()=>NQ.H?NQ.H.log.length:99'); await asyncio.sleep(12); ok((await ps[1].ev("()=>NQRoom.R.s.k>0||NQRoom.R.s.ph!=='play'||(NQ.H&&NQ.H.log.length)")) not in (n0, 0), 'واستمرت المباراة بلا توقف')
    await h.open('&r=' + code); ok(await until([h], '()=>!!(NQRoom.R&&NQRoom.R.s&&NQ.H)', 30), 'ورجع المنشئ إلى مباراته'); await h.p.reload(); await h.p.wait_for_function('window.NQctx'); ok(await until([h], '()=>!!(NQRoom.R&&NQRoom.R.s&&NQ.H&&document.querySelector("#screen-play.active"))', 30), 'وتحديث الصفحة يرجعه إلى الملعب مباشرة')
TESTS = dict(rules=t_rules, eight=t_eight, all=t_all, host=t_host)
async def main():
    emu = subprocess.Popen(['java', '-jar', str(FB / 'db.jar'), '--host', '127.0.0.1', '--port', str(DB)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(H, directory=str(ROOT))); s.daemon_threads = True; threading.Thread(target=s.serve_forever, daemon=True).start()
    try:
        for _ in range(60):
            try: op.open(f'http://127.0.0.1:{DB}/.json?ns=nuqra-test'); break
            except urllib.error.HTTPError: break
            except Exception: time.sleep(.5)
        r = urllib.request.Request(f'http://127.0.0.1:{DB}/.settings/rules.json?ns=nuqra-test', method='PUT', data=(ROOT / 'nuqra/database.rules.json').read_bytes()); r.add_header('Authorization', 'Bearer owner'); print('القواعد:', op.open(r).read().decode()[:80])
        async with async_playwright() as pw:
            for n in (sys.argv[1:] or TESTS):
                b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--no-proxy-server', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=256']); print('—', n)
                try: await TESTS[n](b)
                except Exception as e: ok(False, f'{n}: {type(e).__name__} {str(e)[:300]}')
                await b.close()
    finally: emu.terminate()
    for e in list(dict.fromkeys(errs))[:20]: print('!', e)
    ok(not errs, 'بلا أخطاء في الصفحات'); print(f'\n{len(bad)} مشكلة' if bad else '\nالغرف سليمة'); sys.exit(1 if bad else 0)
asyncio.run(main())
