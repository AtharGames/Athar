# حزمة نجد ونجران: salt (المجلس) وstack (حوش نجران) وcarve (ورشة نحت) وtrap (مخيم). الناتج salt.bin
# ومن الدوال نفسها حزمة السوق والمزرعة half.bin لألعاب half وbuild وsort، يبنيها kits/half.py
#   python3 khabsa/kits/salt.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# الهيئات من الطراز المعروف (جص نجدي بمثلثات ونجوم، وجار ودلال، بيوت نجران المدرّجة بحواف بيضاء، بيت شعر بسدو)، والتفاصيل والألوان تقدير، ولا تمثّل مكانًا بعينه.
from zina import *
import nature
GOAT = rgb('#3B322C'); SND = [rgb(c) for c in ('#E3A264', '#D18B4E', '#EBB67C', '#C27A41', '#DE9A5C')]; NJ, NJ2, NJL = rgb('#D9A066'), rgb('#C68A50'), rgb('#EBC08A'); GLOW = rgb('#FFE7A6')
def sheet():
    S = Sheet(); flat(S, -1, -1, 10, 10, MUD, 0)
    gyps(S, 'gyp', 0, 0, 4.6, 1.4, MUD, PLA, 6); plaster(S, 'mud', 4.7, 0, 3.25, 1.4, MUD, 26); sadu(S, 'sadu', 0, 1.5, 4.6, .8, RED, CREAM, BLK, YEL, 10); sadu(S, 'sadb', 4.7, 1.5, 3.25, .8, BLK, CREAM, rgb('#171310'), RED, 7)
    x, y, w, h = cell('door', 0, 2.4, 1.25, 1.9); S.block(x, y, x + w, y + h, WOOD2, .03, .01); q = 4   # باب نجدي بألواح وعوارض مزخرفة
    [S.block(x + .04 + k * .295, y + .03, x + .325 + k * .295, y + h - .03, vary(rgb('#A9683A'), .06), .04, .015, .02) for k in range(4)]
    for j in range(4):
        a = y + .16 + j * .46; S.block(x + .03, a, x + w - .03, a + .2, rgb('#8A4F2A'), .05, .02, .05)
        for k in range(6): b = x + .13 + k * .198; c = (YEL, RED, TEAL)[(j + k) % 3]; dia(S, b, a + .1, .085, .085, c, .11); dia(S, b, a + .1, .045, .045, CREAM, .115)
        [disc(S, x + .13 + k * .198, a + .32, .028, IRON, .08, 7) for k in range(6)]
    x, y, w, h = cell('panl', 1.35, 2.4, 1.3, 1.3); flat(S, x, y, w, h, mix(MUD, PLA, .25), .004); [S.block(x + a, y + b, x + c, y + d, PLA, .06, .02) for a, b, c, d in ((0, 0, 1.3, .07), (0, 1.23, 1.3, 1.3), (0, 0, .07, 1.3), (1.23, 0, 1.3, 1.3))]; star(S, x + .65, y + .65, .5, PLA, .03, .55, 8); star(S, x + .65, y + .65, .27, mix(MUD, MUDD, .3), .085, .5, 8); disc(S, x + .65, y + .65, .1, PLA, .14, 10); [disc(S, x + .65 + a * .48, y + .65 + b * .48, .07, PLA, .05, 8) for a in (-1, 1) for b in (-1, 1)]
    x, y, w, h = cell('win', 2.75, 2.4, .9, 1.3); flat(S, x, y, w, h, NJ, .004); S.block(x + .06, y + .1, x + .84, y + 1.24, W1, .05, .03); S.block(x + .17, y + .42, x + .73, y + 1.12, TEAL, .03, .02, .05); [S.block(x + .2 + k * .27, y + .46, x + .43 + k * .27, y + 1.08, mix(TEAL, W1, .15), .03, .02, .08) for k in range(2)]; [dia(S, x + .315 + k * .27, y + .77, .08, .16, YEL, .115) for k in range(2)]; disc(S, x + .45, y + .27, .11, GLOW, .06, 12); disc(S, x + .45, y + .27, .07, rgb('#FFF6D8'), .065, 12)
    stripes(S, 'strR', 3.75, 2.4, 1.3, .9, RED, CREAM, 6); stripes(S, 'strT', 5.1, 2.4, 1.3, .9, TEAL, CREAM, 6)
    x, y, w, h = cell('rug', 3.75, 3.4, 2.65, .9); flat(S, x, y, w, h, rgb('#B8352B'), .004); [flat(S, x, y + a, w, b, c, .008) for a, b, c in ((0, .06, BLK), (.84, .06, BLK), (.1, .03, CREAM), (.77, .03, CREAM))]
    for k in range(5): a = x + .265 + k * .53; [dia(S, a, y + .45, .25 * q, .26 * q, c, .012 + z) for q, c, z in ((1, BLK, 0), (.82, (YEL, CREAM)[k % 2], .004), (.55, rgb('#B8352B'), .008), (.25, (CREAM, YEL)[k % 2], .012))]; [S.poly([(a + .265 - .1, y + .45 + e * .28), (a + .265 + .1, y + .45 + e * .28), (a + .265, y + .45 + e * .1)], CREAM, .012) for e in (-1, 1) if k < 4]
    x, y, w, h = cell('brass', 6.45, 2.4, 1.5, 1.5); a, b = x + .75, y + .75; [disc(S, a, b, r, c, z, 30) for r, c, z in ((.75, BRS2, .004), (.72, mix(BRS, BRSL, .55), .01), (.6, BRS2, .014), (.57, mix(BRS, BRSL, .7), .018), (.27, BRSL, .022), (.245, mix(BRS, BRSL, .4), .026))]; star(S, a, b, .23, BRS2, .03, .5, 8)
    for k in range(16): t = 6.28319 * k / 16; dia(S, a + .42 * math.cos(t), b + .42 * math.sin(t), .05, .08, BRS, .024); disc(S, a + .66 * math.cos(t + .2), b + .66 * math.sin(t + .2), .024, BRSL, .024, 7)
    x, y, w, h = cell('nj', 0, 4.4, 4.6, 1); flat(S, x, y, w, h, mix(NJ, NJ2, .5), .003)   # مداميك طين بارزة كبيوت نجران
    for r in range(4): c = vary(mix(NJ, NJL, .62), .04); S.block(x - .02, y + r * .25 + .004, x + w + .02, y + r * .25 + .246, c, .03, .03); [S.poly([(u, y + r * .25 + .08), (u + l, y + r * .25 + .085), (u + l * .8, y + r * .25 + .105)], mix(c, W1, .3), .034) for u, l in ((R.uniform(x, x + w - .3), R.uniform(.08, .25)) for _ in range(9))]
    x, y, w, h = cell('rock', 4.7, 4.4, 3.25, 1.5); b = y   # طبقات صخر رملي
    flat(S, x, y, w, h, SND[0], .002); k = 0
    while b < y + h - .02:   # حدود متعرجة لا مستقيمة، وفوق كل طبقة خط ضوء
        t = min(R.uniform(.14, .34), y + h - b); c = vary((SND[0], SND[2], SND[4], SND[1], SND[2], SND[0], SND[3])[k % 7], .05); f = [R.uniform(-.045, .045) for _ in range(15)]; e = [(x + w * i / 14, min(y + h, max(y, b + f[i]))) for i in range(15)]; S.poly(e + [(x + w, y + h), (x, y + h)], c, .004 + k * .004); S.poly(e + [(u, v + .028) for u, v in e[::-1]], mix(c, W1, .32), .0055 + k * .004)
        for _ in range(5): u, l, v = R.uniform(x, x + w - .5), R.uniform(.15, .5), b + R.uniform(.07, max(.08, t)); v < y + h - .05 and S.poly([(u, v), (u + l * .5, v - .018), (u + l, v), (u + l * .5, v + .022)], mix(c, rgb('#8A4A22'), .3), .006 + k * .004)
        b += t; k += 1
    planks(S, 'wood', 0, 5.5, 4.6, .9, rgb('#B0743F'), 7, 0); weave(S, 'weave', 4.7, 6, 1.6, .7, rgb('#D9B26A'), rgb('#A8472F'))
    x, y, w, h = cell('mat', 6.4, 6, 1.55, .85); flat(S, x, y, w, h, rgb('#8A6A2C'), .003)   # سعف مرصوص
    for k in range(70): a = R.uniform(x, x + w - .02); l = R.uniform(.35, .8); b = y + R.uniform(0, h - l * .9); s = R.uniform(-.05, .05); q = R.uniform(.018, .035); S.face([(a - q, b, .01 + k * .001), (min(x + w, a + q), b, .01 + k * .001), (max(x, min(x + w, a + s)), min(y + h, b + l), .02 + k * .001)], vary(R.choice((rgb('#C9A24F'), rgb('#E0BD6C'), rgb('#B08A3A'))), .08))
    x, y, w, h = cell('mel', 0, 6.5, 2.2, .68); flat(S, x, y, w, h, rgb('#4DA24E'), .004)   # جلد الجح
    for k in range(8): a = x + (k + .5) * w / 8; p = [(a + R.uniform(-.03, .03) + g * R.uniform(.045, .085), y + h * j / 6) for g in (-1,) for j in range(7)]; p2 = [(2 * a - u + R.uniform(-.02, .02), v) for u, v in p[::-1]]; S.poly(p + p2, rgb('#1F6A35'), .01)
    x, y, w, h = cell('crt', 2.3, 6.5, 1.7, .68); flat(S, x, y, w, h, WOOD2, .003); [S.block(x, y + .03 + k * .22, x + w, y + .2 + k * .22, vary(rgb('#C98F52'), .06), .05, .02) for k in range(3)]; [S.block(x + a, y, x + a + .13, y + h, rgb('#A86E3A'), .05, .02, .05) for a in (0, 1.57, .78)]; [disc(S, x + a + .065, y + .115 + k * .22, .02, IRON, .11, 6) for a in (0, 1.57, .78) for k in range(3)]
    x, y, w, h = cell('tile', 6.4, 6.95, .95, .95); S.block(x, y, x + w, y + h, rgb('#EFE6D6'), .05, .05); [S.block(x + .1, y + .1, x + w - .1, y + h - .1, rgb('#F8F1E4'), .02, .03, .05)]; [disc(S, x + a, y + b, r, rgb('#DCCDB2'), .073, 7) for a, b, r in ((.27, .3, .035), (.66, .24, .025), (.5, .64, .04), (.24, .7, .025), (.74, .68, .03))]; [S.poly([(x + a, y + b), (x + a + .1 * c, y + b), (x + a, y + b + .1 * d)], rgb('#D8C4A0'), .074) for a, b, c, d in ((.13, .13, 1, 1), (.82, .13, -1, 1), (.13, .82, 1, -1), (.82, .82, -1, -1))]
    leafcell(S, 'leaf', 4.7, 6.8, 1.6, 1.15, (LEAFD, LEAF, LEAF, LEAF2), 80, .24); cell('trim', 4.7, 6.8, 1.6, 1.15)
    cell('bark', 0, 7.27, 4.3, .7); flat(S, 0, 7.27, 4.3, .72, nature.TR2, .004)
    for r in range(4):
        for k in range(15): a = k * .3 + (r % 2) * .15 - .1; b = 7.27 + r * .175 - .03; c = vary((nature.TR, nature.TR3, nature.TR)[(k + r) % 3], .1); a < 4.0 and (S.face([(a + .03, b + .04, .03), (a + .27, b + .04, .03), (a + .15, b + .2, .1)], c), S.face([(a + .03, b + .04, .03), (a + .15, b + .2, .1), (a + .15, b + .22, .01), (a, b + .07, .01)], mix(c, nature.TR2, .5)), S.face([(a + .27, b + .04, .03), (a + .3, b + .07, .01), (a + .15, b + .22, .01), (a + .15, b + .2, .1)], mix(c, nature.TR2, .5)))
    white(S, 7.5, 7.5, .35); return S

