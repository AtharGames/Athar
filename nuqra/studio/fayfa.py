"""نُقرة | العالم الرابع: جبال فيفا. python3 studio/fayfa.py  (QUICK=1 للتجربة، ONLY=h1,base لإعادة خبز جزء)
الواقع: المدرّجات الخضراء بجدرانها الحجرية، والحصون الأسطوانية وخطوط المرو البيضاء عليها، والبن، والسحاب تحت القمم، والتلفريك الذي يحمل البضائع.
والتقدير: توزيعها على جزر في بحر سحاب، والسحاب الذي يحمل الكرة، والجبل الذي يلف، وكل ما بداخل الفنجان."""
import collections, sys; sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.')
from land import *; from rihla_art import *
W = World('fayfa'); H = [Hole(h) for h in W.D['holes']]; GZ = -.46; rnd = random.Random(44); ID = {h.h['id']: i for i, h in enumerate(H)}; CL = -1.9 # مستوى السحاب
def commit(k, dens=1.7):
    i = ID[k]; h = H[i]; h.open(); W.put(f'h{i + 1}', h.fix, h.M, dens); W.decal(f'h{i + 1}', h.dec, h.M); [W.mover(i, h.k0 + j, m) for j, m in enumerate(h.mv) if m.f]
def bbox(P): return min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P)
def ring_(r0, r1, z, mat, n=36, x=0, y=0): return lambda m: m.join(lathe([(r0, z), (r1, z)], n, mat, cap=False), T(x, y, 0))

# ============ قطع العالم: حصن، وفانوس، وشجيرة بن، وسحابة ============
def window(m, M, w=.13, h=.2, lit=True): m.join(box(-w / 2 - .035, -.022, -.035, w / 2 + .035, .03, h + .035, 'quartz'), M); m.join(box(-w / 2, -.034, 0, w / 2, .03, h, 'glow' if lit else 'dark'), M)
def husn(r=1.0, h=2.6, seed=0, tiers=2, door=True, n=20):
    """حصن فيفا: أسطوانة حجر تضيق إلى أعلى، وخطوط مرو أبيض، ونوافذ صغيرة مضاءة"""
    rn = random.Random(seed); m = Mesh(); z = 0
    for t in range(tiers):
        hh = h * (.62 if t == 0 and tiers > 1 else .38 if tiers > 1 else 1); r0, r1 = r * (1 - .2 * t), r * (.93 - .2 * t); m.join(lathe([(r0 * 1.04, z - .5 if t == 0 else z - .04), (r0, z + .12), (r1, z + hh - .16), (r1 * 1.07, z + hh - .12), (r1 * 1.07, z + hh + .07), (r1 * .9, z + hh + .07), (r1 * .88, z + hh - .02), (.004, z + hh - .03)], n, 'house' if (seed + t) % 3 else 'house2', cap=False))
        for q in ((.52, .60), (.985, 1.02)) if t == 0 else ((.4, .5), (.98, 1.03)): rr = lerp(r0, r1, q[0]) + .012; m.join(lathe([(rr, z + hh * q[0]), (rr + .012, z + hh * (q[0] + q[1]) / 2), (rr - .004, z + hh * q[1])], n, 'quartz', cap=False)) if q[0] < .9 else None
        k = 5 - t
        for i in range(k): # النوافذ كلها تحت الشريط الأبيض وعلى ارتفاعين: كانت فوقه، فتُقرأ من بعيد عينين وابتسامة
            a = TAU * i / k + seed * 1.3 + t; u = (.27 if i % 2 else .4) if t == 0 else .25; zz = z + hh * u; rr = lerp(r0, r1, u) + .004
            if door and t == 0 and abs((a + pi / 2 + pi) % TAU - pi) < .42: continue # مكان الباب
            window(m, T(rr * cos(a), rr * sin(a), zz, rz=a + pi / 2), lit=rn.random() > .22)
        z += hh
    if door: m.join(box(-.2, -r * 1.05, -.02, .2, -r * .8, .62, 'wood')); [m.join(box(x - .03, -r * 1.07, -.02, x + .03, -r * .8, .68, 'quartz')) for x in (-.22, .22)]; m.join(box(-.25, -r * 1.07, .62, .25, -r * .8, .7, 'quartz'))
    return m
def lantern_body(s=1.0): # فانوس سداسي: زجاج مضيء وإطار ذهبي
    m = lathe([(.05, 0), (.14, .0), (.15, .035)], 6, 'gold'); m.join(lathe([(.115, .035), (.135, .2), (.1, .34)], 6, 'lamp', cap=False)); m.join(lathe([(.15, .33), (.17, .36), (.06, .47), (.02, .5), (.02, .56)], 6, 'gold')); [m.join(tube([(.152 * cos(a), .152 * sin(a), .03), (.138 * cos(a), .138 * sin(a), .345)], .015, 3, 'gold', cap=False)) for a in [TAU * i / 6 for i in range(6)]]; q = Mesh(); q.join(m, Matrix.Diagonal((s, s, s, 1))); return q
LAMPS = []
def lantern(hid, x, y, z0=0, h_=1.5, dx=.38, dy=0, pw=24, post=True):
    """عمود خشب وفانوس معلّق، ونوره مخبوز على المسار. بإحداثيات الحفرة"""
    hh = H[ID[hid]]; m = Mesh(); a = math.atan2(dy, dx)
    if post: m.join(tube([(x, y, z0 - .7), (x, y, z0 + h_)], .05, 7, 'wood')); m.join(tube([(x, y, z0 + h_ - .04), (x + dx * 1.1, y + dy * 1.1, z0 + h_ + .02)], .032, 6, 'wood')); m.join(tube([(x, y, z0 + h_ - .36), (x + dx * .62, y + dy * .62, z0 + h_ - .02)], .022, 5, 'wood'))
    m.join(tube([(x + dx, y + dy, z0 + h_), (x + dx, y + dy, z0 + h_ - .1)], .01, 4, 'rope')); m.join(lantern_body(.9), T(x + dx, y + dy, z0 + h_ - .6)); m.m = [k + '~' for k in m.m]; hh.fix.join(m); # بلا ظل، فلا تقع لطخة على الملعب
    LAMPS.append((hid, x + dx * 1.25, y + dy * 1.25, z0 + h_ - .62, pw))
def puffs(m, x, y, z, r, seed, k=7, flat=.62, mat='cloud'): # كتلة سحاب من كرات متداخلة
    rn = random.Random(seed)
    for i in range(k): a = TAU * i / k + rn.uniform(-.3, .3); q = r * rn.uniform(.45, .8); s = r * rn.uniform(.42, .62); m.join(rock(s, seed + i, 2, mat, .07, flat), T(x + q * cos(a), y + q * sin(a), z + rn.uniform(-.05, .1) * r))
    m.join(rock(r * .72, seed + 50, 2, mat, .06, flat), T(x, y, z + r * .16))
def dallah(s): # دلة قهوة
    m = lathe([(.42, 0), (.46, .06), (.4, .16), (.5, .5), (.52, .72), (.36, 1.02), (.2, 1.2), (.19, 1.3), (.3, 1.5), (.33, 1.56), (.27, 1.6), (.2, 1.74), (.08, 1.84), (.05, 1.96), (.09, 2.02), (.03, 2.12), (.003, 2.16)], 24, 'gold', cap=False); m.join(tube([(.34, 0, 1.02), (.62, 0, 1.14), (.86, 0, 1.44), (1.04, 0, 1.5)], .1, 8, 'gold', taper=lambda t: 1.35 - .8 * t)); m.join(tube([(-.28, 0, 1.46), (-.7, 0, 1.4), (-.78, 0, 1.0), (-.66, 0, .62), (-.48, 0, .52)], .055, 7, 'gold')); m.join(lathe([(.505, .6), (.53, .64), (.505, .68)], 24, 'red', cap=False)); m.join(lathe([(.21, 1.2), (.235, 1.24), (.21, 1.28)], 24, 'teal', cap=False)); q = Mesh(); q.join(m, Matrix.Diagonal((s, s, s, 1))); return q
