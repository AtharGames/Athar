# جدة البلد، لخريطتي «حبشة» و«ثلج مويه». الناتج jeddah.bin تقرؤه worlds/kit.js، ويوزّعه worlds/jeddah.js
#   python3 khabsa/kits/jeddah.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# من الصور الحقيقية للبلد: الجدران المرجانية البيضاء بخطوط الخشب الأفقية، والروشان بطبقاته (رأس بشرّافات خشب، وشاشة شيش بارزة على دعامات، وصندوق حشوات، وذيل مقرنص)،
#   ودرابزين السطح الخشبي بين أعمدة بيضاء قصيرة، وأبواب الدكاكين البرتقالية المحشوّة، وعمود الإنارة الأسود برقبته المذهّبة، وباب البلد: برجان مدوّران بحجر مرجاني وأحزمة خشب وقوسان مدببان.
# والتقدير من عندنا: مقاسات البيوت وتوزيع نوافذها، وغرف الأسطح، والبسطات والأكشاك وحلقة السمك والسنبوك، والمجسمات التجريدية والنافورة البحرية. لا شعارات ولا كتابة.
# الروشان والشاشة والمظلة والقماش وقارب الصيد بلون محايد: يلوّنها المحرّك (بني وأخضر وأزرق) من لون النسخة.
from forge import *
from imam import plas
import forge
_shoot = forge.shoot
def shoot(S):   # اللوحة نفسها بضغط أعلى: فيها شيش دقيق كثير
    from PIL import Image
    _shoot(S); Image.open(TMP + '/atlas.png').convert('RGB').save(TMP + '/atlas.webp', quality=55, method=6)
forge.shoot = shoot
_emit = forge.emit
def emit(name, me, *a):   # الظل المخبوز على 12 درجة: رؤوس مشتركة أكثر وملف أصغر، ولا فرق للعين
    k = me.color_attributes['ao'].data; v = np.zeros(len(k) * 4, np.float32); k.foreach_get('color', v); v = np.round(v * 12) / 12; k.foreach_set('color', v)
    k = me.vertices; v = np.zeros(len(k) * 3, np.float32); k.foreach_get('co', v); k.foreach_set('co', np.round(v / .005) * .005); k = me.uv_layers['uv'].data; v = np.zeros(len(k) * 2, np.float32); k.foreach_get('uv', v); q = 65535 / 16; k.foreach_set('uv', np.round(v * q) / q); _emit(name, me, *a)
forge.emit = emit
WH, WH2, WH3 = rgb('#FFFBF2'), rgb('#FAF1DF'), rgb('#E8D9BC'); CO = [rgb(h) for h in ('#DCC49A', '#CDB083', '#E6D2AC', '#C4A677', '#D4B98C')]; TIM, TIM2 = rgb('#6B452C'), rgb('#8A5A38'); ORG, ORG2 = rgb('#B9692F'), rgb('#8E4C22')
NW, NW2, NW3, HOL = rgb('#FBF3E8'), rgb('#DDD0BF'), rgb('#B9A896'), rgb('#4B3C34'); BLK, GLD = rgb('#2B2A2E'), rgb('#E0A93A'); SEA, SEA2, NVY = rgb('#2E9DB5'), rgb('#8CD3DC'), rgb('#245A86'); GRY, GRY2 = rgb('#C9CDCB'), rgb('#A9AFAE'); PNK = rgb('#F08E8A'); GLS = rgb('#5E7F92')

# ---------------------------------------------------------------- لوحة الألوان
def timber(S, x0, x1, y, k=.9):   # خط خشب أفقي داخل الجدار، متقطّع كما في البيوت القديمة
    a = x0 - .02
    while a < x1: b = a + R.uniform(.5, 1.3); (R.random() < k) and S.block(a, y + R.uniform(-.006, .006), min(b, x1 + .03), y + .044, vary(TIM, .12), .035, .008, 0, .003); a = b + .015
def coral(S, x, y, w, h):   # لياسة ساقطة يبان تحتها الحجر المرجاني
    n = 9; S.poly([(x + w / 2 + w * .56 * R.uniform(.8, 1.1) * math.cos(6.28319 * k / n), y + h / 2 + h * .6 * R.uniform(.8, 1.1) * math.sin(6.28319 * k / n)) for k in range(n)], mix(WH3, CO[3], .5), .016)
    r = max(1, round(h / .1))
    for j in range(r):
        a = x + R.uniform(0, .05) + (abs(j - (r - 1) / 2) / r) * w * .3; e = x + w - (abs(j - (r - 1) / 2) / r) * w * .3
        while a < e - .05: q = min(R.uniform(.1, .18), e - a); S.block(a, y + j * h / r + .008, a + q - .012, y + (j + 1) * h / r - .006, vary(R.choice(CO), .07), .035, .014, .014, .004); a += q
def arch(x, y, w, h, m=0, k=9): r = w / 2 + m; return [(x - r, y + h + m)] + [(x - r * math.cos(math.pi * j / k), y + w / 2 - r * 1.05 * math.sin(math.pi * j / k)) for j in range(k + 1)] + [(x + r, y + h + m)]
def lattice(S, x, y, w, h, cross, c=NW, c2=NW2, bg=HOL, g=.062, t=.02, z=.02):   # شيش: خطوط مائلة، أو متقاطعة
    S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], bg, z)
    for d in ((1, -1) if cross else (1,)):
        o = -h if d > 0 else 0; lim = w if d > 0 else w + h
        while o < lim:
            p = []
            for s in (0, t * 1.42):   # تقاطع الخط المائل مع مستطيل اللوح
                a = o + s; q = [(a + u if d > 0 else a - u, u) for u in (0, h)]; (xa, ya), (xb, yb) = q
                cl = lambda X, Y, X2, Y2: (X, Y) if 0 <= X <= w else ((0 if X < 0 else w), Y + ((0 if X < 0 else w) - X) * (Y2 - Y) / (X2 - X)); p.append((cl(xa, ya, xb, yb), cl(xb, yb, xa, ya)))
            (a, b), (e, f) = p; q = [a, b, f, e]
            if all(-.001 <= v[1] <= h + .001 and -.001 <= v[0] <= w + .001 for v in q): A = sum(q[k][0] * q[(k + 1) % 4][1] - q[(k + 1) % 4][0] * q[k][1] for k in range(4)); q = q if A > 0 else q[::-1]; abs(A) > .0004 and S.poly([(x + u, y + v) for u, v in q], c if d > 0 else c2, z + (.02 if d > 0 else .012))
            o += g
def frame(S, x, y, w, h, c, t=.03, z=.04): S.block(x, y, x + w, y + t, c, .03, .006, z); S.block(x, y + h - t, x + w, y + h, c, .03, .006, z); S.block(x, y + t, x + t, y + h - t, c, .03, .006, z); S.block(x + w - t, y + t, x + w, y + h - t, c, .03, .006, z)
def shut(S, x, y, w, h):   # نافذة خشب مقوّسة بشيش
    S.poly(arch(x, y, w, h, .045), WH2, .03); S.poly(arch(x, y, w, h), TIM2, .045); lattice(S, x - w / 2 + .03, y + h * .48, w - .06, h * .44, True, rgb('#A9764A'), rgb('#8C5C38'), rgb('#3B261A'), .05, .016, .05); [S.block(x - w / 2 + .05 + k * w * .45, y + h * .24, x - w / 2 + .05 + k * w * .45 + w * .36, y + h * .42, rgb('#A06C42'), .02, .012, .05) for k in (0, 1)]; S.block(x - w / 2 - .05, y + h, x + w / 2 + .05, y + h + .035, WH3, .06, .012)
def panels(S, x, y, w, h, nx, ny, c, c2, z=.0):   # خشب محشوّ
    S.block(x, y, x + w, y + h, c2, .02, .004, z); a, b = w / nx, h / ny; [S.block(x + i * a + a * .1, y + j * b + b * .1, x + (i + 1) * a - a * .1, y + (j + 1) * b - b * .1, vary(c, .05), .045, .018, z + .02) for i in range(nx) for j in range(ny)]
