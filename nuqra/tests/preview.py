"""نسخة معاينة مستقلة من اللعبة في مجلد واحد (لصفحة تجربة خارج الموقع): python3 nuqra/tests/preview.py <المجلد الناتج> [مجلد المستودع]"""
import sys, os, re, shutil, pathlib, json, base64
SKIP = [w for w in os.environ.get('SKIP', '').split(',') if w] # عوالم لم تكتمل: SKIP=fayfa
OUT = pathlib.Path(sys.argv[1]); ROOT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path(__file__).resolve().parent.parent.parent; N = ROOT / 'nuqra'
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(parents=True); A = OUT / 'assets'; A.mkdir()
h = (N / 'index.html').read_text()
for f in ('athar.css', 'athar-explain.css', 'athar-explain.js', 'athar-feel.js', 'athar-feel.css', 'athar-stay.js', 'athar-net.js', 'athar-mark.png', 'athar-mark-reversed.png'):
    if (ROOT / 'assets' / f).exists(): shutil.copy(ROOT / 'assets' / f, A / f)
shutil.copytree(ROOT / 'assets/sounds/ui', A / 'sounds/ui', ignore=shutil.ignore_patterns('*.md')); shutil.copy(ROOT / 'assets/sounds/winner-cheer.mp3', A / 'sounds/winner-cheer.mp3')
for d in ('js', 'img', 'sounds', 'worlds'): shutil.copytree(N / d, OUT / d, ignore=shutil.ignore_patterns('*.md', '*.py', 'share.jpg'))
for f in ('style.css', 'look.json', 'explain.js', 'firebase-config.js'): shutil.copy(N / f, OUT / f)
GIT = lambda ref, f: __import__('subprocess').check_output(['git', 'show', f'{ref}:nuqra/{f}'], cwd=ROOT).decode()
for q in [w for w in os.environ.get('OLD', '').split(',') if w]: # عالم لم يُخبز بعد تعديله: حفره وبانيها من وقت خبزه (OLD=dilam@f291ff4)، فيبقى التصادم مطابقًا للصورة
    w, _, ref = q.partition('@'); ref = ref or os.environ.get('OLDREF', 'fe8b812'); (OUT / f'js/holes/{w}.js').write_text(GIT(ref, f'js/holes/{w}.js') + f"\n;Worlds.get('{w}').holes.forEach((h) => {{ h.R = 'Rihla_{w}'; }});\n")
    r = OUT / 'js/rihla.js'; r.write_text(r.read_text() + '\n;\n' + GIT(ref, 'js/rihla.js').replace('root.Rihla = ', f'root.Rihla_{w} = ')); c = OUT / 'js/course.js'; c.write_text(c.read_text().replace('new (Rihla().Trip)(b, def)', 'new ((def.R ? self[def.R] : Rihla()).Trip)(b, def)'))
