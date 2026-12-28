"""نُقرة | العالم الثالث: وادي الديسة. python3 studio/disah.py  (QUICK=1 للتجربة، ONLY=h1,base لإعادة خبز جزء)
الواقع: أعمدة الحجر الرملي الأحمر بطبقاتها وشقوقها الرأسية، والعين الجارية بين النخيل والقصب والدفلى، والقوس الصخري، وعرائش السعف.
والتقدير: جمعها في لوح واحد، والشلال، والجسور المعلّقة، وكهف البلّور كله خيال."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.')
from land import *; from rihla_art import *; from props import *
W = World('disah'); H = [Hole(h) for h in W.D['holes']]; GZ = -.46; rnd = random.Random(33); ID = {h.h['id']: i for i, h in enumerate(H)}
def commit(k, dens=1.7):
    i = ID[k]; h = H[i]; h.open(); W.put(f'h{i + 1}', h.fix, h.M, dens); W.decal(f'h{i + 1}', h.dec, h.M); [W.mover(i, h.k0 + j, m) for j, m in enumerate(h.mv) if m.f]
def bbox(P): return min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P)

# ============ الحجر الرملي: طبقات واحدة تمتد في الوادي كله حسب الارتفاع ============
LAY = [(-9, 'rock5', 0), (-.05, 'rock1', .01), (1.9, 'rock4', -.045), (2.08, 'rock2', .02), (3.7, 'rock3', .05), (3.92, 'rock1', .0), (6.3, 'rock4', -.05), (6.55, 'rock2', .02), (8.6, 'rock3', .05), (8.85, 'rock1', .0), (11.3, 'rock4', -.045), (11.55, 'rock2', .02)]
def layer(z): return [l for l in LAY if l[0] <= z][-1]
def levels(z0, z1, step=.8): # حدود الطبقات بينهما، مع تقسيم ما طال منها
    L = [z0] + [l[0] for l in LAY if z0 + .05 < l[0] < z1 - .05] + [z1]; out = []
    for a, b in zip(L, L[1:]):
        n = max(1, round((b - a) / step)); mt, off = layer((a + b) / 2)[1:]; out += [(a + .012 if out else a, mt, off)] + [(a + (b - a) * k / n, mt, off) for k in range(1, n)] + [(b - .012, mt, off)]
    return out
def pillar(r, h, seed, z0=-1.0, n=20, wz=0, step=2.4, squash=1.0, lobes=None, dome=1.0, low=.45):
    """عمود صخر كأعمدة الديسة: حزمة أعمدة مدوّرة متلاصقة بينها شقوق عميقة، وكل واحد ينتهي على ارتفاع. wz ارتفاع قاعدته في العالم حتى تتصل الطبقات"""
    rn = random.Random(seed); k = lobes or rn.randint(5, 7); o = Vector((seed * 2.7, seed * 1.3, seed * .7)); L_ = []
    for i in range(k): q = rn.uniform(.36, .52); L_.append((TAU * (i + rn.uniform(-.22, .22)) / k + seed, q, 1 - q + rn.uniform(-.08, .05), h * rn.uniform(low, .97) if i else h * .98))
    bz = [l[0] for l in LAY if wz + z0 + .1 < l[0] < wz + h * .95]; want = [(wz + z0, 0), (wz + h, 0), (wz + h - .13 * r * dome, 0), (wz + h - .36 * r * dome, 0)] + [(z, 1) for z in bz] + [(wz + v, 2) for l in L_[1:] for v in (l[3] - .34 * r * dome, l[3] - .05 * r * dome)]; zs = [] # حلقات قليلة: حدود الطبقات أولًا ثم رؤوس الحزم
    for z, pr in sorted(want, key=lambda q: q[1]): (zs.append(z) if all(abs(z - q) > (.15 if pr < 2 else .3 * r) for q in zs) else None)
    zs = sorted(zs); zs = sorted(zs + [a + (b - a) * j / k_ for a, b in zip(zs, zs[1:]) for k_ in [math.ceil((b - a) / step)] for j in range(1, k_)])
    def cap(z, top, b): u = (z - (top - b)) / b; return 1 if u <= 0 else math.sqrt(max(0, 1 - u * u)) if u < 1 else 0
    def R(a, z):
        z_ = z - wz; t = max(0, min(1, z_ / h)); fl = 1 + .24 * (1 - min(1, t * 3.4)) ** 2 - .08 * t; c_ = cap(z_, h, .55 * r * dome); q = .60 * c_
        for a0, ro, ce, hk in L_:
            m_ = cap(z_, hk, .6 * r * dome)
            if m_ <= 0: continue
            d = a - a0 - .1 * sin(z * .5 + a0 * 3); r_ = ro * (.35 + .65 * m_); c = ce * (.75 + .25 * m_); g = r_ * r_ - (c * sin(d)) ** 2
            if g > 0 and cos(d) > 0: q = max(q, c * cos(d) + math.sqrt(g))
        q = max(q, .12 * c_); v = Vector((cos(a) * 1.3, sin(a) * 1.3, z * .55)) + o; off = layer(z)[2]; return r * fl * (q + off * (.8 / max(.8, r)) ** .5 + (.09 * noise.noise(v) + .045 * noise.noise(v * 2.9)) * min(1, q * 2))
    m = Mesh(); V = [[(R(TAU * i / n, z) * cos(TAU * i / n), R(TAU * i / n, z) * sin(TAU * i / n) * squash, z - wz) for i in range(n)] for z in zs]; m.v = [p for L in V for p in L]
    for j in range(len(V) - 1):
        mt = layer((zs[j] + zs[j + 1]) / 2)[1]
        for i in range(n): m.f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)); m.m.append('rock4' if mt in ('rock1', 'rock2') and noise.noise(Vector((cos(TAU * i / n) * 2.4, sin(TAU * i / n) * 2.4, seed * 3.1))) > .2 + .5 * (1 - min(1, (zs[j] - wz) / h * 1.2)) else mt)
    c = len(m.v); m.v.append((0, 0, h + .02 * r)); b = (len(V) - 1) * n; m.f += [(b + i, b + (i + 1) % n, c) for i in range(n)]; m.m += [layer(zs[-1])[1]] * n; return m
def outline(poly, step=.42, off=0): # حد مضلع بنقاط متقاربة، عكس عقارب الساعة
    g = (Polygon(ccw([p[:2] for p in poly])) if not hasattr(poly, 'exterior') else poly).buffer(off, join_style=1, quad_segs=4); g = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g; L = g.exterior; n = max(8, round(L.length / step)); return ccw([tuple(L.interpolate(L.length * i / n).coords[0]) for i in range(n)])
def mesa(poly, z0, z1, seed=0, wz=0, off=.1, rough=.16, top='sand', flare=.22, step=1.2, dens=.5, holes=None, edge=None):
    """كتلة صخر بأي شكل: جوانبها طبقات بارزة وغائرة وشقوق، وسطحها مستوٍ. wz ارتفاع الحفرة في العالم"""
    P = outline(poly, dens, off); n = len(P); N = []; o = Vector((seed * 3.3, seed, seed * 2.1)); m = Mesh(); lv = levels(wz + z0, wz + z1, step); V = []
    for i in range(n): a, b = P[i - 1], P[(i + 1) % n]; d = Vector((b[0] - a[0], b[1] - a[1])).normalized(); N.append((d.y, -d.x))
    for z, mt, of in lv:
        t = (z - wz - z0) / (z1 - z0)
        def D(i): p = Vector((P[i][0] * .8, P[i][1] * .8, z * .35)) + o; c = noise.noise(Vector((P[i][0] * 1.5, P[i][1] * 1.5, seed + .2 * z))); return (of + rough * noise.noise(p) + rough * .5 * noise.noise(p * 2.6) - rough * 1.6 * max(0, c - .22) * 1.8) * (1 - .8 * sm(.86, 1, t)) + flare * (1 - t) ** 2
        V.append([(P[i][0] + N[i][0] * D(i), P[i][1] + N[i][1] * D(i), z - wz) for i in range(n)])
    m.v = [p for L in V for p in L]
    for j in range(len(V) - 1):
        for i in range(n): m.f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)); m.m.append(lv[j][1])
    m.join(prism([p[:2] for p in V[-1]], z1 - .0125, z1, layer(wz + z1 - .1)[1], top, holes or ())); return m
def boulder(r, seed, flat=.8, sub=3): return crag(r, seed, sub if r > .5 else min(sub, 2), (('rock1', 'rock4'), ('rock2', 'rock4'), ('rock3', 'rock2'), ('rock4', 'rock4'))[seed % 4], planes=7 + seed % 4, cracks=1 + seed % 2, flat=flat)
BB = [('jal%d' % k, boulder(.8, 5 + k * 3, .82, 3), .8) for k in range(3)] + [('haj%d' % k, boulder(.4, 2 + k, .78, 2), .4) for k in range(4)]; [W.proto(n_, m_) for n_, m_, _ in BB] # صخور مكررة: ملف أصغر بكثير من رسم كل صخرة
def stone(x, y, z, r, seed): n_, _, r0 = BB[seed % 3] if r > .58 else BB[3 + seed % 4]; W.inst(n_, x, y, z, seed * 1.37 % 6.28, r / r0, ((seed * 37) % 21) / 10 - 1, 1 if r < .3 else 0)
def matabb(h, a): # مطب: لونه غير لون الأرض، وعلى قمته خط فيُعرف أنه مرتفع
    h.deck(a, edge='', top='wet'); P = a['P']; rows = P if max(max(q[2] for q in r) - min(q[2] for q in r) for r in P) < .02 else [list(c) for c in zip(*P)]; t = max(rows, key=lambda r: sum(q[2] for q in r)); d = Vector(rows[1][0][:2]) - Vector(rows[0][0][:2]); d = Vector((*d.normalized(), 0)) * .035; n = len(t); h.dec.add([tuple(Vector(q) + d * e + Vector((0, 0, .004))) for e in (-1, 1) for q in t], [(j, j + 1, n + j + 1, n + j) if (Vector(t[1][:2]) - Vector(t[0][:2])).cross(Vector(d[:2])) > 0 else (j, n + j, n + j + 1, j + 1) for j in range(n - 1)], 'teal')
def logs(m, pts, r=.1, mat='trunk', n=7): # جذع نخلة بحلقات
    P = [Vector(p) for p in pts]; L = (P[-1] - P[0]).length; k = max(3, round(L / .25)); q = [P[0].lerp(P[-1], i / k) for i in range(k + 1)]; Q = []; w = []
    for i in range(k): Q += [q[i], q[i].lerp(q[i + 1], .75), q[i].lerp(q[i + 1], .86)]; w += [.86, 1.06, .86]
    Q.append(q[-1]); w.append(.86); m.join(tube(Q, r, n, mat, taper=lambda t: w[round(t * (len(w) - 1))]))
def lash(m, x0, x1, y, z, r=.03): m.join(tube([(x0, y, z - .02), (x0 + .03, y, z + .014), ((x0 + x1) / 2, y, z + .016), (x1 - .03, y, z + .014), (x1, y, z - .02)], r, 6, 'rope')) # رباط حبل فوق الخشب
def bank(hid, x0, y0, x1, y1, seed, r=(.24, .46), skip=lambda x, y: False, z=-.52, gap=.5): # صخور على ضفة الحوض
    rn = random.Random(seed); P = [(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)]
    for a, b in zip(P, P[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(2, round(L / gap))
        for i in range(n):
            t = (i + rn.uniform(.2, .8)) / n; q = rn.uniform(*r); x, y = lerp(a[0], b[0], t), lerp(a[1], b[1], t)
            if not skip(x, y): v_ = H[ID[hid]].M @ Vector((x, y, z + q * .1)); stone(v_.x, v_.y, v_.z, q, rn.randint(1, 90))

# ١) أحجار المعبر: تسع صخرات تطلع وتغوص، وجسر جذوع آمن
h = H[ID['maabar']]; h.lanes().rims().tee(); Q = Mesh()
for a in h.arts(t='floor', skin='hajar'):
    x0, y0, x1, y1 = bbox(a['pts']); g = a['g']; e = .05; P = [(x0 + .02, y0 + e), (x0 + e + .04, y0 + .02), (x1 - e - .04, y0 + .02), (x1 - .02, y0 + e), (x1 - .02, y1 - e), (x1 - e - .04, y1 - .02), (x0 + e + .04, y1 - .02), (x0 + .02, y1 - e)]
    h.mv[g].join(mesa(P, -.95, -.02, g * 3 + 1, .4, 0, .05, 'rock3', .1, .5, .3)); h.mv[g].join(prism([(lerp(p[0], (x0 + x1) / 2, .06), lerp(p[1], (y0 + y1) / 2, .04)) for p in P], -.03, 0, 'rock3', 'rock3')); h.mv[g].join(lathe([(.2, .003), (.16, .003)], 20, 'teal', cap=False), T((x0 + x1) / 2, (y0 + y1) / 2, 0))
for a in h.arts(t='patch', skin='plank'): # جسر جذوع النخل
    P = a['P']; M_ = a['mid']; h.planks(a, 'wood2', None, .24, .05, .02)
    for s_ in (-1, 1): Q.join(tube([(p[0], p[1], p[2] - .1) for p in ([r[0] for r in P] if s_ < 0 else [r[-1] for r in P])], .06, 7, 'trunk'))
    for y in (2.7, 4.6, 6.4, 8.3): zt = min(M_, key=lambda q: abs(q[1] - y) + 9 * (q[0] < 3.2))[2]; [logs(Q, [(x, y, -1.0), (x, y, zt + .3)], .085) for x in (2.8, 4.2)]; [Q.join(tube([(x + .1 * cos(t), y + .1 * sin(t), zt + .02 + q * .035) for t in [TAU * i / 8 for i in range(9)]], .02, 5, 'rope')) for x in (2.8, 4.2) for q in (0, 1)]; Q.join(tube([(2.8, y, zt - .16), (4.2, y, zt - .16)], .06, 7, 'trunk'))
for a in h.arts(t='block', skin='rock'): Q.join(boulder(.62, 5, .62, 3), T(.35, 10.1, .02, rz=-.3))
bank('maabar', -2.25, 3.0, 2.25, 8.35, 4, (.26, .5), lambda x, y: (abs(x) < 1.75 and y < 3.4) or (abs(x) < 1.95 and y > 7.9), -.62); h.fix.join(Q); commit('maabar', 1.8)

# ٢) السيل: بطن وادٍ من طين متشقق، وجذع يلف، وقناة حجر على عقود
h = H[ID['sayl']]; h.lanes(('lane',)).tee(); h.rims(); Q = Mesh(); [h.deck(a, top='bed', side='rock2', edge='ab') for a in h.arts(t='patch', skin='wadi')]
for a in h.arts(t='floor', skin='wadi'): h.slab(a, 'bed', 'rock2', .3)
rn = random.Random(8) # شقوق الطين: خلايا متجاورة
C_ = [(rn.uniform(-2.3, 2.3), rn.uniform(5.6, 8.4)) for _ in range(34)]
from shapely.ops import voronoi_diagram; from shapely.geometry import MultiPoint, box as sbox
for g in voronoi_diagram(MultiPoint(C_), envelope=sbox(-2.4, 5.5, 2.4, 8.5)).geoms:
    g = g.intersection(sbox(-2.38, 5.52, 2.38, 8.48))
    if g.is_empty or g.geom_type != 'Polygon': continue
    o_ = list(g.exterior.coords)[:-1]; i_ = g.buffer(-.022);
    if i_.is_empty or i_.geom_type != 'Polygon' or len(list(i_.exterior.coords)) - 1 != len(o_): continue
    p_ = ccw(o_); q_ = ccw(list(i_.exterior.coords)[:-1]); j = min(range(len(q_)), key=lambda k: math.hypot(q_[k][0] - p_[0][0], q_[k][1] - p_[0][1])); q_ = q_[j:] + q_[:j]; n = len(p_); h.dec.add([(x, y, -.657) for x, y in p_ + q_], [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], 'rock3')
a = h.arts(t='wall', skin='log')[0]; m = h.mv[a['g']]; (x0, y0, _), (x1, _, _) = a['pts'][0][:3], a['pts'][-1][:3]; logs(m, [(x0, y0, .17), (x1, y0, .17)], .165, 'trunk', 11); [m.join(tube([(x + .0, y0 + .18 * cos(t), .17 + .18 * sin(t)) for t in [TAU * i / 12 for i in range(13)]], .026, 5, 'rope')) for x in (-.9, -.82, .82, .9)]
Q.join(lathe([(.3, -.02), (.3, .02), (.24, .035), (.004, .036)], 18, 'gold', cap=False), T(0, 12.1, 0)); [Q.join(lathe([(.15, -.3), (.15, .0)], 12, 'cup', cap=False), T(0, 12.1, 0))]
for a in h.arts(t='patch', skin='qanat'): # قناة مرفوعة على عقود حجر
    h.deck(a, top='lane', side='rock3', th=.16);
for y in (3.0, 4.6, 6.2, 7.8, 9.4, 11.0): Q.join(prism([(-4.26, y - .2), (-3.14, y - .2), (-3.14, y + .2), (-4.26, y + .2)], -1.0, -.14, 'rock3')); Q.join(box(-4.32, y - .26, -.24, -3.08, y + .26, -.15, 'rock2'))
for y in (3.8, 5.4, 7.0, 8.6, 10.2):
    for x in (-4.2, -3.2): Q.join(tube([(x, y + .56 * cos(t), -.62 + .42 * sin(t)) for t in [pi * i / 8 for i in range(9)]], .07, 6, 'rock3'))
bank('sayl', -2.95, 5.2, 2.95, 8.8, 6, (.34, .5), lambda x, y: abs(x) < 2.2, -.36, .52); [Q.join(boulder(r_, s_, .8, 3), T(x, y, -.32, rz=s_)) for x, y, r_, s_ in ((-2.05, 4.7, .5, 3), (2.05, 4.6, .56, 9), (-2.1, 9.3, .52, 12), (2.1, 9.4, .6, 7), (2.7, 4.1, .4, 14), (-2.6, 10.1, .36, 15), (2.7, 10.1, .4, 21))]
h.fix.join(Q); commit('sayl', 1.6)

# ٣) ميزان الجذع: ألواح طويلة على صخرة في الوسط
h = H[ID['mizan']]; h.lanes().rims().tee(); Q = Mesh(); [h.deck(a) for a in h.arts(t='patch', skin='track')]; [matabb(h, a) for a in h.arts(t='patch', skin='ridge')]; a = h.arts(t='floor', skin='jisr')[0]; m = h.mv[a['g']]; x0, y0, x1, y1 = bbox(a['pts'])
for k in range(5): xa, xb = lerp(x0, x1, k / 5) + .008, lerp(x0, x1, (k + 1) / 5) - .008; n = 3; [m.join(box(xa, lerp(y0, y1, j / n) + .008 + (.06 if k % 2 and j else 0), -.07, xb, lerp(y0, y1, (j + 1) / n) - .008 + (.06 if k % 2 and j < n - 1 else 0), 0, 'wood2' if (k + j) % 3 else 'wood')) for j in range(n)]
for x in (-.36, .36): logs(m, [(x, y0 + .05, -.17), (x, y1 - .05, -.17)], .1)
for y in (y0 + .3, 4.6, 5.9, 6.1, 7.4, y1 - .3): m.join(tube([(x0 - .02, y, -.12), (x0 - .035, y, -.02), (x0 + .02, y, .006), (x1 - .02, y, .006), (x1 + .035, y, -.02), (x1 + .02, y, -.12)], .018, 5, 'rope'))
m.join(sweep([(.05, -.075), (.05, .0005), (-.05, .0005), (-.05, -.075)], [(x0 - .02, y0, 0), (x0 - .02, y1, 0)], 'red')); m.join(sweep([(.05, -.075), (.05, .0005), (-.05, .0005), (-.05, -.075)], [(x1 + .02, y0, 0), (x1 + .02, y1, 0)], 'teal')) # جهة حمراء وجهة فيروزية: أيهما العالية؟
Q.join(boulder(.8, 9, .8, 3), T(0, 6, -.98)); Q.join(tube([(-.6, 6, -.2), (.6, 6, -.2)], .06, 8, 'metal')); [Q.join(boulder(r_, s_, .7, 2), T(x, y, -.75, rz=s_)) for x, y, r_, s_ in ((-1.4, 4.4, .34, 2), (1.5, 7.6, .4, 6), (-1.6, 7.9, .3, 11), (1.4, 4.0, .26, 13))]
bank('mizan', -2.35, 2.9, 2.35, 9.3, 12, (.28, .5), lambda x, y: (abs(x) < 1.7 and y < 3.4) or (abs(x) < 1.9 and y > 8.9), -.64); [h.dec.join(sweep([(.03, .004), (-.03, .004)], [(-1.58, y, 0), (1.58, y, 0)], 'gold')) for y in (11.1, 12.1)]; h.fix.join(Q); commit('mizan', 1.7)

# ٤) الجلاميد: كرتا صخر تتدحرجان، وصفيحتان تنزلقان داخل الصخر
h = H[ID['jalameed']]; h.lanes().rims().tee(); Q = Mesh(); [h.deck(a) for a in h.arts(t='patch', skin='track')]
for a in h.arts(t='post', skin='boulder'):
    m = h.mv[a['g']]; m.noao = 1; k_ = a['g']; BD = ((-1.0, 'rock1', 1), (-.62, 'rock4', .965), (-.5, 'rock2', 1.01), (-.08, 'rock3', 1.03), (.06, 'rock1', 1.0), (.42, 'rock4', .965), (.54, 'rock2', 1.0)) # صخرة من طبقات مائلة، فيبين دورانها
    sn = sorted(set([round(-1 + 2 * i / 15, 3) for i in range(16)] + [q + d for q, _, _ in BD[1:] for d in (-.012, .012)])); ly = lambda q: [b for b in BD if b[0] <= q + 1e-6][-1]; bl = lathe([(max(.004, .57 * ly(q)[2] * math.sqrt(max(0, 1 - q * q))), .57 * ly(q)[2] * q, ly((q + sn[min(i + 1, len(sn) - 1)]) / 2)[1]) for i, q in enumerate(sn)], 24, 'rock1', cap=False); bl.v = [tuple(Vector(p) * (1 + .11 * noise.noise(Vector(p) * 2.6 + Vector((k_ * 5, 1, 2))) + .04 * noise.noise(Vector(p) * 6))) for p in bl.v]; m.join(bl, T(a['x'], a['y'], .56, rz=.6 + k_ * 2.2, rx=.75 - .3 * k_))
    y = a['y']; [h.dec.join(sweep([(q + .06, .003), (q - .06, .003)], [(-1.66, y, 0), (1.66, y, 0)], 'rock3')) for q in (-.42, .42)]; [h.dec.add([(x + s_ * .1, y - .12, .003), (x + s_ * .24, y, .003), (x + s_ * .1, y + .12, .003), (x + s_ * .02, y + .12, .003), (x + s_ * .16, y, .003), (x + s_ * .02, y - .12, .003)], [(0, 1, 4, 5), (1, 2, 3, 4)] if s_ > 0 else [(5, 4, 1, 0), (4, 3, 2, 1)], 'inlay') for s_ in (-1, 1) for x in (s_ * .5, s_ * .9, s_ * 1.3)]
for a in h.arts(t='wall', skin='slab'):
    x0, x1 = sorted((a['pts'][0][0], a['pts'][-1][0])); y = a['pts'][0][1]; g = a['g']; s_ = 1 if x0 > 0 else -1; m = h.mv[g]; m.join(box(x0, y - .15, .0, x1, y + .15, .2, 'rock4')); m.join(box(x0 + (.02 if s_ > 0 else 0), y - .165, .2, x1 - (.02 if s_ < 0 else 0), y + .165, .34, 'rock3')); m.join(box(x0, y - .15, .34, x1, y + .15, .52, 'rock1')); m.join(sweep([(.13, .52), (.06, .6), (-.06, .6), (-.13, .52)], [(x0, y, 0), (x1, y, 0)], 'rock2')); xe = x0 if s_ > 0 else x1; m.join(box(xe - .04, y - .18, .0, xe + .04, y + .18, .62, 'teal'))
for a in h.arts(t='wall', skin='slabx'): # جدارا الممر بعد الشق
    x, y0, y1 = a['pts'][0][0], a['pts'][0][1], a['pts'][-1][1]; m = h.mv[a['g']]; m.join(box(x - .08, y0, .0, x + .08, y1, .2, 'rock4')); m.join(box(x - .09, y0, .2, x + .09, y1 + .012, .32, 'rock3')); m.join(box(x - .08, y0, .32, x + .08, y1, .47, 'rock1')); m.join(lathe([(.11, 0), (.1, .5), (.06, .57), (.003, .59)], 9, 'rock2', cap=False), T(x, y1, 0))
h.dec.join(sweep([(.2, .003), (-.2, .003)], [(-1.68, 9.5, 0), (1.68, 9.5, 0)], 'cup'))
for s_ in (-1, 1): Q.join(mesa([(s_ * 1.92, 8.75), (s_ * 3.9, 8.6), (s_ * 4.0, 10.4), (s_ * 1.92, 10.25)], -.6, .92, 5 + s_, 0, -.04, .09, 'rock2', .12, .4, .3)); Q.join(boulder(.34, 8 + s_, .75, 3), T(s_ * 3.45, 8.98, .93)); Q.join(boulder(.2, 12 + s_, .8, 2), T(s_ * 2.72, 10.0, .92))
h.fix.join(Q); commit('jalameed', 1.6)

# ٥) غابة الأعمدة: أعمدة طبقات تطلع من ثقوب دائرية
h = H[ID['amidah']]; h.lanes().rims().tee(); Q = Mesh()
for i, a in enumerate(h.arts(t='post', skin='amud')):
    x, y, r = a['x'], a['y'], a['r']; m = h.mv[a['g']]; m.join(lathe([(r, -.12, 'rock4'), (r * .985, .12, 'rock1'), (r * .97, .24, 'rock3'), (r * 1.0, .245, 'rock3'), (r * .99, .31, 'rock3'), (r * .95, .315, 'rock2'), (r * .92, .47, 'rock2'), (r * .86, .52, 'teal' if False else 'rock3'), (r * .7, .54, 'rock3'), (.004, .545)], 17, 'rock1', cap=False), T(x, y, 0)); c_ = ('teal', 'inlay', 'rim')[a['g']]; m.join(lathe([(r * .56, .5445), (r * .42, .5455)], 20, c_, cap=False), T(x, y, 0)); h.dec.join(lathe([(r + .05, .003), (r - .01, .003)], 28, 'cup', cap=False), T(x, y, 0)); h.dec.join(lathe([(r - .01, .0025), (.004, .0025)], 24, 'rock3', cap=False), T(x, y, 0)); h.dec.join(lathe([(r * .56, .0045), (r * .42, .0045)], 20, c_, cap=False), T(x, y, 0))
commit('amidah', 1.7)

# ٦) كهف البلّور: جيود مشقوقة، وكهف مضيء، وسطح صخر
h = H[ID['ballur']]; h.lanes(('lane',), tags=('yard',)).tee(); h.rims(skins=('wall',)); [h.deck(a) for a in h.arts(t='patch', skin='track')]; Q = Mesh(); WZ = h.h['at'][2]
def shard(r, L_, mat, n=6): return lathe([(r * .86, -.1), (r, L_ * .1), (r * .92, L_ * .72), (.004, L_)], n, mat, cap=False)
def cluster(m, p, d, k, s, seed, mats=('crystal2', 'crystal', 'crystal2')): # عنقود بلّور على اتجاه d
    rn = random.Random(seed); d = Vector(d).normalized()
    for i in range(k): v = (d + Vector((rn.gauss(0, .34), rn.gauss(0, .34), rn.gauss(0, .34)))).normalized(); m.join(shard(s * rn.uniform(.16, .28), s * rn.uniform(.7, 1.35), mats[i % len(mats)]), Matrix.Translation(Vector(p) + Vector((rn.gauss(0, .12), rn.gauss(0, .12), rn.gauss(0, .12))) * s) @ v.to_track_quat('Z', 'Y').to_matrix().to_4x4())
G = crag(1.55, 13, 4, ('rock4', 'rock4'), planes=11, cracks=2, flat=.95); c0 = Vector((0, 5.72, .3)); R_ = .52; cut = Mesh(); mp = {}  # نقطع فتحة أمامية في الصخرة
bm = bmesh.new(); vs = [bm.verts.new((x, y + 7.0, z + .42)) for x, y, z in G.v]; [bm.faces.new([vs[i] for i in f]) for f in G.f]
for v in bm.verts:
    if v.co.y < 5.92: v.co.y = 5.92
kill = [f for f in bm.faces if f.calc_center_median().y < 5.96 and math.hypot(f.calc_center_median().x, (f.calc_center_median().z - .3)) < R_ + .06]; bmesh.ops.delete(bm, geom=kill, context='FACES_ONLY'); bm.verts.index_update(); Q.add([tuple(v.co) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], 'rock4'); bm.free()
Q.join(lathe([(.62, .14, 'crystal2'), (.55, -.1, 'crystal2'), (.6, -.5, 'cave2'), (.004, -1.0, 'cave2')], 26, 'cave2', cap=False), T(0, 5.98, .3, rx=pi / 2))
# مدخل حجري: عضادتان مائلتان وعتبة فوقهما. والبلّور عنقودان في جهة واحدة، فلا يشبه المدخل فمًا بأسنان
def slab_(w, d, h_, seed, mat): # لوح صخر غير منتظم
    rn = random.Random(seed); m = Mesh(); V = [(x * w / 2 * rn.uniform(.8, 1.06), y * d / 2 * rn.uniform(.8, 1.06), z * h_ + (rn.uniform(-.05, .05) * h_ if z else 0)) for z in (0, .5, 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F = [(k * 4 + i, k * 4 + (i + 1) % 4, k * 4 + 4 + (i + 1) % 4, k * 4 + 4 + i) for k in range(2) for i in range(4)] + [(8, 9, 10, 11)]; return m.add(V, F, mat)
Q.join(slab_(.4, .5, 1.36, 3, 'rock3'), T(-.72, 6.02, -.42, ry=.07)); Q.join(slab_(.46, .5, 1.3, 8, 'rock3'), T(.74, 6.02, -.42, ry=-.05)); Q.join(slab_(.42, .56, 2.05, 14, 'rock2'), T(-1.06, 6.0, .96, ry=pi / 2 - .05))
[cluster(Q, p, d, n_, s_, 40 + i) for i, (p, d, n_, s_) in enumerate((((1.42, 6.0, .02), (.35, -.35, 1), 6, .74), ((1.0, 6.5, 1.35), (.7, -.1, 1), 5, .66), ((-1.5, 6.15, -.05), (-.6, -.3, .8), 3, .36)))]
for a in h.arts(t='wall', skin='qishr'): # لوحا بلّور ينزاحان
    x0, x1 = sorted((a['pts'][0][0], a['pts'][-1][0])); y = a['pts'][0][1]; m = h.mv[a['g']]; m.join(box(x0, y - .1, 0, x1, y + .1, .3, 'rock4')); m.join(box(x0 - .01, y - .115, .3, x1 + .01, y + .115, .37, 'rock3')); s_ = 1 if x0 > 0 else -1; e = x0 if s_ > 0 else x1 # جدار صخر منخفض، والبلّور عند طرف الفتحة وحده فيدل عليها
    for dx, r_, l_, c, t_ in ((.1, .115, .66, 'crystal2', .1), (.27, .085, .42, 'crystal', -.16), (.9, .07, .24, 'crystal2', .3)): m.join(shard(r_, l_, c), T(e + s_ * dx, y, .3, ry=t_ * s_))
h.dec.join(sweep([(.11, .003), (-.11, .003)], [(-1.48, 4.5, 0), (1.48, 4.5, 0)], 'cup'))
lg = h.arts(t='floor', tag='ledge')[0]; h.slab(lg, 'lane', 'rock3', .1); Q.join(mesa(lg['pts'], GZ - .2, 1.1, 21, WZ, .26, .15, 'rock3', .16, .5, .36))
for x, y, r_, s_ in ((-2.75, 12.9, .5, 3), (2.8, 12.7, .6, 6), (2.95, 9.2, .42, 11)): Q.join(boulder(r_, s_, .8, 3), T(x, y, 1.12))
def near(m): # ما بداخل الكهف له ملفه، فلا يتكرر مع الخارج
    n = Mesh(); mp = {}
    for i, f in enumerate(m.f):
        if m.v[f[0]][0] > 30: continue
        t = []
        for v in f:
            if v not in mp: mp[v] = len(n.v); n.v.append(m.v[v])
            t.append(mp[v])
        n.f.append(tuple(t)); n.m.append(m.m[i]); n.p.append(m.p[i] if i < len(m.p) else 0)
    return n
h.fix.join(Q); h.fix = near(h.fix); h.dec = near(h.dec)
J = Hole(W.D['holes'][ID['ballur']]); X = 60; I = Mesh(); cv = J.arts(t='floor', tag='cave')[0]; J.slab(cv, 'ballur', 'cave2', .2); w_ = [a for a in J.arts(t='wall', skin='wall') if a['pts'][0][0] > 30][0]
rw = 3.58; ga = 9.6 # الحافة مفتوحة أمام المخارج الثلاثة حتى تُرى أبوابًا
for a0, a1 in ((50 + ga, 90 - ga), (90 + ga, 130 - ga), (130 + ga, 410 - ga)): n = max(4, round((a1 - a0) / 7)); J.fix.join(sweep(rim(.42, .16, .2), [(X + rw * cos(math.radians(lerp(a0, a1, i / n))), 4 + rw * sin(math.radians(lerp(a0, a1, i / n))), 0) for i in range(n + 1)], 'crystal2'))
for k in range(12): a = TAU * k / 12; J.dec.add([(X + q * cos(a + e), 4 + q * sin(a + e), .003) for q, e in ((.55, 0), (1.0, .07 if k % 2 else .1), (2.0 if k % 2 else 3.0, 0), (1.0, -.07 if k % 2 else -.1))], [(0, 1, 2, 3)[::-1]], 'crystal' if k % 2 else 'crystal2')
J.dec.join(lathe([(3.2, .003), (3.13, .003)], 56, 'crystal2', cap=False), T(X, 4, 0))
D_ = Mesh(); n = 30; pr = [(3.75, -.3), (4.2, .45), (5.4, .7), (6.6, 1.4), (7.3, 2.9), (7.2, 4.7), (6.2, 6.4), (4.4, 7.7), (2.2, 8.4), (.02, 8.6), (.03, 9.8), (6.4, 9.2), (8.9, 5.0), (8.9, .4), (3.76, -.7)] # قشرة لها سماكة، فوجهها الداخلي هو الذي يُرى
D_.v = [((q * (1 + .1 * noise.noise(Vector((cos(TAU * i / n) * 2, sin(TAU * i / n) * 2, z * .7)))) * cos(TAU * i / n) + X), (q * (1 + .1 * noise.noise(Vector((cos(TAU * i / n) * 2 + 5, sin(TAU * i / n) * 2, z * .7)))) * sin(TAU * i / n) + 4), z) for q, z in pr for i in range(n)]
for j in range(len(pr) - 1):
    for i in range(n): D_.f.append((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n)); D_.m.append('cave')
I.join(D_); rn = random.Random(9)
for i in range(30): a = TAU * i / 30 + rn.uniform(-.06, .06); q = rn.uniform(4.3, 5.6); (cluster(I, (X + q * cos(a), 4 + q * sin(a), .55), (-cos(a) * .35, -sin(a) * .35, 1), 3, rn.uniform(.5, 1.0) * (1 if q > 4.8 else .62), 100 + i, ('crystal2', 'crystal', 'crystal2', 'cave') if i % 3 else ('crystal', 'glow', 'crystal2')))
for i in range(26): a = TAU * i / 26 + rn.uniform(-.1, .1); z = rn.uniform(2.6, 6.8); q = 6.7 - max(0, z - 4.6) * .95; cluster(I, (X + q * cos(a), 4 + q * sin(a), z), (-cos(a), -sin(a), rn.uniform(-.5, .2)), 3, rn.uniform(.8, 1.5), 200 + i, ('crystal2', 'cave', 'crystal') if i % 4 else ('glow', 'crystal', 'crystal2'))
for i, a in enumerate((130, 90, 50)): # المخارج: قوس بلّور ينير
    c, s = cos(math.radians(a)), sin(math.radians(a)); M_ = T(X + 3.52 * c, 4 + 3.52 * s, 0, rz=math.radians(a) - pi / 2); I.join(tube([(.52 * cos(t), 0, .05 + .74 * sin(t)) for t in [pi * k / 12 for k in range(13)]], .1, 7, ('crystal', 'gold', 'crystal2')[i]), M_); I.join(lathe([(.52, 0, 'crystal2'), (.5, -.5, 'crystal2'), (.46, -.9, 'glow'), (.004, -.92, 'glow')], 22, 'glow', cap=False), M_ @ T(0, .06, .3, rx=pi / 2)); I.join(lathe([(1.0, 0), (.5, 0)], 22, 'cave', cap=False), M_ @ T(0, .1, .3, rx=pi / 2)); I.join(crag(1.12, 30 + i, 3, ('cave', 'cave2'), cracks=1, flat=.95), M_ @ T(0, 1.16, .36))
nm = f"h{ID['ballur'] + 1}in"; W.put(nm, I, h.M, .8); W.put(nm, J.fix, h.M, 2); W.decal(nm, J.dec, h.M)
for (x, y, z), (ax, ay, az), sz, c, pw in (((X, 4, 7.6), (X, 4, 0), 3, '#C9D8FF', 520), ((X - 4.6, 1.2, 3.4), (X + 1, 5, .2), 1.4, '#FF9BE8', 260), ((X + 4.6, 7.4, 3.2), (X - 1, 3, .2), 1.4, '#6FF0FF', 300)): W.lamps.append(area(tuple(h.M @ Vector((x, y, z))), tuple(h.M @ Vector((ax, ay, az))), sz, c, pw))
for a in h.arts(t='wall', skin='crystal'): # أبواب بلّور أمام المخارج المغلقة
    m = h.mv[a['g']]; p, q = Vector(a['pts'][0]), Vector(a['pts'][-1]); [m.join(shard(.13, (.62, .8, .7, .84, .62)[k], ('crystal', 'crystal2')[k % 2]), T(*(p.lerp(q, (k + .5) / 5)))) for k in range(5)]; m.join(tube([tuple(p + Vector((0, 0, .06))), tuple(q + Vector((0, 0, .06)))], .11, 7, 'cave'))
tq = h.arts(t='post', skin='crystalpost')
for i, a in enumerate(tq): m = h.mv[a['g']]; m.join(shard(.25, .78, ('crystal', 'crystal2', 'crystal')[i]), T(a['x'], a['y'], 0)); [m.join(shard(.1, .4, 'crystal2' if i % 2 else 'crystal'), T(a['x'] + .19 * cos(t), a['y'] + .19 * sin(t), 0, rz=t) @ T(0, 0, 0, ry=.35)) for t in (0, 2.1, 4.2)]
h.mv[tq[0]['g']].join(lathe([(1.5, .006), (1.4, .006)], 44, 'crystal2', cap=False), T(X, 4, 0)); h.mv[tq[0]['g']].join(lathe([(.34, .004), (.3, .03), (.2, .034, 'glow'), (.004, .036, 'glow')], 20, 'gold', cap=False), T(X, 4, 0)); commit('ballur', 1.6)

# ٧) الشلال: ثلاث مصاطب ماء، ومزراب خشب
h = H[ID['shallal']]; WZ = h.h['at'][2]; Q = Mesh(); h.lanes(('lane',), tags=('start', 'end')).tee(); h.rims()
for a in h.arts(t='floor', skin='shallal'): h.slab(a, 'wet', 'rock3', .1)
for z0, z1, P in ((GZ - .4, 2.3, [(-1.5, -1), (1.5, -1), (1.5, 2.2), (-1.5, 2.2)]), (GZ - .4, 1.5, [(-2.7, 2.1), (2.7, 2.1), (2.7, 5), (-2.7, 5)]), (GZ - .4, .7, [(-2.7, 4.9), (2.7, 4.9), (2.7, 7.8), (-2.7, 7.8)])): Q.join(mesa(P, z0, z1, round(z1 * 10), WZ, .22, .14, 'rock3', .14, .5, .34))
Q.join(mesa([(2.86, 2.5), (4.3, 2.3), (4.5, 4.9), (2.86, 4.7)], GZ - .4, 1.86, 9, WZ, .04, .12, 'rock3', .14, .6, .34)); Q.join(prism([(2.8, 2.86), (4.2, 2.7), (4.3, 4.5), (2.8, 4.34)], 1.84, 1.93, 'fall')); xs = [lerp(2.9, 4.3, i / 14) for i in range(15)] # حوض صغير يصب في المصطبة الأولى
for i in range(14): k = noise.noise(Vector((i * .9, 4, 1))); Q.add([(2.92 + dx + .02 * k, xs[i + w_], z) for dx, z in ((0, 1.935), (-.14, 1.93), (-.26, 1.84), (-.34, 1.72), (-.44, 1.62)) for w_ in (0, 1)], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(4)], 'foam' if k > 0 else 'fall')
for y, z in ((2.2, 2.4), (5.0, 1.6), (7.8, .8)): # ستارة الماء بين المصاطب
    w_ = 1.5 if z > 2 else 2.7; xs = [x for x in [lerp(-w_, w_, i / 22) for i in range(23)]]; c = [(-.03, .012), (.04, -.02), (.1, -.14), (.13, -.4), (.15, -.72), (.24, -.785)]
    for i in range(22):
        k = noise.noise(Vector((i * .9, y, 1)));
        xm = (xs[i] + xs[i + 1]) / 2
        if (z == 2.4 and k < -.05) or (z == 1.6 and xm < 1.9) or (z == .8 and xm > -1.9): continue # الماء ينزل من الفتحات
        o = .03 * k; Q.add([(x, y + dy + o, z + dz) for dy, dz in c for x in (xs[i], xs[i + 1])], [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(len(c) - 1)], 'foam' if i % 3 else 'wet')
    [Q.join(boulder(rnd.uniform(.12, .22), j * 3 + round(y), .6, 2), T(s_ * (w_ + .32), y + .1 + j * .3, z - .72 + j * .02)) for j in range(2) for s_ in (-1, 1)]
a = h.arts(t='patch', skin='mizrab')[0]; P = a['P']; m = h.mv[a['g']]; md = [((Vector(r[0]) + Vector(r[-1])) / 2) for r in P]; n = len(P); w_ = (Vector(P[0][-1]) - Vector(P[0][0])).length / 2; V = []; pf = [(-w_ - .05, -.0), (-w_ + .005, .004), (w_ - .005, .004), (w_ + .05, -.0), (w_ * .95, -.14), (w_ * .4, -.21), (-w_ * .4, -.21), (-w_ * .95, -.14)] # مزراب من نصف جذع
for r, c in zip(P, md): sx = (Vector(r[-1]) - Vector(r[0])).normalized(); V += [tuple(c + sx * u + Vector((0, 0, v))) for u, v in pf]
k = len(pf); f = []; mt = []
for i in range(n - 1):
    for j in range(k): f.append((i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j)); mt.append('wood2' if j == 1 else 'teal' if j in (0, 2) else 'trunk')
f += [tuple(range(k))[::-1], tuple(range((n - 1) * k, n * k))]; mt += ['wood2'] * 2; m.add(V, f, mt)
for y in (2.6, 4.6, 6.8, 9.1): c = min(md, key=lambda p: abs(p.y - y)); m.join(tube([(c.x - .27, c.y, c.z + .02), (c.x - .25, c.y, c.z - .15), (c.x, c.y, c.z - .24), (c.x + .25, c.y, c.z - .15), (c.x + .27, c.y, c.z + .02)], .026, 6, 'rope'))
for y, z0, z1 in ((2.6, .4, 4.1), (9.1, -.6, 2.6)): # حامل خشب خارج المسار، تتدلى منه الحبال
    logs(Q, [(3.02, y, z0), (3.02, y, z1 + .16)], .085); logs(Q, [(3.2, y, z1 + .06), (.62, y, z1 + .06)], .07); Q.join(tube([(3.02, y, z1 - .85), (2.1, y, z1 + .02)], .05, 7, 'wood')); [Q.join(tube([(x + .09 * cos(t), y + .0, z1 + .06 + .09 * sin(t)) for t in [TAU * i / 8 for i in range(9)]], .02, 5, 'rope')) for x in (.8, 1.3, 2.98)]
B0, B1, B2, B3 = -1.3, 8.3, 2.7, 10.1; bp = [(B0, B1), (B2, B1), (B2, B3), (B0, B3)]; Q.add([(*p, 0) for p in bp] + [(*p, -.62) for p in bp], [((i + 1) % 4, i, i + 4, (i + 1) % 4 + 4) for i in range(4)], 'rock3'); Q.add([(*p, -.62) for p in bp], [(0, 1, 2, 3)], 'bed'); h.dec.join(sweep([(-.03, .003), (-.09, .003)], [(B0, B3, 0), (B0, B1, 0)], 'teal')); h.dec.join(sweep([(-.03, .003), (-.09, .003)], [(B2, B3, 0), (B0, B3, 0)], 'teal'))
[matabb(h, a) for a in h.arts(t='patch', skin='ridge')]; [h.dec.join(sweep([(.025, .004), (-.025, .004)], [(x, 10.14, 0), (x, 11.56, 0)], 'gold')) for x in (.2, 1.04, -.72, -1.56)]
h.fix.join(Q); commit('shallal', 1.5)

# ٨) الجسر المعلّق: عمود صخر في وسط الأخدود، وجسران من خشب وحبال
h = H[ID['muallaq']]; WZ = h.h['at'][2]; h.ground = -.3; h.lanes(('lane',), ped=None).rims().tee(); Q = Mesh(); [h.deck(a, th=.3, side='rock3') for a in h.arts(t='patch', skin='track')]; DP = -WZ - .9
st = h.arts(t='floor', tag='start')[0]; il = h.arts(t='floor', tag='isle')[0]; ar = h.arts(t='floor', tag='arc')[0]; tk = h.arts(t='patch', skin='track')[0]['P']; [Q.join(prism(ccw([p[:2] for p in a['pts']]), -.3, -.045, 'rock3')) for a in (st, il, ar)]
Q.join(mesa([(-1.5, -1.3), (1.5, -1.3), (1.5, 2.7), (-1.5, 2.7)], DP, -.28, 31, WZ, .2, .2, 'rock3', .34)); Q.join(mesa([(1.36 * cos(TAU * i / 26), 8.2 + 1.36 * sin(TAU * i / 26)) for i in range(26)], DP, -.28, 32, WZ, .16, .22, 'rock3', .5))
TKP = Polygon([r[0][:2] for r in tk] + [r[-1][:2] for r in tk][::-1]).buffer(0); REST = unary_union([Polygon(ccw(ar['pts'])).buffer(.35), TKP.buffer(.3)]); Q.join(mesa(REST, DP, -.28, 33, WZ, .0, .22, 'rock3', .4))
def bridge(a, m, rail=True): # جسر ألواح وحبال: كل ما فيه يتحرك مع أرضيته
    x0, y0, x1, y1 = bbox(a['pts']); n = round((y1 - y0) / .27)
    for k in range(n): ya, yb = lerp(y0, y1, k / n) + .016, lerp(y0, y1, (k + 1) / n) - .016; e = .05 * ((k * 7) % 3 - 1); m.join(box(x0 - .06 + e, ya, -.06, x1 + .06 + e, yb, 0, 'wood2' if k % 4 else 'wood'))
    for s_ in (-1, 1):
        x = (x0 if s_ < 0 else x1); m.join(tube([(x, y0, -.09), (x, (y0 + y1) / 2, -.1), (x, y1, -.09)], .036, 6, 'rope'))
        if rail:
            sag = lambda t: .62 - .2 * (4 * t * (1 - t)); L = [(x + s_ * (.16 + .05 * 4 * t * (1 - t)), lerp(y0, y1, t), sag(t)) for t in [i / 10 for i in range(11)]]; m.join(tube(L, .028, 6, 'rope')); [m.join(tube([(x + s_ * .03, p[1], -.08), p], .013, 4, 'rope')) for p in L[1:-1]]
a1, a2 = h.arts(t='floor', skin='jisr'); bridge(a1, h.mv[a1['g']]); bridge(a2, h.mv[a2['g']]); [h.mv[a2['g']].join(box(-.6, y, -.004, .6, y + .05, .004, 'teal')) for y in (9.6, 12.28)]; [h.mv[a1['g']].join(box(-.62, y, -.004, .62, y + .05, .004, 'teal')) for y in (2.92, 6.72)]
_g = random.Random(12); _R = [1.29 + .035 * sin(q * 5) + .02 * sin(q * 11) for q in [TAU * k / 40 for k in range(40)]] # عشب قصير على الجزيرة: يمسك الكرة، ولونه يقول ذلك
Q.add([(_R[k] * cos(TAU * k / 40), 8.2 + _R[k] * sin(TAU * k / 40), .003) for k in range(40)] + [((_R[k] - .07) * cos(TAU * k / 40), 8.2 + (_R[k] - .07) * sin(TAU * k / 40), .014) for k in range(40)], [(k, (k + 1) % 40, 40 + (k + 1) % 40, 40 + k) for k in range(40)] + [tuple(range(40, 80))], 'moss')
for _ in range(34): # خصل قصيرة على الحافة لا تحجب الكرة
    a_ = _g.uniform(0, TAU); q_ = _g.uniform(.86, 1.2); x_, y_ = q_ * cos(a_), 8.2 + q_ * sin(a_); w_ = _g.uniform(0, TAU)
    for e_ in (0, 2.1, 4.2): t_ = Vector((cos(w_ + e_), sin(w_ + e_), 0)); c_ = Vector((x_, y_, .01)); n_ = Vector((-t_.y, t_.x, 0)); Q.add([tuple(c_ + n_ * .017), tuple(c_ - n_ * .017), tuple(c_ + t_ * .05 + Vector((0, 0, _g.uniform(.05, .085))))], [(0, 1, 2), (2, 1, 0)], 'grass')
for x, y in ((-1.02, 2.62), (1.02, 2.62)): logs(Q, [(x, y, -.3), (x, y, .92)], .085); Q.join(lathe([(.1, 0), (.105, .05), (.004, .1)], 9, 'red', cap=False), T(x, y, .9))
for a_ in (-118, -62): x, y = 1.2 * cos(math.radians(a_)), 8.2 + 1.2 * sin(math.radians(a_)); logs(Q, [(x * 1.12, y, -.3), (x * 1.12, y, .86)], .075); Q.join(lathe([(.09, 0), (.095, .05), (.004, .1)], 9, 'red', cap=False), T(x * 1.12, y, .84))
Q.join(lathe([(1.3, .003), (1.24, .003)], 40, 'inlay', cap=False), T(0, 8.2, 0)) if False else h.dec.join(lathe([(1.2, .003), (1.14, .003)], 40, 'inlay', cap=False), T(0, 8.2, 0))
for a in h.arts(t='post', skin='boulder'): Q.join(boulder(.42, 17, .9, 3), T(a['x'], a['y'], .2))
h.fix.join(Q); commit('muallaq', 1.35)

# ٩) انفراج الوادي: جبلان ينزلقان، ووراءهما واحة
h = H[ID['infiraj']]; WZ = h.h['at'][2]; h.lanes(('lane',)).rims().tee(); Q = Mesh()
for a in h.arts(t='block', skin='jabal'): # كل نصف: قاعدة مستوية عند الشق، وفوقها أعمدة تعلو كلما ابتعدت عنه
    x0, y0, x1, y1 = bbox(a['pts']); m = h.mv[a['g']]; s_ = 1 if x0 > 0 else -1; xe = x0 if s_ > 0 else x1; xf = x1 if s_ > 0 else x0; X_ = lambda d: xe + s_ * d
    m.join(mesa([(X_(.0), y0 + .02), (xf, y0 + .02), (xf, y1 - .02), (X_(.0), y1 - .02)], -.02, .62, 40 + s_, WZ, .0, .0, 'rock2', .0, .32, .5)); m.join(box(xe - .012, y0 + .06, .34, xe + .012, y1 - .06, .42, 'teal'))
    m.join(mesa([(X_(.16), y0 + .12), (xf, y0 + .12), (xf, y1 - .12), (X_(.16), y1 - .12)], .5, 1.28, 44 + s_, WZ, .0, .13, 'rock2', .1, .34, .42)); m.join(mesa([(X_(.72), y0 + .5), (X_(1.4), y0 + .22), (xf, y0 + .2), (xf, y1 - .2), (X_(1.3), y1 - .2), (X_(.66), y1 - .7)], 1.2, 2.05, 47 + s_, WZ, .0, .16, 'rock1', .1, .4, .42))
    for k, (d, v, r_, hh) in enumerate(((1.75, .2, .84, 2.5), (1.62, .56, .92, 3.1), (1.8, .84, .78, 2.4), (2.75, .3, 1.1, 4.3), (2.8, .78, 1.06, 4.9), (3.62, .14, .8, 3.5), (3.55, .52, 1.0, 5.8), (3.68, .87, .82, 4.2))): m.join(pillar(r_, hh, 70 + k * 3 + s_, .4, 15, WZ, 2.4, lobes=4, low=.7), T(X_(d), lerp(y0 + r_ * .95, y1 - r_ * .95, v), .0))
[h.dec.join(sweep([(e, .003), (e - .07, .003)], [(-1.88, y, 0), (1.88, y, 0)], 'cup')) for y, e in ((3.6, .0), (7.4, .07))]; [Q.join(mesa([(s_ * 2.08, 3.0), (s_ * 6.3, 3.0), (s_ * 6.3, 8.0), (s_ * 2.08, 8.0)], -1.2, -.03, 50 + s_, WZ, .0, .12, 'rock3', .2, .6, .4)) for s_ in (-1, 1)]; PR = [q for q in h.h['pools'] if q['skin'] == 'wahah'][0]['r']
isl = h.arts(t='floor', skin='isle')[0]; h.slab(isl, 'lane', 'rock3', .1); IR = max(math.hypot(p[0], p[1] - 11.4) for p in isl['pts']); h.fix.join(lathe([(IR + .18, -.9), (IR + .12, -.5), (IR + .015, -.1), (IR + .015, -.02)], 28, 'rock2', cap=False), T(0, 11.4, 0)); h.dec.join(lathe([(IR - .04, .003), (IR - .09, .003)], 36, 'gold', cap=False), T(0, 11.4, 0))
Q.join(lathe([(PR + .005, -.02), (PR, -.9), (.01, -.9)], 40, 'bed', cap=False), T(0, 11.4, 0)); Q.join(lathe([(1.6, .0), (1.6, .05), (1.55, .075), (1.5, .05), (1.5, -.06)], 44, 'rock3', cap=False), T(0, 11.4, -.03)) if False else None
for wr in h.arts(t='floor', skin='jisr'): m = h.mv[wr['g']]; x0, y0, x1, y1 = bbox(wr['pts']); [logs(m, [(lerp(x0, x1, (k + .5) / 6), y0 - .1, -.09), (lerp(x0, x1, (k + .5) / 6), y1 + .08, -.09)], .082) for k in range(6)]; m.join(box(x0, y0, -.03, x1, y1, -.004, 'wood2')); [m.join(box(x0 - .02, y, -.02, x1 + .02, y + .05, .004, 'teal')) for y in (y0 + .04, y1 - .1)]
h.fix.join(Q); commit('infiraj', 1.4)

# ============ الوادي ============
def softbox(x, y, x0, y0, x1, y1, f): d = math.hypot(max(x0 - x, 0, x - x1), max(y0 - y, 0, y - y1)); return 1 - sm(0, f, d)
STREAM = [(-20.6, 9.0), (-20.6, 4.0), (-20.4, -3.4), (-17.6, -5.8), (-16.9, -9.0), (-16.9, -14), (-17.1, -19), (-16.8, -23), (-17.0, -29), (-16.4, -38), (-17.6, -47), (-17.0, -58)]; S2 = [(14.5, -3.4), (9.2, -2.6), (5.0, -1.6), (.4, -.4), (-5.4, -4.6), (-9.6, -7.6), (-13.4, -7.4), (-17.0, -8.2)]
def wind(P, n=8): # خط ملتوٍ ناعم
    out = []
    for i in range(len(P) - 1):
        a, b, c, d = (Vector(P[max(0, min(len(P) - 1, i + q))]) for q in (-1, 0, 1, 2))
        for k in range(n): t = k / n; out.append(tuple(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [P[-1]]
R1 = LineString(wind(STREAM)[10:]); R2 = LineString(wind(S2)); HW = lambda i, k: H[ID[i]].M @ Vector(k)
def rect_w(i, x0, y0, x1, y1, r=.0): return Polygon([tuple(HW(i, (x, y, 0)))[:2] for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]).buffer(r)
P1, P3, P2 = rect_w('maabar', -2.2, 3.2, 2.2, 8.2), rect_w('mizan', -2.3, 3.05, 2.3, 9.15), rect_w('sayl', -2.2, 4.5, 2.2, 9.6); GORGE = Polygon([(-5.2, -5.6), (5.4, -6.0), (6.2, -1.0), (4.6, 3.2), (-3.6, 3.2), (-4.4, -1.0)])
SOUTH = LineString([p for p in R1.coords if p[1] < -24]); RIVER = unary_union([R1.buffer(.95, quad_segs=6), SOUTH.buffer(1.45, quad_segs=6), R2.buffer(.85, quad_segs=6), Point(-20.6, -4.0).buffer(2.1), GORGE.buffer(-.7).buffer(.7)])
def natural(x, y):
    z = -.42 + .12 * noise.noise(Vector((x * .15, y * .15, 5))) + .05 * noise.noise(Vector((x * .55, y * .55, 2)))
    z = smax(z, -.46 + 3.42 * softbox(x, y, -10.5, 10.5, 11, 40, 2.4), .5); z = smax(z, -.46 + 1.5 * softbox(x, y, 16.6, -6.6, 40, 40, 2.4), .5); z = smax(z, -.46 + 1.0 * softbox(x, y, -40, 0.6, -15.2, 40, 2.6), .5); z = smax(z, -.46 + 3.0 * softbox(x, y, -40, 10.4, -10, 40, 2.4), .5)
    for cx, cy, h_, r in HILLS: d = math.hypot(x - cx, y - cy) / r; z = smax(z, -.46 + (h_ + .46) * math.exp(-d * d), .8)
    return z + .3 * sm(.9, 1, max(abs(x) / 55, abs(y - YC) / 51))
HILLS = [(-50, 10, 3.4, 8), (-50, 28, 4.6, 9), (-40, 44, 5.0, 9), (-22, 47, 4.4, 8), (2, 46, 3.8, 9), (24, 46, 5.2, 9), (44, 44, 5.4, 9), (50, 26, 4.2, 9), (51, 6, 3.4, 8), (50, -14, 2.6, 7), (50, -36, 2.4, 7), (-51, -14, 2.4, 8), (-50, -32, 1.8, 8), (-36, 16, 2.2, 7), (30, 18, 2.4, 7), (4, 32, 3.6, 7), (28, -44, 1.6, 7), (-4, -46, 1.2, 6)] # سفوح رمل وصخر عند الأطراف
def dig(x, y):
    p = Point(x, y); d = min(p.distance(RIVER), 9); ds = SOUTH.distance(p) if y < -20 else 9; q = min(p.distance(P1), p.distance(P3)); s = p.distance(P2); o = HW('infiraj', (0, 11.4, 0)); r = math.hypot(x - o.x, y - o.y); lk = math.hypot((x - 29.4) / 4.6, (y - 31.4) / 3.1); ms = sm(-41.6, -44.5, y); return 1.1 * (1 - sm(.8, 1.12, lk)) + max(.72 * (1 - sm(.0, .75, d)), lerp(1.05, natural(x, y) + 1.3, ms) * (1 - sm(lerp(1.0, 1.75, ms), lerp(3.0, 3.3, ms), ds))) + 1.0 * (1 - sm(-.02, .5, q)) + .45 * (1 - sm(.0, .9, s)) + 1.1 * (1 - sm(1.5, 1.8, r))
ROADS = Roads(H); YC = -1.4; OUT = [(x, y + YC) for x, y in super_(55.4, 51, 5, .022, 4.0, 200)]; OUT = [q for i, p in enumerate(OUT) for u in [OUT[(i + 1) % len(OUT)]] for n_ in [5 if SOUTH.distance(Point(*p)) < 5 and p[1] < -40 else 1] for q in [(lerp(p[0], u[0], j / n_), lerp(p[1], u[1], j / n_)) for j in range(n_)]]; L = Land(H, OUT, natural, {ID['muallaq']: -3.5}, rings=74, dig=dig, blend=1.7, mat='sand', center=(0, YC), roads=ROADS.points(), cut=(.8, 1.5, .55)); W.put('base', L.mesh, None, 1); W.size['base'] = 2048
DL = dict(flame='gold', furja='rock4', khos='rope', slide='slide', arrow='white', body='rock3', under='rock2', wall='rock2', wall2='rock3', plinth='ped', cool='teal', beam='wood', beam2='wood2', strata=('rock1', 'rock2', 'rock3', 'rock2', 'rock4'), hajiz='strata', rock=('rock1', 'rock2', 'rock3', 'rock4'), stone='rock3', trim='white', soil='moss', sadu=('red', 'dark', 'white', 'gold'), mass=('rock4', 'rock1', 'rock2', 'rock3', 'rock1', 'rock2'), cap='rock3', scrub='leaf', flower='bloom', fruit=('dates', 'red', 'gold'), jar='rock1', trunk='trunk', cutwood='wood2', iron='metal') # الرحلات: أعمدة حجر رملي بطبقاتها، وسقالات خشب
STY = dict(maabar=dict(carry='wood', house='column'), sayl=dict(carry='trunk', house='dakka'), jalameed=dict(carry='column', house='column'), mizan=dict(carry='wood', house='dakka'), ballur=dict(carry='column', house='column', peg='ballur'), amidah=dict(carry='column', house='column', step=4.4), shallal=dict(carry='wood', house='column', step=4), muallaq=dict(carry='column', house='column', step=5), infiraj=dict(carry='wood', house='column', step=4.4))
JR = [Journey(W, h, i, {**DL, **STY[h.h['id']]}, 5, L.z) for i, h in enumerate(H)]; [j.build(lambda x, y, z: ROADS.block(x, y, z) or RIVER.distance(Point(x, y)) < .3) for j in JR]
FOOT = unary_union([Polygon([tuple((j.h.M @ Vector((x, y, 0)))[:2]) for x, y in f.exterior.coords]) for j in JR for f in j.foot]); _clear = L.clear
SET = dict(tomb=(-42.6, -37.4, 6.2), farm=(-40.4, -21.4, 6.4), caravan=(39.4, -29.6, 4.6), camp=(41.6, -43.4, 5.8), lake=(29.4, 31.4, 8.4), span=(-38.4, -4.4, 6.8)) # واجهة منحوتة، ومزرعة، وقافلة، ومخيّم، وغدير، وجسر حبال: x, y, نصف القطر
FREE = [0]; ZONE = unary_union([Point(x, y).buffer(r) for x, y, r in SET.values()])
def clear(x, y, r=.5, tall=1.7): return _clear(x, y, r) and (FREE[0] or ZONE.distance(Point(x, y)) > r * .7) and FOOT.distance(Point(x, y)) > r and ROADS.free(x, y, r + .3, tall + r * .5)
L.clear = clear; W.put('base', L.sides(('s1', 's2', 's3', 's2', 's4'), (.7, 1.9, 2.6, 3.9, 5.2), 5, lo=-.5), None, .45)
W.water(unary_union([RIVER, SOUTH.buffer(2.7, quad_segs=6)]).intersection(L.poly.buffer(-.02)), -.66, .3)
def meadow(g, w0=.2, seed=0): # عشب على الضفة: حافته متموجة ناعمة، ويتبع الأرض
    for q in (g.geoms if hasattr(g, 'geoms') else [g]):
        n = int(q.exterior.length / .4); P = [q.exterior.interpolate(i * q.exterior.length / n) for i in range(n)]; ok = []; V = []
        for i in range(n):
            a, b = P[i - 1], P[(i + 1) % n]; d = Vector((b.x - a.x, b.y - a.y)).normalized(); nv = Vector((d.y, -d.x)); nv = -nv if q.contains(Point(P[i].x + nv.x * .1, P[i].y + nv.y * .1)) else nv; u = i * .4; k = max(.0, w0 + .75 * noise.noise(Vector((u * .23, seed, 1))) + .3 * noise.noise(Vector((u * .8, seed, 4))) + .55); L_ = [Vector((P[i].x, P[i].y)) + nv * t for t in (-.12, k * .4, k * .75, k)]; ok.append(P[i].y > -41.6 and all(L.poly.buffer(-.3).contains(Point(p.x, p.y)) and all(f.distance(Point(p.x, p.y)) > .16 for f, _ in L.foot) for p in L_) and k > .16); V += [(p.x, p.y, L.z(p.x, p.y) + .014) for p in L_]
        F = [(i * 4 + e, i * 4 + e + 1, ((i + 1) % n) * 4 + e + 1, ((i + 1) % n) * 4 + e) for i in range(n) if ok[i] and ok[(i + 1) % n] for e in range(3)]; m = Mesh(); m.add(V, F, ['moss' if noise.noise(Vector((V[f[0]][0] * .5, V[f[0]][1] * .5, 3))) > .16 else 'grass' for f in F]); W.decal('base', m)
meadow(RIVER)
ED = L.edge; cs = Mesh(); PQ = [] # مقطع الماء عند حافة اللوح
for i, p in enumerate(ED):
    u = ED[(i + 1) % len(ED)]
    if SOUTH.distance(Point(p[0], p[1])) > 4 and SOUTH.distance(Point(u[0], u[1])) > 4 or p[1] > -40: continue
    if p[2] < -.66: PQ.append(p)
    if (p[2] < -.66) != (u[2] < -.66): t = (-.66 - p[2]) / (u[2] - p[2]); PQ.append(tuple(lerp(a, b, t) for a, b in zip(p, u)))
n_ = len(PQ); cs.add([(x * 1.0006, y * 1.0006, z - .03) for x, y, z in PQ] + [(x * 1.0006, y * 1.0006, -.655) for x, y, z in PQ], [(j, j + 1, n_ + j + 1, n_ + j) for j in range(n_ - 1)], 'teal'); print('مقطع الماء', n_, [round(p[0], 1) for p in PQ][:3], round(min(p[2] for p in PQ), 2)); W.put('base', cs)
for sd in (-1, 1): # ضفة ناعمة تغطي تعرّج الأرض عند النهر العريض
    CUT = SOUTH.intersection(L.poly.buffer(-.03)); CUT = CUT if CUT.geom_type == 'LineString' else max(CUT.geoms, key=lambda q: q.length); n_ = int(CUT.length / .5); C_ = [CUT.interpolate(k * CUT.length / n_) for k in range(n_ + 1)]; V_ = []; N_ = 0
    for k in range(n_ + 1):
        a, b = C_[max(0, k - 1)], C_[min(n_, k + 1)]; d = Vector((b.x - a.x, b.y - a.y, 0)).normalized(); s_ = Vector((-d.y, d.x, 0)) * sd; w = .16 * sin(k * .7 + sd) + .1 * sin(k * 1.9)
        if not L.poly.buffer(-.06).contains(C_[k]): break
        for o_, z_ in ((1.7, -1.05), (2.1, -.72), (2.4, -.54), (2.75 + .12 * sin(k * 1.3 + sd), None), (3.15 + .3 * noise.noise(Vector((k * .4, sd, 2))), None), (4.0, 0)): q = Vector((C_[k].x, C_[k].y, 0)) + s_ * (o_ + w); V_.append((q.x, q.y, z_ if z_ else L.z(q.x, q.y) + (.05 if z_ is None else -.14)))
        N_ += 1
    b_ = Mesh(); g_ = lambda k: 'grass' if C_[k].y < -41.9 and (k * 7 + sd) % 11 < 9 else 'sand'; b_.add(V_, [((k * 6 + e, k * 6 + e + 1, k * 6 + e + 7, k * 6 + e + 6) if sd < 0 else (k * 6 + e + 6, k * 6 + e + 7, k * 6 + e + 1, k * 6 + e)) for k in range(N_ - 1) for e in range(5)], [('bed', 'bed', g_(k), g_(k) if g_(k) == 'sand' or k % 5 else 'moss', 'sand')[e] for k in range(N_ - 1) for e in range(5)]); W.put('base', b_)

# ---------- الجبال: أعمدة شاهقة على الأطراف، والوادي مفتوح من جهة اللاعب ----------
rocks = Mesh(); RB = []
def peak(x, y, r, hh, s, n=20, zb=None, sq=1.0):
    if not L.clear(x, y, r * .9, 1.9) or (zb is None and ROADS.view.distance(Point(x, y)) < r * .9): return
    z = L.z(x, y) if zb is None else zb; rocks.join(pillar(r, hh, s, -1.2, n, z, squash=sq), T(x, y, z)); RB.append((x, y, r * 1.12))
PK = [ # (x, y, نصف القطر, الارتفاع)
 (-29.2, -14.0, 2.0, 5.2), (-28.4, -8.6, 2.5, 8.0), (-29.0, -3.0, 2.6, 10.4), (-27.2, 2.2, 2.4, 9.2), (-28.8, 7.0, 2.8, 12.4), (-26.4, 11.8, 2.7, 11.2), (-27.4, 17.4, 3.1, 13.6), (-23.0, 21.8, 3.0, 12.2), (-17.2, 23.2, 2.8, 10.4), (-20.8, 16.8, 2.4, 8.4), (-15.6, 17.4, 2.0, 7.6), (-11.8, 21.6, 2.5, 11.6), (-9.2, 16.4, 1.7, 6.6),
 (28.8, -13.4, 2.0, 5.8), (28.4, -7.2, 2.3, 8.2), (29.2, -1.0, 2.6, 10.8), (28.0, 5.0, 2.5, 9.6), (29.0, 11.2, 2.9, 12.8), (25.2, 16.6, 2.8, 11.4), (27.8, 21.0, 2.6, 13.2), (20.6, 21.6, 2.9, 12.6), (15.4, 17.0, 2.3, 8.8), (14.6, 22.4, 2.6, 11.0), (10.8, 18.6, 1.8, 7.2), (20.0, 14.2, 1.7, 6.2),
 (-13.6, 9.2, 1.7, 5.6), (-11.6, 4.6, 1.5, 4.8), (13.2, 9.6, 1.9, 6.4), (12.4, 4.2, 1.5, 4.6)]
for i, (x, y, r, hh) in enumerate(PK): peak(x, y, r, hh, i * 5 + 3, 24 if r > 2.3 and y < 15 else 20, sq=.9 + .2 * ((i * 7) % 3) / 2)
for k, (r, hh, s, l, lo, d, sq) in enumerate(((2.2, 8.4, 12, 4, .34, .3, .76), (2.6, 11.4, 23, 5, .3, .3, .78), (1.9, 5.0, 35, 4, .4, .24, .74), (3.0, 13.4, 86, 5, .34, .34, .86))): W.proto(f'amud{k}', pillar(r * 1.06, hh, s, -1.4, 20, 0, lobes=l, dome=d, low=lo, squash=sq)) # رؤوس مستوية ومدرّجة وقاعدة عريضة: كانت مدوّرة الرأس بطوق فاتح فتشبه شخصًا ملثمًا
r4 = random.Random(17); FAR = []
for _ in range(5000):
    if len(FAR) > 74: break
    x, y = r4.uniform(-54, 54), r4.uniform(-49, 48); k = r4.randrange(4); r = (2.2, 2.6, 1.9, 3.0)[k]; e = max(abs(x) / 55, abs(y - YC) / 51)
    if not L.poly.buffer(-1.2).contains(Point(x, y)) or ROADS.view.distance(Point(x, y)) < r * 1.1 or (e < .62 and r4.random() > .12) or (y < -20 and r4.random() > .35) or RIVER.distance(Point(x, y)) < r + 1: continue
    q = r4.uniform(.72, 1.2)
    if not L.clear(x, y, r * q * 1.05, 2.2) or any(math.hypot(x - a, y - b) < (r * q + c) * 1.02 for a, b, c in RB): continue
    RB.append((x, y, r * q * 1.12)); FAR.append(1); W.inst(f'amud{k}', x, y, L.z(x, y), r4.uniform(0, 6.28), q, r4.uniform(-1, 1))
# القوس الصخري: عمودان وجسر من الصخر بينهما، خلف الحفرة الأخيرة
A0, A1 = (-4.4, 25.2), (6.4, 25.2); za = 2.4; [peak(x, y, 1.75, 7.6, 60 + i, 22, za) for i, (x, y) in enumerate((A0, A1))]; AR = Mesh(); n = 20; ks = 14; V = []
for i in range(n + 1):
    t = i / n; a = pi * (1 - t); cx = 1.0 + 5.0 * cos(a) * 1.02; cz = za + 5.4 + 3.3 * sin(a) ** .8 if 0 < t < 1 else za + 5.4; r_ = 1.15 + .5 * abs(cos(a)) ** 2 + .16 * noise.noise(Vector((t * 6, 1, 3)))
    d = Vector((-sin(a) * -1, 0, cos(a) * -.66)).normalized(); u = Vector((0, 1, 0)); w_ = d.cross(u)
    for k in range(ks): b = TAU * k / ks; q = 1 + .12 * noise.noise(Vector((cos(b) * 1.4, sin(b) * 1.4, t * 7))); V.append(tuple(Vector((cx, 25.2, cz)) + (u * cos(b) * 1.05 + w_ * sin(b) * .95) * r_ * q))
F = [(i * ks + k, i * ks + (k + 1) % ks, (i + 1) * ks + (k + 1) % ks, (i + 1) * ks + k) for i in range(n) for k in range(ks)]; AR.add(V, F, 'rock1')
for zc in [l[0] for l in LAY if za < l[0] < za + 11]: # تُقطع الأوجه عند حدود الطبقات، فتبين خطوطها كخطوط الأعمدة
    nm = Mesh(); nm.v = list(AR.v)
    for f in AR.f:
        zz = [AR.v[j][2] - zc for j in f]
        if min(zz) > -1e-4 or max(zz) < 1e-4: nm.f.append(f); nm.m.append('rock1'); continue
        up, dn = [], []
        for j, k in zip(f, f[1:] + f[:1]):
            a, b = AR.v[j][2] - zc, AR.v[k][2] - zc; (up if a >= 0 else dn).append(j)
            if (a >= 0) != (b >= 0): t = a / (a - b); nm.v.append(tuple(Vector(AR.v[j]).lerp(Vector(AR.v[k]), t))); up.append(len(nm.v) - 1); dn.append(len(nm.v) - 1)
        for q in (up, dn): (nm.f.append(tuple(q)), nm.m.append('rock1')) if len(q) > 2 else None
    AR = nm
AR.m = [layer(sum(AR.v[j][2] for j in f) / len(f))[1] for f in AR.f]; rocks.join(AR)
r2 = random.Random(6); n = 0; tries = 0
while n < 150 and tries < 15000: # صخور ساقطة عند أقدام الأعمدة، وقليل في الوادي
    tries += 1; x, y = r2.uniform(-54, 54), r2.uniform(-51, 48); nr = min(math.hypot(x - a, y - b) - r for a, b, r in RB)
    if not L.poly.buffer(-.5).contains(Point(x, y)) or (nr > 1.4 and r2.random() > .05) or RIVER.distance(Point(x, y)) < .5: continue
    r = r2.uniform(.3, 1.0) * (1 if nr < 1.2 else .7)
    if not L.clear(x, y, r + .15) or any(math.hypot(x - a, y - b) < (r + c) * .62 for a, b, c in RB): continue
    RB.append((x, y, r)); n += 1; stone(x, y, L.z(x, y) + r * r2.uniform(-.1, .2), r * 1.08, n * 5 + 1)
# ---------- الشلال الذي يغذي الحفرة السابعة: من شق بين عمودين ----------
WF = Mesh(); o = HW('shallal', (4.45, 3.6, 0)); zt = 8.1; zb = 2.94; ns = 16 # يسقط من صخرة غرب الحفرة، ووجهه إلى الشرق
def sheet(w_, C, mat, wob, seed): # ستارة ماء بخطوط بيضاء وزرقاء
    for i in range(ns):
        k = noise.noise(Vector((i * .9 + seed, 2, 1))); ya, yb = lerp(-w_, w_, i / ns), lerp(-w_, w_, (i + 1) / ns); WF.add([(o.x + dx + wob * k * min(1, j), o.y + y * (1 - .15 * j / len(C)), zt + dz) for j, (dx, dz) in enumerate(C) for y in (ya, yb)], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(len(C) - 1)], mat[0] if k > -.05 else mat[1])
peak(o.x - 2.0, o.y - 2.35, 1.8, 7.6, 91, 22, 1.4); peak(o.x - 1.9, o.y + 2.4, 1.85, 8.8, 95, 22, 1.4); rocks.join(mesa([(o.x - .1, o.y - 1.15), (o.x - .1, o.y + 1.15), (o.x - 2.8, o.y + 1.15), (o.x - 2.8, o.y - 1.15)], .6, zt - .06, 17, 0, .0, .12, 'rock3', .1, .9, .5)); WF.join(prism([(o.x - 2.6, o.y - .8), (o.x - .14, o.y - 1.0), (o.x - .14, o.y + 1.0), (o.x - 2.6, o.y + .8)], zt - .1, zt + .01, 'fall'))
sheet(.95, [(-1.3, .03), (-.5, .03), (-.02, .0), (.16, -.26), (.26, -1.0), (.32, -2.4), (.38, -4.0), (.42, zb - zt)], ('foam', 'fall'), .035, 0)
for i in range(14): a_ = TAU * i / 14; WF.join(rock(rnd.uniform(.1, .2), i, 1, 'foam', .3, .8), T(o.x + .46 + .3 * cos(a_), o.y + .82 * sin(a_), zb + .02))
W.put('rocks', rocks, None, 1); W.put('base', WF, None, .5)

# ---------- النخيل والقصب والدفلى ----------
def reeds(seed=0, k=20, hh=1.1):
    r = random.Random(seed); m = Mesh()
    for i in range(k):
        a = r.uniform(0, TAU); q = .3 * math.sqrt(r.random()); x, y = q * cos(a), q * sin(a); b = r.uniform(0, TAU); L_ = hh * r.uniform(.65, 1.15); d = Vector((cos(b), sin(b), 0)); s_ = Vector((-sin(b), cos(b), 0)) * .026; P = [Vector((x, y, -.05)) + d * (.34 * L_ * t * t) + Vector((0, 0, L_ * (t - .16 * t * t))) for t in (0, .4, .75, 1)]; m.add([tuple(p + s_ * w) for p, w in zip(P, (1, 1, .7, .1))] + [tuple(p - s_ * w) for p, w in zip(P, (1, 1, .7, .1))], [(j, j + 1, j + 5, j + 4) for j in range(3)] + [(j + 4, j + 5, j + 1, j) for j in range(3)], 'leaf3' if i % 3 else 'leaf')
        if i % 5 == 0: e = P[-1]; m.join(tube([tuple(e - Vector((0, 0, .12))), tuple(e + Vector((0, 0, .1))), tuple(e + d * .05 + Vector((0, 0, .24)))], .036, 5, 'rope', taper=lambda t: .5 + 1.1 * sin(pi * min(1, t + .1))))
    return m
def diflah(seed=0): # دفلى: شجيرة بزهر وردي
    r = random.Random(seed); m = Mesh(); [m.join(rock(r.uniform(.28, .4), seed + i, 2, 'leaf2' if i % 2 else 'leaf', .3, .95), T(r.uniform(-.24, .24), r.uniform(-.24, .24), .24 + .17 * (i % 3))) for i in range(4)]
    for i in range(13): a = r.uniform(0, TAU); e = r.uniform(.1, 1.3); p = Vector((cos(a) * cos(e) * .5, sin(a) * cos(e) * .5, .32 + sin(e) * .44)); m.join(rock(r.uniform(.05, .08), i, 1, 'bloom', .2, .8), Matrix.Translation(p))
    return m
for k, a in (('palmA', palm(3.4, 1)), ('palmB', palm(2.5, 4)), ('palmC', palm(4.3, 7, size=1.1))): W.proto(k, a, .55)
W.proto('reedA', reeds(1), 1); W.proto('reedB', reeds(2, 16, .8), 1); W.proto('diflah', diflah(3), .3); W.proto('stone', boulder(.3, 4, .7, 2)); W.proto('stone2', boulder(.3, 6, .75, 2))
PL = [(-25.0, -21.6), (-25.4, -17.0), (-24.8, -10.2), (-18.6, -9.2), (-14.9, -8.8), (-12.6, -9.2), (-8.2, -9.4), (-8.0, -14.6), (-8.4, -20.4), (-5.4, -22.0), (-4.9, -13.2), (4.8, -11.8), (4.9, -23.6), (4.6, -17.2), (16.6, -14.4), (16.8, -20.6), (17.2, -10.0), (26.2, -20.8), (26.6, -11.4), (16.0, -4.4), (11.4, -5.4), (13.6, -8.4), (8.6, -5.8), (-11.0, -4.2), (-14.4, -3.2), (-24.6, -4.8), (-16.0, .4), (-15.6, 5.0), (8.8, .6), (8.6, 8.8), (8.4, 13.4), (-7.0, 8.4), (-7.4, 12.6), (6.6, 22.0), (-5.6, 21.4), (26.0, 1.8), (17.0, 4.8), (16.4, 9.6), (24.6, 9.8), (-9.4, .6), (9.8, -1.0), (-6.8, -6.8), (7.0, -4.4), (28.4, -23.0), (-29.0, -20.4), (-28.0, -24.0)]; j = 0; PL += [q for q in [(rnd.uniform(-52, 52), rnd.uniform(-49, 40)) for _ in range(170)] if L.poly.buffer(-1).contains(Point(*q)) and L.z(*q) < 2.6]; PL += [(p.x + s_ * rnd.uniform(1.4, 2.6), p.y) for k in range(9) for s_ in (-1, 1) for p in [Vector((-17, -26 - 2.6 * k))]]; PL = [p for i, p in enumerate(PL) if all(math.dist(p, q) > 2.5 for q in PL[:i])]
for i, (x, y) in enumerate(PL):
    if L.clear(x, y, .55) and RIVER.distance(Point(x, y)) > .25 and all(math.hypot(x - a, y - b) > r + .25 for a, b, r in RB): W.inst(('palmA', 'palmB', 'palmC')[(i * 5) % 3], x, y, L.z(x, y) - .05, i * 1.7, rnd.uniform(.9, 1.15), rnd.uniform(-1, 1)); j += 1
ed = [q for g in [RIVER] for q in (list(g.exterior.coords) if g.geom_type == 'Polygon' else [])]; Lr = RIVER.exterior.length if RIVER.geom_type == 'Polygon' else 0; c_ = 0
for i in range(int(Lr / .5)):
    p = RIVER.exterior.interpolate(i * .5); x, y = p.x + rnd.uniform(-.25, .25), p.y + rnd.uniform(-.25, .25)
    if not L.clear(x, y, .34) or not L.poly.buffer(-.6).contains(Point(x, y)) or rnd.random() < .34 or any(math.hypot(x - a, y - b) < r * .9 for a, b, r in RB): continue
    k = i % 7; nm_ = 'diflah' if k == 3 else 'stone' if k in (1, 5) else 'reedA' if k % 2 else 'reedB'; W.inst(nm_, x, y, max(L.z(x, y), -.8) - .03, i * 1.3, rnd.uniform(.75, 1.25), rnd.uniform(-1, 1), 1); c_ += 1
for i in range(2400):
    x, y = rnd.uniform(-53, 53), rnd.uniform(-50, 47)
    if c_ > 420: break
    if not L.clear(x, y, .4) or RIVER.distance(Point(x, y)) < .3 or any(math.hypot(x - a, y - b) < r * .9 for a, b, r in RB): continue
    W.inst(('stone', 'stone2', 'diflah', 'stone2', 'reedB')[i % 5], x, y, L.z(x, y) - .02, i, rnd.uniform(.4, 1.1), rnd.uniform(-1, 1), 1); c_ += 1

# ---------- عريش السعف ومجلسه، وجسر صغير على العين ----------
def arish(x, y, rz):
    m = Mesh(); L_, D_ = 2.6, 2.0
    for a in (-1, 0, 1):
        for b in (-1, 1): logs(m, [(a * L_ / 2, b * D_ / 2, -.1), (a * L_ / 2, b * D_ / 2, 1.5 + .12 * (b > 0))], .07)
    for b in (-1, 1): m.join(tube([(-L_ / 2 - .2, b * D_ / 2, 1.54 + .12 * (b > 0)), (L_ / 2 + .2, b * D_ / 2, 1.54 + .12 * (b > 0))], .05, 6, 'trunk'))
    r = random.Random(2)
    for i in range(26): t = i / 25; X_ = lerp(-L_ / 2 - .25, L_ / 2 + .25, t); w = .1; z = lambda v: 1.6 + .06 * v + .03 * r.uniform(-1, 1); m.add([(X_ - w, -D_ / 2 - .4 + r.uniform(-.1, .1), z(-1) - .06), (X_ + w, -D_ / 2 - .4, z(-1) - .06), (X_ + w * .8, 0, z(0) + .09), (X_ - w * .8, 0, z(0) + .09), (X_ + w, D_ / 2 + .4 + r.uniform(-.1, .1), z(1)), (X_ - w, D_ / 2 + .4, z(1))], [(0, 1, 2, 3), (3, 2, 4, 5), (3, 2, 1, 0), (5, 4, 2, 3)], 'leaf3' if i % 3 else 'dates' if i % 2 else 'leaf')
    m.join(box(-1.15, -.8, .0, 1.15, .8, .035, 'red')); m.join(box(-1.05, -.7, .03, 1.05, .7, .042, 'rim')); m.join(box(-.95, -.6, .035, .95, .6, .046, 'red')); [m.join(box(q - .27, .5, .04, q + .27, .8, .2, 'white' if k % 2 else 'inlay')) for k, q in enumerate((-.8, 0, .8))]
    m.join(lathe([(.1, .04), (.12, .1), (.09, .2), (.13, .3), (.05, .42), (.02, .5)], 12, 'gold', cap=False), T(-.3, -.1)); [m.join(lathe([(.03, .04), (.05, .1)], 8, 'white'), T(.05 + .14 * k, -.12 + .06 * k)) for k in range(3)]; W.put('base', m, T(x, y, L.z(x, y) + .01, rz=rz), .9)
arish(-7.0, -17.4, 1.2); arish(16.8, -7.2, -.3) if L.clear(16.8, -7.2, 1.7) else None
def footbridge(x, y, rz, L_=2.9):
    m = Mesh(); n = 11
    for i in range(n): t = (i + .5) / n; X_ = lerp(-L_ / 2, L_ / 2, t); z = .34 * sin(pi * t); m.join(box(-.115, -.42, -.03, .115, .42, .025, 'wood2' if i % 3 else 'wood'), T(X_, 0, z, ry=-.34 * pi / L_ * cos(pi * t)))
    for s_ in (-1, 1): m.join(tube([(lerp(-L_ / 2, L_ / 2, t), s_ * .4, .34 * sin(pi * t) + .42) for t in [i / 8 for i in range(9)]], .028, 6, 'rope')); [m.join(tube([(lerp(-L_ / 2, L_ / 2, t), s_ * .4, .34 * sin(pi * t) - .05), (lerp(-L_ / 2, L_ / 2, t), s_ * .4, .34 * sin(pi * t) + .46)], .035, 6, 'wood')) for t in (.02, .35, .65, .98)]
    W.put('base', m, T(x, y, -.4, rz=rz), .8)
footbridge(-16.9, -11.6, 0); footbridge(-10.6, -7.6, 1.45)
for k, c in enumerate(([(-18.6, -10.4), (-16.9, -11.6), (-15.2, -10.6), (-13.0, -9.4)], [(-10.4, -9.4), (-10.5, -7.4), (-10.4, -5.6), (-7.8, -8.0), (-4.6, -9.6)], [(-2.4, -10.0), (1.4, -10.4), (4.8, -10.0), (8.4, -9.4)], [(8.6, -9.6), (12.6, -9.4), (16.4, -8.8), (19.6, -9.6), (22.0, -8.8), (22.4, -7.2)], [(17.8, 5.6), (14.6, 3.0), (12.0, 1.0), (8.6, 2.8), (7.4, 7.0)])): L.trail(W, c, .55, k + 1, mat=None)
# ============ مشاهد العالم الكبير ============
W.size['dar'] = 1024; D_ = Mesh(); rn = random.Random(21); FREE[0] = 1; gz_ = lambda x, y: L.z(x, y); put = lambda m, x, y, rz=0, dz=0, k=1: D_.join(m, T(x, y, gz_(x, y) + dz, rz=rz) @ Matrix.Scale(k, 4))
def low(cx, cy, r): return min(gz_(cx + r * cos(TAU * k / 10), cy + r * sin(TAU * k / 10)) for k in range(10))
# واجهة الأنباط: جبل صغير منحوت، ونخلتان، وجمل بارك
cx, cy, _ = SET['tomb']; a_ = -.32; M_ = T(cx, cy, low(cx, cy, 4) + .1, rz=a_); TB = Mesh(); wz = M_.translation.z; TB.join(mesa([(-3.5, .5), (3.5, .5), (4.0, 4.4), (-4.0, 4.4)], -1.2, 7.9, 12, wz, .1, .16, 'rock2', .1, .9, .55)); TB.join(nabat(4.8, 6.6, 'rock3', 'dark', 'rock2'), T(0, .06, .5))
for x, y, r_, hh, s_ in ((-4.9, 2.6, 2.2, 10.2, 5), (4.9, 2.9, 2.3, 11.6, 9), (-1.2, 5.4, 2.5, 12.6, 14), (2.8, 5.8, 2.1, 9.4, 18)): TB.join(pillar(r_, hh, s_, -1.2, 18, wz), T(x, y, 0))
D_.join(TB, M_); q = M_ @ Vector((3.1, -2.6, 0)); put(camel('sand', 'red', 'gold', sit=True), q.x, q.y, 2.4); q = M_ @ Vector((-3.3, -2.2, 0)); W.inst('palmB', q.x, q.y, gz_(q.x, q.y) - .05, 1, 1.05, .4); q = M_ @ Vector((4.9, -1.2, 0)); W.inst('palmA', q.x, q.y, gz_(q.x, q.y) - .05, 2, 1.0, -.4)
# المزرعة: أحواض، وعريش، وشاحنة بطيخ، وماعز
cx, cy, _ = SET['farm']; zf = max(gz_(cx - 1.4 + dx, cy + .6 + dy) for dx in (-2.6, 0, 2.6) for dy in (-2.6, 0, 2.6)); D_.join(plots(3, 3, 1.7, ('leaf', 'leaf2', 'bloom'), 'rock2', 'bed', .4), T(cx - 1.4, cy + .6, zf + .06, rz=.1)); arish(cx + 4.2, cy + 1.6, 1.4); put(truck('white', 'red', 'melon', 1.0), cx + 1.4, cy - 4.0, .35)
for x, y, k in ((-5.4, 2.4, 0), (-5.6, -1.4, 1), (-4.6, -4.2, 0), (2.2, 4.6, 1), (-1.8, 5.0, 0), (5.6, -1.8, 1)): W.inst('palmA' if k else 'palmC', cx + x, cy + y, gz_(cx + x, cy + y) - .05, x + y, 1, x / 6)
# القافلة: أربعة جِمال يربطها حبل
cx, cy, _ = SET['caravan']; CP = [(-3.7, .9, .12), (-1.35, .75, -.1), (1.0, .35, -.25), (3.3, -.35, -.36)]; CL = [('rock3', 'teal', 'white', 1), ('sand', 'red', 'gold', 2), ('trunk', 'white', 'red', 1), ('sand', 'teal', 'gold', 2)]
for (x, y, rz), (c, c2, c3, st) in zip(CP, CL): put(camel(c, c2, c3, step=st), cx + x, cy + y, rz)
for (x0, y0, r0), (x1, y1, r1) in zip(CP, CP[1:]): a = Vector((cx + x0 + 1.12 * cos(r0), cy + y0 + 1.12 * sin(r0), gz_(cx + x0, cy + y0) + 1.72)); b = Vector((cx + x1 - .8 * cos(r1), cy + y1 - .8 * sin(r1), gz_(cx + x1, cy + y1) + 1.2)); D_.join(tube([tuple(a), tuple((a + b) / 2 - Vector((0, 0, .22))), tuple(b)], .018, 4, 'rope'))
# المخيّم: خيام ملوّنة، ونار، وشاحنة، وفوانيس بين نخلتين
cx, cy, _ = SET['camp']; [put(domet(c, c2, r_), cx + x, cy + y, rz) for c, c2, r_, x, y, rz in (('red', 'white', 1.25, -3.2, 2.2, .7), ('teal', 'glow', 1.1, .2, 3.4, 0), ('white', 'bloom', 1.2, 3.4, 1.8, -.7))]; put(fire(), cx, cy - .6); W.put('base', Mesh(), None, 1); put(truck('teal', 'white', 'bags', 1.0), cx - 4.2, cy - 2.6, .5)
for x, y in ((-5.0, .4), (4.9, -1.0)): W.inst('palmC', cx + x, cy + y, gz_(cx + x, cy + y) - .05, x, 1, 0)
D_.join(lamps((cx - 5.0, cy + .4, gz_(cx - 5, cy) + 3.6), (cx + 4.9, cy - 1.0, gz_(cx + 4.9, cy - 1) + 3.6), .9, 11)); [D_.join(ellipsoid(.36, .3, .15, c, 10, 5), T(cx + 1.7 * cos(a), cy - .6 + 1.7 * sin(a), gz_(cx, cy) + .1, rz=a)) for a, c in ((.2, 'red'), (1.3, 'gold'), (2.4, 'teal'), (3.6, 'white'))]
# الغدير: ماء بين الصخور في أعلى الوادي، ونخيل وقصب ودفلى
cx, cy, _ = SET['lake']; zc = low(cx, cy, 5.6) + .1; PN = [(cx + 4.4 * (1 + .18 * sin(3 * a + 1)) * cos(a), cy + 2.9 * (1 + .16 * sin(2 * a + .6)) * sin(a)) for a in [TAU * k / 30 for k in range(30)]]; W.water(Polygon(PN).buffer(.1), zc - .06, .34); D_.join(prism(ccw(PN), zc - 1.0, zc - .4, 'bed', 'bed')); D_.join(sweep([(.62, -.9), (.42, .0), (.14, .16), (-.2, .1), (-.4, -.42)], [(*p, zc) for p in PN], 'rock3', closed=True)); [stone(cx + 4.7 * (1 + .2 * sin(3 * a + 1)) * cos(a), cy + 3.2 * sin(a), zc + .02, rn.uniform(.26, .5), k * 7 + 2) for k, a in enumerate([TAU * k / 19 for k in range(19)])]
for k in range(16): a = TAU * k / 16 + rn.uniform(-.12, .12); q = rn.uniform(1.25, 1.6); x, y = cx + 4.4 * q * cos(a), cy + 3.2 * q * sin(a); W.inst(('palmA', 'palmC', 'palmB')[k % 3], x, y, gz_(x, y) - .05, k * 1.7, rn.uniform(.85, 1.15), rn.uniform(-1, 1))
for k in range(44): a = rn.uniform(0, TAU); q = rn.uniform(1.12, 1.62); x, y = cx + 4.4 * q * cos(a), cy + 2.9 * q * sin(a); W.inst(('reedA', 'diflah', 'reedB', 'reedA')[k % 4], x, y, max(gz_(x, y), zc) - .02, k, rn.uniform(.7, 1.25), rn.uniform(-1, 1), 1)
# واحة آخر الوادي: نخيل ودفلى وقصب خلف حلقة الكأس وعلى جانبيها (لا أمامها حتى لا تحجب اللاعب)، ونخيل على جانبي بستان النخيل
ow = HW('infiraj', (0, 11.4, 0)); RAD = math.radians; ok_ = lambda x, y, r: _clear(x, y, r) and not ROADS.block(x, y, 99) and all(math.hypot(x - a, y - b) > c * .92 + r * .6 for a, b, c in RB); nn = [0, 0, 0]
for k, (a, q) in enumerate(((8, 5.0), (24, 4.6), (40, 5.6), (55, 4.5), (70, 5.9), (86, 4.7), (101, 6.0), (117, 4.5), (133, 5.6), (150, 4.6), (166, 5.4), (184, 4.9), (78, 7.4), (110, 7.6), (-10, 5.6), (196, 5.8))):
    x, y = ow.x + q * cos(RAD(a)), ow.y + q * sin(RAD(a))
    if ok_(x, y, .45): W.inst(('palmC', 'palmA', 'palmB')[k % 3], x, y, gz_(x, y) - .05, k * 1.7, rn.uniform(.9, 1.2), rn.uniform(-1, 1)); nn[0] += 1
for k in range(46):
    a, q = RAD(rn.uniform(-14, 194)), rn.uniform(3.7, 5.4); x, y = ow.x + q * cos(a), ow.y + q * sin(a)
    if ok_(x, y, .3): W.inst(('reedA', 'diflah', 'reedB', 'diflah')[k % 4], x, y, gz_(x, y) - .02, k, rn.uniform(.7, 1.2), rn.uniform(-1, 1), 1); nn[1] += 1
SG = [a for a in W.D['holes'][ID['infiraj']]['art'] if a.get('kind') == 'saha'][2]
for k in range(12): # البستان مرفوع عن الأرض، فلا يظهر من النخل إلا الطويل
    s_ = -1 if k % 2 else 1; u, v = s_ * (SG['W'] / 2 + 1.75 + .35 * (k % 3)), 1.4 + (k // 2) * (SG['L'] - 2.4) / 5; p = HW('infiraj', tuple(SG['o'][i] + (SG['x'][i] if i < 2 else 0) * u + (SG['y'][i] if i < 2 else 0) * v for i in range(3)))
    if _clear(p.x, p.y, .4) and not ROADS.block(p.x, p.y, 99): W.inst('palmC', p.x, p.y, gz_(p.x, p.y) - .05, k * 2.1, max(1.0, (p.z - gz_(p.x, p.y) + 1.9) / 4.6), rn.uniform(-1, 1)); nn[2] += 1 # لا نخلة تطلع من أرض حفرة أخرى
print('نخيل الواحة والبستان', nn)
# جسر الحبال بين جبلين
cx, cy, _ = SET['span']; zs_ = max(gz_(cx - 4.6, cy), gz_(cx + 4.6, cy)); [D_.join(pillar(r_, hh, s_, -1.2, 18, gz_(cx + x, cy + y), dome=.35), T(cx + x, cy + y, gz_(cx + x, cy + y))) for x, y, r_, hh, s_ in ((-4.7, 0, 2.1, 7.9, 31), (4.7, .4, 2.2, 8.1, 37))]; D_.join(ropebridge((cx - 3.3, cy, zs_ + 7.7), (cx + 3.1, cy + .3, zs_ + 7.9), .8, .5))
# ماعز على الصخور، وألواح نقوش قرب المسارات
W.proto('maz', goat('white', 'trunk'), 0); W.proto('maz2', goat('trunk', 'rock3', .42), 0)
[W.inst('maz' if k % 3 else 'maz2', x, y, gz_(x, y) - .01, k * 2.3, 1.2, 0, 1) for k, (x, y) in enumerate(((-40.8, -24.0), (-39.6, -25.6), (-41.8, -25.2)))]
def spots(n, r_, lo, hi, seed, far=22): # أماكن خالية قرب المسارات، ووجهها إلى أقرب مسار
    from shapely.ops import nearest_points
    q = random.Random(seed); out = []; RD = unary_union([g for g, z in ROADS.tk])
    for _ in range(6000):
        if len(out) >= n: break
        x, y = q.uniform(-50, 50), q.uniform(-48, 42); p = Point(x, y); d = RD.distance(p)
        if not lo < d < hi or not L.clear(x, y, r_) or ZONE.distance(p) < r_ or RIVER.distance(p) < r_ + 1 or any(math.hypot(x - a, y - b) < c + r_ for a, b, c in RB) or any(math.hypot(x - a, y - b) < far for a, b, _ in out): continue
        e = nearest_points(RD, p)[0]; out.append((x, y, math.atan2(e.y - y, e.x - x) + pi / 2)); RB.append((x, y, r_ * .9))
    return out
for (x, y, rz), k, A in zip(spots(4, 2.7, 1.6, 8.5, 5, 14), range(4), ([(CAMEL, -1.0, -.1, 1.0), (IBEX, .7, .2, 1.0), (PALMG, .1, -.9, 1.0)], [(IBEX, -1.1, .1, 1.1), (IBEX, .2, -.6, .9), (SUN_, .9, .3, .9)], [(CAMEL, -1.2, .1, 1.1), (CAMEL, .5, -.5, 1.0), (SUN_, .7, .5, .8)], [(PALMG, -1.1, -.2, 1.2), (IBEX, .3, .1, 1.1), (CAMEL, .3, -.9, .8)])): put(glyphs(1.4, 40 + k * 7, A, 'rock4', 'rock3', thick=.68, foot=True), x, y, rz, -.16); print('لوح', round(x, 1), round(y, 1), round(rz, 2))
GO = [] # كل ماعز في مكان خالٍ، وبعيد عن غيره بطوله
for (x, y, rz), k in zip(spots(9, .9, 1.0, 5.5, 8, 9), range(9)):
    for e in range(1 + k % 3):
        for t in range(24):
            q = 0 if e == 0 and t == 0 else 1.25 + .12 * t; b = rz + e * 2.1 + t * 1.3; px, py = x + q * cos(b), y + q * sin(b)
            if L.clear(px, py, .85) and RIVER.distance(Point(px, py)) > .8 and all(math.hypot(px - u, py - v) > 1.35 for u, v in GO) and all(math.hypot(px - u, py - v) > c * .8 + .4 for u, v, c in RB if (u, v) != (x, y)): GO.append((px, py)); W.inst('maz' if (k + e) % 3 else 'maz2', px, py, gz_(px, py) - .01, rz + e * 1.9, rn.uniform(1.1, 1.4), rn.uniform(-.6, .6), 1); break
    print('ماعز', round(x, 1), round(y, 1))
W.put('dar', D_, None, 1)
B = Mesh(); B.join(lathe([(.01, -9.9), (75, -9.9), (77.4, -8.7), (77.4, -7.1), (76.2, -6.2), (73.6, -5.92), (52, -5.92), (51.8, -5.86), (.01, -5.86)], 120, 'wheel', cap=False)); B.join(dolab(-5.92, 52, 74.4)); W.put('base', B, T(0, YC, 0), .06)
if __name__ == '__main__': W.run()
