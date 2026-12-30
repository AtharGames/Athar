"""فحص الغرف على المحاكي المحلي: python3 nuqra/tests/rooms.py [اسم الفحص …]
يحتاج مجلدًا فيه db.jar (محاكي قاعدة Firebase) و sdk/ (نسخة من مكتبة Firebase)، ومكانه NQ_FB (الافتراضي /tmp/fb). التفاصيل في PLAN.md."""
import asyncio, base64, functools, http.server, json, os, pathlib, subprocess, sys, threading, time, urllib.request, urllib.error
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent; FB = pathlib.Path(os.environ.get('NQ_FB', '/tmp/fb')); PORT, DB = 8141, 9010; bad = []; errs = []
def ok(c, t): print(('✓ ' if c else '✗ ') + t, flush=True); (None if c else bad.append(t))
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s, p): return str(FB / p.split('?')[0].lstrip('/')) if p.startswith('/sdk/') else super().translate_path(p)
    def log_message(s, *a): pass
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def token(u): # هوية مجهولة وهمية يقبلها المحاكي وحده
    f = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('='); t = int(time.time()); return f({'alg': 'none', 'typ': 'JWT'}) + '.' + f({'iss': 'https://securetoken.google.com/nuqra-test', 'aud': 'nuqra-test', 'iat': t, 'auth_time': t, 'exp': t + 3600, 'sub': u, 'user_id': u, 'firebase': {'sign_in_provider': 'anonymous', 'identities': {}}}) + '.'
def db(p, method='GET', v=None, who='owner'):
    """who: owner مدير القاعدة، أو اسم جهاز، أو None زائر بلا هوية"""
    r = urllib.request.Request(f'http://127.0.0.1:{DB}/{p}.json?ns=nuqra-test' + ('' if who in ('owner', None) else '&auth=' + token(who)), method=method, data=None if v is None else json.dumps(v).encode()); r.add_header('Authorization', 'Bearer owner') if who == 'owner' else None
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
    await h.p.click('.js-set'); await h.p.wait_for_selector('#sheet .js-ok')
    for k, v in s.items():
        sel = f'#sheet .opt[data-k="{k}"][data-v="{v}"]'
        if await h.p.query_selector(sel): await h.p.click(sel); await asyncio.sleep(.35)
    await h.p.click('#sheet .js-ok'); await asyncio.sleep(.2)
STATE = "()=>{const H=NQ.H;return H?JSON.stringify([H.log.length,H.hash()]):''}"
async def same(ps, label):
    """نوقف الجميع عند النبضة نفسها ونقارن: كل جهاز يعيد السجل إلى نبضة واحدة"""
    T = max([await p.ev('()=>NQ.H?NQ.H.sim.tick:0') for p in ps]); r = [await p.ev('(T)=>{const H=NQ.H;if(!H)return "";const M=new Match.Hole(H.C,Object.assign({},H.o,{order:H.order}));H.log.forEach((e)=>M.add({...e}));M.to(T);return M.log.length+"|"+M.hash()}', T) for p in ps]; ok(len(set(r)) == 1 and r[0], f'{label}: الحال نفسها على {len(ps)} أجهزة' + ('' if len(set(r)) == 1 else ' ' + str([x[:60] for x in r]))); return r
async def play(ps, label, cut=None, tries=26, limit=2400): # ثمانية متصفحات بلا كرت شاشة: الدور ثوانٍ، والحفر طويلة، وقد تُحسم بحفرة فاصلة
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
    await h.p.wait_for_selector('.fend.on .js-lob', timeout=30000); await h.p.click('.js-lob'); ok(await until(ps, "()=>NQRoom.R.s.ph==='lobby'&&!!document.querySelector('.room .code')"), 'رجع الجميع إلى غرفة الانتظار نفسها دون غرفة جديدة'); ok(await h.ev("()=>!document.querySelector('.js-go').disabled"), 'وزر البدء يعمل بعد الرجوع بلا تغيير شيء')

