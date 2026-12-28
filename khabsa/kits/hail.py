# نفود حائل لعالمي «حبشة» و«ثلج مويه». الناتج hail.bin تقرؤه worlds/kit.js
#   python3 khabsa/kits/hail.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة      ONLY=gra,dun قطع محددة للفحص
# من صور حقيقية: غرانيت أجا الوردي بكتله المدوّرة وطلائه البني الداكن، ولوح جبّة الداكن ورسوم الإبل والوعول الفاتحة عليه،
#   وقلعة أعيرف وقصر القشلة بحائل: طين أسمر، وشرفات مدرّجة بيضاء الرؤوس، وأبراج مدوّرة تضيق لأعلى، ورواقان بأعمدة.
# وتقدير على الشائع: بيت الشعر والخيمة وسيارة البر والمقطورة، ومقاسات القصر، ونقوش الجص، والخزامى والغضا والطلح.
import forge, nature
from forge import *
nature.strip = lambda n, off, L, y0=0, y1=1: band(n, off, min(L, .9), y0, y1)   # النخل والعشب والزهور من nature.py بلوحتنا، فلا تُحمّل حزمة ثانية
SA, SAL, SAD, SAX = rgb('#E39A5F'), rgb('#F4BE86'), rgb('#C56C40'), rgb('#A9542F'); PK, PKL, PKD, VAR, VAR2 = rgb('#DB9480'), rgb('#EFB9A2'), rgb('#B8705F'), rgb('#8A5F5F'), rgb('#6C484C')
MUD, MUD2, MUDL, MUDD = rgb('#CE9A68'), rgb('#B9814F'), rgb('#E3B988'), rgb('#7E5233'); JIS = rgb('#FFF8EA'); GOAT, GOAT2, GOATB = rgb('#2F2826'), rgb('#4A3D37'), rgb('#7A5A42'); CNV, CNV2 = rgb('#FBF5E6'), rgb('#E3D8C0')
KH, KH2, KHD = rgb('#9A6BC9'), rgb('#C19BE6'), rgb('#6E4A9E'); GR, GR2, GR3 = rgb('#6E9B45'), rgb('#94BE58'), rgb('#4C7A3A'); GH, GH2 = rgb('#8E9A5A'), rgb('#B4BA7C'); MET, TYRE, GLS = rgb('#B9C2C6'), rgb('#37302D'), rgb('#4F7387'); NAVY = rgb('#2F4A8A')

# ظل الرؤوس الناعمة يُوحَّد لكل رأس، فتشترك الأوجه في رؤوسها ويصغر الملف إلى الثلث
_emit = forge.emit
def emit(name, me, *a):
    n = len(me.loops); ao = np.zeros(n * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', ao); ao = ao.reshape(-1, 4); vi = np.zeros(n, np.int32); me.loops.foreach_get('vertex_index', vi); sm = np.repeat([p.use_smooth for p in me.polygons], 3)
    s = np.bincount(vi[sm], ao[sm, 0], len(me.vertices)); c = np.maximum(1, np.bincount(vi[sm], None, len(me.vertices))); ao[sm, 0] = np.round((s / c)[vi[sm]] * 40) / 40; me.color_attributes['ao'].data.foreach_set('color', ao.ravel()); _emit(name, me, *a)
forge.emit = emit

# ---------------------------------------------------------------- لوحة الألوان. نصفها الأعلى للصخر والرسوم، والمربعات البيضاء الثلاثة تخبر اللعبة أي نقش تضع (SKIN في worlds/hail.js)
def disc(S, x, y, rx, ry, c, z, n=9, j=.22, a=0): S.poly([(x + (rx * q * math.cos(t) * math.cos(a) - ry * q * math.sin(t) * math.sin(a)), y + (rx * q * math.cos(t) * math.sin(a) + ry * q * math.sin(t) * math.cos(a))) for t, q in ((6.28319 * k / n, 1 + R.uniform(-j, j)) for k in range(n))], c, z)
def line(S, p, w, c, z, j=0):   # خط متعرج بسماكة. j مفاصل مدوّرة
    for a, b in (p if j else ()): disc(S, a, b, w * .52, w * .52, c, z + .0005, 8, 0)
    for (a, b), (d, e) in zip(p, p[1:]): l = math.hypot(d - a, e - b) or 1; u, v = -(e - b) / l * w / 2, (d - a) / l * w / 2; S.poly([(a + u, b + v), (d + u, e + v), (d - u, e - v), (a - u, b - v)], c, z)
def deer(S, x, y, s, c, f=1, z=.06):   # وعل بخطوط بسيطة: جسم وأرجل وقرن مقوّس طويل
    L = lambda p, w: line(S, [(x + a * s * f, y - b * s) for a, b in p], w * s, c, z, 1); S.poly([(x + a * s * f, y - b * s) for a, b in ((-.5, .62), (-.46, .86), (.3, .84), (.46, .66), (.2, .52), (-.3, .5))][::f], c, z); L([(.36, .72), (.62, 1.06)], .15); L([(.56, 1.04), (.82, .94)], .12); [L([(a, .6), (a + d, 0)], .08) for a, d in ((-.42, -.04), (-.28, .05), (.2, -.03), (.36, .05))]; L([(.6, 1.08), (.52, 1.4), (.28, 1.6), (-.02, 1.58), (-.2, 1.38)], .075); L([(-.5, .8), (-.62, .92)], .06)
def jamal(S, x, y, s, c, f=1, z=.06, out=0):   # جمل: سنام مثلث ورقبة مقوّسة وأرجل طويلة. out = خط خارجي فقط كرسوم جبّة الكبيرة
    B = [(-.62, .74), (-.5, 1.02), (-.2, 1.12), (.02, 1.52), (.26, 1.1), (.5, .98), (.72, 1.02), (.98, 1.42), (1.14, 1.6), (1.4, 1.52), (1.36, 1.4), (1.14, 1.4), (.92, .96), (.6, .7), (.0, .62), (-.4, .62)]; P = [(x + a * s * f, y - b * s) for a, b in B]
    if out: line(S, P + P[:1], .075 * s, c, z, 1)
    else:
        S.poly([(x + a * s * f, y - b * s) for a, b in ((-.62, .74), (-.5, 1.02), (-.2, 1.12), (.02, 1.52), (.26, 1.1), (.5, .98), (.6, .7), (0, .62), (-.4, .62))][::f], c, z); line(S, [(x + a * s * f, y - b * s) for a, b in ((.5, .82), (.86, 1.0), (1.02, 1.5), (1.38, 1.46))], .15 * s, c, z, 1)
    [line(S, [(x + a * s * f, y - .68 * s), (x + (a + d) * s * f, y)], .085 * s, c, z) for a, d in ((-.52, -.05), (-.36, .05), (.34, -.03), (.52, .05))]; line(S, [(x - .6 * s * f, y - .84 * s), (x - .76 * s * f, y - .5 * s)], .06 * s, c, z)
def mud(S, x0, y0, x1, y1, c, n=30):
    S.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, .01); ar = (x1 - x0) * (y1 - y0)
    for _ in range(int(n * ar)): x, y = R.uniform(x0, x1), R.uniform(y0, y1); disc(S, x, y, R.uniform(.08, .2), R.uniform(.05, .12), vary(c, .035), .011 + R.random() * .004, 7)
    for _ in range(int(6 * ar)): x, y = R.uniform(x0, x1), R.uniform(y0, y1); l = R.uniform(.03, .09); S.poly([(x, y), (x + l, y + R.uniform(-.03, .03)), (x + l, y + .012)], mix(c, W1, .35), .03)
