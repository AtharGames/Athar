"""لاعب آلي: يختار أزرار اللعبة المنطقية حتى يصل لشاشة الفائز، ويرصد أي خطأ برمجي أو تمرير أفقي.
CFG لكل لعبة: start زر البداية، avoid ما لا يُضغط، win شاشة النهاية."""
import asyncio,json,sys,random,time,re
from playwright.async_api import async_playwright
import os
from common import SEEN, BASE, SHOTS
O=SHOTS+'/'
CAND="""()=>{
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>4&&r.height>4&&s.visibility!='hidden'&&s.display!='none'&&s.pointerEvents!='none'&&+s.opacity>0.1};
 const modals=[...document.querySelectorAll('.modal,.aq-modal,.aq,[role=dialog],dialog[open],.overlay,.sheet,.drawer')].filter(e=>!e.hidden&&vis(e));
 let all=[...document.querySelectorAll('button,[role=button],label,summary,a[href],input[type=text],input:not([type]),input[type=number],textarea')];
 document.querySelectorAll('main *,body>*:not(script) *').forEach(e=>{if(all.length<900&&getComputedStyle(e).cursor==='pointer'&&(!e.parentElement||getComputedStyle(e.parentElement).cursor!=='pointer')&&!all.includes(e))all.push(e)});
 const out=[];
 for(const e of all){ if(!vis(e)||e.disabled||e.getAttribute('aria-disabled')==='true')continue; if(e.closest('header,.topbar,footer,.theme-switch,nav'))continue;
  let r=e.getBoundingClientRect(); let x=r.left+r.width/2,y=r.top+r.height/2, off=(y<0||y>innerHeight||x<0||x>innerWidth);
  let cover=false; if(!off){const t=document.elementFromPoint(x,y); cover=!(t&&(e===t||e.contains(t)||t.contains(e)));}
  if(cover)continue; if(!e.dataset.bot)e.dataset.bot='b'+(window.__bn=(window.__bn||0)+1);
  out.push({k:e.dataset.bot,t:(e.innerText||e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,60),id:e.id||'',c:(e.getAttribute('class')||'').slice(0,60),tag:e.tagName.toLowerCase(),inp:/input|textarea/i.test(e.tagName),val:e.value||'',off,href:e.getAttribute('href')||'',w:r.width,h:r.height});
 }
 const act=[...document.querySelectorAll('.screen.active,section.active,[data-screen].on')].map(e=>e.id||e.dataset.screen).join('+'); const md=modals.map(e=>e.id||e.className).join('+').slice(0,60);
 return {out,act,md,sw:document.documentElement.scrollWidth,txt:(document.body.innerText||'').slice(0,20000)}}"""
