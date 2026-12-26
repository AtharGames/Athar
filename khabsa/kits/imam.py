# سكن أعضاء هيئة التدريس بجامعة الإمام، لخريطتي «حبشة» و«ثلج مويه». الناتج imam.bin تقرؤه worlds/kit.js
#   python3 khabsa/kits/imam.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# الهيئة العامة كما في القطع السابقة المبنية على الصور: عمارات خوخية متدرّجة الكتل بنوافذ ضيقة مقوّسة وإطار أبيض، وفلل بيج بدورين وخزان، وسكن قديم طويل بمكيّفات شباك، وأعمدة إنارة بكرتين.
# والتقدير: ترتيب النوافذ، وتفاصيل الأسطح والمداخل. أرقام العمارات تُرسم في اللعبة (O.nums)، والجوامع تبقى في worlds/imam.js كما هي.
from forge import *
from dilam import dune
PE, PE2, PE3 = rgb('#DDB48E'), rgb('#E8C6A2'), rgb('#C79C76'); BE, BE2, BE3 = rgb('#E6CFA6'), rgb('#F0DFBD'), rgb('#CDB082'); WHT = rgb('#FBF6EA'); GL, GL2 = rgb('#3F6478'), rgb('#7FB0C4'); BLK = rgb('#2F2C2B'); GRY = rgb('#B9C2C6'); OLD, OLD2, OLD3 = rgb('#D9BE92'), rgb('#C6A273'), rgb('#F3E7CC')

def plas(S, x0, y0, x1, y1, c, n=20):   # لياسة ناعمة ببقع خفيفة
    S.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, .01)
    for _ in range(int(n * (x1 - x0) * (y1 - y0))): x, y = R.uniform(x0, x1), R.uniform(y0, y1); q = R.uniform(.06, .2); S.poly([(min(x1, max(x0, x + q * 1.6 * R.uniform(.7, 1.3) * math.cos(6.28319 * k / 8))), min(y1, max(y0, y + q * R.uniform(.7, 1.3) * math.sin(6.28319 * k / 8)))) for k in range(8)], vary(c, .018), .011 + R.random() * .003)
def slim(S, x, y, w, h):   # نافذة ضيقة بقوس وإطار أبيض وزجاج
    arc = lambda r, z: [(x - r, y + h), (x - r, y + r)] + [(x - r * math.cos(math.pi * k / 7), y + w / 2 - r * math.sin(math.pi * k / 7)) for k in range(8)] + [(x + r, y + h)]; F = lambda r, d, z: [(x - r, y + h + d)] + [(x - r * math.cos(math.pi * k / 8), y + w / 2 - r * math.sin(math.pi * k / 8)) for k in range(9)] + [(x + r, y + h + d)]
    S.face([(*p, .05) for p in F(w / 2 + .05, .05, 0)], WHT); o, i = F(w / 2 + .075, .075, 0), F(w / 2 + .05, .05, 0); [S.face([(*o[k], .0), (*o[k + 1], .0), (*i[k + 1], .05), (*i[k], .05)], mix(WHT, PE3, .4)) for k in range(len(o) - 1)]
    S.poly(F(w / 2, 0, 0), GL, .052); S.poly([(x - w * .3, y + h * .3), (x - w * .05, y + h * .2), (x - w * .05, y + h * .62), (x - w * .3, y + h * .72)], GL2, .054); S.block(x - .012, y + .04, x + .012, y + h, WHT, .015, .004, .053); S.block(x - w / 2, y + h * .55 - .012, x + w / 2, y + h * .55 + .012, WHT, .015, .004, .053); S.block(x - w / 2 - .09, y + h + .05, x + w / 2 + .09, y + h + .1, WHT, .09, .02)
def wide(S, x, y, w, h, n=2):   # نافذة فيلا عريضة
    S.block(x - w / 2 - .06, y - .06, x + w / 2 + .06, y + h + .06, WHT, .06, .02); S.poly([(x - w / 2, y), (x + w / 2, y), (x + w / 2, y + h), (x - w / 2, y + h)], GL, .062); [S.poly([(a, y + h * .75), (a + w / n * .5, y + h * .1), (a + w / n * .75, y + h * .1), (a + w / n * .25, y + h * .75)], GL2, .064) for a in (x - w / 2 + k * w / n + .03 for k in range(n))]; [S.block(x - w / 2 + k * w / n - .014, y, x - w / 2 + k * w / n + .014, y + h, WHT, .02, .005, .063) for k in range(1, n)]; S.block(x - w / 2 - .1, y + h + .05, x + w / 2 + .1, y + h + .11, BE3, .1, .02)