def shop(S, x, y, w, h, n=4): S.block(x - .05, y - .06, x + w + .05, y + h, TIM, .04, .01); [panels(S, x + k * w / n + .012, y, w / n - .024, h, 1, 3, ORG, ORG2, .04) for k in range(n)]
def sheet():
    S = Sheet(); S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], WH2, 0)
    # أدوار البيت: 1 متر = نصف وحدة. الروشان قطعة تُركّب فوقها
    cell('u1', 0, 0, 3, 1.1); plas(S, -.05, 0, 3.02, 1.1, WH); [timber(S, 0, 3, y) for y in (.03, .4, .76)]; coral(S, 1.32, .5, .36, .2); [(S.block(x - .09, .46, x + .09, .68, WH3, .02, .01), lattice(S, x - .065, .485, .13, .17, True, rgb('#A9764A'), rgb('#8C5C38'), rgb('#3B261A'), .045, .014, .03)) for x in (.1, 2.9)]
    cell('u2', 3.06, 0, 3, 1.1); plas(S, 3.04, 0, 6.08, 1.1, WH); [timber(S, 3.06, 6.06, y) for y in (.03, .86)]; [shut(S, x, .24, .34, .52) for x in (3.7, 4.56, 5.42)]; coral(S, 4.95, .16, .22, .3)
    cell('u3', 0, 1.14, 3, 1.1); plas(S, -.05, 1.14, 3.02, 2.24, WH); [timber(S, 0, 3, y) for y in (1.17, 2.02)]; S.block(-.05, 1.88, 3.05, 1.93, WH3, .05, .015); [(S.poly(arch(x, 1.4, .3, .4, .03), WH3, .03), S.poly(arch(x, 1.4, .3, .4), NVY, .04), lattice(S, x - .13, 1.56, .26, .22, True, GLS, rgb('#4C6B7E'), rgb('#22303C'), .05, .014, .045)) for x in (.3, .9, 1.5, 2.1, 2.7)]
    cell('g1', 3.06, 1.14, 3, 1.25); plas(S, 3.04, 1.14, 6.08, 2.39, WH2); timber(S, 3.06, 6.06, 1.17); shop(S, 3.3, 1.52, 1.1, .87); shop(S, 4.76, 1.52, 1.1, .87); [S.block(x, 1.26, x + 1.16, 1.44, TIM, .06, .015) for x in (3.27, 4.73)]; [S.block(x, 1.3, x + 1.06, 1.4, rgb('#4E3120'), .03, .01, .05) for x in (3.32, 4.78)]
    cell('g2', 0, 2.28, 3, 1.25); plas(S, -.05, 2.28, 3.02, 3.53, WH2); timber(S, 0, 3, 2.31); coral(S, .02, 3.2, .4, .26); S.poly(arch(1.5, 2.5, .74, 1.03, .1), WH3, .02); S.poly(arch(1.5, 2.5, .74, 1.03, .05), WH, .05); S.poly(arch(1.5, 2.5, .74, 1.03), TIM, .06); lattice(S, 1.2, 2.6, .6, .2, True, ORG, ORG2, rgb('#3B261A'), .06, .018, .065); [panels(S, 1.16 + k * .345, 2.86, .335, .67, 2, 3, ORG, ORG2, .06) for k in (0, 1)]; [S.block(1.44 + k * .08, 3.14, 1.47 + k * .08, 3.26, GLD, .05, .008, .1) for k in (0, 1)]
    for x in (.62, 2.38): S.block(x - .27, 2.62, x + .27, 3.3, TIM, .05, .012); lattice(S, x - .23, 2.66, .46, .34, True, rgb('#A9764A'), rgb('#8C5C38'), rgb('#3B261A'), .06, .018, .05); panels(S, x - .23, 3.02, .46, .25, 3, 1, TIM2, TIM, .05); S.block(x - .32, 3.3, x + .32, 3.35, WH3, .09, .015)
    cell('g3', 3.06, 2.43, 3, 1.25); plas(S, 3.04, 2.43, 6.08, 3.68, WH2); timber(S, 3.06, 6.06, 2.46); timber(S, 3.06, 6.06, 3.0, .7); coral(S, 3.12, 3.16, .8, .42); coral(S, 5.3, 2.6, .5, .22); shut(S, 4.56, 2.7, .36, .5); S.block(5.2, 3.3, 5.6, 3.68, TIM, .04, .01); panels(S, 5.23, 3.33, .34, .35, 2, 1, TIM2, TIM, .03)
    # الروشان بلون محايد
    cell('lat', 6.12, 0, 1.88, .72); S.poly([(6.1, 0), (8.1, 0), (8.1, .72), (6.1, .72)], NW3, .01); [lattice(S, 6.15 + k * .37, .06, .33, .6, k % 2, g=.066, t=.022) for k in range(5)]; [S.block(6.12 + k * .37 - .02, 0, 6.12 + k * .37 + .02, .72, NW, .05, .01, .04) for k in range(6)]; S.block(6.1, 0, 8.1, .05, NW, .06, .012, .04); S.block(6.1, .67, 8.1, .72, NW, .06, .012, .04)
    cell('pan', 6.12, .76, 1.88, .5); panels(S, 6.1, .76, 1.95, .5, 9, 2, NW, NW3)
    cell('lou', 6.12, 1.3, 1.88, .5); S.block(6.1, 1.3, 8.1, 1.8, NW3, .02, .004); [(S.poly(arch(6.27 + k * .315, 1.38, .22, .34), HOL, .03), S.block(6.14 + k * .315, 1.3, 6.17 + k * .315, 1.8, NW, .05, .008, .02), S.block(6.17 + k * .315, 1.6, 6.37 + k * .315, 1.72, NW2, .03, .01, .03)) for k in range(6)]
    cell('fri', 6.12, 1.84, 1.88, .26); S.poly([(6.1, 1.84), (8.1, 1.84), (8.1, 2.1), (6.1, 2.1)], HOL, .01); S.block(6.1, 1.84, 8.1, 1.9, NW, .06, .012); [S.poly([(6.13 + k * .1, 1.88), (6.21 + k * .1, 1.88), (6.205 + k * .1, 1.98), (6.17 + k * .1, 2.08), (6.135 + k * .1, 1.98)], (NW, NW2)[k % 2], .04) for k in range(19)]
    cell('rf', 6.12, 2.14, 1.88, 1.5); plas(S, 6.1, 2.14, 8.1, 3.64, rgb('#E9DABB'), 10); [S.poly([(6.1, 2.14 + k * .3), (8.1, 2.14 + k * .3), (8.1, 2.15 + k * .3), (6.1, 2.15 + k * .3)], rgb('#D6C39D'), .02) for k in range(1, 5)]; S.block(6.3, 2.4, 6.95, 2.8, rgb('#B5453B'), .02, .01); [S.poly([(6.36 + k * .11, 2.6), (6.415 + k * .11, 2.48), (6.47 + k * .11, 2.6), (6.415 + k * .11, 2.72)], (CREAM, BLK, YEL)[k % 3], .03) for k in range(5)]
    # حجر الباب والسور: مداميك مرجانية وبينها خشب
    cell('cor', 0, 3.72, 5, 1.32); S.poly([(-.3, 3.72), (5.2, 3.72), (5.2, 5.04), (-.3, 5.04)], rgb('#9A7F58'), .003); S.courses(3.72, 5.04, 9, .16, .32, CO, 0, .014, (.03, .07), 5.0)
    cell('plk', 5.1, 3.72, 2.9, .66); [S.block(5.08 + k * .165, 3.7, 5.08 + k * .165 + .152, 4.4, vary((rgb('#B98A5A'), rgb('#A97848'), rgb('#C69B6B'))[k % 3], .06), .04, .012, 0, .002) for k in range(18)]; [S.poly([(5.13 + k * .165, y), (5.15 + k * .165, y), (5.15 + k * .165, y + .02), (5.13 + k * .165, y + .02)], TIM, .05) for k in range(18) for y in (3.78, 4.3)]
    cell('hul', 5.1, 4.42, 2.9, .62); [S.block(5.0, 4.42 + k * .1034, 8.1, 4.42 + (k + 1) * .1034 - .008, vary((SEA, CREAM, WOOD, WOOD, WOOD2, WOOD)[k], .05), .035, .01, 0, .001) for k in range(6)]
    cell('awn', 0, 5.12, 2, .5); [S.block(-.02 + k * .2, 5.12, .18 + k * .2, 5.62, (NW, rgb('#A89C90'))[k % 2], .02, .006) for k in range(11)]
    # سجادة: حقل وميداليات وإطار
    x, y, w, h = cell('rug', 2.1, 5.12, 1.7, .9); S.block(x, y, x + w, y + h, rgb('#A8322F'), .02, .005); S.block(x + .06, y + .06, x + w - .06, y + h - .06, CREAM, .02, .005, .01); S.block(x + .1, y + .1, x + w - .1, y + h - .1, NVY, .02, .005, .02); S.block(x + .17, y + .17, x + w - .17, y + h - .17, rgb('#C23F36'), .02, .005, .03)
    for k in range(3): a = x + .42 + k * .43; [S.poly([(a + q * math.cos(j * math.pi / 4) * (1 if j % 2 else .72), y + .45 + q * math.sin(j * math.pi / 4) * (1 if j % 2 else .72)) for j in range(8)], c, z) for q, c, z in ((.2, YEL, .06), (.14, NVY, .065), (.07, CREAM, .07))]
    [S.poly([(x + .06 + k * .09, y + g), (x + .15 + k * .09, y + g), (x + .105 + k * .09, y + g + .04)], RED, .035) for k in range(17) for g in (.055, h - .1)]
    x, y, w, h = cell('crt', 3.9, 5.12, .9, .9); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#5A3A22'), .004); [S.block(x + .02, y + .03 + k * .215, x + w - .02, y + .225 + k * .215, vary(rgb('#C08A4E'), .07), .04, .012) for k in range(4)]; [S.block(a, y, a + .13, y + h, rgb('#A87238'), .05, .015, .035) for a in (x, x + w - .13)]; [S.poly([(a, b), (a + .03, b), (a + .03, b + .03), (a, b + .03)], BLK, .09) for a in (x + .05, x + w - .08) for b in (y + .1, y + .31, y + .53, y + .74)]
    cell('stv', 4.9, 5.12, 1.5, .9); [S.block(4.88 + k * .128, 5.1, 4.88 + k * .128 + .12, 6.04, vary((rgb('#4F8FB3'), rgb('#5B9BBE'))[k % 2], .05), .04, .012, 0, .001) for k in range(12)]; [S.block(4.86, y, 6.42, y + .08, rgb('#3E3A3A'), .06, .012, .03) for y in (5.2, 5.84)]
    # شبك صيد بعقد وعوامات
    x, y, w, h = cell('net', 0, 5.7, 2, 1.1); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#1F6E78'), .004); lattice(S, x, y, w, h, True, rgb('#9FDCD2'), rgb('#6FBDB6'), rgb('#1F6E78'), .115, .017, .01); [S.poly([(x + .1 + k * .2 + .05 * math.cos(j * .785), y + .07 + .035 * math.sin(j * .785)) for j in range(8)], (RED, YEL)[k % 2], .08) for k in range(10)]; S.block(x, y, x + w, y + .03, rgb('#E9D9B0'), .06, .01, .03); S.block(x, y + h - .04, x + w, y + h, rgb('#E9D9B0'), .06, .01, .03)
    # قماش محايد بطيّات وحاشية، يلوّنه المحرّك
    x, y, w, h = cell('clo', 2.1, 6.1, 2, 1.1)
    for k in range(10): c = (NW, NW2, NW, mix(NW2, NW3, .5))[k % 4]; a = x + k * .2; S.face([(a, y, .0), (a + .1, y, .05), (a + .1, y + h, .05), (a, y + h, 0)], c); S.face([(a + .1, y, .05), (a + .2, y, 0), (a + .2, y + h, 0), (a + .1, y + h, .05)], c)
    S.poly([(x, y + .84), (x + w, y + .84), (x + w, y + .98), (x, y + .98)], NW3, .06); [S.poly([(x + .1 + k * .2 - .05, y + .91), (x + .1 + k * .2, y + .855), (x + .1 + k * .2 + .05, y + .91), (x + .1 + k * .2, y + .965)], NW, .065) for k in range(10)]; S.poly([(x, y + 1.03), (x + w, y + 1.03), (x + w, y + 1.06), (x, y + 1.06)], NW3, .06)
    # زليج أزرق وأبيض للأكشاك، وحجر حافة الكورنيش
    cell('zel', 4.2, 6.1, 3.8, .42); S.poly([(4.1, 6.1), (8.1, 6.1), (8.1, 6.52), (4.1, 6.52)], WH, .004); [(S.poly([(4.41 + k * .42 + .2 * math.cos(a), 6.31 + .2 * math.sin(a)) for a in (0, 1.5708, 3.1416, 4.7124)], (SEA, NVY)[k % 2], .02), S.poly([(4.41 + k * .42 + .1 * math.cos(a), 6.31 + .1 * math.sin(a)) for a in (0, 1.5708, 3.1416, 4.7124)], (YEL, SEA2)[k % 2], .03), [S.poly([(4.2 + k * .42 + d * .09, 6.31 + e * .2), (4.2 + k * .42, 6.31 + e * .11), (4.2 + k * .42 - d * .09, 6.31 + e * .2)][::(1 if e > 0 else -1)], RED, .02) for e in (1, -1) for d in (1,)]) for k in range(9)]
    cell('crb', 4.2, 6.6, 3.8, .4); [S.block(4.1 + k * .48, 6.6, 4.1 + k * .48 + .465, 7.0, vary((rgb('#EFE6D2'), rgb('#E2D6BD'))[k % 2], .03), .04, .016) for k in range(9)]
    x, y, w, h = cell('white', 7.3, 7.3, .4, .4); S.poly([(x - .25, y - .25), (x + w + .25, y - .25), (x + w + .25, y + h + .25), (x - .25, y + h + .25)], W1, .3); return S

