# حزمة الحديقة والجبل: pass (حديقة «مرّرها») وtidy (سطوح رجال ألمع). الناتج pass.bin
#   python3 khabsa/kits/pass.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# الشجر والعشب والزهور والنافورة من kits/nature.py. والبيوت على طراز رجال ألمع (حجر داكن وخطوط مرو ونوافذ ملوّنة وقط عسيري)، والتوزيع والألوان تقدير.
from zina import *
import nature
from nature import blob, blade, bloom, sprig
STN = [rgb(c) for c in ('#8F7C69', '#7E6D5C', '#9E8B75', '#86735F', '#A8967F')]; QTT = [RED, YEL, rgb('#2F7F78'), rgb('#3B6FB6'), rgb('#4E9B47')]
def sheet():
    S = Sheet(); flat(S, -1, -1, 10, 10, rgb('#7E6D5C'), 0)
    leafcell(S, 'leaf', 0, 0, 2.6, 2.2, (LEAFD, LEAF, LEAF, LEAF2, rgb('#93D062')), 80, .3); leafcell(S, 'trim', 2.7, 0, 2.6, 1.3, (LEAFD, LEAF, LEAF, LEAF2), 120, .19); leafcell(S, 'pine', 5.4, 0, 2.55, 1.3, (rgb('#1F5B3E'), rgb('#2F7650'), rgb('#3F8A5B'), rgb('#5BA56E')), 130, .22)
    cell('mos', 0, 2.3, 8, .5); flat(S, 0, 2.3, 8, .5, nature.MAR2, .004)
    for k in range(16):
        x = k * .5 + .25; y = 2.55; [S.poly([(x + q * math.cos(a + g * math.pi / 2), y + q * math.sin(a + g * math.pi / 2)) for g in range(4)], c, z) for a, q, c, z in ((0, .2, nature.NAVY, .03), (.7854, .2, nature.NAVY, .034), (0, .12, nature.AQ, .045), (.7854, .12, YEL, .05))]; k < 15 and dia(S, x + .25, y, .05, .09, nature.AQ, .03)
    [S.block(0, a, 8, a + .025, nature.MAR, .05, .008) for a in (2.3, 2.775)]
    cell('mar', 0, 2.9, 3.2, .7); [S.block(k * .8 + .008, 2.9 + r * .35 + .008, k * .8 + .792, 2.9 + r * .35 + .342, vary((nature.MAR, nature.MAR2)[(k + r) % 5 == 0], .025), .04, .016) for k in range(4) for r in range(2)]
    # حجر عسير الداكن بصفوف رقيقة ومرو أبيض
    x, y, w, h = cell('stn', 3.3, 2.9, 4.7, 1.5); flat(S, x, y, w, h, MORT, .003)
    for r in range(9):
        a = x
        while a < x + w - .01: q = min(R.uniform(.16, .5), x + w - a); q = x + w - a if x + w - a - q < .1 else q; S.block(a + .008, y + r * h / 9 + .008, a + q - .008, y + (r + 1) * h / 9 - .008, vary(R.choice(STN), .08), .06, .025, 0, .004); a += q
    x, y, w, h = cell('qtz', 0, 3.7, 3.2, .3); flat(S, x, y, w, h, MORT, .003)   # صف مرو: مثلثات بيضاء
    for k in range(16): a = x + k * .2; S.tri(a + .1, y + .28, .19, .25, vary(PLA, .03), .06, .01)
    x, y, w, h = cell('qatt', 0, 4.1, 3.2, .75); flat(S, x, y, w, h, CREAM, .003); [flat(S, x, y + a, w, b, c, .008) for a, b, c in ((0, .05, BLK), (.05, .06, RED), (.11, .03, BLK), (.64, .03, BLK), (.67, .05, YEL), (.72, .03, BLK))]   # القط العسيري: مثلثات ومعيّنات وشبكة
    for k in range(8):
        a = x + k * .4; c = QTT[k % 5]; S.poly([(a, y + .62), (a + .2, y + .2), (a + .4, y + .62)], BLK, .012); S.poly([(a + .035, y + .605), (a + .2, y + .255), (a + .365, y + .605)], c, .016); S.poly([(a + .11, y + .605), (a + .2, y + .41), (a + .29, y + .605)], CREAM, .02); dia(S, a + .2, y + .53, .035, .05, BLK, .024); dia(S, a if a > x else a + .001, y + .27, .06 if a > x else .0, .09, QTT[(k + 2) % 5], .016)
    x, y, w, h = cell('asw', 0, 4.95, .9, 1.1); S.block(x, y, x + w, y + h, W1, .05, .03); S.block(x + .12, y + .3, x + .78, y + 1.0, rgb('#2F7F78'), .03, .02, .05); [S.block(x + .15 + k * .32, y + .34, x + .43 + k * .32, y + .96, (YEL, RED)[k], .03, .02, .08) for k in range(2)]; [dia(S, x + .29 + k * .32, y + .65, .08, .18, (RED, YEL)[k], .115) for k in range(2)]; [S.tri(x + .15 + k * .2, y + .25, .16, .18, QTT[k], .03, .06) for k in range(4)]
    x, y, w, h = cell('asd', 1.0, 4.95, .85, 1.35); S.block(x, y, x + w, y + h, rgb('#2F7F78'), .04, .02); [S.block(x + .06 + i * .385, y + .06 + j * .42, x + .405 + i * .385, y + .44 + j * .42, (RED, YEL, rgb('#3B6FB6'))[(i + j) % 3], .03, .02, .04) for i in range(2) for j in range(3)]; [dia(S, x + .232 + i * .385, y + .25 + j * .42, .09, .12, CREAM, .075) for i in range(2) for j in range(3)]
    planks(S, 'wood', 2.0, 4.95, 3.2, 1.2, rgb('#C08A50'), 8, 1); planks(S, 'rail', 2.0, 6.2, 3.2, .4, rgb('#9A6238'), 2, 0)
    x, y, w, h = cell('kra', 5.3, 4.5, 1.6, 1.5); flat(S, x, y, w, h, KRA, .003); [flat(S, x, y + k * .075, w, .012, mix(KRA, KRA2, .3), .008) for k in range(20)]; [S.block(x + a, y + b, x + c, y + d, KRA2, .02, .01) for a, b, c, d in ((0, 0, w, .035), (0, 1.465, w, 1.5))]; I = rgb('#8A5528'); [(S.poly([(x + a, y + 1.2), (x + a + .1, y + 1.02), (x + a + .2, y + 1.2)], I, .02), flat(S, x + a + .06, y + 1.19, .08, .13, I, .02)) for a in (1.05, 1.3)]; flat(S, x + 1.03, y + 1.34, .49, .03, I, .02); disc(S, x + .3, y + 1.18, .16, I, .02, 14); disc(S, x + .3, y + 1.18, .12, KRA, .024, 14); dia(S, x + .3, y + 1.18, .07, .09, I, .03)
    x, y, w, h = cell('rug', 5.3, 6.1, 2.6, 1.8); flat(S, x, y, w, h, W1, .003); [flat(S, x + a, y + b, c, d, e, .008) for a, b, c, d, e in ((.1, .1, 2.4, .04, CREAM), (.1, 1.66, 2.4, .04, CREAM))]; G = lambda v: (v, v, v)   # سجادة السطح: أبيض ورمادي تلوّنه اللعبة بلون اللاعب
    [(S.poly([(x + .22 + k * .36, y + .3), (x + .4 + k * .36, y + .16), (x + .58 + k * .36, y + .3)], G(.72), .01), S.poly([(x + .22 + k * .36, y + 1.5), (x + .4 + k * .36, y + 1.64), (x + .58 + k * .36, y + 1.5)], G(.72), .01)) for k in range(6)]; [(dia(S, x + .5 + k * .8, y + .9, .36, .44, G(.62), .01), dia(S, x + .5 + k * .8, y + .9, .26, .32, W1, .014), dia(S, x + .5 + k * .8, y + .9, .13, .17, G(.55), .018)) for k in range(3)]
    weave(S, 'weave', 0, 6.4, 1.9, .6, rgb('#D9B26A'), RED)
    cell('bark', 0, 7.1, 5.2, .85); flat(S, 0, 7.1, 5.2, .85, nature.TR2, .004)
    for r in range(5):
        for k in range(18): a = k * .29 + (r % 2) * .145; b = 7.1 + r * .17; c = vary((nature.TR, nature.TR3, nature.TR)[(k + r) % 3], .1); a < 4.95 and S.block(a + .01, b + .01, a + .24, b + .155, c, .06, .04)
    white(S, 7.35, 4.7, .4); return S