async def t_rules(b):
    r = 'abcd'; TS = {'.sv': 'timestamp'}; A, B = 'aaaaaaaa', 'bbbbbbbb'; s = dict(v=1, ph='lobby', g=0, k=0, t0=TS, at=TS, host=A, seed='x', set='{}'); no = lambda q: isinstance(q, int) and q in (401, 403); R_ = lambda x: f'nuqra/{r}/{x}'; pl = lambda n: dict(n=n, c='#F2453D', d=1, j=TS); hit = lambda t=5, a=10: dict(t=t, a=a, w=500)
    ok(no(db(R_('s'), 'PUT', s, None)), 'القواعد: بلا هوية لا تُنشأ غرفة'); ok(not no(db(R_('s'), 'PUT', s, 'devA')) and db(R_('s')) is not None, 'القواعد: إنشاء غرفة مسموح')
    ok(not no(db(R_('u/' + A), 'PUT', 'devA', 'devA')), 'القواعد: صاحب الجهاز يأخذ مقعده'); ok(no(db(R_('u/' + A), 'PUT', 'devB', 'devB')), 'القواعد: لا يأخذ جهاز آخر مقعدًا مأخوذًا'); ok(no(db(R_('u/' + B), 'PUT', 'devA', 'devB')), 'القواعد: لا يُسجَّل مقعد باسم جهاز آخر'); db(R_('u/' + B), 'PUT', 'devB', 'devB')
    ok(not no(db(R_('p/' + A), 'PUT', pl('محمد'), 'devA')), 'القواعد: يكتب اسمه في مقعده'); ok(no(db(R_('p/' + A), 'PUT', pl('غيره'), 'devB')), 'القواعد: ولا يغيّر اسم غيره'); ok(no(db(R_('p/' + A), 'PUT', dict(n='<b>', c='red', d=1, j=TS), 'devA')), 'القواعد: لون غير صحيح ممنوع'); db(R_('on/' + A), 'PUT', True, 'devA'); db(R_('on/' + B), 'PUT', True, 'devB')
    ok(no(db(R_('s'), 'PUT', dict(s, v=5), 'devA')), 'القواعد: قفز في رقم النسخة ممنوع'); ok(no(db(R_('s'), 'PUT', dict(s, v=2, ph='hack'), 'devA')), 'القواعد: مرحلة غير معروفة ممنوعة'); ok(no(db(R_('s'), 'PUT', dict(s, v=2, ph='play', g=1), 'devB')), 'القواعد: غير المنشئ لا يغيّر حال الغرفة'); ok(no(db(R_('s'), 'PUT', dict(s, v=2, host=B), 'devB')), 'القواعد: ولا يأخذ الإدارة والمنشئ حاضر')
    ok(no(db(R_(f'l/1_0/{A}/0'), 'PUT', hit(), 'devA')), 'القواعد: لا ضربة قبل بدء المباراة'); ok(not no(db(R_('s'), 'PUT', dict(s, v=2, ph='play', g=1, ids=f'{A},{B}', ord=f'{A},{B}', tie=0), 'devA')), 'القواعد: المنشئ يبدأ المباراة')
    ok(db(R_(f'l/1_0/{A}/0'), 'PUT', hit(), 'devA') == hit(), 'القواعد: كتابة ضربة مسموحة'); ok(no(db(R_(f'l/1_0/{A}/0'), 'PUT', hit(5, 11), 'devA')), 'القواعد: تغيير ضربة سابقة ممنوع'); ok(no(db(R_(f'l/1_0/{A}/1'), 'PUT', hit(5, 99999), 'devA')), 'القواعد: ضربة بأرقام خاطئة ممنوعة'); ok(no(db(R_(f'l/1_0/{A}/1'), 'PUT', hit(), 'devB')), 'القواعد: لا يضرب أحد باسم غيره'); ok(no(db(R_(f'l/1_7/{A}/0'), 'PUT', hit(), 'devA')), 'القواعد: لا ضربة في حفرة غير الجارية'); ok(no(db(R_('e/1_0/0'), 'PUT', dict(t=5, p=A, on=0), 'devB')), 'القواعد: الغياب يسجّله المنشئ وحده'); ok(not no(db(R_('e/1_0/0'), 'PUT', dict(t=5, p=B, on=0), 'devA')), 'القواعد: ويسجّله المنشئ')
    db(R_('s/t0'), 'PUT', int(time.time() * 1000) - 60000); ok(no(db(R_(f'l/1_0/{B}/0'), 'PUT', hit(60), 'devB')), 'القواعد: ضربة تأخرت نصف دقيقة مرفوضة، فلا تغيّر ما رآه الجميع'); ok(not no(db(R_(f'l/1_0/{B}/0'), 'PUT', hit(3400), 'devB')), 'القواعد: وضربة تأخرت ثانيتين مقبولة')
    db(R_('on/' + A), 'PUT', False, 'devA'); c = db(R_('s')); ok(not no(db(R_('s'), 'PUT', dict(c, v=c['v'] + 1, host=B, at=TS), 'devB')), 'القواعد: غاب المنشئ فأخذ غيره الإدارة')
    ok(no(db('nuqra', 'GET', None, 'devA')), 'القواعد: قراءة كل الغرف ممنوعة'); ok(no(db(f'nuqra/{r}', 'DELETE', None, 'devA')), 'القواعد: حذف غرفة حديثة ممنوع'); ok(no(db(R_('xx'), 'PUT', 5, 'devA')), 'القواعد: حقل زائد ممنوع'); db(R_('s/at'), 'PUT', int(time.time() * 1000) - 7300000); ok(not no(db(f'nuqra/{r}', 'DELETE', None, 'devB')) and db(f'nuqra/{r}') is None, 'القواعد: وغرفة مضى عليها ساعتان تُحذف')