def drystone(m, poly, z0, z1, seed, top='lane', mat='terr', off=.0, holes=()): # جدار حجر جاف بارز قليلًا وسطحه لوح
    m.join(prism([p[:2] for p in ccw([q[:2] for q in poly])], z0, z1, mat, top, holes))

# ١) المدرّجات: جدران حجر، ومطالع خشب تنزاح
h = H[ID['madraj']]; h.lanes().rims().tee(); Q = Mesh()
for i, a in enumerate(h.arts(t='patch', skin='matla')):
    g = a['g']; P = a['P']; m = h.mv[g]; z0 = g * .5; h.deck(a, top='wood2', side='wood', base=z0 + .004); mid = a['mid']
    for q in range(1, len(P) - 1): # عوارض تمسك الكرة بالعين لا باللمس
        L_, R_ = Vector(P[q][0]), Vector(P[q][-1]); m.join(tube([tuple(L_ + Vector((0, 0, -.012))), tuple(R_ + Vector((0, 0, -.012)))], .02, 5, 'wood')) if q % 2 else None
    for s_ in (0, -1): m.join(tube([tuple(Vector(r[s_]) + Vector((0, 0, .012))) for r in P], .03, 6, 'teal'))
for y, z in ((2.7, .5), (5.4, 1.0), (8.1, 1.5)): h.dec.join(sweep([(-.04, .003), (-.12, .003)], [(2.13, y, z), (-2.13, y, z)], 'quartz'))
rn = random.Random(2)
for y, z in ((2.7, 0), (5.4, .5), (8.1, 1.0)): # حجارة وجه الدرجة
    for r_ in range(3):
        b_ = 1.57 if y < 3 else 2.12; x = .02 - b_ + (r_ % 2) * .14
        while x < b_ - .07: w = rn.uniform(.26, .42); Q.join(box(x, y - .022 - rn.uniform(0, .02), z + r_ * .155 + .01, min(b_, x + w - .02), y + .02, z + (r_ + 1) * .155 - .006, 'terr' if rn.random() > .3 else 'terr2')); x += w
h.fix.join(Q); lantern('madraj', -1.98, .8, dx=.4); lantern('madraj', 2.53, 4.0, .5, dx=-.4); lantern('madraj', -2.53, 9.6, 1.5, dx=.42, pw=30); commit('madraj', 1.7)

# ٢) سلّة التلفريك: سلة خوص على حبل بين جبلين
h = H[ID['sallah']]; h.lanes().rims().tee(); [h.deck(a) for a in h.arts(t='patch', skin='track')]; Q = Mesh(); a = h.arts(t='floor', skin='sallah')[0]; m = h.mv[a['g']]; x0, y0, x1, y1 = bbox(a['pts']); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
m.join(lathe([(.56, -.1), (.6, -.05), (.6, .0), (.004, .0)], 20, 'wood2', cap=False), T(cx, cy, 0));
for k in range(4): m.join(tube([(cx + (.57 + .02 * k) * cos(t), cy + (.57 + .02 * k) * sin(t), .045 + k * .085) for t in [math.radians(-58 + 296 * i / 18) for i in range(19)]], .044, 5, 'rope' if k % 2 else 'wood2'))
m.join(tube([(cx + .65 * cos(t), cy + .65 * sin(t), .37) for t in [math.radians(-58 + 296 * i / 18) for i in range(19)]], .035, 6, 'red'))
for t in (-50, 40, 140, 230): t = math.radians(t); m.join(tube([(cx + .64 * cos(t), cy + .64 * sin(t), .36), (cx + .1 * cos(t), cy + .1 * sin(t), 2.3)], .016, 5, 'rope'))
m.join(lathe([(.03, 2.28), (.1, 2.34), (.1, 2.44), (.03, 2.5)], 10, 'gold'), T(cx, cy, 0)); m.join(tube([(cx, cy, 2.46), (cx, cy, 2.92)], .025, 6, 'metal')); [m.join(lathe([(.03, -.03), (.13, -.03), (.1, 0), (.13, .03), (.03, .03)], 14, 'metal'), T(cx, cy + d, 3.02, ry=pi / 2)) for d in (-.12, .12)]; m.join(box(cx - .05, cy - .2, 2.86, cx + .05, cy + .2, 2.98, 'red'))
CZ = lambda y: 2.92 + (y - cy) / 5.1
Q.join(tube([(0, y, CZ(y)) for y in (1.9, 4, 6, 8, 9.6)], .022, 6, 'metal'))
for y, zg in ((1.9, GZ), (9.6, 1 + GZ)): # أعمدة الحبل خارج المسار
    for s_ in (-1, 1): Q.join(tube([(s_ * 2.06, y, zg), (s_ * 1.0, y, CZ(y) - .08)], .075, 7, 'wood'))
    Q.join(tube([(-1.16, y, CZ(y) - .06), (1.16, y, CZ(y) - .06)], .07, 7, 'wood2')); Q.join(lathe([(.03, -.05), (.17, -.05), (.13, 0), (.17, .05), (.03, .05)], 14, 'metal'), T(0, y, CZ(y) + .06, ry=pi / 2)); Q.join(tube([(-1.1, y, CZ(y) - .1), (-1.1, y, CZ(y) - .24)], .01, 4, 'rope')); Q.join(lantern_body(.8), T(-1.1, y, CZ(y) - .7))
    LAMPS.append(('sallah', -1.0, y, CZ(y) - .7, 34))
a = h.arts(t='wall', skin='siyaj')[0]; m = h.mv[a['g']]; p, q = Vector(a['pts'][0]), Vector(a['pts'][-1]); z = p.z; m.join(box(p.x, p.y - .1, z, q.x, q.y + .1, z + .16, 'terr2')); n = 7
for k in range(n): x = lerp(p.x + .1, q.x - .1, k / (n - 1)); m.join(rock(.145, k + 3, 2, 'leaf' if k % 2 else 'leaf2', .2, .9), T(x, p.y, z + .22)); [m.join(rock(.035, k * 3 + j, 1, 'bloom' if (k + j) % 2 else 'bloom2', .1, 1), T(x + .09 * cos(j * 2.2 + k), p.y + .09 * sin(j * 2.2 + k), z + .31 + .02 * j)) for j in range(3)]
h.dec.join(lathe([(1.3, .003), (1.24, .003)], 40, 'inlay', cap=False), T(.1, 11, 1)); h.fix.join(Q); lantern('sallah', -1.9, -.3, dx=.36); lantern('sallah', 2.3, 11.8, 1, dx=-.4, pw=30); lantern('sallah', -4.7, 5.6, .5, dx=.44); commit('sallah', 1.6)

# ٣) فنجان القهوة: فنجان عملاق مائل، ودلة تصب، وداخله بحيرة قهوة
h = H[ID['finjan']]; h.lanes(('lane',), tags=('yard',)).tee(); h.rims(skins=('wall',)); [h.deck(a) for a in h.arts(t='patch', skin='track')]; Q = Mesh()
def cup(r, hh, n=30): # فنجان عربي بلا عروة: خزف أبيض، وشريط أحمر، ومثلثات زرقاء
    m = lathe([(r * .36, -.02), (r * .42, .02), (r * .42, .08), (r * .5, .14), (r * .8, hh * .5), (r * .985, hh * .93), (r, hh), (r * .955, hh + .012), (r * .925, hh - .01), (r * .74, hh * .52), (r * .44, .2), (.004, .17)], n, 'porcelain', cap=False)
    for q0, q1, mt in ((.80, .885, 'red'), (.915, .945, 'gold'), (.30, .335, 'rim')): f = lambda q: (lerp(r * .8, r * .985, (q - .5) / .43) if q > .5 else lerp(r * .5, r * .8, q / .5)) + .012; m.join(lathe([(f(q0), hh * q0), (f((q0 + q1) / 2) + .006, hh * (q0 + q1) / 2), (f(q1), hh * q1)], n, mt, cap=False))
    for k in range(26): a = TAU * k / 26; w_ = pi / 26; f = lambda q: (lerp(r * .8, r * .985, (q - .5) / .43) if q > .5 else lerp(r * .5, r * .8, q / .5)) + .014; m.add([(f(.52) * cos(a - w_), f(.52) * sin(a - w_), hh * .52), (f(.52) * cos(a + w_), f(.52) * sin(a + w_), hh * .52), (f(.68) * cos(a), f(.68) * sin(a), hh * .68)], [(0, 1, 2)], 'teal') # شريط مثلثات متصل: كانت عشرة كبيرة فيظهر منها اثنان فوق القهوة كعينين
    return m
