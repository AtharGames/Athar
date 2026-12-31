"""أخطاء أُصلحت ولا نريدها ترجع: كل حالة هنا كانت خطأً حقيقيًا وقع فيه لاعب أو مقدّم.
  python3 tests/regress.py              كل الحالات (دقيقتان تقريبًا)
  python3 tests/regress.py mines sak    حالات ألعاب بعينها
أصلحت خطأً جديدًا؟ أضف حالته هنا، وتأكد أنها تفشل على الكود القديم قبل أن تنجح على الجديد."""
import json, re, sys
from playwright.sync_api import sync_playwright
from common import BASE, SEEN, serve
ARGS = ['--no-sandbox', '--no-proxy-server', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']
CASES = []
def case(game, title):
    def d(f): CASES.append((game, title, f)); return f
    return d

class P:
    """صفحة لعبة نظيفة، ومعها أدوات القراءة والتحديث"""
    def __init__(s, b, game, quiz='none', calm=False, **kw):
        s.game = game; s.c = b.new_context(viewport={'width': 1280, 'height': 900}, **({'reduced_motion': 'reduce'} if calm else {}), **kw)
        s.c.add_init_script(SEEN); s.q = s.c.new_page(); s.err = []; s.q.on('pageerror', lambda e: s.err.append(str(e)[:160])); s.open(game + '/')
        if quiz: s.put('athar-quiz-' + game, {'src': quiz})
        s.again()
    def open(s, u): s.q.goto(BASE() + u)
    def put(s, k, v): s.q.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))', [k, v])
    def get(s, k): return json.loads(s.q.evaluate('k=>localStorage.getItem(k)', k) or 'null')
    def again(s, ms=700): s.q.reload(); s.q.wait_for_timeout(ms)
    def wait(s, ms): s.q.wait_for_timeout(ms)
    def click(s, x, **k): s.q.click(x, timeout=8000, **k)
    def js(s, x): return s.q.evaluate(x)
    @property
    def screen(s): return s.js("(document.querySelector('.screen.active')||{}).id")
def eq(got, want, what):
    if got != want: raise AssertionError(f'{what}: المتوقع {want!r} والحاصل {got!r}')

# ---------- ألغام ----------
def mine(b):
    p = P(b, 'mines'); p.click('#startBtn'); p.wait(500); return p, lambda: p.get('athar-mines-save')['G']
def tile(G, k): return next(i for i, t in enumerate(G()['tiles']) if t['k'] == k)
@case('mines', 'تحديث الصفحة عند اختيار هدف القنبلة لا يلغيها')
def _(b):
    p, G = mine(b); i = tile(G, 'bomb'); p.click(f'.tile[data-t="{i}"]'); p.wait(1200); p.again(1500)
    eq(p.q.locator('.target').count() > 0, True, 'نافذة الهدف رجعت'); p.click('.target >> nth=0'); p.wait(2800)
    eq(G()['turn'], 1, 'الدور انتقل بعد الرمي'); eq(min(t['score'] for t in G()['teams']) < 0, True, 'الهدف خسر نقاطه'); return p
@case('mines', 'تراجع أثناء الحفر لا يحسب نقاطًا لمربع مغلق')
def _(b):
    p, G = mine(b); i = tile(G, 'gain')
    p.js(f"(()=>{{document.querySelector('.tile[data-t=\"{i}\"]').click(); setTimeout(()=>document.querySelector('#undoBtn').click(),200)}})()"); p.wait(1500)
    eq((G()['tiles'][i]['open'], [t['score'] for t in G()['teams']]), (False, [0] * len(G()['teams'])), 'المربع والنقاط'); return p
@case('mines', 'تراجع والقنبلة في الهواء لا ينقل الدور')
def _(b):
    p, G = mine(b); i = tile(G, 'bomb'); p.click(f'.tile[data-t="{i}"]'); p.wait(1200); p.click('.target >> nth=0'); p.wait(250); p.click('#undoBtn'); p.wait(2500)
    eq((G()['turn'], G()['tiles'][i]['open']), (0, False), 'الدور والمربع'); return p
@case('mines', 'الأرقام العربية في خانة الرصيد')
def _(b):
    p, G = mine(b); p.click('[data-edit="0"]'); p.click('#editScore'); p.q.keyboard.press('Control+a'); p.q.keyboard.type('٥٠٠'); p.click('#editSave')
    eq(G()['teams'][0]['score'], 500, 'الرصيد المكتوب ٥٠٠'); return p
