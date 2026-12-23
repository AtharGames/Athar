"""صور «تحدي الصور»: رسوم Openclipart ‏(CC0) تُقص خلفيتها ويضاف لها إطار ملصق، ومشاهد مركّبة من رسوم الموقع.
python3 hibr/tools/tahaddi_art.py  (من جذر المستودع) ← hibr/media/tah/*.webp و MANIFEST.md"""
import asyncio, base64, io, os, pathlib, random, subprocess, sys
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[2]; ART = R/'assets/art'; OUT = R/'hibr/media/tah'; FLAG = R/'hibr/media/flags'; BIG = pathlib.Path(os.environ.get('BIG', '/tmp/tah-big')); BIG.mkdir(parents=True, exist_ok=True)
# الاسم | رقم Openclipart | s=ملصق، w=أزل الخلفية البيضاء، t=بطاقة مشهد
L = '''poison|18871|s
kiss|327076|s
sofa|288429|s
comb|172201|s
door|344434|s
wind|67723|s
sleep|22414|s
beach|324161|t
charger|171166|s
shoes|319669|s
think|327864|s
grandpa|213138|s
father|213471|s
mother|318056|s
ladder|18440|s
stairs|120541|s
well|347835|s
bear|172770|s
snake|137071|s
tooth|168471|s
head|314936|s
foot|66679|s
heart|355536|s
blood|308580|s
knife|2581|s
fork|27691|s
pot|220844|s
oven|151315|s
bread|1038|s
meat|209621|s
rice|323377|s
sugar|232076|s
shower|131437|s
bird|221492|s
nest|177776|s
rain|178744|s
wall|181478|s
skirt|82771|sf
hedgehog|204087|s
mouse|2971|s
mortar|320551|s
excavator|194591|s
belly|333999|s
newspaper|182846|s
boat|312448|s
mattress|318159|s
beans|181845|s
almond|301039|s
fig|131023|s
dates|291053|s
basket|172703|s
factory|32773|s
plate|93841|s
hair|25480|s
gazelle|262575|s
monkey|299177|s
goldbars|321391|s
sword|2660|s
croc|215745|s
mute|22424|s
rock|188777|s
skull|1448|s
night|309454|t
box|1458|s
run|254287|s
pond|221639|t
cactus|3400|s
teaglass|166679|s
cup|202816|s
water|329358|s
cave|11431|s
bull|2678|s
tongue|14588|s
latte|4706|s
yuck|321171|s
sujood|233058|s
desk|175055|s
cradle|220033|s
rider|301516|s
camera|275084|s
grave|258162|s
moneybag|31207|s
bubble|355111|s
houses|317831|s
chair|169461|s
jump|235899|s
city|96361|t
palm|190977|s
earOnly|204863|s
bricks|283943|t
scorpion|23566|s
bag|153679|s
onion|277245|s
eagle|305693|s
lettuce|263965|s
feather|19063|s
anvil|8389|s
dough|164929|s
cry|22396|s
log|248813|s
anchor|117847|s
fist|295894|s
salt|244723|s
dog|9235|s'''
def get(u): return subprocess.run(['curl', '-s', '-L', '-m', '40', u], capture_output=True).stdout
def sticker(a, S=360, pad=22):
    al = a[..., 3]; ys, xs = np.where(al > 90); a = a[ys.min():ys.max()+1, xs.min():xs.max()+1]; h, w = a.shape[:2]; k = (S-2*pad)/max(h, w)
    a = cv2.resize(a, (max(1, round(w*k)), max(1, round(h*k))), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); a = cv2.copyMakeBorder(a, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    E = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); d = cv2.dilate((a[..., 3] > 110).astype(np.uint8)*255, E(19)); d = cv2.GaussianBlur(cv2.morphologyEx(d, cv2.MORPH_CLOSE, E(17)), (5, 5), 0)
    b = np.zeros_like(a); b[..., :3] = 255; b[..., 3] = d; return Image.alpha_composite(Image.fromarray(b), Image.fromarray(a))