CP = cup(1.5, 1.9); M_ = T(0, 5.62, 1.2) @ Matrix.Rotation(math.radians(84), 4, 'X') @ T(0, 0, -1.9); Q.join(CP, M_); Q.join(lathe([(1.33, 1.5), (.004, 1.5)], 28, 'qahwa', cap=False), M_); Q.join(lathe([(.62, 1.515), (.5, 1.515)], 24, 'foam', cap=False), M_); Q.join(lathe([(1.02, 1.515), (.94, 1.515)], 26, 'foam', cap=False), M_)
D_ = dallah(1.25); Q.join(D_, T(-2.95, 6.5, GZ, rz=.15)); [Q.join(cup(.3, .36, 14), T(x, y, GZ, rz=k)) for k, (x, y) in enumerate(((-2.3, 4.6), (-2.9, 4.3), (-2.4, 3.9)))]
rf = h.arts(t='floor', tag='sath')[0]; h.slab(rf, 'lane', 'terr', .16); x0, y0, x1, y1 = bbox(rf['pts']); Q.join(prism([(x0 - .16, y0 - .16), (x1 + .16, y0 - .16), (x1 + .16, y1 + .16), (x0 - .16, y1 + .16)], GZ, 1.24, 'terr', 'terr2')); [window(Q, T(x, y0 - .165, .3), .18, .3) for x in (-1.5, 1.5)]
h.fix.join(Q); lantern('finjan', -1.9, .6, dx=.38); lantern('finjan', 1.95, 4.2, dx=-.36); lantern('finjan', -2.65, 11.8, 1.4, dx=.42, pw=30); lantern('finjan', 4.75, 7.2, 1.0, dx=-.42)
J = Hole(W.D['holes'][ID['finjan']]); X = 60; Y = 4; I = Mesh(); sh = J.arts(t='floor', skin='finjan')[0]; J.slab(sh, 'foam', 'porcelain', .2); [J.deck(a, top='qahwa', edge='') for a in J.arts(t='patch', skin='qahwa')]; [J.slab(a, 'qahwa', 'qahwa', .05) for a in J.arts(t='floor', skin='qahwa')]
bw = J.arts(t='patch', skin='qahwa')[0]['P']; N_ = len(bw) - 1; V_ = len(bw[0]) - 1
def onbowl(u, v): u = (u % 1) * N_; i = int(u); f = u - i; v = max(0, min(.999, v)) * V_; j = int(v); g = v - j; q = [Vector(bw[a][b]) for a, b in ((i, j), ((i + 1) % (N_ + 1), j), ((i + 1) % (N_ + 1), j + 1), (i, j + 1))]; return q[0].lerp(q[1], f).lerp(q[3].lerp(q[2], f), g)
for s_ in range(3): # دوامة الرغوة
    L_ = []; k = 26
    for i in range(k + 1): t = i / k; u = s_ / 3 + t * .85; w = .035 * sin(pi * min(1, t * 1.05 + .02)) ; L_.append((onbowl(u, t * .97 - w * 1.5), onbowl(u, t * .97 + w * 1.5)))
    J.dec.add([tuple(p + Vector((0, 0, .008))) for r in L_ for p in r], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], 'foam')
for a in J.arts(t='wall', skin='wall'):
    if a['pts'][0][0] > 30: J.fix.join(sweep(rim(.42, .16, .2), a['pts'], 'gold', closed=a['closed']))
J.dec.join(lathe([(2.62, 1.003), (2.56, 1.003)], 48, 'gold', cap=False), T(X, Y, 0)); J.fix.join(lathe([(.52, .0), (.52, -.5), (.004, -.5)], 26, 'dark', cap=False), T(X, Y, .0)); J.fix.join(lathe([(.56, .012), (.5, .03), (.47, .012)], 28, 'gold', cap=False), T(X, Y, 0))
wl = [(3.66, .6), (3.95, 1.4), (4.7, 2.6), (5.5, 4.2), (6.1, 6.0), (6.4, 7.6), (6.6, 8.4), (7.0, 8.4), (7.0, .4)]; I.join(lathe([(r, z) for r, z in wl], 44, 'porcelain', cap=False), T(X, Y, 0)) # جدار الفنجان من الداخل
for z0, z1, mt in ((5.7, 6.5, 'red'), (6.75, 6.95, 'gold'), (2.0, 2.16, 'rim')):
    f = lambda z: next(lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1])) for a, b in zip(wl, wl[1:]) if a[1] <= z <= b[1] + 1e-6) - .02; I.join(lathe([(f(z1), z1), (f(z0), z0)], 44, mt, cap=False), T(X, Y, 0))
for k in range(14):
    a = TAU * k / 14; f = lambda z: next(lerp(p[0], q[0], (z - p[1]) / (q[1] - p[1])) for p, q in zip(wl, wl[1:]) if p[1] <= z <= q[1] + 1e-6) - .03; w = .16; I.add([(X + f(3.0) * cos(a - w), Y + f(3.0) * sin(a - w), 3.0), (X + f(3.0) * cos(a + w), Y + f(3.0) * sin(a + w), 3.0), (X + f(4.9) * cos(a), Y + f(4.9) * sin(a), 4.9)], [(2, 1, 0)], 'teal' if k % 2 else 'rim')
for a in J.arts(t='post', skin='hayl'): m = h.mv[a['g']]; m.join(lathe([(.03, -.02), (.15, .06), (.19, .2), (.13, .33), (.02, .4)], 9, 'leaf3', cap=False), T(a['x'], a['y'], 1.0)); [m.join(tube([(a['x'] + r_ * cos(t), a['y'] + r_ * sin(t), 1 + z) for r_, z in ((.06, .0), (.16, .07), (.2, .2), (.14, .34), (.03, .4))], .014, 4, 'leaf')) for t in [TAU * i / 6 for i in range(6)]]
nm = f"h{ID['finjan'] + 1}in"; W.put(nm, I, h.M, .7); W.put(nm, J.fix, h.M, 2); W.decal(nm, J.dec, h.M); [W.lamps.append(area(tuple(h.M @ Vector(p)), tuple(h.M @ Vector(q)), s_, c_, w_)) for p, q, s_, c_, w_ in (((X - 2, Y - 3, 8.2), (X, Y, .5), 3, '#FFDCA8', 900), ((X + 3.6, Y + 3, 5.4), (X, Y, .6), 1.5, '#FFB066', 260))]
def near(m): # ما بداخل الفنجان له ملفه
    n = Mesh(); mp = {}
    for i, f in enumerate(m.f):
        if m.v[f[0]][0] > 30: continue
        t = []
        for v in f:
            if v not in mp: mp[v] = len(n.v); n.v.append(m.v[v])
            t.append(mp[v])
        n.f.append(tuple(t)); n.m.append(m.m[i]); n.p.append(m.p[i] if i < len(m.p) else 0)
    return n
h.fix = near(h.fix); h.dec = near(h.dec); commit('finjan', 1.6)

# ٤) خلية النحل: شمع ذهبي وعسل يلمع
h = H[ID['khaliyah']]; h.lanes().rims().tee(); Q = Mesh()
for a in h.arts(t='floor', skin='shama') + h.arts(t='floor', skin='asal'):
    hon = a['skin'] == 'asal'; P = a['pts']; c = Vector((sum(p[0] for p in P) / 6, sum(p[1] for p in P) / 6, 0)); Q.join(prism([p[:2] for p in ccw(P)], -.12, 0 if not hon else -.02, 'wax', 'wax2' if not hon else 'honey'))
    if hon: Q.join(prism([(lerp(p[0], c.x, .05), lerp(p[1], c.y, .05)) for p in ccw(P)], -.05, .004, 'honey', 'honey')); [h.dec.join(lathe([(.09 + .05 * k, .008), (.06 + .05 * k, .008)], 12, 'wax2', cap=False), T(c.x + .5 * cos(k * 2.1 + 1), c.y + .45 * sin(k * 2.1 + 1), 0)) for k in range(3)]
    else: h.dec.join(sweep([(.03, .004), (-.03, .004)], [(lerp(p[0], c.x, .3), lerp(p[1], c.y, .3), 0) for p in P], 'honey', closed=True))