async def t_eight(b):
    code, ps = await make(b, ['محمد', 'سعد', 'فهد', 'خالد', 'نورة', 'ريم', 'علي', 'سارة']); h = ps[0]; ok(await until(ps, "()=>document.querySelectorAll('.room .ppl li').length===8"), 'غرفة بثمانية لاعبين يرون بعضهم'); await asyncio.sleep(1.5); c = await h.ev("()=>Object.values(NQRoom.R.p).map((x)=>x.c)"); ok(len(set(c)) == 8, 'كلهم اختاروا الأحمر، فصار لكل واحد لون مختلف'); n = await P(await b.new_context(), 'زائد').c.new_page(); await n.goto(f'http://127.0.0.1:{PORT}/nuqra/?{Q}'); await n.close()
    await setroom(h, dict(n=2, time=15, cap=6, sab=1)); ok(await until(ps, "()=>{const s=JSON.parse(NQRoom.R.s.set);return s.n===2&&s.time===15&&s.cap===6}"), 'الجميع يرون الإعدادات بعد كل تغيير'); await h.p.click('.js-go'); await play(ps, 'بالدور، ثمانية', cut=ps[3], tries=14); await to_lobby(h, ps)
async def t_all(b):
    code, ps = await make(b, ['محمد', 'سعد', 'فهد', 'خالد']); h = ps[0]; await setroom(h, dict(mode='all', n=2, time=30, cap=8, sab=1)); await until(ps, "()=>JSON.parse(NQRoom.R.s.set).mode==='all'&&JSON.parse(NQRoom.R.s.set).n===2"); await h.p.click('.js-go'); await until(ps, '()=>!!NQ.H&&NQctx.play.st.on&&!!document.querySelector(".bar2 i")', 60); bar = "()=>document.querySelector('.bar2 i').style.transform"; await until([h], '()=>NQ.H.sim.tick>30', 30); b0 = await h.ev(bar); await asyncio.sleep(1.2); ok(b0 != await h.ev(bar) and 'NaN' not in b0, 'ساعة العالم المشتركة تمشي أمام الجميع'); await play(ps, 'الكل معًا، أربعة', cut=ps[2], tries=14); await to_lobby(h, ps)
    await setroom(h, dict(mode='turn', n=1, time=0, cap=0, sab=0)); await until(ps, "()=>{const s=JSON.parse(NQRoom.R.s.set);return s.time===0&&s.cap===0&&s.sab===0&&s.n===1&&s.mode==='turn'}"); await h.p.click('.js-go'); await play(ps, 'بلا مهلة ولا حد ولا تخريب', tries=14)