# ---------------------------------------------------------------- المجلس
def majlis():   # جدار 17×7، واجهته y=0: وزرة وشريط جص وكوّات ونوافذ مثلثة وخشب سقف
    P = Piece(); L = 8.5; wallq(P, -L, 0, L, 1.05, 0, 'mud', 4.25, 1, 1, None, mix(MUD2, W1, .15), .5); wallq(P, -L, 1.05, L, 4.42, 0, 'mud', 3.4, 1, 1, None, W1, .3); wallq(P, -L, 4.42, L, 5.98, -.02, 'gyp', 4.25, 1, 1, None, W1, .3); wallq(P, -L, 5.98, L, 7, 0, 'mud', 4.25, 1, .7, None, MUDL, .3)
    [P.box(T(0, -.06, z), 17, .16, h, PLA, 1, .035) for z, h in ((1.0, .13), (4.36, .1), (5.94, .1))]
    for x, w, k in ((-1.02, .95, 0), (5.35, .95, 1), (6.9, .95, 2)):
        arch(P, x, 0, 2.05, w, .95, .12, mix(MUDD, BLK, .25), 5, .17, PLA, .04); P.box(T(x, -.1, 1.93), w + .5, .3, .13, PLA, 1, .035)
        if k == 0: lantern(P, x, -.14, 2.06, .95)
        elif k == 1: dallah(P, x, -.16, 2.06, .62, 8, .03, ry=.4)
        else: jar(P, x, -.16, 2.06, .26, rgb('#3E7FB5'), 8)
    for k in range(11): x = -7.7 + k * 1.54; P.q([(x - .3, -.012, 6.16), (x + .3, -.012, 6.16), (x, -.012, 6.72)], GLOW, None, 0, 0); P.q([(x - .4, -.006, 6.08), (x + .4, -.006, 6.08), (x, -.006, 6.84)], PLA, None, 0, 0)
    for k in range(12): x = -8 + k * 1.45; beam(P, (x, .1, 6.98), (x, -1.15, 6.92), .13, vary(WOOD, .08), .04)
    return P, 7
def door():   # باب نجدي بإطار جص: 3.2×4.1
    P = Piece(); P.box(T(0, 0, 0), 2.75, .28, 3.75, PLA, 1, .06); pt(P, side(0, -.14, .02, 0), 2.35, 3.5, 'door', W1, .07, .03); [pt(P, side(s * 1.26, -.13, .1 + k * .72, 0), .2, .66, 'sadb', PLA, .02, .01) for s in () for k in range(5)]; P.box(T(0, -.05, 3.72), 3.2, .42, .24, PLA, 1, .05)
    n = 7; [P.box(T(-1.35 + k * .45, -.02, 3.95), .38, .26, .42, PLA, .1, .04) for k in range(n)]; P.box(T(0, -.3, 0), 3, .7, .14, MUDL, 1, .05); beam(P, (.72, -.27, 1.75), (.72, -.27, 1.35), .05, IRON, .025); ico(P, .72, -.27, 1.3, .1, IRON, 6, 4, .025); return P, 4
def wajar():   # وجار القهوة: دكة جص بموقد جمر، ورفوف كوّات فيها دلال وفناجيل
    P = Piece(); P.box(T(0, -.62, 0), 4.3, 1.3, .86, PLA, 1, .06); P.box(T(0, -.65, .84), 4.45, 1.42, .1, MUDL, 1, .045); [pt(P, side(-1.62 + k * 1.08, -1.27, .1, 0), .98, .68, 'panl', W1, .03, .01, .5) for k in range(4)]
    P.box(T(0, -.06, .9), 3.9, .3, 3.1, MUD2, 1, .055); P.box(T(0, -.1, 3.98), 4.2, .42, .16, PLA, 1, .045); [P.box(T(-1.75 + k * .5, -.08, 4.12), .4, .28, .42, PLA, .12, .035) for k in range(8)]
    for j, z in enumerate((1.3, 2.55)):
        for k in range(4): x = -1.44 + k * .96; arch(P, x, -.21, z, .7, .62, .07, mix(MUDD, BLK, .35), 4, .1, PLA, 0)
        P.box(T(0, -.34, z - .1), 3.9, .34, .1, PLA, 1, .035); [dallah(P, -1.44 + k * .96, -.36, z, .5, 6, 0, ry=.35 - .7 * (k % 2)) if (k + j) % 2 == 0 else [lathe(P, -1.44 + k * .96 + dx, -.36, z, [(.07, 0), (.12, .16)], c, 6, 0, CREAM) for dx, c in ((-.15, RED), (.13, TEAL))] for k in range(4)]
    P.box(T(1.0, -.68, .92), 1.35, .82, .1, BLK, .9, .03); [P.box(T(1.0 + dx, -.68 + dy, 1.0), .2, .17, .1, c, .7) for dx, dy, c in ((-.35, .1, rgb('#FF7A2C')), (0, -.12, rgb('#FFC24A')), (.3, .08, rgb('#E8492F')), (-.1, .2, rgb('#FF9A3C')), (.42, -.2, rgb('#FF7A2C')), (-.45, -.2, BLK))]; dallah(P, .75, -.62, 1.02, .85, 8, .035, ry=-.5); dallah(P, 1.32, -.76, 1.02, .66, 7, .035, ry=.4); dallah(P, -1.4, -.8, .94, .9, 8, .035, ry=2.6); [lathe(P, -.75 + k * .27, -.86 + .12 * (k % 2), .94, [(.07, 0), (.12, .17)], CREAM, 6, .025, rgb('#C98A3C')) for k in range(4)]; return P, 4.4
def masnad():   # مسند سدو على الجدار: 1.9 طولًا
    P = Piece(); P.box(T(0, 0, 0), .78, 1.9, 1.02, rgb('#B8352B'), .9, .06, None, False, .1)
    for s in (1, 3): pt(P, side((.395 if s == 1 else -.395), 0, .12, s), 1.72, .74, 'sadu', W1, .02, .01, .6)
    P.box(T(-.52, 0, 0), 1.25, 1.95, .3, rgb('#8E2C25'), .97, .05, None, False, .05); return P, 1
def tray():   # صينية نحاس: نصف قطرها 1
    P = Piece(); n = 26; rr = lambda r, z: ring(0, 0, z, r, n); c = CELL['brass']; u = lambda q: [((c[0] + .75 + q * .74 * math.cos(6.28319 * k / n)) / 8, (c[1] + .75 - q * .74 * math.sin(6.28319 * k / n)) / 8) for k in range(n)]; UA, UB = u(.99), u(.03); A, B = rr(.95, .3), rr(.03, .3)
    P.rings([rr(.84, .06), rr(.96, .2), rr(1.0, .36), rr(.97, .37), rr(.95, .3)], [BRS2, BRS, BRSL, BRS2]); [P.q([A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]], W1, [UA[k], UA[(k + 1) % n], UB[(k + 1) % n], UB[k]], 0, .4) for k in range(n)]; [ico(P, .985 * math.cos(6.28319 * k / 18), .985 * math.sin(6.28319 * k / 18), .38, .035, BRSL, 5, 3, 0) for k in range(18)]
    P.rings([ring(0, 0, .02, .88, n), ring(0, 0, .22, 1.015, n), ring(0, 0, .37, 1.035, n), ring(0, 0, .42, 1.03, n), ring(0, 0, .39, .94, n)], ink=1); return P, .4
def teapot():   # براد شاي أزرق
    P = Piece(); B, B2 = rgb('#3F7FB5'), rgb('#2C5F8C'); lathe(P, 0, 0, 0, [(.34, 0), (.52, .14), (.56, .4), (.42, .72), (.3, .8)], [B2, B, mix(B, W1, .18), B], 14, .055); lathe(P, 0, 0, .8, [(.33, 0), (.3, .08), (.1, .2), (.05, .22), (.1, .3), (.07, .38)], [CREAM, B, B, YEL, YEL], 10, .04, YEL); pts = [(.44, 0, .3), (.74, 0, .5), (.92, 0, .8)]; [beam(P, a, b, r, B, .045, 1) for a, b, r in zip(pts, pts[1:], (.12, .085))]
    a = [(-.5, 0, .28), (-.86, 0, .34), (-.94, 0, .62), (-.72, 0, .82), (-.4, 0, .72)]; [beam(P, p, q, .055, B2, .04, 0) for p, q in zip(a, a[1:])]
    for k in range(6): t = 6.28319 * k / 6 + .5; M = T(.565 * math.cos(t), .565 * math.sin(t), .34, t + math.pi / 2) @ Matrix.Rotation(math.pi / 2, 4, 'X'); P.q([M @ Vector(p) for p in ((-.1, 0, .012), (0, -.12, .012), (.1, 0, .012), (0, .12, .012))], (YEL, CREAM)[k % 2])
    return P, 1.2