U = unary_union([Polygon(ccw([p[:2] for p in a['pts']])).buffer(.01) for a in h.arts(t='floor', skin='shama') + h.arts(t='floor', skin='asal')]).buffer(.2, join_style=2); [Q.join(prism(ex, GZ, -.1, 'terr', 'terr2')) for ex, ho in rings(U)]
for a in h.arts(t='wall', skin='hexwall'): Q.join(sweep(rim(.42, .15, .1), a['pts'], 'wax', closed=a['closed'])); [cap_end(Q, *a['pts'][i], .42, .075, 'wax', .1) for i in (0, -1) if not a['closed']]
for a in h.arts(t='wall', skin='shamabab'):
    m = h.mv[a['g']]; p, q = Vector(a['pts'][0]), Vector(a['pts'][-1]); d = (q - p); L_ = d.length; M_ = T(p.x, p.y, 0, rz=math.atan2(d.y, d.x)); m.join(box(.012, -.06, -.02, L_ - .012, .06, .34, 'honey'), M_); m.join(box(.012, -.068, .3, L_ - .012, .068, .37, 'red'), M_); [m.join(lathe([(.05, 0), (.03, .014)], 6, 'wax2', cap=False), M_ @ T(L_ * (k + .5) / 3, s_ * .06, .16, rx=-s_ * pi / 2)) for k in range(3) for s_ in (-1, 1)]; h.dec.join(sweep([(.08, .004), (-.08, .004)], [tuple(p), tuple(q)], 'cup'))
for k, (x, y, rz) in enumerate(((-2.9, 1.0, .3), (2.9, .6, -.4), (3.3, 10.4, .9))): # خلايا بلدية: جذوع مجوفة مرصوصة
    for i, (dx, dz) in enumerate(((-.3, 0), (.3, 0), (0, .5))): M_ = T(x, y, GZ, rz=rz) @ T(dx, 0, .28 + dz, rx=pi / 2); Q.join(lathe([(.004, -.5), (.22, -.5), (.29, -.48), (.29, .48), (.22, .5), (.004, .5)], 12, 'wood2' if i % 2 else 'wood', cap=False), M_); Q.join(lathe([(.09, .505), (.004, .51)], 8, 'dark', cap=False), M_); [Q.join(lathe([(.3, z - .03), (.31, z), (.3, z + .03)], 12, 'rope', cap=False), M_) for z in (-.3, .3)]
h.fix.join(Q); lantern('khaliyah', -1.75, .3, dx=.36); lantern('khaliyah', -2.35, 11.8, dx=.44, pw=30); lantern('khaliyah', 3.75, 3.4, dx=-.7, h_=1.9, pw=36); lantern('khaliyah', -3.75, 7.6, dx=.7, h_=1.9, pw=36); commit('khaliyah', 1.5)

# ٥) الغيوم: سحابتان تحملان الكرة
h = H[ID['ghuyum']]; h.lanes().rims().tee(); [h.deck(a) for a in h.arts(t='patch', skin='track')]; Q = Mesh()
for i, a in enumerate(h.arts(t='floor', skin='sahab')):
    m = h.mv[a['g']]; m.noao = 1; P = a['pts']; cx, cy = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P); m.join(lathe([(1.2, -.03), (1.18, .012), (1.14, .02), (1.02, -.02), (.86, -.055), (.72, -.07), (.4, -.07), (.004, -.07)], 36, 'cloud', cap=False), T(cx, cy, 0)); rn = random.Random(i + 5)
    puff = lambda x, y, z, r, k, c: m.join(lathe([(.004 if j in (0, 8) else r * sin(pi * j / 8), -k * cos(pi * j / 8)) for j in range(9)], 18, c, cap=False), T(x, y, z)) # كرة ناعمة مفلطحة
    for k in range(9): t = TAU * k / 9 + i; q = rn.uniform(.38, .5); puff(cx + 1.02 * cos(t), cy + 1.02 * sin(t), -.3, q, .3, 'cloud')
    for k in range(6): t = TAU * k / 6 + .3; puff(cx + .6 * cos(t), cy + .6 * sin(t), -.52, .5, .3, 'cloud2')
    m.join(lathe([(.74, -.0655), (.68, -.0655)], 36, 'cloud2', cap=False), T(cx, cy, 0)); m.join(lathe([(1.1, .012), (1.06, -.002)], 36, 'cloud2', cap=False), T(cx, cy, .004))
h.fix.join(Q); lantern('ghuyum', 1.95, .2, dx=-.38); lantern('ghuyum', 2.35, 8.6, 1.6, dx=-.42, pw=30); lantern('ghuyum', -3.35, 7.6, 1.3, dx=-.44); lantern('ghuyum', -2.3, 11.4, 1.6, dx=.42); commit('ghuyum', 1.6)

# ٦) درب الفوانيس: ثلاثة فوانيس كبيرة تتأرجح
h = H[ID['fawanis']]; h.lanes().rims().tee(); [h.deck(a) for a in h.arts(t='patch', skin='track')]; [h.deck(a, edge='x') for a in h.arts(t='patch', skin='ridge')]; Q = Mesh()
def span(m, x0, y0, x1, y1, g=False): # ألواح جسر وحبلان
    n = round((y1 - y0) / .28); [m.join(box(x0 - .03, lerp(y0, y1, k / n) + .012, -.07, x1 + .03, lerp(y0, y1, (k + 1) / n) - .012, 0, 'wood2' if k % 4 else 'wood')) for k in range(n)]; [m.join(tube([(x, y0 + .02, -.12), (x, y1 - .02, -.12)], .055, 6, 'wood')) for x in (x0 + .16, x1 - .16)]; [m.join(box(x - .035, y0, -.005, x + .035, y1, .006, 'teal' if g else 'red')) for x in (x0 + .02, x1 - .02)]
for a in h.arts(t='floor', skin='jisr'): x0, y0, x1, y1 = bbox(a['pts']); span(h.fix if a['g'] < 0 else h.mv[a['g']], x0, y0, x1, y1, a['g'] >= 0)
for a in h.arts(t='post', skin='fanous'):
    m = h.mv[a['g']]; x_, y = a['x'], a['y']; wd, zt_ = (2.0, 3.6) if x_ < 1 else (1.02, 3.0); b_ = lathe([(.1, .05), (.25, .05), (.28, .1), (.26, .13)], 8, 'gold'); b_.join(lathe([(.225, .12), (.255, .34), (.2, .56)], 8, 'lamp', cap=False)); b_.join(lathe([(.27, .55), (.31, .6), (.2, .7), (.09, .8), (.05, .9), (.05, .98)], 8, 'gold')); [b_.join(tube([(.26 * cos(t), .26 * sin(t), .11), (.285 * cos(t), .285 * sin(t), .34), (.235 * cos(t), .235 * sin(t), .57)], .018, 4, 'gold')) for t in [TAU * i / 8 for i in range(8)]]; b_.join(tube([(.05 * cos(t), 0, 1.04 + .07 * sin(t)) for t in [TAU * i / 8 for i in range(9)]], .016, 4, 'gold')); m.join(b_, T(x_, y, 0) @ Matrix.Diagonal((1.2, 1.2, 1.12, 1)))
    for s_ in (-1, 1): Q.join(tube([(x_ + s_ * wd, y, -2.6), (x_ + s_ * (wd - .22), y, zt_ + .02)], .075, 7, 'wood'));
    Q.join(tube([(x_ - wd, y, zt_), (x_ + wd, y, zt_)], .075, 7, 'wood2')); [Q.join(tube([(x_ + s_ * (wd - .2), y, zt_ - .7), (x_ + s_ * (wd - .75), y, zt_ - .02)], .045, 6, 'wood')) for s_ in (-1, 1)]; h.dec.join(sweep([(.03, .008), (-.03, .008)], [(-.64, y, 0), (.64, y, 0)], 'inlay')) if False else None
    LAMPS.append(('fawanis', x_, y, 1.5, 30))