# ---------- صك، بربروسا، حراج ----------
@case('sak', 'سعر المبايعة بالأرقام العربية، والخانة الفارغة لا تبيع مجانًا')
def _(b):
    p = P(b, 'sak', calm=True); p.click('#startBtn'); p.wait(1500); p.click('#map .d[data-i="0"]'); p.wait(300); p.click('[data-buy="0"]'); p.wait(700); p.click('#map .d[data-i="0"]'); p.wait(300)
    p.q.fill('#dealIn', ''); eq(p.q.is_disabled('[data-deal="1"]'), True, 'زر البيع والخانة فارغة')
    a = p.js('SAK.G.teams.map(t=>t.cash)'); p.click('#dealIn'); p.q.keyboard.type('١٥٠٠'); p.click('[data-deal="1"]'); p.wait(700); c = p.js('SAK.G.teams.map(t=>t.cash)')
    eq((c[0] - a[0], c[1] - a[1]), (1500, -1500), 'المبلغ انتقل'); return p
@case('barbarossa', 'خانة الجنود بالأرقام العربية، والفارغة تبقي القديم')
def _(b):
    p = P(b, 'barbarossa', calm=True); p.click('#startBtn'); p.wait(2500); t = lambda: (lambda x: (x['men'], x['out']))(p.get('athar-barbarossa-save')['teams'][0])
    p.click('.f-edit[data-edit="0"]'); p.q.fill('#editMen', ''); p.click('#editMen'); p.q.keyboard.type('٤٠'); p.click('#editSave'); p.wait(300); eq(t(), (40, False), 'بعد كتابة ٤٠')
    p.click('.f-edit[data-edit="0"]'); p.q.fill('#editMen', ''); p.click('#editSave'); p.wait(300); eq(t(), (40, False), 'بعد خانة فارغة'); return p
@case('barbarossa', 'Escape بعد ظهور النتيجة لا يضيّع الجواب')
def _(b):
    p = P(b, 'barbarossa', quiz='host', calm=True); p.click('#startBtn'); p.wait(2500); p.click('#askBtn'); p.wait(600)
    if p.q.query_selector('[data-aq=show]'): p.click('[data-aq=show]')
    p.wait(1000); p.click('[data-aq=judge][data-v="1"]'); p.wait(400); p.q.keyboard.press('Escape'); p.wait(700)
    eq(p.get('athar-barbarossa-save')['phase'] != 'ask', True, 'الدور تقدّم بعد الجواب الصحيح'); return p
@case('haraj', 'تحديث الصفحة بعد آخر سيارة لا يعطي سيارة زائدة')
def _(b):
    p = P(b, 'haraj', calm=True); p.put('athar-haraj-cfg', dict(pv=2, count=2, qsrc='none', lots=1, hammer=0, dealer=False, luck=False, rounds=4)); p.again()
    p.click('#startBtn'); p.wait(400); p.click('[data-act=lot]'); p.wait(700); p.click('[data-act=bid][data-i="0"]'); p.click('[data-act=sellNow]'); p.wait(500); p.again(1800)
    eq(p.q.locator('[data-act=lot]').count(), 0, 'زر سيارة جديدة بعد اكتمال الجولة'); return p
# ---------- حروف ----------
LET = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن'.split()
def hexa(b, rounds, wins):
    p = P(b, 'hex', quiz=None); g = dict(letters=LET, owner=[0 if i in (0, 5, 10, 15) else None for i in range(25)], round=2, wins=wins, picker=0, history=[], over=False, roundWon=None, path=None)
    p.put('athar-hex-cfg', {'rounds': rounds}); p.put('athar-hex-game', g); p.again(600)
    if p.screen != 'screen-game': p.click('#resumeBtn')
    p.wait(1200); p.click('.cell[data-i="20"]'); p.wait(900); p.click('[data-qa="award"][data-team="0"]'); return p
@case('hex', 'تراجع أثناء احتفال الجولة يلغي زر الجولة التالية')
def _(b):
    p = hexa(b, 2, [0, 0]); p.wait(700); p.click('#undoBtn'); p.wait(4000); eq((p.get('athar-hex-game')['wins'], p.q.locator('#nextRound').count()), ([0, 0], 0), 'الفوز والزر'); return p
