"""نُقرة | العالم الأول: الدلم. python3 studio/dilam.py  (QUICK=1 للتجربة، ONLY=h1,base لإعادة خبز جزء)
الواقع: شكل الأبراج وفتحاتها وأعوادها وقاعدتها من صور الأبراج الحقيقية (14 برجًا). والتقدير: توزيع المزارع والسواقي وكل ما بداخل البرج."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.')
from pipe import *; from course_art import *
W = World('dilam'); H = [Hole(h) for h in W.D['holes']]; GZ = -.46; WZ = -.56; rnd = random.Random(11)
def rr(x0, y0, x1, y1, r, n=5): return [(cx + r * cos(a0 + pi / 2 * i / n), cy + r * sin(a0 + pi / 2 * i / n)) for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, pi / 2), (x0 + r, y0 + r, pi), (x1 - r, y0 + r, 1.5 * pi)) for i in range(n + 1)]
def upright(m, y): return Mesh().add([(v[0], y - v[2], v[1]) for v in m.v], m.f, m.m) # (x, z, عمق) إلى جدار واقف وجهه للجنوب

# ============ الحفر ============
def commit(i, dens=2.2):
    h = H[i]; W.put(f'h{i + 1}', h.fix, h.M, dens); W.decal(f'h{i + 1}', h.dec, h.M)
    for k, m in enumerate(h.mv): W.mover(i, k, m) if m.f else None
# ١) بوابة الساقية
h = H[0]; h.lanes().rims().tee(); [h.planks(a) for a in h.arts(skin='plank')]
F = Mesh()
for x in (-1.34, -.435, .435, 1.34): F.join(box(x - .05, 5.62, -.02, x + .05, 5.78, 1.42, 'wood'))
F.join(tube([(-1.62, 5.7, 1.38), (1.62, 5.7, 1.38)], .06, 8, 'wood2')); F.join(tube([(-1.5, 5.7, 1.16), (1.5, 5.7, 1.16)], .035, 7, 'wood')); h.fix.join(F)
h.dec.join(sweep([(.05, .003), (-.05, .003)], [(-1.3, 5.45, 0), (1.3, 5.45, 0)], 'gold'))
for k in range(3): # لوح البوابة بمقبض
    x = (-.87, 0, .87)[k]; m = h.mv[k]
    for j in range(3): m.join(box(x - .37 + j * .247 + .006, 5.665, .015, x - .37 + (j + 1) * .247 - .006, 5.735, .46, 'red' if j == 1 else 'wood2'))
    m.join(box(x - .37, 5.645, .1, x + .37, 5.755, .16, 'wood')); m.join(box(x - .37, 5.645, .34, x + .37, 5.755, .4, 'wood')); m.join(box(x - .045, 5.67, .44, x + .045, 5.73, .98, 'wood')); m.join(tube([(x - .13, 5.7, .95), (x + .13, 5.7, .95)], .035, 7, 'gold'))
commit(0)
# ٢) الرشاش المحوري
h = H[1]; h.lanes().rims().tee(); r0 = 3.55
h.dec.join(lathe([(r0 + .11, .003), (r0 + .06, .003)], 64, 'inlay', cap=False)); h.fix.join(lathe([(r0 + .012, 0), (r0 + .012, -.3), (.01, -.3)], 48, 'ped', cap=False))
m = h.mv[0]
for a in h.arts(t='floor', g=0): sk = a['skin']; m.join(prism(ccw(a['pts']), -.16, 0 if sk == 'mown' else -.012, 'soil2', 'mown' if sk == 'mown' else 'soil2'))
for sx in (-1, 1): # صفوف البرسيم موازية للممر
    for k in range(8):
        x = sx * (.98 + k * .335); q = math.sqrt(max(0, 3.42 ** 2 - x * x))
        if q > .35: n = max(4, int(q * 5)); pts = [(x, -q + 2 * q * i / n, -.01) for i in range(n + 1)]; m.join(sweep([(.14, 0), (.125, .07), (.05, .115), (-.05, .115), (-.125, .07), (-.14, 0)], pts, 'crop' if k % 2 else 'crop4'))
for y in range(-6, 7): m.join(sweep([(-.012, .003), (.012, .003)], [(-.72, y * .5, 0), (.72, y * .5, 0)], 'crop4')) if abs(y) < 7 else None
m = h.mv[1]; S = [0, 1.3, 2.5, 3.7]; ztop = 1.05 # ذراع الرشاش: جمالون أبيض وعجلات
for a, b in zip(S, S[1:]):
    P = [(lerp(a, b, t), 0, ztop + .16 * sin(pi * t)) for t in (0, .25, .5, .75, 1)]; m.join(tube(P, .045, 7, 'metal')); L = [(lerp(a, b, t), s * .16, ztop - .2) for s in (-1, 1) for t in (.12, .5, .88)]
    for s in (0, 3): m.join(tube(L[s:s + 3], .018, 5, 'metal')); [m.join(tube([P[1 + j], L[s + j]], .014, 5, 'metal')) for j in range(3)]
    for t in (.2, .5, .8): m.join(tube([(lerp(a, b, t), 0, ztop + .1), (lerp(a, b, t), 0, ztop - .5)], .012, 5, 'teal')); m.join(lathe([(.004, -.02), (.045, 0), (.004, .03)], 8, 'teal', cap=False), T(lerp(a, b, t), 0, ztop - .52))
for x in S[1:]:
    for y in (-.17, .17): m.join(tube([(x, 0, ztop), (x, y, .3)], .03, 6, 'metal')); m.join(lathe([(.03, -.05), (.12, -.055), (.17, -.045), (.18, 0), (.17, .045), (.12, .055), (.03, .05)], 16, 'tyre', cap=False), T(x, y, .18, ry=pi / 2)); m.join(lathe([(.004, -.06), (.07, -.06), (.07, .06), (.004, .06)], 10, 'red', cap=False), T(x, y, .18, ry=pi / 2))
    m.join(tube([(x, -.17, .3), (x, .17, .3)], .025, 6, 'metal'))
m.join(tube([(3.7, 0, ztop), (4.15, 0, ztop + .12)], .035, 7, 'red'))
P = Mesh(); P.join(lathe([(.24, 0), (.22, .1), (.1, .18), (.075, .3), (.07, ztop + .05), (.11, ztop + .08), (.11, ztop + .16), (.004, ztop + .22)], 16, 'metal', cap=False)); [P.join(tube([(cos(a) * .3, sin(a) * .3, 0), (cos(a) * .06, sin(a) * .06, .75)], .025, 6, 'metal')) for a in (.8, 2.37, 3.94, 5.5)]; h.fix.join(P); commit(1, 1.6)
# ٣) أبراج القن
h = H[2]; h.lanes(('lane',)); h.rims(skins=('wall',)); h.tee(); [h.planks(a) for a in h.arts(skin='plank')]; O = Mesh()
bx0, bx1, by0, by1, rz_ = -7.75, 7.75, 9.2, 14.6, 1.7 # المبنى بإحداثيات الحفرة
hole_ = [[(-.72, .004), (.02, .004), (.02, .72), (-.06, .78), (-.64, .78), (-.72, .72)], [(1.47 + .31 * cos(a), .74 + .31 * sin(a)) for a in [TAU * i / 24 for i in range(24)]]] + [[(x - .15, .72), (x + .15, .72), (x + .15, 1.04), (x - .15, 1.04)] for x in (-6.4, -4.6, -2.8, 4.0, 5.6, 6.9)]
O.join(upright(prism([(bx0, GZ), (bx1, GZ), (bx1, rz_ - .02), (bx0, rz_ - .02)], -.5, 0, 'mud2', 'mud2', hole_), by0)) # جدار الواجهة بفتحاته
O.join(prism([(bx0, by0 + .5), (bx1, by0 + .5), (bx1, by1), (bx0, by1)], GZ, rz_ - .02, 'mud2')); O.join(sweep([(.1, -.14), (.12, 0), (.07, .1), (-.07, .1), (-.12, 0), (-.1, -.14)], [(bx0, by0, rz_), (bx1, by0, rz_), (bx1, by1, rz_), (bx0, by1, rz_)], 'mud', closed=True))
for x0, x1, z0, z1 in ((-.72, .02, 0, .78), (1.1, 1.84, .4, 1.1)): O.join(box(x0, by0 + .42, z0, x1, by0 + .49, z1, 'dark'))
O.join(lathe([(.31, -.04), (.40, -.05), (.44, .02), (.40, .08), (.31, .05), (.31, -.04)], 28, 'teal', cap=False), T(1.47, by0 - .02, .74, rx=pi / 2)); O.join(tube([(-.86, by0 - .06, .84), (.16, by0 - .06, .84)], .07, 8, 'wood')); [O.join(tube([(x, by0 - .05, 0), (x, by0 - .05, .84)], .055, 8, 'wood2')) for x in (-.78, .08)]
for x in (-6.4, -4.6, -2.8, 4.0, 5.6, 6.9): [O.join(tube([(x - .15 + .1 * j, by0 + .06, .72), (x - .15 + .1 * j, by0 + .06, 1.04)], .014, 5, 'wood')) for j in range(4)]; O.join(tube([(x - .24, by0 - .04, 1.1), (x + .24, by0 - .04, 1.1)], .035, 6, 'wood'))
h.fix.join(O); [h.lanes(('roof',), ped=None, tags=('roof',))]; ty = (9.2 + .98, 9.2 + 4.42)
for r_ in range(2):
    for i in range(7): W.put('h3', tower(5.0 + .28 * ((i + r_) % 2) + .15 * sin(i * 2.1), .87, i + r_ * 3, cap=(i, r_) in ((2, 0), (3, 0), (5, 1)), faces=[-pi / 2, pi / 2] + ([pi] if i == 0 else [0] if i == 6 else [])), h.M @ T(-6 + 2 * i, ty[r_], rz_ - .05), .7)
R3 = Mesh()
for r_ in range(2):
    for k, zz in enumerate((3.4, 4.3, 5.2)): R3.join(tube([(-7.2, ty[r_] + (-.12 if k % 2 else .16), rz_ + zz), (7.2, ty[r_] + (.1 if k % 2 else -.14), rz_ + zz)], .034, 6, 'wood'))
for i in range(7): R3.join(tube([(-6 + 2 * i + .2, ty[0] - .5, rz_ + 3.9 + .2 * (i % 2)), (-6 + 2 * i - .1, ty[1] + .5, rz_ + 3.9 + .2 * (i % 2))], .034, 6, 'wood'))
h.fix.join(R3); d = h.mv[0]
for j in range(4): d.join(box(-.71 + j * .1825 + .004, 9.2, .012, -.71 + (j + 1) * .1825 - .004, 9.28, .68, 'red' if j % 2 else 'wood2'))
for z in (.14, .5): d.join(box(-.71, 9.175, z, .02, 9.21, z + .07, 'wood'))
# داخل البرج: خلايا الحمام على الجدار كله، ورفّ خشب، وعوارض
cx = 60; I = Mesh(); sh_ = lathe([(4.28, -.3), (5, -.3), (5, 11.4), (4.28, 11.4), (4.28, -.3)], 40, 'mud2', cap=False); I.join(sh_)
for k in range(13):
    z = .62 + k * .84; I.join(lathe([(4.32, z - .06), (3.84, z - .055), (3.8, z), (3.84, z + .055), (4.32, z + .06)], 40, 'mud', cap=False))
    if k < 12:
        for j in range(30): a = TAU * (j + .5 * (k % 2)) / 30; c, s_ = cos(a), sin(a); I.join(box(3.82, -.055, z + .05, 4.32, .055, z + .8, 'mud'), T(0, 0, 0, rz=a))
I.join(lathe([(3.84, -.08), (4.35, -.08), (4.35, .66), (3.84, .66), (3.84, -.08)], 40, 'mud', cap=False)); I.join(lathe([(3.84, 11.35), (3.8, 11.5), (4.1, 11.6), (4.6, 11.4)], 40, 'mud', cap=False))
I.join(prism([(3.92 * cos(TAU * i / 44), 3.92 * sin(TAU * i / 44)) for i in range(44)], -.2, 0, 'straw')); 
for k in range(9): a = rnd.uniform(0, TAU); z = 4.6 + k * .72; I.join(tube([(4.1 * cos(a), 4.1 * sin(a), z), (4.1 * cos(a + 2.6), 4.1 * sin(a + 2.6), z + rnd.uniform(-.2, .3))], .085, 8, 'wood'))
W.put('h3in', I, h.M @ T(cx, 0, 0), 1); J = Hole(W.D['holes'][2]); [J.planks(a, legs=None, step=.3, th=.09) for a in J.arts(skin='ledge')]
for a in J.arts(skin='ledge'): # حافة داخلية ودعائم
    P_ = a['P']; [J.fix.join(tube([tuple(Vector(P_[i][0]) + Vector((0, 0, -.16))), tuple(Vector(P_[i][-1]) + (Vector(P_[i][-1]) - Vector(P_[i][0])) * .35 + Vector((0, 0, -.7)))], .045, 6, 'wood')) for i in range(2, len(P_) - 8, 4)]
W.put('h3in', J.fix, h.M, 2); W.size['h3in'] = 1024; L_ = h.M @ Vector((cx, 0, 10.5)); q_ = area(tuple(L_), tuple(h.M @ Vector((cx + .6, .4, 0))), 5, '#FFE6BC', 2600); W.lamps.append(q_)
b = h.mv[1]; [Hole.planks(h, dict(P=[[(cx - 2.36 + 4.66 * t, .34, 2.52 - .606 * t), (cx - 2.36 + 4.66 * t, -.34, 2.52 - .606 * t)] for t in [i / 8 for i in range(9)]], g=1), 'wood2', None, .3, .09, .02)]
h.rims(skins=('wall',), mat='wood', inlay=None, g=1, d=.02); W.put('h3', h.fix, h.M, 1.8); W.decal('h3', h.dec, h.M); [W.mover(2, k, m) for k, m in enumerate(h.mv)]

# ============ الأرض: لوح طين مقطوع، طبقاته ظاهرة من الجوانب ============
X0, X1, Y0, Y1 = -31, 31, -25.5, 25.5; base = rr(X0, Y0, X1, Y1, 3.2, 7); CAN = [Polygon([(-9.85, -40), (-8.05, -40), (-8.05, 40), (-9.85, 40)]), Polygon([(-9, 6.4), (40, 6.4), (40, 7.6), (-9, 7.6)]), Polygon([(-40, -3.4), (-9, -3.4), (-9, -2.2), (-40, -2.2)])]
canal = unary_union(CAN); slab = Polygon(base); G = slab.difference(canal); g = Mesh()
def ground(g, G):
    for ex, ho in rings(G): m = prism(ex, GZ - .8, GZ, 'soil2', 'soil', ho); g.join(m)
ground(g, G)
f = lambda k: (lambda x, y: GZ - [0, .7, 1.7, 2.3, 3.5, 4.9][k] + (0 if k in (0, 5) else .2 * sin(x * .22 + k * 1.7) + .16 * sin(y * .31 + k) + .09 * sin(x * .7 - y * .4 + k)))
den = [(lerp(a[0], b_[0], t / 9), lerp(a[1], b_[1], t / 9)) for a, b_ in zip(base, base[1:] + base[:1]) for t in range(9 if math.dist(a, b_) > 4 else 1) for t in [t]]
for i, mt in enumerate(('s1', 's2', 's3', 's2', 's4')):
    q = 1.0015 - .003 * i; n = len(den); m = Mesh(); m.v = [(x * q, y * q, f(i + 1)(x, y)) for x, y in den] + [(x * q, y * q, f(i)(x, y) + (.05 if i else 0)) for x, y in den]; m.f = [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)]; m.m = [mt] * n; g.join(m)
# ضفاف السواقي
bank = [(.16, -.02), (.14, .1), (.05, .17), (-.05, .17), (-.13, .1), (-.16, -.02)]
def clear(p, r=.0): return all(not Polygon(ccw(a['pts'])).buffer(.34 + r).contains(Point(*(h.M.inverted() @ Vector((p[0], p[1], 0)))[:2])) for h in H for a in h.h['art'] if a['t'] == 'floor' and a['g'] == -1 and abs(a['pts'][0][0]) < 30)
for ex, ho in rings(canal.buffer(.16, join_style=2).intersection(slab.buffer(-.02))):
    L = [(lerp(a[0], b_[0], t / max(1, int(math.dist(a, b_) / .8))), lerp(a[1], b_[1], t / max(1, int(math.dist(a, b_) / .8)))) for a, b_ in zip(ex, ex[1:] + ex[:1]) for t in range(max(1, int(math.dist(a, b_) / .8)))]; run = []
    for p in L + L[:1]:
        ok = clear(p) and abs(p[0]) < X1 - .3 and abs(p[1]) < Y1 - .3
        if ok: run.append((p[0] + .05 * sin(p[1] * 1.3), p[1] + .05 * sin(p[0] * 1.7), GZ))
        if (not ok or p is L[0]) and len(run) > 2: g.join(sweep(bank, run, 'mud')); run = []
    if len(run) > 2: g.join(sweep(bank, run, 'mud'))
W.put('base', g, None, 1); W.size['base'] = 1024
# الماء: سطح منفصل يتحرك في اللعبة، وقطرات طلاء جامدة على جوانب اللوح
W.water(canal.intersection(slab.buffer(.03)), WZ)
dr = Mesh()
for (x, y, ax) in ((-8.95, Y0 - .05, 0), (-8.95, Y1 + .05, 0), (X1 + .05, 7.0, 1), (X0 - .05, -2.8, 1)):
    for k in range(7): u = -.78 + k * .26 if not ax else -.52 + k * .173; L = rnd.uniform(.8, 3.6) * (1 - abs(k - 3) * .13); p = (x + u, y, WZ - .05) if not ax else (x, y + u, WZ - .05); dr.join(tube([(p[0], p[1], p[2] + .06), (p[0], p[1], p[2] - L * .5), (p[0], p[1], p[2] - L)], .13, 8, 'teal', taper=lambda t: .85 if t < .4 else .8 if t < .7 else 1.05))
W.put('base', dr, None, .4)

# ============ المزارع ============
def field(x0, y0, x1, y1, crop, kind, step=.62, rot=0):
    m = prism(rr(x0, y0, x1, y1, .3, 3), GZ - .05, GZ + .09, 'soil2'); W.put('base', m, None, .7); W.put('base', sweep([(.13, 0), (.1, .16), (-.1, .16), (-.13, 0)], [(*p, GZ) for p in rr(x0 - .12, y0 - .12, x1 + .12, y1 + .12, .4, 3)], 'mud', closed=True), None, .6); n = int((y1 - y0 - .5) / step)
    for i in range(n + 1):
        y = y0 + .35 + i * step
        if kind == 'row': L = [(x0 + .35 + (x1 - x0 - .7) * j / 14, y + .03 * sin(j * 2 + i), GZ + .08) for j in range(15)]; W.put('base', sweep([(.2, 0), (.17, .15), (.06, .24), (-.06, .24), (-.17, .15), (-.2, 0)], L, crop), None, .6)
        else:
            k = int((x1 - x0 - .6) / step)
            for j in range(k + 1): W.inst(kind, x0 + .35 + j * step + rnd.uniform(-.05, .05), y + rnd.uniform(-.05, .05), GZ + .08, rnd.uniform(0, 6), rnd.uniform(.95, 1.25), rnd.uniform(-1, 1), 1)
def tuft(n=5, h=.62):
    m = Mesh(); r = random.Random(4)
    for i in range(n): # سنبلة: ساق رفيعة (شريحتان) وحبّة ممتلئة
        a = TAU * i / n + .3; l = h * r.uniform(.8, 1.1); d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0)) * .022; b0 = d * .05; tip = d * (.17 + .07 * (i % 2)) + Vector((0, 0, l)); m.add([b0 - s, b0 + s, tip + s * .6, tip - s * .6], [(0, 1, 2, 3)], 'crop4'); m.join(tube([b0.lerp(tip, .5), b0.lerp(tip, .74), tip, tip + d * .05 + Vector((0, 0, .12))], .066, 4, 'crop3', cap=False, taper=lambda t: (.45, 1.15, .95, .08)[round(t * 3)]))
    return m
def cabbage():
    m = Mesh()
    for lay, (n, r, zt, w) in enumerate(((7, .3, .1, .16), (6, .22, .2, .13), (4, .12, .26, .1))):
        for i in range(n): a = TAU * i / n + lay * .5; d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0)); m.add([d * .04, d * r * .7 + s * w + Vector((0, 0, zt * .7)), d * r + Vector((0, 0, zt)), d * r * .7 - s * w + Vector((0, 0, zt * .7)), d * r * .62 + Vector((0, 0, zt * .35))], [(0, 4, 1), (0, 3, 4), (1, 4, 2), (4, 3, 2)], 'crop4' if lay else 'crop')
    m.join(lathe([(.12, .05), (.13, .14), (.08, .22), (.004, .25)], 8, 'crop4', cap=False)); return m
def pumpkin():
    m = Mesh(); n = 20; prof = [(.05, .02), (.2, .03), (.27, .12), (.26, .2), (.17, .28), (.03, .26)]; m = lathe(prof, n, 'dates', cap=False); m.v = [(x * (1 + .09 * cos(math.atan2(y, x) * 8)), y * (1 + .09 * cos(math.atan2(y, x) * 8)), z) for x, y, z in m.v]; m.join(tube([(0, 0, .24), (.02, 0, .33), (.06, .02, .37)], .025, 6, 'crop2')); return m
def jar(): return lathe([(.16, 0), (.3, .12), (.36, .36), (.3, .6), (.15, .74), (.13, .8), (.19, .86), (.17, .88), (.11, .8), (.1, .5)], 18, 'pot', cap=False)
def bush(): 
    m = Mesh(); r = random.Random(8); [m.join(rock(r.uniform(.2, .34), i, 1, 'leaf2' if i % 2 else 'leaf', .25, .85), T(r.uniform(-.25, .25), r.uniform(-.25, .25), .16 + r.uniform(0, .14))) for i in range(5)]; return m
for k, a in (('palmA', palm(3.5, 1)), ('palmB', palm(2.8, 2, leaf='leaf2')), ('palmC', palm(4.3, 3, n=12))): W.proto(k, a, 1)
W.proto('wheat', tuft(), 1); W.proto('cabbage', cabbage(), .25); W.proto('pumpkin', pumpkin()); W.proto('jar', jar()); W.proto('bush', bush(), .3); W.proto('stone', rock(.3, 5, 1, 'sand', .3, .7))
field(-30, 0.2, -11, 5.2, 'crop', 'row'); field(-6.8, -24.6, 3.6, -22.6, 'crop3', 'wheat', .7); field(5, -24, 14, -17, 'crop4', 'cabbage', .7); field(16.5, -24, 29.5, -18.4, 'crop3', 'wheat', .8); field(17, -1.2, 29.6, 5.4, 'crop2', 'row'); field(10, -15.5, 15.4, -8.6, 'crop', 'pumpkin', .78)
field(-30, 8.5, -12, 15, 'crop4', 'cabbage', .84); field(-30, 17, -12, 24, 'crop3', 'wheat', .8); field(-6.8, 9.6, 9.6, 14.6, 'crop', 'row'); field(12, 9.4, 29.6, 16, 'crop3', 'wheat', .82); field(-6.8, 17, 9.6, 24.2, 'crop2', 'row'); field(12, 18, 29.6, 24.2, 'crop4', 'cabbage', .86)
def palms(L):
    for i, (x, y) in enumerate(L):
        if clear((x, y), .5): W.inst(('palmA', 'palmB', 'palmC')[i % 3], x, y, GZ - .02, i * 1.7, rnd.uniform(.92, 1.15), rnd.uniform(-1, 1)); W.put('base', lathe([(.55, 0), (.5, .1), (.4, .11), (.34, .03)], 14, 'mud', cap=False), T(x, y, GZ), .6)
palms([(-10.7, y) for y in (-24, -16.2, -12.4, -9, -5.6, 7, 12, 17, 22)] + [(-7.1, y) for y in (-17, -13.2, -9.6, -5.4, 7.9, 16)] + [(x, 5.7) for x in (12, 16.2, 21, 26.5)] + [(x, 8.4) for x in (11, 19, 28)] + [(x, -1.5) for x in (-28, -23, -17, -13)] + [(-28.5, -22.5), (-28.8, -17.6), (-29, -11), (-27.6, -6.2), (-15.2, -23.6), (-13.2, -5.6), (10, -6), (13.4, -5), (15.4, -2.8), (9.6, 1.6), (12.8, 1.2), (4.6, -20.6), (15.6, -16.4), (29.6, -16), (24, -15.4), (18.6, -8), (22, -5), (27, -9)])
for x, y, k in ((-2.6, -8.2, 1), (-2.2, -7.5, .8), (4.2, -2.1, 1.1), (4.9, -2.3, .85), (5.5, -1.9, 1), (-4.4, -2.2, 1.2), (-5.2, -2.5, .9), (-15, -19.6, 1), (-26.4, -9.2, 1.1)): W.inst('jar', x, y, GZ, x, k)
for i in range(46):
    x, y = rnd.uniform(-29, 29), rnd.uniform(-24, 24)
    if clear((x, y), .4) and not canal.buffer(.5).contains(Point(x, y)) and (9.8 < x < 30 and -16 < y < -2 or -28 < x < -11 and -24 < y < -4 or -7 < x < 8 and -20 < y < -4): W.inst('bush' if i % 3 else 'stone', x, y, GZ, i, rnd.uniform(.7, 1.3), rnd.uniform(-1, 1))
# ممرات تراب بين الحفر، وحصى على أطرافها
def trail(ctrl, w=.62, seed=0):
    r = random.Random(seed); P = []; n = 9
    for i in range(len(ctrl) - 1):
        a, b_, c, d = (Vector((*ctrl[max(0, min(len(ctrl) - 1, i + q))], 0)) for q in (-1, 0, 1, 2))
        for k in range(n): t = k / n; P.append(.5 * ((2 * b_) + (c - a) * t + (2 * a - 5 * b_ + 4 * c - d) * t * t + (3 * b_ - a - 3 * c + d) * t ** 3))
    L = []; run = []
    for i in range(len(P) - 1):
        d = (P[i + 1] - P[i]).normalized(); s_ = Vector((-d.y, d.x, 0)); k = w * (.8 + .25 * sin(i * .9 + seed) + .12 * sin(i * 2.3)); q = [P[i] + s_ * k, P[i] + s_ * k * .5, P[i] - s_ * k * .5, P[i] - s_ * k]; ok = clear(P[i], .75 + w) and not canal.buffer(.75).contains(Point(P[i].x, P[i].y))
        if ok: run.append(q)
        if (not ok or i == len(P) - 2) and len(run) > 1:
            m = Mesh(); m.add([Vector((v.x, v.y, GZ + .006)) for q_ in run for v in q_], [(j * 4 + e, j * 4 + e + 1, j * 4 + e + 5, j * 4 + e + 4) for j in range(len(run) - 1) for e in range(3)], 'sand'); W.decal('base', m); run = []
        if not ok: run = []
        if ok and r.random() < .5: e = r.choice((-1, 1)); v = P[i] + s_ * e * k * r.uniform(1.0, 1.25); W.inst('stone', v.x, v.y, GZ, r.uniform(0, 6), r.uniform(.22, .55), r.uniform(-1, 1), 1)
trail([(9, -22.6), (4.5, -19.4), (1.6, -18.2), (-1.2, -17.2), (-2.6, -13.4), (-3.1, -9.6), (-4.6, -5)], .6, 1); trail([(2.8, -9.4), (6, -8.2), (8.6, -6.6), (12.8, -3.6), (20, -3), (30, -4.2)], .62, 2); trail([(-12, -17.6), (-14.4, -15.6), (-14.2, -11), (-13.4, -6.6), (-17.6, -4.2), (-24, -4.6), (-30, -4)], .55, 3); trail([(9, -16.4), (6.4, -12.6), (6.6, -8.6)], .5, 4)
# طاولة الفخّار: العالم كله قطعة على دولابه
B = Mesh(); B.join(lathe([(.01, -8.4), (40, -8.4), (41.4, -7.6), (41.4, -6.4), (40.6, -5.6), (39, -5.42), (30, -5.42), (29.8, -5.36), (.01, -5.36)], 96, 'wheel', cap=False)); W.put('base', B, None, .1)
if __name__ == '__main__': W.run()