def one(l):
    n, i, o = l.split('|'); p = BIG/f'{i}.png'
    if not p.exists(): p.write_bytes(get(f'https://openclipart.org/image/800px/{i}'))
    a = np.array(Image.open(p).convert('RGBA'))
    if 'f' in o:   # رسم مفرّغ: لوّن داخله
        h, w = a.shape[:2]; m = np.zeros((h+2, w+2), np.uint8); g = np.where(a[..., 3] > 90, 255, 0).astype(np.uint8); g = cv2.copyMakeBorder(g, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0); m = np.zeros((h+4, w+4), np.uint8); cv2.floodFill(g, m, (0, 0), 128); hole = g[1:-1, 1:-1] == 0; bg = np.zeros_like(a); bg[hole] = (176, 64, 120, 255); bg[cv2.dilate(hole.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0] = (176, 64, 120, 255); a = np.array(Image.alpha_composite(Image.fromarray(bg), Image.fromarray(a)))
    if 't' in o:
        h, w = a.shape[:2]; s = 420/max(h, w); a = cv2.resize(a, (round(w*s), round(h*s)), interpolation=cv2.INTER_AREA); h, w = a.shape[:2]
        m = Image.new('L', (w*2, h*2), 0); from PIL import ImageDraw; ImageDraw.Draw(m).rounded_rectangle((0, 0, w*2-1, h*2-1), 52, fill=255); a[..., 3] = np.array(m.resize((w, h), Image.LANCZOS)); im = Image.fromarray(a)
    else: im = sticker(a)
    im.save(OUT/f'{n}.webp', quality=86, method=6)
def uri(p): return f'data:image/webp;base64,{base64.b64encode(p.read_bytes()).decode()}'
def im(n, x, y, w, rot=0, css=''):
    p = OUT/f'{n}.webp' if (OUT/f'{n}.webp').exists() else ART/f'{n}.webp' if (ART/f'{n}.webp').exists() else FLAG/f'{n}.webp'
    return f'<img src="{uri(p)}" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg);{css}">'
def tx(t, x, y, s, c='#fff', css=''): return f'<b style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{css}">{t}</b>'
badge = lambda t, x, y, w=110: f'<b style="left:{x}px;top:{y}px;width:{w}px;height:{w}px;border-radius:50%;background:#FFD34D;border:8px solid #fff;color:#16351F;font-size:{w*.62:.0f}px;line-height:{w}px;text-align:center">{t}</b>'
sv = lambda b: f'<svg viewBox="0 0 420 420" style="left:0;top:0;width:420px;height:420px">{b}</svg>'
PLUSX = '<path d="M0 0L70 70M70 0L0 70" stroke="#E5322D" stroke-width="18" stroke-linecap="round"'
def ban(x=0, y=0, w=420): return f'<svg viewBox="0 0 100 100" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px"><path d="M12 12L88 88M88 12L12 88" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M12 12L88 88M88 12L12 88" stroke="#E5322D" stroke-width="9" stroke-linecap="round"/></svg>'
def pie(n):
    import math; a = 2*math.pi/n; x, y = 210+170*math.sin(a), 210-170*math.cos(a)
    lines = ''.join(f'<path d="M210 210L{210+170*math.sin(a*k):.1f} {210-170*math.cos(a*k):.1f}" stroke="#8A5A2B" stroke-width="8"/>' for k in range(n))
    return sv(f'<circle cx="210" cy="210" r="190" fill="#fff"/><circle cx="210" cy="210" r="170" fill="#F6E3B8"/><path d="M210 210L210 40A170 170 0 0 1 {x:.1f} {y:.1f}Z" fill="#E8873A"/>{lines}<circle cx="210" cy="210" r="170" fill="none" stroke="#8A5A2B" stroke-width="10"/>')
r = random.Random(3)
def lentils():
    o = ''
    for k in range(190):
        x, y = 210+r.gauss(0, 62), 190+r.gauss(0, 26)-abs(r.gauss(0, 8))
        if 72 < x < 348 and 120 < y < 238: o += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{13+r.random()*3:.1f}" ry="{10+r.random()*2:.1f}" transform="rotate({r.random()*180:.0f} {x:.0f} {y:.0f})" fill="{r.choice(["#E98B3A","#D9752B","#F0A04E","#CF6A26"])}" stroke="#8E431A" stroke-width="2"/>'
    return sv('<path d="M38 196H382Q376 350 210 362 44 350 38 196Z" fill="#fff" stroke="#fff" stroke-width="26" stroke-linejoin="round"/><ellipse cx="210" cy="190" rx="172" ry="92" fill="#fff"/><ellipse cx="210" cy="196" rx="168" ry="56" fill="#B85A22"/>'+o+'<path d="M40 200Q210 292 380 200 372 342 210 354 48 342 40 200Z" fill="#3B7EA1" stroke="#1F3F52" stroke-width="7" stroke-linejoin="round"/><path d="M66 246Q210 318 354 246" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="18 14"/>')
def dallah():   # دلّة نحاسية مرسومة لأثَر
    b = '<path d="M210 58Q236 74 230 104L246 118 238 150Q286 190 282 270 280 322 262 352H158Q140 322 138 270 134 190 182 150L174 118 190 104Q184 74 210 58Z"/><path d="M178 158Q120 150 86 96 74 78 52 82 74 100 82 130 100 196 146 222Z"/><path d="M242 140Q330 120 344 190 350 254 280 300" fill="none" stroke-width="22"/>'
    return sv(f'<g fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round" stroke-linecap="round">{b.replace("stroke-width=\"22\"", "stroke-width=\"58\"")}<path d="M210 30V60M150 366H270"/></g><path d="M242 140Q330 120 344 190 350 254 280 300" fill="none" stroke="#6E4310" stroke-width="30" stroke-linecap="round"/><path d="M242 140Q330 120 344 190 350 254 280 300" fill="none" stroke="#D99A2B" stroke-width="17" stroke-linecap="round"/><path d="M178 158Q120 150 86 96 74 78 52 82 74 100 82 130 100 196 146 222Z" fill="#E3A83A" stroke="#6E4310" stroke-width="8" stroke-linejoin="round"/><path d="M210 58Q236 74 230 104L246 118 238 150Q286 190 282 270 280 322 262 352H158Q140 322 138 270 134 190 182 150L174 118 190 104Q184 74 210 58Z" fill="#E9B546" stroke="#6E4310" stroke-width="8" stroke-linejoin="round"/><path d="M174 118H246M182 150H238M141 262Q210 292 280 262M146 300Q210 326 276 300" fill="none" stroke="#6E4310" stroke-width="7"/><path d="M168 190Q156 214 156 240" fill="none" stroke="#FFF1C4" stroke-width="12" stroke-linecap="round"/><path d="M148 352H272L280 376H140Z" fill="#D99A2B" stroke="#6E4310" stroke-width="8" stroke-linejoin="round"/><circle cx="210" cy="46" r="13" fill="#E9B546" stroke="#6E4310" stroke-width="7"/>')
sun = '<path d="M210 92L20 420H400Z" fill="url(#g)"/><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A" stop-opacity=".95"/><stop offset="1" stop-color="#FFE98A" stop-opacity=".12"/></linearGradient></defs>'
days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']
FL = [f for f in 'eg qa in ye bh kw om ma tn fr it jp tr br ca de id my pk sa'.split() if (FLAG/f'{f}.webp').exists()][:16]
C = {   # المشاهد المركّبة: (العرض، الارتفاع، المحتوى)
 'cityLight': (420, 420, lambda: sv(sun)+im('city', 40, 200, 340)+im('bulb', 140, 0, 140, 180)),
 'days': (420, 420, lambda: sv('<rect x="14" y="14" width="392" height="392" rx="30" fill="#fff" stroke="#1C7A4F" stroke-width="8"/>')+''.join(tx(d, (212 if k % 2 == 0 else 30), 40+(k//2)*88, 42, '#16351F', 'width:180px;text-align:center') for k, d in enumerate(days))+'<svg viewBox="0 0 420 420" style="left:0;top:0;width:420px"><ellipse cx="120" cy="252" rx="104" ry="42" fill="none" stroke="#E5322D" stroke-width="9" transform="rotate(-4 120 252)"/></svg>'),
 'din': (420, 420, lambda: sv('<ellipse cx="210" cy="210" rx="200" ry="150" fill="#fff" stroke="#E5322D" stroke-width="10"/>')+tx('الإسلام', 0, 96, 66, '#16351F', 'width:420px;text-align:center')+tx('النصرانية', 0, 186, 46, '#16351F', 'width:420px;text-align:center')+tx('اليهودية', 0, 254, 46, '#16351F', 'width:420px;text-align:center')),
 'flagsGrid': (420, 420, lambda: sv('<rect x="6" y="36" width="408" height="348" rx="18" fill="#fff"/>')+''.join(im(f, 20+(k % 4)*98, 54+(k//4)*80, 88, css='border-radius:4px;height:66px;object-fit:cover') for k, f in enumerate(FL))),
 'thinkQ': (420, 420, lambda: im('think', 20, 60, 330)+tx('؟', 300, -20, 190, '#FFB52E', '-webkit-text-stroke:10px #fff;paint-order:stroke')),
 'youth': (420, 420, lambda: im('jump', 0, 90, 190, -8)+im('jump', 220, 96, 190, 8, 'scale:-1 1')+im('jump', 96, 20, 230)),
 'doorWind': (420, 420, lambda: im('door', 170, 40, 330)+im('wind', 0, 130, 230)),
 'doorClose': (420, 420, lambda: im('door', 60, 40, 330)+im('lock', 110, 180, 170)),
 'eyeSwap': (420, 420, lambda: im('eye', 30, 170, 360)+tx('ي', 250, -20, 120)+ban(262, 20, 96)+tx('و', 70, -30, 130)+sv('<path d="M236 78H176M196 56L172 78 196 100" fill="none" stroke="#FFD34D" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>')),
 'salah': (420, 420, lambda: im('sujood', 40, 60, 340)),
 'me': (420, 420, lambda: im('person', 30, 110, 290)+im('bubble', 190, 0, 230)+tx('أنا!', 234, 34, 74, '#16351F', 'width:140px;text-align:center')),
 'chargerWalk': (420, 420, lambda: im('charger', 60, 0, 290)+im('shoes', 90, 250, 240)+im('cloud', 280, 290, 130)),
 'chairWalk': (420, 420, lambda: im('chair', 70, 0, 280)+im('shoes', 90, 255, 230)+im('cloud', 285, 295, 125)),
 'mud': (420, 420, lambda: sv('<path d="M20 300Q8 246 84 240 120 206 196 222 270 200 326 236 412 244 402 306 398 366 300 372 214 398 124 374 30 366 20 300Z" fill="#fff" stroke="#fff" stroke-width="20"/><path d="M20 300Q8 246 84 240 120 206 196 222 270 200 326 236 412 244 402 306 398 366 300 372 214 398 124 374 30 366 20 300Z" fill="#7A4A22"/>')+im('shoes', 70, 92, 290)+sv('<path d="M20 300Q30 268 88 278 112 214 150 262 186 292 214 246 250 220 268 262 300 290 340 262 396 262 402 306 398 366 300 372 214 398 124 374 30 366 20 300Z" fill="#8B5629" stroke="#4F2D12" stroke-width="6" stroke-linejoin="round"/><path d="M70 318Q110 300 150 316M236 336Q280 316 330 332M150 350Q180 342 206 350" fill="none" stroke="#B98149" stroke-width="9" stroke-linecap="round"/><g fill="#8B5629" stroke="#fff" stroke-width="8" paint-order="stroke"><circle cx="58" cy="196" r="14"/><circle cx="96" cy="150" r="9"/><circle cx="366" cy="190" r="15"/><circle cx="340" cy="140" r="9"/></g>')),
 'crack': (420, 420, lambda: im('bricks', 10, 60, 400)+sv('<path d="M196 62L228 122 190 168 246 214 204 262 238 300 214 352 226 356 262 296 230 262 276 212 222 166 254 122 228 62Z" fill="#1A0E07" stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"/><path d="M246 214L306 236 330 226M190 168L140 176 118 160" fill="none" stroke="#1A0E07" stroke-width="8" stroke-linecap="round"/>')),
 'bellyAt': (420, 420, lambda: im('belly', 0, 10, 400)+sv('<path d="M400 370H292M326 334L286 370 326 406" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M400 370H292M326 334L286 370 326 406" fill="none" stroke="#E5322D" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>')),
 'red': (420, 420, lambda: sv('<path d="M210 40Q330 26 366 130 412 230 330 318 246 402 150 356 40 318 44 206 60 70 210 40Z" fill="#fff"/><path d="M210 62Q318 48 346 138 388 230 314 304 240 380 158 338 62 304 66 208 80 88 210 62Z" fill="#E01F26"/>')),
 'blue': (420, 420, lambda: sv('<path d="M210 40Q330 26 366 130 412 230 330 318 246 402 150 356 40 318 44 206 60 70 210 40Z" fill="#fff"/><path d="M210 62Q318 48 346 138 388 230 314 304 240 380 158 338 62 304 66 208 80 88 210 62Z" fill="#1E6FE0"/>')),
 'hill': (420, 420, lambda: sv('<path d="M14 330Q60 316 104 226 150 122 214 122 280 122 322 226 362 316 406 330 410 366 380 370H40Q10 366 14 330Z" fill="#fff" stroke="#fff" stroke-width="24" stroke-linejoin="round"/><path d="M14 330Q60 316 104 226 150 122 214 122 280 122 322 226 362 316 406 330 410 366 380 370H40Q10 366 14 330Z" fill="#7CC243" stroke="#2F6B1B" stroke-width="7" stroke-linejoin="round"/><path d="M118 236Q160 150 214 146 176 190 170 268 160 330 96 350 44 352 34 344 86 326 118 236Z" fill="#A4DB62"/><path d="M250 214l10-18 8 20M290 296l10-18 8 20M210 316l10-18 8 20M196 214l10-18 8 20" fill="none" stroke="#2F6B1B" stroke-width="6" stroke-linecap="round"/>')),
 'shine': (420, 420, lambda: sv(''.join(f'<path transform="translate({x} {y}) scale({k})" d="M0-100Q12-12 100 0 12 12 0 100-12 12-100 0-12-12 0-100Z" fill="#FFF3B0" stroke="#fff" stroke-width="{10/k:.0f}" paint-order="stroke"/>' for x, y, k in ((190, 220, 1.6), (340, 100, .75), (330, 330, .55), (70, 80, .5))))),
 'whiteShark': (420, 420, lambda: sv('<rect x="10" y="40" width="400" height="340" rx="34" fill="#fff" stroke="#C9D3D8" stroke-width="8"/>')+im('shark', 40, 40, 340)),
 'blackDay': (420, 420, lambda: sv('<rect x="30" y="50" width="360" height="350" rx="30" fill="#fff"/><rect x="44" y="64" width="332" height="322" rx="22" fill="#0B0B0D"/><rect x="44" y="64" width="332" height="78" rx="22" fill="#2B2B30"/><g stroke="#fff" stroke-width="16" stroke-linecap="round"><path d="M126 30V84M294 30V84"/></g>')+tx('يوم', 44, 150, 150, '#fff', 'width:332px;text-align:center')),
 'poem': (420, 420, lambda: im('scroll', 50, 0, 310)+sv(''.join(f'<path d="M{a} {y}H{b}" stroke="#4A3320" stroke-width="9" stroke-linecap="round"/>' for y in (116, 152, 188, 224) for a, b in ((138, 194), (214, 270))))+im('feather', 230, 190, 180)),
 'cat7': (420, 420, lambda: im('cat', 90, 100, 240)+''.join(im('heart', x, y, 104) for x, y in ((158, -6), (40, 40), (276, 40), (-6, 150), (322, 150), (24, 268), (292, 268)))),
 'twins': (420, 420, lambda: im('person', 0, 90, 230)+im('person', 190, 90, 230)),
 'complain': (420, 420, lambda: im('cry', 30, 150, 260)+im('bubble', 190, 0, 230)+tx('!!', 234, 26, 90, '#B8322A', 'width:140px;text-align:center')),
 'catGone': (420, 420, lambda: im('cat', 80, 10, 260)+ban(70, 60, 280)),
 'mousePlay': (420, 420, lambda: im('mouse', 0, 30, 300)+im('football', 230, 210, 180)),
 'pitFall': (420, 420, lambda: im('person', 110, 0, 210, 196)+sv('<ellipse cx="210" cy="300" rx="200" ry="82" fill="#fff"/><ellipse cx="210" cy="300" rx="188" ry="70" fill="#7A4A22"/><ellipse cx="210" cy="306" rx="150" ry="50" fill="#120A05"/>')+f'<div style="left:0;top:0;width:420px;height:306px;overflow:hidden">{im("person", 110, 60, 210, 196).replace("<img ", "<img class=q ")}</div>'),
 'wood': (420, 420, lambda: im('log', 30, 60, 300, -8)+im('log', 110, 130, 300, 6)+im('log', 20, 210, 320, -4)),
 'bombPic': (420, 420, lambda: f'<img src="data:image/svg+xml;base64,{base64.b64encode((ART/"bomb.svg").read_bytes()).decode()}" style="left:30px;top:30px;width:360px">'),
 'between': (420, 420, lambda: im('hammer', 120, -20, 190, 20)+im('person', 140, 130, 150)+im('anvil', 80, 240, 260)),
 'pie4': (420, 420, lambda: pie(4)), 'pie3': (420, 420, lambda: pie(3)), 'lentils': (420, 420, lentils), 'dallah': (420, 420, dallah),
 'mile': (420, 420, lambda: sv('<rect x="196" y="230" width="28" height="180" rx="8" fill="#8B949B" stroke="#fff" stroke-width="10" paint-order="stroke"/><rect x="24" y="60" width="372" height="200" rx="28" fill="#1569B8" stroke="#fff" stroke-width="16"/>')+tx('1 MILE', 24, 96, 88, '#fff', 'width:372px;text-align:center;direction:ltr')),
 'birdHand': (420, 420, lambda: im('palm', 60, 130, 290)+im('bird', 90, 0, 240)),
 'birdsTree': (420, 420, lambda: im('tree', 10, 0, 400)+im('bird', 50, 60, 110)+im('bird', 250, 50, 110)+im('bird', 150, 130, 110)+badge('١٠', 278, 268)),
 'clapNo': (420, 420, lambda: im('clap', 40, 50, 340)+ban(110, 110, 210)),
 'handOne': (420, 420, lambda: im('palm', 0, 60, 320)+badge('١', 290, 20)),
 'handWater': (420, 420, lambda: im('water', 30, 110, 330)+im('palm', 90, 0, 220, 180)),
 'handFire': (420, 420, lambda: im('fire', 50, 90, 320)+im('palm', 90, 0, 220, 180)),
 'windNo': (420, 420, lambda: im('wind', 20, 70, 380)+ban(130, 120, 190)),
 'twoBirds': (420, 420, lambda: im('bird', 0, 120, 260)+im('bird', 180, 20, 240)),
 'camelFall': (420, 420, lambda: im('camel', 30, 60, 350, 78)),
 'knives': (420, 420, lambda: im('knife', 30, 30, 330, 20)+im('knife', 60, 130, 330, -10)+im('knife', 20, 220, 330, 35)),
 'knights': (420, 420, lambda: im('rider', 170, 0, 250)+im('rider', 0, 140, 270)),
 'emptyBox': (420, 420, lambda: im('box', 20, 30, 380)),
 'feet': (420, 420, lambda: im('foot', 30, 40, 180, 0)+im('foot', 210, 40, 180, 0, 'scale:-1 1')),
}
async def scenes():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        px = os.environ.get('HTTPS_PROXY'); b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'], **({'proxy': {'server': px}} if px else {})); g = await b.new_page(viewport={'width': 520, 'height': 520}, ignore_https_errors=True)
        for n, (w, h, f) in C.items():
            await g.set_content(f'<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@700&display=block" rel="stylesheet"><style>*{{margin:0}}body{{background:transparent;direction:rtl}}#b{{position:absolute;left:40px;top:40px;width:{w}px;height:{h}px;direction:rtl}}#b>*,.q{{position:absolute}}b{{font-family:"IBM Plex Sans Arabic";font-weight:700;line-height:1.5;white-space:nowrap}}</style><div id="b">{f()}</div>', wait_until='networkidle'); await g.evaluate('document.fonts.ready')
            a = Image.open(io.BytesIO(await g.screenshot(omit_background=True))).convert('RGBA'); a = a.crop(a.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()); a.thumbnail((400, 400), Image.LANCZOS); a.save(OUT/f'{n}.webp', quality=86, method=6)
        await b.close()
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); T = L.split('\n')
    if 'scenes' not in sys.argv:
        with ThreadPoolExecutor(8) as ex: list(ex.map(one, T))
    asyncio.run(scenes())
    (OUT/'MANIFEST.md').write_text('# رسوم «تحدي الصور»\n\nالرسوم من [Openclipart](https://openclipart.org/share) برخصة **CC0 1.0** (ملكية عامة)، قُصّت خلفيتها وأضيف لها إطار ملصق. والمشاهد المركّبة (مثل المدينة تحت النور والشاحن الماشي) من هذه الرسوم ورسوم `assets/art`، والدلّة والعدس والأشكال مرسومة لأثَر. التوليد: `hibr/tools/tahaddi_art.py`.\n\n| الملف | المصدر |\n|---|---|\n'+'\n'.join(f"| `{l.split('|')[0]}` | https://openclipart.org/detail/{l.split('|')[1]} |" for l in T)+'\n| '+'، '.join(f'`{n}`' for n in C)+' | مشاهد مركّبة ورسم لأثَر |\n', encoding='utf8')
    print(len(list(OUT.glob('*.webp'))), sum(f.stat().st_size for f in OUT.glob('*.webp'))//1024, 'KB')