@case('hex', 'ضغطتان على الجولة التالية لا تتخطّى جولة')
def _(b):
    p = hexa(b, 3, [0, 0]); p.q.wait_for_selector('#nextRound', timeout=12000); p.wait(900); p.q.dblclick('#nextRound'); p.wait(1500); eq(p.get('athar-hex-game')['round'], 3, 'رقم الجولة'); return p
@case('hex', 'تحديث الصفحة بعد الجولة الحاسمة يعلن الفائز')
def _(b):
    p = hexa(b, 2, [1, 0]); p.q.wait_for_function("JSON.parse(localStorage.getItem('athar-hex-game')||'{}').roundWon===0", timeout=8000); p.again(2500); eq(p.screen, 'screen-win', 'الشاشة'); return p
# ---------- ترابيع، تليفون، بكين، سهمك، السلم ----------
@case('tarabee', 'امتلاء اللوحة يشغّل التتويج، ولعبة جديدة بأسماء جديدة')
def _(b):
    p = P(b, 'tarabee'); p.click('#toSetupBtn')
    for k in ('rows', 'cols') * 8: p.click(f'.step-btn[data-step="{k}"][data-d="-1"]')
    p.click('#startBtn'); p.wait(300)
    for i in range(p.q.locator('#board .cell').count()): p.js(f"document.querySelectorAll('#board .cell')[{i}].click()")
    p.q.wait_for_selector('.fin', timeout=6000); p.js("[...document.querySelectorAll('.fin')].forEach(e=>e.remove())"); p.js("document.querySelector('#changeBtn').click()"); p.wait(300)
    i = p.q.locator('#teamsList input'); i.nth(0).fill('الصقور'); i.nth(1).fill('النسور'); p.click('#startBtn'); p.wait(400)
    eq(p.q.locator('#scores .score-name').all_text_contents(), ['الصقور', 'النسور'], 'أسماء لوحة النقاط'); return p
@case('telephone', 'تحديث الصفحة بعد الجواب ينقل الدور ولا يعيد السؤال')
def _(b):
    p = P(b, 'telephone', quiz=None); p.click('#startBtn'); p.q.wait_for_selector('#tqOpts button'); st = lambda: p.get('athar-telephone-game'); c = st()['Q']['correct']
    p.wait(500); p.click(f'#tqOpts button[data-i="{c}"]'); p.wait(1300); s = st()['teams'][0]['score']; p.again(2200)
    eq((st()['cur'], st()['teams'][0]['score']), (1, s), 'الدور والنقاط'); return p
@case('beijing', 'لا، هوّنت من نافذة الاتهام لا تنهي الدور')
def _(b):
    p = P(b, 'beijing'); p.click('#startBtn'); p.wait(1500); p.click('#modalCard [data-act="ok"]'); p.wait(600); t = p.q.text_content('#turnTitle')
    p.click('#accuseBtn'); p.wait(700); p.click('#modalCard [data-no]'); p.wait(900); eq((p.q.text_content('#turnTitle'), p.q.is_enabled('#spinBtn')), (t, True), 'صاحب الدور وزر السحب'); return p
@case('beijing', 'زر الاتهام مع بداية القضية لا يعلّق اللعبة')
def _(b):
    p = P(b, 'beijing'); p.click('#startBtn'); p.wait(150); p.q.evaluate("document.querySelector('#accuseBtn').click()"); p.wait(1300)
    p.click('#modalCard [data-act="ok"]'); p.wait(700); eq(p.q.is_enabled('#spinBtn'), True, 'زر السحب'); return p
@case('beijing', 'نافذة تُفتح وقت خروج السابقة لا تختفي')
def _(b):
    p = P(b, 'beijing'); p.click('#startBtn'); p.wait(1500); p.click('#modalCard [data-act="ok"]'); p.wait(600); p.click('#screen-game .sus'); p.wait(500)
    p.q.evaluate("document.querySelector('.zoom-card [data-act=ok]').click(); setTimeout(() => document.querySelector('#accuseBtn').click(), 40)"); p.wait(900)
    eq(p.q.is_visible('.accuse-card [data-no]'), True, 'نافذة الاتهام'); return p