# ---------------------------------------------------------------- البيوت: 6×5.6، والواجهة -y. الروشان والمظلات تُركّب في اللعبة
G0, UP = 2.5, 2.15
ring4 = lambda w, d, z, q=0: [Vector((u * (w / 2 + q), v * (d / 2 + q), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def quadbox(P, w, d, z, h, cells, c=W1):   # دور: أربع واجهات من خانات اللوحة (أمام، يمين، خلف، يسار)
    A, B = ring4(w, d, z), ring4(w, d, z + h); [P.q([A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]], c, uv(cells[k]), a=.06) for k in range(4)]
def house(fl, crown, far=0):   # fl خانات كل دور من الأرض
    P = Piece(); w, d = 6, 5.6; z = 0
    for i, f in enumerate(fl): h = G0 if i == 0 else UP; quadbox(P, w, d, z, h, f); z += h
    for i in range(1, len(fl)): far or P.box(T(0, 0, G0 + (i - 1) * UP - .05), w + .12, d + .12, .1, TIM, a=.4)
    far or P.box(T(0, 0, 0), w + .16, d + .16, .22, WH3, a=.5); P.q(ring4(w, d, z), W1, uv('rf'), a=.2); top = z; e = lambda q, zz: ring4(w, d, zz, q)
    if crown == 'rail':   # أعمدة بيضاء قصيرة وبينها درابزين خشب
        H = .78
        for x in (-2.75, 0, 2.75):
            for y in (-2.55, 2.55): P.box(T(x, y, z), .5, .5, H, WH, .92, .05 if not far else 0)
        for x in (-2.8, 2.8): P.box(T(x, 0, z), .4, .5, H, WH, .92, .05 if not far else 0)
        for y, s in ((-2.7, 1), (2.7, -1)): [(P.q([(a, y, z), (b, y, z), (b, y, z + H * .84), (a, y, z + H * .84)][::s], TIM2 if far else rgb('#B07C50'), uv('lat', q * .2, 0, q * .2 + .6, 1)), P.q([(a, y + .05 * s, z), (b, y + .05 * s, z), (b, y + .05 * s, z + H * .84), (a, y + .05 * s, z + H * .84)][::-s], TIM2)) for q, (a, b) in enumerate(((-2.5, -.25), (.25, 2.5)))]
        for x, s in ((2.8, 1), (-2.8, -1)): [(P.q([(x, a, z), (x, b, z), (x, b, z + H * .84), (x, a, z + H * .84)][::s], rgb('#B07C50'), uv('lat', q * .2, 0, q * .2 + .6, 1)), P.q([(x - .05 * s, a, z), (x - .05 * s, b, z), (x - .05 * s, b, z + H * .84), (x - .05 * s, a, z + H * .84)][::-s], TIM2)) for q, (a, b) in enumerate(((-2.3, -.25), (.25, 2.3)))]
        far or [P.box(T(x, y, z + H * .84), a, b, .07, TIM2) for x, y, a, b in ((0, -2.68, 5.4, .12), (0, 2.68, 5.4, .12), (2.78, 0, .12, 5), (-2.78, 0, .12, 5))]
    else:   # شرّافات مدببة، أو جدار مدرّج
        H = .34; t = .24; [P.box(T(x, y, z), a, b, H, WH) for x, y, a, b in ((0, -d / 2 + t / 2, w, t), (0, d / 2 - t / 2, w, t), (w / 2 - t / 2, 0, t, d - t * 2), (-w / 2 + t / 2, 0, t, d - t * 2))]; z += H; n = 6 if far else 8; k = .34
        def tooth(a, b, o):   # a وb طرفا القاعدة، وo سمك السن للداخل
            m = (a + b) / 2 + Vector((0, 0, k)); q = a + (b - a) * .06, a + (b - a) * .94; P.q([q[0], q[1], m + (q[1] - m) * .35 + Vector((0, 0, .12)), m, m + (q[0] - m) * .35 + Vector((0, 0, .12))], WH); P.q([v + o for v in ([q[0], q[1], m + (q[1] - m) * .35 + Vector((0, 0, .12)), m, m + (q[0] - m) * .35 + Vector((0, 0, .12))])][::-1], WH2)
        if crown == 'teeth':
            A = ring4(w - .04, d - .04, z)
            for j in range(4): a, b = A[j], A[(j + 1) % 4]; o = Vector((0, 0, 0)) + (b - a).normalized().cross(Vector((0, 0, 1))) * -.16; [tooth(a + (b - a) * (i / n), a + (b - a) * ((i + 1) / n), o) for i in range(n)]
        else: [P.box(T(x, y, z), a, b, .3, WH, .9, 0 if far else .05) for x, y, a, b in ((-2.6, -2.62, .9, .34), (2.6, -2.62, .9, .34), (0, -2.62, 1.5, .34), (-2.6, 2.62, .9, .34), (2.6, 2.62, .9, .34))]
    if not far:   # السطح: غرفة مبيت خشب، وزير، وحبل غسيل، ومزاريب
        P.box(T(-1.6, 1.3, top), 2.0, 1.9, 1.35, W1, 1, .05, lambda k: uv('lat', .1, 0, .9, 1)); [P.f.__setitem__(i, (P.f[i][0], rgb('#B98558'), P.f[i][2], 0, .6)) for i in range(len(P.f) - 5, len(P.f) - 1)]; P.box(T(-1.6, 1.3, top + 1.33), 2.3, 2.2, .1, TIM, 1, .045)
        lathe(P, 1.9, 1.7, top, [(.2, 0), (.36, .35), (.22, .72), (.28, .8)], rgb('#C8743F'), 7, .04); P.box(T(1.35, -1.45, top + .01), 2.2, 1.3, .05, W1, 1, .03); P.f[-1] = (P.f[-1][0], W1, uv('rug'), 0, .2); [P.box(T(x, -1.95, top + .06), .55, .28, .26, c, .9, .03) for x, c in ((.75, SEA), (1.95, ORG))]; lathe(P, -2.2, -1.9, top, [(.2, 0), (.3, .4)], rgb('#C8743F'), 6, .035, rgb('#6E4A2C')); ball(P, -2.2, -1.9, top + .62, .36, GRN)
        [beam(P, (x, -d / 2 + .1, top - .22), (x, -d / 2 - .62, top - .26), .055, TIM, .025) for x in (-1.5, 1.5)]; [beam(P, (x, d / 2 - .1, top - .22), (x, d / 2 + .5, top - .26), .055, TIM, .025) for x in (0,)]
    P.rings([e(.075, 0), e(.075, z + (.02 if crown == 'rail' else .05))], ink=1); P.hull(e(.075, z + (.02 if crown == 'rail' else .05)))
    return P, top + .7
HA = [('g2', 'g3', 'g3', 'g3'), ('u1', 'u2', 'u2', 'u1'), ('u1', 'u1', 'u1', 'u2')]; HB = [('g1', 'g3', 'g2', 'g3'), ('u1', 'u1', 'u2', 'u2'), ('u1', 'u2', 'u1', 'u1'), ('u3', 'u3', 'u3', 'u3')]; HC = [('g1', 'g3', 'g3', 'g3'), ('u1', 'u2', 'u2', 'u2')]

# الروشان: عرضه 1.7 وارتفاعه 2.05، وظهره على الجدار عند y=0. شكله من صور بيوت البلد
def slab(P, w, d, z, h, n=None, c=W1, a0=0, a1=1, y=0, top=True, bot=False):   # صندوق ملتصق بالجدار: أمام وجانبان
    F = lambda zz: [Vector((-w / 2, y, zz)), Vector((-w / 2, y - d, zz)), Vector((w / 2, y - d, zz)), Vector((w / 2, y, zz))]; A, B = F(z), F(z + h); k = d / w * (a1 - a0)
    U = lambda s: None if not n else uv(n, a0, 0, a1, 1) if s == 1 else uv(n, a0, 0, a0 + k, 1) if s == 0 else uv(n, a1 - k, 0, a1, 1)
    [P.q([A[s], A[s + 1], B[s + 1], B[s]], c, U(s), a=.7) for s in range(3)]; top and P.q([B[0], B[1], B[2], B[3]], c); bot and P.q([A[3], A[2], A[1], A[0]], mix(c, HOL, .35))
def shellink(P, w, d, z, h, l=.05): F = lambda zz: [Vector((-w / 2 - l, .02, zz)), Vector((-w / 2 - l, -d - l, zz)), Vector((w / 2 + l, -d - l, zz)), Vector((w / 2 + l, .02, zz))]; A, B = F(z - l), F(z + h + l); [P.hull([A[s], A[s + 1], B[s + 1], B[s]]) for s in range(3)]; P.hull(B); P.hull(A[::-1])
def rosh(far=0):
    P = Piece()
    if far: slab(P, 1.5, .46, .2, 1.6, 'pan', NW2, .1, .9); slab(P, 1.72, .7, .72, .62, 'lat', W1, 0, .8, bot=True); slab(P, 1.9, .8, 1.8, .2, None, NW2, bot=True); shellink(P, 1.5, .46, .2, 1.6, .05); shellink(P, 1.9, .8, 1.78, .22, .05); return P, 2.05
    A = [Vector((x, y, z)) for x, y, z in ((-.5, 0, 0), (-.5, -.14, 0), (.5, -.14, 0), (.5, 0, 0))]; B = [Vector((x, y, z)) for x, y, z in ((-.75, 0, .34), (-.75, -.46, .34), (.75, -.46, .34), (.75, 0, .34))]; [P.q([A[s], A[s + 1], B[s + 1], B[s]], W1, uv('fri', 0, 0, .8 if s == 1 else .25, 1)) for s in range(3)]; P.q(A[::-1], NW3)
    slab(P, 1.5, .46, .34, .44, 'pan', W1, 0, .67); slab(P, 1.72, .72, .74, .6, 'lat', W1, 0, .8, bot=True); slab(P, 1.76, .75, 1.32, .06, None, NW); slab(P, 1.5, .46, 1.34, .46, 'lou', W1, 0, .84)
    slab(P, 1.92, .84, 1.66, .2, 'fri', W1, 0, 1); slab(P, 1.98, .88, 1.84, .1, None, NW2, bot=True); C = [Vector((x, y, z)) for x, y, z in ((-.99, 0, 1.94), (-.99, -.88, 1.94), (.99, -.88, 1.94), (.99, 0, 1.94))]; D = [Vector((x, y, z)) for x, y, z in ((-.8, 0, 2.12), (-.8, -.5, 2.05), (.8, -.5, 2.05), (.8, 0, 2.12))]; [P.q([C[s], C[s + 1], D[s + 1], D[s]], NW3) for s in range(3)]; P.q(D, NW3)
    for x in (-.62, 0, .62): beam(P, (x, -.44, .42), (x, -.7, .72), .035, NW3, 0, 0)
    shellink(P, 1.5, .46, .3, .5, .045); shellink(P, 1.72, .72, .74, .64, .045); shellink(P, 1.5, .46, 1.4, .3, .045); shellink(P, 1.98, .88, 1.66, .3, .045); return P, 2.1
def screen(far=0):   # نافذة بإطار خشب وشاشة شيش: عرضها 1.2 وارتفاعها 1.7
    P = Piece()
    if far: slab(P, 1.2, .1, 0, 1.6, 'pan', W1, 0, .6); slab(P, 1.3, .36, .35, .6, 'lat', W1, 0, .6, bot=True); shellink(P, 1.2, .1, .0, 1.6, .045); return P, 1.7
    slab(P, 1.2, .1, 0, .5, 'pan', W1, 0, .55); slab(P, 1.2, .1, .5, 1.1, 'lou', W1, 0, .66); slab(P, 1.3, .4, .36, .58, 'lat', W1, 0, .6, bot=True); slab(P, 1.34, .43, .92, .05, None, NW); slab(P, 1.34, .2, 1.58, .1, None, NW2, bot=True); shellink(P, 1.3, .4, .36, .6, .04); shellink(P, 1.22, .12, 0, 1.66, .045); return P, 1.7
def awning(): # مظلة دكان مقلّمة: 2.5 عرضًا، على الجدار عند y=0
    P = Piece(); w = 2.5; A = [(-w / 2, 0, .72), (w / 2, 0, .72)]; B = [(-w / 2, -1.15, .22), (w / 2, -1.15, .22)]; P.q([B[0], B[1], A[1], A[0]], W1, uv('awn')); P.q([(B[0][0], B[0][1], .19), (A[0][0], A[0][1], .69), (A[1][0], A[1][1], .69), (B[1][0], B[1][1], .19)], NW3); n = 8
    for k in range(n): a, b = -w / 2 + k * w / n, -w / 2 + (k + 1) * w / n; c = (NW, rgb('#A89C90'))[k % 2]; P.q([(a, -1.15, .22), (a + .03, -1.16, .02), ((a + b) / 2, -1.16, -.06), (b - .03, -1.16, .02), (b, -1.15, .22)], c); P.q([(a, -1.14, .22), (b, -1.14, .22), (b - .03, -1.15, .02), ((a + b) / 2, -1.15, -.06), (a + .03, -1.15, .02)], NW3)
    for s in (-1, 1): beam(P, (s * 1.2, -.02, .0), (s * 1.2, -1.1, .2), .03, HOL, 0, 0); P.q([(s * w / 2, 0, .72), (s * w / 2, -1.15, .22), (s * w / 2, 0, .22)][::s], NW2)
    l = .045; H = [Vector((-w / 2 - l, .02, .72 + l)), Vector((w / 2 + l, .02, .72 + l)), Vector((w / 2 + l, -1.15 - l, .22 + l)), Vector((-w / 2 - l, -1.15 - l, .22 + l))]; P.hull(H[::-1]); G = [Vector((v.x, v.y, z)) for v, z in zip(H, (.16, .16, -.08, -.08))]; P.hull([H[3], H[2], G[2], G[3]][::-1]); return P, .8

# ---------------------------------------------------------------- باب البلد: برجان وقوسان مدببان. امتداده على x ويُدار في اللعبة. الأعمدة هنا، والأقواس قطعة تختفي إذا حجبت اللاعب
AX, AW, SP, AP, TP = 2.3, 1.6, 2.9, 4.75, 6.0
def merlon(P, x, y, z, a, s=.46, h=.5, c=CO[2], ink=.05): P.box(T(x, y, z - .02, a), s, .3, h, c, .7, ink)
def gate():
    P = Piece(); n = 10
    for s in (-1, 1):
        pr = [(2.12, 0), (2.04, 2.0), (1.95, 4.2), (1.88, 6.1)]; lathe(P, s * 6.2, 0, 0, pr, W1, n, .08, CO[1], lambda i, k: band('cor', k * .53 + i * 1.3, .5, (i * .29) % .4, (i * .29) % .4 + (pr[i + 1][1] - pr[i][1]) * .36), 1); [lathe(P, s * 6.2, 0, z, [(r, 0), (r, .12)], TIM, n, 0, TIM, None, 1) for z, r in ((1.1, 2.13), (4.9, 1.98))]
        [merlon(P, s * 6.2 + 1.72 * math.cos(6.28319 * k / 8 + .39), 1.72 * math.sin(6.28319 * k / 8 + .39), 6.08, 6.28319 * k / 8 + 1.96, .6, .5, CO[2], 0 if (k in (3, 4) and s > 0) or (k in (0, 7) and s < 0) else .05) for k in range(8)]
    for x, w in ((0, 1.4), (-4.25, .7), (4.25, .7)):
        [clad(P, x, 0, z, w, 2.4, h, 'cor', x + 5 + z, .42, W1, 0, 1, CO[1], .15, 0, h / 3.14) for z, h in ((0, SP), (SP, TP - SP))]; P.rings([ring4(w, 2.4, 0, .07), ring4(w, 2.4, TP + .07, .07)], ink=1); P.hull(ring4(w, 2.4, TP + .07, .07)); [P.box(T(x, 0, z), w + .14, 2.54, .12, TIM) for z in (SP - .1, TP - .5)]; P.box(T(x, 0, 0), w + .2, 2.6, .3, CO[3])
    [merlon(P, x, y, TP, 0) for x in (-.4, .4) for y in (-1.02, 1.02)]; return P, 6.6
def gatetop():
    P = Piece(); N = 5
    for s in (-1, 1):
        cx = s * AX; pt = [(cx - AW * (1 - t), SP + (AP - SP) * math.sin(t * math.pi / 2) ** .8) for t in (k / N for k in range(N + 1))]; pt += [(2 * cx - x, z) for x, z in pt[-2::-1]]
        X, Y, WW, HH = CELL['cor']; U = lambda p: [((X + .05 + ((v[0] + 5) * .42) % 4.0 if False else X + .05 + (v[0] + 5) * .42 - (0 if p[0][0] < 0 else .4)) / 8, (Y + HH - .02 - (v[2] - SP) * .415) / 8) for v in p]
        for (a, z), (b, y) in zip(pt, pt[1:]):
            f = [(a, -1.2, z), (b, -1.2, y), (b, -1.2, TP), (a, -1.2, TP)]; P.q(f, W1, U(f), a=.15); P.q([(p[0], 1.2, p[2]) for p in f][::-1], W1, U(f)[::-1], a=.15); P.q([(a, -1.2, z), (a, 1.2, z), (b, 1.2, y), (b, -1.2, y)], CO[4])
            for g, e in ((-1, 0), (1, 1)): q = [(a, g * 1.27, z), (b, g * 1.27, y), (b, g * 1.27, y + .24), (a, g * 1.27, z + .24)]; P.q(q if g < 0 else q[::-1], WH2); q2 = [(a, g * 1.2, z), (b, g * 1.2, y), (b, g * 1.27, y), (a, g * 1.27, z)]; P.q(q2 if g < 0 else q2[::-1], WH3)
        P.q([(cx - AW, -1.2, TP), (cx + AW, -1.2, TP), (cx + AW, 1.2, TP), (cx - AW, 1.2, TP)], CO[1]); P.box(T(cx, 0, TP - .5), AW * 2 + .1, 2.54, .12, TIM); [merlon(P, cx + x, y, TP, 0, .56) for x in (-.8, .8) for y in (-1.02, 1.02)]
        for g in (-1, 1): q = [Vector((cx - AW - .02, g * 1.28, TP + .06)), Vector((cx + AW + .02, g * 1.28, TP + .06)), Vector((cx + AW + .02, g * 1.28, AP + .1)), Vector((cx - AW - .02, g * 1.28, AP + .1))]; P.hull(q[::-1] if g < 0 else q)
        [P.q([(cx, g * 1.29, AP + .16), (cx + .24 * -g, g * 1.29, AP + .42), (cx, g * 1.29, AP + .68), (cx - .24 * -g, g * 1.29, AP + .42)], SEA) for g in (-1, 1)]; lathe(P, cx, 0, SP + .3, [(.06, 0), (.26, .12), (.26, .5), (.05, .72)], [GLD, YEL, GLD], 6, .04, GLD); P.box(T(cx, 0, SP + 1.0), .03, .03, AP - SP - 1.0, BLK)
    return P, 6.6
def citywall(far=0):   # سور البلد: وحدة 5 أمتار
    P = Piece(); clad(P, 0, 0, 0, 5.05, .7, 2.1, 'cor', 0, .42, W1, 0, 1, CO[1], .3, 0, .68); e = lambda y, z: [Vector((-2.53, y, z)), Vector((2.53, y, z))]; f = [e(-.42, 0), e(-.42, 2.17), e(.42, 2.17), e(.42, 0)]; [P.hull([a[0], a[1], b[1], b[0]]) for a, b in zip(f, f[1:])]
    if far: P.box(T(0, 0, 2.1), 4.2, .3, .3, CO[0]); return P, 2.6
    P.box(T(0, 0, 1.3), 5.05, .78, .1, TIM); [merlon(P, -2.05 + k * 1.02, 0, 2.1, 0, .52, .5) for k in range(5)]; return P, 2.6

# ---------------------------------------------------------------- البحر والكورنيش
def rail():   # وحدة درابزين الكورنيش: 3 أمتار على x، والبحر جهة +y
    P = Piece(); clad(P, 0, 0, -1.1, 3.02, .5, 1.45, 'crb', 0, .55, W1, 0, 1, WH2, .5, 0, 1); e = lambda y, z: [Vector((-1.51, y, z)), Vector((1.51, y, z))]; f = [e(-.32, 0), e(-.32, .41), e(.32, .41), e(.32, -1.1)]; [P.hull([a[0], a[1], b[1], b[0]]) for a, b in zip(f, f[1:])]
    [(P.box(T(x, 0, .35), .15, .15, .72, WH, 1, .035), ball(P, x, 0, 1.15, .13, SEA)) for x in (-1.0, .5)]; [P.box(T(0, 0, z), 3.02, .07, .07, SEA, 1, .02) for z in (.66, .92)]; return P, 1.2
def deck():   # وحدة رصيف خشب 3×3: سطحه عند الصفر وأرجله في الماء. الألواح على عرض y
    P = Piece(); P.q([(-1.5, -1.5, .02), (1.5, -1.5, .02), (1.5, 1.5, .02), (-1.5, 1.5, .02)], W1, uv('plk', 0, 0, .9, 1), a=.5)
    for y, s in ((-1.5, -1), (1.5, 1)): q = [(-1.5, y + s * .03, -.24), (1.5, y + s * .03, -.24), (1.5, y + s * .03, .06), (-1.5, y + s * .03, .06)]; P.q(q if s < 0 else q[::-1], WOOD2); t = [(-1.5, y + s * .03, .06), (1.5, y + s * .03, .06), (1.5, y - s * .14, .06), (-1.5, y - s * .14, .06)]; P.q(t if s < 0 else t[::-1], WOOD3); h = [Vector((-1.5, y + s * .09, -.3)), Vector((1.5, y + s * .09, -.3)), Vector((1.5, y + s * .09, .1)), Vector((-1.5, y + s * .09, .1))]; P.hull(h if s < 0 else h[::-1]); P.box(T(1.1, y - s * .08, -1.4), .24, .24, 1.62, WOOD2, 1, .035)
    return P, .3
def bollard(): # عمود ربط القوارب بحبل
    P = Piece(); lathe(P, 0, 0, -.1, [(.17, 0), (.17, .75), (.22, .8), (.2, .95)], [WOOD, WOOD, CREAM], 7, .04, CREAM); lathe(P, 0, 0, .3, [(.21, 0), (.24, .06), (.24, .16), (.21, .22)], rgb('#E9D9B0'), 7); return P, .95
def hullshape(P, L, W, H, bow, stern, tx, c_in, rim, ink, n=9, m=4, keel=0):   # هيكل قارب على x: المقدمة +x. tx خانة اللوحة أو لون
    def st(i, l=0):
        t = i / (n - 1); x = -L / 2 + t * L; q = math.sin(math.pi * min(1, .28 + t * .86) if t < .84 else math.pi * (1 - (1 - t) * .86 / .16 * .0)) if False else (1 - abs(t * 2 - 1) ** 2.6) ** .6 if t > .5 else (1 - (1 - t * 2) ** 3.2 * .45); w = max(.02, W / 2 * q); z = H + bow * max(0, t * 2 - 1.05) ** 2 + stern * max(0, .9 - t * 2) ** 2; k = keel + (H * .55 * max(0, t * 2 - 1.35) ** 1.5 if t > .6 else 0)
        return [Vector((x + (.12 * bow * (j / m) if t > .6 else 0), s * (w * math.sin(j / m * math.pi / 2) ** .7 + (l if j else 0)), k - l * (j == 0) + (z - k + (l if j == m else 0)) * (1 - math.cos(j / m * math.pi / 2)) ** .9)) for s, js in ((-1, range(m, -1, -1)), (1, range(1, m + 1))) for j in js]
    A = [st(i) for i in range(n)]; K = 2 * m + 1
    for i in range(n - 1):
        for k in range(K - 1):
            h = lambda j: abs(j - m) / m; u = None if not isinstance(tx, str) else [(lambda a, b: ((CELL[tx][0] + .03 + a * (CELL[tx][2] - .06)) / 8, (CELL[tx][1] + CELL[tx][3] - .02 - b * (CELL[tx][3] - .04)) / 8))(*q) for q in ((i / (n - 1), h(k)), (i / (n - 1), h(k + 1)), ((i + 1) / (n - 1), h(k + 1)), ((i + 1) / (n - 1), h(k)))]
            P.q([A[i][k], A[i][k + 1], A[i + 1][k + 1], A[i + 1][k]], W1 if u else tx, u, 1)
    P.q(A[0], c_in)
    I = [[p + Vector((0, -math.copysign(.09, p.y) if abs(p.y) > .1 else 0, 0)) for p in (a[0], a[-1])] for a in A]; f = keel + H * .42
    for i in range(n - 1):
        for s, g in ((0, 1), (1, -1)):
            a, b = A[i][0 if s == 0 else -1], A[i + 1][0 if s == 0 else -1]; c, d = I[i][s], I[i + 1][s]; q = [a, b, d, c]; P.q(q if s == 0 else q[::-1], rim); lo = lambda v: Vector((v.x, v.y * .86, min(v.z, f))); q = [c, d, lo(d), lo(c)]; P.q(q if s == 0 else q[::-1], c_in, a=.8)
        P.q([Vector((I[i][0].x, I[i][0].y * .86, min(I[i][0].z, f))), Vector((I[i + 1][0].x, I[i + 1][0].y * .86, min(I[i + 1][0].z, f))), Vector((I[i + 1][1].x, I[i + 1][1].y * .86, min(I[i + 1][1].z, f))), Vector((I[i][1].x, I[i][1].y * .86, min(I[i][1].z, f)))], mix(c_in, W1, .12), a=.8)
    if ink: B = [st(i, ink) for i in range(n)]; [P.hull([B[i][k], B[i][k + 1], B[i + 1][k + 1], B[i + 1][k]]) for i in range(n - 1) for k in range(K - 1)]; [P.hull([B[i][0], B[i + 1][0], I[i + 1][0] + Vector((0, 0, .02)), I[i][0] + Vector((0, 0, .02))]) or P.hull([I[i][1] + Vector((0, 0, .02)), I[i + 1][1] + Vector((0, 0, .02)), B[i + 1][-1], B[i][-1]]) for i in range(n - 1)]; P.hull(B[0])
    return A
def sambuk():   # سنبوك خشبي بمقدمة طويلة ومؤخرة عالية وشراع مثلث. طوله 7.4
    P = Piece(); hullshape(P, 7.4, 2.3, 1.25, 1.5, .85, 'hul', rgb('#B98A5A'), CREAM, .07, 9, 3, -.35)
    P.box(T(-2.75, 0, .55), 1.5, 1.7, .95, WOOD3, 1, .05); P.box(T(-2.75, 0, 1.5), 1.75, 1.95, .1, SEA, 1, .05); P.box(T(.9, 0, .3), 1.2, 1.1, .45, WOOD, 1, .045); P.box(T(-.7, .1, .3), .7, .7, .5, rgb('#C08A4E'), 1, .04); jar(P, -1.5, -.5, .3, .22)
    mt, mb = Vector((1.15, 0, 5.6)), Vector((.55, 0, .3)); beam(P, mb, mt, .09, WOOD2, .045); ya, yb = Vector((2.9, .16, 1.75)), Vector((-1.75, .16, 6.5)); beam(P, ya, yb, .065, WOOD2, .04); ck = Vector((-2.6, .5, 2.0)); N = 4
    def sl(i, j, o=0): t = j / 4; a = ya.lerp(yb, i / N); b = ya.lerp(ck, i / N); p = a.lerp(b, t); return p + Vector((0, .75 * math.sin(math.pi * t * .9 + .15) * math.sin(math.pi * min(1, i / N + .15)) + o, 0))
    for i in range(N):
        for j in range(4): q = [sl(i, j), sl(i + 1, j), sl(i + 1, j + 1), sl(i, j + 1)]; c = rgb('#F6E2BE') if i % 2 else rgb('#FFF3DC'); P.q(q, c, None, 1, .12); P.q([v + Vector((0, -.03, 0)) for v in q[::-1]], mix(c, WH3, .3), None, 1, .12)
    E = [sl(i, 4) for i in range(N + 1)]; [beam(P, a, b, .035, HOL, 0, 0) for a, b in zip(E, E[1:])]; beam(P, sl(N, 0), sl(N, 4), .035, HOL, 0, 0); beam(P, ck, (-3.2, .3, 1.5), .02, HOL, 0, 0); beam(P, mt, (3.7, 0, 2.2), .02, HOL, 0, 0); return P, 6.6
def skiff():   # قارب صيد صغير يلوّنه المحرّك. طوله 4
    P = Piece(); hullshape(P, 4, 1.5, .72, .55, .1, W1, rgb('#CDBFAE'), NW, .055, 8, 3, -.2); [P.box(T(x, 0, .38), .3, 1.15, .08, NW2, 1, .03) for x in (-1.1, .1)]; P.box(T(-2.0, 0, .3), .3, .36, .62, HOL, .9, .035); P.box(T(-2.12, 0, -.3), .14, .14, .62, HOL); beam(P, (-.4, -.5, .5), (1.4, .45, .75), .035, NW3, .02); P.box(T(-.5, .1, .1), .5, .5, .3, NW3, 1, .03); return P, 1.2
def lampost(far=0):   # عمود إنارة البلد: أسود برقبة مذهّبة معقوفة وفانوس
    P = Piece(); n = 5 if far else 7; lathe(P, 0, 0, 0, [(.24, 0), (.22, .22), (.11, .34), (.08, 3.0)], BLK, n, .03 if far else .035, BLK); pr = [Vector((0, 0, 2.95)), Vector((0, -.06, 3.35)), Vector((0, -.32, 3.62)), Vector((0, -.66, 3.56)), Vector((0, -.8, 3.34))]; pr = [pr[0], pr[2], pr[4]] if far else pr; [beam(P, a, b, .05, GLD, .03, 0) for a, b in zip(pr, pr[1:])]
    lathe(P, 0, -.8, 2.72, [(.1, 0), (.2, .12), (.24, .44), (.3, .48), (.05, .7)], [GLD, rgb('#FFEFB8'), BLK, BLK], n, .035, BLK); far or lathe(P, 0, 0, 1.0, [(.13, 0), (.13, .1)], GLD, 7); return P, 3.7
def bench():
    P = Piece(); [P.box(T(x, .02, 0), .14, .6, .5, WH2, 1, .035) for x in (-.72, .72)]; [P.box(T(0, y, .48), 1.9, .17, .08, SEA, 1, .025) for y in (-.22, 0, .22)]; [P.box(T(0, .34, z), 1.9, .07, .17, SEA, 1, .025) for z in (.68, .92)]; [P.box(T(x, .38, .4), .1, .08, .72, WH2) for x in (-.72, .72)]; return P, 1.1
def swing():   # هيكل المرجيحة: 3.8 عرضًا. المقاعد قطعة تتحرك
    P = Piece(); [[beam(P, (s * 1.9, g * .75, 0), (s * 1.75, 0, 2.6), .075, RED, .035) for g in (-1, 1)] for s in (-1, 1)]; beam(P, (-1.95, 0, 2.6), (1.95, 0, 2.6), .085, YEL, .035); [beam(P, (s * 1.84, -.42, 1.15), (s * 1.84, .42, 1.15), .05, RED, .025) for s in (-1, 1)]; return P, 2.7
def seat():   # مقعد المرجيحة، محوره عند الأصل من فوق
    P = Piece(); [beam(P, (s * .34, 0, 0), (s * .34, 0, -1.95), .02, HOL, 0, 0) for s in (-1, 1)]; P.box(T(0, 0, -2.03), .85, .36, .09, SEA, 1, .035, None, True); return P, 2
def torus(P, M, r, q, c, n=14, m=5, a0=0, a1=6.28319, ink=.05, cc=None):   # حلقة أو قوس. cc لون كل قطعة
    rg = lambda k, l=0: [M @ Vector(((r + (q + l) * math.cos(6.28319 * j / m)) * math.cos(a0 + (a1 - a0) * k / n), (q + l) * math.sin(6.28319 * j / m), (r + (q + l) * math.cos(6.28319 * j / m)) * math.sin(a0 + (a1 - a0) * k / n))) for j in range(m)]
    A = [rg(k) for k in range(n + 1)]; [P.q([A[k][(j + 1) % m], A[k + 1][(j + 1) % m], A[k + 1][j], A[k][j]], cc(k) if cc else c, None, 1, .5) for k in range(n) for j in range(m)]; B = [rg(k, ink) for k in range(n + 1)]; ink and [P.hull([B[k][(j + 1) % m], B[k + 1][(j + 1) % m], B[k + 1][j], B[k][j]]) for k in range(n) for j in range(m)]
    if a1 - a0 < 6.2: P.q(A[0], c); P.q(A[-1][::-1], c)
def plinth(P, r=1.05, h=.5): lathe(P, 0, 0, 0, [(r + .1, 0), (r, h)], WH2, 9, .05, WH)
def art0():   # مجسم «الموج»: أقواس متداخلة تكبر كأنها موجة، من ابتكارنا
    P = Piece(); plinth(P); [torus(P, T(-.45 + k * .3, 0, .45, 0), .62 + k * .42, .13 + k * .012, c, 8, 4, .0, 3.14159, .045) for k, c in enumerate((WH, SEA2, SEA, NVY))]; return P, 2.8
def art1():   # مجسم «البوصلة»: حلقتان متعامدتان وكرة على برج ألواح ملتفّة، من ابتكارنا
    P = Piece(); plinth(P); [P.box(T(0, 0, .5 + k * .2, k * .26), 1.15 - k * .07, .5, .2, (SEA, WH, RED, WH)[k % 4], 1, .04) for k in range(6)]; torus(P, T(0, 0, 2.75, .6), .72, .1, GLD, 9, 4); torus(P, T(0, 0, 2.75, .6 + 1.5708), .72, .1, NVY, 9, 4); lathe(P, 0, 0, 2.42, [(.16, 0), (.32, .18), (.32, .46), (.16, .64)], YEL, 9, .045, YEL); return P, 3.5
def jetbase():   # قاعدة النافورة البحرية
    P = Piece(); lathe(P, 0, 0, -1, [(3.2, 0), (3.0, 1.5), (2.2, 1.7), (2.0, 2.6), (1.0, 2.8), (.7, 3.6)], [GRY2, GRY, WH, WH2, WH], 12, .12, SEA2); return P, 3

# ---------------------------------------------------------------- السوق
def mound(P, x, y, z, r, h, c, n=7, ink=0): lathe(P, x, y, z, [(r, 0), (r * .92, h * .14), (r * .5, h * .62), (r * .08, h)], [mix(c, HOL, .12), c, mix(c, W1, .12)], n, ink, mix(c, W1, .2), None, 1)
def sack(P, x, y, z, r, h, c, n=8, ink=.035, m=1): lathe(P, x, y, z, [(r * .86, 0), (r, h * .45), (r * .92, h * .9), (r * 1.06, h)], [rgb('#CDA873'), rgb('#DDBB88'), rgb('#EBD3A6')], n, ink, rgb('#C99E66')); mound(P, x, y, z + h - .02, r * .84, r * 1.05 * m, c, n, .03 if r > .4 else 0)
SPICE = [rgb('#D9402B'), rgb('#F0A91E'), rgb('#7E9A3A'), rgb('#B5652A'), rgb('#F2D27A'), rgb('#8E3B46')]
def canopy(P, w, d, z, c1, c2, n=6, far=0):   # مظلة بسطة مقلّمة مائلة للأمام
    k = 3 if far else n
    for i in range(k): a, b = -w / 2 + i * w / k, -w / 2 + (i + 1) * w / k; c = (c1, c2)[i % 2]; P.q([(a, -d * .62, z - .42), (b, -d * .62, z - .42), (b, d * .42, z + .12), (a, d * .42, z + .12)], c, a=.4); P.q([(a, d * .42, z + .06), (b, d * .42, z + .06), (b, -d * .62, z - .48), (a, -d * .62, z - .48)], mix(c, HOL, .25)); far or P.q([(a, -d * .62 - .01, z - .42), (a + .04, -d * .62 - .02, z - .62), ((a + b) / 2, -d * .62 - .02, z - .7), (b - .04, -d * .62 - .02, z - .62), (b, -d * .62 - .01, z - .42)], c, a=.3)
    l = .05; H = [Vector((-w / 2 - l, -d * .62 - l, z - .42 + l)), Vector((w / 2 + l, -d * .62 - l, z - .42 + l)), Vector((w / 2 + l, d * .42 + l, z + .12 + l)), Vector((-w / 2 - l, d * .42 + l, z + .12 + l))]; P.hull(H); G = [v - Vector((0, 0, .3 if i < 2 else .16)) for i, v in enumerate(H)]; [P.hull([G[i], G[(i + 1) % 4], H[(i + 1) % 4], H[i]]) for i in range(4)]
def stall(k, far=0):   # بسطة 3.3×1.5: 0 بهارات وعطارة، 1 تمر وفواكه وفوانيس معلّقة
    P = Piece(); c = (rgb('#C94A34'), SEA)[k]; clad(P, 0, .1, 0, 3.1, 1.0, .78, 'pan' if not far else 'white', 0, .5, rgb('#B98050'), .05, 1, WOOD3, .6); [P.box(T(x, .52, 0), .12, .12, 2.55, WOOD2, 1, .03) for x in (-1.55, 1.55)]; canopy(P, 3.4, 1.7, 2.62, c, CREAM, 6, far)
    if far: [mound(P, -1.05 + i * .7, .05, .78, .32, .36, SPICE[i] if not k else (rgb('#7A3E1E'), rgb('#E88A2A'), RED, GRN)[i], 5, 0) for i in range(4)]; return P, 2.7
    P.box(T(0, -.44, .55), 3.16, .08, .24, WOOD, 1, .03)
    if k == 0:
        for i in range(5): x = -1.24 + i * .62; P.box(T(x, -.12, .78), .54, .56, .14, rgb('#D9A65C')); mound(P, x, -.12, .91, .26, .36, SPICE[i], 6)
        [lathe(P, -1.0 + i * 1.0, .4, .78, [(.15, 0), (.15, .32), (.08, .44)], (rgb('#BFE3E8'), rgb('#E9C98A'))[i % 2], 5, 0, GLD) for i in range(3)]; sack(P, 1.28, -.92, 0, .32, .55, SPICE[3], 6)
    else:
        for i, q in enumerate((rgb('#7A3E1E'), rgb('#E88A2A'), RED, rgb('#8FBF3E'))):
            x = -1.14 + i * .76; P.box(T(x, -.1, .76), .68, .66, .16, rgb('#C08A4E'), 1.05, .025); mound(P, x, -.1, .9, .27, .2, q, 6, 0); ball(P, x + .06, -.14, 1.04, .13, vary(q, .1))
        [(P.box(T(x, -.55, 1.86), .02, .02, .3, BLK), lathe(P, x, -.55, 1.5, [(.05, 0), (.14, .08), (.14, .26), (.04, .38)], [GLD, q, GLD], 6, .028, GLD)) for x, q in ((-1.0, YEL), (0, RED), (1.0, SEA2))]
    return P, 2.7
def kiosk(k):   # كشك الكورنيش 2.6×2: 0 آيسكريم، 1 بليلة. المجسم الكبير فوق السقف هو العلامة
    P = Piece(); c = (PNK, YEL)[k]; clad(P, 0, 0, 0, 2.6, 2.0, .95, 'zel', 0, .75, W1, 0, 1, WH2, .5); P.box(T(0, -.12, .95), 2.8, 2.2, .1, WH, 1, .045); [P.box(T(x, y, 1.05), .16, .16, 1.25, WH, 1, .03) for x in (-1.2, 1.2) for y in (-.9, .9)]; P.box(T(0, .86, 1.05), 2.3, .1, 1.25, SEA2); e = lambda q, z: ring4(2.6, 2.0, z, q); P.rings([e(.06, 0), e(.06, .96)], ink=1)
    P.box(T(0, 0, 2.28), 3.1, 2.5, .16, WH, 1, .055, None, True); n = 8; [P.q([(-1.55 + i * .3875, -1.27, 2.3), (-1.55 + i * .3875 + .06, -1.3, 2.08), (-1.55 + i * .3875 + .33, -1.3, 2.08), (-1.55 + (i + 1) * .3875, -1.27, 2.3)], (c, WH)[i % 2]) for i in range(n)]
    if k == 0:
        lathe(P, 0, 0, 2.42, [(.1, 0), (.46, 1.0), (.54, 1.06)], [rgb('#E2A24E'), rgb('#C98436')], 9, .05, rgb('#C98436')); [lathe(P, x, y, 3.4, [(r * .8, 0), (r, r * .5), (r * .72, r * 1.2), (r * .2, r * 1.5)], q, 9, .05, q, None, 1) for x, y, r, q in ((-.24, .05, .42, rgb('#FFF6E3')), (.26, 0, .4, rgb('#F49AB1')))]; lathe(P, 0, -.02, 3.86, [(.32, 0), (.38, .18), (.26, .44), (.06, .56)], rgb('#8A5636'), 9, .05, rgb('#8A5636'), None, 1); ball(P, 0, -.02, 4.5, .1, RED)
        [lathe(P, -.8 + i * .4, -.75, 1.05, [(.12, 0), (.15, .1)], GRY, 6, 0, (rgb('#FFF6E3'), rgb('#F49AB1'), rgb('#8A5636'), rgb('#A7D48A'), YEL)[i]) for i in range(5)]
    else:
        lathe(P, 0, 0, 2.42, [(.4, 0), (.42, .1), (.95, .62), (1.02, .7)], [SEA, SEA, WH], 11, .055, WH2); [ball(P, .62 * q * math.cos(a), .62 * q * math.sin(a), 3.16 + (1 - q) * .16, .27, (rgb('#EBCB86'), rgb('#DDB566'))[i % 2]) for i, (a, q) in enumerate(((0, 1), (1.57, 1), (3.14, 1), (4.71, 1), (.5, .15)))]; [P.box(T(x, y, 3.34, a), .12, .3, .1, q) for x, y, a, q in ((.2, .3, .4, RED), (-.3, -.1, 1.2, GRN), (.1, -.35, 2.2, RED))]
        lathe(P, -.6, -.55, 1.05, [(.3, 0), (.34, .3), (.36, .34)], GRY2, 9, .03, rgb('#EBCB86')); [lathe(P, .2 + i * .34, -.75, 1.05, [(.08, 0), (.13, .12)], WH, 7, .02, rgb('#EBCB86')) for i in range(2)]
    return P, 4.5
def column(): # عمود حلقة السمك
    P = Piece(); P.box(T(), .5, .5, .3, WH2, 1, .045); P.box(T(0, 0, .3), .28, .28, 3.0, SEA, 1, .04); P.box(T(0, 0, 3.2), .46, .46, .16, WH2, 1, .04); return P, 3.4
def fish(P, x, y, z, a, l, c):   # سمكة على الثلج: جسم وذيل بلا ملامح
    M = T(x, y, z, a); s = l * .5; pr = [(-s, 0), (-s * .5, l * .17), (s * .2, l * .2), (s * .8, l * .1), (s, 0), (s * .8, -l * .1), (s * .2, -l * .2), (-s * .5, -l * .17)]; P.q([M @ Vector((u, v, .06)) for u, v in pr[::-1]], c); P.rings([[M @ Vector((u * 1.08, v * 1.15, -.02)) for u, v in pr[::-1]], [M @ Vector((u, v, .06)) for u, v in pr[::-1]]], mix(c, NVY, .4)); P.q([M @ Vector(v) for v in ((-s * .85, 0, .05), (-s * 1.35, l * .16, .05), (-s * 1.2, 0, .05), (-s * 1.35, -l * .16, .05))], mix(c, NVY, .35))
def counter(): # طاولة حلقة السمك: وحدة مترين على x
    P = Piece(); clad(P, 0, 0, 0, 2.0, 1.0, .86, 'zel', 0, .9, W1, 0, 1, rgb('#DDF1F6'), .5); P.box(T(0, 0, .84), 2.02, 1.1, .1, rgb('#E9F7FA')); e = lambda y, z: [Vector((-1.01, y, z)), Vector((1.01, y, z))]; f = [e(-.6, 0), e(-.6, .99), e(.6, .99), e(.6, 0)]; [P.hull([a[0], a[1], b[1], b[0]]) for a, b in zip(f, f[1:])]
    [fish(P, x, y, .95, a, l, c) for x, y, a, l, c in ((-.66, -.18, 1.3, .62, rgb('#C9D6DC')), (-.28, -.12, 1.4, .68, rgb('#F0806A')), (.1, -.16, 1.25, .6, rgb('#C9D6DC')), (.48, -.14, 1.35, .7, rgb('#7FB4C9')), (.84, -.1, 1.3, .55, rgb('#F2C14E')), (-.5, .3, .2, .5, rgb('#7FB4C9')), (.35, .32, -.1, .56, rgb('#F0806A')))]; return P, 1
def hallroof(): # سقف حلقة السمك: 7×6 جمالون مقلّم، يختفي إذا دخلت تحته
    P = Piece(); w, d, z = 7.2, 6.2, 3.35; n = 8
    for s in (-1, 1):
        for i in range(n): a, b = -w / 2 + i * w / n, -w / 2 + (i + 1) * w / n; c = (SEA, CREAM)[i % 2]; q = [(a, s * d / 2, z), (b, s * d / 2, z), (b, 0, z + 1.15), (a, 0, z + 1.15)]; P.q(q if s < 0 else q[::-1], c, a=.3); q2 = [(v[0], v[1], v[2] - .07) for v in q]; P.q(q2[::-1] if s < 0 else q2, mix(c, HOL, .3))
        H = [Vector((-w / 2 - .06, s * (d / 2 + .06), z + .04)), Vector((w / 2 + .06, s * (d / 2 + .06), z + .04)), Vector((w / 2 + .06, 0, z + 1.24)), Vector((-w / 2 - .06, 0, z + 1.24))]; P.hull(H if s < 0 else H[::-1]); G = [H[0] - Vector((0, 0, .24)), H[1] - Vector((0, 0, .24)), H[1], H[0]]; P.hull(G if s < 0 else G[::-1])
    for x, s in ((-w / 2, -1), (w / 2, 1)): q = [(x, -d / 2, z), (x, d / 2, z), (x, 0, z + 1.15)]; P.q(q if s > 0 else q[::-1], WH2); P.q([(v[0] - s * .06, v[1], v[2]) for v in (q[::-1] if s > 0 else q)], WH3); h = [Vector((x + s * .06, -d / 2 - .06, z - .2)), Vector((x + s * .06, d / 2 + .06, z - .2)), Vector((x + s * .06, d / 2 + .06, z + .04)), Vector((x + s * .06, 0, z + 1.24)), Vector((x + s * .06, -d / 2 - .06, z + .04))]; P.hull(h if s > 0 else h[::-1])
    P.box(T(0, 0, z + 1.12), w + .1, .3, .12, WH, 1, .03); [(P.box(T(x, 0, z + .3), .03, .03, .75, BLK), lathe(P, x, 0, z - .1, [(.3, 0), (.12, .3), (.05, .4)], RED, 7, .03, RED)) for x in (-2, 2)]; return P, 4.6
def souqroof(): # وحدة سقف السوق: 3 على x (طول الزقاق) و4.6 عرضًا. عوارض وقماش وفوانيس، تختفي إذا دخلت تحتها
    P = Piece(); [P.box(T(x, 0, 3.45), .16, 4.9, .18, WOOD2, 1, .035, None, True) for x in (-1.1, .4)]; pr = [(-2.3, 3.62), (-1.15, 3.44), (0, 3.7), (1.15, 3.44), (2.3, 3.62)]
    for i, ((a, z), (b, y)) in enumerate(zip(pr, pr[1:])): [(P.q([(x0, a, z), (x1, a, z), (x1, b, y), (x0, b, y)], c, a=.3), P.q([(x0, b, y - .05), (x1, b, y - .05), (x1, a, z - .05), (x0, a, z - .05)], mix(c, HOL, .2))) for x0, x1, c in ((-1.5, -.55, rgb('#D9503E')), (-.55, .4, CREAM), (.4, 1.5, rgb('#E8A93A')))]; P.hull([Vector((-1.5, a, z + .07)), Vector((1.5, a, z + .07)), Vector((1.5, b, y + .07)), Vector((-1.5, b, y + .07))])
    [(P.box(T(x, y, 2.95), .02, .02, .5, BLK), lathe(P, x, y, 2.4, [(.06, 0), (.2, .12), (.2, .4), (.05, .58)], [GLD, c, GLD], 7, .035, GLD)) for x, y, c in ((-1.1, -.9, YEL), (.4, .9, SEA2))]; return P, 3.8
def lanterns(far=0):   # حبل فوانيس بين بيتين: 4 أمتار على x، وأصله عند ارتفاع التعليق
    P = Piece(); f = lambda x: -.5 * (1 - (x / 2) ** 2); N = 4 if far else 8; [beam(P, (-2 + i * 4 / N, 0, f(-2 + i * 4 / N)), (-2 + (i + 1) * 4 / N, 0, f(-2 + (i + 1) * 4 / N)), .022, HOL, 0, 0) for i in range(N)]
    [lathe(P, x, 0, f(x) - .5, [(.05, 0), (.17, .1), (.17, .34), (.04, .5)], [GLD, c, GLD], 4 if far else 6, 0 if far else .032, GLD) for x, c in ((-1.2, YEL), (0, RED), (1.2, SEA2))]; return P, .1
def laundry(far=0):   # حبل غسيل: 4 أمتار على x. ثياب ومناشف
    P = Piece(); f = lambda x: -.28 * (1 - (x / 2) ** 2); N = 2 if far else 6; [beam(P, (-2 + i * 4 / N, 0, f(-2 + i * 4 / N)), (-2 + (i + 1) * 4 / N, 0, f(-2 + (i + 1) * 4 / N)), .018, HOL, 0, 0) for i in range(N)]
    def hang(x, sh, c):
        z = f(x); p = [Vector((x + a, 0, z + b)) for a, b in sh]; P.q([v + Vector((0, -.02, 0)) for v in p], c, a=.2); P.q([v + Vector((0, .02, 0)) for v in p[::-1]], mix(c, NW3, .25), a=.2)
        if not far: m = sum(p, Vector()) / len(p); q = [m + (v - m) * 1.1 for v in p]; P.hull(q); P.hull(q[::-1])
    TH = [(-.3, 0), (-.62, -.42), (-.46, -.54), (-.27, -.36), (-.33, -1.25), (.33, -1.25), (.27, -.36), (.46, -.54), (.62, -.42), (.3, 0)]; SQ = lambda w, h: [(-w, 0), (-w * .98, -h), (w * .98, -h * 1.03), (w, 0)]
    hang(-1.25, TH, rgb('#FFFDF6')); hang(-.38, SQ(.28, .7), RED); hang(.22, SQ(.24, .55), SEA2); hang(1.15, SQ(.52, .95), YEL); return P, .1
def hung(n, w, h, c0, posts, far=0):   # قماش أو شبك منشور على عارضة: يخفي من يدخل بينه
    P = Piece(); N = 3 if far else 6; [P.box(T(x, 0, 0), .1, .1, h + .12, posts, 1, 0 if far else .025) for x in (-w / 2, w / 2)]; P.box(T(0, 0, h + .06), w + .3, .1, .1, posts, 1, 0 if far else .025); f = lambda i: .13 * math.sin(i / N * math.pi * 3 + .4); X = lambda i: -w / 2 + .06 + (w - .12) * i / N
    for i in range(N):
        a, b = i / N, (i + 1) / N; lo = .18 + (.07 * (i % 2) if not far else 0); q = [Vector((X(i), f(i) * 1.3, lo)), Vector((X(i + 1), f(i + 1) * 1.3, .18 + (.07 * ((i + 1) % 2) if not far else 0))), Vector((X(i + 1), f(i + 1) * .3, h)), Vector((X(i), f(i) * .3, h))]; u = uv(n, a, 0, b, 1); P.q(q, c0, u, 1, .5); P.q([v + Vector((0, .03, 0)) for v in q[::-1]], mix(c0, HOL, .1), u[::-1], 1, .5)
    e = [Vector((X(0) - .05, .0, .13)), Vector((X(N) + .05, .0, .13)), Vector((X(N) + .05, 0, h + .03)), Vector((X(0) - .05, 0, h + .03))]; P.hull([v + Vector((0, .2, 0)) for v in e[::-1]]); P.hull([v + Vector((0, -.2, 0)) for v in e]); return P, h + .16
def minaret():   # جامع أبيض بمئذنة في الأفق خارج الخريطة: معلم يُرى ولا يُدخل
    P = Piece(); quadbox(P, 11, 9, 0, 4.6, ('u3', 'u3', 'u3', 'u3')); P.q(ring4(11, 9, 4.6), WH2); P.box(T(0, 0, 4.5), 11.3, 9.3, .4, WH3); P.rings([ring4(11, 9, 0, .12), ring4(11, 9, 5.0, .25)], ink=1); P.hull(ring4(11, 9, 5.0, .25))
    lathe(P, 1, 0, 4.9, [(2.3, 0), (2.3, .7), (2.15, 1.5), (1.5, 2.5), (.5, 3.1)], [WH2, WH, WH, WH], 8, .1, WH, None, 1); beam(P, (1, 0, 7.9), (1, 0, 9.0), .06, GLD, .03); torus(P, T(1, 0, 9.3), .28, .06, GLD, 6, 4, 2.0, 7.2, 0)
    x, y = -4, -3; P.box(T(x, y, 0), 2.2, 2.2, 7.4, WH, 1, .1); P.box(T(x, y, 7.4), 2.7, 2.7, .4, WH3, 1, .08); lathe(P, x, y, 7.8, [(.95, 0), (.88, 4.6), (1.4, 5.1), (1.4, 5.5), (.62, 5.55), (.6, 7.4), (.85, 7.6), (.62, 8.1), (.1, 9.2)], [WH, WH2, WH3, WH2, WH, WH2, WH, WH], 7, .09, WH); beam(P, (x, y, 16.9), (x, y, 17.8), .06, GLD, .03); torus(P, T(x, y, 18.1), .28, .06, GLD, 6, 4, 2.0, 7.2, 0); return P, 18

# ---------------------------------------------------------------- أشكال التنكّر: نسخة واحدة للاعب ولأغراض الخريطة، فلا يفرّق بينهما أحد
def cat():   # قطة واقفة: كتل ناعمة وخطوط على الظهر، بلا ملامح
    P = Piece(); c, c2, w = rgb('#F0AA5E'), rgb('#CF7F38'), rgb('#FFF6E6'); lp = lambda x, y, z, rx, ry, rz, q, n=8, ink=.05: blob(P, x, y, z, rx, ry, rz, q, n, ink)
    lp(0, .12, .6, .36, .56, .33, c); lp(0, -.46, 1.08, .42, .38, .36, c, 9); lp(0, -.24, .62, .27, .28, .28, w, 7, 0); [P.box(T(s * .2, y, 0), .19, .21, .4, c if y > 0 else w, .9, .04) for s in (-1, 1) for y in (-.18, .46)]
    for s in (-1, 1): A = [Vector((s * .1, -.44, 1.36)), Vector((s * .4, -.42, 1.24)), Vector((s * .26, -.3, 1.3))]; t = Vector((s * .34, -.42, 1.72)); A = A if s > 0 else A[::-1]; [P.q([A[k], A[(k + 1) % 3], t], c2) for k in range(3)]; m = (A[0] + A[1] + A[2]) / 3; B = [m + (v - m) * 1.4 for v in A]; t2 = t + Vector((0, 0, .08)); [P.hull([B[k], B[(k + 1) % 3], t2]) for k in range(3)]
    tl = [(0, .74, .74, .15, .18), (.04, .9, 1.05, .14, .24), (.12, .82, 1.4, .15, .2)]; [blob(P, x, y, z, r, r, h, c if k < 2 else w, 5, .045) for k, (x, y, z, r, h) in enumerate(tl)]; [P.box(T(0, y, .86), .56 - abs(y - .12) * .3, .1, .075, c2) for y in (-.06, .16, .38)]; P.box(T(0, -.5, 1.41), .1, .34, .05, c2); return P, 1.7
def blob(P, x, y, z, rx, ry, rz, c, n=8, ink=.05, lv=((.55, -.84), (.95, -.35), (.95, .35), (.55, .84))):   # كتلة بيضاوية
    rg = lambda q, h, l=0: [Vector((x + (rx * q + l) * math.cos(6.28319 * k / n), y + (ry * q + l) * math.sin(6.28319 * k / n), z + rz * h + (l if h > .5 else -l if h < -.5 else 0))) for k in range(n)]; A = [rg(*v) for v in lv]; P.rings(A, c, None, 1); P.q(A[-1], c, None, 1); P.q(A[0][::-1], c, None, 1)
    if ink: B = [rg(*v, ink) for v in lv]; P.rings(B, ink=1); P.hull(B[-1]); P.hull(B[0][::-1])
def gull():   # نورس واقف بلا ملامح
    P = Piece(); g = rgb('#9FB2C2'); blob(P, 0, .04, .66, .28, .46, .26, WH, 8); blob(P, 0, -.36, 1.04, .2, .2, .2, WH, 7); beam(P, (0, -.28, .78), (0, -.35, .95), .13, WH, .04, 0); A = [Vector((a, -.52, b)) for a, b in ((-.07, 1.0), (.07, 1.0), (.06, 1.1), (-.06, 1.1))]; t = Vector((0, -.8, .98)); [P.q([A[k], A[(k + 1) % 4], t], WH2) for k in range(4)]; B = [Vector((v.x * 1.7, v.y + .02, 1.05 + (v.z - 1.05) * 1.8)) for v in A]; t2 = Vector((0, -.89, .97)); [P.hull([B[k], B[(k + 1) % 4], t2]) for k in range(4)]
    for s in (-1, 1): q = [Vector((s * .27, -.22, .84)), Vector((s * .34, -.1, .56)), Vector((s * .26, .4, .56)), Vector((s * .1, .82, .7)), Vector((s * .22, .3, .86))]; P.q(q if s > 0 else q[::-1], g); m = sum(q, Vector()) / 5; h = [m + (v - m) * 1.14 + Vector((s * .02, 0, 0)) for v in q]; P.hull(h if s > 0 else h[::-1]); k = [Vector((s * .11, .84, .7)), Vector((s * .24, .45, .62)), Vector((s * .2, .45, .8))]; P.q(k if s > 0 else k[::-1], BLK); beam(P, (s * .11, 0, .44), (s * .11, -.02, .04), .03, rgb('#F0A630'), .015, 0); P.box(T(s * .11, -.08, 0), .16, .24, .04, rgb('#F0A630'), 1, .015)
    return P, 1.3
def gfly():   # نورس طائر: جناحان وجسم، هيئة بسيطة في السماء
    P = Piece(); P.q([(0, -.5, 0), (.1, 0, .06), (0, .5, 0), (-.1, 0, .06)], WH); P.q([(-.1, 0, -.02), (0, .5, -.02), (.1, 0, -.02), (0, -.5, -.02)], GRY)
    for s in (-1, 1): a = [(0, -.2, .02), (s * .75, -.28, .3), (s * .75, .06, .3), (0, .2, .02)]; b = [(s * .75, -.28, .3), (s * 1.55, .02, .1), (s * .75, .06, .3)]; [(P.q(q if s > 0 else q[::-1], c), P.q([(v[0], v[1], v[2] - .02) for v in (q[::-1] if s > 0 else q)], GRY)) for q, c in ((a, WH), (b, BLK))]
    return P, .4
def barrel():   # برميل سمك أزرق، وذيول السمك طالعة منه
    P = Piece(); n = 10; pr = [(.5, 0), (.58, .3), (.6, .55), (.58, .82), (.5, 1.12)]; U = lambda i, k: [(p[0], p[1]) for p in (lambda x0, x1, a, b: [((4.9 + x0) / 8, (5.12 + .9 - a) / 8), ((4.9 + x1) / 8, (5.12 + .9 - a) / 8), ((4.9 + x1) / 8, (5.12 + .9 - b) / 8), ((4.9 + x0) / 8, (5.12 + .9 - b) / 8)])(k % 10 * .148 + .01, k % 10 * .148 + .15, .02 + i * .215, .02 + (i + 1) * .215)]
    lathe(P, 0, 0, 0, pr, W1, n, .06, None, U); lathe(P, 0, 0, 1.1, [(.52, 0), (.52, .08), (.44, .08), (.44, 0)], BLK, n, .0, rgb('#CFEAF2'))
    for x, y, a, c, l in ((-.16, -.12, .3, rgb('#9FB9C6'), .5), (.17, -.05, -.4, rgb('#F0806A'), .58), (.0, .2, .1, rgb('#F2C14E'), .46)): M = T(x, y, 1.1, a, 0, a * .5); q = [(-.1, 0, 0), (.1, 0, 0), (.05, 0, l * .55), (.24, 0, l), (0, 0, l * .82), (-.24, 0, l), (-.05, 0, l * .55)]; p = [M @ Vector(v) for v in q]; P.q([v + Vector((0, -.03, 0)) for v in p], c); P.q([v + Vector((0, .03, 0)) for v in p[::-1]], mix(c, NVY, .2)); m = M @ Vector((0, 0, l * .6)); h = [m + (v - m) * 1.18 for v in p]; P.hull([v + Vector((0, .04, 0)) for v in h[::-1]]); P.hull([v + Vector((0, -.04, 0)) for v in h])
    return P, 1.6
def crate():   # صندوق ميناء خشبي
    P = Piece(); P.box(T(), 1.3, 1.3, 1.15, W1, 1, .06, lambda k: uv('crt')); P.f[-1] = ([v for v in P.f[-1][0]], W1, uv('crt'), 0, 1.); [P.box(T(x, y, 0), .14, .14, 1.19, rgb('#A87238')) for x in (-.62, .62) for y in (-.62, .62)]; P.box(T(0, 0, 1.13), .5, 1.34, .05, rgb('#E9D9B0')); return P, 1.2
def zeer():   # زير ماء فخّار على حامل خشب بغطاء
    P = Piece(); c, c2 = rgb('#D07A46'), rgb('#B9622F'); [beam(P, (s * .46, g * .46, 0), (s * .36, g * .36, .66), .055, WOOD2, .03, 0) for s in (-1, 1) for g in (-1, 1)]; [P.box(T(0, g * .4, .56), .95, .1, .1, WOOD, 1, .03) for g in (-1, 1)]; [P.box(T(g * .4, 0, .56), .1, .8, .1, WOOD, 1, .03) for g in (-1, 1)]
    lathe(P, 0, 0, .26, [(.12, 0), (.36, .26), (.5, .66), (.46, .98), (.26, 1.24), (.32, 1.36)], [c2, c, c, c, c2], 10, .055, c2); [lathe(P, 0, 0, z, [(r, 0), (r, .06)], CREAM, 10) for z, r in ((.9, .515), (1.1, .505))]; lathe(P, 0, 0, 1.6, [(.36, 0), (.34, .07), (.08, .11), (.08, .2)], WOOD, 9, .035, WOOD2); return P, 1.85
def rug():   # سجادة ملفوفة واقفة، وطرفها المفتوح يبين نقشه
    P = Piece(); n = 11; r = .44; h = 1.8; ph = .35; U = lambda i, k: (lambda x, y, w, d: [((x + w * a) / 8, (y + d * b) / 8) for a, b in ((0, k / n), (0, (k + 1) / n), (1, (k + 1) / n), (1, k / n))])(*CELL['rug']); lathe(P, 0, 0, 0, [(r, 0), (r, h)], W1, n, .055, rgb('#7E2420'), U, 1, ph)
    pr = [(r * .98 * (1 - k / 22), 6.28319 * k / 9 + ph) for k in range(20)]; q = [Vector((a * math.cos(b), a * math.sin(b), h + .015)) for a, b in pr]; [P.q([q[k], q[k + 1], q[k + 1] * .86 + Vector((0, 0, h * .14 + .003)), q[k] * .86 + Vector((0, 0, h * .14 + .003))], (CREAM, YEL)[k % 2]) for k in range(18)]
    y = -r * .72; f = [(r * .7, y, .02), (r * .7 + .52, y - .16, .02), (r * .7 + .52, y - .16, h - .02), (r * .7, y, h - .02)]; P.q(f, W1, uv('rug', 0, 0, .35, 1)); P.q([Vector(v) + Vector((0, .04, 0)) for v in f[::-1]], rgb('#7E2420')); g = [Vector(v) + Vector((0, 0, 0)) for v in ((r * .7, y, -.0), (r * .7 + .58, y - .18, -.0), (r * .7 + .58, y - .18, h + .05), (r * .7, y, h + .05))]; P.hull([v + Vector((0, .07, 0)) for v in g[::-1]]); P.hull([v + Vector((0, -.05, 0)) for v in g]); [lathe(P, 0, 0, z, [(r + .02, 0), (r + .02, .07)], rgb('#E9D9B0'), n, 0, None, None, 1, ph) for z in (.42, 1.3)]; return P, 1.85
def lamp():   # فانوس كبير واقف: نحاس وزجاج ملوّن
    P = Piece(); n = 6; lathe(P, 0, 0, 0, [(.5, 0), (.5, .12), (.38, .22), (.42, .3)], GLD, n, .05, rgb('#B07F22')); A = lambda r, z: [Vector((r * math.cos(6.28319 * k / n), r * math.sin(6.28319 * k / n), z)) for k in range(n)]; L = [A(.4, .3), A(.5, .72), A(.42, 1.24)]; C6 = [YEL, rgb('#F0705A'), SEA2]
    for i in range(2): [P.q([L[i][k], L[i][(k + 1) % n], L[i + 1][(k + 1) % n], L[i + 1][k]], mix(C6[(k + i) % 3], W1, .15), a=.2) for k in range(n)]
    P.rings([A(.455, .28), A(.56, .72), A(.475, 1.26)], ink=1); [[beam(P, L[i][k], L[i + 1][k], .035, GLD, 0, 0) for i in range(2)] for k in range(n)]; [beam(P, L[1][k], L[1][(k + 1) % n], .028, GLD, 0, 0) for k in range(n)]; lathe(P, 0, 0, 1.24, [(.54, 0), (.5, .1), (.3, .34), (.1, .48), (.08, .6)], [GLD, rgb('#C9932C'), GLD, GLD], n, .05, GLD); torus(P, T(0, 0, 1.98), .15, .035, GLD, 10, 4, 0, 6.28319, .03); return P, 2.15
def boat():   # قارب صغير مرفوع على الرمل
    P = Piece(); hullshape(P, 2.5, 1.25, .62, .35, .06, 'hul', rgb('#CFA36C'), YEL, .055, 7, 3, .05); [P.box(T(x, 0, .42), .2, 1.0, .07, WOOD3, 1, .025) for x in (-.6, .2)]; beam(P, (-.9, -.32, .62), (1.0, .3, .78), .035, WOOD, .02); P.box(T(-.95, .1, .3), .3, .5, .3, rgb('#E88A2A'), 1, .03); [P.box(T(x, 0, 0), .16, .9, .12, WOOD2, 1, .025) for x in (-.55, .45)]; return P, 1
def spice(): P = Piece(); sack(P, 0, .1, 0, .52, .8, SPICE[1], 8, .05, .95); sack(P, -.36, -.42, 0, .27, .46, SPICE[0], 6, .04); sack(P, .4, -.38, 0, .25, .4, SPICE[2], 6, .04); beam(P, (.1, .1, 1.2), (.42, .3, 1.55), .035, WOOD2, .02); return P, 1.5

def pieces():
    for q in (0, 1): R.seed(5); bake(f'ha{q}', *house(HA, 'rail', q), .9, True, .7); bake(f'hb{q}', *house(HB, 'teeth', q), .9, True, .7); bake(f'hc{q}', *house(HC, 'step', q), .9, True, .7); bake(f'ros{q}', *rosh(q), .45, False, .75); bake(f'scr{q}', *screen(q), .4, False, .7)
    bake('awn', *awning(), .5, False, .5); bake('gate', *gate(), 1, True, .7); bake('gtop', *gatetop(), .8, False, .6); [bake(f'cwl{q}', *citywall(q), .8, True, .7) for q in (0, 1)]
    bake('rail', *rail(), .4, False, .6); bake('deck', *deck(), .5, False, .6); bake('boll', *bollard(), .4, False, .5); bake('samb', *sambuk(), .8, False, .7); bake('skif', *skiff(), .6, False, .7); [bake(f'lam{q}', *lampost(q), .4, True, .5) for q in (0, 1)]; bake('benc', *bench(), .4, True, .6); bake('swng', *swing(), .5, True, .5); bake('seat', *seat(), .3, False, .4); bake('art0', *art0(), .6, True, .7); bake('art1', *art1(), .6, True, .7); bake('jet', *jetbase(), 1, False, .6)
    [bake(f'st{"ab"[k]}{q}', *stall(k, q), .6, True, .7) for k in (0, 1) for q in (0, 1)]; bake('kio0', *kiosk(0), .7, True, .7); bake('kio1', *kiosk(1), .7, True, .7); bake('hcol', *column(), .5, True, .6); bake('hcnt', *counter(), .5, True, .6); bake('hrof', *hallroof(), .8, False, .4); bake('srof', *souqroof(), .6, False, .4)
    [bake(f'lan{q}', *lanterns(q), .3, False, .4) for q in (0, 1)]; [bake(f'lau{q}', *laundry(q), .3, False, .3) for q in (0, 1)]
    for q in (0, 1): bake(f'clo{q}', *hung('clo', 1.9, 2.05, W1, NW3, q), .5, True, .6); bake(f'net{q}', *hung('net', 2.0, 1.95, W1, WOOD2, q), .5, True, .6)
    bake('mosq', *minaret(), 1.6, True, .6); bake('cat', *cat(), .5, True, .7); bake('gull', *gull(), .4, True, .6); bake('gfly', *gfly(), .3, False, .2); bake('barrel', *barrel(), .5, True, .7); bake('crate', *crate(), .5, True, .7); bake('zeer', *zeer(), .5, True, .7); bake('rug', *rug(), .5, True, .7); bake('lamp', *lamp(), .4, True, .6); bake('boat', *boat(), .5, True, .7); bake('spice', *spice(), .5, True, .7)
if __name__ == '__main__': run('jeddah', sheet, pieces)