async def t_host(b):
    code, ps = await make(b, ['محمد', 'سعد', 'فهد']); h = ps[0]; await setroom(h, dict(n=3, time=45, cap=10)); await h.p.click('.js-go'); await until(ps, '()=>!!NQ.H'); [await p.bot(12) for p in ps[1:]]; await asyncio.sleep(3); await h.p.close(); ok(await until(ps[1:], '()=>NQRoom.R.s.host!==Object.keys(NQRoom.R.p).sort((a,b)=>NQRoom.R.p[a].j-NQRoom.R.p[b].j)[0]', 25), 'خرج المنشئ فانتقلت الإدارة لغيره'); n0 = await ps[1].ev('()=>NQ.H?NQ.H.log.length:99'); await asyncio.sleep(12); ok((await ps[1].ev("()=>NQRoom.R.s.k>0||NQRoom.R.s.ph!=='play'||(NQ.H&&NQ.H.log.length)")) not in (n0, 0), 'واستمرت المباراة بلا توقف')
    await h.open('&r=' + code); ok(await until([h], '()=>!!(NQRoom.R&&NQRoom.R.s&&NQ.H)', 30), 'ورجع المنشئ إلى مباراته'); await h.p.reload(); await h.p.wait_for_function('window.NQctx'); ok(await until([h], '()=>!!(NQRoom.R&&NQRoom.R.s&&NQ.H&&document.querySelector("#screen-play.active"))', 30), 'وتحديث الصفحة يرجعه إلى الملعب مباشرة')
async def t_net(b):
    code, ps = await make(b, ['محمد', 'سعد', 'فهد']); h = ps[0]; await setroom(h, dict(n=2, time=0, cap=6, sab=0)); await until(ps, "()=>JSON.parse(NQRoom.R.s.set).time===0"); await h.p.click('.js-go'); await until(ps, '()=>!!NQ.H&&NQctx.play.st.on', 60); await until([h], '()=>NQctx.play.canHit()>=0', 30); await h.ev('()=>NQ.ses.aim(4096,600)'); ok(await until(ps[1:], '()=>{const s=NQctx.play.st;return s.remote.a===4096&&!!s.pc&&s.pc.a===4096&&s.pc.P.length>1}', 12), 'البقية يرون تصويب صاحب الدور وخط ضربته'); await h.ev('()=>NQ.ses.aim(null)')
    await ps[1].bot(8); await h.bot(8); ok(await until([h], '()=>NQ.H.G.ph==="aim"&&NQ.H.order[NQ.H.G.cur]!==NQRoom.R.pid&&NQ.H.G.cur===2', 60), 'بلا مهلة: وصل الدور إلى فهد وهو لا يضرب'); await h.ev('()=>NQRoom.skip()'); ok(await until([h], '()=>NQ.H.G.cur!==2', 20), '«تخطَّ دور»: انتقل الدور إلى غيره وهو متصل')
    cur = await ps[2].ev('()=>NQRoom.R.on[NQRoom.R.pid]'); await ps[2].ev('()=>{AtharNet;const R=NQRoom.R;window.__pid=R.pid}'); db(f"nuqra/{code}/on/{await ps[2].ev('()=>window.__pid')}", 'PUT', False); await asyncio.sleep(2); ok(cur and db(f"nuqra/{code}/on/{await ps[2].ev('()=>window.__pid')}") is True, 'من بدّل شبكته يعود حضوره وحده')
    await ps[2].bot(8); await h.ev("()=>{window.botOn=false}"); await asyncio.sleep(.5); await h.ev("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});window.requestAnimationFrame=()=>0}"); T0 = await h.ev('()=>NQ.H.sim.tick'); await asyncio.sleep(6); T1 = await h.ev('()=>NQ.H?NQ.H.sim.tick:1e9'); ok(T1 - T0 > 200, f'صفحة المنشئ مخفية والحفرة تتقدم عنده ({T1 - T0} نبضة في 6 ثوانٍ)')
TESTS = dict(rules=t_rules, net=t_net, eight=t_eight, all=t_all, host=t_host)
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
if __name__ == '__main__': asyncio.run(main())