@case('sahm', 'تحديث الصفحة وسط التداول يحفظ المشتريات')
def _(b):
    p = P(b, 'sahm'); p.put('athar-sahm-cfg', {'luck': False}); p.again(); p.click('#startBtn'); p.click('[data-act="direct"]'); p.click('[data-act="buy"][data-i="0"]'); p.click('#sheetOk'); p.wait(200)
    a = ' '.join(p.q.text_content('.trade-stats').split()); p.again(2000); eq(' '.join(p.q.text_content('.trade-stats').split()), a, 'رصيد التداول'); return p
@case('snakes', 'تحديث الصفحة على «وصلتوا أول» لا يأكل دور اللي بعده')
def _(b):
    p = P(b, 'snakes', quiz=None); p.put('snakes-save', dict(v=1, layout='quick', cur=0, way='classic', moved=True, teams=[dict(name=n, pos=x, rank=0) for n, x in (('أ', 99), ('ب', 5), ('ج', 6))])); p.again(1000)
    if p.screen != 'screen-game': p.click('#resumeBtn')
    p.q.fill('#manualInput', '١٠٠'); p.q.press('#manualInput', 'Enter'); p.q.wait_for_selector('#confirm:not([hidden])', timeout=9000); p.again(1800)
    eq((p.q.text_content('#turnChip'), p.q.text_content('#nextBtn')), ('٢', 'تجاوز الدور'), 'الدور على ب ولم يلعب بعد'); return p
# ---------- معارك، حِبر ----------
def war(b, prefs):
    p = P(b, 'maarek', calm=True); p.put('maarek-prefs', prefs); p.again(); p.click('#newBtn'); p.wait(200); p.click('#startBtn'); p.wait(900); return p
def duel(p, de, m=500):
    d = p.get('maarek-save'); a, c = [t['capital'] for t in d['teams']][:2]; d['settings']['quiz'] = {'src': 'host', 'cats': d['settings']['cats'], 'levels': [0, 1, 2]}
    d['battle'] = dict(src=a, dst=c, round=1, step='intro', log=[], isCap=True, att=dict(team=0, bat=500, can=0, max=500), **{'def': dict(team=1, bat=de, can=0, wall=False, max=m)}); p.put('maarek-save', d); back(p)
def back(p):
    p.again(1600)
    if p.q.is_visible('#resumeBtn'): p.click('#resumeBtn'); p.wait(500)
@case('maarek', 'تحديث الصفحة بعد جواب المعركة لا يعطي ضربة ثانية')
def _(b):
    p = war(b, dict(count=2, capitals='random')); duel(p, 500); p.click('#bGo'); p.click('#bStage .opt[data-j="1"]'); p.wait(300); back(p); p.click('#bGo'); p.wait(300)
    eq('المدافع' in p.q.inner_text('#bStage'), True, 'السؤال للمدافع'); return p
@case('maarek', 'تحديث الصفحة على نتيجة آخر معركة ينهي الحملة')
def _(b):
    p = war(b, dict(count=2, capitals='random')); duel(p, 1, 1); p.click('#bGo'); p.click('#bStage .opt[data-j="1"]'); p.click('#bNext'); p.wait(400); back(p); p.wait(800); eq(p.screen, 'screen-end', 'الشاشة'); return p
@case('maarek', 'ضغطتان على إنهاء الدور لا تتخطّى فريقًا، والألوان لا تتكرر')
def _(b):
    p = war(b, dict(count=3, capitals='random')); p.q.dblclick('.act[data-act="end"]'); p.wait(500); eq(p.get('maarek-save')['turn'], 1, 'الدور')
    p.q.evaluate("localStorage.clear();sessionStorage.clear()"); p.again(); p.click('#newBtn'); p.click('#teamCount [data-n="2"]'); p.click('.swatch[data-i="0"]'); p.click('#teamCount [data-n="4"]'); c = p.get('maarek-prefs')['colors'][:4]; eq(len(set(c)), 4, 'ألوان مختلفة'); return p
@case('hibr', 'اللعبة المحذوفة لا ترجع، وشاشة الفائز لا تحجب الصفحة')
def _(b):
    p = P(b, 'hibr', quiz=None, calm=True)
    def play(): p.click('#startBtn'); p.wait(300); p.click('#pickRand'); p.click('#pickGo'); p.wait(1500)
    play(); p.click('#homeBtn'); p.click('#cfY'); p.click('#discardBtn'); p.click('#cfY'); p.again(1000); eq(p.q.is_visible('#resumeCard'), False, 'بطاقة المتابعة')
    play(); p.click('#endBtn'); p.click('#cfY'); p.wait(2000); p.again(2600); eq(p.q.get_by_text('نرجّعك لمكانك').count(), 0, 'ستارة الرجوع'); return p