def star(S, x, y, r, c, z=.05, n=8): S.poly([(x + (r if k % 2 else r * .45) * math.cos(math.pi * k / n), y + (r if k % 2 else r * .45) * math.sin(math.pi * k / n)) for k in range(2 * n)], c, z)
def sheet():
    S = Sheet(); S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], PK, 0)
    # غرانيت أجا: يتكرر أفقيًا كل 4 وحدات. وردي فاتح، وبقع طلاء بني بحافة واضحة، وشقوق
    x, y, w, h = cell('gran', 0, 0, 4, 2.4); S.poly([(-.3, -.3), (4.3, -.3), (4.3, 2.7), (-.3, 2.7)], PK, .004); T4 = lambda f: [f(o) for o in (-4, 0, 4)]
    for _ in range(46): a, b, q, e, t = R.uniform(0, 4), R.uniform(0, 2.4), R.uniform(.12, .4), R.uniform(.08, .22), R.uniform(-.5, .5); st = R.getstate(); T4(lambda o: (R.setstate(st), disc(S, a + o, b, q, e, vary(R.choice((PKL, PKL, PKD, mix(PK, PKL, .5))), .05), .008 + R.random() * .004, 9, .25, t)))
    for _ in range(15):   # الطلاء أكثره في الأعلى حيث الشمس والمطر
        a, b, q, e, t = R.uniform(0, 4), R.random() ** 1.7 * 1.9 + .05, R.uniform(.2, .5), R.uniform(.12, .3), R.uniform(-.4, .4); st = R.getstate(); T4(lambda o: (R.setstate(st), disc(S, a + o, b, q, e, vary(VAR, .06), .02, 11, .3, t), disc(S, a + o - .03, b + .02, q * .62, e * .55, mix(VAR, VAR2, .55), .024, 9, .3, t)))
    for _ in range(11):
        a, b = R.uniform(0, 4), R.uniform(0, 2.2); p = [(a, b)]; d = R.choice((1.35, 1.7, .2, 2.9)) + R.uniform(-.25, .25)
        for _ in range(R.randint(3, 6)): d += R.uniform(-.5, .5); a += math.cos(d) * .2; b = min(2.32, max(.03, b + math.sin(d) * .2)); p.append((a, b))
        T4(lambda o: line(S, [(u + o, v) for u, v in p], .032, VAR2, .03)); T4(lambda o: line(S, [(u + o + .02, v + .025) for u, v in p], .02, PKL, .028))
    # لوح جبّة: طلاء داكن، وإبل كبيرة بخط خارجي، ووعول وإبل صغيرة
    x, y, w, h = cell('art', 4.12, 0, 3.8, 2.4); zz = .2; S.poly([(4.05, -.3), (8.3, -.3), (8.3, 2.45), (4.05, 2.45)], VAR2, zz); PEC = rgb('#E8A98A'); PC2 = rgb('#C98873')
    for _ in range(60): disc(S, R.uniform(4.1, 8), R.uniform(0, 2.4), R.uniform(.1, .42), R.uniform(.05, .16), vary(mix(VAR2, VAR, R.choice((.2, .5, .7))), .06), zz + .004 + R.random() * .004, 9, .3, .2)
    line(S, [(4, 1.05), (4.9, .92), (5.9, 1.02), (6.6, .84), (8.2, .9)], .03, rgb('#3C2528'), zz + .02); line(S, [(6.35, 2.5), (6.42, 1.9), (6.3, 1.4), (6.38, .95)], .026, rgb('#3C2528'), zz + .02)
    jamal(S, 5.0, 2.22, .92, PEC, 1, zz + .05); jamal(S, 7.15, 2.2, .8, PEC, -1, zz + .05, 1); deer(S, 5.92, 2.3, .5, PEC, -1, zz + .05); deer(S, 4.5, .84, .44, PEC, 1, zz + .05); deer(S, 5.25, .8, .5, PEC, 1, zz + .05); deer(S, 6.02, .84, .4, PC2, 1, zz + .05); jamal(S, 6.85, .76, .42, PEC, 1, zz + .05); deer(S, 7.72, .8, .42, PEC, -1, zz + .05); jamal(S, 7.62, 1.36, .3, PC2, -1, zz + .05); deer(S, 6.72, 1.42, .26, PC2, 1, zz + .05); star(S, 6.62, .22, .07, PC2, zz + .05); [disc(S, 7.2 + k * .09, .2 + (k % 2) * .06, .025, .025, PC2, zz + .05, 6, .1) for k in range(5)]
    # جدار حائلي: طين أملس، وفوقه حزام جص أبيض منقوش: مثلثات ونجوم ومعيّنات
    x, y, w, h = cell('mud', 0, 2.5, 8, .9); mud(S, -.1, 2.5, 8.2, 3.4, MUD, 24); [S.poly([(a - .05, b - .05), (a + .05, b - .05), (a + .05, b + .05), (a - .05, b + .05)], DARK, .03) for a in (k * .8 + .4 for k in range(10)) for b in (2.72,)]
    x, y, w, h = cell('jis', 0, 3.5, 8, 1.1); mud(S, -.1, 3.5, 8.2, 4.6, MUD, 18); S.block(-.1, 3.56, 8.1, 3.63, JIS, .06, .012); S.block(-.1, 4.44, 8.1, 4.51, JIS, .06, .012)
    for k in range(16):
        a = k * .5 + .25; S.tri(a, 3.88, .4, .22, JIS, .035, .02); S.poly([(a - .07, 3.86), (a, 3.74), (a + .07, 3.86)], MUD2, .06)
        if k % 2: star(S, a, 4.13, .17, JIS); disc(S, a, 4.13, .05, .05, MUD2, .06, 8, 0)
        else: S.poly([(a - .2, 4.13), (a, 3.97), (a + .2, 4.13), (a, 4.29)], JIS, .05); S.poly([(a - .1, 4.13), (a, 4.05), (a + .1, 4.13), (a, 4.21)], MUD2, .055)
        S.tri(a + .25, 4.42, .22, .12, JIS, .03, .02)
    # باب منقوش ونافذة بإطار جص، ورواق بعمودين وعقد
    x, y, w, h = cell('door', 0, 4.7, .9, 1.2); S.block(x, y, x + w, y + h, WOOD2, .05, .02); S.block(x + .06, y + .06, x + w - .06, y + h, WOOD, .03, .015, .05); [S.block(x + .08, y + a, x + w - .08, y + a + .1, WOOD2, .03, .01, .08) for a in (.2, .55, .92)]; [star(S, x + .28 + (k % 2) * .34, y + .42 + (k // 2) * .37, .1, (YEL, TEAL, RED, CREAM)[k], .09) for k in range(4)]
    x, y, w, h = cell('win', 1.0, 4.7, .8, 1.2); mud(S, x, y, x + w, y + h, MUD, 10); S.block(x + .1, y + .16, x + .7, y + 1.06, JIS, .05, .02); S.poly([(x + .18, y + 1.0), (x + .62, y + 1.0), (x + .62, y + .44), (x + .4, y + .24), (x + .18, y + .44)], DARK, .06); S.block(x + .37, y + .3, x + .43, y + 1.0, WOOD, .02, .005, .062); S.block(x + .18, y + .62, x + .62, y + .68, WOOD, .02, .005, .062)
    x, y, w, h = cell('riw', 1.9, 4.7, 4.0, 1.2); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#4A2F22'), .004)
    for k in range(4): a = x + k + .5; S.poly([(a - .2, y + h), (a + .2, y + h), (a + .2, y + .5), (a - .2, y + .5)], (WOOD2, rgb('#6B4630'))[k % 2], .008); k % 2 or [S.block(a - .16, y + b, a + .16, y + b + .06, WOOD, .02, .008, .01) for b in (.62, .9)]
    for k in range(5): a = x + k; S.block(a - .09, y + .3, a + .09, y + h, mix(MUDL, JIS, .35), .1, .04); S.block(a - .19, y + .2, a + .19, y + .32, JIS, .12, .02); S.block(a - .14, y + h - .1, a + .14, y + h, MUDL, .12, .02)
    S.block(x - .1, y, x + w + .1, y + .2, MUD, .12, .02); S.poly([(x - .1, y), (x - .1, y + h), (x - .02, y + h), (x - .02, y)], MUD, .13)
    # بيت الشعر: شرائح سوداء منسوجة بخيط أبيض، وفي الوسط حزام سدو. وحزام السدو وحده للرواق والمساند
    x, y, w, h = cell('goat', 0, 6.0, 4, 1.2); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], GOAT, .004)
    for k in range(8): S.block(x - .05, y + k * .15 + .008, x + w + .05, y + k * .15 + .142, (GOAT, GOAT2, GOAT, rgb('#3A302C'))[k % 4], .03, .02)
    for b, c, q in ((.3, CREAM, .03), (.345, RED, .02), (.9, CREAM, .03), (.855, RED, .02), (.04, GOATB, .03), (1.16, GOATB, .03)): S.poly([(x, y + b - q / 2), (x + w, y + b - q / 2), (x + w, y + b + q / 2), (x, y + b + q / 2)], c, .036)
    for k in range(16): a = x + k * .25 + .125; S.poly([(a - .09, y + .6), (a, y + .5), (a + .09, y + .6), (a, y + .7)], (CREAM, RED)[k % 2], .036); S.poly([(a - .04, y + .6), (a, y + .555), (a + .04, y + .6), (a, y + .645)], (RED, YEL)[k % 2], .038)
    x, y, w, h = cell('sadu', 4.1, 6.0, 3.8, 1.0); S.poly([(x - .02, y), (x + w + .02, y), (x + w + .02, y + h), (x - .02, y + h)], GOAT, .01)
    for a, b, c in ((.08, .14, CREAM), (.14, .86, RED), (.86, .92, CREAM), (.2, .23, GOAT), (.77, .8, GOAT)): S.poly([(x - .02, y + a), (x + w + .02, y + a), (x + w + .02, y + b), (x - .02, y + b)], c, .012 + a * .01 + (c == GOAT) * .02)
    for k in range(12): a = x + .16 + k * .317; S.poly([(a - .15, y + .5), (a, y + .26), (a + .15, y + .5), (a, y + .74)], (GOAT, CREAM)[k % 2], .05); S.poly([(a - .08, y + .5), (a, y + .38), (a + .08, y + .5), (a, y + .62)], (YEL, RED)[k % 2], .055); [S.poly([(a + .16 - .05, y + .5 + e * .24), (a + .16, y + .5 + e * .12), (a + .16 + .05, y + .5 + e * .24)][::-e], CREAM, .05) for e in (-1, 1)]
    # زولية الجلسة، وخيمة بيضاء ببطانة منقوشة
    x, y, w, h = cell('rug', 4.1, 7.05, 2.2, .92); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#B23A33'), .004); S.poly([(x + .07, y + .07), (x + w - .07, y + .07), (x + w - .07, y + h - .07), (x + .07, y + h - .07)], NAVY, .008); S.poly([(x + .12, y + .12), (x + w - .12, y + .12), (x + w - .12, y + h - .12), (x + .12, y + h - .12)], CREAM, .01); S.poly([(x + .15, y + .15), (x + w - .15, y + .15), (x + w - .15, y + h - .15), (x + .15, y + h - .15)], rgb('#B23A33'), .012)
    for k in range(3): a = x + .46 + k * .64; star(S, a, y + .46, .24, CREAM, .016); star(S, a, y + .46, .17, NAVY, .018); disc(S, a, y + .46, .06, .06, YEL, .02, 8, 0); k < 2 and S.poly([(a + .32 - .08, y + .46), (a + .32, y + .3), (a + .32 + .08, y + .46), (a + .32, y + .62)], YEL, .016)
    x, y, w, h = cell('cnv', 0, 7.25, 2.6, .7); S.poly([(x - .05, y), (x + w + .05, y), (x + w + .05, y + h), (x - .05, y + h)], CNV, .004); [S.poly([(x + a, y), (x + a + .02, y), (x + a + .02, y + h), (x + a, y + h)], CNV2, .008) for a in (.42, .86, 1.3, 1.74, 2.18)]; [S.poly([(x + k * .13, y + h - .16), (x + k * .13 + .13, y + h - .16), (x + k * .13 + .065, y + h - .02)][::-1], (NAVY, RED)[k % 2], .01) for k in range(20)]; S.poly([(x, y + h - .2), (x + w, y + h - .2), (x + w, y + h - .16), (x, y + h - .16)], NAVY, .012)
    x, y, w, h = cell('bark', 6.05, 4.7, 1.9, 1.15); S.poly([(x - .05, y), (x + w + .05, y), (x + w + .05, y + h), (x - .05, y + h)], WOOD2, .15); TR, TR3 = rgb('#A87443'), rgb('#C49058')
    for r in range(6):
        for k in range(7): a = x - .1 + k * .3 + (r % 2) * .15; b = y + r * .19 - .02; c = vary((TR, TR3, TR)[(k + r) % 3], .1); S.face([(a + .03, b + .05, .18), (a + .27, b + .05, .18), (a + .15, b + .22, .26)], c); S.face([(a + .03, b + .05, .18), (a + .15, b + .22, .26), (a + .15, b + .25, .16), (a, b + .08, .16)], mix(c, WOOD2, .5)); S.face([(a + .27, b + .05, .18), (a + .3, b + .08, .16), (a + .15, b + .25, .16), (a + .15, b + .22, .26)], mix(c, WOOD2, .5))
    # البياض: أربعة مربعات. موضع كل واحد يحدد نقشه في اللعبة: رمل، غرانيت، طين، بلا نقش
    for n, a in (('wsand', 6.45), ('wgran', 6.85), ('wmud', 7.25), ('white', 7.65)): x, y, w, h = cell(n, a, 7.2, .3, .6); S.poly([(x - .05, y - .1), (x + w + .05, y - .1), (x + w + .05, y + h + .1), (x - .05, y + h + .1)], W1, .3)
    return S
def cuv(n, a, b, c, d): x, y, w, h = CELL[n]; e = .012; f = lambda p, q: ((x + e + (w - 2 * e) * p) / 8, (y + h - e - (h - 2 * e) * q) / 8); return [f(a, b), f(c, b), f(c, d), f(a, d)]   # من يسار أسفل، والارتفاع من الأسفل
def dot(n): x, y, w, h = CELL[n]; return [((x + w / 2) / 8, (y + h / 2) / 8)]
def on(P, n, i0=0):   # كل وجه بلا خانة بعد i0 يأخذ مربع البياض n، فيعرف المحرّك نقشه
    u = dot(n); P.f[i0:] = [(p, c, q or u * len(p), s, a) for p, c, q, s, a in P.f[i0:]]; return P

# ---------------------------------------------------------------- صخور أجا
def boulder(P, x, y, z, rx, ry, rz, n=9, m=4, turn=0, tilt=0, c=W1, ink=.09, sq=.72, seed=0, base=True):   # كتلة مدوّرة مربّعة الهيئة: خانة الغرانيت تلفّها مرة، وأسفلها تحت الأرض محذوف
    r = random.Random(seed * 7 + int(x * 10) + int(y * 100)); u0 = r.random(); J = [[1 + r.uniform(-.09, .09) for _ in range(n)] for _ in range(m + 1)]; A = Matrix.Rotation(turn, 3, 'Z') @ Matrix.Rotation(tilt, 3, 'X'); O = Vector((x, y, z)); sg = lambda v, e: math.copysign(abs(v) ** e, v)
    def pt(i, k, l=0): t = math.pi * i / m; a = 6.28319 * k / n; s = max(0, math.sin(t)) ** .8; j = J[i][k % n] if 0 < i < m else 1; return O + A @ Vector(((rx * j + l) * s * sg(math.cos(a), sq), (ry * j + l) * s * sg(math.sin(a), sq), -(rz * (1 if i in (0, m) else j) + l) * sg(math.cos(t), .85)))
    for i in range(m):
        for k in range(n):
            q = [pt(i, k), pt(i, k + 1), pt(i + 1, k + 1), pt(i + 1, k)]
            if base and max(v.z for v in q) < -.02: continue
            u = cuv('gran', (k / n + u0) % 1, .04 + .92 * i / m, (k / n + u0) % 1 + 1 / n, .04 + .92 * (i + 1) / m) if (k / n + u0) % 1 + 1 / n <= 1.001 else cuv('gran', (k / n + u0) % 1 - 1 / n, .04 + .92 * i / m, (k / n + u0) % 1, .04 + .92 * (i + 1) / m)
            d = .5 + .5 * min(1, max(0, (i + .5) / m * 1.5)); cc = mix(tuple(v * w for v, w in zip(c, (.74, .64, .68))), c, d); ids = (0, 2, 3) if i == 0 else (0, 1, 2) if i == m - 1 else (0, 1, 2, 3); P.q([q[j] for j in ids], c if i else cc, [u[j] for j in ids], 1)
            if ink: e = [pt(i, k, ink), pt(i, k + 1, ink), pt(i + 1, k + 1, ink), pt(i + 1, k, ink)]; P.hull([e[j] for j in ids])
def rocks(L, far):   # L: (x, y, z, rx, ry, rz, دوران, ميل, أهمية). البعيدة تترك الصغيرة وتخفّ أضلاعها
    P = Piece()
    for i, (x, y, z, rx, ry, rz, a, t, k) in enumerate(L):
        if far and not k: continue
        big = max(rx, ry, rz) > 1.5; boulder(P, x, y, z, rx, ry, rz, (6 if far else 10 if big else 8), (3 if far else 5 if big else 4), a, t, seed=i)
    return P
def gra(far=0):   # جبل صغير: قباب متراكبة. نصف قطر قاعدته 3.2 وارتفاعه 6.4
    return rocks([(0, .3, 1.7, 2.3, 2.1, 2.7, .3, 0, 1), (-1.75, -.9, 1.0, 1.5, 1.35, 2.1, .9, .06, 1), (1.75, -.7, 1.2, 1.45, 1.5, 2.3, -.4, -.05, 1), (1.3, 1.5, 1.2, 1.5, 1.4, 2.3, .2, 0, 1), (-1.5, 1.5, 1.5, 1.45, 1.35, 2.5, .7, 0, 1), (.15, -1.95, .55, 1.15, 1.0, 1.25, .1, .1, 1), (-.55, .55, 4.5, 1.25, 1.15, 1.15, .5, .12, 1), (.95, .35, 4.3, .95, .9, .95, 1.1, -.15, 0), (-.1, .5, 5.85, .72, .66, .55, .3, .1, 0), (-2.75, -1.7, .2, .6, .55, .55, .4, 0, 0), (2.7, -1.75, .25, .7, .55, .6, 1.2, 0, 0)], far), 6.4
def grb(far=0):   # عمودان بينهما شق، وفوقهما صخرة متوازنة. نصف قطر قاعدته 2.2 وارتفاعه 6.6
    return rocks([(-.75, .1, 1.9, 1.15, 1.35, 3.0, .15, .02, 1), (.95, .15, 1.5, 1.0, 1.3, 2.7, -.1, -.03, 1), (.2, 1.25, 1.1, 1.4, .9, 1.9, 0, 0, 1), (-.1, .1, 5.25, 1.35, 1.1, .95, .5, .14, 1), (-1.3, -1.25, .4, .85, .75, .9, .7, .1, 1), (1.25, -1.35, .3, .7, .65, .75, .2, 0, 0), (.1, -1.6, .15, .45, .4, .4, 0, 0, 0)], far), 6.6
def grc(far=0):   # صخور متدحرجة. نصف قطر قاعدتها 1.5 وارتفاعها 2.1
    return rocks([(-.3, .1, .75, 1.15, 1.0, 1.3, .4, .08, 1), (.85, -.35, .4, .75, .7, .85, 1.0, -.1, 1), (-.75, -.95, .2, .5, .45, .45, .2, 0, 0), (.45, .95, .3, .65, .5, .6, .6, 0, 0)], far), 2.1
def art():   # لوح الرسوم: صفحة داكنة مائلة بين كتل. عرضه 7.6 وواجهته للأمام
    P = Piece(); w, h = 3.3, 3.9; f = lambda a, b, d=0: Vector((a * w + .25 * b, -1.15 + b * 1.05 + d + .12 * abs(a), .25 + b * h * (1 - .1 * a * a) + (.35 * a if b > .5 else 0))); n = 4
    for k in range(n): a, b = -1 + 2 * k / n, -1 + 2 * (k + 1) / n; u = cuv('art', k / n, 0, (k + 1) / n, .5); v = cuv('art', k / n, .5, (k + 1) / n, 1); P.q([f(a, 0), f(b, 0), f(b, .5), f(a, .5)], W1, u, 1, .35); P.q([f(a, .5), f(b, .5), f(b, 1), f(a, 1)], W1, v, 1, .35)
    B = lambda a, b: f(a, b, .0) + Vector((0, 1.5, 0)); c = mix(VAR, PK, .25); up = [f(-1 + 2 * k / n, 1) for k in range(n + 1)]; bk = [v + Vector((0, 1.6, -.25)) for v in up]; [P.q([up[k], up[k + 1], bk[k + 1], bk[k]], PKL) for k in range(n)]
    for a, s in ((-1, 1), (1, -1)): q = [f(a, 0), f(a, 1), f(a, 1) + Vector((0, 1.6, -.25)), f(a, 0) + Vector((0, 2.6, -.3))]; P.q(q if s < 0 else q[::-1], c)
    e = .1; o = [f(-1, 0) + Vector((-e, -e, -.3)), f(1, 0) + Vector((e, -e, -.3)), f(1, .5) + Vector((e, -e, 0)), f(1, 1) + Vector((e, -e, e)), f(0, 1) + Vector((0, -e, e)), f(-1, 1) + Vector((-e, -e, e)), f(-1, .5) + Vector((-e, -e, 0))]; b = [v + Vector((0, 1.9, 0)) for v in o]; [P.hull([o[k], o[(k + 1) % 7], b[(k + 1) % 7], b[k]][::-1]) for k in range(7)]; on(P, 'wgran')
    for i, q in enumerate(((-3.7, .2, .9, 1.2, 1.3, 1.9, .3, .05), (3.8, .35, 1.2, 1.25, 1.35, 2.3, -.3, -.04), (.2, 1.6, 1.6, 2.7, 1.2, 2.9, .05, 0), (-2.2, -1.75, .25, .75, .6, .6, .5, 0), (2.6, -1.7, .2, .6, .55, .55, .9, 0), (.4, -1.95, .1, .5, .4, .36, .2, 0))): boulder(P, *q[:6], 8, 4, q[6], q[7], seed=40 + i)
    return P, 4.4
def aja():   # سلسلة أجا في الأفق: جبل واحد بقمم مدوّرة مسننة وشعاب بينها، لا كتل مفردة. طولها 46 وواجهتها للأمام
    P = Piece(); r = random.Random(11); nx, ys = 26, (-10, -7, -4.6, -2.4, 0, 5); pk = [(-17, 7, 3.4), (-11.5, 11, 3.2), (-5.5, 13.5, 3.6), (-.5, 17, 3.2), (4.5, 12, 2.6), (9.5, 14.5, 3.4), (15.5, 9.5, 3.2), (20, 5, 2.6)]
    def H(x): return max(h * max(0, 1 - (abs(x - c) / (w * 1.75)) ** 2.6) for c, h, w in pk) * (.9 + .1 * math.sin(x * 2.3)) + .4
    G = []
    for i in range(nx + 1):
        x = -23 + 46 * i / nx; k = H(x) if 0 < i < nx else .1; rr = [r.uniform(-1, 1) for _ in range(12)]; G.append([Vector((x + rr[j] * .5, y + rr[j + 6] * .7, k * q * (1 + rr[j] * .1))) for j, (y, q) in enumerate(zip(ys, (0, .3, .58, .84, 1, 0)))])
    for i in range(nx):
        for j in range(5):
            u = (i * .137 + j * .31) % .8; t = cuv('gran', u, .1 + j * .16, u + .18, .1 + j * .16 + .2); c = mix(rgb('#FFF1F4'), rgb('#D9B4C4'), r.random() * .55); a, b2, c2, d = G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]
            if (i + j) % 2: P.q([a, b2, c2], c, t[:3]); P.q([a, c2, d], mix(c, W1, .25), [t[0], t[2], t[3]])
            else: P.q([a, b2, d], mix(c, W1, .2), [t[0], t[1], t[3]]); P.q([b2, c2, d], c, t[1:])
        e = Vector((0, 0, .2)); f = Vector((0, -.15, .16)); P.hull([G[i][2] + f, G[i + 1][2] + f, G[i + 1][4] + e, G[i][4] + e]); P.hull([G[i][4] + e, G[i + 1][4] + e, G[i + 1][5] + e, G[i][5] + e])
    return P, 17