def cup():   # بيالة شاي بحزام أحمر وصحنها
    P = Piece(); n = 16; lathe(P, 0, 0, 0, [(.36, 0), (.5, .07), (.48, .1), (.3, .07)], [CREAM, W1, CREAM], n, .05, CREAM); G = rgb('#F6E3BE'); TEA = rgb('#B8641F'); lathe(P, 0, 0, .06, [(.25, 0), (.3, .1), (.3, .28), (.31, .34), (.36, .56), (.38, .76)], [TEA, RED, rgb('#C8742A'), RED, G], n, .05, rgb('#A85A1C')); P.rings([ring(0, 0, .825, .385, n), ring(0, 0, .83, .33, n)], W1); P.q(ring(0, 0, .815, .335, n), rgb('#A85A1C'), None, 0, .2); [P.box(T(.1, .06, .815, .6), .12, .05, .012, LEAF), P.box(T(-.04, -.08, .815, 1.9), .12, .05, .012, LEAF2)]; return P, .9
def floorlamp():   # فانوس قائم 2.7
    P = Piece(); lathe(P, 0, 0, 0, [(.36, 0), (.34, .1), (.12, .22), (.09, .5)], [BRS2, BRS, BRS2], 9, .05); beam(P, (0, 0, .4), (0, 0, 1.9), .055, BRS2, .04, 0); [lathe(P, 0, 0, z, [(.06, 0), (.13, .07), (.06, .14)], BRS, 8, .03) for z in (.95, 1.75)]; lantern(P, 0, 0, 1.88, 1.05); return P, 2.8
def burner():   # مبخرة
    P = Piece(); P.box(T(0, 0, 0), .5, .5, .1, BRS2, 1, .04); P.box(T(0, 0, .1), .34, .34, .22, RED, .6, .04); P.box(T(0, 0, .32), .24, .24, .3, YEL, 2.0, .04); P.box(T(0, 0, .6), .36, .36, .04, BLK); [P.box(T(a, b, .63), .1, .1, .06, c) for a, b, c in ((-.08, .05, rgb('#FF7A2C')), (.08, -.06, rgb('#E8492F')))]; return P, .7