@case('hibr', 'اللوحة امتلت: زر النتيجة ما يختفي بضغط «دبل»')
def _(b):
    p = P(b, 'hibr', quiz=None, calm=True); p.click('#startBtn'); p.wait(300); p.click('#pickRand'); p.click('#pickGo'); p.wait(1500)
    p.js("__HIBR.G.cells.forEach((c) => { c.st = 0; })"); p.again(1500)
    if p.q.is_visible('#resumeBtn'): p.click('#resumeBtn'); p.wait(900)
    p.js("document.querySelector('[data-h=dbl]').click()"); p.wait(300); eq(p.q.is_visible('#resBtn'), True, 'زر النتيجة'); p.click('#resBtn'); p.wait(1500); eq(p.q.locator('#screen-victory.active').count(), 1, 'شاشة الفائز'); return p
# ---------- سِجَال ----------
@case('segal', 'زر «ابدأ الجولة» يشتغل بعد نهاية الشرح المتحرك')
def _(b):
    p = P(b, 'segal', quiz=None); p.put('fazaa-settings', {'play': 'solo', 'aiV': 1, 'playlist': [{'id': 'number', 'on': True, 'rounds': 1}, {'id': 'odd', 'on': False, 'rounds': 1}]})
    p.open('segal/?net=local'); p.wait(900); p.click('#openRoom'); p.q.wait_for_selector('#screen-lobby.active'); p.click('#startShow'); p.q.wait_for_selector('.dm.dm-fin, .dm.fin', timeout=20000); p.wait(500)
    p.click('#nextBtn'); p.wait(1200); eq(p.q.locator('#stage .q-big').count() > 0, True, 'بدأت الجولة'); return p
@case('segal', 'سرعة البديهة: ما نعدّه ظاهر في كل أنواع العدّ')
def _(b):
    p = P(b, 'segal', quiz=None); r = p.js("""(()=>{const S=FZ_SCENE,G=FZ_GAMES.GAMES.reflex,out={},box=document.createElement('div');document.body.append(box);
      for(let s=1;s<4000&&Object.keys(out).length<4;s++){const g=S.reflex(s);if(g.mode!=='count'||out[g.kind]!=null)continue;box.innerHTML=G.grid({s});
        const e=[...box.querySelectorAll('.rx-field .tg')];out[g.kind]=e.length===g.N&&e.every(x=>getComputedStyle(x).opacity==='1')}
      box.remove();return out})()""")
    eq(len(r) >= 3 and all(r.values()), True, f'الأشياء المطلوب عدّها ظاهرة {r}'); return p
@case('segal', 'صفوف النقاط لا تطير من لوحتها إذا تحركت اللوحة')
def _(b):
    p = P(b, 'segal', quiz=None); p.wait(500); r = p.js("""(async()=>{FZ.show('screen-stage');const s=document.querySelector('#sideScore'),w=(n)=>new Promise(r=>setTimeout(r,n)),
      row=(u,v)=>`<div class="srow" data-u="${u}" data-p="${v}" style="--w:50%"><span class="pos">1</span><span class="nm"><b>${u}</b></span><span class="pts">${v}</span></div>`;
      const mv=()=>[...s.querySelectorAll('.srow')].flatMap(x=>x.getAnimations().filter(a=>a.effect.getKeyframes().some(k=>/translateY/.test(k.transform||''))).map(a=>a.effect.getKeyframes()[0].transform));
      s.innerHTML='<h4>ف</h4>'+row('a',5)+row('b',3);await w(900);s.style.marginTop='200px';await w(60);s.innerHTML='<h4>ف</h4>'+row('a',9)+row('b',3);await w(30);const same=mv();await w(900);
      s.innerHTML='<h4>ف</h4>'+row('b',12)+row('a',9);await w(30);const sw=mv();s.style.marginTop='';return [same.length,sw.length]})()""")
    eq(r, [0, 2], 'لا حركة عند ثبات الترتيب، وحركتان عند تبادله'); return p