h.fix.join(Q); lantern('fawanis', -1.95, .2, dx=.38); lantern('fawanis', -2.15, 11.4, dx=.42, pw=30); lantern('fawanis', 6.4, 5.4, 0, dx=-.44); commit('fawanis', 1.5)

# ٧) الحصن: برج حجر كبير ودرب يلتف حوله
h = H[ID['hisn']]; h.lanes(('lane',), tags=('start',)).rims().tee()
for k_, a in enumerate(h.arts(t='patch', skin='track')): a['P'] = [[(p[0], p[1], p[2] + .003 + .001 * k_) for p in r] for r in a['P']]; h.deck(a, th=.3, side='terr') # يعلو شعرة عن البداية فلا يتطابق السطحان
Q = Mesh(); X, Y = 0, 6.6
Q.join(lathe([(1.86, GZ - .4), (1.8, .3), (1.78, 1.9), (1.86, 1.98), (1.86, 2.1)], 36, 'house', cap=False), T(X, Y, 0)); [Q.join(lathe([(1.8 + .004, z0), (1.816, (z0 + z1) / 2), (1.795, z1)], 36, 'quartz', cap=False), T(X, Y, 0)) for z0, z1 in ((1.18, 1.27), (1.72, 1.8))]
sa = h.arts(t='floor', skin='sath')[0]; h.slab(sa, 'lane', 'terr2', .1); Q.join(lathe([(1.86, 2.1), (1.72, 2.1)], 36, 'terr2', cap=False), T(X, Y, 0))
for k, (g, z) in enumerate(((20, .1), (70, 1.36), (110, .3), (150, .5), (190, .7), (215, 1.36), (330, 1.36), (300, 1.36), (240, .55), (200, .35))): a_ = math.radians(g); window(Q, T(X + 1.785 * cos(a_), Y + 1.785 * sin(a_), z, rz=a_ + pi / 2), .17, .27)
for s_ in (-1, 1): Q.join(box(s_ * .47 - .06, Y - 1.95, 0, s_ * .47 + .06, Y - 1.72, .78, 'quartz')) # باب الحصن
Q.join(tube([(.47 * cos(t), Y - 1.84, .74 + .3 * sin(t)) for t in [pi * i / 10 for i in range(11)]], .07, 7, 'quartz')); Q.join(box(-.42, Y - 1.8, 0, .42, Y - 1.74, .95, 'dark')); h.dec.join(sweep([(.05, .003), (-.05, .003)], [(-.4, 4.6, 0), (.4, 4.6, 0)], 'gold')) if False else None
for a in h.arts(t='wall', skin='babh'): # باب الحصن: ألواح خشب بمسامير، ينزل في الأرض
    m = h.mv[a['g']]; y = a['pts'][0][1]
    for j in range(5): xa = X - .43 + .172 * j; m.join(box(xa + .006, y - .035, 0, xa + .166, y + .035, .52 + .05 * (1 - abs(j - 2) / 2), 'wood2' if j % 2 else 'wood'))
    for zz in (.12, .4): m.join(box(X - .43, y - .052, zz, X + .43, y + .04, zz + .06, 'gold')); [m.join(lathe([(.022, 0), (.02, .012), (.004, .02)], 7, 'dark', cap=False), T(X - .344 + .172 * j, y - .05, zz + .03, rx=pi / 2)) for j in range(5)]
for a in h.arts(t='patch', skin='jisr'): h.planks(a, 'wood2', None, .22, .06, .02); P = a['P']; [h.mv[a['g']].join(tube([tuple(Vector(r[s_]) + Vector((0, 0, .015))) for r in P], .03, 5, 'teal')) for s_ in (0, -1)]
for g in (6, 124, 178): a_ = math.radians(g); Q.join(tube([(X + 3.02 * cos(a_), Y + 3.02 * sin(a_), GZ - .6), (X + 3.02 * cos(a_), Y + 3.02 * sin(a_), (.76 if g < 20 else 1.2 if g < 150 else 1.6) - .28)], .1, 7, 'terr'))
h.fix.join(Q)
for g, z in ((-20, .5), (44, .76), (140, 1.4), (200, 1.6)): a_ = math.radians(g); lantern('hisn', X + 3.42 * cos(a_), Y + 3.42 * sin(a_), z, 1.4, -.46 * cos(a_), -.46 * sin(a_), 22)
lantern('hisn', -1.95, .4, dx=.38); lantern('hisn', X - .9, Y + 1.98, 2.2, 1.3, .3, -.42, 26); commit('hisn', 1.3)

# ٨) القرص: رحى حجر كبيرة عليها مجرى
h = H[ID['qurs']]; h.lanes(('lane',)).rims().tee(); [h.deck(a) for a in h.arts(t='patch', skin='track')]; Q = Mesh(); Y = 5.4; a = h.arts(t='floor', skin='qurs')[0]; m = h.mv[a['g']]; RR = 2.5
m.join(lathe([(RR - .06, -.42), (RR, -.36), (RR, -.02), (RR - .02, 0), (RR - .16, 0, 'terr2'), (RR - .19, 0, 'lane'), (.55, 0, 'gold'), (.49, 0, 'terr2'), (.004, 0, 'terr2')], 52, 'terr2', cap=False), T(0, Y, 0))
for k in range(24): t = TAU * k / 24; m.join(box(-.05, RR - .03, -.34, .05, RR + .035, -.08, 'wood'), T(0, Y, 0, rz=t)) if k % 6 else None
for a_ in h.arts(t='floor', skin='rahatop'): # حجر الرحى: كتلتان حول المجرى، وعليهما خطوط الطحن
    P_ = Polygon(ccw([p[:2] for p in a_['pts']])).buffer(0); [m.join(prism(ex, 0, .3, 'terr2', 'terr2', ho)) for ex, ho in rings(P_)]
    for k in range(24):
        t = TAU * (k + .5) / 24; q = [(.5, -.02), (2.34, -.035), (2.34, .035), (.5, .02)] if k % 2 else [(1.5, -.02), (2.34, -.03), (2.34, .03), (1.5, .02)]; g_ = Polygon([(x * cos(t) - y * sin(t), Y + x * sin(t) + y * cos(t)) for x, y in q]).intersection(P_.buffer(-.1)); [m.add([(*c, .304) for c in list(p_.exterior.coords)[:-1]], [tuple(range(len(p_.exterior.coords) - 1))], 'inlay' if k % 4 == 1 else 'quartz') for p_ in (g_.geoms if hasattr(g_, 'geoms') else [g_]) if p_.geom_type == 'Polygon' and p_.area > .002]
m.join(lathe([(.3, .28), (.3, .34), (.24, .36, 'gold'), (.12, .37), (.1, .8), (.13, .84, 'gold'), (.1, .92, 'gold'), (.003, .95, 'gold')], 14, 'wood', cap=False), T(-.35, Y + .35, 0)); m.join(lathe([(.09, .28), (.075, .8), (.1, .86), (.06, .95), (.003, .97)], 10, 'wood2', cap=False), T(-1.35, Y + 1.35, 0)) # محور الرحى ومقبضها
h.rims(skins=('majra',), mat='teal', inlay=None, g=a['g'], d=.0); [m.join(lathe([(.1, 0), (.11, .34), (.05, .42), (.003, .44)], 10, 'gold', cap=False), T(*w['pts'][i][:2], 0)) for w in h.arts(t='wall', skin='majra') for i in (0, -1)]
h.rims(skins=('tawq',), mat='red', inlay=None); Q.join(lathe([(RR + .2, -.02), (RR + .2, GZ), (RR + .02, GZ - .1), (RR + .02, -.04)], 52, 'ped', cap=False), T(0, Y, 0)); Q.join(lathe([(RR + .02, -.44), (.004, -.44)], 40, 'dark', cap=False), T(0, Y, 0))
h.fix.join(Q);
for g in (45, 135, 225, 315): a_ = math.radians(g); lantern('qurs', 3.05 * cos(a_), Y + 3.05 * sin(a_), 0, 1.5, -.5 * cos(a_), -.5 * sin(a_), 26)
lantern('qurs', -1.8, -.4, dx=.36); lantern('qurs', 2.25, 11.2, dx=-.42, pw=30); lantern('qurs', 7.0, Y, dx=-.42, pw=22); commit('qurs', 1.4)

