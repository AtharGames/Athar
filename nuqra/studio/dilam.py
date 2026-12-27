"""نُقرة | العالم الأول: الدلم. python3 studio/dilam.py  (QUICK=1 للتجربة، ONLY=h1,base لإعادة خبز جزء)
الواقع: شكل الأبراج وفتحاتها وأعوادها وقاعدتها من صور الأبراج الحقيقية (14 برجًا). والتقدير: توزيع المزارع والسواقي وكل ما بداخل البرج."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.')
from pipe import *; from course_art import *; from rihla_art import *; from land import dolab
W = World('dilam'); H = [Hole(h) for h in W.D['holes']]; GZ = -.46; WZ = -.56; rnd = random.Random(11)
def rr(x0, y0, x1, y1, r, n=5): return [(cx + r * cos(a0 + pi / 2 * i / n), cy + r * sin(a0 + pi / 2 * i / n)) for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, pi / 2), (x0 + r, y0 + r, pi), (x1 - r, y0 + r, 1.5 * pi)) for i in range(n + 1)]
def upright(m, y): return Mesh().add([(v[0], y - v[2], v[1]) for v in m.v], m.f, m.m) # (x, z, عمق) إلى جدار واقف وجهه للجنوب

# ============ الحفر ============
def commit(i, dens=2.2):
    h = H[i]; W.put(f'h{i + 1}', h.fix, h.M, dens); W.decal(f'h{i + 1}', h.dec, h.M)
    for k, m in enumerate(h.mv): W.mover(i, h.k0 + k, m) if m.f else None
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
bx0, bx1, by0, by1, rz_ = -6.72, 6.72, 9.2, 14.6, 1.7 # المبنى بإحداثيات الحفرة، وعرضه لا يصل إلى ساحة الحفرة السابعة عن يساره ولا السادسة عن يمينه
hole_ = [[(-.72, .004), (.02, .004), (.02, .72), (-.06, .78), (-.64, .78), (-.72, .72)], [(1.47 + .31 * cos(a), .74 + .31 * sin(a)) for a in [TAU * i / 24 for i in range(24)]]] + [[(x - .15, .72), (x + .15, .72), (x + .15, 1.04), (x - .15, 1.04)] for x in (-6.1, -4.6, -2.8, 4.0, 5.5)]
O.join(upright(prism([(bx0, GZ), (bx1, GZ), (bx1, rz_ - .02), (bx0, rz_ - .02)], -.5, 0, 'mud2', 'mud2', hole_), by0)) # جدار الواجهة بفتحاته
O.join(prism([(bx0, by0 + .5), (bx1, by0 + .5), (bx1, by1), (bx0, by1)], GZ, rz_ - .02, 'mud2')); O.join(sweep([(.1, -.14), (.12, 0), (.07, .1), (-.07, .1), (-.12, 0), (-.1, -.14)], [(bx0, by0, rz_), (bx1, by0, rz_), (bx1, by1, rz_), (bx0, by1, rz_)], 'mud', closed=True))
for x0, x1, z0, z1 in ((-.72, .02, 0, .78), (1.1, 1.84, .4, 1.1)): O.join(box(x0, by0 + .42, z0, x1, by0 + .49, z1, 'dark'))
O.join(lathe([(.31, -.04), (.40, -.05), (.44, .02), (.40, .08), (.31, .05), (.31, -.04)], 28, 'teal', cap=False), T(1.47, by0 - .02, .74, rx=pi / 2)); O.join(tube([(-.86, by0 - .06, .84), (.16, by0 - .06, .84)], .07, 8, 'wood')); [O.join(tube([(x, by0 - .05, 0), (x, by0 - .05, .84)], .055, 8, 'wood2')) for x in (-.78, .08)]
for x in (-6.1, -4.6, -2.8, 4.0, 5.5): [O.join(tube([(x - .15 + .1 * j, by0 + .06, .72), (x - .15 + .1 * j, by0 + .06, 1.04)], .014, 5, 'wood')) for j in range(4)]; O.join(tube([(x - .24, by0 - .04, 1.1), (x + .24, by0 - .04, 1.1)], .035, 6, 'wood'))
h.fix.join(O); [h.lanes(('roof',), ped=None, tags=('roof',))]; ty = (9.2 + .98, 9.2 + 4.42)
for r_ in range(2):
    for i in range(7): W.put('h3', tower(5.0 + .28 * ((i + r_) % 2) + .15 * sin(i * 2.1), .87, i + r_ * 3, cap=(i, r_) in ((2, 0), (3, 0), (5, 1)), faces=[-pi / 2, pi / 2] + ([pi] if i == 0 else [0] if i == 6 else [])), h.M @ T(-5.82 + 1.94 * i, ty[r_], rz_ - .05), .7)
R3 = Mesh()
for r_ in range(2):
    for k, zz in enumerate((3.4, 4.3, 5.2)): R3.join(tube([(-6.8, ty[r_] + (-.12 if k % 2 else .16), rz_ + zz), (6.8, ty[r_] + (.1 if k % 2 else -.14), rz_ + zz)], .034, 6, 'wood'))
for i in range(7): R3.join(tube([(-5.82 + 1.94 * i + .2, ty[0] - .5, rz_ + 3.9 + .2 * (i % 2)), (-5.82 + 1.94 * i - .1, ty[1] + .5, rz_ + 3.9 + .2 * (i % 2))], .034, 6, 'wood'))
R3.join(lathe([(.27, -.04), (.36, -.05), (.4, .02), (.36, .08), (.27, .05), (.27, -.04)], 24, 'teal', cap=False), T(0, 12.72, 1.87, rx=pi / 2)); R3.join(lathe([(.29, 0), (.002, 0)], 20, 'dark', cap=False), T(0, 12.735, 1.87, rx=pi / 2)); h.fix.join(R3); d = h.mv[0]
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
h.rims(skins=('wall',), mat='wood', inlay=None, g=1, d=.02); W.put('h3', h.fix, h.M, 1.8); W.decal('h3', h.dec, h.M); [W.mover(2, h.k0 + k, m) for k, m in enumerate(h.mv)]

# حوض الأبراج: حافة طين حول الماء
h_ = Mesh(); h_.join(sweep([(.09, -.1), (.07, .1), (-.07, .1), (-.09, -.1)], [(.4, 7.3, GZ), (3.26, 7.3, GZ), (3.26, 9.15, GZ)], 'mud')); W.put('h3', h_, H[2].M, .8)

# ٤) أحواض النخل
h = H[3]; h.lanes().rims().tee(); [h.planks(a) for a in h.arts(skin='plank')]; dep = .2
for a in h.arts(skin='basin', t='patch'): h.deck(a, top=lambda x, y, z: 'lane' if z > -.035 else 'mown' if z < -dep + .03 else 'sand', edge='')
F = Mesh(); F.join(prism([(-2.86, 2.1), (2.86, 2.1), (2.86, 9.5), (-2.86, 9.5)], GZ, -.23, 'ped')); h.fix.join(F)
ivs = lambda s_: .5 - sin(math.asin(1 - 2 * s_) / 3); s0 = .035 / dep; CR = [(.2 + .5 * ivs(v), .2 + .5 * ivs(s0 / v)) for v in [s0 ** (i / 8) for i in range(9)]] # منحنى ارتفاع الماء عند ركن الحوض
for j, R_ in enumerate(([-2.7, 0, 2.7], [-2.7, -.9, .9, 2.7], [-2.7, 0, 2.7])): # حاجز ترابي رفيع حول كل حوض، يغطي حافة الماء المتعرجة
    for xa, xb in zip(R_, R_[1:]):
        ya, yb = 2.2 + j * 2.4, 2.2 + (j + 1) * 2.4; LP = [(xa + dx, ya + dy) for dx, dy in CR] + [(xb - dx, ya + dy) for dx, dy in CR[::-1]] + [(xb - dx, yb - dy) for dx, dy in CR] + [(xa + dx, yb - dy) for dx, dy in CR[::-1]]
        LP = [p for i, p in enumerate(LP) if math.hypot(p[0] - LP[i - 1][0], p[1] - LP[i - 1][1]) > .02]; h.fix.join(sweep([(.05, -.03), (.03, .006), (-.03, .006), (-.05, -.03)], [(x, y, -.034) for x, y in LP], 'mud2', closed=True))
for a in h.arts(t='post', skin='palm'):
    M_ = h.M @ Vector((a['x'], a['y'], 0)); W.inst('palmS', M_.x, M_.y, a['z0'] + .02, a['x'] * 3 + a['y'], 1.0 + .09 * sin(a['x'] * 5 + a['y']), .2)
    h.fix.join(lathe([(.42, a['z0'] + .004), (.36, a['z0'] + .05), (.2, a['z0'] + .03)], 16, 'soil2', cap=False), T(a['x'], a['y'], 0))
for x, y, r_ in ((0, 2.9, 0), (0, 8.1, 0), (-1.8, 4.6, 1), (1.8, 4.6, 1), (-1.8, 7, 1), (1.8, 7, 1)): # محابس صغيرة على الجسور الترابية
    q = box(-.13, -.025, -.05, .13, .025, .1, 'red'); q.join(tube([(-.15, 0, -.05), (-.15, 0, .14)], .022, 6, 'wood')); q.join(tube([(.15, 0, -.05), (.15, 0, .14)], .022, 6, 'wood')); h.dec.join(q, T(x, y, -.0, rz=pi / 2 if r_ else 0) @ Matrix.Translation((0, 0, 0)))
commit(3, 1.7)

# ٥) بئر السواني: عمودان من طين (الزرانيق) وبكرتان ودلو، ومنحدر
h = H[4]; h.lanes().rims(skins=('wall',)).rims(skins=('wellwall',), inlay=None, d=1.3).tee(); [h.deck(a) for a in h.arts(t='patch', skin='lane')]
Q = Mesh(); Q.join(box(-1.46, 5.58, -1.9, 1.46, 5.72, 1.22, 's2')); Q.join(box(-1.46, 3.5, -1.9, 1.46, 3.6, -.05, 's1')); Q.join(box(-1.52, 3.5, -1.9, -1.4, 5.7, -.05, 's1')); Q.join(box(1.4, 3.5, -1.9, 1.52, 5.7, -.05, 's1'))
for x in (-1.75, 1.75):
    Q.join(prism([(x - .3, 4.3), (x + .3, 4.3), (x + .3, 4.9), (x - .3, 4.9)], GZ, 1.0, 'mud2')); Q.join(lathe([(.34, 1.0), (.3, 1.6), (.23, 2.9), (.26, 3.2), (.17, 3.3), (.004, 3.34)], 8, 'mud', cap=False), T(x, 4.6, 0, rz=pi / 8)); [Q.join(lathe([(.09, -.02), (.08, .02), (.05, .01, 'dark'), (.002, .01, 'dark')], 8, 'pot', cap=False), T(x + .3 * cos(a), 4.6 + .3 * sin(a), z_, ry=pi / 2 if abs(cos(a)) > .5 else 0, rz=0)) for a in (0, pi) for z_ in (1.7, 2.1)]
Q.join(tube([(-2.1, 4.6, 3.05), (2.1, 4.6, 3.05)], .075, 9, 'wood')); Q.join(tube([(-2.0, 4.45, 2.8), (2.0, 4.45, 2.8)], .05, 8, 'wood2'))
for x in (-.42, .42): # المحالة: بكرة خشب بأسنان
    Q.join(lathe([(.05, -.05), (.4, -.05), (.44, -.07), (.44, -.03), (.38, 0), (.44, .03), (.44, .07), (.4, .05), (.05, .05)], 20, 'wood2', cap=False), T(x, 4.6, 3.05, ry=pi / 2)); Q.join(lathe([(.09, -.09), (.09, .09)], 10, 'red'), T(x, 4.6, 3.05, ry=pi / 2))
h.fix.join(Q)
for a in h.arts(t='floor', skin='bucket'): h.slab(a, 'wood2', 'wood', .24)
b = h.mv[0]
for x in (-.88, .88): b.join(box(x - .07, 3.63, -.26, x + .07, 5.56, .24, 'wood')); b.join(box(x - .085, 3.7, .06, x + .085, 3.8, .28, 'gold')); b.join(box(x - .085, 5.36, .06, x + .085, 5.46, .28, 'gold'))
for x, y in ((-.88, 3.8), (.88, 3.8), (-.88, 5.4), (.88, 5.4)): b.join(tube([(x, y, .22), (x * .1, 4.6 + (y - 4.6) * .1, 1.02)], .02, 5, 'straw'))
b.join(lathe([(.05, -.05), (.09, 0), (.05, .05)], 10, 'metal', cap=False), T(0, 4.6, 1.02))
h.rims(skins=('ring',), mat='teal', inlay=None, g=1, d=-.02); r_ = h.mv[1]; W5 = [a for a in h.h['art'] if a['g'] == 1][0]['pts']; [r_.join(lathe([(.13, 0), (.13, .3), (.075, .36), (.07, .58), (.1, .6, 'gold'), (.09, .68, 'gold'), (.002, .72, 'gold')], 12, 'red', cap=False), T(p[0], p[1], p[2])) for p in (W5[0], W5[-1])]
a0_, a1_ = [math.degrees(math.atan2(W5[i][1] - 8.5, W5[i][0])) for i in (-1, 0)]; a0_ -= 360 if a0_ > 0 else 0; aw = [(lerp(a0_, a1_, t), 1.2 + .5 + .1 * (2 * t - 1) ** 2) for t in [k / 12 for k in range(13)]]; rp = [(1.2 * cos(math.radians(a)), 8.5 + 1.2 * sin(math.radians(a)), z) for a, z in aw]; r_.join(tube(rp, .014, 5, 'wood')) # حبل أعلام فوق باب السور: يدل عليه من بعيد
for k in range(1, 12, 2): a, b_ = Vector(rp[k - 1]).lerp(Vector(rp[k]), .35), Vector(rp[k]).lerp(Vector(rp[k + 1]), .65); c = (a + b_) / 2 + Vector((0, 0, -.2)); m_ = 'red' if k % 4 == 1 else 'gold'; o_ = Vector((c.x, c.y - 8.5, 0)).normalized() * .004; r_.add([a + o_, b_ + o_, c + o_], [(2, 1, 0)], m_); r_.add([a - o_, b_ - o_, c - o_], [(0, 1, 2)], m_)
commit(4, 1.6)

# ٦) البيوت المحمية: أقواس معدن، وصناديق طماطم، ومروحتان
h = H[5]; h.lanes().rims().rims(skins=('sill',), mat='teal', inlay=None, d=.36).tee(); [h.planks(a, legs=None) for a in h.arts(skin='plank')]; Q = Mesh(); rnd6 = random.Random(5)
for a in h.arts(t='block', skin='planter'):
    P_ = a['pts']; x0, x1, y0, y1 = min(p[0] for p in P_), max(p[0] for p in P_), min(p[1] for p in P_), max(p[1] for p in P_); Q.join(box(x0, y0, 0, x1, y1, .26, 'wood2')); Q.join(box(x0 - .02, y0 - .02, .2, x1 + .02, y1 + .02, .3, 'wood')); Q.join(box(x0 + .05, y0 + .05, .28, x1 - .05, y1 - .05, .31, 'soil2')); n = max(2, int((y1 - y0) / .42))
    for i in range(n):
        y = y0 + (i + .5) * (y1 - y0) / n; Q.join(tube([(0, 0, 0), (0, 0, .62)], .014, 4, 'wood'), T((x0 + x1) / 2, y, .3))
        for k in range(3): Q.join(rock(.17 - .03 * k, i * 7 + k, 1, 'crop' if k % 2 else 'crop4', .22, .8), T((x0 + x1) / 2 + rnd6.uniform(-.04, .04), y + rnd6.uniform(-.04, .04), .42 + k * .17))
        for k in range(4): an = rnd6.uniform(0, TAU); Q.join(lathe([(.004, -.045), (.045, -.02), (.045, .02), (.004, .045)], 6, 'red', cap=False), T((x0 + x1) / 2 + .17 * cos(an), y + .17 * sin(an), .42 + .11 * k))
for cx_, y0, y1 in ((0, .5, 5.2), (4.4, .5, 5.2)):
    R_ = 1.62; n = 6
    for i in range(n): y = lerp(y0, y1, i / (n - 1)); Q.join(tube([(cx_ + R_ * cos(pi * j / 14), y, (.5 if 0 < j < 14 else -.4) + 1.25 * sin(pi * j / 14)) for j in range(15)], .028, 6, 'metal'))
    for an in (.3, .5, .7): Q.join(tube([(cx_ + R_ * cos(pi * an), y0, .5 + 1.25 * sin(pi * an)), (cx_ + R_ * cos(pi * an), y1, .5 + 1.25 * sin(pi * an))], .02, 5, 'metal'))
    for sx in (-1, 1): Q.join(tube([(cx_ + sx * R_ * .985, y0 - .05, .72), (cx_ + sx * R_ * .985, y1 + .05, .72)], .075, 7, 'white')) # الغطاء مطوي على الجانبين
for x, y, d_ in ((0, 8.04, 1), (4.4, -1.44, -1)): # بيت المروحة (شفط في آخر كل بيت)
    ring_ = lathe([(.62, -.16), (.7, -.12), (.7, .12), (.62, .16), (.58, 0), (.62, -.16)], 28, 'metal', cap=False); Q.join(ring_, T(x, y, .8, rx=pi / 2)); [Q.join(tube([(x + sx * .62, y, GZ), (x + sx * .56, y, .5)], .05, 7, 'metal')) for sx in (-1, 1)]; [Q.join(tube([(x + .62 * cos(a), y - .15 * d_, .78 + .62 * sin(a)), (x - .62 * cos(a), y - .15 * d_, .78 - .62 * sin(a))], .013, 4, 'metal')) for a in (0, pi / 3, 2 * pi / 3)]
    i = 0 if d_ > 0 else 1; m_ = h.mv[i]
    for k in range(4):
        a = TAU * k / 4; u = Vector((cos(a), 0, sin(a))); v = Vector((-sin(a), 0, cos(a))); c_ = Vector((x, y, .8)); m_.add([c_ + u * .1 - v * .05 + Vector((0, .05, 0)), c_ + u * .52 - v * .17 + Vector((0, .1, 0)), c_ + u * .55 + v * .13 + Vector((0, -.08, 0)), c_ + u * .1 + v * .06 + Vector((0, -.04, 0))], [(0, 1, 2, 3)], 'red'); m_.add([c_ + u * .1 - v * .05 + Vector((0, .03, 0)), c_ + u * .52 - v * .17 + Vector((0, .08, 0)), c_ + u * .55 + v * .13 + Vector((0, -.1, 0)), c_ + u * .1 + v * .06 + Vector((0, -.06, 0))], [(3, 2, 1, 0)], 'red')
    m_.join(lathe([(.004, -.1), (.1, -.07), (.12, .04), (.004, .09)], 12, 'gold', cap=False), T(x, y, .78, rx=pi / 2))
for y in (-1.06, 3.36): Q.join(sweep([(.07, -.2), (.06, .06), (-.06, .06), (-.07, -.2)], [(1.42, y, -.3), (2.98, y, -.3)], 'mud'))
for a in h.arts(t='wall', skin='sheet'): # ستارة بيضاء بقوائم فيروزية تمسك القفزة القوية
    (x, y0, z_), (_, y1, _z) = a['pts'][0], a['pts'][-1]; n = 5; ys = [y0 + (y1 - y0) * i / n for i in range(n + 1)]; Q.join(box(x - .012, y0, .02, x + .012, y1, .7, 'white')); [Q.join(tube([(x, y, GZ), (x, y, .74)], .035, 7, 'teal')) for y in ys]; Q.join(tube([(x, y0 - .04, .73), (x, y1 + .04, .73)], .045, 7, 'teal')); [Q.join(box(x - .016, y0, z, x + .016, y1, z + .05, 'red')) for z in (.3, .5)]
h.fix.join(Q); commit(5, 1.5)

# ٧) مخزن التبن
h = H[6]; h.lanes().rims().tee(); [h.planks(a) for a in h.arts(skin='plank')]; Q = Mesh()
for a in h.arts(t='floor', skin='loft'): h.slab(a, 'wood2', 'wood', .16)
for k in range(1, 24): x = -1.3 + k * .27; (h.dec.join(sweep([(.012, .003), (-.012, .003)], [(x, 7.0 if x < 1.25 else 7.6, 1.1), (x, 9.66, 1.1)], 'wood')) if x < 5.05 else None)
for a in h.arts(t='floor', skin='belt'): h.slab(a, 'tyre', 'metal', .14)
for k in range(9): y = 3.1 + k * .47; Q.join(tube([(-.78, y, .275 * (y - 2.9) - .1), (.78, y, .275 * (y - 2.9) - .1)], .055, 8, 'metal'))
for x in (-.72, .72): Q.join(tube([(x, 5.6, GZ), (x, 5.6, .55)], .06, 7, 'metal')); Q.join(tube([(x, 6.7, GZ), (x, 6.7, .85)], .06, 7, 'metal'))
for a in h.arts(skin='hay', t='patch'): h.deck(a, 'straw', 'straw')
def bale(w=.8, d=.5, h_=.4): m = box(-w / 2, -d / 2, 0, w / 2, d / 2, h_, 'straw'); [m.join(box(x - .018, -d / 2 - .008, -.002, x + .018, d / 2 + .008, h_ + .008, 'red')) for x in (-w * .24, w * .24)]; return m
Q.join(bale(.8, .5, .36), T(4.4, 1.75, 0, rz=math.radians(14)))
for x, y, z, r_ in ((-.6, 8.3, GZ, .1), (-.6, 8.9, GZ, -.05), (.4, 8.4, GZ, .2), (-.6, 8.5, GZ + .42, .3), (1.4, 8.6, GZ, 0), (2.3, 8.3, GZ, .12), (2.3, 9.0, GZ, -.1), (1.9, 8.6, GZ + .42, .2), (3.6, 9.1, GZ, .1), (-2.1, 5.0, GZ, 1.4), (-2.1, 6.0, GZ, 1.5), (-2.15, 5.5, GZ + .42, 1.6), (6.5, 4.6, GZ, 1.5), (6.5, 5.6, GZ, 1.7), (6.5, 5.1, GZ + .42, 1.5)): Q.join(bale(.84, .54, .42), T(x, y, z, rz=r_))
for x, y in ((-1.5, 6.8), (-1.5, 9.85), (1.9, 9.85), (5.3, 7.4), (5.3, 9.85), (1.55, 7.25)): Q.join(tube([(x, y, GZ), (x, y, 3.1)], .095, 8, 'wood'))
LID = Mesh() # السقف كله قطعة مستقلة تختفي وأنت تلعب الحفرة، فترى العلية
for y0, y1, x in ((6.8, 9.85, -1.5), (7.25, 9.85, 1.72), (7.4, 9.85, 5.3)): LID.join(tube([(x, y0 - .3, 3.1), (x, (y0 + y1) / 2, 3.95), (x, y1 + .3, 3.1)], .07, 7, 'wood'))
for y, z in ((6.55, 3.1), (10.1, 3.1), (8.35, 3.95), (7.45, 3.5), (9.25, 3.5)): LID.join(tube([(-1.8, y, z), (5.6, y, z)], .06, 7, 'wood2'))
for sd in (-1, 1): # حزم سعف متراكبة على الميلين
    for r_ in range(3):
        for k in range(12):
            x = -1.62 + k * .62 + (.1 if r_ % 2 else 0); t0, t1 = r_ / 3, (r_ + 1.28) / 3; Y = lambda t: 8.35 + sd * (.02 + 1.95 * t); Z = lambda t: 4.04 - .98 * t + .035 * (2 - r_) ; a, b_, c, d_ = (x, Y(t0), Z(t0)), (x + .6, Y(t0), Z(t0)), (x + .63, Y(t1), Z(t1) + .03 * (k % 2)), (x - .03, Y(t1), Z(t1) + .03 * (k % 2)); dn = lambda p: (p[0], p[1], p[2] - .1); LID.add([dn(a), dn(b_), dn(c), dn(d_), a, b_, c, d_], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)] if sd < 0 else [(0, 1, 2, 3), (7, 6, 5, 4), (4, 5, 1, 0), (5, 6, 2, 1), (6, 7, 3, 2), (7, 4, 0, 3)], 'straw')
LID.join(sweep([(.16, -.1), (.12, .05), (0, .1), (-.12, .05), (-.16, -.1)], [(-1.75, 8.35, 4.02), (5.75, 8.35, 4.02)], 'crop')); W.put('h7x', LID, h.M, 1); W.size['h7x'] = 512
CR = Mesh() # عربة بين القفزة والأرض
CR.join(box(-.32, -.72, .06, .32, .72, .14, 'wood')); [CR.join(box(x - .03, -.72, .1, x + .03, .72, .34, 'wood2')) for x in (-.32, .32)]; [CR.join(lathe([(.03, -.04), (.2, -.045), (.22, 0), (.2, .045), (.03, .04)], 14, 'red', cap=False), T(x, y, 0, ry=pi / 2)) for x in (-.4, .4) for y in (-.4, .4)]; [CR.join(bale(.5, .5, .22), T(0, y, .14)) for y in (-.35, .3)]
Q.join(CR, T(2.62, .75, GZ + .22)); h.fix.join(Q); d = h.mv[0]
for j in range(5): d.join(box(2.94, -.03 + j * .315, .012, 3.02, -.03 + (j + 1) * .315 - .015, .6, 'red' if j % 2 else 'wood2'))
for z in (.12, .44): d.join(box(2.915, -.03, z, 2.945, 1.54, z + .07, 'wood'))
commit(6, 1.4)

# ٨) القنطرة: ساقية معلقة على أقواس من طين
h = H[7]; h.ground = GZ - 1.5; h.rims(skins=('channel', 'wall'), d=.2).tee(); Q = Mesh()
for a in h.arts(t='floor', skin='channel') + h.arts(t='floor', skin='lane'): h.slab(a, 'lane', 'mud', .24)
for a in h.arts(t='patch', skin='channel'): h.deck(a, 'lane', 'mud', th=.24)
zg = GZ - 1.5
def pier(x, y, r=.3, rz=0): Q.join(prism([(-r * 1.25, -r * 1.25), (r * 1.25, -r * 1.25), (r * 1.25, r * 1.25), (-r * 1.25, r * 1.25)], zg, zg + .3, 'mud2'), T(x, y, 0, rz=rz)); Q.join(lathe([(r * 1.42, zg + .3), (r * 1.12, -.52), (r * 1.7, -.26), (r * 1.7, -.22)], 4, 'mud', cap=False), T(x, y, 0, rz=rz + pi / 4))
def arch(x0, y0, x1, y1): # قوس بين عمودين
    a, b = Vector((x0, y0, 0)), Vector((x1, y1, 0)); L = (b - a).length; d = (b - a) / L; nrm = Vector((-d.y, d.x, 0)) * .2; r = L / 2 - .3; n = 12; pr = [(L / 2 - r * cos(pi * i / n), -.95 + r * .62 * sin(pi * i / n)) for i in range(n + 1)]; top = -.23; v = []; f = []
    for sg in (-1, 1): v += [tuple(a + d * u + nrm * sg + Vector((0, 0, z))) for u, z in pr] + [tuple(a + d * u + nrm * sg + Vector((0, 0, top))) for u, z in pr]
    m1 = n + 1
    for i in range(n): f += [(i, i + 1, m1 + i + 1, m1 + i), (2 * m1 + i + 1, 2 * m1 + i, 3 * m1 + i, 3 * m1 + i + 1), (i + 1, i, 2 * m1 + i, 2 * m1 + i + 1)]
    Q.add(v, f, 'mud')
D8 = [(0, 4.6), (0, 9.6)]; pier(0, .3, .42); pier(0, -.5, .42); pier(0, 2.4); pier(*D8[0], .5); pier(0, 7.1); pier(*D8[1], .5); pier(2.9, 7.35); pier(2.5, 5.85); pier(3.0, 9.2, .4); pier(5.2, 9.2, .4); pier(3.0, 12.5, .4); pier(5.2, 12.5, .4); arch(0, .3, 0, 2.4); arch(0, 2.4, 0, 4.6); arch(0, 4.6, 0, 7.1); arch(0, 7.1, 0, 9.6); arch(3.0, 9.2, 3.0, 12.5); arch(3.0, 9.2, 5.2, 9.2); arch(5.2, 9.2, 5.2, 12.5)
for (x, y) in D8: Q.join(lathe([(.5, -.3), (.62, -.26), (.62, -.25)], 20, 'teal', cap=True), T(x, y, 0))
h.fix.join(Q)
for i, (x, y) in enumerate(D8):
    m_ = h.mv[i]; m_.join(lathe([(1.23, -.24), (1.23, -.02), (1.2, 0)], 40, 'teal', cap=False), T(x, y, 0)); m_.join(lathe([(1.2, 0), (.95, 0), (.004, 0, 'gold')], 40, 'lane', cap=False), T(x, y, 0)); m_.join(lathe([(.92, .004), (.86, .004)], 40, 'inlay', cap=False), T(x, y, 0)); m_.join(lathe([(1.2, -.24), (.004, -.24)], 40, 'mud', cap=False), T(x, y, 0))
    for k in range(8): A = TAU * k / 8 + pi / 2; p = [(cos(A - .2) * .28, sin(A - .2) * .28), (cos(A) * (.74 if k % 4 == 0 else .5), sin(A) * (.74 if k % 4 == 0 else .5)), (cos(A + .2) * .28, sin(A + .2) * .28)]; m_.add([(x + q[0], y + q[1], .005) for q in p], [(0, 1, 2)], 'red' if k % 4 == 0 else 'inlay')
    h.rims(skins=('discwall',), mat='rim', inlay=None, g=i, d=.02)
commit(7, 1.5); h.ground = GZ

# ٩) العين: درج حلزوني نازل، وطوف، وسور
h = H[8]; h.lanes(('lane',), tags=('start', 'rim')); h.rims(); h.tee(); Q = Mesh(); cz = h.h['cup'][2]
for a in h.arts(t='floor', tag='bed'): h.slab(a, 'sand', 'mud2', .1)
for a in h.arts(t='patch', skin='steps'): h.deck(a, 'lane', 's1', th=.3); PS = a['P']
for i in range(1, len(PS) - 1): # خط على حافة كل درجة
    A_, B_ = Vector(PS[i][0]), Vector(PS[i][-1]); t_ = (Vector(PS[i + 1][0]) - A_) * .16; t2 = (Vector(PS[i + 1][-1]) - B_) * .16; up_ = Vector((0, 0, .004)); q = [A_ + up_, B_ + up_, B_ + t2 + up_, A_ + t_ + up_]; h.dec.add([tuple(v) for v in q], [(0, 1, 2, 3), (3, 2, 1, 0)], 'inlay')
Q.join(lathe([(4.14, -2.05, 's1'), (4.6, -2.05, 's1'), (4.6, -.03, 's1'), (4.14, -.03, 's1'), (4.14, -.5, 's2'), (4.16, -1.0, 's1'), (4.14, -1.5, 's3'), (4.14, -2.05, 's3')], 48, 's1', cap=False))
IN = Mesh() # الجدار تحت الدرج حتى القاع: قطع مصمتة، فلا وجه فوق وجه
for i in range(len(PS) - 1):
    p, q = PS[i][-1], PS[i + 1][-1]; k_ = 1.07; v_ = [(p[0], p[1], -1.75), (q[0], q[1], -1.75), (q[0] * k_, q[1] * k_, -1.75), (p[0] * k_, p[1] * k_, -1.75), (p[0], p[1], min(-1.74, p[2] - .28) if p[2] - .28 < -1.74 else p[2] - .28), (q[0], q[1], max(-1.74, q[2] - .28)), (q[0] * k_, q[1] * k_, max(-1.74, q[2] - .28)), (p[0] * k_, p[1] * k_, max(-1.74, p[2] - .28))]; IN.add(v_, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6)], 's2' if (i // 3) % 2 else 's3')
Q.join(IN); h.rims(skins=('rail',), mat='wood', inlay=None, d=.02)
for a in h.arts(t='wall', skin='rail'):
    for p in a['pts'][::2]: Q.join(lathe([(.07, -.02), (.06, .3), (.075, .34), (.002, .4)], 7, 'wood2', cap=False), T(p[0], p[1], 0))
Q.join(lathe([(.2, 0), (.2, .1), (.15, .14), (.13, .6), (.2, .7), (.17, .74), (.1, .7), (.004, .69, 'teal')], 16, 'white', cap=False), T(0, .1, cz)); h.fix.join(Q)
for a in h.arts(t='floor', skin='raft'): h.slab(a, 'wood2', 'wood', .1)
m_ = h.mv[0]
for k in range(1, 11): m_.join(box(-.62, -4.04 + k * .235 - .012, -.021, .62, -4.04 + k * .235 + .012, -.012, 'wood'))
for x in (-.42, .42):
    for y in (-3.6, -2.75, -1.9): m_.join(lathe([(.1, -.3), (.16, -.25), (.18, 0), (.16, .25), (.1, .3)], 10, 'pot'), T(x, y, -.24, rx=pi / 2))
h.rims(skins=('raft', 'wall'), mat='wood', inlay=None, g=0, d=.02); d = h.mv[1]
for j in range(4): d.join(box(-.62 + j * .312, -4.24, .01, -.62 + (j + 1) * .312 - .014, -4.16, .24, 'red' if j % 2 else 'wood2'))
d.join(box(-.64, -4.26, .2, .64, -4.14, .27, 'wood')); commit(8, 1.5)

# ============ الرحلات: ما يحمل كل مسار يدل على حفرته ============
LAND = Roads(H); STY = [dict(carry='wood', body='wood2', under='wood'), dict(carry='truss', body='metal', under='metal', house='burj'), dict(carry='tower', house='burj'), dict(carry='trunk', body='mud'), dict(carry='arch', body='mud', house='bayt'), dict(carry='truss', body='teal', under='teal', house='dakka'), dict(carry='wood', body='wood2', under='wood', house='dakka'), dict(carry='arch', body='mud', house='bayt', step=3.8), dict(carry='stone', body='s2', under='s1')]
JR = [Journey(W, H[i], i, STY[i], 7) for i in range(9)]; [j.build(LAND.block) for j in JR]
FOOT = unary_union([Polygon([tuple((j.h.M @ Vector((x, y, 0)))[:2]) for x, y in f.exterior.coords]) for j in JR for f in j.foot])

# ============ الأرض: لوح طين مقطوع، طبقاته ظاهرة من الجوانب ============
X0, X1, Y0, Y1 = -55, 55, -49, 46; YC = (Y0 + Y1) / 2; base = rr(X0, Y0, X1, Y1, 5, 9); CAN = [Polygon([(-9.85, -70), (-8.05, -70), (-8.05, 70), (-9.85, 70)]), Polygon([(-9, 6.4), (70, 6.4), (70, 7.6), (-9, 7.6)]), Polygon([(-70, -3.4), (-9, -3.4), (-9, -2.2), (-70, -2.2)])]
canal = unary_union(CAN); slab = Polygon(base); PIT = [Polygon([tuple((H[4].M @ Vector((x, y, 0)))[:2]) for x, y in ((-1.44, 3.52), (1.44, 3.52), (1.44, 5.7), (-1.44, 5.7))]), Point(*(H[8].M @ Vector((0, 0, 0)))[:2]).buffer(4.16, 24)]; G = slab.difference(canal).difference(unary_union(PIT)); g = Mesh()
def ground(g, G):
    for ex, ho in rings(G): m = prism(ex, GZ - .8, GZ, 'soil2', 'soil', ho); g.join(m)
ground(g, G)
f = lambda k: (lambda x, y: GZ - [0, .7, 1.7, 2.3, 3.5, 4.9][k] + (0 if k in (0, 5) else .2 * sin(x * .22 + k * 1.7) + .16 * sin(y * .31 + k) + .09 * sin(x * .7 - y * .4 + k)))
den = [(lerp(a[0], b_[0], t / 9), lerp(a[1], b_[1], t / 9)) for a, b_ in zip(base, base[1:] + base[:1]) for t in range(9 if math.dist(a, b_) > 4 else 1) for t in [t]]
for i, mt in enumerate(('s1', 's2', 's3', 's2', 's4')):
    q = 1.0015 - .003 * i; n = len(den); m = Mesh(); m.v = [(x * q, y * q, f(i + 1)(x, y)) for x, y in den] + [(x * q, y * q, f(i)(x, y) + (.05 if i else 0)) for x, y in den]; m.f = [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)]; m.m = [mt] * n; g.join(m)
# ضفاف السواقي
bank = [(.16, -.02), (.14, .1), (.05, .17), (-.05, .17), (-.13, .1), (-.16, -.02)]
def clear(p, r=.0, tall=0): return LAND.free(p[0], p[1], .3 + r, tall) and FOOT.distance(Point(p[0], p[1])) > r + .1 and all(not Polygon(ccw(a['pts'])).buffer(.34 + r).contains(Point(*(h.M.inverted() @ Vector((p[0], p[1], 0)))[:2])) for h in H for a in h.h['art'] if a['t'] == 'floor' and a['g'] == -1 and abs(a['pts'][0][0]) < 30)
for ex, ho in rings(canal.buffer(.16, join_style=2).intersection(slab.buffer(-.02))):
    L = [(lerp(a[0], b_[0], t / max(1, int(math.dist(a, b_) / 1.3))), lerp(a[1], b_[1], t / max(1, int(math.dist(a, b_) / 1.3)))) for a, b_ in zip(ex, ex[1:] + ex[:1]) for t in range(max(1, int(math.dist(a, b_) / 1.3)))]; run = []
    for p in L + L[:1]:
        ok = clear(p) and abs(p[0]) < X1 - .3 and abs(p[1]) < Y1 - .3
        if ok: run.append((p[0] + .05 * sin(p[1] * 1.3), p[1] + .05 * sin(p[0] * 1.7), GZ))
        if (not ok or p is L[0]) and len(run) > 2: g.join(sweep(bank, run, 'mud')); run = []
    if len(run) > 2: g.join(sweep(bank, run, 'mud'))
W.put('base', g, None, 1); W.size['base'] = 2048
# الماء: سطح منفصل يتحرك في اللعبة، وقطرات طلاء جامدة على جوانب اللوح
W.water(canal.intersection(slab.buffer(.03)), WZ)
dr = Mesh()
for (x, y, ax) in ((-8.95, Y0 - .05, 0), (-8.95, Y1 + .05, 0), (X1 + .05, 7.0, 1), (X0 - .05, -2.8, 1)):
    for k in range(7): u = -.78 + k * .26 if not ax else -.52 + k * .173; L = rnd.uniform(.8, 3.6) * (1 - abs(k - 3) * .13); p = (x + u, y, WZ - .05) if not ax else (x, y + u, WZ - .05); dr.join(tube([(p[0], p[1], p[2] + .06), (p[0], p[1], p[2] - L * .5), (p[0], p[1], p[2] - L)], .13, 8, 'teal', taper=lambda t: .85 if t < .4 else .8 if t < .7 else 1.05))
W.put('base', dr, None, .4)

# ============ جال الدلم: حافة صخر بطبقاتها حول السهل من الشمال والجانبين ============
def jal(cx, cy, w, d, h_, seed):
    """كتلة من طبقات: جرف قائم ثم رفّ مائل، وتضيق كل طبقة عن التي تحتها"""
    n = 24; o = Vector((seed * 1.73, seed * .91, 0)); k = max(2, round(h_ / 1.15)); R_ = []; mt = ('ped', 's2', 'mud', 'sand')
    def ring(q, z, b=0.):
        L = []
        for i in range(n): a = TAU * i / n; c, s_ = cos(a), sin(a); e = (abs(c) ** 3.4 + abs(s_) ** 3.4) ** (-1 / 3.4); f_ = q * (1 + .17 * noise.noise(Vector((c * 1.9, s_ * 1.9, z * .22)) + o) + .08 * noise.noise(Vector((c * 5, s_ * 5, z * .5)) + o) - .05 * abs(sin(a * 4.5 + seed))) + b; L.append((cx + w / 2 * e * c * f_, cy + d / 2 * e * s_ * f_, GZ + z))
        return L
    for j in range(k): z0, z1 = h_ * j / k, h_ * (j + 1) / k; q = 1 - .36 * (j / max(1, k - 1)) ** 1.3; R_ += [(ring(q * 1.05, z0 - (.3 if j == 0 else 0)), mt[j % 4]), (ring(q, z0 + (z1 - z0) * .3), mt[j % 4]), (ring(q * 1.015, z0 + (z1 - z0) * .74), mt[(j + 1) % 4]), (ring(q * .95, z1), mt[(j + 1) % 4])]
    m = Mesh(); m.v = [p for L, _ in R_ for p in L]; m.f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(R_) - 1) for i in range(n)]; m.m = [R_[a][1] for a in range(len(R_) - 1) for _ in range(n)]; t = (len(R_) - 1) * n; m.f.append(tuple(range(t, t + n))); m.m.append('sand'); return m, Polygon([p[:2] for p in R_[0][0]])
JAL = []
for i, (cx, cy, w, d, h_) in enumerate(((-49.8, 41.4, 9, 7.6, 6.4), (-39.6, 42.2, 12.6, 6.4, 4.4), (-27.6, 42.4, 12.4, 5.6, 3.2), (-16.4, 42.0, 11, 6.4, 5.0), (-2.2, 42.2, 9.6, 6.2, 3.9), (7.4, 41.8, 11, 6.8, 5.6), (18.8, 42.3, 12.6, 6.0, 3.6), (30.4, 42.0, 11.8, 6.4, 5.0), (41.2, 42.0, 11.6, 6.6, 6.0), (51.0, 39.6, 7.6, 11, 7.2), (52.2, 27.8, 5.2, 11, 4.4), (-52.2, 26.6, 5.2, 13, 5.0), (-52.4, 14.6, 4.8, 11.4, 3.2), (-52.6, 4.0, 4.4, 10, 4.2), (-52.4, -29.6, 4.6, 6.6, 2.2), (52.2, -45.0, 5.4, 6.4, 1.8))):
    m, o_ = jal(cx, cy, w, d, h_, i + 3)
    if LAND.low.distance(o_) < 1.0 or LAND.high.distance(o_) < .7 or FOOT.distance(o_) < .3 or canal.distance(o_) < .5: print('جال متروك', cx, cy, round(LAND.low.distance(o_), 1), round(canal.distance(o_), 1)); continue
    W.put('base', m, None, .4); JAL.append(o_)
FOOT = unary_union([FOOT] + JAL)

# ============ المزارع ============
FLD = []
def field(x0, y0, x1, y1, crop, kind, step=.62, rot=0):
    FLD.append(Polygon([(x0 - .3, y0 - .3), (x1 + .3, y0 - .3), (x1 + .3, y1 + .3), (x0 - .3, y1 + .3)]))
    m = prism(rr(x0, y0, x1, y1, .3, 3), GZ - .05, GZ + .09, 'soil2'); W.put('base', m, None, .7); W.put('base', sweep([(.13, 0), (.1, .16), (-.1, .16), (-.13, 0)], [(*p, GZ) for p in rr(x0 - .12, y0 - .12, x1 + .12, y1 + .12, .4, 3)], 'mud', closed=True), None, .6); n = int((y1 - y0 - .5) / step)
    for i in range(n + 1):
        y = y0 + .35 + i * step
        if kind == 'row': sg = max(3, round((x1 - x0) / 1.6)); L = [(x0 + .35 + (x1 - x0 - .7) * j / sg, y + .03 * sin(j * 2 + i), GZ + .08) for j in range(sg + 1)]; W.put('base', sweep([(.2, 0), (.17, .15), (.06, .24), (-.06, .24), (-.17, .15), (-.2, 0)], L, crop), None, .6)
        else:
            k = int((x1 - x0 - .6) / step)
            for j in range(k + 1): x = x0 + .35 + j * step; W.inst(kind, x + rnd.uniform(-.05, .05), y + rnd.uniform(-.05, .05), GZ + .08, rnd.uniform(0, 6), rnd.uniform(.95, 1.25), rnd.uniform(-1, 1), 1) if clear((x, y), .1) else None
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
for k, a in (('palmA', palm(3.5, 1)), ('palmB', palm(2.8, 2, leaf='leaf2')), ('palmC', palm(4.3, 3, n=12)), ('palmS', palm(.5, 6, leaf='leaf', n=9, size=.44, dates=None))): W.proto(k, a, 1)
W.proto('wheat', tuft(), 1); W.proto('cabbage', cabbage(), .25); W.proto('pumpkin', pumpkin()); W.proto('jar', jar()); W.proto('bush', bush(), .3); W.proto('stone', rock(.3, 5, 1, 'sand', .3, .7))
field(-30, -1, -11, 5.4, 'crop', 'row'); field(5, -17.8, 10.2, -13, 'crop', 'pumpkin', .82); field(17.4, -30, 27.6, -21.6, 'crop3', 'wheat', .8); field(28.4, -15.4, 40, -7.4, 'crop4', 'cabbage', .9); field(28.6, -30, 43, -20.4, 'crop2', 'row')
field(20.4, 9.2, 30, 16.2, 'crop2', 'row'); field(4.4, 9.4, 9.8, 16, 'crop4', 'cabbage', .86); field(4.4, 18, 13.8, 24.4, 'crop3', 'wheat', .82); field(-30, 22.2, -11, 24.2, 'crop2', 'row'); field(-7, 21.4, 2.6, 24.6, 'crop', 'row')
field(-43.4, -37, -33, -27, 'crop3', 'wheat', .86); field(-43.4, -25, -29.6, -17.6, 'crop', 'row'); field(-52, -25, -45.6, -9, 'crop4', 'cabbage', .92); field(-17.8, -47, -11.4, -37.4, 'crop', 'pumpkin', .95); field(-6.6, -47, 12, -38, 'crop4', 'row'); field(24, -36.6, 42, -32.4, 'crop3', 'wheat', .84)
field(33, 10, 43.4, 17, 'crop3', 'wheat', .84); field(22.6, 23, 37.6, 29.4, 'crop', 'row'); field(-41.6, 7, -30.4, 14, 'crop3', 'wheat', .86); field(49.6, -28, 53.6, 20, 'crop2', 'row'); field(30.6, -4.6, 43, 4.4, 'crop', 'pumpkin', .95)
FA = unary_union(FLD)
def open_(p, r=.3, tall=0): return clear(p, r, tall) and FA.distance(Point(p)) > r and canal.distance(Point(p)) > r + .2 and slab.buffer(-1).contains(Point(p))
def runs(L, step, r=.3, tall=0): # نقاط الخط الخالية، مقسومة حيث يعترضها شيء
    ln = LineString(L); n = max(1, round(ln.length / step)); cur = []; out = []
    for i in range(n + 1):
        q = ln.interpolate(i / n, normalized=True)
        if open_((q.x, q.y), r, tall): cur.append((q.x, q.y))
        else: (out.append(cur) if len(cur) > 1 else None); cur = []
    return out + ([cur] if len(cur) > 1 else [])
def athl(seed, hh): # أثل: مصدّ ريح طويل كثيف حول المزارع
    r = random.Random(seed); m = tube([(0, 0, -.1), (.05, .03, hh * .3), (.02, .06, hh * .62)], .12, 6, 'trunk', taper=lambda t: 1.3 - .7 * t, cap=False)
    for i in range(5): a = TAU * i / 5 + seed; q = hh * (.16 if i < 4 else .19); m.join(rock(q, seed * 7 + i, 1, 'leaf2' if i % 2 else 'leaf', .3, 1.55, 1.7), T(hh * .13 * cos(a) * (i < 4), hh * .13 * sin(a) * (i < 4), hh * (.5 + .07 * (i % 3)) if i < 4 else hh * .78))
    return m
def shih(seed): # نبت بري قصير بين المزارع
    r = random.Random(seed); m = Mesh()
    for i in range(6): a = TAU * i / 6 + r.uniform(-.3, .3); d = Vector((cos(a), sin(a), 0)); s_ = Vector((-sin(a), cos(a), 0)) * .035; l = r.uniform(.16, .3); m.add([d * .02 - s_, d * .02 + s_, d * r.uniform(.12, .22) + UP * l], [(0, 1, 2), (2, 1, 0)], 'crop4' if i % 3 else 'straw')
    return m
W.proto('athlA', athl(1, 3.4), .35); W.proto('athlB', athl(5, 2.8), .35); W.proto('shihA', shih(1), .6); W.proto('shihB', shih(4), .6); ATH = []
for q, L in enumerate(([(-53.6, -26), (-53.6, -7)], [(-43.6, -38.4), (-32.6, -38.4)], [(-29.0, -37), (-29.0, -26.4)], [(43.9, -36.8), (43.9, -31)], [(23.4, -37.6), (42.6, -37.6)], [(28.6, -31.0), (43, -31.0)], [(-42.6, 15.2), (-30, 15.2)], [(22, 30.6), (38, 30.6)], [(44.6, 9.6), (44.6, 17.4)], [(-30.6, 25.4), (-12, 25.4)], [(44.2, -7), (44.2, 5)], [(-18.8, -48), (-18.8, -37)], [(13, -47.4), (13, -38)], [(16.2, -31), (16.2, -21)])):
    for run in runs(L, 1.75, .55, 1.9): [(W.inst('athlA' if (q + j) % 2 else 'athlB', x + rnd.uniform(-.2, .2), y + rnd.uniform(-.2, .2), GZ - .02, rnd.uniform(0, 6), rnd.uniform(.85, 1.2), rnd.uniform(-1, 1)), ATH.append(Point(x, y).buffer(.6))) for j, (x, y) in enumerate(run)]
FOOT = unary_union([FOOT] + ATH)
SR = [(.15, -.03), (.11, .46), (.06, .53), (-.06, .53), (-.11, .46), (-.15, -.03)]; SQ = Mesh() # أسوار طين قصيرة، وسواقٍ صغيرة تأخذ من المجرى إلى الحقول
for L in ([(-44.4, -38), (-44.4, -16)], [(-32, -39), (-43.6, -39)], [(-29.4, 6.6), (-29.4, 14.6), (-42.4, 14.6)], [(19, 17.4), (31, 17.4), (31, 8.6)], [(21.6, 21.8), (39, 21.8), (39, 30)], [(-31, 20.8), (-12, 20.8)], [(27, -19.2), (44, -19.2)], [(16.6, -20.6), (28.2, -20.6)], [(-19, -36.2), (-10.8, -36.2)], [(32, 5.6), (44, 5.6)]):
    for run in runs(L, 1.1, .3): SQ.join(sweep(SR, [(x + .04 * sin(y * 1.9), y + .04 * sin(x * 1.7), GZ) for x, y in run], 'mud2'))
for L in ([(-7.6, 20.6), (3.4, 20.6)], [(-10.4, -26), (-28, -26)], [(-7.4, -36.4), (12.4, -36.4)], [(-10.4, 6.2), (-29.6, 6.2)], [(16, 8.6), (32, 8.6)], [(31.6, 18.4), (45, 18.4)], [(-10.4, 14.6), (-14.6, 14.6)], [(-10.4, -8), (-14, -8)]):
    for run in runs(L, 1.2, .3):
        P_ = [(x, y, GZ) for x, y in run]; [SQ.join(sweep([(e + .07, -.02), (e + .05, .17), (e - .05, .17), (e - .07, -.02)], P_, 'mud')) for e in (-.24, .24)]; SQ.join(sweep([(.18, .1), (-.18, .1)], P_, 'teal'))
W.put('base', SQ, None, .5)
for i in range(46): # رقع رمل فاتح تكسر استواء اللون
    x, y = rnd.uniform(X0 + 3, X1 - 3), rnd.uniform(Y0 + 3, Y1 - 6); r_ = rnd.uniform(1.2, 3.4)
    if not open_((x, y), r_ * .62): continue
    f_ = lambda a: r_ * (1 + .35 * noise.noise(Vector((cos(a) * 1.6 + i, sin(a) * 1.6, i * .7)))); P_ = [(x + f_(a) * cos(a) * 1.25, y + f_(a) * sin(a)) for a in [TAU * j / 14 for j in range(14)]]
    if all(open_(q, .15) for q in P_): W.decal('base', Mesh().add([(x, y, GZ + .005)] + [(*q, GZ + .005) for q in P_], [(0, j + 1, (j + 1) % 14 + 1) for j in range(14)], 'sand'))
c_ = 0
for i in range(3000):
    if c_ > 330: break
    x, y = rnd.uniform(X0 + 2, X1 - 2), rnd.uniform(Y0 + 2, Y1 - 2)
    if open_((x, y), .3): W.inst('shihA' if i % 2 else 'shihB', x, y, GZ - .01, rnd.uniform(0, 6), rnd.uniform(.8, 1.7), rnd.uniform(-1, 1), 1); c_ += 1
def palms(L):
    for i, (x, y) in enumerate(L):
        if clear((x, y), .5, 2.1) and not canal.buffer(.3).contains(Point(x, y)) and slab.buffer(-1).contains(Point(x, y)): W.inst(('palmA', 'palmB', 'palmC')[i % 3], x, y, GZ - .02, i * 1.7, rnd.uniform(.92, 1.15), rnd.uniform(-1, 1)); W.put('base', lathe([(.55, 0), (.48, .11), (.36, .03)], 9, 'mud', cap=False), T(x, y, GZ), .6)
palms([(-10.7, y) for y in (-24, -16.2, -12.4, -9, -5.6, 7, 12, 17, 21.6)] + [(-7.1, y) for y in (-17, -13.2, -9.6, -5.4, 7.9, 12.6, 18.4)] + [(x, 5.6) for x in (9.6, 13.4, 17.4)] + [(x, 8.4) for x in (5.2, 9.6, 20.4, 26.6)] + [(-29, -22.5), (-28.8, -17.6), (-29, -11), (-27.6, -6.2), (-15.2, -23.6), (-13.2, -5.6), (9.8, -8.4), (9.4, -2.6), (13.2, -1.6), (18.8, -2.4), (4.6, -11.4), (29.6, -7.6), (29.6, 3.4), (3.2, 19.6), (14.8, 20.4), (-29.6, 8), (-28.6, 20.6), (-14.6, 8.4)])
palms([(-40.6 + 2.9 * a + .5 * (b % 2), 17 + 2.9 * b) for a in range(4) for b in range(6)] + [(-50.4 + 3 * a, -46.6 + 3 * b) for a in range(7) for b in range(3)] + [(x, 36.4) for x in range(-50, 52, 6)] + [(x, -47.4) for x in range(16, 52, 5)] + [(-53, y) for y in range(-6, 36, 6)] + [(-10.9, y) for y in range(-46, 38, 5)] + [(-7, y) for y in range(-45, 38, 6)] + [(x, 5.3) for x in range(30, 54, 5)] + [(x, 8.7) for x in range(32, 54, 6)] + [(x, -1.2) for x in range(-52, -31, 5)] + [(x, -4.4) for x in range(-50, -12, 6)]
  + [(17, -33), (19.4, -45), (32, -45.6), (2.6, -27), (-4.4, -27.6), (4.8, -25.4), (-26.4, -31), (-28, -24.6), (-14.6, -29), (43.4, -5), (36, 20.4), (32.6, 34.6), (22, 34.8), (11.6, 28.4), (-14, 29), (-20, 29), (-35, 35), (-26, 36.4), (-39, 4), (-34, -8), (-28, -11), (-34, -14)])
VIL = [(-37, 34.6, 4.2, 3.2, 2.6, .1), (-31.6, 35.6, 3.2, 3.0, 1.9, -.15), (34, -40, 4.4, 3.4, 2.4, .2), (40.6, 35, 3.8, 3.4, 2.8, -.1), (48.6, 32.4, 3.2, 4.2, 2.1, .1), (-50, -34, 3.6, 4.6, 2.5, 0), (-30, -44.4, 4.6, 3.2, 2.2, .12), (4, -28.6, 3.4, 3.0, 2.0, .3), (50.4, 26, 3.4, 3.2, 1.8, 0), (-49.6, 3, 3.2, 3.8, 2.2, 0)]
VJ = Journey(W, H[0], 0, dict(), 3); VJ.G = GZ; HOMES = [] # بيوت القرية: أشكال بيوت المنصات نفسها، بلا منصة
for q_, (x, y, w_, d_, h_, a_) in enumerate(VIL):
    M_ = T(x, y, 0, rz=a_); P_ = [tuple((M_ @ Vector((sx * w_ / 2, sy * d_ / 2, 0)))[:2]) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; o_ = Polygon(P_).buffer(.3)
    if LAND.low.distance(o_) < .4 or LAND.high.distance(o_) < .5 or canal.distance(o_) < .4: print('بيت متروك', x, y); continue
    VJ.s_ = 0; VJ.i = q_; VJ.on_bayt(P_, GZ + h_, h_, q_); HOMES.append(o_)
W.put('base', VJ.low, None, .5); FOOT = unary_union([FOOT] + HOMES)
for x, y, k in ((-2.6, -8.2, 1), (-2.2, -7.5, .8), (4.2, -2.1, 1.1), (4.9, -2.3, .85), (5.5, -1.9, 1), (-4.4, -2.2, 1.2), (-5.2, -2.5, .9), (-15, -19.6, 1), (-26.4, -9.2, 1.1)): W.inst('jar', x, y, GZ, x, k)
for i in range(46):
    x, y = rnd.uniform(-29, 29), rnd.uniform(-24, 24)
    if clear((x, y), .4) and not canal.buffer(.5).contains(Point(x, y)) and (8 < x < 30 and -9 < y < 5 or -28 < x < -11 and -24 < y < -4 or -7 < x < 4 and -20 < y < -4 or -7 < x < 12 and 8.4 < y < 21): W.inst('bush' if i % 3 else 'stone', x, y, GZ, i, rnd.uniform(.7, 1.3), rnd.uniform(-1, 1))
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
trail([(9, -22.6), (4.5, -19.4), (1.6, -18.2), (-1.2, -17.2), (-2.6, -13.4), (-3.1, -9.6), (-4.6, -5)], .6, 1); trail([(2.8, -9.4), (6, -8.2), (8.6, -5.6), (9.6, -1), (14, 1.6), (19.4, 1.4)], .62, 2); trail([(-12, -17.6), (-14.4, -15.6), (-14.2, -11), (-13.4, -6.6), (-17.6, -4.2), (-24, -4.6), (-30, -4)], .55, 3); trail([(3.4, 10.6), (3.6, 14), (3.4, 17.4), (8, 17), (11.4, 17.2)], .5, 4)
# طاولة الفخّار: العالم كله قطعة على دولابه
B = Mesh(); B.join(lathe([(.01, -9.4), (72, -9.4), (74.4, -8.2), (74.4, -6.6), (73.2, -5.7), (70.6, -5.42), (52, -5.42), (51.8, -5.36), (.01, -5.36)], 120, 'wheel', cap=False)); B.join(dolab(-5.42, 52, 71.4)); W.put('base', B, T(0, YC, 0), .06)
if __name__ == '__main__': W.run()