@case('segal', 'كشف السعر وكشف الدبوس لا يتشاركان التخطيط')
def _(b):
    p = P(b, 'segal', quiz=None); eq(p.js("""(()=>{const d=document.createElement('div');d.innerHTML='<div class="pr-rev"></div><div class="pr-rev pr-geo"></div>';document.body.append(d);
      const r=[...d.children].map(x=>getComputedStyle(x).display);d.remove();return r})()"""), ['flex', 'grid'], 'تخطيط السعر ثم الدبوس')
    eq('pr-rev pr-geo' in p.js("fetch('games.js').then(r=>r.text())"), True, 'صنف كشف الدبوس'); return p
@case('segal', 'أدق وصف: الكلمات المربوطة بالواو تُحسب مثل المفصولة')
def _(b):
    p = P(b, 'segal', quiz=None); r = p.js("""(()=>{const S=FZ_SCENE;let a=0,b=0,c=0;for(let s=1;s<=30;s++){const f=S.scene(s).facts,w=f.filter(x=>x.have||x.n>0||x.text).map(x=>x.w[0]).filter(x=>!x.includes(' '));
      a+=S.describeScore(w.join('، '),f).score;b+=S.describeScore(w.map((x,i)=>(i?'و':'')+'ال'+x).join(' '),f).score;c+=S.describeScore(w.map((x,i)=>(i?'و':'')+x).join(' '),f).score}return [a,b,c].map(x=>Math.round(x/30))})()""")
    eq(min(r[1], r[2]) >= r[0] - 2, True, f'متوسط الوصف بالفواصل ثم «والـ» ثم «و» {r}'); return p
@case('segal', 'الفقرات الأربع الجديدة: كاملة بمسارحها وشرحها، ومطفأة في القائمة الافتراضية')
def _(b):
    p = P(b, 'segal', quiz=None); p.open('segal/?net=local'); p.wait(900)
    eq(p.js("""(()=>{const I=['krasi','tar','habl','darba'],G=FZ_GAMES.GAMES;return I.map(i=>[G[i].fresh===true,FZ_GAMES.ORDER.includes(i),FZ_STAGES.has(i),FZ_DEMO.has(i),['make','score','host','reveal','phone','phoneRev'].every(k=>typeof G[i][k]==='function'),G[i].idea.length<60].every(Boolean))})()"""), [True] * 4, 'كل فقرة كاملة')
    p.click('#openRoom'); p.q.wait_for_selector('#screen-lobby.active'); p.wait(400); p.click('#setBtn'); p.wait(500)
    eq(p.js("[...document.querySelectorAll('.pl li')].filter(l=>!l.classList.contains('off')).length"), 13, 'المفعّل افتراضيًا'); return p
@case('segal', 'زحمة كراسي: لحالك تأخذ نقاط الكرسي، ومع غيرك صفر للكل')
def _(b):
    p = P(b, 'segal', quiz=None); eq(p.js("""(()=>{const G=FZ_GAMES.GAMES.krasi,P={a:{},b:{},c:{}},A={a:{v:'0'},b:{v:'0'},c:{v:'2'},x:{v:'1'}};const r=G.score({A,P,d:{v:[100,60,20]}});return [r.pp.a,r.pp.b,r.pp.c,r.pp.x===undefined]})()"""), [0, 0, 20, True], 'النقاط'); return p
@case('segal', 'بضربة وحدة: الخربشة صفر، والرسمة القريبة عالية، والدائرة لا تنفع مكان الخريطة')
def _(b):
    p = P(b, 'segal', quiz=None); r = p.js("""(()=>{const M=FZ_MORE,on=(s)=>M.shape(s).map(([x,y])=>[50+x*26,50+y*26]),z=Array.from({length:120},(_,i)=>[15+i*0.58,i%8<4?20+(i%4)*15:80-(i%4)*15]);
      return {full:['circle','car','ksa'].map(s=>M.match(M.unpack(M.pack(on(s))),s)),mess:['circle','car','ksa'].map(s=>M.match(z,s)),wrong:M.match(on('circle'),'ksa'),line:M.match([[10,50],[30,50],[50,50],[60,50],[70,50],[80,50],[85,50],[90,50]],'square')}})()""")
    eq(min(r['full']) >= 95 and max(r['mess']) <= 5 and r['wrong'] <= 40 and r['line'] <= 10, True, f'حكم الرسم {r}'); return p