def acwin(S, x, y):   # نافذة قديمة تحتها مكيّف شباك
    wide(S, x, y, .42, .3); S.block(x - .19, y + .42, x + .19, y + .66, rgb('#E9E4D8'), .14, .02); [S.poly([(x - .14, y + .46 + k * .045), (x + .06, y + .46 + k * .045), (x + .06, y + .478 + k * .045), (x - .14, y + .478 + k * .045)], rgb('#8F897C'), .142) for k in range(4)]; S.poly([(x + .1, y + .48), (x + .15, y + .48), (x + .15, y + .6), (x + .1, y + .6)], rgb('#8F897C'), .142)
def sheet():
    S = Sheet(); S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], PE, 0)
    # واجهات العمارة: ستة أدوار. 1 متر = 0.62 وحدة
    for n, x, w, c, cols in (('fa', 0, 2.2, PE2, 4), ('fb', 2.3, .8, PE, 1), ('fc', 3.2, 1.2, PE, 2)):
        cell(n, x, 0, w, 4.4); plas(S, x - .04, 0, x + w + .04, 4.4, c)
        for r in range(6):
            y = .22 + r * .69; [slim(S, x + (k + .5) * w / cols, y, .23, .4) for k in range(cols) if not (n == 'fa' and r == 5 and k in (1, 2))]; S.block(x - .05, y + .555, x + w + .05, y + .59, mix(c, PE3, .5), .03, .01)
        S.block(x - .05, 0, x + w + .05, .07, PE3, .06, .02)
    # واجهات الفيلا والسكن القديم
    cell('va', 4.5, 0, 3.4, 1.3); plas(S, 4.46, 0, 7.94, 1.3, BE); [wide(S, 4.5 + a, .42, .56, .44) for a in (.5, 1.35)]; [wide(S, 4.5 + a, .42, .34, .44, 1) for a in (3.0,)]; [S.block(4.46 + k * .29, 1.12 + r * .09, 4.46 + k * .29 + .28, 1.12 + r * .09 + .082, vary(BE3, .06), .04, .012) for k in range(12) for r in range(2)]
    cell('vb', 4.5, 1.4, 3.4, 1.1); plas(S, 4.46, 1.4, 7.94, 2.5, BE2); [wide(S, 4.5 + a, 1.72, .5, .46) for a in (.55, 1.7, 2.85)]; S.block(4.46, 2.3, 7.94, 2.35, BE3, .03, .01)
    cell('oa', 0, 4.5, 6.6, 1.0); plas(S, 0, 4.5, 6.6, 5.5, OLD); [acwin(S, .55 + k * .92, 4.66) for k in range(7)]; S.block(0, 5.42, 6.6, 5.5, OLD3, .07, .02)
    cell('ob', 6.7, 2.6, 1.2, 2.8); plas(S, 6.68, 2.6, 7.94, 5.4, OLD2); [S.block(7.02, 2.75 + r * .85, 7.58, 2.75 + r * .85 + .5, OLD3, .05, .02) for r in range(2)]; [S.block(7.06 + k * .125, 2.79 + r * .85, 7.06 + k * .125 + .1, 2.79 + r * .85 + .42, GL, .03, .01, .05) for r in range(2) for k in range(4)]
    S.block(6.98, 4.5, 7.62, 5.42, OLD3, .05, .02); S.block(7.05, 4.58, 7.29, 5.42, rgb('#5F7A6A'), .04, .012, .05); S.block(7.31, 4.58, 7.55, 5.42, rgb('#5F7A6A'), .04, .012, .05); [S.poly([(a, 4.7), (a + .12, 4.7), (a + .12, 5.0), (a, 5.0)], GL2, .093) for a in (7.11, 7.37)]
    # باب خشب وبلاط وسور، وعشب صناعي للشبك
    x, y, w, h = cell('dr', 0, 5.6, 1, 1.4); S.block(x, y, x + w, y + h, WHT, .05, .02); [S.block(x + .08 + k * .43, y + .08, x + .49 + k * .43, y + h, rgb('#7A5134'), .05, .015, .05) for k in range(2)]; [S.block(x + .14 + k * .43, y + .16 + r * .42, x + .43 + k * .43, y + .5 + r * .42, rgb('#94663F'), .03, .02, .1) for k in range(2) for r in range(3)]; [S.block(a, y + .72, a + .03, y + .9, YEL, .04, .008, .12) for a in (x + .45, x + .53)]
    cell('sw', 1.1, 5.6, 4, .6); plas(S, 1.1, 5.6, 5.2, 6.2, BE); [S.block(1.1 + k * 1.0 + .06, 5.72, 1.1 + k * 1.0 + .94, 6.04, mix(BE, BE2, .7), .025, .02) for k in range(4)]; S.block(1.05, 6.12, 5.15, 6.2, BE3, .05, .02)
    cell('bk', 1.1, 6.3, 4, .5); [S.block(1.0 + k * .3 + (r % 2) * .15, 6.3 + r * .125 + .008, 1.0 + k * .3 + (r % 2) * .15 + .285, 6.3 + (r + 1) * .125 - .008, vary((rgb('#D9BC93'), rgb('#CDAE84'))[(k + r) % 2], .05), .04, .012) for k in range(-1, 15) for r in range(4)]
    cell('soil', 5.3, 5.6, 1.3, .8); S.poly([(5.25, 5.55), (6.65, 5.55), (6.65, 6.45), (5.25, 6.45)], rgb('#6E4A2C'), .02); [S.block(u, v, u + .1, v + .07, vary(rgb('#8A6238'), .15), .04, .02, .02, .02) for u, v in ((R.uniform(5.3, 6.5), R.uniform(5.6, 6.3)) for _ in range(70))]
    x, y, w, h = cell('white', 7.2, 6.6, .4, .4); S.poly([(x - .3, y - .3), (x + w + .3, y - .3), (x + w + .3, y + h + .3), (x - .3, y + h + .3)], W1, .3); return S

