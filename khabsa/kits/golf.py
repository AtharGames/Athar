# قطع الحديقة للألعاب السريعة «قولف خبصة» و«سلّم بالمقلوب» و«البلاطة الآمنة»: سياج خشب وشجر ونخل وصخر وكراتين، وبيوت طين وجدة، ودرج خشب، وبلاط وحوض. الناتج golf.bin تقرؤه sets/golf.js وsets/climb.js وsets/tile.js
#   python3 khabsa/kits/golf.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
#   أماكن العقبات ومقاساتها من ملاعب اللعبة كما هي. برج الحمام (gtow) هو نفسه من kits/dilam.py
from duo import *
from nature import palm, tree, G1, G2, G3, G4, flower, blade
from dilam import gtower, mudwall, mud, hole, group, MUD, MUD2, MUDL, MUDD, PLA, crenel, clad
def sheet():
    S = new(); x, y, w, h = cell('leaf', 0, 0, 2.2, 2.2); leafs(S, x, y, x + w, y + h, 260, .4, (mix(G1, G2, .6), G2, G2, G3, G3, mix(G3, G4, .5))); planks(S, *cell('wood', 2.3, 0, 2.6, 1.3), 5, (rgb('#D9A566'), rgb('#C99052'), rgb('#E3B679')), .03); planks(S, *cell('wood2', 2.3, 1.4, 2.6, .8), 4, (WOOD, WOOD3, mix(WOOD, WOOD3, .5)))
    x, y, w, h = cell('peb', 5, 0, 3, .9); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#7E7468'), .003)   # حجر رصّ لحواف الحوض
    for r in range(3):
        a = x - .1 - (r % 2) * .15
        while a < x + w: q = R.uniform(.3, .52); S.block(max(x - .02, a), y + r * .3 + .014, min(x + w + .02, a + q - .025), y + (r + 1) * .3 - .014, vary(R.choice((rgb('#C9C2B4'), rgb('#B5AFA2'), rgb('#D9D2C2'))), .05), .08, .055, 0, .012); a += q
    x, y, w, h = cell('dots', 5, 1, 1.8, 1.78); mud(S, x, y, x + w, y + h, mix(MUD, MUDL, .35), 14); group(S, x + .9, y + .98, ('1', '11', '111', '11', '1'), .105, .29); [group(S, x + u, y + .5, ('1', '11'), .1, .27) for u in (.22, 1.58)]; [hole(S, x + u, y + 1.62, .1) for u in (.2, .55, 1.25, 1.6)]
    cell('bark', 0, 2.9, 6, 1); S.poly([(-.2, 2.9), (6.2, 2.9), (6.2, 3.9), (-.2, 3.9)], rgb('#7E5430'), .004)
    for r in range(6):
        for k in range(-1, 21): a = k * .3 + (r % 2) * .15; b = 2.9 + r / 6 - .04; c = vary((rgb('#A87443'), rgb('#C49058'))[(k + r) % 2], .1); S.face([(a + .03, b + .05, .03), (a + .27, b + .05, .03), (a + .15, b + .24, .11)], c); S.face([(a + .03, b + .05, .03), (a + .15, b + .24, .11), (a + .15, b + .27, .01), (a, b + .08, .01)], mix(c, rgb('#7E5430'), .5)); S.face([(a + .27, b + .05, .03), (a + .3, b + .08, .01), (a + .15, b + .27, .01), (a + .15, b + .24, .11)], mix(c, rgb('#7E5430'), .5))
    x, y, w, h = cell('naj', 0, 4, 8, 1); mud(S, x, y, 8.2, y + h, MUD, 14); [S.tri(k * .5 + .25, y + .5, .2, .24, DARK, .012, .02) for k in range(16)]; [S.poly([(k * .5 + .25 - .15, y + .53), (k * .5 + .25, y + .19), (k * .5 + .25 + .15, y + .53)], MUDL, .018) for k in range(16)]; S.block(-.1, y + .62, 8.1, y + .69, MUDL, .06, .02)
    x, y, w, h = cell('mud', 0, 5.1, 8, .8); mud(S, x, y, 8.2, y + h, MUD, 14)
    x, y, w, h = cell('door', 0, 6, .72, 1); S.block(x, y, x + w, y + h, WOOD2, .05, .02)
    for j in range(5):
        a = y + .06 + j * .185; S.block(x + .06, a, x + w - .06, a + .165, (WOOD, mix(WOOD, RED, .35))[j % 2], .03, .012, .05)
        for k in range(3): b = x + .16 + k * .2; S.poly([(b - .07, a + .083), (b, a + .02), (b + .07, a + .083), (b, a + .146)], (YEL, CREAM, TEAL)[(j + k) % 3], .085)
    x, y, w, h = cell('rosh', .85, 6, 1.1, 1.1); S.block(x, y, x + w, y + h, WOOD2, .03, .02)   # روشان خشب مخرّم، يصبغه لون القطعة
    for i in range(3):
        for j in range(3): a, b = x + .05 + i * .345, y + .05 + j * .345; S.block(a, b, a + .31, b + .31, WOOD3, .04, .015, .03); [S.block(a + .03 + q * .058, b + .03, a + .065 + q * .058, b + .28, DARK, .02, .004, .07) for q in range(5)] if j != 1 else [S.poly([(a + .155 - u, b + .155), (a + .155, b + .155 - u), (a + .155 + u, b + .155), (a + .155, b + .155 + u)], c, z) for u, c, z in ((.13, DARK, .075), (.08, YEL, .08))]
    x, y, w, h = cell('kraft', 2.1, 6, 2.6, 1); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], KRA, .004); [S.poly([(x, y + v), (x + w, y + v + R.uniform(-.01, .01)), (x + w, y + v + .012), (x, y + v + .012)], c, .008) for v, c in ((R.uniform(0, h - .02), R.choice((mix(KRA, KRA2, .35), mix(KRA, KRA3, .5)))) for _ in range(26))]
    strata(S, *cell('rock', 4.8, 6, 3.1, 1), 5, (.74, .68, .7)); white(7.3, 1.4); return S