@case('segal', 'شد الحبل: الضغط مع بعض أقوى من الضغط المتفرق')
def _(b):
    p = P(b, 'segal', quiz=None); r = p.js("""(()=>{const S=(f)=>({a:new Set([1,2,3,4,5].map(i=>i*1000)),b:new Set([1,2,3,4,5].map(i=>i*1000+f(i)))}),M=FZ_MORE;const t=M.heaves(['a','b'],S(i=>60)),x=M.heaves(['a','b'],S(i=>300+i*40)),lag=M.heaves(['a','b'],S(i=>140));return [t.sum,t.full,x.sum<t.sum,lag.full]})()""")
    eq(r, [5, 5, True, 5], 'قوة الشدّات'); return p
@case('segal', 'قيمة تالفة من جوال لا تجمّد شد الحبل ولا تزيد نقاط أحد')
def _(b):
    p = P(b, 'segal', quiz=None); r = p.js("""(async()=>{const N=FazaaNet,og=N.get,G=FZ_GAMES.GAMES,P={a:{n:'a',t:'0',on:true},b:{n:'b',t:'1',on:true}},T={0:{n:'x',c:'#111'},1:{n:'y',c:'#222'}};let sg={};
      N.get=async(k)=>k.endsWith('/s/r')?'9':sg;const run=async(g,d,k,v)=>{sg=v;return (await G[g].score({d,k,P,T,ind:false})).pp};
      const h=await run('habl',{m:'h',u:['a','b']},{},{a:{v:'!,-5,zzzzzz,'},b:{v:null}}),q=await run('habl',{m:'q',u:['a','b'],q:[]},{},{a:{v:'Infinity.0'},b:{v:'-3.x'}}),
        t=await run('tar',{m:'fly',T:[],e:0},{ok:Array.from({length:14},(_,i)=>i<7?1:0),it:[]},{a:{v:'0'.repeat(40)},b:{v:'0123456'}});N.get=og;return [Object.values(h),Object.values(q),t.a,t.b]})()""")
    eq(r, [[0, 0], [100, 0], 10, 100], 'النقاط بعد قيم تالفة'); return p
@case('segal', 'رموز الكلمة الدخيلة لها رسوم الموقع كلها')
def _(b):
    p = P(b, 'segal', quiz=None); eq(p.js("""(()=>{const s=new Set();const w=(x)=>{if(typeof x==='string'){const m=x.split('|');if(m.length===2&&/\\p{Extended_Pictographic}/u.test(m[1]))s.add(m[1])}else if(x&&typeof x==='object')Object.values(x).forEach(w)};w(window.FZ_CONTENT.BANK.odd);return [s.size>20,[...s].filter(e=>!AtharArt.has(e))]})()"""), [True, []], 'رمز بلا رسمة'); return p
@case('segal', '«تقليل الحركة» لا يجعل الجوال يسبق الشاشة')
def _(b):
    p = P(b, 'segal', quiz=None); p.q.emulate_media(reduced_motion='reduce'); r = p.js("""(async()=>{const e=document.createElement('div');document.body.append(e);FZ_STAGES.flow(e);const t=performance.now(),c=(me)=>({me,cue:()=>t+600-performance.now()});await FZ_STAGES.until(c(null));const h=performance.now()-t;await FZ_STAGES.until(c({}));return [h<300,performance.now()-t>=590]})()""")
    eq(r, [True, True], 'الشاشة لا تنتظر، والجوال ينتظرها'); return p
@case('segal', 'تفاصيل الجولة على الجوال لا تظهر قبل نهاية كشف الشاشة')
def _(b):
    p = P(b, 'segal', quiz=None); r = p.js("""(async()=>{const e=document.createElement('div');document.body.append(e);const t0=performance.now(),P={a:{n:'أحمد',t:'0'},b:{n:'بدر',t:'1'}},T={0:{n:'x',c:'#111'},1:{n:'y',c:'#222'}},w=(n)=>new Promise(r=>setTimeout(r,n));
      FZ_GAMES.GAMES.habl.phoneRev(e,{d:{m:'q',u:['a','b'],q:[]},rev:{v:{0:3,1:1},V:{a:3,b:1},W:{}},P,T,ind:false,me:{pid:'a',ind:false},cue:()=>t0+1500-performance.now()});
      await w(700);const before=/x|y/.test(e.textContent);await w(1700);return [before,/x/.test(e.textContent)]})()""")
    eq(r, [False, True], 'قبل النهاية ثم بعدها'); return p