# ---------------------------------------------------------------- الرمل
ARC, DR = 1.32, 4.2   # قوس الكثيب نفسه في BARCHAN داخل worlds/hail.js
def dune(far=0):   # كثيب هلالي: ظهر أملس للريح يصعد إلى حرف كالسيف، ووجه مائل غامق داخل الهلال، وقرنان يرقّان حتى الأرض
    P = Piece(); n = 10 if far else 20; F = lambda t: max(0, math.cos(t * math.pi / 2)); A2 = ARC * 1.1   # القرنان أطول قليلًا من التصادم، ورقيقان
    def sec(t, l=0):   # t من -1 إلى 1 على طول القوس. القمة أميل إلى جهة، والحرف يتقدم فوق وجه الهلال في وسطه ويتموّج
        a = t * A2; w = .16 + 1.9 * F(t) ** .85; p = t - .14; h = 3.3 * max(0, 1 - abs(p / (1.14 if p < 0 else .86)) ** 1.55) ** 1.12 + .02; k = .3 * F(t) + .09 * math.sin(t * 5); o = Vector((math.sin(a) * DR, math.cos(a) * DR - DR * .55, 0)); d = Vector((math.sin(a), math.cos(a), 0)); q = lambda e, z: o + d * (e * w + (l if e > 0 else -l)) + Vector((0, 0, z * h + (l if z > .3 else 0)))
        return [q(1.12, 0), q(.8, .2), q(.42, .55), q(-k + .16, .93), q(-k + .02, 1.0), q(-k, .985), q(-k - .34, .5), q(-1.04, .0)]
    X = [sec(-1 + 2 * k / n) for k in range(n + 1)]
    for a, b in zip(X, X[1:]):
        for j, c, s in ((0, SA, 1), (1, mix(SA, SAL, .3), 1), (2, mix(SA, SAL, .75), 1), (3, rgb('#FFE2B4'), 0), (5, mix(SAD, SA, .3), 1), (6, mix(SAD, SA, .08), 1)): P.q([a[j + 1], b[j + 1], b[j], a[j]], c, None, s, .8)
    X = [sec(-1 + 2 * k / n, .055) for k in range(n + 1)]; [P.hull([a[j], b[j], b[i], a[i]]) for a, b in zip(X, X[1:]) for i, j in ((0, 2), (2, 4), (4, 7))]
    return on(P, "wsand"), 3.3
