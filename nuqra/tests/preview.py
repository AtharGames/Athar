"""نسخة معاينة مستقلة من اللعبة في مجلد واحد (لصفحة تجربة خارج الموقع): python3 nuqra/tests/preview.py <المجلد الناتج> [مجلد المستودع]"""
import sys, re, shutil, pathlib, json, base64
OUT = pathlib.Path(sys.argv[1]); ROOT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path(__file__).resolve().parent.parent.parent; N = ROOT / 'nuqra'
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(parents=True); A = OUT / 'assets'; A.mkdir()
h = (N / 'index.html').read_text()
for f in ('athar.css', 'athar-explain.css', 'athar-explain.js', 'athar-feel.js', 'athar-feel.css', 'athar-stay.js', 'athar-net.js', 'athar-mark.png', 'athar-mark-reversed.png'):
    if (ROOT / 'assets' / f).exists(): shutil.copy(ROOT / 'assets' / f, A / f)
shutil.copytree(ROOT / 'assets/sounds/ui', A / 'sounds/ui', ignore=shutil.ignore_patterns('*.md')); shutil.copy(ROOT / 'assets/sounds/winner-cheer.mp3', A / 'sounds/winner-cheer.mp3')
for d in ('js', 'img', 'sounds', 'worlds'): shutil.copytree(N / d, OUT / d, ignore=shutil.ignore_patterns('*.md', '*.py', 'share.jpg'))
for f in ('style.css', 'look.json', 'explain.js', 'firebase-config.js'): shutil.copy(N / f, OUT / f)
for p in list((OUT / 'worlds').rglob('*.nq')): p.with_suffix('.json').write_text(json.dumps({'b': base64.b64encode(p.read_bytes()).decode()})); p.unlink() # صفحة المعاينة لا تعطي الزائر إلا أنواعًا معروفة
v = OUT / 'js/view.js'; t = v.read_text(); k = "await (await get(name + '.nq')).arrayBuffer()"; assert k in t; v.write_text(t.replace(k, "Uint8Array.from(atob((await (await get(name + '.json')).json()).b), (c) => c.charCodeAt(0)).buffer"))
for f in ('js/app.js', 'js/room.js'): p = OUT / f; p.write_text(p.read_text().replace('../assets/', 'assets/'))
h = h.replace('../assets/', 'assets/').replace('href="../"', 'href="#"'); h = re.sub(r'<!-- إحصائيات.*?</script>\n', '', h, flags=re.S); h = re.sub(r'<meta (property="og|name="twitter)[^>]*>\n', '', h); h = re.sub(r'<link rel="canonical"[^>]*>\n', '', h)
h = re.sub(r'<title>[^<]*</title>', '<title>نُقرة</title>\n<meta name="claude:search" content="نُقرة: لعبة قولف مصغّر ثلاثية الأبعاد بالعربية، عوالمها أماكن سعودية من فخّار مزجّج. يسحب اللاعب الكرة للخلف ثم يفلتها، وبعد كل ضربة يتغيّر العالم. فردي، أو بالدور على جهاز واحد حتى ثمانية لاعبين، مع اختيار لون الكرة ونقشها. Mini golf game, 3D, Arabic, Saudi places, turn based multiplayer.">', h, count=1)
# صفحة المعاينة تفرض ثيمها على الجذر، فنحفظ ثيم اللعبة
h = h.replace('</head>', "<script>(()=>{const r=document.documentElement;let w=r.dataset.theme;const ok=/^(fakhar|light|navy|blue)$/;addEventListener('click',(e)=>{const b=e.target.closest&&e.target.closest('[data-set-theme]');if(b)w=b.dataset.setTheme},true);new MutationObserver(()=>{if(r.dataset.theme!==w)r.dataset.theme=w}).observe(r,{attributes:true,attributeFilter:['data-theme']});void ok})()</script>\n</head>")
(OUT / 'index.html').write_text(h); fs = [str(p.relative_to(OUT)) for p in sorted(OUT.rglob('*')) if p.is_file()]; print(len(fs), 'ملفًا،', round(sum((OUT / f).stat().st_size for f in fs) / 1e6, 2), 'م.ب'); (OUT.parent / (OUT.name + '.files.json')).write_text(json.dumps([{'as': f, 'path': str(OUT / f)} for f in fs], ensure_ascii=False))