# ٩) القمّة: جبل من حلقتين تلفّان
h = H[ID['qimmah']]; h.lanes(('lane',)).rims().tee(); Q = Mesh(); Y = 7.6; hh = .36
def ringart(m, ra, rb, z, mat, seed): # حلقة مدرّج: سطح مسار، وحافة مرو، وجدار حجر بأحجار بارزة
    m.join(lathe([(ra - .02, z - hh - .02), (ra, z - .06), (ra - .015, z - .012, 'quartz'), (ra - .1, z, 'quartz'), (ra - .13, z, 'lane'), (rb - .06, z, 'lane')], 56, mat, cap=False), T(0, Y, 0)); rn = random.Random(seed); n = int(TAU * ra / .42)
    for k in range(n):
        for r_ in range(2): t = TAU * (k + .5 * r_ + rn.uniform(-.1, .1)) / n; m.join(box(-.17, -.02, 0, .17, .035, .14, 'terr' if rn.random() > .35 else 'terr2'), T(ra * cos(t), Y + ra * sin(t), z - hh + .02 + r_ * .16, rz=t - pi / 2)) if rn.random() > .18 else None
for nme, ra, rb, z, sd in (('halqa1', 4.3, 2.95, hh, 3), ('halqa2', 2.95, 1.65, 2 * hh, 8)):
    a = h.arts(t='floor', skin=nme)[0]; ringart(h.mv[a['g']], ra, rb, z, 'terr', sd); [h.mv[a['g']].join(lathe([(q + .03, z + .003), (q - .03, z + .003)], 56, 'inlay', cap=False), T(0, Y, 0)) for q in ((ra + rb) / 2,)]
a = h.arts(t='floor', skin='qimmah')[0]; c_ = h.h['cup']; h.fix.join(prism([(1.51 * cos(TAU * i / 40), Y + 1.51 * sin(TAU * i / 40)) for i in range(40)], 3 * hh - .1, 3 * hh, 'terr', 'lane', [[(c_[0] + (CUP + .046) * cos(TAU * i / 24), c_[1] + (CUP + .046) * sin(TAU * i / 24)) for i in range(24)]])); h.cup(); ringart(Q, 1.65, 1.57, 3 * hh, 'terr', 12); [h.dec.join(lathe([(q, 3 * hh + .003), (q - .05, 3 * hh + .003)], 36, mt, cap=False), T(c_[0], c_[1], 0)) for q, mt in ((.5, 'gold'), (.75, 'inlay'))]
for sk in ('matla', 'matla0'):
    for a in h.arts(t='patch', skin=sk):
        m = h.fix if a['g'] < 0 else h.mv[a['g']]; P = a['P']; z0 = min(p[2] for r in P for p in r); h.deck(a, top='wood2', side='wood', base=z0); [m.join(tube([tuple(Vector(r[s_]) + Vector((0, 0, .012))) for r in P], .032, 6, 'red' if sk == 'matla0' else 'teal')) for s_ in (0, -1)]
[h.rims(skins=('hafa', 'jidar'), mat='quartz', inlay=None, g=g_, d=.03) for g_ in sorted({a['g'] for a in h.arts(t='wall', skin='hafa')})]; h.fix.join(Q) # حافة مرو منخفضة على كل حلقة
for k in range(9): t = math.radians(-60 + 300 * k / 8); lantern('qimmah', 6.7 * cos(t), Y + 6.7 * sin(t), 0, 1.7, -.6 * cos(t), -.6 * sin(t), 34)
lantern('qimmah', -1.75, -.5, dx=.36); commit('qimmah', 1.25)
for hid, x, y, z, pw in LAMPS: M_ = H[ID[hid]].M; W.lamps.append(area(tuple(M_ @ Vector((x, y, z))), tuple(M_ @ Vector((x, y, z - 1))), .34, '#FFB257', pw))

# ============ الجبال: مدرّجات متداخلة من خطوط الارتفاع، وبحر السحاب حولها ============
class Terr:
    """كل حفرة قمة مستوية، وتحتها درجات تتسع إلى السحاب. والدرجات المتقاربة تلتحم فتصير جبلًا واحدًا"""
    def __init__(s, holes, extra, step=.86, run=.9, margin=.9, low=-2.9, roads=None):
        s.foot = []; s.tops = []
        for h in holes:
            L_ = [Polygon(ccw([p[:2] for p in a['pts']])) for a in h.h['art'] if a['t'] == 'floor' and a['g'] == -1 and abs(a['pts'][0][0]) < 45] + [Polygon([r[0][:2] for r in a['P']] + [r[-1][:2] for r in a['P']][::-1]).buffer(0) for a in h.h['art'] if a['t'] == 'patch' and a['g'] == -1 and abs(a['P'][0][0][0]) < 45]
            U = unary_union([q.buffer(.01) for q in L_]).buffer(.25); U = unary_union([Polygon([tuple((h.M @ Vector((x, y, 0)))[:2]) for x, y in g.exterior.coords]) for g in (U.geoms if hasattr(U, 'geoms') else [U])]); s.foot.append((U, h.h['at'][2] + GZ))
        s.src = [(U.buffer(margin, join_style=1), z, U, run) for U, z in s.foot] + [(Point(x, y).buffer(r, quad_segs=8), z, None, run) for x, y, r, z in extra] + ([(q.buffer(.7, join_style=1, quad_segs=3), z - 1.25, None, .36) for q, z, t in roads.fl if t] if roads else []); top = max(q[1] for q in s.src); s.lv = []; z = GZ
        while z > low: z -= step
        while z < top + .01:
            g = [U.buffer((zt - z) * rn_ + (.12 * sin(zt * 3 + z * 2)), join_style=1, quad_segs=4) for U, zt, _, rn_ in s.src if zt >= z - .05]; cut = [F.buffer(margin * .82, join_style=1, quad_segs=4) for _, zt, F, _r in s.src if F is not None and zt < z - .05] + ([unary_union([q for q, zz in roads.tk if zz - .8 < z] + [q for q, zz, t in roads.fl if t and zz - .8 < z]).buffer(1.35, join_style=1, quad_segs=3)] if roads else [])
            if g: R = unary_union(g); R = R.difference(unary_union(cut)) if cut else R; R = R.buffer(-.35, join_style=1).buffer(.35, join_style=1, quad_segs=4).simplify(.17); s.lv.append((z, R))
            z += step
        s.lv = [(z, R) for z, R in s.lv if not R.is_empty]; s.pads = [(zt, U) for U, zt, F, rn_ in s.src if rn_ > .5]; s.step = step
    def z(s, x, y):
        p = Point(x, y); b = -9
        for z, R in s.lv:
            if R.contains(p): b = max(b, z)
        for z, U in s.pads:
            if U.contains(p) and z > b - s.step: b = max(b, z)
        return b
    def clear(s, x, y, r=.5): return all(g.distance(Point(x, y)) > r for g, _ in s.foot)
    def build(s, m, lip):
        from mathutils.geometry import tessellate_polygon
        def layer_(R, z0, z1, seed):
            top = 'grass' if seed % 3 else 'grass2'
            for ex, ho in rings(R):
                RS = [ccw(ex)] + [ccw(q)[::-1] for q in ho]; o = len(m.v); fl = [p for l in RS for p in l]; N = len(fl); m.v += [(p[0], p[1], z0) for p in fl] + [(p[0], p[1], z1) for p in fl]
                for t in tessellate_polygon([[Vector((p[0], p[1], 0)) for p in l] for l in RS]): A = (fl[t[1]][0] - fl[t[0]][0]) * (fl[t[2]][1] - fl[t[0]][1]) - (fl[t[1]][1] - fl[t[0]][1]) * (fl[t[2]][0] - fl[t[0]][0]); m.f.append(tuple(o + N + i for i in (t if A > 0 else (t[0], t[2], t[1])))); m.m.append(top)
                b = 0
                for l in RS:
                    for i in range(len(l)): j = (i + 1) % len(l); m.f.append((o + b + i, o + b + j, o + b + j + N, o + b + i + N)); m.m.append('terr')
                    b += len(l)
                for l in RS: lip.join(sweep([(.014, .012), (-.12, .034)], [(p[0], p[1], z1) for p in l], 'quartz' if seed % 4 == 0 else 'terr2', closed=True)) if len(l) > 3 else None
        for i, (z, R) in enumerate(s.lv): layer_(R, z - s.step - .1, z, i)
        for i, (z, U) in enumerate(s.pads):
            if min(abs(z - q) for q, _ in s.lv) > .06: layer_(U, z - s.step - .1, z, i + 1)