def bridge():   # جسر خشب: عرضه 2.3 وطوله 1 (يُمد)، وسطحه عند 0.14 كما كان
    P = Piece(); w = 1.15
    for k in range(9): y0 = -.5 + k / 9; c = vary(rgb('#D9A35E'), .07); P.q([(-w, y0 + .006, .14), (w, y0 + .006, .14), (w, y0 + .105, .14), (-w, y0 + .105, .14)], W1, cuv('wood', k / 8 % .87, 0, k / 8 % .87 + .115, 1)[1:] + cuv('wood', k / 8 % .87, 0, k / 8 % .87 + .115, 1)[:1], 0, .4)
    P.q([(-w, -.5, .125), (w, -.5, .125), (w, .5, .125), (-w, .5, .125)], WOOD2); [P.q(q, WOOD) for q in ([(-w, -.5, -.1), (w, -.5, -.1), (w, -.5, .14), (-w, -.5, .14)], [(w, .5, -.1), (-w, .5, -.1), (-w, .5, .14), (w, .5, .14)])]; e = [Vector((a * (w + .08), b * .52, z)) for z in (-.1, .16) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.hull([e[0], e[1], e[5], e[4]]); P.hull([e[2], e[3], e[7], e[6]]); P.hull(e[4:]); return P, .2
def rail():   # درابزين الجسر: طوله 1 (يُمد)، بحبل وقوائم
    P = Piece(); f = lambda u: .74 + .12 * math.sin(math.pi * u); N = 6
    for i in range(N): a, b = i / N, (i + 1) / N; [P.q([(x0, -.5 + a, f(a) + z0), (x0, -.5 + b, f(b) + z0), (x1, -.5 + b, f(b) + z1), (x1, -.5 + a, f(a) + z1)][::-1], c) for x0, z0, x1, z1, c in ((-.09, .0, -.09, .13, WOOD), (-.09, .13, .09, .13, rgb('#D9A35E')), (.09, .13, .09, 0, WOOD))]; P.hull([(-.16, -.5 + a, f(a) + .2), (.16, -.5 + a, f(a) + .2), (.16, -.5 + b, f(b) + .2), (-.16, -.5 + b, f(b) + .2)]); [P.hull(q) for q in ([(.16, -.5 + a, f(a) - .06), (.16, -.5 + b, f(b) - .06), (.16, -.5 + b, f(b) + .2), (.16, -.5 + a, f(a) + .2)], [(-.16, -.5 + b, f(b) - .06), (-.16, -.5 + a, f(a) - .06), (-.16, -.5 + a, f(a) + .2), (-.16, -.5 + b, f(b) + .2)])]
    return P, 1
def post():   # قائم الجسر: رأسه كرة نحاس
    P = Piece(); P.box(T(0, 0, -.1), .28, .28, 1.05, WOOD2, .92, .055); P.box(T(0, 0, .93), .34, .34, .09, WOOD, 1, .045); ico(P, 0, 0, 1.12, .13, YEL, 7, 4, .045); return P, 1.2
def carton():   # كرتونة 1×1×1 (تُمد لمقاسها): وجوه بأختام وشريط أحمر تغيّر اللعبة لونه
    P = Piece(); P.box(T(0, 0, 0), 1, 1, 1, W1, 1, 0, lambda q: cuv('kra', 0, 0, 1, 1)); P.f[-1] = (P.f[-1][0], KRAL, None, 0, 1); T_ = rgb('#E8453A'); P.q([(-.16, -.502, 1.003), (.16, -.502, 1.003), (.16, .502, 1.003), (-.16, .502, 1.003)], T_, None, 0, .3); [P.q(q, T_, None, 0, .3) for q in ([(-.16, -.503, .68), (.16, -.503, .68), (.16, -.503, 1.003), (-.16, -.503, 1.003)], [(.16, .503, .68), (-.16, .503, .68), (-.16, .503, 1.003), (.16, .503, 1.003)])]; P.q([(-.5, -.008, 1.001), (-.16, -.008, 1.001), (-.16, .008, 1.001), (-.5, .008, 1.001)], KRA2, None, 0, 0); P.q([(.16, -.008, 1.001), (.5, -.008, 1.001), (.5, .008, 1.001), (.16, .008, 1.001)], KRA2, None, 0, 0); l = .042; e = lambda z: [Vector((a * (.5 + l), b * (.5 + l), z)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(-.04), e(1 + l * 1.4)], ink=1); P.hull(e(1 + l * 1.4)); return P, 1
def boulder():   # صخرة نصف قطرها 1 وعليها طحلب
    P = Piece(); r = random.Random(4); n = 9; J = [r.uniform(.92, 1.06) for _ in range(n)]; rg = lambda q, z, l=0: [Vector(((q * J[k] + l) * math.cos(6.28319 * k / n), (q * J[k] + l) * math.sin(6.28319 * k / n), z)) for k in range(n)]; A = [rg(.94, -.05), rg(1.0, .45), rg(.78, .92), rg(.38, 1.14)]; G = (rgb('#9FADB3'), rgb('#B9C6CB'), rgb('#CBD6DA')); P.rings(A, list(G)); P.q(A[-1], rgb('#D8E1E4')); l = .075; P.rings([rg(.94, -.05, l), rg(1.0, .47, l), rg(.78, .96, l), rg(.38, 1.2, l)], ink=1); P.hull(rg(.38, 1.2, l)); M = [Vector((.1 + .55 * math.cos(a) * j, .12 + .5 * math.sin(a) * j, 1.1 + .06 - .1 * j * j)) for a, j in ((6.28319 * k / 7, r.uniform(.8, 1.15)) for k in range(7))]; P.q(M, LEAF2, None, 0, .3); return P, 1.2
def shrub(f=0):   # شجيرة الحد: نصف قطرها 1
    P = Piece(); blob(P, 0, 0, .62, 1.0, .98, .82, 8, 4, 'trim', W1, .07, .09)
    if f: [bloom(P, T(q * math.cos(a), q * math.sin(a), 1.25 - q * .42, a + 1.57, .3 + q * .4), .24, c) for a, q, c in ((.4, .3, rgb('#F49AB1')), (2.4, .55, CREAM), (4.4, .6, rgb('#F49AB1')), (5.6, .5, CREAM))]
    return P, 1.4
def bench():   # مقعد حديقة
    P = Piece(); [P.box(T(0, -.28 + k * .2, .5), 2.0, .16, .08, W1, 1, .035, lambda q: cuv('rail', .1, .1, .8, .4)) for k in range(3)]; [P.box(T(0, .22, .72 + k * .22), 2.0, .07, .16, rgb('#C08A50'), 1, .035) for k in range(2)]; [(P.box(T(x, 0, 0), .12, .62, .5, IRON, 1, .035), P.box(T(x, .27, .5), .1, .08, .62, IRON, 1, .03)) for x in (-.85, .85)]; return P, 1.1
def lamp():   # عمود حديقة
    P = Piece(); lathe(P, 0, 0, 0, [(.2, 0), (.18, .12), (.07, .22), (.06, 2.1), (.14, 2.2)], [BLK, BLK, mix(BLK, W1, .1), BLK], 7, .04); lantern(P, 0, 0, 2.2, .85); return P, 3
def lily():   # زنبقة ماء
    P = Piece(); [(P.q([(x, y, .03)] + [(x + q * math.cos(b + s), y + q * math.sin(b + s), .03) for b in (.35 + 5.6 * j / 8 for j in range(9))], LEAF2, None, 0, 0), P.q([(x, y, .015)] + [(x + (q + .06) * math.cos(b + s), y + (q + .06) * math.sin(b + s), .015) for b in (.3 + 5.7 * j / 8 for j in range(9))], None)) for x, y, q, s in ((0, 0, .44, .5), (.62, .3, .28, 2.4))]; bloom(P, T(.02, .05, .08), .2, rgb('#F49AB1'), 6); return P, .2

# ---------------------------------------------------------------- عسير
def asir(far=0):   # بيت رجال ألمع 2.7×2.4×4.6: أربعة أدوار تضيق، وصف مرو فوق كل دور
    P = Piece(); n = 4; H = 1.15; E = []
    for i in range(n):
        k = 1 - i * .055; z = i * H; W, D = 2.7 * k, 2.4 * k; clad(P, 0, 0, z, W, D, H - .16, 'stn', i * .9, 1, W1, 0, .985, None, .5, .1, .75); clad(P, 0, 0, z + H - .17, W + .1, D + .1, .17, 'qtz', i * .5, 1, W1, 0, 1, PLA, .4); E += [[Vector((a * (W / 2 + .08), b * (D / 2 + .08), zz)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for zz in (z, z + H)]
        if i: [pt(P, side(s * W * .24, -D / 2 + .01, z + .2, 0), .62, .76, 'asw', W1, .05, .02, .6) for s in (-1, 1)]; far or [pt(P, side(s * (W / 2 - .01), 0, z + .2, 1 if s > 0 else 3), .62, .76, 'asw', W1, .05, .02, .6) for s in (-1, 1)]
    P.rings(E, ink=1); k = 1 - .055 * 3; W, D = 2.7 * k, 2.4 * k; z = n * H; [P.box(T(a * (W / 2 - .2), b * (D / 2 - .2), z), .36, .36, .5, PLA, .25, .05) for a in (-1, 1) for b in (-1, 1)]; clad(P, 0, 0, z, W * .96, D * .96, .16, 'stn', 0, 1, W1, 0, 1, rgb('#D9C7A3'), .5, .4, .6); pt(P, side(0, -1.2, 0, 0), .72, 1.0, 'asd', W1, .06, .02); return P, 5
def base():   # بيت السطح: 6.1×4.1 من -2.75 إلى 0 تحت السطح
    P = Piece(); z0 = -2.75
    for i in range(3): z = z0 + i * .78; clad(P, 0, 0, z, 6.1, 4.1, .62, 'stn', i * .8, .75, W1, 0, 1, None, .6, .1 + .2 * i, .5 + .2 * i); clad(P, 0, 0, z + .61, 6.22, 4.22, .17, 'qtz', i * .3, .5, W1, 0, 1, PLA, .4)
    hullbox(P, -3.08, -2.08, z0, 3.08, 2.08, -.42, .085, 0); [pt(P, side(x, -2.04, -1.9, 0), .84, 1.02, 'asw', W1, .07, .02, .6) for x in (-2.15, -.72, .72, 2.15)]; [pt(P, side(s * 3.04, y, -1.9, 1 if s > 0 else 3), .84, 1.02, 'asw', W1, .07, .02, .6) for s in (-1, 1) for y in (-1, 1)]; return P, 0
def slab():   # السطح 6.5×4.5: حافته قط عسيري، وسجادة تلوّنها اللعبة بلون اللاعب (رؤوسها أرجوانية علامةً)
    P = Piece(); W, D = 6.5, 4.5; clad(P, 0, 0, -.42, W, D, .42, 'qatt', 0, .49, W1, .09, 1, rgb('#EBD9B4'), .3); wallq(P, -W / 2, -.42, W / 2, 0, -D / 2 - .008, 'qatt', 2.17, 1, 1, None, W1, .2); [P.box(T(a, b, 0), c, d, .1, PLA, 1, 0) for a, b, c, d in ((0, D / 2 - .1, W, .2), (-W / 2 + .1, 0, .2, D), (W / 2 - .1, 0, .2, D))]; q = [(-2.85, -1.95, .035), (2.85, -1.95, .035), (2.85, 1.75, .035), (-2.85, 1.75, .035)]; P.q(q, (1, .5, 1), cuv('rug', 0, 0, 1, 1), 0, 0); P.q([(-2.93, -2.03, .02), (2.93, -2.03, .02), (2.93, 1.83, .02), (-2.93, 1.83, .02)], BLK, None, 0, 0)
    [(P.box(T(a * (W / 2 - .32), D / 2 - .32, 0), .56, .56, .3, PLA, 1, .06), P.box(T(a * (W / 2 - .32), D / 2 - .32, .3), .44, .44, .5, PLA, .15, .06)) for a in (-1, 1)]; jar(P, -W / 2 + .95, D / 2 - .35, .08, .2, rgb('#B5562F')); return P, .8
def terrace():   # جدار مدرّج: وحدة 6 أمتار بارتفاع 1 (يُمد)
    P = Piece(); wallq(P, -3, 0, 3, .86, 0, 'stn', 3, 1, .6, 2, W1, .5); wallq(P, -3, .84, 3, 1.02, -.05, 'qtz', 3, 1, 1, 2, W1, .3); P.q([(-3, -.05, 1.02), (3, -.05, 1.02), (3, .35, 1.02), (-3, .35, 1.02)], PLA); P.hull([(-3, -.12, 1.09), (3, -.12, 1.09), (3, .4, 1.09), (-3, .4, 1.09)]); P.hull([(-3, -.12, .8), (3, -.12, .8), (3, -.12, 1.09), (-3, -.12, 1.09)]); return P, 1
def juniper():   # عرعر 2.6
    P = Piece(); P.rings([ring(0, 0, 0, .2, 6), ring(0, 0, .6, .14, 6)], W1, lambda i, k: cuv('bark', k * .1, 0, k * .1 + .12, .8), 1); P.rings([ring(0, 0, 0, .27, 6), ring(0, 0, .6, .2, 6)], ink=1); r = random.Random(5)
    for z, q, h in ((.42, .92, 1.0), (1.05, .74, .9), (1.62, .52, .95)):
        n = 9; J = [r.uniform(.86, 1.14) for _ in range(n)]; A = [Vector((q * J[k] * math.cos(6.28319 * k / n), q * J[k] * math.sin(6.28319 * k / n), z - .16 * (k % 2))) for k in range(n)]; t = Vector((0, 0, z + h)); B = [Vector((v.x * .45, v.y * .45, z + h * .52)) for v in A]
        for k in range(n): m = (k + 1) % n; P.q([A[k], A[m], B[m], B[k]], W1, nature.patch('pine', .5, .5), 1, .8); P.q([B[k], B[m], t], (1, 1, .96), nature.patch('pine', .4, .4)[:3], 1, .5); e = .075; P.hull([v + Vector((v.x, v.y, 0)).normalized() * e for v in (A[k], A[m])] + [v + Vector((v.x, v.y, 0)).normalized() * e for v in (B[m], B[k])]); P.hull([v + Vector((v.x, v.y, 0)).normalized() * e for v in (B[k], B[m])] + [t + Vector((0, 0, .12))])
        P.q(A[::-1], rgb('#1F5B3E'))
    return P, 2.6
def peak():   # جبل من جبال السراة: نصف قطره 1 وارتفاعه 1 (يُمد): صخر وخضرة ومدرّجات
    P = Piece(); r = random.Random(12); n = 14; A = []
    for q, z in ((1.0, 0), (.86, .2), (.66, .43), (.42, .68), (.2, .88), (.04, 1.0)): A.append([Vector((q * (1 + (.16 if k % 2 else -.1) * (1 - z) + r.uniform(-.05, .05)) * math.cos(6.28319 * k / n), q * (1 + (.16 if k % 2 else -.1) * (1 - z) + r.uniform(-.05, .05)) * math.sin(6.28319 * k / n), z + r.uniform(-.015, .015) * (z > 0))) for k in range(n)])
    G = [rgb(c) for c in ('#5E9A56', '#6BA562', '#7FAE74', '#93AE8C', '#A9B7A2')]
    for i, (a, b) in enumerate(zip(A, A[1:])):
        for k in range(n): m = (k + 1) % n; c = vary(G[i], .05); P.q([a[k], a[m], b[m], b[k]], mix(c, rgb('#8C8577'), .3) if (k + i) % 4 == 0 else c, None, 0, .4)
    e = .018; [P.hull([v + Vector((v.x * .02, v.y * .02, e)) for v in (a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])]) for a, b in zip(A, A[1:]) for k in range(n)]; return P, 1
# أغراض السطح: كل قطعة وسطها الأصل، وارتفاعها كما في اللعبة
def t0(): P = Piece(); M = T(0, 0, -.21); P.box(M, 1.4, 1.15, .42, RED, 1, .06, None, True, .05); [P.box(T(x, 0, -.215), .14, 1.17, .435, YEL) for x in (-.4, .4)]; P.box(T(0, -.6, -.06), .34, .08, .12, BRS2, 1, .03); [P.box(T(a * .66, b * .53, -.22), .14, .14, .16, BRS) for a in (-1, 1) for b in (-1, 1)]; return P, .21
def t1():
    P = Piece(); n = 10; m = 6; r = .47; A = [ring(0, 0, -r * math.cos(math.pi * i / m), r * math.sin(math.pi * i / m), n) for i in range(1, m)]; C = (rgb('#6FB1E0'), CREAM, rgb('#6FB1E0'), CREAM, rgb('#6FB1E0'))
    for a, b in zip(A, A[1:]): [P.q([a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]], (rgb('#5AA6DE'), rgb('#5AA6DE'), CREAM, RED, CREAM)[k % 5], None, 1, .6) for k in range(n)]
    P.q(A[-1], YEL, None, 1); P.q(A[0][::-1], YEL, None, 1); B = [ring(0, 0, -(r + .06) * math.cos(math.pi * i / m), (r + .06) * math.sin(math.pi * i / m), n) for i in range(1, m)]; P.rings(B, ink=1); P.hull(B[-1]); P.hull(B[0][::-1]); return P, .47
def t2(): P = Piece(); basket(P, 0, 0, -.3, .6, .5, [rgb('#F2B632'), ORG], 12, .15, 7, 4, ink=.06); return P, .3
def t3(w=1.1, h=.82, d=1.0, red=0): P = Piece(); Q, _ = carton(); f = lambda p: [Vector((v.x * w, v.y * d, v.z * h - h / 2)) for v in p]; P.f = [(f(p), (rgb('#F2B2A4') if red and c == W1 else rgb('#E8745C') if red and c == KRAL else CREAM if red and c not in (None, KRA2) else rgb('#F2E3B6') if c not in (W1, KRAL, KRA2, None) else c), u, s, a) for p, c, u, s, a in Q.f]; P.ink = [f(p) for p in Q.ink]; return P, h / 2
def t4():
    P = Piece(); ico(P, 0, 0, 0, .4, rgb('#A17B3E'), 9, 6, .07)
    for k in range(7): a = k * .9; M = Matrix.Rotation(a, 4, 'X') @ Matrix.Rotation(k * 1.7, 4, 'Y'); q = .43 + (k % 3) * .012; R_ = lambda r, z: [M @ Vector((r * math.cos(6.28319 * j / 12), r * math.sin(6.28319 * j / 12), z)) for j in range(12)]; P.rings([R_(q - .03, -.05), R_(q + .02, 0), R_(q - .03, .05)], (rgb('#D9B56C'), rgb('#C39A54'))[k % 2], None, 1, True, 0, .5)
    return P, .42
def pieces():
    b = lambda n, q, *a, seed=1, **k: (R.seed(seed), bake(n, *q, *a, **k))
    b('jsr', bridge(), .4, False, .5); b('drb', rail(), .3, False, .4); b('qym', post(), .4, True, .7); b('krt', carton(), .6, True, .8); b('skh', boulder(), .7, True, .8); b('shj', shrub(), .7, True, .8, seed=3); b('shz', shrub(1), .7, True, .8, seed=3); b('mqd', bench(), .5, True, .7); b('fan', lamp(), .5, True, .7); b('zmb', lily(), .2, False, .2)
    b('shr0', nature.tree(), 1.0, True, .8, seed=9); b('shr1', nature.tree(1), 1.0, True, .8, seed=9); b('tuft', nature.tuft(), .3, seed=7); [b('flo%d' % k, nature.flower(c), .3, seed=8) for k, c in enumerate((CREAM, YEL, rgb('#F49AB1')))]; b('bush', nature.bush(rgb('#F49AB1'), YEL), .4, seed=8); b('nfr', nature.fountain(1), .8, True, .8)
    b('asr0', asir(), .8, True, .8); b('asr1', asir(1), .8, True, .8); b('bsl', base(), .8, False, .7); b('sth', slab(), .5, False, .5); b('mdr', terrace(), .7, True, .7); b('arr', juniper(), .8, True, .8, seed=4); b('jbl', peak(), .5, False, .4)
    for k, q in enumerate((t0(), t1(), t2(), t3(), t4(), t3(1.42, 1.1, 1.25, 1))): b('gh%d' % k, q, .4, False, .5)
if __name__ == '__main__': make('pass', sheet, pieces, 70)