# ---------------------------------------------------------------- الملعب: سياجه وكراتينه وجسوره
def rim(L=3.1):   # قطعة من حافة الصينية بطول L على x: ألواح واقفة وعارضة وأعمدة. سطحها عند .42 وأسفلها −1.3، والداخل نحو −z
    P = Piece(); n = 6; [soft(P, -L / 2 + (k + .5) * L / n, -1.3, 0, L / n - .03, 1.62 + (.04 if k % 2 else 0), .34, (rgb('#D9A566'), rgb('#C99052'), rgb('#E3B679'))[k % 3], .04, 0) for k in range(n)]; soft(P, 0, .22, 0, L, .24, .46, rgb('#E9BF85'), .05, 0); [soft(P, 0, y, .2, L, .14, .08, rgb('#A9713F'), .02, 0) for y in (-.95, -.2)]
    f = lambda l, x: [Vector((x, y, z)) for y, z in ((-1.3, -.23 - l), (-1.3, .24 + l), (.46 + l, .24 + l), (.46 + l, -.23 - l))]; A, B = f(.07, -L / 2), f(.07, L / 2); [P.hull([G(v) for v in (A[k], B[k], B[(k + 1) % 4], A[(k + 1) % 4])]) for k in (1, 2, 3)]
    return P, 1
def post():   # عمود ركن السياج بكرة
    P = Piece(); soft(P, 0, -1.3, 0, .62, 2.0, .62, WOOD, .07, .06); soft(P, 0, .66, 0, .72, .12, .72, rgb('#E9BF85'), .04, .05); ell(P, 0, 1.0, 0, .26, .26, .26, RED, 8, 5, .055); return P, 1.3
def crate(): P = Piece(); kart(P, 1, 1, 1, TAPE, .05, 0, .06); return P, 1
def tun():   # نفق كرتون: فمه نحو −z، وسطحه وطيّاته بلون KEY. عرضه 2.7
    P = Piece(); w = 2.7; soft(P, 0, 0, .12, w, 1.52, w - .25, [KRA2, KRA, KRA], .08, .06, None, KEY, .6); P.q([G(v) for v in ((-1.12, .02, -1.125), (1.12, .02, -1.125), (1.12, 1.2, -1.125), (-1.12, 1.2, -1.125))][::-1], KEY, a=.2); P.q([G(v) for v in ((-.98, .02, -1.14), (.98, .02, -1.14), (.98, 1.08, -1.14), (-.98, 1.08, -1.14))][::-1], DARK, a=.2)
    for s in (-1, 1): soft(P, 0, 0, 0, .74, 1.28, .09, KRA3, .03, .05, MG(s * 1.55, .02, -1.42, s * .75)); soft(P, 0, .5, -.05, .5, .1, .03, KEY, .01, 0, MG(s * 1.55, .02, -1.42, s * .75))
    soft(P, 0, 0, 0, w * .92, .09, .64, KRA3, .03, .05, MG(0, 1.62, -1.42, 0, .55)); [soft(P, x, 1.505, .12, .14, .03, w - .3, CREAM, .01, 0) for x in (-1.12, 1.12)]; return P, 1.6