EXTRA = [(-24.6, 11.6, 2.4, 5.6), (-14.2, 16.6, 2.6, 7.4), (-26.4, 20.4, 2.2, 3.4), (13.8, 18.4, 2.6, 7.8), (11.8, 8.4, 1.9, 5.0), (-13.2, 5.8, 1.8, 3.8), (23.6, -19.4, 2.3, 1.7), (28.6, -10.6, 1.8, 2.6), (-28.6, -18.4, 1.7, 1.2), (28.8, 23.0, 2.0, 5.2), (11.6, -5.4, 1.5, 2.6), (-12.6, -5.2, 1.5, 2.4), (-6.0, 25.0, 1.8, 6.4), (8.0, 25.4, 1.7, 6.0)]
ROADS = Roads(H); YC = -1; AL = unary_union([ROADS.low, ROADS.high])
def nudge(x, y, r, z): # نزيح القمة عن الدروب والساحات إلى أقرب مكان خالٍ، وإن لم نجد تركناها
    for q in (1, .72):
        for d in range(0, 26):
            for k in range(1 if not d else 16):
                p = Point(x + d * .5 * cos(TAU * k / 16), y + d * .5 * sin(TAU * k / 16))
                if AL.distance(p) > r * q + 1.5: return (round(p.x, 2), round(p.y, 2), round(r * q, 2), z)
FARX = [(-40, 6, 2.6, 8.6), (-38, 28, 2.8, 10.4), (-28, -30, 2.2, 3.4), (-34, -22, 2.4, 5.0), (30, 8, 2.4, 6.4), (36, 26, 2.8, 9.4), (28, 34, 2.4, 8.8), (22, 30, 2.0, 6.2), (3, 32, 2.4, 9.0), (-3, 36, 2.0, 11.0), (-26, 28, 2.2, 9.6), (36, -22, 2.2, 3.8), (22, -42, 2.0, 2.6), (-40, -34, 2.2, 3.0), (50, 32, 2.4, 8.0), (-51, 44, 2.4, 13.0), (50, -8, 2.2, 5.0), (-52, 34, 2.2, 11.4)]
EXTRA = [e for e in (nudge(*q) for q in EXTRA) if e]; NEAR = len(EXTRA); EXTRA += [e for e in (nudge(*q) for q in FARX) if e]
L = Terr(H, EXTRA, roads=ROADS)
FL_ = dict(khos='rope', slide='slide', arrow='white', body='terr2', under='terr', wall='house', wall2='house2', trim='quartz', dark='dark', plinth='terr', cool='teal', beam='wood', beam2='wood2', stones=('terr', 'terr2'), bowl='porcelain', hajiz='dry', rock=('terr', 'terr2'), stone='house2', soil='terr', wax='wax', wax2='wax2', honey='honey', berry='red', flower='bloom', flowers=('bloom', 'bloom2', 'white'), porcelain='porcelain', qahwa='qahwa', fruit=('red', 'gold', 'bloom2'), jar='honey', belt='dark', scrub='leaf2', mass=('terr', 'terr2'), iron='metal') # الرحلات: حصون أسطوانية ومدرجات حجر
STY = dict(madraj=dict(carry='stone', house='terr', araba='kais'), sallah=dict(carry='wood', house='dakka'), finjan=dict(carry='stone', house='burj'), khaliyah=dict(carry='wood', house='burj', araba='nahl'), ghuyum=dict(carry='stone', house='burj', step=4, araba='fanus'), fawanis=dict(carry='wood', house='burj', step=4.4), hisn=dict(carry='stone', house='burj', step=4, araba='hatab'), qurs=dict(carry='wood', house='burj', step=5, araba='kais'), qimmah=dict(carry='stone', house='burj', step=4.6, araba='hatab'))
JR = [Journey(W, h, i, {**FL_, **STY[h.h['id']]}, 5, lambda x, y: max(L.z(x, y), -3.0)) for i, h in enumerate(H)]; [j.build(ROADS.block) for j in JR]
def one(hid, a, m, C_):
    c = min(C_, key=lambda c: c.distance(m)); ux, uy = c.x - m.x, c.y - m.y; l = math.hypot(ux, uy) or 1; ux, uy = ux / l, uy / l
    z = min(a['pts'], key=lambda p: math.hypot(p[0] - m.x, p[1] - m.y))[2]; lantern(hid, m.x - ux * .3, m.y - uy * .3, z, 1.35, ux * .42, uy * .42, 22)
def lamps(j, hid): # فوانيس الدرب: في منتصف كل حافة طويلة، تتدلى فوق طرف المنصة
    h = j.h; old = h.fix; h.fix = Mesh(); C_ = [Polygon(p).centroid for _, p, _ in j.pads]
    for a in j.my:
        if a['t'] != 'wall' or a['skin'] != 'wall' or a['g'] >= 0: continue
        q = LineString([p[:2] for p in a['pts'] + ([a['pts'][0]] if a['closed'] else [])])
        if a['closed'] or len(a['pts']) > 14: # ساحة مدوّرة: فوانيس على محيطها
            if q.length > 14: [one(hid, a, q.interpolate((k + .5) / 7, normalized=True), C_) for k in range(7)]
            continue
        if q.length < 1.7: continue
        for u in ((.2, .8) if q.length > 6 else (.5,)): one(hid, a, q.interpolate(u, normalized=True), C_)
    W.put(f'h{j.i + 1}', h.fix, h.M, 1); h.fix = old
n0 = len(LAMPS); [lamps(j, h.h['id']) for j, h in zip(JR, H)]; print('فوانيس الدروب', len(LAMPS) - n0)
for hid, x, y, z, pw in LAMPS[n0:]: M_ = H[ID[hid]].M; W.lamps.append(area(tuple(M_ @ Vector((x, y, z))), tuple(M_ @ Vector((x, y, z - 1))), .34, '#FFB257', pw))
FOOT = unary_union([Polygon([tuple((j.h.M @ Vector((x, y, 0)))[:2]) for x, y in f.exterior.coords]) for j in JR for f in j.foot]); _clear = L.clear
def clear(x, y, r=.5, tall=1.5): return _clear(x, y, r) and FOOT.distance(Point(x, y)) > r and ROADS.free(x, y, r + .3, tall + r * .5)
L.clear = clear; B_ = Mesh(); LIP = Mesh(); L.build(B_, LIP); W.put('base', B_, None, 1); W.size['base'] = 2048; W.put('base', LIP, None, .7); low = next(R for z, R in L.lv if z > CL - L.step + .02 and z < CL + .02)
W.water(Point(0, YC).buffer(73.6, quad_segs=24).difference(low.simplify(.12)), CL, 1.5)
B = Mesh(); B.join(lathe([(.01, -9.6), (74, -9.6), (76.6, -8.6), (76.6, -2.0), (76.0, -1.45), (74.8, -1.4), (73.9, -1.7), (73.7, -3.4), (.01, -3.4)], 120, 'wheel', cap=False)); W.put('base', B, T(0, YC, 0), .05)