BAD=re.compile(r'رجوع|الرئيسية|إعداد|الإعدادات|خروج|إلغاء|إنهاء اللعبة|أنهِ اللعبة|احذف|مسح|امسح|تراجع|دخول|طريقة|كيف|الثيم|مشارك[ةه] الرابط|نسخ|طباعة|تصفّح|استئناف|بنك|لعبة جديدة|من جديد|كتم|ملء|أضف|تغيير الاسم|اخرج|خلاص|أنهِ المسابقة|إنهاء المسابقة|القواعد|قواعد|وش السالفة')
GOOD=re.compile(r'ابدأ|يلا|التالي|التالية|كمّل|كمل|متابعة|انطلق|تم|تمام|موافق|أكّد|تأكيد|اعتمد|دوّر|اسحب|افتح|اكشف|نفّذ|استمر|واصل|الدور|جاهز|احفر|بع|اشتر|سوم|ارمِ|اقصف|صوّت|أغلق السوق|انتهينا|حملة جديدة|جهّز')
WIN=re.compile(r'الفائز|فاز ب|بطل اللعبة|البطل|مبروك|تتويج|النتيجة النهائية|النتائج النهائية|انتهت اللعبة|انتهت المسابقة|يكسب اللعبة|ختام')
CFG={
'tarabee':dict(start='جاهزين يا|نبدأ في تكسير',avoid='انتهت اللعبة|تجاوز|لعبة جديدة|لون الفريق|تراجع',win='win|modal',txt='نعيدها'),
'telephone':dict(start='افتح الاستوديو',avoid=r'طاولة|^[+−]$|بدّل السؤال|تغيير',win='screen-victory'),
'snakes':dict(start='يلا نلعب',avoid='شكل اللوحة|تجاوز|طلّعني|بدّله|لعبة|نقل',win='screen-victory'),
'sahm':dict(start='افتح السوق وابدأ',avoid='إيقاف|إنهاء المسابقة|الكل|^[+−٠-٩ ]+$|بيع',win='screen-victory'),
'mines':dict(start='ادخلوا الحقل',avoid='الدور الحالي|^[^ا-ي]*[+−]?٥٠|إنهاء|✏',win='screen-victory'),
'qafla':dict(start='نبدأ يا اخ',avoid='طلّعني|لعبة جديدة|تجاوز|إنهاء',win='screen-victory'),
'maarek':dict(start='ابدأ الحملة|حملة جديدة|^التالي',avoid='إنهاء الحملة|إعادة تسمية|القواعد|حفظ|تصدير|اسم',win='screen-end'),
'haraj':dict(start='يلا نفتح الحراج',avoid='جائزة|بونص|bonus|خلّصنا|طلّع|إنهاء|أقفل الحراج|بدّل|رصيد|تعديل',win='screen-victory'),
'hex':dict(start='ابدأ|يلا|انطلق',avoid='غرفة|جرس|لون|إنهاء|بدّل|جديدة',win='screen-win'),
'crime':dict(start='افتح مسرح الجريمة|ابدأ التحقيق|كمّل',avoid='إنهاء|طلّع|تكبير|بدّل',win='screen-victory|screen-reveal'),
'barbarossa':dict(start='ارفعوا الأشرعة',avoid='إنهاء|✏|طلّع|تعديل|بدّل',win='screen-victory'),
'beijing':dict(start='يلا نحقق',avoid='إنهاء|طلّع|بدّل',win='screen-victory'),
'kashta':dict(start='يلا نكشت',avoid=r'إنهاء|تراجع|هوّنت|\bteam\b|أبو صالح:|طلب أبو صالح|نرجع|^جلسة|^دفا|^نور|^أكل|^شرب|^رعاية',win='screen-victory'),
'aalam':dict(start='يلا نرفع الأعلام',avoid=r'إنهاء|تراجع|هوّنت|\bteam\b|غيره|غلط|وش اسمها|ننزّل الباقي',win='screen-victory'),
'zarf':dict(start='يلا نفتح البريد',avoid=r'إنهاء|تراجع|هوّنت|\bteam\b',win='screen-victory'),
'hibr':dict(start='يلا نختار الفئات|كمّلوا لنا|افتحوا المحابر',avoid='خلّصنا|طلّعني|رجّعني|شيل|غيّر السؤال|اكشف|نقاط|لون|اضغط للإيقاف|كمّل الوقت|[٠-٩] فئ|well',win='screen-victory'),
'sak':dict(start='يلا نفتح السوق',avoid='إنهاء|طلّع|بدّل|تعديل',win='screen-end'),
}
PRE={'aalam':['#sizeChips [data-v="12"]'],'zarf':['#sizeChips [data-v="16"]'],'hibr':['#modes [data-v="fast"]'],'snakes':['[data-src="none"]'],'mines':['[data-src="none"]'],'qafla':['[data-src="none"]'],'sahm':['#roundChips button:has-text("٥")'],'haraj':['#roundChips button:has-text("٤")','[data-src="none"]'],'sak':['[data-src="none"]'],'barbarossa':['[data-src="none"]'],'beijing':['[data-src="none"]']}
async def play(b,g,w,h,mx,steps,path=None,avoid=None,prefer=None,tag=''):
    cf=CFG.get(g,{}); avoid=avoid or cf.get('avoid'); started=0
    c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(SEEN); q=await c.new_page(); er=[]
    q.on('pageerror',lambda e:er.append('PAGEERR '+str(e)[:200])); q.on('console',lambda m:er.append('CONSOLE '+m.text[:200]) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
    q.on('dialog',lambda d:(er.append('DIALOG '+d.message[:80]),asyncio.create_task(d.accept())))
    await q.goto(BASE()+(path or g+'/')); await q.wait_for_timeout(1500)
    for sel in PRE.get(g,[]):
        try: await q.locator(sel).first.click(timeout=1500); await q.wait_for_timeout(200)
        except Exception as e: print(g,'PRE',sel,str(e)[:60])
    rnd=random.Random(w*7+len(g)); seen={}; log=[]; t0=time.time(); over=set(); used={}; won=None; n=0; stuck=0
    while n<steps and time.time()-t0<mx:
        try: d=await q.evaluate(CAND)
        except Exception as e: er.append('EVAL '+str(e)[:100]); break
        if d['sw']>w+12: over.add(d['act']+'/'+d['md'])  # اهتزاز الانفجار يحرّك الصفحة بضع نقاط
        key=d['act']+'|'+d['md']
        seen[key]=seen.get(key,0)+1
        if (cf.get('txt') and re.search(cf['txt'],d['txt']) and n>15) or (d['act'] and re.search(cf.get('win','screen-victory|screen-end'),d['act'])): won=(n,d['act'],round(time.time()-t0)); break
        cs=[x for x in d['out'] if not BAD.search(x['t']) and not x['href'].startswith(('../','http','#','mailto')) and not re.search('sound|theme|home|xp-|af-more|aq-chev|aq-drop|back|settings|close-x|full',x['id']+x['c'])]
        if avoid: cs=[x for x in cs if not re.search(avoid,x['t']+' '+x['id']+' '+x['c'])]
        inp=[x for x in cs if x['inp'] and not x['val']]
        if inp and n<12:
            for x in inp[:6]:
                try: await q.fill(f"[data-bot={x['k']}]",str(rnd.randint(2,9)) if 'num' in x['c'] else 'فريق '+str(rnd.randint(1,99)),timeout=600)
                except Exception: pass
        cs=[x for x in cs if not x['inp']]
        if not cs:
            stuck+=1; await q.wait_for_timeout(500)
            if stuck>40: break
            continue
        stuck=0
        def sc(x):
            s=rnd.random()*2
            if GOOD.search(x['t']): s+=1.6
            if prefer and re.search(prefer,x['t']+' '+x['id']+' '+x['c']): s+=5
            s-=min(4,used.get(x['id']+x['t']+x['k'],0)*0.8); 
            if x['tag']=='label' or x['tag']=='summary': s-=2.5
            if x['off']: s-=0.5
            return s
        cs=[x for x in cs if not re.search('سؤال$',x['t'])] or cs
        if re.search('setup|intro',d['act']) and cf.get('start'):
            st=[x for x in cs if re.search(cf['start'],x['t'])]
            if st: cs=st
        # في الإعداد: اضغط زر البداية مباشرة
        pick=max(cs,key=sc); used[pick['id']+pick['t']+pick['k']]=used.get(pick['id']+pick['t']+pick['k'],0)+1
        log.append((key,pick['t'],pick['id'] or pick['c'])); n+=1
        try:
            el=q.locator(f"[data-bot={pick['k']}]").first
            if pick['off']: await el.scroll_into_view_if_needed(timeout=700)
            await el.click(timeout=900,position=None)
        except Exception as e:
            try: await el.dispatch_event('click')
            except Exception: pass
        await q.wait_for_timeout(230)
    er=list(dict.fromkeys(er)); bad=er+[f'تمرير أفقي في {x}' for x in over]
    if n<20 and not won: bad.append(f'وقفت اللعبة بعد {n} خطوة في {list(seen)[-1:]}')
    if bad:
        try: await q.screenshot(path=f'{O}{g}_{w}.jpg',type='jpeg',quality=65)
        except Exception: pass
    await c.close()
    return dict(game=g,width=w,steps=n,won=bool(won),sec=round(time.time()-t0),bad=bad)