def seif():   # عرق رمل يحدّ العالم: سفح ناعم وقمة متموّجة. وحدة طولها 9، وواجهتها للأمام
    P = Piece(); n = 8; L = 9.3; X = []
    for k in range(n + 1): t = k / n; x = -L / 2 + L * t; s = math.sin(t * 6.28319); X.append([Vector((x, -2.3 + .3 * s, -.05)), Vector((x, -1.2 + .5 * s, .72 + .14 * s)), Vector((x, -.1 + .75 * s, 1.7 + .3 * s)), Vector((x, .62 + .8 * s, 2.35 + .42 * s)), Vector((x, .8 + .8 * s, 2.36 + .42 * s)), Vector((x, 4.2, -.05))])
    for a, b in zip(X, X[1:]):
        for j, (c, s) in enumerate(((mix(SAD, SA, .55), 1), (mix(SAD, SA, .7), 1), (mix(SAD, SA, .8), 1), (rgb('#FFDCAC'), 0), (SA, 1))): P.q([a[j], b[j], b[j + 1], a[j + 1]], c, None, s, .5)
        d, e = Vector((0, -.09, .07)), Vector((0, .02, .1)); P.hull([a[0] + d, b[0] + d, b[2] + d, a[2] + d]); P.hull([a[2] + d, b[2] + d, b[4] + e, a[4] + e]); P.hull([a[4] + e, b[4] + e, b[5] + e, a[5] + e])
    return on(P, 'wsand'), 2.8

# ---------------------------------------------------------------- المخيم
PX, PY = (-4.6, -3.1, -1.55, 0, 1.55, 3.1, 4.6), (-2.75, -1.5, 0, 1.5, 2.75)
def rz(x, y): return 1.72 + 1.12 * (1 - abs(y / 2.75) ** 1.5) * (1 - .55 * abs(x / 4.6) ** 2.2) + .2 * math.cos(x * 6.28319 / 3.1) * (1 - abs(y / 2.9)) - .28 * abs(x / 4.6) ** 3 + (.22 if y < -2 else 0)
def bsf():   # سقف بيت الشعر 9.2×5.6: يختفي إذا دخلت تحته
    P = Piece(); V = lambda x, y, d=0, l=0: Vector((x + l * (x > 4.5) - l * (x < -4.5), y + l * (y > 2.7) - l * (y < -2.7), rz(x, y) + d))
    for i, (a, b) in enumerate(zip(PX, PX[1:])):
        for j, (c, d) in enumerate(zip(PY, PY[1:])): u = cuv('goat', i / 6, j / 4, (i + 1) / 6, (j + 1) / 4); P.q([V(a, c), V(b, c), V(b, d), V(a, d)], W1, u, 0, .45); P.q([V(a, d, -.07), V(b, d, -.07), V(b, c, -.07), V(a, c, -.07)], mix(GOAT2, RED, .2), None, 0, .4); P.hull([V(a, c, .1, .1), V(b, c, .1, .1), V(b, d, .1, .1), V(a, d, .1, .1)])
        for y, s in ((-2.75, 1), (2.75, -1)): q = [V(a, y, -.34), V(b, y, -.34), V(b, y, .01), V(a, y, .01)]; P.q(q if s > 0 else q[::-1], W1, cuv('sadu', i / 6, .05, (i + 1) / 6, .95) if s > 0 else cuv('sadu', (i + 1) / 6, .05, i / 6, .95), 0, .3); h = [v + Vector((0, -.1 * s, -.08 if k < 2 else .1)) for k, v in enumerate(q)]; P.hull(h if s > 0 else h[::-1])
    for x, s in ((-4.6, -1), (4.6, 1)):
        for c, d in zip(PY, PY[1:]): q = [V(x, c, -.3), V(x, d, -.3), V(x, d, .01), V(x, c, .01)]; P.q(q if s > 0 else q[::-1], GOAT); h = [v + Vector((.1 * s, 0, -.06 if k < 2 else .1)) for k, v in enumerate(q)]; P.hull(h if s > 0 else h[::-1])
    return P, 3
def pad(P, M, w, d, h, n='sadu', o=0):   # مسند: صندوق ناعم الحواف وجهه سدو
    P.box(M, w, d, h, W1, .94, .045, lambda k: cuv(n, o, .1, min(1, o + w * .3), .9), False, .04); P.f[-1] = (P.f[-1][0], RED, dot('white') * 4, 0, 1)
def bsw():   # أعمدة بيت الشعر ورواقه وفرشته وأطنابه
    P = Piece()
    for a, b in ((-4.5, -1.7), (1.7, 4.5)): m = 3; [(P.q([Vector((x1, 2.6, 0)), Vector((x0, 2.6, 0)), Vector((x0, 2.72, 1.62)), Vector((x1, 2.72, 1.62))], W1, cuv('sadu', 1 - (k + 1) / m, .02, 1 - k / m, .98), 0, .6), P.q([Vector((x0, 2.54, 0)), Vector((x1, 2.54, 0)), Vector((x1, 2.66, 1.62)), Vector((x0, 2.66, 1.62))], W1, cuv('sadu', k / m, .02, (k + 1) / m, .98), 0, .6)) for k, (x0, x1) in enumerate((a + (b - a) * q / m, a + (b - a) * (q + 1) / m) for q in range(m))]; P.hull([Vector((b + .06, 2.79, -.02)), Vector((a - .06, 2.79, -.02)), Vector((a - .06, 2.82, 1.7)), Vector((b + .06, 2.82, 1.7))]); P.hull([Vector((a - .06, 2.47, -.02)), Vector((b + .06, 2.47, -.02)), Vector((b + .06, 2.5, 1.7)), Vector((a - .06, 2.5, 1.7))])
    for x, s in ((-4.5, 1), (4.5, -1)):
        for d, e in ((0, 1), (.07, -1)): q = [Vector((x + d * s, 2.6, 0)), Vector((x + d * s, .1, 0)), Vector((x + d * s, .1, 1.5)), Vector((x + d * s, 2.6, 1.55))]; P.q(q if s * e > 0 else q[::-1], W1, cuv('goat', 0, .1, .6, .9), 0, .6); h = [v + Vector((-.07 * s * e, (.06, -.06, -.06, .06)[k], (-.02, -.02, .07, .07)[k])) for k, v in enumerate(q)]; P.hull(h if s * e > 0 else h[::-1])
    for x in (-3.1, 0, 3.1): beam(P, (x, -2.5, 0), (x, -2.62, rz(x, -2.6)), .055, WOOD3, .035, 0); beam(P, (x, .1, 0), (x, .1, rz(x, 0)), .06, WOOD3, .035, 0)
    P.q([Vector(v) for v in ((-4.1, -2.2, .04), (0, -2.2, .04), (0, 2.3, .04), (-4.1, 2.3, .04))], W1, cuv('rug', 0, 0, 1, 1), 0, .5); P.q([Vector(v) for v in ((0, -2.2, .04), (4.1, -2.2, .04), (4.1, 2.3, .04), (0, 2.3, .04))], W1, cuv('rug', 0, 0, 1, 1), 0, .5)
    for x, y in ((-4.5, -2.6), (4.5, -2.6), (-4.5, 2.6), (4.5, 2.6), (0, -2.7)): s = -1 if x < 0 else 1 if x > 0 else 0; e = -1 if y < 0 else 1; beam(P, (x, y, rz(x, y) - .1), (x + s * 1.3, y + e * 1.25, .06), .02, CREAM, 0, 0, 0); P.box(T(x + s * 1.3, y + e * 1.25, -.02, .6), .1, .1, .28, WOOD2, .8, .03)
    return P, 3