# ---------- الحصون على القمم ----------
HS = Mesh(); HB = []
def fort(x, y, r, hh, seed, tiers=2, rz=0): z = L.z(x, y); HS.join(husn(r, hh, seed, tiers), T(x, y, z, rz=rz)); HB.append((x, y, r * 1.15))
for i, (x, y, r, z) in enumerate(EXTRA): fort(x, y, min(1.25, r * .5), (3.0, 3.8, 2.4, 4.2, 2.8, 2.5, 2.6, 2.3, 2.0, 2.8, 2.1, 2.2, 2.6, 2.4)[i % 14], i + 1, 2 if i % 4 else 3 if i in (0,) else 2, rz=.5 * i)
for k, (x, y, r, hh) in enumerate(((-22.6, 13.4, .7, 1.7), (-16.0, 15.2, .75, 2.0), (15.6, 17.2, .8, 2.0), (25.2, -20.6, .7, 1.6), (22.2, -18.0, .6, 1.4), (12.6, 20.2, .7, 1.8))):
    if L.z(x, y) > -1 and AL.distance(Point(x, y)) > r * 1.3 + .5: fort(x, y, r, hh, 30 + k, 1, rz=k * 1.1)
W.put('house', HS, None, 1); W.size['house'] = 1024

# ---------- النبات: بن وزهور وأشجار على الدرجات ----------
def bunn(seed=0): # شجيرة بن بثمر أحمر
    r = random.Random(seed); m = Mesh(); [m.join(rock(r.uniform(.16, .21), seed + i, 1, 'leaf2' if i % 2 else 'leaf', .25, 1.05), T(r.uniform(-.1, .1), r.uniform(-.1, .1), .16 + .12 * i)) for i in range(2)]; [m.join(rock(.032, i, 1, 'red', .1, 1), T(.19 * cos(a), .19 * sin(a), r.uniform(.12, .42))) for i, a in enumerate([TAU * j / 5 + seed for j in range(3)])]; return m
def zahr(seed=0): # زهور ونباتات عطرية
    r = random.Random(seed); m = Mesh()
    for i in range(5): x, y = r.uniform(-.16, .16), r.uniform(-.16, .16); a = r.uniform(0, 6); m.add([(x - .02, y, 0), (x + .02, y, 0), (x + .06 * cos(a), y + .06 * sin(a), r.uniform(.2, .32))], [(0, 1, 2), (2, 1, 0)], 'leaf3'); m.join(rock(.05, i + seed, 1, ('bloom', 'bloom2', 'white')[(i + seed) % 3], .15, .7), T(x + .06 * cos(a), y + .06 * sin(a), r.uniform(.22, .34)))
    return m
def shajar(seed=0, hh=2.0): # عرعر وسدر: جذع وكتل ورق
    r = random.Random(seed); m = Mesh(); m.join(tube([(0, 0, -.2), (.06, .02, hh * .4), (.02, .05, hh * .72)], .1, 6, 'trunk', taper=lambda t: 1.2 - .6 * t)); [m.join(rock(hh * r.uniform(.22, .32), seed * 3 + i, 2, 'leaf2' if i % 2 else 'leaf', .24, .82), T(hh * .26 * cos(TAU * i / 4), hh * .26 * sin(TAU * i / 4), hh * (.62 + .1 * (i % 2)))) for i in range(4)]; m.join(rock(hh * .3, seed + 40, 2, 'leaf', .22, .85), T(0, 0, hh * .92)); return m
for k, a, sw in (('bunnA', bunn(1), .25), ('bunnB', bunn(4), .25), ('zahrA', zahr(1), .5), ('zahrB', zahr(2), .5), ('shajA', shajar(1), .35), ('shajB', shajar(3, 2.7), .35)): W.proto(k, a, sw)
cl = Mesh(); puffs(cl, 0, 0, 0, 1.0, 3, 6); W.proto('sahabA', cl); cl = Mesh(); puffs(cl, 0, 0, 0, 1.0, 11, 8, .5); W.proto('sahabB', cl)
c_ = 0; free = lambda x, y, r: L.clear(x, y, r) and all(math.hypot(x - a, y - b) > q + r * .6 for a, b, q in HB)
for i, (z, R) in enumerate(L.lv): # صفوف البن على طرف كل درجة
    if z < CL + .1: continue
    for ex, ho in rings(R.buffer(-.36)):
        LN = LineString(ex + ex[:1]); n = int(LN.length / .95)
        for k in range(n):
            p = LN.interpolate((k + .3 * rnd.random()) * .95)
            if abs(L.z(p.x, p.y) - z) > .05 or not free(p.x, p.y, .32) or rnd.random() < .6: continue
            W.inst(('bunnA', 'bunnB', 'zahrA', 'bunnA', 'zahrB')[(k + i) % 5], p.x, p.y, z - .01, rnd.uniform(0, 6), rnd.uniform(.8, 1.25), rnd.uniform(-1, 1), 1); c_ += 1
for i in range(1500):
    if c_ > 1500: break
    x, y = rnd.uniform(-54, 54), rnd.uniform(-50, 48); z = L.z(x, y)
    if z < -1 or not free(x, y, .8) or rnd.random() < .66 or any(abs(q.x) < 2.9 and -7.5 < q.y < 3 for q in (h.M.inverted() @ Vector((x, y, 0)) for h in H)): continue # لا شجر أمام الكاميرا
    W.inst('shajA' if i % 2 else 'shajB', x, y, z - .03, i, rnd.uniform(.75, 1.15), rnd.uniform(-1, 1)); HB.append((x, y, .5)); c_ += 1
sh = low.boundary; n = int(sh.length / 2.6)
for k in range(n): # كتل سحاب على سفوح الجبال
    p = sh.interpolate(k * 2.6 + rnd.uniform(-.8, .8)); W.inst('sahabA' if k % 2 else 'sahabB', p.x + rnd.uniform(-.5, .5), p.y + rnd.uniform(-.5, .5), CL - .22 + rnd.uniform(-.1, .1), rnd.uniform(0, 6), rnd.uniform(.8, 1.7)) if L.clear(p.x, p.y, 2.0) else None
for k in range(34): a_ = TAU * k / 34 + .2; r_ = rnd.uniform(58, 70); W.inst('sahabB' if k % 2 else 'sahabA', r_ * cos(a_), r_ * .92 * sin(a_), CL - .2, k, rnd.uniform(1.8, 3.4))

# ---------- حبال فوانيس صغيرة بين الحصون، وجسر معلّق ----------
def festoon(a, b, n=9, sag=.9):
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i / 14) + Vector((0, 0, -sag * 4 * (i / 14) * (1 - i / 14))) for i in range(15)]; m = tube([tuple(p) for p in P], .014, 4, 'rope'); [m.join(lathe([(.02, .02), (.07, -.03), (.07, -.12), (.02, -.17)], 7, 'lamp' if i % 2 else 'glow'), Matrix.Translation(P[1 + round(i * 12 / (n - 1))])) for i in range(n)]; W.put('house', m, None, .4)
HH = (3.0, 3.8, 2.4, 4.2, 2.8, 2.5, 2.6, 2.3, 2.0, 2.8, 2.1, 2.2, 2.6, 2.4); tip = lambda i: Vector((EXTRA[i][0], EXTRA[i][1], EXTRA[i][3] + HH[i % 14] * .62))
def high(a, b, sag): # هل يمر الحبل عاليًا فوق كل ساحة ودرب تحته؟
    for i in range(1, 14):
        t = i / 14; p = a.lerp(b, t); z = p.z - sag * 4 * t * (1 - t) - .2; q = Point(p.x, p.y)
        if any(g.distance(q) < .7 and z - zz < 3.2 for g, zz in [(g, zz) for g, zz, _ in ROADS.fl] + ROADS.tk): return False
    return True
PR = sorted(((tip(i) - tip(j)).length, i, j) for i in range(len(EXTRA)) for j in range(i) if 7 < (tip(i) - tip(j)).length < 24); US = collections.Counter(); NF = 0
for d, i, j in PR: # حبال فوانيس بين الحصون المتقاربة
    if NF < 7 and US[i] < 2 and US[j] < 2 and high(tip(i), tip(j), d * .1): festoon(tip(i), tip(j), 11, d * .1); US[i] += 1; US[j] += 1; NF += 1
print('حبال الفوانيس', NF)
if __name__ == '__main__': W.run()
