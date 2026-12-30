"""شعارات «حِبْر» الحقيقية: من tools/src/logos.txt إلى hibr/media/logos (webp شفاف) + logos.json لأداة build.js
K ksalogo.com ، B مستودع bank-logos ، D مستودع detain/svg-logos ، I/S حزمتا iconify ، C مجموعة شعارات السيارات ، W الموقع أو التطبيق الرسمي (EXT/web)
EXT=مجلد الملفات المحمّلة ، NMI=مجلد @iconify-json"""
import json, os, re, subprocess, sys, hashlib
import numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EXT = os.environ.get('EXT', '/home/claude/ext'); NMI = os.environ.get('NMI', '/home/claude/wd/node_modules/@iconify-json')
OUT = H + '/media/logos'; os.makedirs(OUT, exist_ok=True); T = '/tmp/lg'; os.makedirs(T, exist_ok=True)
KS = json.load(open(EXT + '/ks.json')); DL = {x.split('/')[-1][:-4]: x for x in open(EXT + '/dl.txt').read().split('\n') if x.endswith('.svg')}
IC = json.load(open(NMI + '/logos/icons.json')); SI = json.load(open(NMI + '/simple-icons/icons.json'))
HEX = json.load(open(EXT + '/hex.json'))
def svg2png(f, o): subprocess.run(['timeout', '30', 'rsvg-convert', '-w', '1100', '-h', '1100', '--keep-aspect-ratio', '-o', o, f], check=True, capture_output=True)
def src(s):
    k, n = s[0], s[1:]; o = f'{T}/{hashlib.md5(s.encode()).hexdigest()[:9]}.png'
    if os.path.exists(o): return Image.open(o).convert('RGBA')
    if k == 'K':
        f = EXT + '/' + KS[n]
        svg2png(f, o) if f.endswith('svg') else Image.open(f).convert('RGBA').save(o)
    elif k == 'B': Image.open(f'{EXT}/bank-logos/light/png/{n}.png').convert('RGBA').save(o)
    elif k == 'C': Image.open(f'{EXT}/cars/{n}.png').convert('RGBA').save(o)
    elif k == 'W':   # من موقع الجهة الرسمي أو تطبيقها الرسمي
        f = f'{EXT}/web/{n}'
        svg2png(f, o) if f.endswith('svg') else Image.open(f).convert('RGBA').save(o)
    elif k == 'D':
        f = f'{EXT}/dl/{DL[n]}'
        if not os.path.exists(f): subprocess.run(['git', '-C', EXT + '/dl', 'checkout', '-q', 'HEAD', '--', DL[n]], check=True, capture_output=True)
        svg2png(f, o)
    else:
        P = IC if k == 'I' else SI; x = P['icons'][n]; w, h = x.get('width', P.get('width', 24)), x.get('height', P.get('height', 24))
        b = x['body'].replace('currentColor', HEX.get(n, '#111')) if k == 'S' else x['body']
        open(o + '.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{x.get("left",0)} {x.get("top",0)} {w} {h}" width="{w}" height="{h}">{b}</svg>'); svg2png(o + '.svg', o)
    return Image.open(o).convert('RGBA')
def clean(im):   # أبيض صلب حول الشعار يصير شفافًا، ثم قص الفراغ
    a = np.array(im)
    if a[..., 3].min() > 250 and all(a[y, x, :3].min() > 238 for y in (0, -1) for x in (0, -1)):
        from collections import deque
        import cv2
        m = np.zeros((a.shape[0] + 2, a.shape[1] + 2), np.uint8); g = a[..., :3].copy()
        for p in ((0, 0), (a.shape[1] - 1, 0), (0, a.shape[0] - 1), (a.shape[1] - 1, a.shape[0] - 1)): cv2.floodFill(g, m, p, (0, 0, 0), (12,) * 3, (12,) * 3, cv2.FLOODFILL_MASK_ONLY | 4 | (255 << 8))
        a[..., 3] = np.where(m[1:-1, 1:-1] > 0, 0, 255); im = Image.fromarray(a)
    return trim(im)
def trim(im):
    bb = im.getchannel('A').point(lambda v: 255 if v > 14 else 0).getbbox(); return im.crop(bb) if bb else im