for f in ('js/app.js', 'js/room.js'): p = OUT / f; p.write_text(p.read_text().replace('../assets/', 'assets/'))
h = h.replace('../assets/', 'assets/').replace('href="../"', 'href="#"'); h = re.sub(r'<!-- إحصائيات.*?</script>\n', '', h, flags=re.S); h = re.sub(r'<meta (property="og|name="twitter)[^>]*>\n', '', h); h = re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>\n|<meta name="robots"[^>]*>\n', '', h); h = re.sub(r'<link rel="canonical"[^>]*>\n', '', h); h = re.sub(r'<link rel="preload"[^>]*>\n', '', h)
h = re.sub(r'<title>[^<]*</title>', '<title>نُقرة</title>\n<meta name="claude:search" content="نُقرة: لعبة قولف مصغّر ثلاثية الأبعاد بالعربية، عوالمها أماكن سعودية من فخّار مزجّج. يسحب اللاعب الكرة للخلف ثم يفلتها، وبعد كل ضربة يتغيّر العالم. فردي، أو بالدور على جهاز واحد حتى ثمانية لاعبين، مع اختيار لون الكرة ونقشها. Mini golf game, 3D, Arabic, Saudi places, turn based multiplayer.">', h, count=1)
# حزم قليلة بدل عشرات الملفات: الكود ملف، والتنسيق ملف، ولكل عالم حزمة، وللأصوات حزمة
js = []; css = []
def take(m): src = m[1].split('?')[0]; js.append((bool(re.search(r'\bdefer\b', m[0])), src)); return ''
h = re.sub(r'<script src="((?!http)[^"]+)"[^>]*></script>\n?', take, h)
js = [q for q in js if not any(q[1] == f'js/holes/{w}.js' for w in SKIP)]; [shutil.rmtree(OUT / 'worlds' / w, ignore_errors=True) for w in SKIP]
def style(m): css.append(m[1].split('?')[0]); return ''
h = re.sub(r'<link rel="stylesheet" href="((?!http)[^"]+)"[^>]*>\n?', style, h)
js = [f for d, f in js if not d] + [f for d, f in js if d]; (OUT / 'game.js').write_text('\n;\n'.join((OUT / f).read_text() for f in js if (OUT / f).exists()))
(OUT / 'style.css').write_text('\n'.join((OUT / f).read_text() for f in css if (OUT / f).exists()))
b64 = lambda p: base64.b64encode(p.read_bytes()).decode(); packs = {'core': ['look.json', 'img/detail.webp'], 'snd': [str(p.relative_to(OUT)) for p in sorted((OUT / 'sounds').glob('*.mp3'))] + [str(p.relative_to(OUT / 'assets')) for p in sorted((OUT / 'assets/sounds/ui').glob('*.mp3'))]}
for w in sorted((OUT / 'worlds').iterdir()): packs[w.name] = [str(p.relative_to(OUT)) for p in sorted(w.iterdir())]
for k, L in packs.items(): (OUT / f'pack-{k}.json').write_text(json.dumps({f: b64(OUT / f if (OUT / f).exists() else OUT / 'assets' / f) for f in L}))
SHIM = """<script>(()=>{const F=window.fetch.bind(window),P={},root=new URL('.',location.href).href,T={json:'application/json',webp:'image/webp',mp3:'audio/mpeg'};window.fetch=(u,o)=>{const s=new URL(typeof u==='string'?u:u.url||String(u),location.href).href.replace(/[?#].*$/,''),p=s.startsWith(root)?s.slice(root.length):'',m=p.match(/^worlds\\/([a-z]+)\\//),k=m?m[1]:p.startsWith('sounds/')?'snd':p==='look.json'||p==='img/detail.webp'?'core':'';if(!k)return F(u,o);P[k]=P[k]||F('pack-'+k+'.json').then((r)=>r.json());return P[k].then((j)=>{const b=j[p];if(!b)return new Response('',{status:404});return new Response(Uint8Array.from(atob(b),(c)=>c.charCodeAt(0)),{headers:{'content-type':T[p.split('.').pop()]||'application/octet-stream'}})})}})()</script>"""
GUARD = "<script>(()=>{const r=document.documentElement;let w=r.dataset.theme;addEventListener('click',(e)=>{const b=e.target.closest&&e.target.closest('[data-set-theme]');if(b)w=b.dataset.setTheme},true);new MutationObserver(()=>{if(r.dataset.theme!==w)r.dataset.theme=w}).observe(r,{attributes:true,attributeFilter:['data-theme']})})()</script>" # صفحة المعاينة تفرض ثيمها على الجذر، فنحفظ ثيم اللعبة
h = h.replace('</head>', '<link rel="stylesheet" href="style.css">\n' + SHIM + '\n' + GUARD + '\n</head>').replace('</body>', '<script src="game.js" data-pal="card" data-motion="own"></script>\n</body>'); (OUT / 'index.html').write_text(h)
for d in ('js', 'sounds', 'worlds', 'assets/sounds/ui'): shutil.rmtree(OUT / d)
for f in list(OUT.glob('*.js')) + list(OUT.glob('look.json')) + list((OUT / 'assets').glob('*.js')) + list((OUT / 'assets').glob('*.css')) + [OUT / 'img/detail.webp']: f.unlink() if f.name != 'game.js' else None
fs = [str(p.relative_to(OUT)) for p in sorted(OUT.rglob('*')) if p.is_file()]; print(len(fs), 'ملفًا،', round(sum((OUT / f).stat().st_size for f in fs) / 1e6, 2), 'م.ب', fs)