def shell(P, x, y, z, w, d, h, cells, tc, ink=.07, cap=BE3, ch=.2, lip=.1):   # كتلة مبنى: (أمام، يمين، خلف، يسار) من خانات الواجهات، وفوقها إفريز
    a, b = w / 2, d / 2; A = [Vector((x + u * a, y + v * b, z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; up = Vector((0, 0, h))
    for k in range(4): p = [A[k], A[(k + 1) % 4], A[(k + 1) % 4] + up, A[k] + up]; c = cells[k]; P.q(p, W1 if c else tc, uv(c) if c else None, a=.35)
    P.q([v + up for v in A], tc); e = lambda q, zz: [Vector((x + u * (a + q), y + v * (b + q), z + zz)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    if cap: P.box(T(x, y, z + h - ch * .5), w + lip, d + lip, ch, cap)
    if ink: E = [e(ink, 0), e(ink, h - ch * .5), e(ink + lip / 2, h - ch * .5), e(ink + lip / 2, h + ch * .5 + ink)] if cap else [e(ink, 0), e(ink, h + ink)]; P.rings(E, ink=1); P.hull(E[-1])
def vat(P, x, y, z, r, h, c=WHT, far=0): lathe(P, x, y, z, [(r, 0), (r, h * .8), (r * .8, h), (r * .3, h * 1.04)], c, 6 if far else 10, .045, c)
def flat(far=0):   # عمارة 5.6×3.2×7.2: كتلة وسطى أبرز وجناحان، والمدخلان على الوجهين
    P = Piece(); w, d, h = 5.6, 3.2, 7.2; k = w * .62; e = d * .58; hw = h * .92; s = (w + k) / 4; g = (w - k) / 2
    for q in (-1, 1): shell(P, q * s, 0, 0, g, e, hw, ('fb', 'fc' if q > 0 else None, 'fb', 'fc' if q < 0 else None), PE, .07, PE3, .16, .08)
    shell(P, 0, 0, 0, k, d, h, ('fa', None, 'fa', None), PE2, .07, PE3, .2, .08)
    if far: vat(P, -s, .3, hw, .34, .6, WHT, 1); P.box(T(s, .2, hw), .8, .9, .55, PE, 1, .05); return P, h
    for q in (0, 2): f = 1 if q == 0 else -1; plate(P, side(0, -f * d / 2, 0, q), .95, 1.15, 'dr', .05, .02); P.box(T(0, -f * (d / 2 + .02), 1.2), 1.35, .3, .1, WHT, 1, .035); P.box(T(0, -f * (d / 2 + .1), 0), 1.3, .34, .08, BE2)
    for a, b, x, y in ((k, .1, 0, -d / 2 + .05), (k, .1, 0, d / 2 - .05), (.1, d, -k / 2 + .05, 0), (.1, d, k / 2 - .05, 0)): P.box(T(x, y, h + .08), a, b, .26, PE2)
    vat(P, -s, .42, hw + .05, .34, .62); vat(P, -s - .1, -.42, hw + .05, .25, .45); P.box(T(s, .35, hw + .05), .82, .95, .72, PE, 1, .05); P.box(T(s, .35, hw + .77), .95, 1.08, .1, PE3, 1, .045); [(P.box(T(s + x, -.5, hw + .05), .36, .28, .28, GRY, 1, .035), P.box(T(s + x, -.51, hw + .33), .22, .18, .03, BLK)) for x in (-.24, .22)]
    [P.box(T(q * (s + .02), f * (e / 2 + .04), 1.6 + r * 1.13), .34, .16, .24, rgb('#E9E4D8'), 1, .025) for q, f, r in ((-1, -1, 0), (1, -1, 3), (-1, 1, 4), (1, 1, 1))]
    beam(P, (s, .6, hw + .8), (s, .6, hw + 1.6), .025, BLK, 0); return P, h
def villa(far=0):   # فيلا 6.6×4.6×4.9 بدورين وسطح
    P = Piece(); shell(P, 0, 0, 0, 6.6, 4.6, 2.6, ('va',) * 4, BE, .075, BE3, .2, .16); shell(P, -.9, .15, 2.6, 4.7, 4.2, 2.2, ('vb',) * 4, BE2, .075, BE3, .22, .16)
    if far: P.box(T(2.3, .2, 3.6), 1.7, 3, .1, rgb('#B5453B'), 1, .06, None, True); vat(P, .3, .9, 4.9, .5, .8, WHT, 1); P.box(T(-2.2, 1, 4.9), 1.5, 1.5, .8, BE, 1, .06); return P, 4.9
    P.box(T(1.6, -2.32, 0), 1.6, .5, .1, BE2, 1, .04); plate(P, side(1.6, -2.3, .05, 0), 1.05, 1.8, 'dr', .07, .02); [lathe(P, 1.6 + q * .85, -2.95, 0, [(.13, 0), (.1, .12), (.1, 1.95), (.14, 2.05)], WHT, 8, .035, WHT) for q in (-1, 1)]; P.box(T(1.6, -2.65, 2.05), 2.1, .95, .16, WHT, 1, .05)
    P.box(T(2.3, .2, 3.58), 1.75, 3.1, .1, rgb('#B5453B'), 1, .06, None, True); [P.box(T(2.3, -1.2 + k * .56, 3.68), 1.75, .1, .03, rgb('#D26A5C')) for k in range(6)]; [P.box(T(3.02, y, 2.7), .11, .11, .9, rgb('#8A5A33'), 1, .03) for y in (-1.2, 1.6)]
    for a, b, x, y in ((1.75, .09, 2.3, -2.2), (.09, 4.3, 3.2, 0), (1.75, .09, 2.3, 2.2)): P.box(T(x, y, 2.7), a, b, .42, BE2)
    P.box(T(-2.2, 1, 4.9), 1.5, 1.5, .95, BE, 1, .06); P.box(T(-2.2, 1, 5.85), 1.65, 1.65, .1, BE3, 1, .05); vat(P, .3, .9, 4.9, .5, .85); [P.box(T(x, -.9, 4.9), .55, .4, .42, GRY, 1, .04) for x in (-1.2, -.3)]
    beam(P, (.75, -.55, 4.85), (.75, -.6, 5.3), .035, BLK, 0)
    for k in range(9): a, b = 6.28319 * k / 9, 6.28319 * (k + 1) / 9; M = T(.75, -.6, 5.35, -.6, .9); P.q([M @ Vector(v) for v in ((0, 0, -.1), (.36 * math.cos(a), .36 * math.sin(a), .04), (.36 * math.cos(b), .36 * math.sin(b), .04))], WHT); P.q([M @ Vector(v) for v in ((0, 0, -.12), (.4 * math.cos(b), .4 * math.sin(b), .03), (.4 * math.cos(a), .4 * math.sin(a), .03))], None)
    return P, 4.9
def block(far=0):   # عمارة السكن القديم 12×5.2×6.4: ثلاثة أدوار ومدخلان بارزان
    P = Piece(); w, d = 12, 4.6
    for r in range(3):
        z = r * 1.93; A = [Vector((u * w / 2, v * d / 2, z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; up = Vector((0, 0, 1.93))
        for k in range(4): p = [A[k], A[(k + 1) % 4], A[(k + 1) % 4] + up, A[k] + up]; P.q(p, W1, uv('oa') if k % 2 == 0 else uv('oa', .03, 0, .42, 1), a=.35)
    P.q([Vector((u * w / 2, v * d / 2, 5.79)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))], OLD3); e = lambda q, z: [Vector((u * (w / 2 + q), v * (d / 2 + q), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.box(T(0, 0, 5.75), 12.2, 4.8, .24, OLD3); P.rings([e(.075, 0), e(.075, 5.7), e(.17, 5.7), e(.17, 6.06)], ink=1); P.hull(e(.17, 6.06))
    for x in (-3.2, 3.2):
        shell(P, x, 0, 0, 1.7, 5.2, 6.3, ('ob', None, 'ob', None), OLD2, .07, OLD3, .16, .1)
        for f in (-1, 1): far or (P.box(T(x, f * 2.85, 1.92), 1.55, .62, .13, WHT, 1, .04), P.box(T(x, f * 2.7, 0), 1.3, .4, .1, OLD3))
    [vat(P, x, .8, 5.95, .42, .75, (WHT, rgb('#C9D6DC'))[k % 2], far) for k, x in enumerate((-5, 0, 5.1))]
    if not far:
        for a, b, x, y in ((12, .1, 0, -2.3), (12, .1, 0, 2.3), (.1, 4.6, -5.95, 0), (.1, 4.6, 5.95, 0)): P.box(T(x, y, 5.95), a, b, .22, OLD)
        [P.box(T(x, y, 5.95), .6, .42, .38, GRY, 1, .04) for x, y in ((-1.4, -.8), (1.5, -.8), (4.3, -.9), (-4.4, -1))]; [beam(P, (x, 1.7, 5.95), (x, 1.7, 7.3), .03, BLK, 0) for x in (-1.2, 1.3)]; [beam(P, (x - .3, 1.7, z), (x + .3, 1.7, z), .02, BLK, 0) for x in (-1.2, 1.3) for z in (7.0, 7.2)]
    return P, 6.4
def ywall():   # وحدة سور فيلا بطول مترين
    P = Piece(); clad(P, 0, 0, 0, 2.0, .28, 1.38, 'sw', 0, 1, a=.45); P.box(T(0, 0, 1.36), 2.02, .42, .14, BE3); e = lambda y, z: [Vector((-1.01, y, z)), Vector((1.01, y, z))]; f = [e(-.21, 0), e(-.21, 1.32), e(-.27, 1.36), e(-.27, 1.57), e(.27, 1.57), e(.27, 1.36), e(.21, 1.32), e(.21, 0)]; [P.hull([a[0], a[1], b[1], b[0]]) for a, b in zip(f, f[1:])]; return P, 1.5
def yend():   # عمود زوايا سور الفيلا وبوابته
    P = Piece(); P.box(T(0, 0, 0), .4, .4, 1.5, BE2, 1, .06, a=.5); P.box(T(0, 0, 1.48), .5, .5, .12, BE3, .8, .05); return P, 1.6
def edge(far=0):   # سور السكن: وحدة 5 أمتار بأعمدة وشبك حديد
    P = Piece(); clad(P, 0, 0, 0, 5.05, .36, 1.05, 'sw', 0, .75, a=.45); P.box(T(0, 0, 1.03), 5.07, .48, .12, BE3, 1, .06); [(P.box(T(x, 0, 0), .56, .56, 1.95, BE2, 1, .06), P.box(T(x, 0, 1.93), .7, .7, .14, BE3, .8, .05)) for x in (-2.5,)]
    if far: P.box(T(.2, 0, 1.68), 4.8, .06, .06, BLK); return P, 2
    [P.box(T(.05, 0, z), 4.95, .06, .06, BLK) for z in (1.25, 1.72)]; [P.box(T(-1.95 + k * .56, 0, 1.12), .05, .05, .78, BLK) for k in range(8)]; return P, 2
def lamp(far=0):   # عمود إنارة أسود بكرتين مضيئتين
    P = Piece(); n = 5 if far else 8; lathe(P, 0, 0, 0, [(.24, 0), (.2, .16), (.11, .26), (.085, 3.55), (.12, 3.66), (.03, 3.95)], BLK, n, .03, BLK); P.box(T(0, 0, 3.55), 1.5, .08, .08, BLK)
    for q in (-1, 1): G = rgb('#FFF3CF'); A = [[Vector((q * .72 + .27 * r * math.cos(6.28319 * k / n), .27 * r * math.sin(6.28319 * k / n), 3.86 + .27 * z)) for k in range(n)] for r, z in ((.35, -.93), (.87, -.5), (1, 0), (.87, .5))]; P.rings(A, G, None, 1, ao=.1); P.rings([[v + (v - Vector((q * .72, 0, 3.86))).normalized() * .05 for v in a] for a in A], ink=1); lathe(P, q * .72, 0, 3.98, [(.3, 0), (.24, .1), (.06, .2)], BLK, n, .02, BLK); P.box(T(q * .72, 0, 3.5), .1, .1, .12, BLK)
    return P, 4.2
def car(far=0):   # سيارة بيضاء تلوّنها اللعبة. 1.8×3.6
    P = Piece(); rc = lambda w, l, z, y=0, b=.2: [Vector((sx * (w / 2 - (b if j in (0, 3) else 0)), y + sy * (l / 2 - (b if j in (1, 2) else 0)), z)) for sx, sy, J in ((-1, -1, (2, 3)), (1, -1, (0, 1)), (1, 1, (2, 3)), (-1, 1, (0, 1))) for j in ((1, 0) if J == (2, 3) else (0, 1))]
    B = [rc(1.66, 3.5, .36), rc(1.78, 3.66, .54), rc(1.78, 3.64, .84), rc(1.66, 3.5, 1.0)]; P.rings(B, W1); P.q(B[-1], W1); P.q(B[0][::-1], BLK); C = [rc(1.62, 2.1, .97, .18, .16), rc(1.36, 1.5, 1.46, .22, .14)]; P.rings(C, mix(GL, GL2, .15), ao=.6); D = [rc(1.4, 1.54, 1.45, .22, .14), rc(1.3, 1.4, 1.56, .22, .14)]; P.rings(D, W1); P.q(D[-1], W1)
    E = [rc(1.78, 3.62, .33), rc(1.92, 3.8, .53), rc(1.92, 3.78, .88), rc(1.76, 3.56, 1.07)]; P.rings(E, ink=1); P.hull(E[-1]); F = [rc(1.76, 2.24, .97, .18, .16), rc(1.52, 1.66, 1.5, .22, .14), rc(1.44, 1.56, 1.64, .22, .14)]; P.rings(F, ink=1); P.hull(F[-1])
    n = 6 if far else 10
    for x, y in ((-.86, -1.12), (.86, -1.12), (-.86, 1.14), (.86, 1.14)): s = 1 if x > 0 else -1; rg = lambda r, q: [Vector((x + s * q, y + r * math.cos(6.28319 * k / n) * -s, .4 + r * math.sin(6.28319 * k / n))) for k in range(n)][::-1]; P.rings([rg(.4, -.12), rg(.4, .1)], BLK); P.q(rg(.4, .1), mix(BLK, W1, .08), a=.3); P.q(rg(.23, .115), GRY, a=.2); far or P.q(rg(.08, .125), BLK, a=.2)
    if not far:
        for x in (-.58, .58): P.box(T(x, -1.8, .62), .4, .08, .18, rgb('#FFF3C9')); P.box(T(x, 1.8, .62), .4, .08, .16, RED)
        P.box(T(0, -1.81, .4), 1.1, .08, .16, BLK); P.box(T(0, -1.84, .42), .5, .06, .12, WHT); P.box(T(0, 1.81, .42), .5, .06, .13, WHT); [P.box(T(q * .92, -.62, .94), .24, .12, .13, W1, 1, .02) for q in (-1, 1)]; [P.box(T(q * .69, .22, .99), .03, .07, .47, W1, 1) for q in (-1, 1)]
    return P, 1.6
def bed(): # حوض زراعة 4.2×1.3، ونباته من حزمة الزرع
    P = Piece(); clad(P, 0, 0, 0, 4.2, 1.3, .52, 'bk', 0, .8); P.box(T(0, 0, .5), 4.32, 1.42, .12, BE2, 1, .06); P.q([(-1.95, -.5, .625), (1.95, -.5, .625), (1.95, .5, .625), (-1.95, .5, .625)], W1, uv('soil')); return P, .7
def pot(): # حوض النخلة وسط الدوّار
    P = Piece(); n = 16; lathe(P, 0, 0, 0, [(1.3, 0), (1.3, .5)], W1, n, .06, None, lambda i, k: band('bk', k * .4, .4)); lathe(P, 0, 0, .5, [(1.38, 0), (1.38, .16), (1.1, .18), (1.1, .1)], BE2, n, .05, rgb('#6E4A2C')); return P, .7
def booth(): # كشك الحراسة وسط الدوّار 3.6×3
    P = Piece(); clad(P, 0, 0, 0, 3.4, 2.8, .6, 'bk', 0, .7); P.box(T(0, 0, .6), 3.36, 2.76, .3, rgb('#3E6FB8')); P.box(T(0, 0, .9), 3.3, 2.7, 1.75, BE2); e = lambda z, l: [Vector((u * (1.7 + l), v * (1.4 + l), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(0, .07), e(2.7, .07)], ink=1); P.box(T(0, 0, 2.62), 4.2, 3.6, .2, rgb('#2F4A8A'), 1, .07, None, True); P.box(T(0, 0, 2.82), 3.9, 3.3, .3, rgb('#3E6FB8'), .75, .07)
    for k, x, y, w in ((0, .45, -1.36, 1.7), (1, 1.66, 0, 1.8), (2, 0, 1.36, 2.2), (3, -1.66, 0, 1.8)): M = side(x, y, 1.12, k); P.box(M @ T(0, 0, 0, 0, -math.pi / 2), w, .08, 1.05, WHT, 1, .03); P.box(M @ T(0, .09, .04, 0, -math.pi / 2), w - .18, .06, .86, rgb('#BFE9FA'))
    P.box(T(-1.05, -1.4, .05), .8, .1, 2.0, rgb('#2F4A8A'), 1, .035); P.box(T(-1.05, -1.46, 1.3), .5, .05, .5, rgb('#BFE9FA')); P.box(T(0, 0, 3.12), .36, .36, .26, RED, .8, .04); return P, 3.3
def slide(): # زحليقة الحديقة 1.4×3
    P = Piece(); [P.box(T(x, y, 0), .13, .13, 2.45, YEL, 1, .035) for x in (-.55, .55) for y in (.2, 1.2)]; P.box(T(0, .7, 1.42), 1.25, 1.15, .12, BLUE, 1, .05, None, True); [P.box(T(x, .7, 1.75), .07, 1.0, .1, RED, 1, .03) for x in (-.55, .55)]; P.box(T(0, .7, 2.42), 1.5, 1.4, .1, RED, 1, .05, None, True); P.box(T(0, .7, 2.52), 1.45, 1.35, .62, RED, .05, .06)
    pr = [(.15, 1.5), (-.35, 1.2), (-.95, .55), (-1.3, .26), (-1.6, .2)]
    for (a, z), (b, y) in zip(pr, pr[1:]): P.q([(-.45, b, y), (.45, b, y), (.45, a, z), (-.45, a, z)], rgb('#F2705A')); P.q([(-.45, a, z - .1), (.45, a, z - .1), (.45, b, y - .1), (-.45, b, y - .1)], RED); [P.box(Matrix.Translation(((g * .5), (a + b) / 2, (z + y) / 2 - .06)) @ Matrix.Rotation(math.atan2(z - y, a - b), 4, 'X'), .1, math.hypot(a - b, z - y) + .03, .3, YEL, 1, .035) for g in (-1, 1)]
    for k in range(5): P.box(T(0, 1.24, .25 + k * .26), 1.0, .07, .07, WHT, 1, .02)
    return P, 3.1
def hoop(): # سلة: واجهتها -y
    P = Piece(); P.box(T(0, 0, 0), .5, .5, .16, rgb('#3B4A57'), 1, .04); P.box(T(0, 0, .16), .2, .2, 3.05, rgb('#3B4A57'), .8, .04); beam(P, (0, 0, 3.1), (0, -.8, 3.3), .06, rgb('#3B4A57'), .03, 0); P.box(T(0, -.82, 2.85), 1.75, .1, 1.12, WHT, 1, .05); [P.box(T(x, -.885, z), w, .02, h, RED) for x, z, w, h in ((0, 3.02, .62, .05), (0, 3.4, .62, .05), (-.29, 3.02, .05, .42), (.29, 3.02, .05, .42))]
    n = 10; rg = lambda r, z: [Vector((r * math.cos(6.28319 * k / n), -1.28 + r * math.sin(6.28319 * k / n), z)) for k in range(n)]; A, B, C, D = rg(.36, 2.98), rg(.36, 3.04), rg(.27, 3.04), rg(.27, 2.98); P.rings([A, B, C, D, A], RED); [(beam(P, a, b, .014, WHT, 0, 0), ) for a, b in zip(rg(.3, 2.98)[::2], rg(.18, 2.55)[1::2])]; [beam(P, a, b, .014, WHT, 0, 0) for a, b in zip(rg(.3, 2.98)[1::2], rg(.18, 2.55)[::2])]; return P, 3.9
def goal(): # مرمى: واجهته -y وعرضه 2.9
    P = Piece(); [P.box(T(q * 1.45, 0, 0), .13, .13, 1.62, WHT, 1, .04) for q in (-1, 1)]; P.box(T(0, 0, 1.55), 3.03, .13, .13, WHT, 1, .04, None, True); q = lambda x, t: Vector((x, .72 * t, 1.6 * (1 - t) ** .8 if t < 1 else .02))
    L = lambda a, b: (P.q([a, b, b + Vector((0, 0, .03)) + (Vector((.0, 0, 0))), a + Vector((0, 0, .03))], WHT, a=0), P.q([a + Vector((0, 0, .03)), b + Vector((0, 0, .03)), b, a], WHT, a=0)); V = lambda a, b: (P.q([a - Vector((.024, 0, 0)), a + Vector((.024, 0, 0)), b + Vector((.024, 0, 0)), b - Vector((.024, 0, 0))], WHT, a=0), P.q([b - Vector((.024, 0, 0)), b + Vector((.024, 0, 0)), a + Vector((.024, 0, 0)), a - Vector((.024, 0, 0))], WHT, a=0))
    [V(q(-1.4 + k * .28, 0), q(-1.4 + k * .28, 1)) for k in range(11)]; [L(q(-1.4, t), q(1.4, t)) for t in (.2, .4, .6, .8, 1)]; [beam(P, (s * 1.45, 0, 1.55), (s * 1.45, .75, 0), .03, WHT, 0, 0) for s in (-1, 1)]; return P, 1.7
def shade(): # وحدة مظلة مواقف 3.3×5: قماش مشدود. تختفي إذا دخلت تحتها
    P = Piece(); pr = [(-2.6, 2.55), (-1.3, 2.92), (0, 3.12), (1.3, 3.1), (2.6, 2.84)]
    for i, ((a, z), (b, y)) in enumerate(zip(pr, pr[1:])):
        for k in range(3): x0, x1 = -1.66 + k * 1.107, -1.66 + (k + 1) * 1.107; c = (WHT, rgb('#E9DFC8'))[k % 2]; p = [(x0, a, z), (x1, a, z), (x1, b, y), (x0, b, y)]; P.q(p, c, a=.2); P.q([Vector(v) - Vector((0, 0, .07)) for v in p[::-1]], mix(c, BE3, .35))
        o = lambda l: [(-1.66 - l * 0, a, z + .07), (1.66, a, z + .07), (1.66, b, y + .07), (-1.66, b, y + .07)]; P.hull(o(0)[::1])
    for (a, z) in (pr[0], pr[-1]): q = [Vector((-1.66, a, z + .07)), Vector((1.66, a, z + .07)), Vector((1.66, a, z - .15)), Vector((-1.66, a, z - .15))]; P.hull(q[::-1] if a < 0 else q)
    return P, 3.2
def post():   # عمود المظلة
    P = Piece(); P.box(T(0, 2.35, 0), .34, .34, .16, GRY, 1, .04); P.box(T(0, 2.35, .16), .16, .16, 2.75, rgb('#8E8A84'), .9, .035); return P, 3
def arm():   # ذراع المظلة: يختفي معها
    P = Piece(); beam(P, (0, 2.35, 2.75), (0, -2.4, 2.55), .055, rgb('#8E8A84'), .03); beam(P, (0, 2.35, 1.7), (0, .7, 2.66), .045, rgb('#8E8A84'), .03, 0); return P, 3
def wtank(): # خزان الماء المخروطي في الأفق
    P = Piece(); lathe(P, 0, 0, 0, [(1.3, 0), (.95, 3), (.9, 10.4), (3.9, 13.6), (4.05, 13.8), (4.05, 14.6), (3.6, 14.9), (.6, 15.6)], [rgb('#C9C2B4'), rgb('#C9C2B4'), rgb('#D8D1C2'), rgb('#C9C2B4'), rgb('#7FB4C9'), rgb('#C9C2B4'), rgb('#E3DCCB')], 14, .14, WHT, None, 1); return P, 15.6
def pieces():
    for n, f in (('flat', flat), ('villa', villa), ('block', block), ('edge', edge), ('lamp', lamp), ('car', car)):
        for q in (0, 1): R.seed(5); bake(n + str(q), *f(q), .9, True, .75)
    R.seed(6); bake('ywall', *ywall(), .6, True, .7); bake('yend', *yend(), .6, True, .7); bake('bed', *bed(), .5, True, .7); bake('pot', *pot(), .5, True, .7); bake('booth', *booth(), .8, True, .7); bake('slide', *slide(), .6, True, .7); bake('hoop', *hoop(), .4, True, .6); bake('goal', *goal(), .4, True, .5); bake('shade', *shade(), .6, False, .4); bake('post', *post(), .5, True, .6); bake('arm', *arm(), .5, False, .4); bake('wtank', *wtank(), 2, True, .7); bake('dune', *dune(), 2, True, .5)
if __name__ == '__main__': run('imam', sheet, pieces)