def khm(far=0):   # خيمة بيضاء 4.4×4.4 بسقف هرمي وحزام منقوش
    P = Piece(); a, b, t = 2.15, 2.0, 1.95; sq = lambda q, z, l=0: [Vector((u * (q + l), v * (q + l), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; A, B, D = sq(a, 0), sq(b, t), sq(2.32, 1.78); top = Vector((0, 0, 3.35))
    for k in range(4): m = (k + 1) % 4; P.q([A[k], A[m], B[m], B[k]], W1, cuv('cnv', 0, .32, 1, 1), 0, .7); P.q([D[k], D[m], B[m], B[k]], W1, cuv('cnv', 0, .02, 1, .3), 0, .4); P.q([B[k], B[m], top], W1, (lambda u: [u[0], u[1], ((u[2][0] + u[3][0]) / 2, u[2][1])])(cuv('cnv', 0, .34, 1, 1)), 0, .5)
    l = .08; P.rings([sq(a, 0, l), sq(2.32, 1.7, l), sq(b, t + l, l + .05)], ink=1); E = sq(b, t + l, l + .05); [P.hull([E[k], E[(k + 1) % 4], top + Vector((0, 0, .14))]) for k in range(4)]
    P.q([Vector(v) for v in ((-.62, -2.17, .02), (.62, -2.17, .02), (.1, -2.08, 1.72), (-.1, -2.08, 1.72))], rgb('#5A3B2E')); [P.q([Vector((s * .62, -2.19, .02)), Vector((s * 1.0, -2.26, .02)), Vector((s * .1, -2.1, 1.74))][::s], CNV2) for s in (1, -1)]; lathe(P, 0, 0, 3.3, [(.05, 0), (.09, .14), (.02, .26)], YEL, 5, 0 if far else .03)
    far or [(beam(P, (x * 2.2, y * 2.2, 1.85), (x * 3.0, y * 3.0, .05), .018, CREAM, 0, 0, 0), P.box(T(x * 3.0, y * 3.0, -.02), .09, .09, .24, WOOD2)) for x in (-1, 1) for y in (-1, 1)]
    return P, 3.4
def wheel(P, x, y, r, w, n=10, ink=1, hub=MET):
    M = T(x, y, r, 0, 0, math.pi / 2); rg = lambda q, z: [M @ Vector((q * math.cos(6.28319 * k / n), q * math.sin(6.28319 * k / n), z)) for k in range(n)]; A = [rg(r * .86, -w / 2), rg(r, -w * .3), rg(r, w * .3), rg(r * .86, w / 2)]
    P.rings(A, [TYRE, mix(TYRE, W1, .1), TYRE], None, 0, True, 0, .5); s = 1 if x > 0 else -1; P.q(A[3] if s > 0 else A[0][::-1], TYRE, a=.4); f = rg(r * .52, s * (w / 2 + .02)); P.q(f if s > 0 else f[::-1], hub, a=.3); f = rg(r * .2, s * (w / 2 + .04)); P.q(f if s > 0 else f[::-1], TYRE, a=.2)
    if ink: E = [rg(r + .06, -w / 2 - .05), rg(r + .06, w / 2 + .05)]; P.rings(E, ink=1); P.hull(E[1] if s > 0 else E[0][::-1])
def suv(far=0):   # سيارة بر مرفوعة 2.1×4.9×2.2: صندوقية بلا شعار، وعلى سقفها سلة عزبة وكفر في ظهرها. تلوّنها اللعبة
    P = Piece(); c, d = rgb('#F6F1E6'), rgb('#33292A'); i = 0 if far else .05
    P.box(T(0, 0, .72), 1.98, 4.5, .62, c, .97, .07, None, True, .08); P.box(T(0, .42, 1.34), 1.8, 3.15, .74, c, .9, .07, None, False, .06); P.box(T(0, 0, .6), 2.12, 4.62, .2, d, 1, 0, None, True)
    for s in (-1, 1): [plate(P, T(s * .895, y, 1.4, s * math.pi / 2) @ Matrix.Rotation(math.pi / 2 - .1, 4, 'X'), w, .5, 'white', .02, .02) for y, w in ((-.62, .8), (.32, .85), (1.35, .85))]
    k = len(P.f) - 3 * 2; P.f[k:] = [(p, GLS, None, s, a) for p, _, _, s, a in P.f[k:]]
    M = T(0, -1.13, 1.37) @ Matrix.Rotation(math.pi / 2 - .28, 4, 'X'); q = lambda w, h, z: [M @ Vector(v) for v in ((-w, 0, z), (w, 0, z), (w * .93, h, z), (-w * .93, h, z))]; P.q(q(.78, .6, .03), GLS, a=.4); M = T(0, 2.0, 1.4, math.pi) @ Matrix.Rotation(math.pi / 2 - .1, 4, 'X'); P.q([M @ Vector(v) for v in ((-.6, 0, .03), (.6, 0, .03), (.56, .48, .03), (-.56, .48, .03))], GLS, a=.4)
    P.box(T(0, -2.27, .92), 1.3, .08, .3, d); [P.box(T(s * .76, -2.28, .96), .3, .1, .26, rgb('#FFF3C9'), 1, 0 if far else .03) for s in (-1, 1)]; [P.box(T(s * .84, 2.26, .95), .2, .08, .32, RED) for s in (-1, 1)]; P.box(T(0, -2.42, .62), 1.9, .26, .26, d, 1, i, None, True)
    for x in (-.96, .96): [wheel(P, x, y, .56, .42, 6 if far else 10, not far) for y in (-1.42, 1.42)]
    M = T(0, 2.42, 1.28) @ Matrix.Rotation(-math.pi / 2, 4, 'X'); rg = lambda q, z, n=7 if far else 10: [M @ Vector((q * math.cos(6.28319 * k / n), q * math.sin(6.28319 * k / n), z)) for k in range(n)]; P.rings([rg(.5, 0), rg(.5, .24)], TYRE); P.q(rg(.5, .24), TYRE); P.q(rg(.26, .26), MET); P.rings([rg(.56, -.02), rg(.56, .3)], ink=1); P.hull(rg(.56, .3))
    P.box(T(0, .45, 2.1), 1.6, 2.6, .08, d, 1, i, None, True); P.box(T(-.35, .0, 2.18), .75, .9, .36, rgb('#C9A877'), .94, i, None, False, .05); P.box(T(.42, .1, 2.18), .6, 1.1, .3, NAVY, .92, i, None, False, .05); P.box(T(-.1, 1.1, 2.18), 1.3, .55, .42, rgb('#8E3B34'), .9, i, None, False, .06)
    if not far: beam(P, (.96, -1.2, 1.2), (.96, -1.0, 2.25), .05, d, .02); P.box(T(.96, -1.02, 2.2), .16, .16, .2, d); [P.box(T(s * .5 - .0, -1.28, 2.12), .4, .1, .16, rgb('#FFF3C9'), 1, .03) for s in (-1, 1)]; [P.box(T(s * 1.02, -.98, 1.42), .2, .1, .24, d, 1, .03) for s in (-1, 1)]
    return P, 2.6
def quad():   # دبّاب بر رباعي
    P = Piece(); d = rgb('#33292A'); [wheel(P, x, y, .34, .34, 8) for x in (-.5, .5) for y in (-.62, .62)]; P.box(T(0, 0, .4), .44, 1.3, .3, d, 1, .05); P.box(T(0, -.6, .7), 1.1, .56, .16, RED, .8, .05, None, True, .05); P.box(T(0, .62, .7), 1.1, .6, .16, RED, .8, .05, None, True, .05); P.box(T(0, .3, .8), .42, .85, .2, d, .85, .05, None, False, .06); P.box(T(0, -.3, .72), .4, .5, .32, RED, .6, .05); beam(P, (0, -.45, .95), (0, -.3, 1.26), .04, MET, .03); beam(P, (-.42, -.28, 1.26), (.42, -.28, 1.26), .045, d, .03); P.box(T(0, -.9, .74), .3, .08, .16, rgb('#FFF3C9'), 1, .03); P.box(T(0, .8, .88), .8, .4, .05, d, 1, .03); return P, 1.3
def trl():   # مقطورة العزبة: صندوق وقدور وحطب
    P = Piece(); P.box(T(0, 0, .55), 1.7, 2.7, .12, MET, 1, .06, None, True); [P.box(T(x, y, .67), w, d, .5, rgb('#6E8C98'), 1, .06) for x, y, w, d in ((-.82, 0, .08, 2.7), (.82, 0, .08, 2.7), (0, 1.32, 1.7, .08), (0, -1.32, 1.7, .08))]; [wheel(P, x, .1, .38, .26, 9) for x in (-1.0, 1.0)]; beam(P, (0, -1.3, .6), (0, -2.3, .55), .06, MET, .04); P.box(T(0, -2.1, 0), .1, .1, .55, MET, 1, .03)
    lathe(P, -.35, -.7, .67, [(.42, 0), (.46, .3), (.46, .5)], MET, 9, .05, rgb('#8E989C')); P.box(T(.42, -.75, .67), .6, .7, .62, rgb('#3F9FD6'), .95, .05, None, False, .05); P.box(T(.42, -.75, 1.29), .64, .74, .12, W1, .95, .04); [beam(P, (-.62 + k * .25, .1, .85 + (k % 2) * .16), (-.62 + k * .25, 1.2, .85 + (k % 2) * .16), .1, vary(WOOD, .1), .045) for k in range(6)]; return P, 1.5
def tank():   # تانكي ماء على مقطورة صغيرة
    P = Piece(); P.box(T(0, 0, .5), 1.4, 1.9, .1, MET, 1, .05, None, True); [wheel(P, x, 0, .34, .24, 8) for x in (-.8, .8)]; [P.box(T(x, y, 0), .08, .08, .52, MET) for x in (-.55, .55) for y in (-.85, .85)]; n = 10; rg = lambda q, y: [Vector((q * math.cos(6.28319 * k / n), y, 1.25 + q * math.sin(6.28319 * k / n))) for k in range(n)]; A = [rg(.62, .92), rg(.72, .8), rg(.72, -.8), rg(.62, -.92)]; P.rings(A, [MET, rgb('#E8F2F6'), MET], None, 1); P.q(A[3], rgb('#E8F2F6')); P.q(A[0][::-1], rgb('#E8F2F6')); E = [rg(.8, .98), rg(.8, -.98)]; P.rings(E, ink=1); P.hull(E[1]); P.hull(E[0][::-1]); [P.rings([rg(.735, y), rg(.735, y - .1)], NAVY) for y in (.45, -.35)]; lathe(P, 0, 0, 1.94, [(.2, 0), (.2, .14)], NAVY, 7, .04); P.box(T(0, -1.0, .72), .1, .16, .1, YEL, 1, .03); return P, 2.1
def jls():   # ركن القهوة عند النار: صينية ودلال وفناجيل وقدر ومبخرة. مركزه الأصل
    P = Piece(); lathe(P, 0, 0, .05, [(.55, 0), (.6, .06)], MET, 12, .035, mix(MET, W1, .4)); br = rgb('#E8B93F')
    for x, y, s in ((-.2, .1, 1), (.2, .18, .82), (.05, -.2, .66)): lathe(P, x, y, .1, [(.17 * s, 0), (.2 * s, .12 * s), (.1 * s, .36 * s), (.13 * s, .46 * s), (.03, .6 * s)], br, 7, .03, br); beam(P, (x + .1 * s, y, .1 + .34 * s), (x + .34 * s, y, .1 + .46 * s), .035 * s, br, .02); beam(P, (x - .12 * s, y, .1 + .4 * s), (x - .24 * s, y, .1 + .16 * s), .022, DARK, 0, 1)
    [lathe(P, .36 * math.cos(a), .36 * math.sin(a), .1, [(.035, 0), (.06, .08)], W1, 6, 0, WOOD) for a in (3.6, 4.2, 5.6)]; return P, .8
def zol():   # زولية ومسند طويل خلفها، وجهها للأمام
    P = Piece(); q = lambda l, z: [Vector((u * (1.75 + l), v * (.95 + l), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.q(q(0, .06), W1, cuv('rug', 0, 0, 1, 1), 0, .3); P.hull(q(.07, .035)[::-1]); pad(P, T(0, 1.02, .03), 3.2, .36, .42); return P, .5
def pol():   # عمود لمبات المخيم وفانوس
    P = Piece(); beam(P, (0, 0, 0), (0, 0, 3.9), .06, WOOD2, .04); P.box(T(0, 0, 0), .3, .3, .22, WOOD2, .7, .04); P.box(T(0, -.2, 2.9), .26, .26, .34, rgb('#FFD66B'), 1, .04); P.box(T(0, -.2, 3.24), .32, .32, .1, DARK, .5, .03); return P, 4
def lmp():   # حبل لمبات طوله 6 بين عمودين، يتدلى في وسطه
    P = Piece(); f = lambda t: Vector((-3 + 6 * t, 0, 3.8 - 2.6 * t * (1 - t))); n = 5; [beam(P, f(k / n), f((k + 1) / n), .02, DARK, 0, 0, 0) for k in range(n)]
    for k in range(1, 8): v = f(k / 8); lathe(P, v.x, 0, v.z - .26, [(.05, 0), (.1, .1), (.05, .22)], rgb('#FFF0B0') if k % 2 else rgb('#FFD36B'), 4, .03 if k % 2 else 0, DARK)
    return P, 4
def brd():   # ألواح التزلج مغروزة في الرمل، وراية
    P = Piece()
    for x, a, c, d in ((-.55, .1, TEAL, YEL), (0, -.08, RED, CREAM), (.52, .16, BLUE, YEL)): M = T(x, 0, -.15, .15 * x, a); q = lambda w, z, y=0: M @ Vector((w, y, z)); o = [(-.2, 0), (.2, 0), (.23, 1.2), (.12, 1.55), (-.12, 1.55), (-.23, 1.2)]; [P.q([q(w, z, -.05 * s) for w, z in (o if s > 0 else o[::-1])], c) for s in (1, -1)]; [P.q([q(w, z, -.06 * s) for w, z in (((-.21, .5), (.21, .5), (.22, .8), (-.22, .8)) if s > 0 else ((-.22, .8), (.22, .8), (.21, .5), (-.21, .5)))], d) for s in (1, -1)]; e = [(w * 1.3, z + (.06 if z > 1 else -.02)) for w, z in o]; [P.hull([q(w, z, -.09 * s) for w, z in (e if s > 0 else e[::-1])]) for s in (1, -1)]
    beam(P, (1.3, .2, 0), (1.3, .2, 3), .045, WOOD3, .03); [P.q(p, RED) for p in ([Vector((1.34, .2, 2.95)), Vector((2.5, .3, 2.6)), Vector((1.34, .2, 2.25))], [Vector((1.34, .2, 2.25)), Vector((2.5, .3, 2.6)), Vector((1.34, .2, 2.95))])]; return P, 3
def wod():   # كومة سمر وغضا للنار
    P = Piece(); r = random.Random(2)
    for z, n in ((.16, 5), (.44, 4), (.7, 3)): [beam(P, (-.8 + r.uniform(-.15, .1), (k - (n - 1) / 2) * .3, z + r.uniform(-.03, .03)), (.8 + r.uniform(-.1, .2), (k - (n - 1) / 2) * .3 + r.uniform(-.08, .08), z + r.uniform(-.04, .06)), .13, vary(rgb('#8A6A50'), .12), .05) for k in range(n)]
    return P, .9
def well():
    P = Piece(); n = 10; lathe(P, 0, 0, 0, [(.86, 0), (.82, .7), (.9, .72), (.9, .86), (.62, .87), (.62, .4)], [PKD, MUDL, MUDL, MUDL, DARK], n, .06, rgb('#1E3B4A'), None, 0); [P.box(T(q * .95, 0, 0), .26, .3, 2.0, MUD, .75, .05) for q in (-1, 1)]; beam(P, (-1.15, 0, 1.9), (1.15, 0, 1.9), .06, WOOD2, .04); P.box(T(0, 0, 1.76), .24, .28, .26, WOOD, 1, .04, None, True); beam(P, (0, 0, 1.75), (0, 0, 1.2), .015, CREAM, 0, 0, 0); lathe(P, 0, 0, .95, [(.12, 0), (.18, .26)], WOOD2, 6, .04, DARK); return P, 2

# ---------------------------------------------------------------- الإبل: بلا عيون ولا ملامح
def lump(P, x, y, z, rx, ry, rz, c, n=7, m=4, ink=.07, a=1.): I = [[Vector((x + (rx + l) * math.sin(math.pi * i / m) * math.cos(6.28319 * k / n), y + (ry + l) * math.sin(math.pi * i / m) * math.sin(6.28319 * k / n), z - (rz + l) * math.cos(math.pi * i / m))) for k in range(n)] for l in (0, ink) for i in range(m + 1)]; [P.q(([v[0], v[2], v[3]] if i == 0 else v[:3] if i == m - 1 else v), c, None, 1, a) if g == 0 else P.hull([v[0], v[2], v[3]] if i == 0 else v[:3] if i == m - 1 else v) for g in ((0, 1) if ink else (0,)) for i in range(m) for k in range(n) for v in ([I[g * (m + 1) + i][k], I[g * (m + 1) + i][(k + 1) % n], I[g * (m + 1) + i + 1][(k + 1) % n], I[g * (m + 1) + i + 1][k]],)]
def tube(P, L, c, n=6, ink=.06, a=1.):   # عضو يتبع نقاطًا (نقطة، نصف قطر)
    def rg(i, l): p, q = Vector(L[i][0]), L[i][1] + l; d = (Vector(L[min(i + 1, len(L) - 1)][0]) - Vector(L[max(i - 1, 0)][0])).normalized(); u = d.cross(Vector((1, 0, 0))).normalized(); v = d.cross(u); return [p + (u * math.cos(6.28319 * k / n) - v * math.sin(6.28319 * k / n)) * -q for k in range(n)]
    A = [rg(i, 0) for i in range(len(L))]; f = (A[0][1] - A[0][0]).cross(A[1][0] - A[0][0]).dot(A[0][0] - Vector(L[0][0])) > 0; fl = lambda q: q if f else q[::-1]
    for g, l in ((0, 0), (1, ink)) if ink else ((0, 0),):
        A = [rg(i, l) for i in range(len(L))]
        for x, y in zip(A, A[1:]):
            for k in range(n): q = fl([x[k], x[(k + 1) % n], y[(k + 1) % n], y[k]]); P.hull(q) if g else P.q(q, c, None, 1, a)
        P.hull(fl(A[-1])) if g else P.q(fl(A[-1]), c, None, 1, a)
def camel(sit=0, far=0):   # ناقة: واقفة ترعى أو باركة، وعليها شداد وسدو. واجهتها للأمام، وتلوّنها اللعبة
    P = Piece(); c, d = rgb('#E8C592'), rgb('#C99E68'); n, m, i = (5, 3, .07) if far else (8, 5, .06); z = .78 if sit else 1.75
    lump(P, 0, 0, z, .52, 1.12, .54, c, n, m, i); lump(P, 0, .1, z + .46, .34, .52, .68, c, n, m, i)
    tube(P, [((0, -.8, z + .1), .32), ((0, -1.3, z - .12), .23), ((0, -1.72, z + .22), .16), ((0, -1.86, z + .78), .13), ((0, -1.86, z + 1.12), .13)], c, 5 if far else 6, i); lump(P, 0, -2.1, z + 1.16, .15, .4, .15, c, 5 if far else 6, 3 if far else 4, i); tube(P, [((0, 1.05, z + .1), .06), ((0, 1.3, z - .3), .04)], d, 4, 0 if far else .03); far or [lump(P, s * .13, -1.8, z + 1.32, .05, .06, .09, d, 4, 3, .03) for s in (-1, 1)]
    if sit: [tube(P, [((s * .42, y, .5), .2), ((s * .5, y - .42, .16), .15), ((s * .5, y + .25, .1), .1)], d, 5, .05) for s in (-1, 1) for y in ((-.6, .7) if not far else (-.6,))]
    else: [tube(P, [((s * .3, y, z - .25), .2), ((s * .3, y + .03, .82), .11), ((s * .3, y - .02, .1), .09), ((s * .3, y - .06, .0), .15)], d, 4 if far else 5, .05) for s in (-1, 1) for y in (-.68, .72)]
    if not far: # الشداد: مفرش سدو على الجنبين، وسرج خشب
        for s in (-1, 1): q = [Vector((s * .63, -.35, z - .3)), Vector((s * .63, .62, z - .3)), Vector((s * .5, .6, z + .38)), Vector((s * .5, -.33, z + .38))]; q = q if s > 0 else q[::-1]; P.q(q, W1, cuv('sadu', 0, .05, .45, .95) if s > 0 else [cuv('sadu', 0, .05, .45, .95)[k] for k in (3, 2, 1, 0)], 0, .3); P.hull([v + Vector((s * .05, (-.05, .05, .05, -.05)[k if s > 0 else 3 - k], (-.05, -.05, .05, .05)[k if s > 0 else 3 - k])) for k, v in enumerate(q)])
        P.box(T(0, -.42, z + .5), .5, .1, .42, WOOD, .5, .04); P.box(T(0, .62, z + .5), .5, .1, .42, WOOD, .5, .04)
    return P, z + 1.3

# ---------------------------------------------------------------- الزرع
def blade(P, x, y, a, h, w, lean, c, c2, b=1): d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)) * w; o = Vector((x, y, -.02)); m = o + d * lean * .35 + Vector((0, 0, h * .6)); t = o + d * lean + Vector((0, 0, h)); P.q([m - s * .7, o - s, o + s, m + s * .7], c, a=.5); P.q([t, m - s * .7, m + s * .7], c2, a=.3); b and P.q([o - s, t, o + s], mix(c, GR3, .5), a=.5)
def khz(far=0):   # خصلة خزامى عالية: سيقان خضراء وسنابل بنفسجية. ارتفاعها 1.6 فتغطي من يدخلها
    P = Piece(); r = random.Random(4); N = 8 if far else 9
    for k in range(N if far else 6): a = 6.28 * k / (N if far else 6); blade(P, math.cos(a) * .3, math.sin(a) * .3, a, 1.0 + r.random() * .3, .12 if far else .075, .3, GR3, GR, not far)
    for k in range(N):
        a, q = r.random() * 6.28, (r.random() * .8 + .1) ** .6 * .62; x, y = q * math.cos(a), q * math.sin(a); t = Vector((x + r.uniform(-.12, .12), y + r.uniform(-.12, .12), .95 + r.random() * .5)); c = (KH, KH2, mix(KH, KHD, .3))[k % 3]; n = 3; g = 1.2 if far else 1; rg = lambda q, z, l=0: [t + Vector(((q * g + l) * math.cos(6.28 * j / n + k), (q * g + l) * math.sin(6.28 * j / n + k), z)) for j in range(n)]; top = t + Vector((0, 0, .42))
        L = ((.05, -.4), (.1, -.05)) if far else ((.03, -.42), (.1, -.27), (.055, -.13), (.09, .03)); A = [rg(*v) for v in L]; P.rings(A, [KHD, c] if far else [KHD, c, mix(c, KH2, .4)], None, 0, True, 0, .35); [P.q([A[-1][j], A[-1][(j + 1) % n], top], mix(c, KH2, .6), a=.3) for j in range(n)]
        if not far: A = [rg(.06, -.46, .028), rg(.085, .06, .028)]; P.rings(A, ink=1); [P.hull([A[1][j], A[1][(j + 1) % n], top + Vector((0, 0, .08))]) for j in range(n)]
    return P, 1.7
def ush(far=0):   # عشب الروضة الطويل، وبينه أقحوان أبيض
    P = Piece(); r = random.Random(9); N = 6 if far else 15
    for k in range(N): a, q = r.random() * 6.28, r.random() ** .6 * .55; blade(P, q * math.cos(a), q * math.sin(a), a + r.uniform(-.6, .6), 1.15 + r.random() * .55, .15 if far else .085, .2 + r.random() * .3, (GR, GR3, GR)[k % 3], (GR2, rgb('#B7D66E'))[k % 2])
    for k in range(0 if far else 5):
        a = k * 1.3; x, y, h = .42 * math.cos(a), .42 * math.sin(a), 1.2 + (k % 3) * .16; M = T(x, y, h, a + 1.57, .75); p = [M @ Vector((.16 * math.cos(6.28 * j / 8), .16 * math.sin(6.28 * j / 8), 0)) for j in range(8)]; P.q(p, W1, a=.2); P.q([M @ Vector((v[0] * 1.3, v[1] * 1.3, -.02)) for v in [(M.inverted() @ w)[:2] for w in p]], None); P.q([M @ Vector((.05 * math.cos(6.28 * j / 5), .05 * math.sin(6.28 * j / 5), .03)) for j in range(5)], YEL, a=.2)
    return P, 1.7
def gha(far=0):   # غضاة: أغصان دقيقة تنتشر كالمكنسة من قلب غامق، وسيقان فاتحة. ارتفاعها 1.7
    P = Piece(); r = random.Random(6); N = 16 if far else 46; lump(P, 0, 0, .42, .42, .42, .45, mix(GH, GR3, .55), 5 if far else 6, 2 if far else 3, 0 if far else .05, .9)
    for k in range(N):
        a = 2.39996 * k; e = .2 + 1.2 * (k + .5) / N; d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); u = d.cross(Vector((0, 0, 1))).normalized(); w = .13 if far else .042; L = (1.25 + r.random() * .4) * (.8 + .28 * math.sin(e)); o = d * .32 + Vector((0, 0, .18)); m = o + d * L * .55 + Vector((0, 0, .1)); t = o + d * L * .92 + Vector((0, 0, -.06)); c, c2 = ((GH, GH2), (mix(GH, GR3, .4), GH), (GH2, rgb('#D2D3A0')))[k % 3]
        P.q([m + u * w, o + u * w * .35, o - u * w * .35, m - u * w], c, a=.5); e2 = d.cross(u) * .006; P.q([v + e2 for v in (m - u * w, o - u * w * .35, o + u * w * .35, m + u * w)], c, a=.6); P.q([t, m + u * w, m - u * w], c2, a=.3); P.q([v + e2 for v in (t, m - u * w, m + u * w)], c2, a=.3)
        if not far and k % 5 == 0: beam(P, (d.x * .1, d.y * .1, 0), m, .022, rgb('#D8C7AC'), 0, 0, .4)
    return P, 1.7
def tal(far=0):   # طلحة: جذع منحنٍ ومظلة مسطّحة
    P = Piece(); br = rgb('#7A5638'); tube(P, [((0, 0, -.05), .24), ((.12, 0, .8), .16), ((.05, .1, 1.7), .13)], br, 5, .06); far or [tube(P, [((.05, .1, 1.5), .1), ((x, y, 2.35), .06)], br, 4, .04) for x, y in ((-.9, .2), (.95, -.1), (.1, .95), (.05, -.85))]
    for x, y, z, q in (((0, 0, 2.62, 1.7), (.7, .5, 2.95, 1.0)) if far else ((0, .05, 2.75, 1.25), (-1.05, .25, 2.5, .85), (1.05, -.15, 2.55, .9), (.15, 1.0, 2.5, .8), (.05, -.95, 2.48, .82))): lump(P, x, y, z, q, q, q * .36, (GR, GR3, mix(GR, GR2, .4))[int(x * 7) % 3], 5 if far else 7, 3, .07, .8)
    return P, 3.2

# ---------------------------------------------------------------- القصر الحائلي: 17×15، وفناؤه مفتوح من ثلاث جهات. مقاساته هي تصادم worlds/hail.js
# الشرفات وحدة واحدة تتكرر، وأماكنها في worlds/hail.js (CROW)
def crn(far=0):   # شرفة مدرّجة بيضاء الرأس: عرضها 1 وارتفاعها 1.15
    P = Piece()
    if far: P.box(T(0, 0, -.03), 1, .5, 1.1, JIS, .3); return P, 1.1
    P.box(T(0, 0, -.03), 1, .52, .58, MUDL); P.box(T(0, 0, .55), .56, .46, .55, JIS, .62); l = .1; e = lambda w, d, z: [Vector((u * w, v * d, z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(.5 + l, .26 + l, -.03), e(.5 + l, .26 + l, .6), e(.28 + l, .23 + l, .66), e(.17 + l, .15 + l, 1.2)], ink=1); P.hull(e(.17 + l, .15 + l, 1.2)); return on(P, 'wmud'), 1.15
def tower(P, x, y, r, h, far=0, sq=0):   # برج يضيق لأعلى: طين ثم حزام جص ثم شرفات
    n = 4 if sq else 8 if far else 14; ph = math.pi / 4 if sq else 0; k0 = 1.3 if sq else 1; rg = lambda q, z, l=0: [Vector((x + (q * k0 + l) * math.cos(6.28319 * k / n + ph), y + (q * k0 + l) * math.sin(6.28319 * k / n + ph), z)) for k in range(n)]; R1 = lambda t: r * (1 - .2 * t); w = 4 / n
    A = [rg(R1(0), 0), rg(R1(.35), h * .35), rg(R1(.72), h * .72)]; P.rings(A, W1, lambda i, k: cuv('mud', (k * w * .24) % .75, 0, (k * w * .24) % .75 + w * .22, 1), 0 if sq else 1); P.rings([rg(R1(.72), h * .72), rg(R1(.94), h * .94)], W1, lambda i, k: cuv('jis', (k * 2 / n * .999) % 1, 0, (k * 2 / n * .999) % 1 + min(1, 2 / n) - .002, 1) if not sq else cuv('jis', k * .25, 0, k * .25 + .24, 1), 0 if sq else 1); P.rings([rg(R1(.94), h * .94), rg(R1(.94) + .1, h * .955), rg(R1(.94) + .1, h), rg(R1(1) - .3, h), rg(R1(1) - .3, h - .3)], [MUDL, MUDL, MUDL, MUD2]); P.q(rg(R1(1) - .3, h - .3), MUD2)
    l = .08; P.rings([rg(R1(0), 0, l), rg(R1(.35), h * .35, l), rg(R1(.94), h * .94, l), rg(R1(.94) + .1, h * .95, l), rg(R1(.94) + .1, h + l, l)], ink=1)
def qsr(far=0):
    P = Piece(); i = .07
    def wl(x, y, w, d, h):   # جدار الفناء
        v = d > w; n = max(1, round(max(w, d) / 2.6)); L = max(w, d); [clad(P, x + (0 if v else ((k + .5) / n - .5) * L), y + (((k + .5) / n - .5) * L if v else 0), 0, w if v else L / n, L / n if v else d, h, 'mud', k * .9, .8, W1, 0, 1, MUDL, .8) for k in range(n)]; e = lambda z, l: [Vector((x + s * (w / 2 + l), y + t * (d / 2 + l), z)) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(0, i), e(h + i, i)], ink=1); P.hull(e(h + i, i))
    # المبنى: دوران برواقين، وحزام جص، وغرفة علوية وبرج مربع
    w, d = 15.4, 4.4; y0 = 4.9; e = lambda z, l=0: [Vector((s * (w / 2 + l), y0 + t * (d / 2 + l), z)) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; A = [e(0), e(4.0), e(5.1), e(5.45)]
    for k in range(4):
        a, b = A[0][k], A[0][(k + 1) % 4]; n = 4 if k % 2 == 0 else 1; pt = lambda t, z: a.lerp(b, t) + Vector((0, 0, z))
        for q in range(n): u, v = q / n, (q + 1) / n; (k or P.q([pt(u, 0), pt(v, 0), pt(v, 2.0), pt(u, 2.0)], W1, cuv('riw', 0, 0, 1, 1), 0, .4)); (k or P.q([pt(u, 2.0), pt(v, 2.0), pt(v, 4.0), pt(u, 4.0)], W1, cuv('riw', 0, 0, 1, 1), 0, .4)); k and P.q([pt(u, 0), pt(v, 0), pt(v, 4), pt(u, 4)], W1, cuv('mud', q * .25, 0, q * .25 + .24, 1)); P.q([pt(u, 4.0), pt(v, 4.0), pt(v, 5.1), pt(u, 5.1)], W1, cuv('jis', (q % 2) * .5, 0, (q % 2) * .5 + .5, 1), 0, .5)
    P.rings([e(5.1, .02), e(5.12, .12), e(5.4, .12), e(5.4, -.2), e(5.15, -.2)], [MUDL, MUDL, MUDL, MUD2]); P.q(e(5.15, -.2), MUD2); P.rings([e(0, i), e(5.05, i), e(5.08, .2), e(5.48, .2)], ink=1); g = [e(5.48, .2), e(5.48, -.2)]; [P.hull([g[0][k], g[0][(k + 1) % 4], g[1][(k + 1) % 4], g[1][k]]) for k in range(4)]
    if not far: # أعمدة الرواق بارزة في الدورين، وبسطة، وعوارض أثل
        for x in range(9): X = -w / 2 + .1 + (w - .2) * x / 8; [(lathe(P, X, y0 - d / 2 - .1, z, [(.18, 0), (.15, 1.5)], mix(MUDL, JIS, .3), 6, .045, JIS), P.box(T(X, y0 - d / 2 - .1, z + 1.5), .62, .34, .2, JIS, 1, .04)) for z in (.0, 2.05)]
        P.box(T(0, y0 - d / 2 - .1, 1.78), w, .3, .26, MUD, 1, .05, None, True); [beam(P, (X, y0 - d / 2 + .1, 3.95), (X, y0 - d / 2 - .6, 3.88), .07, WOOD3, .035, 1, .5) for X in (-6.6, -4.4, -2.2, 2.2, 4.4, 6.6)]
    P.box(T(3.6, y0 + .3, 5.1), 3.4, 2.6, 1.7, MUD, .97, i); far or [plate(P, side(x, y0 - .98, 5.45, 0), .7, 1.05, 'win', .06, .02) for x in (2.8, 4.4)]
    tower(P, -3.9, y0 + .4, 1.25, 9.4, far, 1)
    for x, y, w1, d1 in ((-5.05, -6.4, 5.7, .55), (5.05, -6.4, 5.7, .55), (7.6, 1.35, .55, 2.7), (7.6, -5.2, .55, 2.4), (-7.6, .35, .55, 4.7)): wl(-x if abs(x) > 7 else x, y, w1, d1, 2.35)
    # البوابة: كتفان وعتب بنقش، وباب مفتوح
    for q in (-1, 1): clad(P, q * 1.95, -6.5, 0, 1.0, 1.0, 3.2, 'mud', q + 2, .7, W1, .06, .95); P.box(T(q * 1.95, -6.5, 3.2), 1.15, 1.15, .2, JIS, 1, .05); far or P.box(T(q * 1.95, -6.5, 3.4), .7, .7, .5, MUDL, .3, .05)
    P.box(T(0, -6.5, 2.72), 3.0, .5, .75, MUD, 1, i, lambda k: cuv('jis', k * .2, .0, k * .2 + .38, 1), True)
    [P.box(T(q * 1.42, -7.35, .05, q * .12), .12, 1.5, 2.5, WOOD, 1, .05, (lambda k: cuv('door', 0, 0, 1, 1) if k in (1, 3) else None)) for q in (-1, 1)]
    return on(P, 'wmud'), 9.4

def tow(far=0): P = Piece(); tower(P, 0, 0, 1.45, 6.9, far); return on(P, 'wmud'), 6.9   # برج الركن

# ---------------------------------------------------------------- ما يتنكّر به اللاعب: قطعة واحدة للاعب وللخريطة، فلا فرق بينهما. بلا نسخة بعيدة للسبب نفسه
def xsheep():   # خروف نعيمي: صوف أبيض ووجه داكن أملس بلا ملامح
    P = Piece(); w, k = rgb('#FFFBF0'), rgb('#3B2F2A'); lump(P, 0, .05, .92, .6, .82, .55, w, 8, 4, .07); [lump(P, x, y, z, .34, .36, .28, mix(w, CREAM, .5), 5, 2, .05) for x, y, z in ((.3, -.26, 1.2), (-.3, -.26, 1.2), (0, .36, 1.28), (0, .8, 1.0))]
    lump(P, 0, -.92, 1.08, .24, .4, .29, k, 6, 3, .055); lump(P, 0, -.74, 1.42, .25, .24, .18, w, 5, 2, .045); [P.box(T(s * .4, -.74, 1.14, s * .2, 0, s * .5), .34, .16, .09, k, 1, .03, None, True) for s in (-1, 1)]; [P.box(T(s * .28, y, 0), .17, .17, .5, k, 1, .035) for s in (-1, 1) for y in (-.42, .45)]; return P, 1.6
def xhashi():   # حاشي: جمل صغير بمفرش سدو
    P = Piece(); c, d = rgb('#DDB379'), rgb('#B98A52'); lump(P, 0, .1, 1.22, .4, .68, .42, c, 7, 4, .055); lump(P, 0, .12, 1.62, .27, .34, .42, c, 6, 4, .05)
    for s in (-1, 1): q = [Vector((s * .46, -.22, 1.0)), Vector((s * .46, .5, 1.0)), Vector((s * .33, .46, 1.56)), Vector((s * .33, -.18, 1.56))]; q = q if s > 0 else q[::-1]; u = cuv('sadu', 0, .05, .4, .95); P.q(q, W1, u if s > 0 else [u[k] for k in (3, 2, 1, 0)], 0, .3); P.hull([v + Vector((s * .04, (-.05, .05, .05, -.05)[k if s > 0 else 3 - k], (-.05, -.05, .05, .05)[k if s > 0 else 3 - k])) for k, v in enumerate(q)])
    tube(P, [((0, -.42, 1.24), .24), ((0, -.8, 1.2), .18), ((0, -1.0, 1.5), .13), ((0, -1.06, 2.1), .12)], c, 6, .05); lump(P, 0, -1.24, 2.16, .14, .34, .15, c, 6, 4, .05); [lump(P, s * .11, -1.02, 2.34, .045, .05, .1, d, 4, 3, .025) for s in (-1, 1)]; tube(P, [((0, .72, 1.3), .05), ((0, .9, .95), .04)], d, 4, .025); [tube(P, [((s * .23, y, 1.1), .14), ((s * .23, y - .02, .5), .08), ((s * .23, y - .04, 0), .11)], d, 5, .04) for s in (-1, 1) for y in (-.38, .5)]; return P, 2.5
def xhatab():   # حزمة حطب مربوطة بحبلين
    P = Piece(); r = random.Random(5)
    for i, (x, z) in enumerate(((-.42, .22), (0, .2), (.42, .22), (-.22, .57), (.22, .56), (0, .9))): l = .86 + (i % 3) * .07; o = r.uniform(-.04, .04); n = 6; rg = lambda y, q, g=0: [Vector((x + o + (q + g) * math.cos(6.28319 * k / n), y, z + (q + g) * math.sin(6.28319 * k / n))) for k in range(n)]; c = vary(rgb('#A87848') if i % 2 else rgb('#8A5A3A'), .06); A, B = rg(l, .2), rg(-l, .22); P.rings([A, B], c); P.q(B, rgb('#E3BE8C')); P.q(A[::-1], rgb('#E3BE8C')); [P.q([Vector((v.x * .45 + (x + o) * .55, y + e, v.z * .45 + z * .55)) for v in (q if e < 0 else q[::-1])], rgb('#B98A5A')) for q, y, e in ((B, -l, -.01), (A, l, .01))]; P.rings([rg(l + .05, .2, .055), rg(-l - .05, .22, .055)], ink=1); P.hull(rg(-l - .05, .22, .055)); P.hull(rg(l + .05, .2, .055)[::-1])
    for y in (-.45, .45): L = [(-.72, .02), (-.7, .32), (-.28, .94), (0, 1.14), (.28, .94), (.7, .32), (.72, .02)]; [P.q([Vector((b, y - .06, d)), Vector((b, y + .06, d)), Vector((a, y + .06, c)), Vector((a, y - .06, c))], CREAM, None, 0, .4) for (a, c), (b, d) in zip(L, L[1:])]
    return P, 1.15
def xmarka():   # مركى: متكأ أسود وجوانبه سدو
    P = Piece(); P.box(T(0, 0, .02), 1.34, .92, .62, W1, 1, .06, lambda k: cuv('sadu', .02, .0, .02 + (.42 if k % 2 == 0 else .3), 1)); P.box(T(0, 0, .6), 1.44, 1.02, .24, GOAT, .96, .06, None, True, .07); P.box(T(0, 0, .83), 1.1, .68, .09, GOAT2, .85, 0); P.q([Vector((u * .42, v * .2, .93)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))], W1, cuv('sadu', .1, .12, .5, .88), 0, .3); return P, .95
def xizba():   # صندوق عزبة معدني بأقفال نحاس
    P = Piece(); c, d = rgb('#3F7FA6'), rgb('#2F6386'); P.box(T(0, 0, .02), 1.45, .95, .82, c, 1, .065); P.box(T(0, 0, .82), 1.55, 1.05, .24, d, .95, .065, None, True, .05); [(P.box(T(x, -.5, .64), .16, .07, .3, rgb('#E8B93F'), 1, .03), P.box(T(x, .48, .06), .1, .03, .74, d)) for x in (-.45, .45)]; P.box(T(0, 0, 1.07), .5, .12, .09, rgb('#33292A'), 1, .03); P.box(T(0, -.485, .24), .74, .03, .34, CREAM); P.box(T(0, -.5, .37), .54, .03, .08, RED); [P.box(T(s * .74, 0, .5), .05, .4, .1, rgb('#33292A'), 1, .025) for s in (-1, 1)]; return P, 1.15
def xramth():   # رمثة: شجيرة رمل مكوّرة رمادية الخضرة، من كتل صغيرة متلاصقة
    P = Piece(); L = [(0, 0, .5, .56, 7, 4, mix(GH, GR3, .35))]; L += [(.56 * math.cos(a), .52 * math.sin(a), .34 + .1 * (k % 2), .32 + .05 * (k % 2), 5, 3, (GH, GH2, mix(GH, GR3, .25))[k % 3]) for k, a in enumerate(6.28319 * k / 6 + .3 for k in range(6))]; L += [(.27 * math.cos(a), .27 * math.sin(a), .9 + .07 * k, .3, 5, 3, (GH2, GH, mix(GH2, W1, .12))[k]) for k, a in enumerate((.4, 2.5, 4.6))]
    [lump(P, x, y, z, q, q, q * .9, c, n, m, .05) for x, y, z, q, n, m, c in L]; return P, 1.4
def xdallah():   # دلّة نحاس كبيرة: بطن وخصر وغطاء مدبّب ومنقار ومقبض
    P = Piece(); c, d = rgb('#EDBE45'), rgb('#C9962B'); lathe(P, 0, 0, 0, [(.55, 0), (.68, .24), (.56, .66), (.3, 1.04), (.27, 1.14), (.38, 1.42), (.42, 1.52)], [c, c, mix(c, d, .4), c, c, d], 9, .06); lathe(P, 0, 0, 1.52, [(.4, 0), (.16, .32), (.05, .44), (.09, .54), (.03, .64)], [d, c, c, c], 9, .045); P.rings([[Vector((q * math.cos(6.28319 * k / 9), q * math.sin(6.28319 * k / 9), z)) for k in range(9)] for q, z in ((.655, .4), (.63, .52))], d)
    for k in range(9): a = 6.28319 * (k + .5) / 9; M = T(.665 * math.cos(a), .665 * math.sin(a), .3, a + math.pi / 2); P.q([M @ Vector(v) for v in ((-.09, .0, 0), (0, -.01, -.1), (.09, 0, 0), (0, 0, .1))], d, a=.3)
    tube(P, [((.3, 0, 1.02), .13), ((.62, 0, 1.3), .1), ((1.0, 0, 1.46), .07)], c, 5, .045); k2 = rgb('#33292A'); tube(P, [((-.36, 0, 1.42), .06), ((-.82, 0, 1.36), .065), ((-.94, 0, 1.0), .065), ((-.62, 0, .56), .06)], k2, 5, .035); return P, 2.2
def xkafar():   # كفر سيارة واقف على خشبتين
    P = Piece(); n = 12; rg = lambda q, y: [Vector((q * math.cos(6.28319 * k / n), y, .78 + q * math.sin(6.28319 * k / n))) for k in range(n)]; A = [rg(.44, .24), rg(.62, .27), rg(.75, .16), rg(.75, -.16), rg(.62, -.27), rg(.44, -.24)]; P.rings(A, [mix(TYRE, W1, .08), TYRE, mix(TYRE, W1, .1), TYRE, mix(TYRE, W1, .08)], None, 0); [P.q([Vector((.755 * math.cos(a), -.15, .78 + .755 * math.sin(a))), Vector((.755 * math.cos(a + .2), -.05, .78 + .755 * math.sin(a + .2))), Vector((.755 * math.cos(a + .2), .15, .78 + .755 * math.sin(a + .2))), Vector((.755 * math.cos(a), .05, .78 + .755 * math.sin(a)))][::-1], rgb('#1E1917'), a=.3) for a in (6.28319 * (k + .2) / n for k in range(n))]
    for s in (-1, 1): f = rg(.45, s * .2); P.q(f if s < 0 else f[::-1], MET, a=.4); f = rg(.17, s * .25); P.q(f if s < 0 else f[::-1], TYRE, a=.3); [P.box(T(.3 * math.cos(b), s * .215, .78 + .3 * math.sin(b) - .04), .08, .03, .08, TYRE) for b in (.3, 1.87, 3.44, 5.01)]
    E = [rg(.62, .34), rg(.82, .2), rg(.82, -.2), rg(.62, -.34)]; P.rings(E, ink=1); P.hull(E[-1]); P.hull(E[0][::-1]); [P.box(T(s * .5, 0, 0), .2, .52, .17, WOOD, 1, .04) for s in (-1, 1)]; return P, 1.5
def xrock():   # صخرة من غرانيت أجا
    P = Piece(); [boulder(P, *q[:6], n, m, q[6], q[7], seed=70 + i, ink=.07) for i, (q, n, m) in enumerate((((0, 0, .5, .84, .74, .82, .3, .1), 8, 4), ((.66, -.28, .24, .48, .42, .5, .9, 0), 6, 3), ((-.6, .2, .3, .5, .46, .55, .2, 0), 6, 3)))]; return P, 1.35

SKINS = {'sheep': (xsheep, .5, .75), 'hashi': (xhashi, .6, .75), 'hatab': (xhatab, .4, .8), 'marka': (xmarka, .4, .7), 'izba': (xizba, .4, .75), 'ramth': (xramth, .6, .85), 'dallah': (xdallah, .5, .75), 'kafar': (xkafar, .4, .7), 'rock': (xrock, .6, .85)}
LIST = {'palm': (nature.palm, 1.2, .8), 'crn': (crn, .3, .5), 'tow': (tow, 1, .8), 'gra': (gra, 1.4, .95), 'grb': (grb, 1.2, .95), 'grc': (grc, .8, .85), 'dun': (dune, 1.6, .5), 'khm': (khm, .9, .7), 'suv': (suv, .7, .8), 'khz': (khz, .7, .9), 'ush': (ush, .7, .9), 'gha': (gha, .7, .8), 'tal': (tal, 1.0, .8), 'qsr': (qsr, 1.2, .85), 'ibl': (lambda q: camel(0, q), .8, .75), 'ibk': (lambda q: camel(1, q), .8, .75)}
ONE = {'tuft': (nature.tuft, .3, 1), 'flo0': (lambda: nature.flower(rgb('#9A6BC9'), rgb('#F7C94B')), .3, 1), 'flo1': (lambda: nature.flower(rgb('#FFFFFF')), .3, 1), 'art': (art, 1.0, .8), 'aja': (aja, 5, .9), 'seif': (seif, 1.4, .5), 'bsf': (bsf, .6, .6), 'bsw': (bsw, .8, .7), 'quad': (quad, .5, .8), 'trl': (trl, .6, .8), 'tank': (tank, .6, .8), 'jls': (jls, .3, .7), 'pol': (pol, .4, .6), 'zol': (zol, .4, .6), 'lmp': (lmp, .2, 0), 'brd': (brd, .5, .6), 'wod': (wod, .5, .8), 'well': (well, .7, .8)}
def pieces():
    if not os.environ.get('NOSHEET'): from PIL import Image; Image.open(TMP + '/atlas.png').convert('RGB').save(TMP + '/atlas.webp', quality=70, method=6)   # لوحتنا مزدحمة، فضغطها أعلى
    only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
    for i, (k, (f, dist, amt)) in enumerate(LIST.items()):
        for q in (0, 1):
            if not only or k in only: R.seed(30 + i); bake(k + str(q), *f(q), dist, True, amt)
    for i, (k, (f, dist, amt)) in enumerate(ONE.items()):
        if not only or k in only: R.seed(60 + i); bake(k, *f(), dist, k not in ('bsf', 'lmp'), amt)
    for i, (k, (f, dist, amt)) in enumerate(SKINS.items()):
        if not only or k in only: R.seed(90 + i); bake('x_' + k, *f(), dist, True, amt)
if __name__ == '__main__': run('hail', sheet, pieces)