def ops(im, s):
    W0, H0 = im.size
    for t in s.split():   # c و e نسبةً إلى الشعار الأصلي، و b و E نسبةً إلى ما بقي بعد القص
        W, Hh = im.size if t[0] in 'bE' else (W0, H0); x0, x1, y0, y1 = [int(v) for v in re.findall(r'\d+', t)]; bx = (W * x0 // 100, Hh * y0 // 100, W * x1 // 100, Hh * y1 // 100)
        if t[0] == 'c': im = trim(im.crop(bx))
        elif t[0] in 'eE': im.paste((0, 0, 0, 0), bx); im = trim(im)
        else:   # تمويه الاسم مع بقاء اللون والشكل
            a = np.array(im).astype(np.float32); al = a[..., 3:] / 255; pm = np.dstack([a[..., :3] * al, a[..., 3]]); r = max(W, Hh) / 8
            q = np.array(Image.fromarray(np.clip(pm, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
            q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, .02), 0, 255); mk = Image.new('L', im.size, 0); f = int(max(W, Hh) * .025); mk.paste(255, (bx[0] + (x0 > 0) * f, bx[1] + (y0 > 0) * f, bx[2] - (x1 < 100) * f, bx[3] - (y1 < 100) * f))
            q[..., 3] = np.minimum(q[..., 3], np.array(Image.fromarray(a[..., 3].astype(np.uint8)).filter(ImageFilter.MaxFilter(5)))) if a[..., 3].mean() > 150 else q[..., 3]
            im = Image.composite(Image.fromarray(q.astype(np.uint8)), im, mk.filter(ImageFilter.GaussianBlur(f * .7)))
    return im
def save(im, n):
    im = im.copy(); im.thumbnail((480, 340), Image.LANCZOS); im.save(f'{OUT}/{n}.webp', quality=80, method=5); return im
def main():
    cat = q = ''; R = []; c = {}
    for l in open(H + '/tools/src/logos.txt', encoding='utf8'):
        l = l.strip()
        if not l or l[0] == '#': continue
        if l[0] == '@': cat = l[1:]; continue
        if l[0] == '?': q = l[1:].strip(); continue
        p = l.split('|'); c[cat] = c.get(cat, -1) + 1; n = f'{cat}{c[cat]:02d}'
        if l[0] == '-': continue   # سؤال سُحب بعد التدقيق: رقمه محجوز
        try:
            im = clean(src(p[1])); op = p[6] if len(p) > 6 else ''; part = op[:1] == '~'; hide = '!' in op; op = op.lstrip('~!')
            save(ops(im.copy(), op), n); full = op and not hide and save(im, n + 'f')
        except Exception as e: print('تعذّر', cat, p[1], p[2], str(e)[:90]); continue
        R.append(dict(cat=cat, lv=p[0], q='هذا جزء من الشعار فقط، فلمن هو؟' if part else q, m='logos/' + n, r='logos/' + n + 'f' if op and not hide else None, o=p[2:6], s=p[1]))
    SRC = dict(K='ksalogo.com', B='github.com/s5956gpxwn-source/bank-logos', D='github.com/detain/svg-logos', I='iconify logos (CC0)', S='simple-icons (CC0)', W='الموقع أو التطبيق الرسمي:', C='github.com/filippofilip95/car-logos-dataset (MIT)')
    open(OUT + '/MANIFEST.md', 'w', encoding='utf8').write('# الشعارات\n\nشعارات حقيقية بخلفية شفافة، تُعرض للتعرّف عليها في السؤال فقط. كل شعار علامة تجارية مملوكة لصاحبها، ولا علاقة لألعاب أثَر بهذه الجهات. يُموَّه الاسم أو يُقص قبل الجواب، ويظهر الشعار كاملًا بعده (الملف المنتهي بحرف f).\n\n| الملف | الجهة | مصدر الملف |\n|---|---|---|\n' + '\n'.join(f"| `{r['m'][6:]}` | {r['o'][0]} | {SRC[r['s'][0]]}{' رقم ' + r['s'][1:] if r['s'][0] == 'K' else ' ' + r['s'][1:]} |" for r in R) + '\n')
    json.dump(R, open(H + '/tools/src/logos.json', 'w'), ensure_ascii=False, indent=0); print(len(R), c)
main()