# ---------------------------------------------------------------- نجران
def najran(far=0):   # بيت طين 3.6×3×10 بخمسة أدوار تضيق لأعلى، وحواف مرفوعة عند الأركان، ونوافذ بيضاء وقمرية
    P = Piece(); n = 5; H = 2.0; w, d = 3.6, 3.0; E = []
    for i in range(n):
        k = 1 - i * .045; z = i * H; W, D = w * k, d * k; clad(P, 0, 0, z, W, D, H - .1, 'nj', i * .7, 1, W1, 0, .985, None, .5, .02, .98); P.box(T(0, 0, z + H - .12), W + .12, D + .12, .14, NJL if i < n - 1 else PLA, 1, 0); [P.box(T(sx * (W / 2 - .02), sy * (D / 2 - .02), z + H), .26, .26, .2, NJL, .35) for sx in (-1, 1) for sy in ((-1, 1) if not far else (-1,)) if i < n - 1]
        E += [[Vector((sx * (W / 2 + .09), sy * (D / 2 + .09), zz)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for zz in (z, z + H)]
        if i:
            for j in range(2 if i % 2 else 3 if not far else 2): m = 2 if i % 2 or far else 3; pt(P, side((j - (m - 1) / 2) * W / m, -D / 2 + .01, z + .42, 0), .74, 1.1, 'win', W1, .06, .02, .6)
            if not far: [pt(P, side(s * (W / 2 - .01), 0, z + .42, 1 if s > 0 else 3), .74, 1.1, 'win', W1, .06, .02, .6) for s in (-1, 1)]
    P.rings(E, ink=1); k = 1 - (n - 1) * .045; W, D = w * k, d * k; z = n * H; m = 6
    for y, q in ((-D / 2 + .16, 0), (D / 2 - .16, 1)):
        if not (far and q): [P.box(T(-W / 2 + .28 + j * (W - .56) / (m - 1), y, z), .44, .28, .5 if 0 < j < m - 1 else .85, PLA, .18, .055 if not far else 0) for j in range(m)]
    if not far: [P.box(T(s * (W / 2 - .16), (j - .5) * .9, z), .28, .44, .5, PLA, .18, .05) for s in (-1, 1) for j in range(2)]
    pt(P, side(0, -d / 2 + .02, 0, 0), 1.05, 1.62, 'door', W1, .08, .02); P.box(T(0, -d / 2 - .02, 1.6), 1.4, .2, .16, PLA, 1, .04); [P.box(T(s * .62, -d / 2 - .01, 0), .16, .14, 1.62, PLA, 1, .035) for s in (-1, 1)]; return P, 10.8
def yard():   # سور حوش: وحدة 6 أمتار بارتفاع 2
    P = Piece(); clad(P, 0, 0, 0, 6, .7, 1.6, 'nj', 0, .75, W1, 0, .98, NJL, .7); e = lambda z, l: [Vector((u * 3, v * (.35 + l), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; A, B = e(0, .08), e(1.68, .08); [P.hull([A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]]) for k in (0, 2)]; P.hull(B); [P.box(T(-2.7 + k * .6, 0, 1.58), .46, .32, .44, PLA, .16, .05) for k in range(10)]; [P.q([(x - .13, -.365, .82), (x + .13, -.365, .82), (x, -.365, 1.12)], BLK, None, 0, 0) for x in (-2.4, -1.2, 0, 1.2, 2.4)]; return P, 2
def pot():   # قدر عزيمة على ثلاث أحجار وفيه رز ولحم
    P = Piece(); C, C2 = rgb('#A9B2B8'), rgb('#7E888E'); [ico(P, .7 * math.cos(a), .7 * math.sin(a), .14, .24, rgb('#8F8472'), 6, 4, .04, .8) for a in (.5, 2.6, 4.7)]; lathe(P, 0, 0, .3, [(.8, 0), (1.0, .2), (1.02, .8), (1.12, .86), (1.12, .95), (.96, .95)], [C2, C, mix(C, W1, .3), C, C2], 18, .065); P.q(ring(0, 0, 1.18, .97, 18), rgb('#F4DFA8'), None, 0, .3); [P.box(T(s * 1.16, 0, .92), .3, .5, .12, C2, 1, .04) for s in (-1, 1)]; r = random.Random(3); [ico(P, .6 * r.uniform(-1, 1), .6 * r.uniform(-1, 1), 1.2, r.uniform(.13, .22), c, 6, 4, .03, .8) for c in (rgb('#9C5A2E'), rgb('#B86F3C'), rgb('#9C5A2E'), ORG, rgb('#8A4B25'))]; [P.q([(x, y, 1.25), (x + .1, y + .03, 1.27), (x + .02, y + .1, 1.27)], c) for x, y, c in ((-.4, -.4, LEAF), (.35, -.5, RED), (.5, .3, LEAF), (-.1, -.6, ORG), (0, .5, RED))]; return P, 1.4
def rug():   # سفرة سدو: وحدة 3 عرضًا و1 عمقًا، تُكرر وتُمد
    P = Piece(); P.box(T(0, 0, 0), 3, 1, .07, rgb('#8E2C25'), 1, 0); P.q([(-1.5, -.5, .075), (1.5, -.5, .075), (1.5, .5, .075), (-1.5, .5, .075)], W1, cuv('rug', 0, 0, 1, 1), 0, .2); A = [Vector((u * 1.5, v * .515, z)) for z in (0, .1) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.hull([A[0], A[1], A[5], A[4]]); P.hull([A[2], A[3], A[7], A[6]]); P.hull([Vector((-1.5, -.515, .068)), Vector((1.5, -.515, .068)), Vector((1.5, .515, .068)), Vector((-1.5, .515, .068))]); return P, .1
def stand():   # قاعدة خشب منقوشة للبرج: نصف قطرها 1 وارتفاعها 1 (تُمد)
    P = Piece(); n = 20; P.rings([ring(0, 0, 0, .92, n), ring(0, 0, .16, .94, n), ring(0, 0, .3, .78, n), ring(0, 0, .72, .8, n), ring(0, 0, .84, 1.0, n), ring(0, 0, 1.0, 1.02, n)], [WOOD2, WOOD, W1, WOOD, WOOD3], lambda i, k: cuv('sadu', (k * .1) % 1, 0, (k * .1) % 1 + .1, 1) if i == 2 else None); P.q(ring(0, 0, 1.0, 1.02, n), rgb('#C98F52')); P.q(ring(0, 0, 1.01, .86, n), rgb('#B87B42')); P.rings([ring(0, 0, 0, .98, n), ring(0, 0, .2, 1.0, n), ring(0, 0, .82, 1.06, n), ring(0, 0, 1.06, 1.08, n)], ink=1); P.hull(ring(0, 0, 1.0, 1.08, n)); return P, 1

# ---------------------------------------------------------------- صخر ورمل
def cliff():   # جرف رملي بطبقات: وحدة 4 عرضًا و7 ارتفاعًا و5 عمقًا، واجهته عند y=0
    P = Piece(); r = random.Random(5); X = [-2, -.9, .3, 1.3, 2]; Y = [r.uniform(-.35, .3) for _ in X]; Z = (0, 2.3, 4.6, 6.75)
    for i in range(4):
        for j in range(3): o = lambda q, z: q - z * .03 + .22 * math.sin(z * 2.1 + i); a, b = X[i], X[i + 1]; P.q([(a, Y[i] - .1 * (2 - j), Z[j]), (b, Y[i + 1] - .1 * (2 - j), Z[j]), (b, Y[i + 1] - .1 * (1 - j), Z[j + 1]), (a, Y[i] - .1 * (1 - j), Z[j + 1])], vary(W1, .05), cuv('rock', (i * .25 + j * .13) % .7, 0, (i * .25 + j * .13) % .7 + .3, 1), 0, .4)
    T0 = [(x, y - .28, 6.7) for x, y in zip(X, Y)]; T1 = [(x, y - .28, 7.0) for x, y in zip(X, Y)]; [P.q([T0[i], T0[i + 1], T1[i + 1], T1[i]], rgb('#F3CB96')) for i in range(4)]; P.q(T1 + [(2, 5, 7.0), (-2, 5, 7.0)], rgb('#F6D3A2')); P.q([(-2, 5, 0), (-2, Y[0], 0), (-2, Y[0] - .2, 7), (-2, 5, 7)], SND[1]); P.q([(2, Y[-1], 0), (2, 5, 0), (2, 5, 7), (2, Y[-1] - .2, 7)], SND[1]); l = .09; H = [Vector((x, y - .28 - l, 7 + l)) for x, y in zip(X, Y)]; P.hull(H + [Vector((2, 5, 7 + l)), Vector((-2, 5, 7 + l))]); [P.hull([Vector((X[i], Y[i] - .4 - l, 0)), Vector((X[i + 1], Y[i + 1] - .4 - l, 0)), H[i + 1], H[i]]) for i in range(4)]
    for k in range(5): x = r.uniform(-1.6, 1.6); s = r.uniform(.14, .32); ico(P, x, -.5 - r.random() * .3, s * .5, s, SND[k % 5], 5, 3, .04, .8)
    return P, 7
def elephant():   # جبل الفيل من بعيد: الهيئة نفسها التي في land.js بطبقات صخر
    P = Piece(); O = [(-3.5, 0), (-3.7, 1.1), (-3.55, 2.3), (-3, 3.5), (-2, 4.35), (-.7, 4.75), (.9, 4.7), (2.3, 4.2), (3.3, 3.2), (3.7, 1.8), (3.8, 0), (.55, 0), (.4, 1.2), (-.1, 2.05), (-.95, 2.5), (-1.75, 2.35), (-2.2, 1.5), (-2.3, 0)][::-1]; d = .5; f = [(x, -d, z) for x, z in O]; c = CELL['rock']; uvs = [((c[0] + .05 + (x + 3.8) / 7.7 * (c[2] - .1)) / 8, (c[1] + c[3] - .05 - z / 4.8 * (c[3] - .1)) / 8) for x, z in O]; P.q(f, W1, uvs, 0, 0); n = len(O)
    for i in range(n): a, b = O[i], O[(i + 1) % n]; P.q([(b[0], -d, b[1]), (a[0], -d, a[1]), (a[0], d, a[1]), (b[0], d, b[1])], SND[2], a=0)
    l = .07; m = [sum(p[0] for p in O) / n, 2.2]
    for i in range(n): a, b = O[i], O[(i + 1) % n]; q = Vector((b[0] - a[0], 0, b[1] - a[1])).normalized(); w = Vector((q.z, 0, -q.x)) * l; A, B = Vector((a[0], 0, a[1])) + w, Vector((b[0], 0, b[1])) + w; P.hull([B + Vector((0, -d - l, 0)), A + Vector((0, -d - l, 0)), A + Vector((0, d, 0)), B + Vector((0, d, 0))]); P.hull([A + Vector((0, -d - l, 0)), B + Vector((0, -d - l, 0)), Vector((*[b[0], -d - l], b[1])), Vector((*[a[0], -d - l], a[1]))])
    return P, 4.8
def block():   # حجر رملي بآثار إزميل وفوقه مطرقة
    P = Piece(); tbox(P, T(0, 0, 0), 1.5, 1.3, .9, lambda q: cuv('rock', .1 + q * .2, .1, .4 + q * .2, .9), rgb('#F6D3A2'), 1, .06, .06); tbox(P, T(.1, .05, .9, .3), 1.05, .95, .62, lambda q: cuv('rock', .5 - q * .1, .2, .75 - q * .1, .8), rgb('#FBE3BC'), 1, .055, .05); beam(P, (-.55, -.45, .96), (.02, -.62, 1.0), .045, WOOD3, .03); P.box(T(-.6, -.44, .9, -.3), .2, .36, .2, IRON, 1, .035); return P, 1.6
def scaffold():   # سقالة نحّات: أعمدة وسلّم ومنصة. 3.4×5.2
    P = Piece(); [beam(P, (x, y, 0), (x * .97, y, 5.2), .075, vary(WOOD, .08), .04) for x in (-1.6, 1.6) for y in (-.5, .5)]
    for z in (1.7, 3.5): P.box(T(0, 0, z), 3.6, 1.35, .12, W1, 1, .045, lambda q: cuv('wood', 0, 0, .7, .3)); P.f[-1] = (P.f[-1][0], W1, cuv('wood', 0, 0, .75, 1), 0, .7); beam(P, (-1.75, -.56, z - .08), (1.75, -.56, z - .08), .06, WOOD3, .03)
    beam(P, (-1.6, -.55, .2), (1.6, -.55, 1.6), .05, WOOD3, .03); beam(P, (1.6, -.55, 1.9), (-1.6, -.55, 3.4), .05, WOOD3, .03); [beam(P, (x, -1.15, 0), (x, -.62, 3.7), .05, WOOD3, .03) for x in (.55, 1.15)]; [beam(P, (.55, -1.12 + k * .062, .3 + k * .42), (1.15, -1.12 + k * .062, .3 + k * .42), .035, WOOD, .02) for k in range(8)]; jar(P, -1.0, 0, 1.82, .2); P.box(T(-.3, .05, 1.82), .5, .4, .3, SND[2], 1, .035); return P, 5.2
def plinth():   # مصطبة الحجر: 7.4×3.4×1.15 بإفريز منقوش
    P = Piece(); P.box(T(0, 0, 0), 7, 3, .92, W1, 1, 0, lambda q: cuv('rock', .05, .3, .95 if q % 2 == 0 else .5, .9)); P.box(T(0, 0, .87), 7.4, 3.4, .28, rgb('#F3CB96'), 1, .08, None, False, .05); hullbox(P, -3.5, -1.5, 0, 3.5, 1.5, .84, .08, 0); [pt(P, side(-2.8 + k * 1.4, -1.5, .1, 0), 1.2, .62, 'panl', (.98, .86, .66), .05, .02, .5) for k in range(5)]; [ico(P, x, -1.95 - .2 * (k % 2), .1, .2, SND[k], 5, 3, .035, .8) for k, x in enumerate((-3.1, -2.6, 2.9, 3.3))]; return P, 1.15
def dune():   # كثيب بحدّ وسفح: عرضه 13 وعمقه 7.. يُمد
    P = Piece(); n = 11; W, D = 6.5, 4.5; a, b, c = rgb('#F1C27A'), rgb('#D89A50'), rgb('#F8D898'); rx = [-1 + 2 * k / (n - 1) for k in range(n)]; cr = [Vector((x * W, .7 * math.sin(x * 2.6) - .3, 2.2 * (1 - x * x) ** 1.35 + .02)) for x in rx]; fr = [Vector((x * W * 1.04, -D * (1 - x * x) ** .5 - .05, 0)) for x in rx]; bk = [Vector((x * W, D * .8 * (1 - x * x) ** .5 + .05, 0)) for x in rx]; md = [f.lerp(q, .52) + Vector((0, 0, -.18 * (1 - x * x))) for f, q, x in zip(fr, cr, rx)]
    for k in range(n - 1): P.q([fr[k], fr[k + 1], md[k + 1], md[k]], a, None, 1, .2); P.q([md[k], md[k + 1], cr[k + 1], cr[k]], c, None, 1, .2); P.q([cr[k], cr[k + 1], bk[k + 1], bk[k]], b, None, 0, .2); o = Vector((0, -.05, .09)); P.hull([fr[k] + o, fr[k + 1] + o, cr[k + 1] + o, cr[k] + o]); P.hull([cr[k] + o, cr[k + 1] + o, bk[k + 1] + Vector((0, .1, 0)), bk[k] + Vector((0, .1, 0))])
    return P, 2.2

# ---------------------------------------------------------------- المخيم
def tent():   # بيت شعر 9.4×4.6×4.3 مفتوح من الأمام: أحزمة سدو، وأعمدة، وحبال، وداخله مساند وفانوس
    P = Piece(); w, d = 4.7, 2.3; pr = [(-w, .02), (-w * .94, 1.5), (-w * .52, 3.25), (0, 4.3), (w * .52, 3.25), (w * .94, 1.5), (w, .02)]; ys = [-d, -d * .33, d * .33, d]; sg = (0, .22, .22, 0)
    for i, ((a, z), (b, y)) in enumerate(zip(pr, pr[1:])):
        for j in range(3): s0, s1 = sg[j], sg[j + 1]; P.q([(a, ys[j], z - s0), (b, ys[j], y - s0), (b, ys[j + 1], y - s1), (a, ys[j + 1], z - s1)], (GOAT, mix(GOAT, W1, .07), GOAT)[j], None, 0, .4)
        for v0, v1 in ((-d - .03, -d + .72), (d * .33 - .3, d * .33 + .3)): s = 0 if v0 < -1 else .2; u = cuv('sadu', i / 6, 0, (i + 1) / 6, 1); P.q([(a, v0, z + .03 - s), (b, v0, y + .03 - s), (b, v1, y + .03 - s * 1.0 - (.07 if v0 < -1 else 0)), (a, v1, z + .03 - s - (.07 if v0 < -1 else 0))], W1, u, 0, .2)
        P.q([(b, -d, y - .1), (a, -d, z - .1), (a, d, z - .1), (b, d, y - .1)], mix(GOAT, BUR, .3), None, 0, .3)
    P.q([(x, d - .05, z) for x, z in pr], mix(GOAT, BUR, .35), None, 0, .4); Z0 = 2.25; [P.q([(-w * .9 + k * w * .36, d - .12, .9), (-w * .9 + (k + 1) * w * .36, d - .12, .9), (-w * .9 + (k + 1) * w * .36, d - .12, Z0), (-w * .9 + k * w * .36, d - .12, Z0)], W1, cuv('sadu', k * .2, 0, k * .2 + .2, 1), 0, .3) for k in range(5)]
    o = [[Vector((x * 1.022, y, z + .1)) for x, z in pr] for y in (-d - .1, d + .1)]; i_ = [[Vector((x * .985, y, z - .17)) for x, z in pr] for y in (-d - .1, d + .1)]; [(P.hull([o[0][k], o[0][k + 1], o[1][k + 1], o[1][k]]), P.hull([i_[0][k], i_[0][k + 1], o[0][k + 1], o[0][k]])) for k in range(6)]
    [beam(P, (x, -d + .12, 0), (x, -d + .12, z), .085, WOOD3, .04, 0) for x, z in ((-w * .52, 3.15), (0, 4.2), (w * .52, 3.15))]; [(beam(P, (x * w * .94, y, 1.5), (x * (w + 1.3), y * 1.2, .08), .028, CREAM, 0, 0), P.box(T(x * (w + 1.3), y * 1.2, 0), .16, .16, .36, WOOD2, .7, .03)) for x in (-1, 1) for y in (-d + .1, d - .1)]
    [P.box(T(-3.1 + k * 1.24, d - .62, 0), 1.16, .62, .8, (BUR, RED)[k % 2], .92, .045, None, False, .08) for k in range(6)]; P.box(T(0, .4, 0), 7.6, 2.6, .05, rgb('#8E2C25')); lantern(P, 1.55, -.9, 2.35, .8, hang=.5); lantern(P, -1.55, -.9, 2.35, .8, hang=.5); return P, 4.3
def session():   # جلسة: مركى وفرش ودلة وتمر. عرضها 3.4
    P = Piece(); P.box(T(0, 0, 0), 3.5, 1.5, .1, BUR, 1, .04); P.q([(-1.68, -.68, .105), (1.68, -.68, .105), (1.68, .68, .105), (-1.68, .68, .105)], W1, cuv('rug', 0, 0, 1, 1), 0, .4)
    for x, c in ((-1.0, 'sadu'), (1.0, 'sadb')): P.box(T(x, .35, .1), 1.2, .62, .62, BUR, .9, .05, None, False, .1); pt(P, side(x, .03, .2, 0), 1.06, .42, c, W1, .02, .01, .6)
    dallah(P, .1, -.3, .1, .6, 7, .035, ry=-.6); [lathe(P, .55 + k * .24, -.42 + .1 * (k % 2), .1, [(.06, 0), (.11, .15)], CREAM, 7, .025, rgb('#C98A3C')) for k in range(3)]; basket(P, -.62, -.35, .1, .3, .16, [rgb('#7A3F1E'), rgb('#99552B')], 8, .1, 4, 3, ink=.035); return P, .8
def chest():   # صندوق مبيّت بمسامير نحاس
    P = Piece(); C = rgb('#7E4A28'); P.box(T(0, 0, 0), 1.7, 1.1, .85, W1, 1, .055, lambda q: cuv('crt', 0, 0, 1, 1)); lathe_ = [(0, .85), (.12, 1.1), (.55, 1.2)]; P.box(T(0, 0, .85), 1.76, 1.16, .16, C, 1, .05); P.box(T(0, 0, 1.01), 1.66, 1.06, .2, mix(C, W1, .12), .86, .05); [P.box(T(x, -.57, .1), .1, .05, .7, BRS) for x in (-.62, .62)]; P.box(T(0, -.6, .66), .3, .08, .34, BRS, 1, .03); [ico(P, -.4 + k * .2, -.58, .3, .035, BRSL, 5, 3, 0) for k in range(5)]; return P, 1.2
def rope():   # حبل الممر: وحدة 4 أمتار بوتدين وشراشيب
    P = Piece(); f = lambda u: Vector((0, -2 + 4 * u, .66 - .2 * math.sin(math.pi * u))); [beam(P, f(k / 6), f((k + 1) / 6), .035, CREAM, .025, 0) for k in range(6)]; P.box(T(0, -2, 0), .19, .19, .86, WOOD, .8, .045); P.box(T(0, -2, .84), .24, .24, .1, YEL, .7, .03)
    for k in range(1, 6): p = f(k / 6); P.box(T(p.x, p.y, p.z - .27), .1, .1, .24, (RED, YEL, BLK, YEL, RED)[k - 1], .5, .025, None, True)
    return P, .9
def scrub():   # رمث: حزمة أعواد جافة
    P = Piece(); r = random.Random(3); C = [rgb(c) for c in ('#8F8A3E', '#ABA24E', '#C7BC6A', '#7E7C3A')]
    for k in range(17):
        a = k * 2.4; q = .05 + .2 * r.random(); l = r.uniform(.3, .62); d = Vector((math.cos(a), math.sin(a), 0)); o = d * q; t = o + d * l * .75 + Vector((0, 0, r.uniform(.35, .75))); w = Vector((-math.sin(a), math.cos(a), 0)) * .07; m = o.lerp(t, .55) + Vector((0, 0, .1)); c = C[k % 4]; P.q([o - w, o + w, m + w * 1.2, m - w * 1.2], c, None, 0, .5); P.q([m - w * 1.2, m + w * 1.2, t], mix(c, W1, .15), None, 0, .3); P.q([m - w * 1.2, o - w + Vector((0, 0, .001)), o + w, m + w * 1.2], mix(c, BLK, .25), None, 0, .4)
    ico(P, 0, 0, .12, .2, C[3], 6, 3, .035, .7); return P, .6
def rocks():
    P = Piece(); r = random.Random(9); [nature.stone(P, x, y, s, a, c, 6, r, .055) for x, y, s, a, c in ((0, 0, .8, .3, SND[1]), (.75, -.25, .45, 1, SND[2]), (-.7, -.2, .5, 2, SND[0]))]; return P, .8
def tile():   # بلاطة الممر: 1.82×1.82×0.34، ووسطها عند الأصل (لونها من اللعبة)
    P = Piece(); a, h = .91, .17; B = [(-a, -a), (a, -a), (a, a), (-a, a)]; b = a - .07; C = [(-b, -b), (b, -b), (b, b), (-b, b)]; P.rings([[Vector((*p, -h)) for p in B], [Vector((*p, h - .06)) for p in B], [Vector((*p, h)) for p in C]], [(.86, .82, .76), (1, 1, 1)], None, 0, True, 0, .5); P.q([(*p, h) for p in C], W1, cuv('tile', 0, 0, 1, 1), 0, .2); e = a + .075; E = [(-e, -e), (e, -e), (e, e), (-e, e)]; P.rings([[Vector((*p, -h - .06)) for p in E], [Vector((*p, h + .06)) for p in E]], ink=1); P.hull([Vector((*p, h + .06)) for p in E]); return P, .17

# ---------------------------------------------------------------- مزرعة التمر
def shade():   # مظلة سعف: وحدة 3.2 عرضًا وارتفاعها 4.3
    P = Piece(); w = 3.2; wallq(P, -1.6, 0, 1.6, 3.8, 1.5, 'crt', 1.6, 3, 1, None, (.86, .72, .6), .4); [beam(P, (x, -1.2, 0), (x, -1.2, 4.2), .19, W1, .06, 0) for x in (0,)]; m = len(P.f); P.f[-4:] = [(p, (1.15, 1.05, .95), cuv('bark', .1 * k, 0, .1 * k + .1, 1), 0, 1) for k, (p, c, u, s, a) in enumerate(P.f[-4:])]; P.box(T(0, -1.25, 4.08), w, .32, .26, WOOD2, 1, 0); P.hull([Vector((x, -1.46, z)) for x, z in ((-1.6, 4.03), (1.6, 4.03), (1.6, 4.38), (-1.6, 4.38))])
    A = [(-1.6, -2.0, 4.12), (1.6, -2.0, 4.12), (1.6, 1.8, 4.9), (-1.6, 1.8, 4.9)]; P.q(A, W1, cuv('mat', 0, 0, 1, 1), 0, .3); P.hull([Vector(p) + Vector((0, -.06, .09)) for p in A]); r = random.Random(4)
    for k in range(13): x = -1.6 + (k + .5) * w / 13; l = r.uniform(.55, .95); q = .15; c = vary((rgb('#D9B663'), rgb('#B98F3E'), rgb('#E8CC82'))[k % 3], .06); P.q([(x - q, -1.95, 4.16), (x, -2.12 - l * .2, 4.12 - l), (x + q, -1.95, 4.16)], c, None, 0, .3); P.hull([Vector((x - q - .06, -1.93, 4.2)), Vector((x, -2.1 - l * .2, 4.12 - l - .14)), Vector((x + q + .06, -1.93, 4.2))])
    P.q([(-1.6, -2.02, 4.1), (1.6, -2.02, 4.1), (1.6, -1.98, 4.24), (-1.6, -1.98, 4.24)], WOOD2); return P, 4.9
def dates():   # حصير عليه تمر منشور وزبيلان
    P = Piece(); P.box(T(0, 0, 0), 2.6, 1.7, .05, rgb('#C9A24F'), 1, .035); P.q([(-1.25, -.8, .055), (1.25, -.8, .055), (1.25, .8, .055), (-1.25, .8, .055)], W1, cuv('mat', 0, 0, 1, 1), 0, .3); r = random.Random(5); [ico(P, r.uniform(-1.0, .2), r.uniform(-.6, .6), .12, .12, vary(rgb('#8A4B25'), .15), 5, 3, 0, .8) for _ in range(20)]; basket(P, .8, .3, .05, .42, .42, [rgb('#7A3F1E'), rgb('#99552B'), ORG], 10, .13, 7, 2); return P, .8
def channel():   # حافة ساقي: وحدة 4 أمتار (على محور العمق)
    P = Piece(); clad(P, 0, 0, 0, .4, 4, .3, 'nj', 0, 1, W1, 0, 1, NJL, .4, 0, .4); r = random.Random(2); [P.box(T(0, -1.75 + k * .5, .28, r.uniform(-.06, .06)), .5, .44, .1, vary(NJL, .07), .9, 0) for k in range(8)]; A = [Vector((x, y, z)) for z in (0, .42) for x, y in ((-.27, -2), (.27, -2), (.27, 2), (-.27, 2))]; P.hull([A[1], A[2], A[6], A[5]]); P.hull([A[3], A[0], A[4], A[7]]); P.hull(A[4:]); return P, .4
def belt():   # هيكل السير: وحدة 2.4 طولًا وعرض سيرها 1.7، وسطحه عند 1.27
    P = Piece()
    for s in (-1, 1):
        P.box(T(s * .95, 0, .82), .2, 2.4, .42, W1, 1, 0, lambda q: cuv('wood', .1, .3, .7, .44) if q % 2 else None); P.box(T(s * .95, 0, 1.22), .26, 2.4, .08, rgb('#E9BF85')); P.box(T(s * .92, 0, 0), .24, .3, .84, WOOD2, .9, .04); [ico(P, s * 1.06, y, 1.0, .05, IRON, 6, 3, 0) for y in (-.9, .9)]; e = [Vector((x, y, z)) for z in (.78, 1.35) for x, y in ((s * .95 - .16, -1.2), (s * .95 + .16, -1.2), (s * .95 + .16, 1.2), (s * .95 - .16, 1.2))]; P.hull([e[1], e[2], e[6], e[5]]); P.hull([e[3], e[0], e[4], e[7]]); P.hull(e[4:])
    P.box(T(0, 0, .5), 1.8, .16, .16, WOOD, 1, .03); return P, 1.3
def mat():   # حصير مدوّر يقف عليه اللاعب: نصف قطره 1
    P = Piece(); n = 20; P.rings([ring(0, 0, 0, 1, n), ring(0, 0, .11, .98, n)], KRA2); [P.rings([ring(0, 0, .112, a, n), ring(0, 0, .125, b, n)], c) for a, b, c in ((.98, .8, KRAL), (.8, .62, RED), (.62, .56, CREAM))]; P.q(ring(0, 0, .126, .56, n), KRAL); P.rings([ring(0, 0, -.02, 1.07, n), ring(0, 0, .14, 1.05, n), ring(0, 0, .14, .98, n)], ink=1); return P, .13
def box_():   # صندوق فرز خشبي مفتوح: 1.9×1.8×1.25 (وسطه مفتوح)
    P = Piece(); w, d, h, t = 1.9, 1.8, 1.25, .1; o = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; i = [(x - math.copysign(t, x), y - math.copysign(t, y)) for x, y in o]
    for k in range(4): m = (k + 1) % 4; P.q([(*o[k], 0), (*o[m], 0), (*o[m], h), (*o[k], h)], W1, cuv('crt', 0, 0, 1, 1)); P.q([(*i[m], .08), (*i[k], .08), (*i[k], h), (*i[m], h)], (.7, .6, .52), cuv('crt', 0, 0, 1, 1)); P.q([(*o[k], h), (*o[m], h), (*i[m], h), (*i[k], h)], WOOD3)
    P.q([(*p, .08) for p in i], rgb('#6B4326')); l = .07; E = lambda z, g: [Vector((x + math.copysign(g, x), y + math.copysign(g, y), z)) for x, y in o]; P.rings([E(0, l), E(h + .05, l)], ink=1); I = [Vector((*p, h + .05)) for p in i]; J = E(h + .05, l); [P.hull([J[k], J[(k + 1) % 4], I[(k + 1) % 4], I[k]]) for k in range(4)]; return P, 1.25

# ---------------------------------------------------------------- السوق
def shop(c='strR', kind=0):   # دكان: جدار طين 6.4×5.6 بفتحة واسعة وأرفف ومظلة. واجهته y=0. kind 0 نجار، 1 فواكه
    P = Piece(); w, h = 6.4, 5.4; a, b, top = -1.95, 1.95, 3.0; [wallq(P, x0, z0, x1, z1, 0, 'mud', 2.2, 1, .6, None, W1, .4) for x0, z0, x1, z1 in ((-3.2, 0, a, 4.1), (b, 0, 3.2, 4.1), (a, top, b, 4.1))]; wallq(P, -3.2, 4.1, 3.2, 5.4, -.02, 'gyp', 3.2, 1, 1, None, W1, .4); P.box(T(0, 1.2, h), 6.4, 2.4, .1, MUDL); hullbox(P, -3.2, 0, 0, 3.2, 2.4, h, .085); P.q([(-3.2, 2.4, 0), (-3.2, 0, 0), (-3.2, 0, h), (-3.2, 2.4, h)], MUD); P.q([(3.2, 0, 0), (3.2, 2.4, 0), (3.2, 2.4, h), (3.2, 0, h)], MUD); [P.box(T(-2.93 + k * .53, .1, h), .4, .3, .46, PLA, .12, .05) for k in range(12)]
    P.q([(a, 1.0, 0), (b, 1.0, 0), (b, 1.0, top), (a, 1.0, top)], rgb('#4A2F20'), None, 0, .5); [P.q(q, rgb('#6B4326'), None, 0, .5) for q in ([(a, 0, 0), (a, 1, 0), (a, 1, top), (a, 0, top)], [(b, 1, 0), (b, 0, 0), (b, 0, top), (b, 1, top)])]; P.q([(a, 0, top), (a, 1, top), (b, 1, top), (b, 0, top)], WOOD2); [P.box(T(q, -.04, 0), .24, .22, top, WOOD, 1, .045) for q in (a, b)]; P.box(T(0, -.04, top), 4.3, .26, .26, WOOD, 1, .045)
    r = random.Random(3 + kind)
    for z in (1.15, 2.05):
        P.box(T(0, .72, z), 3.8, .5, .08, WOOD3, 1, .03)
        for k in range(6):
            x = -1.6 + k * .64
            if kind: ico(P, x, .62, z + .24, .2, (RED, ORG, YEL, LEAF, rgb('#B5405F'), ORG)[(k + int(z)) % 6], 6, 3, 0); k % 2 or ico(P, x + .32, .7, z + .2, .16, (YEL, RED, LEAF)[k // 2 % 3], 5, 3, 0)
            elif k % 3 == 0: P.box(T(x, .7, z + .08), .46, .3, .42, (TEAL, RED, YEL, BLUE)[k % 4], 1, .03)
            elif k % 3 == 1: jar(P, x, .66, z + .08, .16)
            else: [beam(P, (x + q * .1, .62, z + .08), (x + q * .13, .7, z + .6), .035, (WOOD3, RED, IRON)[q + 1], .015) for q in (-1, 0, 1)]
    P.box(T(0, -.42, 0), 3.7, .8, .82, W1, 1, .055, lambda q: cuv('crt', 0, 0, 1, 1)); P.box(T(0, -.45, .82), 3.95, 1.0, .1, WOOD3, 1, .045)
    if kind: [ico(P, -1.5 + k * .43, -.6 + .3 * (k % 2), 1.08, .19, (RED, RED, YEL, YEL, ORG, ORG, LEAF, LEAF)[k], 6, 4, .03) for k in range(8)]
    else: P.box(T(-.9, -.45, .92, .2), 1.2, .26, .09, WOOD3, 1, .03); beam(P, (.3, -.6, .98), (1.0, -.4, .98), .04, WOOD, .025); P.box(T(1.06, -.38, .92, .3), .2, .34, .18, IRON, 1, .03); lathe(P, 1.55, -.5, .92, [(.12, 0), (.14, .3)], TEAL, 7, .03)
    g = [[(-2.75 + i * .917, -.02 - j * .72, 3.98 - j * .34 - (.07 if i % 2 else 0)) for i in range(7)] for j in range(4)]; cloth(P, g, W1, lambda i, j: cuv(c, i / 6, 1 - j / 3, (i + 1) / 6, 1 - (j + 1) / 3), .4); y, z = -2.18, 2.96
    for i in range(12): x = -2.75 + i * .4583; k = (CREAM, RED if c == 'strR' else TEAL)[i % 2]; P.q([(x, y, z), (x + .23, y - .02, z - .34), (x + .458, y, z)], k, None, 0, .2); P.hull([Vector((x - .02, y + .02, z + .06)), Vector((x + .23, y + .01, z - .44)), Vector((x + .478, y + .02, z + .06))])
    [beam(P, (x, -2.1, 0), (x, -2.1, 2.95), .065, WOOD2, .04, 0) for x in (-2.65, 2.65)]; return P, 5.9
def gate():   # بوابة السوق: جدار أعلى بباب وعقد وزخرفة. 4.4×7.4
    P = Piece(); clad(P, 0, .6, 0, 4.4, 1.2, 4.6, 'mud', 0, .7, W1, .08, .98, None, .4); wallq(P, -2.1, 4.6, 2.1, 6.0, -.02, 'gyp', 2.8, 1, .5, 2, W1, .4); P.box(T(0, .6, 4.6), 4.3, 1.18, 2.2, MUD, .98, .08); wallq(P, -2.12, 4.62, 2.12, 6.05, -.02, 'gyp', 2.8, 1, .5, 2, W1, .4); arch(P, 0, 0, 0, 2.2, 2.3, .18, WOOD2, 9, .3, PLA, .055); pt(P, side(0, -.02, .02, 0), 2.1, 2.5, 'door', W1, .06, .02); [pt(P, side(s * 1.62, -.01, 3.0, 0), .8, .8, 'panl', W1, .04, .02) for s in (-1, 1)]; [P.box(T(-1.9 + k * .54, .15, 6.78), .42, .32, .5, PLA, .12, .05) for k in range(8)]; [lantern(P, s * 1.75, -.4, 2.0, .9, hang=.35) for s in (-1, 1)]; [beam(P, (s * 1.75, 0, 3.05), (s * 1.75, -.45, 3.05), .05, WOOD2, .03) for s in (-1, 1)]; return P, 7.3
def bench():   # طاولة النجارة: 11.6×9.8، وسطحها عند 2، ووسطها عند الأصل
    P = Piece(); w, d = 11.6, 9.8; n = 7; r = random.Random(4)
    for k in range(n): y0, y1 = -d / 2 + k * d / n, -d / 2 + (k + 1) * d / n; j = k % 6; P.q([(-w / 2, y0, 2), (w / 2, y0, 2), (w / 2, y1, 2), (-w / 2, y1, 2)], vary((1.02, .96, .9), .03), cuv('wood', (k * .13) % .2, (j + .04) / 7, (k * .13) % .2 + .8, (j + .96) / 7), 0, .2)
    P.box(T(0, 0, 1.5), w, d, .499, W1, 1, .08, lambda q: cuv('wood', 0, .3, 1, .55)); P.f.pop(); P.box(T(0, -d / 2 - .06, 1.0), w + .1, .3, .52, WOOD, 1, .07); [P.box(T(x, -d / 2 + .5, 0), .6, .6, 1.5, WOOD2, 1, .07) for x in (-5, 5)]; P.box(T(-4.6, -d / 2 - .4, 1.3), 1.3, .5, .62, IRON, 1, .06); beam(P, (-4.6, -d / 2 - .6, 1.6), (-4.6, -d / 2 - 1.1, 1.6), .08, IRON, .04); beam(P, (-5.0, -d / 2 - 1.05, 1.6), (-4.2, -d / 2 - 1.05, 1.6), .05, WOOD3, .03); return P, 2
def tools():   # على الطرف: منشار ومطرقة وإزميل ونشارة. مستلقية على السطح
    P = Piece(); B = [(-.9, -.28), (.55, -.1), (.55, .22), (-.9, .1)]; P.q([(x, y, .09) for x, y in B], rgb('#D5DEE2')); n = 9; [P.q([(-.9 + k * 1.45 / n, -.28 + k * .18 / n, .09), (-.9 + (k + .5) * 1.45 / n, -.28 + (k + .5) * .18 / n - .09, .09), (-.9 + (k + 1) * 1.45 / n, -.28 + (k + 1) * .18 / n, .09)], rgb('#AEB9BE')) for k in range(n)]; P.hull([Vector(p) for p in ((-.98, -.42, .07), (.6, -.22, .07), (.6, .29, .07), (-.98, .17, .07))]); P.box(T(.85, .05, 0, .1), .62, .42, .16, WOOD, .9, .045); P.box(T(.85, .05, .16, .1), .26, .16, .02, WOOD2)
    r = random.Random(1); [P.q([(x, y, .02), (x + .16, y + .03, .05), (x + .12, y + .14, .03)], vary(rgb('#F0CC8C'), .08), a=.2) for x, y in ((r.uniform(-1.3, 1.3), r.uniform(-.7, .8)) for _ in range(12))]; return P, .2
def timber():   # ألواح مرصوصة ولوح أدوات معلّقة
    P = Piece(); r = random.Random(2); [P.box(T(r.uniform(-.1, .1), .1 + (k % 3) * .36, (k // 3) * .2, r.uniform(-.03, .03)), 2.4, .32, .17, vary(rgb('#C98F52'), .1), 1, .035) for k in range(9)]; [beam(P, (-1.3 + k * .28, 1.0, 0), (-1.15 + k * .28, 1.5, 3.0 + (k % 2) * .4), .07, vary(WOOD3, .1), .035) for k in range(4)]; return P, 3
def smalltable():   # طاولة محطة: 1.9×1.25، سطحها عند 0.9
    P = Piece(); P.box(T(0, 0, .74), 1.9, 1.25, .16, W1, 1, .055, lambda q: cuv('wood', 0, .3, .5, .5)); P.f[-1] = (P.f[-1][0], (1.08, 1.03, .96), cuv('wood', .1, .02, .6, .42), 0, .3); [P.box(T(x, 0, 0), .16, 1, .74, WOOD, 1, .045) for x in (-.75, .75)]; P.box(T(0, .1, .25), 1.4, .7, .08, WOOD3, 1, .03); return P, .9
def melon():
    P = Piece(); n = 12; m = 6; r = .62; A = [[Vector((1.16 * r * math.sin(math.pi * i / m) * 0 + 1.18 * -r * math.cos(math.pi * i / m), r * math.sin(math.pi * i / m) * math.cos(6.28319 * k / n), r * math.sin(math.pi * i / m) * math.sin(6.28319 * k / n) + r)) for k in range(n)] for i in range(1, m)]; P.rings(A, W1, lambda i, k: [((CELL['mel'][0] + .02 + (((k + q) % (n + 1) if k + q <= n else n) / n) * 2.16) / 8, (CELL['mel'][1] + .02 + .64 * (i + p) / (m - 2)) / 8) for q, p in ((0, 0), (1, 0), (1, 1), (0, 1))], 1, True, 0, .6); P.q(A[-1], rgb('#5DAE58'), None, 1); P.q(A[0][::-1], rgb('#5DAE58'), None, 1); c = Vector((0, 0, r)); B = [[c + (v - c) * 1.1 for v in q] for q in A]; P.rings(B, ink=1); P.hull(B[-1]); P.hull(B[0][::-1]); beam(P, (1.18 * r - .06, 0, r), (1.18 * r + .12, .03, r + .08), .035, rgb('#8FA04A'), .02); return P, 1.2
def fruits(a, b):   # صندوق فاكهة 1.7×1.4
    P = Piece(); crate(P, T(0, 0, 0), 1.7, 1.4, .85, 'crt', .06); r = random.Random(6); [ico(P, -.56 + (k % 4) * .38 + r.uniform(-.04, .04), -.42 + (k // 4) * .4, .93 + (.05 if k % 2 else 0), .23, (a, b)[k % 2], 7, 4, .035) for k in range(12)]; [ico(P, -.38 + k * .38, -.18, 1.24, .22, (b, a)[k % 2], 7, 4, .035) for k in range(3)]; return P, 1.4
def scale_post():   # عمود الميزان النحاسي وقاعدته: من 0 إلى 6.3 (المحور عند الأعلى)
    P = Piece(); P.box(T(0, 0, 0), 3.1, .95, .22, WOOD2, 1, .07, None, False, .04); P.box(T(0, 0, .22), 2.3, .75, .24, WOOD, .94, .06); [pt(P, side(0, -.36, .25, 0), 1.9, .17, 'sadu', W1, .02, .01)]; lathe(P, 0, 0, .46, [(.42, 0), (.3, .16), (.15, .34), (.13, 1.4), (.22, 1.55), (.13, 1.7), (.11, 5.0), (.2, 5.2), (.24, 5.5), (.1, 5.75), (.14, 5.95), (.02, 6.2)], [BRS2, BRS, BRS, BRSL, BRSL, BRS, BRS, BRSL, BRS, BRSL, BRS], 12, .06); return P, 6.6
def scale_beam():   # عارضة الميزان: مركزها الأصل وطرفاها ±2.4
    P = Piece()
    for s in (-1, 1):
        pts = [(0, 0, .05), (s * .8, 0, .2), (s * 1.6, 0, .1), (s * 2.4, 0, 0)]; [beam(P, a, b, r, c, .055, 1) for a, b, r, c in zip(pts, pts[1:], (.16, .13, .1), (BRS, BRS, BRSL))]; ico(P, s * 2.4, 0, 0, .2, BRS, 8, 4, .05); ico(P, s * .8, 0, .2, .17, BRSL, 7, 4, .045)
    ico(P, 0, -.05, .08, .3, BRS2, 9, 5, .06); ico(P, 0, -.3, .08, .12, BRSL, 8, 4, .03); return P, .4
def pan():   # كفة نحاس معلّقة: المحور عند الأصل، والكفة عند -2.95
    P = Piece(); n = 22; rr = lambda r, z: ring(0, 0, z, r, n); P.rings([rr(.5, -3.2), rr(1.1, -3.08), rr(1.42, -2.84), rr(1.46, -2.8), rr(1.36, -2.8), rr(1.0, -2.98), rr(.3, -3.04)], [BRS2, BRS, BRSL, BRSL, BRS, mix(BRS, BRS2, .3)], None, 0); P.q(rr(.3, -3.04), BRS2); P.rings([ring(0, 0, -3.28, .5, n), ring(0, 0, -3.15, 1.14, n), ring(0, 0, -2.88, 1.5, n), ring(0, 0, -2.73, 1.52, n), ring(0, 0, -2.76, 1.36, n)], ink=1); P.hull(ring(0, 0, -3.28, .5, n)[::-1]); [beam(P, (1.38 * math.cos(a), 1.38 * math.sin(a), -2.8), (0, 0, -.12), .028, BRS2, .022, 0) for a in (.5, 2.64, 4.71)]; ico(P, 0, 0, -.1, .11, BRSL, 7, 4, .03); return P, .1
def board():   # لوح التقطيع وإطاره: 11.4×9.2 قائم على الواجهة، وسطه الأصل (نحو -y)
    P = Piece(); M = side(0, 0, 0, 0); pt(P, M @ T(0, -4.7, -.42), 11.4, 9.4, 'wood', (.92, .84, .76), .1, .04, .3); [P.box(T(s * 5.75, .5, -4.7), .46, .7, 9.4, WOOD2, 1, .07) for s in (-1, 1)]; [P.box(T(0, .5, z), 12, .72, .46, WOOD2, 1, .07, None, True) for z in (4.35, -4.9)]
    w, h, r, k = 4.25, 4.05, .5, 5; out = lambda g, z: [M @ Vector((sx * (w - r) + (r + g) * math.cos(a0 + math.pi / 2 * i / k), sy * (h - r) - .05 + (r + g) * math.sin(a0 + math.pi / 2 * i / k), z)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, math.pi * 1.5)) for i in range(k + 1)]; A, B, C = out(0, -.42), out(0, -.1), out(-.08, -.06); P.rings([A, B, C], [rgb('#C99A5C'), rgb('#F3D6A6')]); n = 6
    P.q(C, rgb('#F0D09A'), None, 0, .2); rn = random.Random(8); Lq = lambda x0, y0, x1, y1, z, c: P.q([M @ Vector(p) for p in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))], c, None, 0, 0)   # لوح فاتح حتى يبرز الصنف: ألواح متقاربة اللون وعروق خفيفة
    for j in range(n):
        y0 = -4.0 + j * 7.9 / n; c = (rgb('#F3D5A2'), rgb('#ECCB94'))[j % 2]; Lq(-4.05, y0 + .02, 4.05, y0 + 7.9 / n - .02, -.052, c)
        for _ in range(5): x = rn.uniform(-3.9, 2.2); y = y0 + rn.uniform(.15, 1.15); l = rn.uniform(.6, 1.7); P.q([M @ Vector(p) for p in ((x, y, -.047), (x + l * .5, y - .022, -.047), (x + l, y, -.047), (x + l * .5, y + .022, -.047))], mix(c, rgb('#C98F52'), .4), None, 0, 0)
    P.rings([out(.085, -.42), out(.085, .0)], ink=1); [P.box(T(s * 4.9, 1.6, -11.9), .5, .5, 7.4, WOOD2, 1, .07) for s in (-1, 1)]; return P, 5
def turntable():   # قرص التركيب: نصف قطره 2.85، وسطحه عند 0.32
    P = Piece(); n = 28; P.rings([ring(0, 0, 0, 2.85, n), ring(0, 0, .22, 2.85, n), ring(0, 0, .3, 2.78, n), ring(0, 0, .3, 2.5, n)], [W1, KRAL, rgb('#E2B47A')], lambda i, k: cuv('sadu', (k * .11) % .9, 0, (k * .11) % .9 + .1, 1) if i == 0 else None); P.q(ring(0, 0, .315, 2.5, n), rgb('#EDC790'), None, 0, .2); [P.rings([ring(0, 0, .318, a, n), ring(0, 0, .319, b, n)], rgb('#C98F52')) for a, b in ((2.32, 2.24), (1.3, 1.24))]; [P.q([(2.0 * math.cos(t - .05), 2.0 * math.sin(t - .05), .32), (2.2 * math.cos(t), 2.2 * math.sin(t), .32), (2.0 * math.cos(t + .05), 2.0 * math.sin(t + .05), .32)], RED) for t in (6.28319 * k / 12 for k in range(12))]; P.rings([ring(0, 0, -.02, 2.94, n), ring(0, 0, .3, 2.94, n), ring(0, 0, .33, 2.78, n)], ink=1); return P, .32
def cellmat():   # مكان القطعة على الطاولة: جلد بخيوط. 2.3×2.1
    P = Piece(); w, h = 1.15, 1.05; c = rgb('#E3B274'); P.q([(-w, -h, .006), (w, -h, .006), (w, h, .006), (-w, h, .006)], mix(c, WOOD2, .35), None, 0, .2); P.q([(-w + .06, -h + .06, .012), (w - .06, -h + .06, .012), (w - .06, h - .06, .012), (-w + .06, h - .06, .012)], c, None, 0, .2); [P.q([(x - (.07 if v else .012), y - (.012 if v else .07), .016), (x + (.07 if v else .012), y - (.012 if v else .07), .016), (x + (.07 if v else .012), y + (.012 if v else .07), .016), (x - (.07 if v else .012), y + (.012 if v else .07), .016)], CREAM, None, 0, 0) for v, L in ((1, [(-.84 + k * .28, s * (h - .16)) for k in range(7) for s in (-1, 1)]), (0, [(s * (w - .16), -.7 + k * .28) for k in range(6) for s in (-1, 1)])) for x, y in L]; return P, .02
def blueprint():   # لوح المخطط الأزرق: 2.9×2.7، وسطه الأصل ومائل للخلف
    P = Piece(); M = T(0, 0, 0, 0, .16) @ side(0, 0, 0, 0); q = lambda x0, y0, x1, y1, z, c: P.q([M @ Vector(p) for p in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))], c, None, 0, 0); B_ = rgb('#2F6FB0'); L = rgb('#6FA5D8'); f = [M @ Vector(p) for p in ((-1.53, -1.43, .02), (1.53, -1.43, .02), (1.53, 1.43, .02), (-1.53, 1.43, .02))]; P.hull(f); q(-1.45, -1.35, 1.45, 1.35, .06, B_); [q(k * .29 - (.012 if k % 5 else .02), -1.32, k * .29 + (.012 if k % 5 else .02), 1.32, .07, L if k % 5 == 0 else mix(B_, L, .55)) for k in range(-4, 5)]; [q(-1.42, k * .29 - .012, 1.42, k * .29 + .012, .072, mix(B_, L, .55)) for k in range(-4, 5)]
    q(.62, -1.26, 1.38, -.94, .08, CREAM); [q(.68, -1.2 + k * .09, 1.3 - .12 * k, -1.17 + k * .09, .085, B_) for k in range(3)]
    for y in (1.42, -1.42): P.box(M @ T(0, y - .09, -.02), 3.15, .18, .22, WOOD, 1, .05, None, True); [ico(P, *(M @ Vector((s * 1.62, y, .08))), .13, BRS, 7, 4, .035) for s in (-1, 1)]
    return P, 1.5
def face():   # واجهة المصطبة: وحدة 7×7 من y=0، جص منقوش فوق وحجر تحت
    P = Piece(); wallq(P, -3.5, 5.1, 3.5, 6.85, 0, 'gyp', 3.5, 1, 1, None, W1, .3); wallq(P, -3.5, 0, 3.5, 5.0, 0, 'mud', 3.5, 2, 1, None, W1, .2); P.box(T(0, -.06, 6.82), 7, .2, .2, PLA, 1, .05); P.box(T(0, -.04, 4.98), 7, .14, .14, PLA, 1, .04); [arch(P, x, 0, 1.6, 1.5, 1.5, .14, mix(MUDD, BLK, .2), 6, .2, PLA, .05) for x in (-2.3, 2.3)]; [jar(P, x, -.2, 1.6, .45, c, 8) for x, c in ((-2.3, rgb('#B5562F')), (2.3, TEAL))]; return P, 7
def sack(): P = Piece(); lathe(P, 0, 0, 0, [(.42, 0), (.56, .16), (.58, .46), (.46, .7), (.5, .82), (.4, .84)], [rgb('#C9A877'), rgb('#D8B98A'), rgb('#D8B98A'), rgb('#C9A877'), rgb('#E9D3A6')], 11, .055, rgb('#C4622C')); ico(P, 0, 0, .84, .36, rgb('#D98A2E'), 9, 4, 0, .5); return P, 1
def palm(H=4.4):   # نخلة أخف من nature.palm: كرب وأربع قطع في كل سعفة، وعذوق
    P = Piece(); n = 7; bx = lambda t: .32 * math.sin(t * 1.5); rad = lambda t: .28 - .09 * t + .07 * max(0, 1 - t * 7); rg = lambda t, l=0: [Vector((bx(t) + (rad(t) + l) * math.cos(6.28319 * k / n), (rad(t) + l) * math.sin(6.28319 * k / n), t * H)) for k in range(n)]
    A = []; [A.extend([rg(i / 5), rg((i + 1) / 5 - .012, .04)]) for i in range(5)]; A.append(rg(1)); P.rings(A, W1, lambda i, k: cuv('bark', (k * .13) % .8, .2 * (i // 2 % 3), (k * .13) % .8 + .13, .2 * (i // 2 % 3) + .4) if i % 2 == 0 else cuv('bark', .1, .4, .2, .45), 1); P.rings([rg(i / 2, .065) for i in range(3)], ink=1); top = Vector((bx(1), 0, H)); G = (LEAFD, LEAF, LEAF2)
    for f in range(12):
        a = 6.28319 * f / 12 + R.uniform(-.1, .1); up = (.62, .3, -.02)[f % 3] + R.uniform(-.05, .05); L = (2.05, 2.2, 1.95)[f % 3]; d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)); c0 = mix(G[1], G[(0, 2, 0)[f % 3]], .55); sp = lambda t: top + d * (L * t * (1 - .12 * t)) + Vector((0, 0, L * (up * t * 1.7 - (.62 + up * .75) * t * t)))
        for i in range(4):
            t0, t1 = i / 4, (i + 1) / 4; a0, a1 = sp(t0), sp(t1); w = .54 * math.sin(math.pi * min(1, .22 + t0 * .8)) ** .7; c = vary(mix(c0, rgb('#93D062'), .1 + .3 * t0), .05)
            for g in (-1, 1): tip = a1 + (a1 - a0) * .38 + s * g * w + Vector((0, 0, -w * .42)); q = [a0, tip, a1]; e = (tip - a0).normalized() * .05 + s * g * .014; q = q if g < 0 else q[::-1]; P.q(q, c, a=.5); P.q([v + Vector((0, 0, -.03)) for v in q[::-1]], mix(c, LEAFD, .4), a=.3); m = [a0 - d * .02, tip + e, a1 + d * .06]; m = [v + Vector((0, 0, -.016)) for v in (m if g < 0 else m[::-1])]; P.q(m, None); P.q(m[::-1], None)
    [ico(P, top.x + .34 * math.cos(a), .34 * math.sin(a), H - .34, .17, c, 6, 3, .04, 1.5) for a, c in ((.5, ORG), (2.1, rgb('#C96A22')), (3.7, ORG), (5.2, rgb('#C96A22')))]; return P, H + 1
b = lambda n, q, *a, seed=1, **k: (R.seed(seed), bake(n, *q, *a, **k))
def pieces():
    b('mjd', majlis(), .9, True, .8); b('bab', door(), .6, True, .7); b('wjr', wajar(), .6, True, .8); b('msn', masnad(), .5, True, .8); b('snp', tray(), .3, True, .5); b('brd', teapot(), .4, True, .6); b('kob', cup(), .3, True, .5); b('fns', floorlamp(), .5, True, .7); b('mbk', burner(), .4, True, .6); P = Piece(); dallah(P, 0, 0, 0, 1.0, 12, .05); b('dlh', (P, 1.5), .5, True, .7)
    b('njr0', najran(), 1.0, True, .8, seed=3); b('njr1', najran(1), 1.0, True, .8, seed=3); b('sor', yard(), .8, True, .8); b('qdr', pot(), .6, True, .8); b('bsa', rug(), .3, False, .3); b('qad', stand(), .5, True, .7)
    b('jrf', cliff(), 1.2, True, .7, seed=2); b('fil', elephant(), 1, False, .2); b('hjr', block(), .6, True, .8); b('sql', scaffold(), .7, True, .7); b('mst', plinth(), .8, True, .7); b('kth', dune(), 1, False, .2)
    b('khy', tent(), 1.2, True, .7); b('jls', session(), .5, True, .7); b('snd', chest(), .5, True, .7); b('hbl', rope(), .4, True, .6); b('rmt', scrub(), .5, True, .8, seed=5); b('skh', rocks(), .6, True, .8); b('blt', tile(), .3, False, .3); b('nkl0', palm(), 1.2, True, .8, seed=3); b('nkl1', nature.palm(1), 1.2, True, .8, seed=3)
if __name__ == '__main__': make('salt', sheet, pieces, 70, ('strR', 'strT', 'mel'))