def bridge():   # جسر 1×1 يُمد: ألواح بالعرض وعوارض. سطحه عند 0
    P = Piece(); P.q([G(v) for v in ((-.5, 0, .5), (.5, 0, .5), (.5, 0, -.5), (-.5, 0, -.5))], W1, at_('wood', 0, 0, 1, 1), a=.2); S = Sh(); f = lambda y, l=0.: [Vector((q * (.5 + l), y, k * (.5 + l * .6))) for q, k in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; rings_(S, [f(-.22), f(-.003)], WOOD2); S.out(P); S = Sh(); rings_(S, [f(-.26, .025), f(0, .025)], W1); S.out(P, True); return P, 1
def brail(): P = Piece(); [soft(P, 0, -.05, z, .22, .56, .1, WOOD, .02, .04) for z in (-.44, 0, .44)]; soft(P, 0, .3, 0, .16, .13, 1.0, rgb('#C99052'), .03, .04); [ell(P, 0, .56, z, .1, .09, .045, RED, 6, 3, .0) for z in (-.44, 0, .44)]; return P, .6   # درابزين جسر بطول 1
def kwall(): P = Piece(); soft(P, 0, 0, 0, 1, 1, 1, [KRA2, KRA, KRA], .04, .04, None, KRA3); return P, 1   # جدار كرتون 1×1×1
def lid():   # سقف الكرتونة الطويلة 1×1: شريط وطيّتان
    P = Piece(); soft(P, 0, -.06, 0, 1, .15, 1, KRA3, .03, .03, None, KRA); P.q([G(v) for v in ((-.09, .1, .5), (.09, .1, .5), (.09, .1, -.5), (-.09, .1, -.5))], TAPE, a=.2); [P.q([G((s * x, .097, z)) for x, z in q][::s], DARK, a=.1) for s in (-1, 1) for q in (((.26, .2), (.34, .2), (.34, -.06), (.26, -.06)), ((.2, -.06), (.4, -.06), (.3, -.2)))]; return P, .2
def bump():   # حاجز مطّاط مخطط 1×.75×1 بلون KEY
    P = Piece(); soft(P, 0, 0, 0, 1, .75, 1, KEY, .12, .04); [soft(P, x, -.005, 0, .1, .765, 1.01, CREAM, .1, 0) for x in (-.3, 0, .3)]; return P, .75
def pebble(c=rgb('#C3C9CC'), moss=1):   # صخرة حصى مستديرة نصف قطرها 1
    P = Piece(); q = random.Random(4); n = 9; J = [q.uniform(.88, 1.1) for _ in range(n)]; f = lambda r, y, l=0.: [Vector(((r * J[k] + l) * math.cos(6.28319 * k / n), y, (r * J[k] + l) * math.sin(6.28319 * k / n))) for k in range(n)]; S = Sh(); rings_(S, [f(.92, 0), f(1.0, .3), f(.86, .72), f(.5, 1.0)], [mix(c, DARK, .22), c, mix(c, W1, .25)], lambda i, k: at_('rock', k * .1, .1 + i * .25, k * .1 + .12, .4 + i * .25) if i < 2 else None, 0, .8, (0, 0)); S.add(f(.5, 1.0), mix(c, W1, .4)); S.out(P); S = Sh(); rings_(S, [f(.92, 0, .08), f(1.0, .3, .08), f(.86, .74, .08), f(.5, 1.08, .05)], W1); S.out(P, True)
    [ell(P, .55 * math.cos(a), .84, .55 * math.sin(a), .2, .07, .16, G3, 6, 3, 0) for a in ((.6, 2.2) if moss else ())]; return P, 1
def bush(): P = Piece(); blob(P, 0, 0, .3, .85, .8, .46, 8, 4, 'leaf', W1, .1, .06, .45); blob(P, .5, .2, .34, .5, .46, .42, 7, 3, 'leaf', W1, .1, .055, .45); [ell(P, x, y, z, .12, .1, .12, c, 5, 3, .03) for x, y, z, c in ((.1, .74, .2, RED), (-.45, .6, .25, YEL), (.55, .7, .1, CREAM), (.3, .5, .6, rgb('#F49AB1')), (-.2, .55, .6, CREAM))]; return P, .8
def stand():   # مدرّج الجمهور 3.7×1.1×2.1: كرتون وخشب وقماش سدو
    P = Piece(); soft(P, 0, 0, 0, 3.7, 1.1, 2.1, [KRA2, KRA, KRA], .07, .06, None, KRA3); P.q([G(v) for v in ((-1.7, 1.112, .95), (1.7, 1.112, .95), (1.7, 1.112, .2), (-1.7, 1.112, .2))], RED, a=.3); [P.q([G(v) for v in ((x - .16, .3, 1.062), (x + .16, .3, 1.062), (x + .16, 1.0, 1.062), (x - .16, 1.0, 1.062))], c, a=.2) for x, c in ((-1.3, RED), (-.65, CREAM), (0, YEL), (.65, CREAM), (1.3, RED))]; return P, 1.1
# ---------------------------------------------------------------- الأماكن
def hut():   # بيت طين 3.2×2.6×2.6 للخلفية
    P = Piece(); w, d, h = 3.2, 2.6, 2.4; clad(P, 0, 0, 0, w, d, 1.4, 'mud', .3, 1, W1, 0, .98); clad(P, 0, 0, 1.4, w * .98, d * .98, 1.0, 'naj', .25, 1, W1, 0, .99, mix(MUD2, MUDD, .2)); e = lambda zz, l: [Vector((u * (w / 2 + l), v * (d / 2 + l), zz)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(0, .08), e(2.42, .06)], ink=1); a, b = w / 2 - .12, d / 2 - .12
    for x0, y0, x1, y1, n in ((-a, -b, a, -b, 7), (a, b, -a, b, 7), (a, -b, a, b, 5), (-a, b, -a, -b, 5)): crenel(P, x0, y0, x1, y1, 2.38, n, MUDL, .32)
    plate(P, side(0, -d / 2, 0, 0), .8, 1.3, 'door', .07, .02); [plate(P, side(x, -d / 2 + .01, 1.0, 0), .3, .34, 'white', .04, .02) for x in ()]; [beam(P, (x, -b, 2.2), (x, -b - .42, 2.14), .06, WOOD3, .035, 1, .5) for x in (-1.1, -.4, .4, 1.1)]; return P, 2.9
def burj():   # برج ركن نجدي نصف قطره 1 وارتفاعه 3: يُمد على مقاس برج اللعبة
    P = Piece(); n = 12; cu = lambda i, k: at_('naj' if i == 1 else 'mud', (k * .5 % 6) / 8, 0, (k * .5 % 6 + .5) / 8, 1) if i < 2 else None; turn(P, MG(), [(1.0, 0), (.93, 1.5), (.87, 2.5), (.93, 2.56), (.93, 2.7), (.7, 2.72), (.7, 2.5)], [W1, W1, MUDL, MUDL, MUDL, MUD2], n, .07, cu, 0, 1., [(1.0, 0), (.87, 2.5), (.95, 2.7)]); [P.box(T(.8 * math.cos(a), .8 * math.sin(a), 2.66, a), .3, .34, .42, MUDL, .15, .045) for a in (6.28319 * k / 7 for k in range(7))]; return P, 3.1
def jed():   # بيت من جدة التاريخية 1×1 بارتفاع 2.7: رواشين بلون KEY وعقد باب
    P = Piece(); W, H, D = 2.6, 2.7, 2.2; soft(P, 0, 0, 0, W, H, D, [mix(PLA, DARK, .08), PLA, PLA], .05, .06, None, mix(PLA, KRA, .25)); soft(P, 0, H - .06, 0, W + .16, .16, D + .16, PLA, .04, .05); soft(P, 0, H + .02, 0, W - .3, .1, D - .3, mix(PLA, KRA, .42), .03, 0); soft(P, -.62, H + .1, -.42, .9, .42, .8, PLA, .04, .045); [soft(P, x, H + .08, D / 2 - .02, .2, .2, .16, PLA, .02, .03) for x in (-1.05, -.35, .35, 1.05)]; soft(P, .6, H + .1, .1, .8, .07, .6, KEY, .02, .03)
    for (x, z, ry, l) in ((0, D / 2, 0, W), (W / 2, 0, math.pi / 2, D), (-W / 2, 0, -math.pi / 2, D), (0, -D / 2, math.pi, W)):
        M = MG(x, 0, z, ry)
        for u in (-l * .24, l * .24): soft(P, u, 1.2, .1, l * .36, 1.0, .26, KEY, .03, .045, M); panel(P, 'rosh', u, 1.26, .235, l * .32, .86, M, a=.3); soft(P, u, 2.2, .13, l * .42, .09, .36, KEY2, .02, .035, M); soft(P, u, 1.1, .12, l * .4, .09, .32, KEY2, .02, .035, M)
        if ry == 0: panel(P, 'door', 0, 0, .03, .62, 1.0, M, a=.3); soft(P, 0, 1.0, .04, .8, .1, .1, KEY, .02, .03, M)
    return P, 3
# ---------------------------------------------------------------- الدرج والماء
def step():   # درجة خشب بعرض 1: قائمتها .62 ونائمتها .82، وسطحها عند 0. حافتها فاتحة ليُقرأ كل درج
    P = Piece(); r, d = .62, .82; P.q([G(v) for v in ((-.5, 0, d / 2), (.5, 0, d / 2), (.5, 0, -d / 2), (-.5, 0, -d / 2))], W1, at_('wood', 0, .4, .8, 1), a=.25); P.q([G(v) for v in ((-.5, -r - .1, d / 2), (.5, -r - .1, d / 2), (.5, 0, d / 2), (-.5, 0, d / 2))], (.8, .72, .68), at_('wood', 0, 0, .8, .4), a=.35); soft(P, 0, -.1, d / 2 + .0, 1.0, .105, .1, rgb('#F2D29A'), .02, 0, None, None, .1); P.q([G(v) for v in ((-.5, -.17, d / 2 + .02), (.5, -.17, d / 2 + .02), (.5, -.1, d / 2 + .02), (-.5, -.1, d / 2 + .02))], None); [P.q([G(v) for v in ((x - .015, .008, d / 2 - .06), (x + .015, .008, d / 2 - .06), (x + .015, .008, d / 2 - .1), (x - .015, .008, d / 2 - .1))], WOOD2, a=.1) for x in (-.42, .42)]
    return P, 1
def dock():   # رصيف عائم: ألواح على براميل، وحبل نجاة وعمود
    P = Piece(); soft(P, 0, -.05, 0, 3.4, .2, 2.4, WOOD, .04, .06); P.q([G(v) for v in ((-1.68, .16, 1.18), (1.68, .16, 1.18), (1.68, .16, -1.18), (-1.68, .16, -1.18))], W1, at_('wood', 0, 0, 1, 1), a=.5); [turn(P, MG(x, -.28, 0) @ Matrix.Rotation(math.pi / 2, 4, 'X'), [(.3, -1.25), (.34, -.6), (.34, .6), (.3, 1.25)], rgb('#3E8FC4'), 10, .05, None, 1) for x in (-1.1, 1.1)]
    for x in (-1.5, 1.5): tube(P, [(x, -.4, 1.0), (x, 1.15, 1.0)], .1, WOOD2, 6, .04); ell(P, x, 1.2, 1.0, .13, .11, .13, RED, 6, 4, .035)
    ring = [(.36 * math.cos(a), .62 + .36 * math.sin(a), 1.13) for a in (6.28319 * k / 12 for k in range(13))]; [tube(P, [(-.0 + p[0], p[1], p[2]) for p in ring[k * 3:k * 3 + 4]], .1, (RED, CREAM)[k % 2], 6, .035) for k in range(4)]; tube(P, [(-1.5, .95, 1.0), (-.7, .75, 1.05), (0, .98, 1.08), (.7, .75, 1.05), (1.5, .95, 1.0)], .035, CREAM, 4, .025); return P, 1.4
def bkart():   # قارب كرتون بشراع ورق، مقدمته نحو +x
    P = Piece(); q = [(-1.1, .62), (-1.2, 0), (1.0, 0), (1.5, .7), (1.1, .62)]; prism(P, [(-1.15, .6), (-1.05, .0), (.95, .0), (1.45, .72), (1.05, .6)], -.55, .55, KRA, .05, .055, axis='z'); soft(P, -.05, .56, 0, 1.8, .06, .82, KRA2, .02, 0); [soft(P, -.1, .3, s * .56, 1.4, .14, .02, RED, .01, 0) for s in (-1, 1)]; tube(P, [(.1, .5, 0), (.1, 2.1, 0)], .05, WOOD2, 6, .035)
    v = [Vector(p) for p in ((.18, 1.98, 0), (.18, .82, 0), (-.95, .82, .0))]; m = [Vector(p) for p in ((.0, 1.4, .18), (-.35, .82, .2))]; f = [v[0], m[0], v[1]], [v[0], v[2], m[0]], [m[0], v[2], v[1]]; [(P.q([G(k) for k in t], CREAM, None, 0, .2), P.q([G(k - Vector((0, 0, .02))) for k in t[::-1]], rgb('#F3DDB0'), None, 0, .2)) for t in f]; o = [G(Vector(p)) for p in ((.26, 2.12, -.03), (.26, .74, -.03), (-1.12, .74, -.03))]; P.hull(o); P.hull(o[::-1]); soft(P, .1, 2.08, 0, .14, .1, .14, RED, .03, .025); return P, 2.2
def duck():   # بطة مطاط بلا ملامح، تسبح نحو +x
    P = Piece(); ell(P, 0, .3, 0, .62, .38, .46, YEL, 9, 5, .055); tube(P, [(-.45, .42, 0), (-.72, .7, 0)], .2, YEL, 6, .045, None, .05); ell(P, .42, .92, 0, .36, .34, .34, YEL, 8, 5, .05); prism(P, [(.7, .8), (1.02, .84), (1.02, .92), (.7, .98)], -.16, .16, rgb('#F08A3C'), .03, .035, axis='z'); [ell(P, -.08, .42, s * .4, .34, .2, .09, mix(YEL, rgb('#F08A3C'), .3), 7, 3, .03) for s in (-1, 1)]; return P, 1.3
def edge(L=4.):   # حافة الحوض: جدار حجر وطبقة علوية بطول 4 على x. واجهتها نحو +z وسطحها عند 0
    P = Piece(); P.q([G(v) for v in ((-L / 2, -1.2, 0), (L / 2, -1.2, 0), (L / 2, -.14, 0), (-L / 2, -.14, 0))], W1, at_('peb', 0, 0, 1, 1), a=.5); f = lambda l: [(-.16 - l, .24 + l), (.06 + l, .24 + l), (.12 + l, -.5 - l), (-.16 - l, -.5 - l)]; M = 4
    for k in range(M): soft(P, -L / 2 + (k + .5) * L / M, -.16, -.2, L / M - .04, .24, .62, vary(rgb('#DCD5C6'), .05), .06, 0)
    A, B = [[Vector((x, y, z)) for y, z in ((-.18, .17), (.14, .17), (.14, -.58))] for x in (-L / 2, L / 2)]; [P.hull([G(v) for v in (A[k], B[k], B[k + 1], A[k + 1])]) for k in (0, 1)]; return P, 1
def slab():   # بلاطة طافية 1×1×.55 مركزها 0: حجر مشطوف وحافة زرقاء
    P = Piece(); soft(P, 0, -.275, 0, 1, .55, 1, [rgb('#A8875C'), rgb('#E9CF9F'), rgb('#F3E2BC')], .05, .036, None, rgb('#F6E8C6')); [soft(P, 0, -.12, s * .5, .9, .12, .01, TEAL, .004, 0) for s in (-1, 1)]; [soft(P, s * .5, -.12, 0, .01, .12, .9, TEAL, .004, 0) for s in (-1, 1)]; return P, 1
def lily():   # ورق زنبق وزهرة
    P = Piece()
    for x, z, r, a in ((0, 0, .5, .4), (.72, .3, .34, 2.2), (.1, .78, .28, 4)): p = [Vector((x + r * math.cos(b), .05, z + r * math.sin(b))) for b in (a + 5.5 * k / 9 for k in range(10))] + [Vector((x, .05, z))]; P.q([G(v) for v in p[::-1]], G3, a=.2); P.q([G(Vector((x + (v.x - x) * 1.13, .035, z + (v.z - z) * 1.13))) for v in p[::-1]], None)
    [P.q([G(v) for v in (Vector((.05, .06, 0)), Vector((.05 + .2 * math.cos(a - .4), .16, .2 * math.sin(a - .4))), Vector((.05 + .3 * math.cos(a), .24, .3 * math.sin(a))), Vector((.05 + .2 * math.cos(a + .4), .16, .2 * math.sin(a + .4))))][::-1], rgb('#F49AB1') if k % 2 else rgb('#FBC5D2'), a=.2) for k, a in enumerate(6.28319 * j / 7 for j in range(7))]; ell(P, .05, .14, 0, .08, .07, .08, YEL, 6, 3, 0); return P, .3
def reeds():   # قصب على حافة الحوض
    P = Piece(); q = random.Random(7)
    for j in range(9): a = j * 2.4; x, z = .28 * math.cos(a), .2 * math.sin(a); h = q.uniform(1.0, 1.7); blade(P, x, -z, a, h, .06, .3, G2, G3); j % 3 == 0 and (tube(P, [(x, 0, z), (x + .04, h * .95, z)], .025, G2, 4, 0), tube(P, [(x + .04, h * .72, z), (x + .05, h * 1.02, z)], .075, WOOD2, 6, .03))
    return P, 1.6
def fish():   # سمكة مسطّحة تحت الماء بلا ملامح، نحو +x وبلون KEY
    P = Piece(); p = [(-.42, 0), (-.18, .2), (.2, .24), (.55, .1), (.62, 0), (.55, -.1), (.2, -.24), (-.18, -.2)]; P.q([G((x, .0, z)) for x, z in p], KEY, a=0); [P.q([G((x, .004, z)) for x, z in q], CREAM, a=0) for q in (((-.05, .2), (.12, .22), (.12, -.22), (-.05, -.2)),)]; [P.q([G((x, 0, s * z)) for x, z in ((-.36, 0), (-.8, .28), (-.66, 0))][::s], KEY, a=0) for s in (-1, 1)]; q = [(-.5, 0), (-.2, .28), (.2, .32), (.6, .16), (.72, 0), (.6, -.16), (.2, -.32), (-.2, -.28)]; P.q([G((x, -.012, z)) for x, z in q], None); P.q([G((x, -.012, z)) for x, z in ((-.3, .1), (-.92, .4), (-.76, 0), (-.92, -.4), (-.3, -.1))], None); return P, .1
def pieces():
    slim(56); R.seed(2); bake('rim', *rim(), .4, False, .6); bake('post', *post(), .4, False, .6); bake('crate', *crate(), .4, False, .5); bake('tun', *tun(), .5, True, .7); bake('bridge', *bridge(), .3, False, .3); bake('brail', *brail(), .3, False, .5); bake('kwall', *kwall(), .4, False, .4); bake('lid', *lid(), .3, False, .3); bake('bump', *bump(), .4, False, .5); bake('rock', *pebble(), .6, True, .8); bake('rock2', *pebble(rgb('#DDA674'), 0), .6, True, .8); R.seed(4); bake('bush', *bush(), .4, True, .8); bake('stand', *stand(), .4, False, .6)
    bake('gtow', *gtower(), 1.2, True, .7); bake('hut', *hut(), 1, True, .8); bake('burj', *burj(), .9, True, .8); bake('jed', *jed(), .6, True, .7); R.seed(8); bake('mud', *mudwall(1), .9, True, .8)
    bake('step', *step(), .3, False, .3); bake('dock', *dock(), .5, False, .7); bake('boat', *bkart(), .4, False, .6); bake('duck', *duck(), .4, False, .6); bake('edge', *edge(), .4, False, .5); bake('slab', *slab(), .3, False, .4); bake('lily', *lily(), .2, False, .2); bake('reeds', *reeds(), .4, False, .4); bake('fish', *fish(), .2, False, 0)
    R.seed(3); bake('palm', *palm(0, 4.4), 1.2, True, .8); R.seed(9); bake('tree', *tree(), 1.0, True, .8); R.seed(8); bake('flo', *flower(CREAM, YEL), .3); bake('flo2', *flower(rgb('#F49AB1'), rgb('#F0604A')), .3)
if __name__ == '__main__': run('golf', sheet, pieces)