@case('segal', 'البطولة: ضغطة الفأرة تصل زر الجوكر وقت الشرح')
def _(b):
    p = P(b, 'segal', quiz=None); p.q.set_viewport_size({'width': 1280, 'height': 800}); p.put('fazaa-settings', {'play': 'teams', 'teams': 2, 'cup': True, 'aiV': 1, 'demo': True, 'playlist': [{'id': 'draw', 'on': True, 'rounds': 1}, {'id': 'odd', 'on': True, 'rounds': 1}]})
    p.open('segal/?net=local'); p.wait(900); p.click('#openRoom'); p.q.wait_for_selector('#screen-lobby.active'); p.click('#startShow'); p.wait(1500)
    x = p.q.locator('.cu-jbox button').first.bounding_box(); p.q.mouse.click(x['x'] + x['width'] / 2, x['y'] + x['height'] / 2); p.wait(300)
    eq(p.q.locator('.cu-jbox button').first.get_attribute('aria-pressed'), 'true', 'الجوكر انضغط'); return p
@case('segal', 'نتائج الفقرة: الزر داخل الشاشة مهما كان العدد')
def _(b):
    p = P(b, 'segal', quiz=None, calm=True); p.q.set_viewport_size({'width': 1280, 'height': 800}); r = p.js("""(async()=>{const out=[];FZ.show('screen-board');document.body.dataset.stage='odd';for(const n of [2,4,6,10]){const U=Array.from({length:n},(_,i)=>({id:'p'+i,n:'لاعب '+i,c:'#8257E5',gp:50-i,medal:0,pts:200-i*10,cup:0,was:{pts:100,cup:0}}));
      await FZ_CUP.board(document.querySelector('#boardList'),{units:U,ind:true,cup:false,av:()=>'',members:()=>[]}).done;let ok=false;for(let k=0;k<20&&!ok;k++){ok=document.querySelector('#boardNext').getBoundingClientRect().bottom<=innerHeight&&document.querySelectorAll('.cu-row').length===n;if(!ok)await new Promise(r=>setTimeout(r,100))}out.push(ok)}return out})()""")
    eq(r, [True] * 4, 'الزر ظاهر مع ٢ و٤ و٦ و١٠'); return p
# ---------- البنوك والأسئلة ----------
@case('bank', 'Enter بعد التقييم لا يجيب عن السؤال التالي')
def _(b):
    p = P(b, 'bank', quiz=None); p.js("document.querySelector('#hideOptsToggle').click()"); p.click('#quizBtn'); p.wait(500); p.click('#revealBtn'); p.wait(200); p.click('#gradeRow [data-grade="right"]'); p.wait(200); p.q.keyboard.press('Enter'); p.wait(400)
    eq(p.js("[document.querySelector('#quizScore').textContent.includes('١'),document.querySelector('#revealBtn').disabled,document.querySelector('#gradeRow').hidden]"), [True, False, True], 'السؤال الثاني نظيف'); return p
@case('diwan', 'موضوع خلصت أسئلته لا يعيدها وموضوع ثانٍ جديد')
def _(b):
    p = P(b, 'mines'); r = p.js("""(()=>{const Q=AtharQuiz,C=Q.cats.filter(c=>c.bank==='diwan'&&c.q.length>20).slice(0,2);if(C.length<2)return -1;
      const A=C[0],B=C[1];localStorage.removeItem('athar-quiz-used');const seen=new Set();for(let i=0;i<A.q.length;i++)seen.add(Q.next({cats:[A.id],levels:[0,1,2]}).q);
      let rep=0;for(let i=0;i<15;i++)if(seen.has(Q.next({cats:[A.id,B.id],levels:[0,1,2]}).q))rep++;return rep})()""")
    eq(r, 0, 'أسئلة معادة من ١٥'); return p

def main():
    only = [a for a in sys.argv[1:] if not a.startswith('-')]; bad = 0; serve()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', args=ARGS)
        for g, t, f in CASES:
            if only and g not in only: continue
            p = None; m = ''
            try: p = f(b); m = ' | '.join(p.err) if p and p.err else ''
            except Exception as e: m = f'{type(e).__name__}: {re.sub(chr(10), " ", str(e))[:230]}'
            for c in b.contexts: c.close()
            bad += bool(m); print(('✗ ' if m else '✓ ') + f'{g}: {t}' + (f'  ← {m}' if m else ''), flush=True)
        b.close()
    print('\nكل شيء سليم' if not bad else f'\n{bad} حالة رجعت'); return bad
if __name__ == '__main__': sys.exit(1 if main() else 0)
