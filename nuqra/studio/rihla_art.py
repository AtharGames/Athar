"""نُقرة | يرسم الرحلات الطويلة فوق أشكال js/rihla.js: المسار وما يحمله، ومنصات الأماكن وبيوتها، وقطع كل مكان.
كل عالم يمرّر أسلوبه: Journey(W, H[i], i, look). والأبعاد كلها من التصادم نفسه، فلا يختلف الشكل عن اللعب."""
from course_art import *
import saha_art
UP = Vector((0, 0, 1))
LOOK = dict(khos='straw', rim='rim', lane='lane', slide='slide', arrow='white', body='mud', under='mud2', beam='wood', beam2='wood2', iron='metal', wall='mud2', wall2='mud', trim='white', dark='dark', hot='red', cool='teal', mark='inlay', gold='gold', plinth='ped', belt='tyre', carry='arch', house='bayt', step=3.4)
def dp(V, tol): # تبسيط خط (دوغلاس-بيوكر) في أي عدد من الأبعاد: أرقام النقاط الباقية
    keep = {0, len(V) - 1}; st = [(0, len(V) - 1)]
    while st:
        a, b = st.pop(); A, B = V[a], V[b]; d = [q - p for p, q in zip(A, B)]; l2 = sum(x * x for x in d) or 1e-9; best = tol; at = None
        for i in range(a + 1, b):
            w = [q - p for p, q in zip(A, V[i])]; u = max(0, min(1, sum(x * y for x, y in zip(w, d)) / l2)); e = math.sqrt(sum((x - u * y) ** 2 for x, y in zip(w, d)))
            if e > best: best = e; at = i
        if at is not None: keep.add(at); st += [(a, at), (at, b)]
    return sorted(keep)

class Journey:
    def __init__(s, W, h, i, look=None, seed=0, ground=None):
        s.W = W; s.h = h; s.i = i; s.L = {**LOOK, **(look or {})}; s.r = random.Random(seed * 31 + i); s.d = W.D['holes'][i]; s.G = h.ground; s.gz = (lambda x, y: (lambda w: ground(w.x, w.y) - s.d['at'][2] - .2)(h.M @ Vector((x, y, 0)))) if ground else (lambda x, y: h.ground); s.fix = Mesh(); s.dec = Mesh(); s.low = Mesh(); s.foot = []; s.roads = []; s.pads = []
        s.my = h.trip; s.tr = [a for a in s.my if a.get('skin') == 'track']

    # ---------- المسار ----------
    def road(s, a):
        """المسار: سطح أملس، وبطن كبطن الساقية، وأسهم تدل على الاتجاه"""
        P = a['P']; k = len(P[0]); I = dp([[*r[0], *r[-1]] for r in P], .006); R = [P[i] for i in I]; m = s.fix; L = s.L
        v = []; dz = .3; n = len(R) # مقطع مغلق: السطح، ثم الجانبان والبطن
        for r in R: A, B = Vector(r[0]), Vector(r[-1]); u = Vector((B.x - A.x, B.y - A.y, 0)).normalized(); v += [A, B, B + u * .15, B + u * .11 - UP * .2, B - u * .1 - UP * dz, A + u * .1 - UP * dz, A - u * .11 - UP * .2, A - u * .15]
        f = [(8 * i + q, 8 * i + 8 + q, 8 * i + 8 + (q + 1) % 8, 8 * i + (q + 1) % 8) for i in range(n - 1) for q in range(8)]; mt = ([L['slide']] * 2 + [L['body']] * 2 + [L['under']] + [L['body']] * 2 + [L['slide']]) * (n - 1); m.add([tuple(q) for q in v], f + [tuple(range(8)), tuple(range(8 * n - 8, 8 * n))[::-1]], mt + [L['body']] * 2)
        P = R; C = [(Vector(r[0]) + Vector(r[-1])) / 2 for r in P]; D = [0] # من الصفوف المبسّطة نفسها، فلا يغوص السهم تحت السطح
        for i in range(1, len(C)): D.append(D[-1] + (C[i] - C[i - 1]).length)
        s.roads.append((P, C, D)); w = (Vector(P[0][-1]) - Vector(P[0][0])).length
        if w > 1.3: # سهم كل مترين ونصف: إلى أين يمضي الطريق
            n = max(1, int((D[-1] - 1.6) / 2.6))
            for j in range(n):
                q = 1.2 + (D[-1] - 2.2) * (j + .5) / n; tip, sd, _ = s.at(P, D, q + .2); b, sb, _ = s.at(P, D, q); b2, sc, _ = s.at(P, D, q - .16); z = UP * .005
                for e in (-1, 1): V = [tip + z, b + sb * e * .3 + z, b2 + sc * e * .3 + z, s.at(P, D, q + .04)[0] + z]; s.dec.add([tuple(p) for p in V], [(0, 3, 2, 1) if e > 0 else (0, 1, 2, 3)], L['arrow'])
    @staticmethod
    def up(R): a, b, c = Vector(R[0][0]), Vector(R[0][-1]), Vector(R[1][0]); return (b - a).cross(c - a).z > 0
    @staticmethod
    def at(P, D, q): # نقطة الوسط، ويمين المسار، واتجاهه عند البعد q
        q = max(0, min(D[-1] - 1e-6, q)); i = max(1, next(i for i in range(len(D)) if D[i] > q)); t = (q - D[i - 1]) / max(1e-9, D[i] - D[i - 1]); A = Vector(P[i - 1][0]).lerp(Vector(P[i][0]), t); B = Vector(P[i - 1][-1]).lerp(Vector(P[i][-1]), t); u = (B - A).normalized(); return (A + B) / 2, u, Vector((-u.y, u.x, 0)).normalized() * (1 if s_dir(P, i) else -1)

    def edges(s):
        """الحواف: مقطع أخف من حواف المكان الأخير، وخط الزخرفة على المنصات وحدها"""
        L = s.L
        for a in s.my:
            if a['t'] != 'wall' or a['skin'] != 'wall' or a['g'] >= 0: continue
            pts = a['pts']; long_ = len(pts) > 14; pts = [pts[i] for i in dp(pts, .006)] if long_ else pts; t, h_ = a['th'] / 2, a['h']; pr = [(t, -.1), (t, h_ - .05), (t * .5, h_), (-t * .5, h_), (-t, h_ - .05), (-t, -.1)]; s.fix.join(sweep(pr, pts, L['rim'], closed=a['closed']))
            if not a['closed']: [s.fix.join(lathe([(t, -.1), (t, h_ - .05), (t * .5, h_), (.004, h_ + .001)], 8, L['rim'], cap=False), T(*pts[i])) for i in (0, -1)]
            if not long_ and a.get('inn'): e = -(t + .13) * a['inn']; s.dec.join(sweep([(e + .022, .003), (e - .022, .003)], pts, L['mark'], closed=a['closed']))

    # ---------- ما يحمل المسار ----------
    def carry(s, block=lambda x, y, z: False, step=None):
        """block(x, y, z) بإحداثيات العالم: صحيح إن كان العمود هنا يقطع مسارًا أو حفرة"""
        L = s.L; step = step or L['step']
        for P, C, D in s.roads:
            n = max(1, round((D[-1] - .6) / step)); spots = []
            for j in range(n + 1):
                q0 = .3 + (D[-1] - .6) * j / n; ok = None
                for dq in (0, .4, -.4, .8, -.8, 1.2, -1.2):
                    q = q0 + dq
                    if not .1 < q < D[-1] - .1: continue
                    c, u, f = s.at(P, D, q); w = s.h.M @ c; s.G = s.gz(c.x, c.y)
                    if c.z - s.G > .55 and not block(w.x, w.y, w.z - .4): ok = (q, c, u, f); break
                spots.append(ok)
            for k, e in enumerate(spots):
                if e: s.G = s.gz(e[1].x, e[1].y); getattr(s, 'leg_' + ('wood' if L['carry'] == 'truss' and e[1].z - s.G < 1.2 else L['carry']))(e[1], e[2], e[3], k) # قرب الأرض لا مكان لعجلة البرج
            for a, b in zip(spots, spots[1:]):
                if a and b and getattr(s, 'span_' + L['carry'], None): s.G = min(s.gz(a[1].x, a[1].y), s.gz(b[1].x, b[1].y)); getattr(s, 'span_' + L['carry'])(P, D, a[0], b[0])
    def leg_arch(s, c, u, f, k): # عمود طين مربع يتسع نحو الأرض
        z1 = c.z - .28; g = s.G - .02; H = z1 - g; a = math.atan2(u.y, u.x); s.fix.join(lathe([(.36 + .05 * min(4, H), g), (.36, g + H * .62), (.33, z1 - .3), (.5, z1 - .06), (.5, z1)], 4, s.L['under'], cap=False), T(c.x, c.y, 0, rz=a + pi / 4))
    def span_arch(s, P, D, q0, q1, w=.44, n=6): # قوس بين عمودين يتبع انحناء المسار
        m = s.fix; v = []; H = min(1.5, s.at(P, D, (q0 + q1) / 2)[0].z - .28 - s.G - .3)
        for j in range(n + 1):
            t = j / n; c, u, f = s.at(P, D, lerp(q0 + .3, q1 - .3, t)); dz = .1 + H * .62 * abs(2 * t - 1) ** 2.2; top = c - UP * .27; v += [top - u * w, top - u * w - UP * dz, top + u * w - UP * dz, top + u * w]
        m.add([tuple(p) for p in v], [(4 * j + q, 4 * j + 4 + q, 4 * j + 4 + (q + 1) % 4, 4 * j + (q + 1) % 4) for j in range(n) for q in range(4)] + [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)], [s.L['body'], s.L['under'], s.L['body'], s.L['body']] * n + [s.L['body']] * 2)
    def leg_wood(s, c, u, f, k): # رِجلان من أثل ورباط مائل
        z1 = c.z - .3; H = z1 - s.G; sp = .55 + .11 * H; A = [(c + u * e * .5, c + u * e * sp) for e in (-1, 1)]; m = s.fix; L = s.L
        for t, b in A: m.join(tube([(b.x, b.y, s.G - .05), (t.x, t.y, z1)], .085, 6, L['beam'], cap=False))
        m.join(tube([tuple(c - u * .78 + UP * -.33), tuple(c + u * .78 + UP * -.33)], .07, 6, L['beam2']))
        if H > 1.6:
            e = lambda sd, t: Vector((lerp(A[sd][1].x, A[sd][0].x, t), lerp(A[sd][1].y, A[sd][0].y, t), lerp(s.G, z1, t))); nb = 1 if H < 3 else 2
            for j in range(nb): a, b = (j + .12) / nb, (j + .88) / nb; m.join(tube([tuple(e(0, a)), tuple(e(1, b))], .045, 5, L['beam2'], cap=False)); m.join(tube([tuple(e(1, a) + f * .05), tuple(e(0, b) + f * .05)], .045, 5, L['beam2'], cap=False)); m.join(tube([tuple(e(0, b)), tuple(e(1, b))], .05, 5, L['beam']))
    def span_wood(s, P, D, q0, q1):
        for e in (-.42, .42): s.fix.join(tube([tuple(c + u * e - UP * .34) for c, u, f in (s.at(P, D, lerp(q0, q1, j / 5)) for j in range(6))], .055, 5, s.L['beam'], cap=False))
    def leg_truss(s, c, u, f, k): # برج رشاش محوري على عجلتين
        m = s.fix; z1 = c.z - .32; H = z1 - s.G; L = s.L; base = min(1.15, .62 + .12 * H)
        for e in (-1, 1): m.join(tube([(c + f * e * base).to_tuple()[:2] + (s.G + .3,), (c + f * e * .1).to_tuple()[:2] + (z1,)], .045, 6, L['iron'], cap=False))
        m.join(tube([(c - f * base).to_tuple()[:2] + (s.G + .3,), (c + f * base).to_tuple()[:2] + (s.G + .3,)], .04, 6, L['iron']))
        if H > 2.2: t = .5; [m.join(tube([tuple((c - f * lerp(base, .1, t)).to_tuple()[:2]) + (lerp(s.G + .3, z1, t),), tuple((c + f * lerp(base, .1, t)).to_tuple()[:2]) + (lerp(s.G + .3, z1, t),)], .03, 5, L['iron']))]
        for e in (-1, 1):
            q = c + f * e * base; W_ = lathe([(.06, -.05), (.27, -.06), (.32, 0), (.27, .06), (.06, .05)], 11, L['belt'], cap=False); W_.join(lathe([(.004, -.07), (.1, -.06), (.1, .06), (.004, .07)], 6, L['hot'], cap=False)); m.join(W_, Matrix.Translation((q.x, q.y, s.G + .31)) @ Matrix.Rotation(math.atan2(u.y, u.x), 4, 'Z') @ Matrix.Rotation(pi / 2, 4, 'Y'))
    def span_truss(s, P, D, q0, q1): # جمالون: وتر سفلي مقوّس وأعواد
        m = s.fix; n = max(4, 2 * round((q1 - q0) / 1.5)); lo = []
        for j in range(n + 1): t = j / n; c, u, f = s.at(P, D, lerp(q0, q1, t)); lo.append((c - UP * (.32 + .42 * sin(pi * t)), c, u))
        m.join(tube([tuple(p) for p, _, _ in lo], .035, 5, s.L['iron'], cap=False))
        for j in range(1, n, 1): e = 1 if j % 2 else -1; m.join(tube([tuple(lo[j][0]), tuple(lo[j][1] + lo[j][2] * .6 * e - UP * .26)], .02, 4, s.L['iron'], cap=False)); m.join(tube([tuple(lo[j][0]), tuple(lo[j][1] - lo[j][2] * .6 * e - UP * .26)], .02, 4, s.L['iron'], cap=False))
    def leg_trunk(s, c, u, f, k): # جذع نخلة يحمل خشبة
        z1 = c.z - .36; H = z1 - s.G; n = max(2, int(H / .55)); P_ = []; W_ = []; m = s.fix
        for j in range(n): t = j / n; P_ += [(c.x, c.y, s.G + H * t), (c.x, c.y, s.G + H * (t + .7 / n))]; q = .2 - .05 * t; W_ += [q * .86, q * 1.12]
        P_.append((c.x, c.y, z1)); W_.append(.14); m.join(tube(P_, 1, 8, s.L.get('trunk', 'trunk'), cap=False, taper=lambda t: W_[round(t * (len(W_) - 1))])); m.join(tube([tuple(c - u * .8 - UP * .34), tuple(c + u * .8 - UP * .34)], .085, 7, s.L['beam']))
        for e in (-1, 1): m.join(tube([(c.x, c.y, z1 - .55), tuple(c + u * e * .58 - UP * .36)], .05, 5, s.L['beam2'], cap=False))
    span_trunk = span_wood
    def leg_tower(s, c, u, f, k): # عمود مدوّر كأبراج الحمام
        z1 = c.z - .28; g = s.G; H = z1 - g; r0 = .4 + .07 * H; m = s.fix; R = lambda t: lerp(r0, .34, t ** .8); m.join(lathe([(R(0), g), (R(.33), g + H * .33), (R(.66), g + H * .66), (R(.92), g + H * .92), (.52, z1)], 12, s.L['wall'], cap=False), T(c.x, c.y, 0)); n = max(1, int(H / 1.0))
        for j in range(n):
            t = (j + .6) / (n + .2)
            for q in range(4): a = TAU * (q + .5 * (j % 2)) / 4 + k; r = R(t); m.join(tube([(c.x + cos(a) * r * .9, c.y + sin(a) * r * .9, g + H * t), (c.x + cos(a) * (r + .2), c.y + sin(a) * (r + .2), g + H * t)], .028, 5, s.L['beam']))
            for q in range(3): a = TAU * (q + .25 + .5 * (j % 2)) / 3 + k * 1.3; r = R(t); s.vent(m, c.x + cos(a) * r, c.y + sin(a) * r, g + H * t - .05, a)
    span_tower = span_arch
    def leg_stone(s, c, u, f, k): # عمود حجر بطبقات
        z1 = c.z - .28; g = s.G - .02; H = z1 - g; n = max(2, round(H / .42)); mt = s.L.get('stones', ('s1', 's2', 's3')); s.fix.join(lathe([(.56 - .1 * j / n + (.02 if j % 2 else 0), g + H * j / n, mt[j % len(mt)]) for j in range(n)] + [(.6, z1 - .06, mt[0]), (.6, z1, mt[0])], 4, mt[0], cap=False), T(c.x, c.y, 0, rz=math.atan2(u.y, u.x) + pi / 4))
    span_stone = span_arch
    def vent(s, m, x, y, z, a, k=.075, mat=None): # فتحات مثلثة صغيرة
        n = Vector((cos(a), sin(a), 0)); t = Vector((-n.y, n.x, 0)); c = Vector((x, y, z)) + n * .004
        for dx, dz in ((-1, 0), (1, 0), (0, 1.7)): p = c + t * dx * k * 1.2 + UP * dz * k * 1.2; q = [p - t * k * .8, p + t * k * .8, p + UP * k * 1.35]; m.add([tuple(v - n * .03) for v in q] + [tuple(v + n * .016) for v in q], [(0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5), (3, 4, 5)] if (q[1] - q[0]).cross(q[2] - q[0]).dot(n) > 0 else [(1, 0, 3, 4), (2, 1, 4, 5), (0, 2, 5, 3), (4, 3, 5)], mat or s.L['dark'])

    # ---------- المنصات وبيوتها ----------
    def floors(s):
        h = s.h; L = s.L; sah = {}
        for a in s.my:
            if a['t'] != 'floor' or a['g'] >= 0 or a.get('skin') not in ('lane', 'qimrim'): continue
            z = plane(a['z']); pts = ccw(a['pts']); top = L.get('ring', L['lane']) if a['skin'] == 'qimrim' else 'court' if a.get('tag') == 'mastaba' else L['lane']; tg = str(a.get('tag') or '')
            if tg.startswith('saha'): pr = next(q for q in s.my if q.get('kind') == 'saha' and f"saha{q['n']}" == tg); [saha_art.face(s.fix, ex, ho, a['z']['z'], mt) for ex, ho, mt in saha_art.cells(pr, Polygon(pts, a['holes']), saha_art.tier(s, pr, a['z']['z'], (saha_art.NAQSH.get(s.h.h['id'], 'check').split() * 3)[pr['n'] - 1]))]; saha_art.darj(s, pr, Polygon(pts, a['holes']), a['z']['z'])
            elif tg == 'mastaba' and len(pts) == 4: # المصطبة: سجادة بإطار، من ألوان الساحة نفسها
                q0, q1, q3 = Vector((*pts[0][:2], 0)), Vector((*pts[1][:2], 0)), Vector((*pts[3][:2], 0)); X_, Y_ = (q1 - q0).normalized(), (q3 - q0).normalized(); w_, l_ = (q1 - q0).length, (q3 - q0).length; e_ = min(.42, w_ / 5, l_ / 5); fr = dict(o=q0 + X_ * w_ / 2, x=X_[:2], y=Y_[:2], W=w_, L=l_); U_ = Polygon([p[:2] for p in pts]); I_ = U_.buffer(-e_, join_style=2)
                s.fix.join(prism(pts, lambda x, y: z(x, y) - .05, lambda x, y: z(x, y) - .02, top, top)); [saha_art.face(s.fix, ex, ho, a['z']['z'], 'court2') for ex, ho in rings(U_.difference(I_))]
                [saha_art.face(s.fix, ex, ho, a['z']['z'], mt) for ex, ho, mt in saha_art.cells(fr, I_, 'dia', max(.7, min(1.1, min(w_, l_) / 3.2)))]
            else: s.fix.join(prism(pts, lambda x, y: z(x, y) - .05, z, top, top, a['holes']))
            O = Polygon(pts, a['holes']).buffer(.17, join_style=2) if not tg.startswith('saha') else Polygon(pts).buffer(.17, join_style=2).difference(unary_union([Polygon([p[:2] for p in q]) for q in a['holes']])) if a['holes'] else Polygon(pts).buffer(.17, join_style=2)
            if tg.startswith('saha') and pr.get('lev'): # مدرّجات: الحافة بين درجتين وجهها ظاهر، وعليها خط
                ot = unary_union([Polygon(q['pts']) for q in s.my if q['t'] == 'floor' and q['g'] < 0 and q.get('tag') == tg and q is not a]); O = O.difference(ot); s.fix.join(prism(pts, a['z']['z'] - .95, a['z']['z'] - .012, L['wall2'], L['wall2'], a['holes'])); s.riser(a, pts, [q for q in s.my if q['t'] == 'floor' and q['g'] < 0 and q.get('tag') == tg and q is not a and q['z']['z'] < a['z']['z'] - .05])
            cb = L['wall2'] if tg.startswith('saha') else L['body']
            for ex, ho in rings(O): s.fix.join(prism(ex, lambda x, y: z(x, y) - .34, lambda x, y: z(x, y) - (.012 if tg.startswith('saha') else .06), cb, cb, ho))
            if tg.startswith('saha'): # حافة فتحات الماء تصل إلى وجه البلاط، فلا يبقى تحته شق أسود. والإطار قطعة مستقلة: مثلثات القاعدة الكبيرة كانت تُحذف لأن الظاهر منها طرف صغير
                for ring in a['holes']:
                    P_ = Polygon([p[:2] for p in ring])
                    for ex, ho in rings(P_.difference(P_.buffer(-.17, join_style=2))): s.fix.join(prism(ex, a['z']['z'] - .34, a['z']['z'] - .012, cb, cb, ho))
                    r_ = ccw([p[:2] for p in ring]); n_ = len(r_); zt = a['z']['z']; s.fix.add([(x, y, zt - .03) for x, y in r_] + [(x, y, zt) for x, y in r_], [(j, n_ + j, n_ + (j + 1) % n_, (j + 1) % n_) for j in range(n_)], cb)
            zc = min(z(p[0], p[1]) for p in pts)
            if a.get('tag') == 'mastaba': s.fix.join(prism(pts, zc - .56, lambda x, y: z(x, y) - .052, L['wall2'], L['wall2'])); continue
            if str(a.get('tag') or '').startswith('saha'): sah.setdefault((a['tag'], round(zc, 2)), []).append((a, pts, zc)); continue
            s.pads.append((a, pts, zc))
        for k, A in sah.items(): # شرائح الساحة الواحدة قاعدتها واحدة، ولو قطعتها السواقي
            U = unary_union([Polygon(p).buffer(1.2, join_style=2) for _, p, _ in A]).buffer(-1.2, join_style=2); [s.pads.append(({**A[0][0], 'saha': 1}, ccw([tuple(p) for p in list(g.exterior.coords)[:-1]]), A[0][2])) for g in (U.geoms if hasattr(U, 'geoms') else [U])]
    def riser(s, a, pts, low): # حافة الدرجة: صف حجارة صغيرة وخط لامع على طرفها
        z = a['z']['z']; L = s.L; mt = L.get('stones', L.get('rock', ('s1', 's2')))
        for q in low:
            e = Polygon(pts).exterior.intersection(Polygon(q['pts']).buffer(.02))
            for g in (e.geoms if hasattr(e, 'geoms') else [e]):
                if g.is_empty or g.geom_type != 'LineString' or g.length < .3: continue
                c = Polygon(q['pts']).centroid; P_ = list(g.coords); A, B = Vector((*P_[0], 0)), Vector((*P_[-1], 0)); u = (B - A).normalized(); o = Vector((-u.y, u.x, 0)); o = o if o.dot(Vector((c.x, c.y, 0)) - A) > 0 else -o; ln = (B - A).length; n = max(2, round(ln / .42)); r_ = random.Random(int(ln * 90)); h_ = z - q['z']['z']
                for i in range(n):
                    for j in range(2): t0, t1 = (i + .5 * (j % 2) - .25) / n, (i + .5 * (j % 2) + .69) / n; t0, t1 = max(0, t0), min(1, t1); a0, a1 = A.lerp(B, t0), A.lerp(B, t1); d_ = .03 + r_.uniform(0, .03); s.fix.join(prism(ccw([(a0.x - o.x * .05, a0.y - o.y * .05), (a1.x - o.x * .05, a1.y - o.y * .05), (a1.x + o.x * d_, a1.y + o.y * d_), (a0.x + o.x * d_, a0.y + o.y * d_)]), q['z']['z'] - .02, q['z']['z'] - .02 + (h_ - .02) * (j + 1) / 2 - .01, mt[(i + j) % len(mt)], mt[(i + j) % len(mt)]))
                w = [A - o * .02, B - o * .02, B - o * .1, A - o * .1]; k = (w[1] - w[0]).cross(w[2] - w[0]).z; s.dec.add([(v.x, v.y, z + .004) for v in w], [(0, 1, 2, 3) if k > 0 else (3, 2, 1, 0)], L['mark'])
    def convex(s, P, ax): # يقسم أرضًا فيها ركن داخل إلى قطع محدّبة، فلا تبرز القاعدة من تحتها
        if P.convex_hull.area < P.area * 1.03: return [P]
        from shapely.ops import split
        from shapely.geometry import LineString
        q = list(ccw(list(P.exterior.coords)[:-1])); n = len(q)
        for i in range(n):
            a, b, c = q[i - 1], q[i], q[(i + 1) % n]
            if (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-6:
                G = [g for g in split(P, LineString([(b[0] - ax[0] * 60, b[1] - ax[1] * 60), (b[0] + ax[0] * 60, b[1] + ax[1] * 60)])).geoms if g.area > .05]
                if len(G) > 1: return [k for g in G for k in s.convex(g, ax)]
        return [P]
    def house(s, skip=(), kinds=None):
        """تحت كل منصة شيء يحملها: بيت طين إن كانت عالية، وقاعدة إن كانت منخفضة"""
        for n, (a, pts, z) in enumerate(s.pads):
            if a.get('tag') in skip or n in skip: continue
            s.G = min(s.gz(p[0], p[1]) for p in pts)
            if a.get('saha'): s.court(pts, z, n, (kinds or {}).get(n, s.L.get('court', 'bayt'))); continue
            if a['skin'] == 'qimrim' or a.get('tag') == 'qimout': s.stilts(pts, z, a['skin'] == 'qimrim'); continue
            H = z - .3 - s.G; k = (kinds or {}).get(n, s.L['house']); U = s.R.beneath([s.h.M @ Vector((p[0], p[1], 0)) for p in pts], z + s.h.h['at'][2]) if s.R else None
            if U: s.on_open(pts, z - .3, H, n, U); continue # مسار يمر تحت المنصة: نفتح تحتها بدل بيت يسدّه
            if H < .75: s.fix.join(prism(rings(Polygon(pts).buffer(.13, join_style=2))[0][0], s.G, z - .3, s.L['plinth'], s.L['plinth'])); s.foot.append(Polygon(pts).buffer(.2)); continue
            getattr(s, 'on_' + k)(pts, z - .3, H, n)
    def court(s, pts, z, n, k):
        """قاعدة الساحة الكبيرة: تحت أحواضها، وحولها جدار يغلق جانبها"""
        P = Polygon(pts); hw = [(q['sunk'], Polygon([p[:2] for p in q['pts']])) for q in s.my if q.get('kind') == 'hawd' and q.get('sunk')]; hw = [(k_, q) for k_, q in hw if q.buffer(-.05).intersects(P)]; W_ = [q for k_, q in hw if k_ == 1]; OP = unary_union([q.buffer(.02) for k_, q in hw if k_ == 2]) if any(k_ == 2 for k_, _ in hw) else None; O = P.buffer(.17, join_style=2); zt = z - (.95 if W_ else .3)
        if OP: O = O.difference(OP.buffer(.2, join_style=2).difference(P).union(OP)) # المجرى الحقيقي يمر من تحت الساحة، فتنقسم القاعدة على جانبيه
        if W_: [s.fix.join(prism(e, zt, z - .32, s.L['wall2'], s.L['wall2'], ho)) for e, ho in rings(O.difference(O.buffer(-.4, join_style=2)))]
        H = zt - s.G; U = s.R.beneath([s.h.M @ Vector((p[0], p[1], 0)) for p in pts], z + s.h.h['at'][2]) if s.R else None
        ax = next((q['x'] for q in s.my if q.get('kind') == 'saha'), (1, 0))
        for ex, _ in [(e, 0) for g, _h in (rings(P.difference(OP)) if OP else [(pts, [])]) for q in s.convex(Polygon(g), ax) for e, _k in rings(q)]:
            if U: s.on_open(ex, zt, H, n, U)
            elif H < .75: s.fix.join(prism(rings(Polygon(ex).buffer(.13 if not OP else .06, join_style=2))[0][0], min(s.G, zt - .1), zt, s.L['wall2'], s.L['wall2'])); s.foot.append(Polygon(ex).buffer(.25))
            else: getattr(s, 'on_' + k)(ex, zt, H, n)
    R = None # طرق العالم كله (Roads تضع نفسها هنا)
    def on_open(s, pts, zt, H, n, U):
        """منصة على أعمدة متفرقة، والمسار الأسفل يمر بينها"""
        L = s.L; k = L['house']; c1 = s.hull(pts, -.14); E = Polygon(c1).exterior; m = max(4, round(E.length / 1.3)); g = s.G - .03; s.foot.append(Polygon(c1).buffer(.3))
        for j in range(m):
            p = E.interpolate((j + .5) / m, normalized=True); w = s.h.M @ Vector((p.x, p.y, 0))
            if U.distance(Point(w.x, w.y)) < .36: continue
            if k == 'dakka': s.low.join(tube([(p.x, p.y, g), (p.x, p.y, zt)], .1, 7, L['beam'], cap=False))
            elif k in ('column', 'rock', 'terr'): s.low.join(s.strata(p.x, p.y, g, zt, .3 + .02 * H, 9, s.i * 5 + j, s.L.get('stones') if k == 'terr' else None if k == 'column' else s.L.get('rock', ('granite', 'granite2'))))
            else: s.low.join(lathe([(.3 + .02 * H, g), (.26, g + H * .62), (.24, zt - .3), (.4, zt - .07), (.4, zt)], 4 if k == 'bayt' else 10, L['wall'], cap=False), T(p.x, p.y, 0, rz=pi / 4 + math.atan2(p.y - Polygon(c1).centroid.y, p.x - Polygon(c1).centroid.x)))
    def stilts(s, pts, z, ring): # قوائم حول القمع حتى يُرى جوفه
        P = Polygon(pts).buffer(.02); q = P.exterior; n = 6 if ring else 4
        for j in range(n): p = q.interpolate((j + .5) / n, normalized=True); s.G = s.gz(p.x, p.y); s.fix.join(tube([(p.x, p.y, s.G - .04), (p.x, p.y, z - .3)], .085, 7, s.L['beam'], cap=False)); s.fix.join(lathe([(.17, s.G), (.13, s.G + .16), (.09, s.G + .18)], 8, s.L['under'], cap=False), T(p.x, p.y, 0))
        s.foot.append(P.buffer(.1))
    def hull(s, pts, grow): # محيط مبسّط للبيت
        P = Polygon(pts).convex_hull.buffer(grow, join_style=2).simplify(.12); return ccw([tuple(p) for p in list(P.exterior.coords)[:-1]])
    def wallat(s, A, B, C_, D_, t, v): # نقطة على جدار مائل: t على طوله و v من 0 أسفل إلى 1 أعلى، ومصفوفتها (س على الجدار، وع أعلى، والخارج ص سالب)
        p = A.lerp(B, t).lerp(D_.lerp(C_, t), v); x = (B - A).normalized(); up = ((D_.lerp(C_, t)) - A.lerp(B, t)).normalized(); o = x.cross(up).normalized(); return Matrix(((x.x, -o.x, up.x, p.x), (x.y, -o.y, up.y, p.y), (x.z, -o.z, up.z, p.z), (0, 0, 0, 1)))
    def on_bayt(s, pts, zt, H, n):
        """بيت طين نجدي: جدران تميل، وباب، ونوافذ، وفُرَج مثلثة، وشرفات بيضاء"""
        L = s.L; m = s.low; r = s.r; c1 = s.hull(pts, .1); cen = Vector((sum(p[0] for p in c1) / len(c1), sum(p[1] for p in c1) / len(c1), 0)); g = s.G - .02; bat = .055 * H
        top = [Vector((p[0], p[1], zt)) for p in c1]; bot = [Vector((p[0], p[1], 0)) + (Vector((p[0], p[1], 0)) - cen).normalized() * bat for p in c1]; bot = [Vector((p.x, p.y, g)) for p in bot]; k = len(c1); mt = L['wall'] if (s.i + n) % 2 else L['wall2']
        m.add([tuple(p) for p in bot + top], [(j, (j + 1) % k, (j + 1) % k + k, j + k) for j in range(k)] + [tuple(range(k, 2 * k)), tuple(range(k))[::-1]], mt); s.foot.append(Polygon([(p.x, p.y) for p in bot]).buffer(.15)); E = sorted(range(k), key=lambda j: -(top[(j + 1) % k] - top[j]).length)
        m.join(sweep([(.05, -.1), (.09, -.02), (.05, .06), (-.04, .06)], [(p.x, p.y, zt - .1) for p in top], L['wall2'] if mt == L['wall'] else L['wall'], closed=True))
        for w_, j in enumerate(E):
            A, B, C_, D_ = bot[j], bot[(j + 1) % k], top[(j + 1) % k], top[j]; ln = (B - A).length
            if ln < .9: continue
            F = lambda t, v: s.wallat(A, B, C_, D_, t, v); nz = max(1, int(ln / .42))
            for q in range(nz): m.join(Mesh().add([(-.13, -.012, 0), (.13, -.012, 0), (0, -.012, .24), (-.13, .02, 0), (.13, .02, 0), (0, .02, .24)], [(0, 1, 2), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], L['trim']), F((q + .5) / nz, 1 - .52 / H)) # شرفات بيضاء تحت الحافة
            if w_ in (0, 3) and H > 1.35 and ln > 1.6: # باب خشب بمسامير
                dh = min(1.25, H * .62); t0 = .5 if ln < 2.6 else r.choice((.3, .7)); M_ = F(t0, 0); m.join(box(-.44, -.05, 0, .44, .03, dh + .1, L['wall2'] if mt == L['wall'] else L['wall']), M_)
                for q in range(4): m.join(box(-.36 + q * .18 + .008, -.085, 0, -.36 + (q + 1) * .18 - .008, 0, dh, L['beam2'] if q % 2 else L['beam']), M_)
                for v in (.25, .72): m.join(box(-.37, -.1, dh * v, .37, -.07, dh * v + .07, L['beam']), M_)
            elif H > 1.2:
                for q in range(max(1, int(ln / 1.5))): M_ = F((q + .5) / max(1, int(ln / 1.5)), .36 if H < 2.6 else .3); m.join(box(-.2, -.03, 0, .2, .02, .42, L['dark']), M_); m.join(box(-.27, -.07, .42, .27, .02, .5, L['beam']), M_); m.join(box(-.25, -.06, -.05, .25, .02, 0, L['wall2'] if mt == L['wall'] else L['wall']), M_); m.join(tube([(0, -.05, 0), (0, -.05, .42)], .016, 4, L['beam2'], cap=False), M_)
            if H > 2.5: # صف فُرَج عالٍ
                for q in range(max(1, int(ln / 1.1))):
                    M_ = F((q + .5) / max(1, int(ln / 1.1)), .66)
                    for dx, dz in ((-.1, 0), (.1, 0), (0, .16)): m.join(Mesh().add([(-.07, -.014, 0), (.07, -.014, 0), (0, -.014, .125), (-.07, .02, 0), (.07, .02, 0), (0, .02, .125)], [(0, 1, 2), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], L.get('furja', L['dark'])), M_ @ Matrix.Translation((dx, 0, dz)))
            if H > 1.5 and w_ < 2: M_ = F(.12, 1 - .28 / H); m.join(tube([(0, .1, 0), (0, -.42, -.05)], .055, 6, L['beam']), M_)
    def on_burj(s, pts, zt, H, n):
        """برج مدوّر كأبراج الحمام: المنصة سطحه"""
        L = s.L; m = s.low; c1 = s.hull(pts, .06); c = Polygon(c1).centroid; r = max(math.hypot(p[0] - c.x, p[1] - c.y) for p in c1) * .93; g = s.G; R = lambda t: r * (1.12 - .1 * t); k = 26
        m.join(lathe([(R(0), g), (R(.3), g + H * .3), (R(.62), g + H * .62), (R(.9), g + H * .9), (R(1) * 1.03, zt - .02), (R(1) * 1.03, zt + .1, L['wall2']), (R(1) * .95, zt + .1, L['wall2']), (R(1) * .94, zt - .03, L['wall2']), (.01, zt - .03, L['wall2'])], k, L['wall'], cap=False), T(c.x, c.y, 0)); s.foot.append(Point(c.x, c.y).buffer(R(0) + .15)); nz = int(TAU * r / .42)
        for j in range(nz): a = TAU * j / nz; q = R(1 - .5 / H) + .03; m.join(Mesh().add([(-.13, -.012, 0), (.13, -.012, 0), (0, .02, .24), (-.13, .06, 0), (.13, .06, 0), (0, .06, .24)], [(0, 1, 2), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], L['trim']), T(c.x + cos(a) * q, c.y + sin(a) * q, zt - .5, rz=a + pi / 2))
        for lv in range(max(1, int(H / .8))):
            t = (lv + .55) / max(1, int(H / .8) + .3); na = 12
            for j in range(na):
                a = TAU * (j + .5 * (lv % 2)) / na; q = R(t)
                if (j + lv) % 2: s.vent(m, c.x + cos(a) * q, c.y + sin(a) * q, g + H * t, a, .085)
                else: m.join(tube([(c.x + cos(a) * q * .95, c.y + sin(a) * q * .95, g + H * t), (c.x + cos(a) * (q + .3), c.y + sin(a) * (q + .3), g + H * t + .02)], .035, 5, L['beam']))
    def on_rock(s, pts, zt, H, n):
        """المنصة على رأس صخرة جرانيت مكوّرة"""
        P = Polygon(pts); x0, y0, x1, y1 = P.minimum_rotated_rectangle.bounds; c = P.centroid; mt = s.L.get('rock', ('granite', 'granite2')); sx, sy, sz = (x1 - x0) / 2 * 1.16 + .25, (y1 - y0) / 2 * 1.14 + .25, H * .62 + .35
        for k, (dx, dy, q) in enumerate(((0, 0, 1), (.62, -.5, .55), (-.6, .55, .6))): # صخرة كبيرة وصخرتان تسندانها
            m = crag(1, s.i * 11 + n * 5 + k * 3 + 2, 3 if k == 0 else 2, mt, planes=9, cracks=2 if k == 0 else 1, soft=.14); top = zt - .015 if k == 0 else zt - H * (.35 + .12 * k); cz = top - sz * q * .9; m.v = [(c.x + dx * sx + v[0] * sx * q * 1.1, c.y + dy * sy + v[1] * sy * q * 1.1, min(top, cz + v[2] * sz * q * 1.1)) for v in m.v]; s.low.join(m)
        s.foot.append(Polygon([(c.x + sx * 1.25 * cos(TAU * i / 12), c.y + sy * 1.25 * sin(TAU * i / 12)) for i in range(12)]))
    def on_column(s, pts, zt, H, n):
        """عمود حجر رملي بطبقاته، كأعمدة الديسة"""
        P = Polygon(s.hull(pts, .08)); c = P.centroid; r = max(math.hypot(x - c.x, y - c.y) for x, y in P.exterior.coords) * .92; s.low.join(s.strata(c.x, c.y, s.G - .05, zt, r, 20, s.i * 5 + n)); s.foot.append(Point(c.x, c.y).buffer(r * 1.2))
    def strata(s, x, y, z0, z1, r, k, seed, mats=None): # أسطوانة طبقات متموجة تضيق في وسطها
        mt = mats or s.L.get('strata', ('rock1', 'rock2', 'rock3', 'rock2', 'rock4')); H = z1 - z0; nl = max(3, round(H / .62)); rr = random.Random(seed); pr = []
        for j in range(nl): t0, t1 = j / nl, (j + 1) / nl; w = 1 + .16 * (1 - t0) ** 2 - .1 * sin(pi * t0); q = w * rr.uniform(.93, 1.05); pr += [(r * q * .97, z0 + H * t0, mt[(j + seed) % len(mt)]), (r * q * 1.03, z0 + H * (t0 + (t1 - t0) * .6), mt[(j + seed) % len(mt)])]
        pr += [(r * .98, z1 - .03, mt[seed % len(mt)]), (r * .5, z1, mt[seed % len(mt)]), (.01, z1, mt[seed % len(mt)])]; m = lathe(pr, k, mt[0], cap=False); o = Vector((seed * 3.1, seed * 1.3, 0)); m.v = [((lambda f: (v[0] * f, v[1] * f, v[2]))(1 + .11 * noise.noise(Vector((v[0] * .7 / max(.4, r), v[1] * .7 / max(.4, r), v[2] * .35)) + o)) if math.hypot(v[0], v[1]) > r * .6 else v) for v in m.v]; q = Mesh(); q.join(m, T(x, y, 0)); return q
    def leg_column(s, c, u, f, k): z1 = c.z - .28; s.fix.join(s.strata(c.x, c.y, s.G - .05, z1, .42 + .03 * (z1 - s.G), 9, s.i * 7 + k))
    span_column = None
    def on_terr(s, pts, zt, H, n):
        """مدرجات حجر متتابعة تحت المنصة"""
        L = s.L; P = Polygon(pts).convex_hull; nl = max(2, round(H / .8)); mt = s.L.get('terr', ('terr', 'terr2'))
        for j in range(nl): g = P.buffer(.12 + .34 * j, join_style=1, quad_segs=2).simplify(.05); z = zt - H * j / nl; [s.low.join(prism(e, s.G - .05, z - (0 if j == 0 else .02), mt[j % 2], mt[j % 2] if j == 0 else L.get('grass', mt[j % 2]))) for e, _ in rings(g)]
        s.foot.append(P.buffer(.12 + .34 * nl))
    def on_dakka(s, pts, zt, H, n):
        """سقالة خشب: قوائم وعوارض وسلّم"""
        L = s.L; m = s.low; c1 = s.hull(pts, -.06); P = Polygon(c1).exterior; k = max(4, round(P.length / 1.7)); Q = [P.interpolate(j / k, normalized=True) for j in range(k)]; s.foot.append(Polygon(c1).buffer(.25))
        for p in Q: m.join(tube([(p.x, p.y, s.G - .04), (p.x, p.y, zt)], .095, 7, L['beam'], cap=False))
        for lv in range(max(1, int(H / 1.5))):
            z = s.G + (lv + .8) * H / max(1, int(H / 1.5) + .15); [m.join(tube([(a.x, a.y, z), (b.x, b.y, z)], .055, 6, L['beam2'], cap=False)) for a, b in zip(Q, Q[1:] + Q[:1])]; [m.join(tube([(a.x, a.y, z - min(1.3, H * .7)), (b.x, b.y, z)], .04, 5, L['beam2'], cap=False)) for a, b in list(zip(Q, Q[1:] + Q[:1]))[lv % 2::2]]

    # ---------- قطع الأماكن ----------
    def places(s):
        h = s.h; L = s.L; m = s.fix; d = s.dec
        for a in s.my:
            k = a.get('skin') or a.get('kind')
            if a['t'] == 'post' and k == 'watad' and L.get('peg') == 'ballur': # بلّورات تردّ الكرة
                r, x, y, z = a['r'], a['x'], a['y'], a['z0']; q_ = random.Random(int(x * 31 + y * 17)); m.join(lathe([(r + .1, z), (r + .06, z + .05), (.004, z + .07)], 11, 'rock2', cap=False), T(x, y, 0))
                for j, (dx, dy, hh, w) in enumerate(((0, 0, 1.0, .62), (.55, .1, .62, .42), (-.4, .4, .7, .44), (-.2, -.55, .55, .4), (.3, -.5, .42, .34))): c = ('crystal', 'crystal2', 'ballur')[j % 3]; w *= r; hh *= .95; m.join(lathe([(w * .86, 0), (w, hh * .5), (w * .92, hh * .74), (.004, hh)], 6, c, cap=False), T(x + dx * r, y + dy * r, z + .02, rx=-dy * .34 + q_.uniform(-.06, .06), ry=dx * .34, rz=q_.uniform(0, 1)))
            elif a['t'] == 'post' and k == 'watad': # وتد مطاط يقذف الكرة
                r, z = a['r'], a['z0']; m.join(lathe([(r + .07, z), (r + .06, z + .035), (r, z + .05), (r, z + .15), (r + .035, z + .17), (r + .035, z + .27), (r, z + .29), (r, z + .4, L['gold']), (r * .7, z + .47, L['gold']), (.002, z + .5, L['gold'])], 14, L['hot'], cap=False), T(a['x'], a['y'], 0)); m.join(lathe([(r + .037, z + .185), (r + .041, z + .22), (r + .037, z + .255)], 14, L['trim'], cap=False), T(a['x'], a['y'], 0))
            elif k == 'jazira': # جزيرة تقسم الدرب
                P_ = ccw(a['pts']); z = a['z']; m.join(prism(P_, z - .02, z + a['h'], L['rim'], L['rim'])); q = rings(Polygon(P_).buffer(-.06, join_style=2)); [m.join(prism(e, z + a['h'] - .01, z + a['h'] + .015, L['gold'], L['gold'])) for e, _ in q]
            elif k == 'mawj': h.deck(a, L['slide'], edge=''); s.stripe(a)
            elif k == 'qim': s.funnel(a)
            elif k == 'sirat' and a['t'] == 'floor':
                P_ = a['pts']; z = plane(a['z']); q = [Vector((*p, z(*p))) for p in P_]; n = 8; h.planks(dict(P=[[tuple(q[0].lerp(q[3], t)), tuple(q[1].lerp(q[2], t))] for t in [i / n for i in range(n + 1)]], g=-1), L['beam2'], L['beam'], .24, .06, .02)
            elif k == 'plank': h.planks(a, L['beam2'], L['beam']); s.wedge(a) if a.get('tag') == 'ramp' else None
            elif k == 'belt': s.conveyor(a)
            elif k == 'hawd': s.basin(a)
            elif k == 'nafaq': s.tunnel(a)
            elif k == 'anbub': s.tunnel(a, .5)
        saha_art.draw(s); g = {}
        for a in s.my:
            if a['g'] >= 0: g.setdefault(a['g'], []).append(a)
        for i, A in g.items():
            k = A[0]['skin']; q = h.mt[i]
            if k == 'rbab': s.shutter(q, A[0])
            elif k == 'rotor': s.rotor(q, A)
            elif k == 'bandul': s.pendulum(q, A[0])
    def wedge(s, a): # جانبا المقفز ومؤخرته مغلقة، وشريط أحمر على حافته
        P = a['P']; z0 = min(p[2] for r in P for p in r); L = s.L; m = s.fix; A = [Vector(r[0]) for r in P]; B = [Vector(r[-1]) for r in P]; low = lambda v: (v.x, v.y, z0 - .01); d = UP * -.06; c = sum(A + B, Vector()) / (2 * len(A))
        for S in (A, B): v = [tuple(p + d) for p in S] + [low(p) for p in S]; k = len(S); q = [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)]; n = (Vector(v[1]) - Vector(v[0])).cross(Vector(v[k]) - Vector(v[0])); m.add(v, q if n.dot(S[0] - c) > 0 else [t[::-1] for t in q], L['hot'])
        v = [tuple(A[-1] + d), tuple(B[-1] + d), low(B[-1]), low(A[-1])]; n = (Vector(v[1]) - Vector(v[0])).cross(Vector(v[3]) - Vector(v[0])); m.add(v, [(0, 1, 2, 3) if n.dot(A[-1] - c) > 0 else (3, 2, 1, 0)], L['beam'])
    def stripe(s, a): # خط لامع على قمة كل موجة
        P = a['P']; n = len(P); j = max(range(n), key=lambda i: P[i][0][2]); A, B = Vector(P[j][0]), Vector(P[j][-1]); f = (Vector(P[min(n - 1, j + 1)][0]) - Vector(P[j - 1][0])).normalized() * .05; q = [A - f, B - f, B + f, A + f]; z = UP * .006; s.dec.add([tuple(p + z) for p in q], [(0, 1, 2, 3)], s.L['mark'])
    def shutter(s, q, a): # باب ينزل في الأرض: ألواح ومقبض
        A, B = Vector(a['pts'][0]), Vector(a['pts'][1]); u = (B - A); w = u.length; M_ = Matrix.Translation(A) @ Matrix.Rotation(math.atan2(u.y, u.x), 4, 'Z'); n = max(3, round(w / .26)); L = s.L
        for j in range(n): q.join(box(w * j / n + .006, -.05, .0, w * (j + 1) / n - .006, .05, a['h'], L['hot'] if j % 2 else L['beam2']), M_)
        for z in (.07, a['h'] - .1): q.join(box(.02, -.066, z, w - .02, .066, z + .055, L['beam']), M_)
        s.dec.add([tuple(M_ @ Vector(p)) for p in ((0, -.09, .004), (w, -.09, .004), (w, .09, .004), (0, .09, .004))], [(0, 1, 2, 3)], L['gold']); [s.fix.join(tube([tuple(M_ @ Vector((x, 0, -.1))), tuple(M_ @ Vector((x, 0, a['h'] + .06)))], .055, 7, L['beam'])) for x in (-.03, w + .03)]
    def rotor(s, q, A): # أذرع تلف حول محور
        L = s.L; p = next(a for a in A if a['t'] == 'post'); x, y, z = p['x'], p['y'], p['z0']; q.join(lathe([(.2, z), (.2, z + .3), (.24, z + .32), (.24, z + .4), (.12, z + .5), (.002, z + .52)], 14, L['gold'], cap=False), T(x, y, 0))
        R_ = 1.58
        for a in A:
            if a['t'] != 'wall': continue
            B = Vector(a['pts'][1]) - Vector((x, y, 0)); R_ = math.hypot(B.x, B.y); an = math.atan2(B.y, B.x); r = math.hypot(B.x, B.y); M_ = T(x, y, z, rz=an); q.join(tube([(.1, 0, .13), (r * .62, 0, .13)], .085, 8, L['beam2']), M_); q.join(tube([(r * .6, 0, .13), (r - .05, 0, .13), (r, 0, .13)], .1, 8, L['hot'], taper=lambda t: 1 if t < .9 else .6), M_); q.join(tube([(r * .6, 0, .13), (r * .66, 0, .13)], .108, 8, L['trim']), M_)
        s.dec.join(lathe([(R_ + .1, .004), (R_ + .04, .004)], 40, L['mark'], cap=False), T(x, y, z))
    def pendulum(s, q, a): # دلو معلق يتأرجح على عارضة
        L = s.L; x, y, z = a['x'], a['y'], a['z0']; mv = next(m for i, m in enumerate(s.d['movers']) if i == a['g']); u = s.cross(x, y); H = 2.05; r = a['r']; q.join(lathe([(r * .8, z - .02), (r, z + .06), (r, z + .4), (r * .86, z + .52), (r * .74, z + .56), (r * .7, z + .5, L['dark']), (.002, z + .46, L['dark'])], 16, L['hot'], cap=False), T(x, y, 0)); q.join(lathe([(r + .006, z + .16), (r + .02, z + .2), (r + .006, z + .24)], 16, L['gold'], cap=False), T(x, y, 0))
        for e in (-1, 1): q.join(tube([(x + u.x * e * r * .8, y + u.y * e * r * .8, z + .5), (x, y, z + .98), (x, y, z + H - .06)], .02, 5, L['trim']))
        q.join(lathe([(.09, -.07), (.14, -.05), (.14, .05), (.09, .07)], 12, L['gold']), Matrix.Translation((x, y, z + H)) @ Matrix.Rotation(math.atan2(u.y, u.x), 4, 'Z') @ Matrix.Rotation(pi / 2, 4, 'Y')); c = Vector((x, y, 0)) if not mv.get('live') else Vector((x, y, 0)); w = 1.52
        s.fix.join(tube([tuple(c - u * (w + .1) + UP * (z + H)), tuple(c + u * (w + .1) + UP * (z + H))], .06, 7, L['beam'])); [s.fix.join(tube([tuple(c + u * e * w + UP * (z - .3)), tuple(c + u * e * w + UP * (z + H + .16))], .07, 7, L['beam'])) for e in (-1, 1)]
    def cross(s, x, y): # يمين الدرب عند نقطة: عمودي على أقرب منصة
        a = min((a for a, p, z in s.pads), key=lambda a: Polygon(a['pts']).distance(Point(x, y))); P = a['pts']; E = [(Vector((*P[(i + 1) % len(P)], 0)) - Vector((*P[i], 0))) for i in range(len(P))]; e = max(E, key=lambda v: v.length); return Vector((-e.y, e.x, 0)).normalized()
    def bisat(s): # بساط الباب: حصير خوص يمسك الكرة السريعة الداخلة من الدرب. لونه هادئ (لونان متقاربان) حتى لا تضيع فوقه أي كرة
        if not s.d.get('mat'): return
        x, y, fx, fy, n, w, z = s.d['mat']; c, c2 = s.L.get('bisat') or (s.L['khos'], s.L['beam']); f = Vector((fx, fy, 0)); r = Vector((fy, -fx, 0)); w -= .07; a, b = .1, n - .06
        P = lambda u, v, q: tuple(Vector((x, y, z + .003 + q * .0015)) + r * u + f * v); poly = lambda L_, k, q: s.dec.add([P(u, v, q) for u, v in L_], [tuple(range(len(L_)))], k); rect = lambda u0, v0, u1, v1, k, q: poly([(u0, v0), (u1, v0), (u1, v1), (u0, v1)], k, q)
        rect(-w, a, w, b, c, 0); [rect(-w, q, w, q + .045, c2, 1) for q in (a + .05, b - .095)]
        k = 6; st = 2 * w / k; v0, v1 = a + .2, b - .2; m = 3; h_ = (v1 - v0) / m # تعشيق الخوص: معيّنات رفيعة متكررة
        for i in range(m):
            for j in range(k):
                u, v = -w + st * (j + .5), v0 + h_ * (i + .5); o = [(-st * .5, 0), (0, -h_ * .5), (st * .5, 0), (0, h_ * .5)]; q = .7; [poly([(u + p0[0] * .97, v + p0[1] * .97), (u + p1[0] * .97, v + p1[1] * .97), (u + p1[0] * q, v + p1[1] * q), (u + p0[0] * q, v + p0[1] * q)], c2, 1) for p0, p1 in zip(o, o[1:] + o[:1])]
        for j in range(15): # أهداب الطرفين
            u = -w + .03 + j * (2 * w - .06) / 14; [rect(u - .012, v_, u + .012, v_ + .07, c, 0) for v_ in (a - .07, b)]
    def conveyor(s, a): # سير بأسطوانات. أسهمه تجري في اللعبة نفسها (play.js)، فلا تُرسم هنا أسهم ثابتة تختلط بها
        h = s.h; L = s.L; z = plane(a['z']); P = [Vector((*p, z(*p))) for p in a['pts']]; h.slab(a, L['belt'], L['iron'], .12); A, B, C_, D_ = P; ln = (D_ - A).length; n = round(ln / .5)
        for j in range(n + 1): t = j / n; p, q = A.lerp(D_, t), B.lerp(C_, t); e = (q - p).normalized() * .1; s.fix.join(tube([tuple(p - e - UP * .13), tuple(q + e - UP * .13)], .06, 7, L['iron']))
        for t in (.0, .5, 1): # قوائم
            for e in (A.lerp(D_, t), B.lerp(C_, t)):
                s.G = s.gz(e.x, e.y)
                if e.z - s.G > .5: s.fix.join(tube([(e.x, e.y, s.G - .04), (e.x, e.y, e.z - .1)], .06, 7, L['iron'], cap=False))
        s.foot.append(Polygon([(p.x, p.y) for p in P]).buffer(.2))
    def funnel(s, a): # قمع مزجّج ولفّات تدل على الدوران
        P = a['P']; L = s.L; n, k = len(P) - 1, len(P[0]); m = s.fix; ctr = Vector((sum(r[0][0] for r in P[:-1]) / n, sum(r[0][1] for r in P[:-1]) / n, 0)); v = [] # قشرة مغلقة: الوجه ثم الظهر
        flip = P[0][0][2] > P[0][-1][2]; Q = [r[::-1] if flip else r for r in P[:-1]] # من الفم الأسفل إلى الحافة
        for r in Q: v += [tuple(p) for p in r] + [tuple(Vector(p) + (Vector((p[0], p[1], 0)) - ctr).normalized() * .06 - UP * .09) for p in r[::-1]]
        w = 2 * k; m.add(v, [(i * w + j, ((i + 1) % n) * w + j, ((i + 1) % n) * w + (j + 1) % w, i * w + (j + 1) % w) for i in range(n) for j in range(w)], [(L['cool'] if (i // 3 + j) % 4 == 0 else L.get('bowl', L['lane'])) if j < k - 1 else L['body'] for i in range(n) for j in range(w)]) # حلزون ملوّن
        R = sorted(((Vector((p[0], p[1], 0)) - ctr).length, p[2]) for p in P[0]); r0, z0 = R[0]; m.join(lathe([(r0 + .07, z0 - .1), (r0 + .1, z0 - .2), (r0 + .04, z0 - .24), (r0, z0 - .2), (r0, z0)], 24, L['gold'], cap=False), T(ctr.x, ctr.y, 0))
    def basin(s, a): # حوض ماء بحافة، على قوائم إن كان معلقًا
        if a.get('sunk') == 2: return # هنا يجري مجرى العالم نفسه
        L = dict(s.L); P = Polygon(ccw([p[:2] for p in a['pts']])); z = a['z']; O = P.buffer(.14, join_style=2); m = s.fix; L.update(dict(cool='cloud2', under='cloud2') if a.get('cloud') else {})
        for ex, ho in rings(O.difference(P)): m.join(prism(ex, z - .3, z + .14, L['cool'], L['cool'], ho))
        for ex, _ in rings(O.buffer(-.01)): m.join(prism(ex, z - .42, z - .3, L['under'], L['cool']))
        if a.get('sunk'): return
        for p in list(P.exterior.coords)[:-1]:
            s.G = s.gz(p[0], p[1])
            if z - .42 - s.G > .5: m.join(tube([(p[0], p[1], s.G - .04), (p[0], p[1], z - .4)], .09, 7, L['beam'], cap=False))
        s.foot.append(O)
    def tunnel(s, a, k=1): # فم نفق (k أصغر: أنبوب في الساحة): قوس طين وجوف مظلم وحلقة لامعة. اللون نفسه عند الدخول والخروج
        L = s.L; p = Vector(a['p']); f = Vector((*a['d'], 0)).normalized() * (1 if a['way'] == 'in' else -1); M_ = Matrix.Translation(p) @ Matrix.Rotation(math.atan2(f.y, f.x) - pi / 2, 4, 'Z') @ Matrix.Scale(k, 4); n = 14; R, r = 1.02, .62; Q = Mesh() # محليًا: ص نحو الداخل
        arc_ = lambda q, y: [(q * cos(pi * j / n), y, q * sin(pi * j / n) * 1.08) for j in range(n + 1)]
        def band(A, B, mt, fl): k = len(A); Q.add(A + B, [(j, j + 1, k + j + 1, k + j) if fl else (j, k + j, k + j + 1, j + 1) for j in range(k - 1)], mt)
        band(arc_(r, -.06), arc_(R, -.06), L['wall'], False); band(arc_(R, -.06), arc_(R, 1.1), L['wall2'], False); band(arc_(r, .5), arc_(r, -.06), L['dark'], False); Q.add(arc_(r, .5), [tuple(range(n + 1))[::-1]], L['dark']); Q.add(arc_(R, 1.1), [tuple(range(n + 1))], L['wall2']); ring = [(x, -.1, z) for x, _, z in arc_(r + .07, 0)]; Q.join(tube(ring, .075, 7, L['cool'])); Q.join(tube([(-R - .02, -.02, -.3), (-R - .02, -.02, 0)], .02, 4, L['wall'])) if False else None
        for j in range(5): an = pi * (j + .5) / 5; Q.join(lathe([(.075, -.02), (.06, .03), (.002, .045)], 7, L['gold'], cap=False), Matrix.Translation(((r + .24) * cos(an), -.06, (r + .24) * sin(an) * 1.08)) @ Matrix.Rotation(pi / 2, 4, 'X'))
        s.fix.join(Q, M_)
        if k < 1: return
        b = [M_ @ Vector(q) for q in ((-R, -.06, 0), (R, -.06, 0), (R, 1.1, 0), (-R, 1.1, 0))]; g = [(q.x, q.y) for q in b]; s.G = min(s.gz(*q) for q in g)
        s.fix.join(prism(ccw(g), s.G - .02, p.z + .002, L['wall'], L['wall'])); s.foot.append(Polygon(g).buffer(.15))
    def build(s, block=lambda *a: False, dens=1.7, skip=(), kinds=None):
        h = s.h; old = h.fix, h.dec, h.mv; h.fix, h.dec, h.mv = s.fix, s.dec, h.mt # أدوات الحفرة ترسم الآن في مجسم الرحلة
        [s.road(a) for a in s.tr]; s.edges(); s.floors(); s.bisat(); s.house(skip, kinds); s.places(); s.carry(block); h.fix, h.dec, h.mv = old; n = f'h{s.i + 1}'; s.W.put(n, s.fix, s.h.M, dens); s.W.put(n, s.low, s.h.M, dens * .55); s.W.decal(n, s.dec, s.h.M); [s.W.mover(s.i, k, m) for k, m in enumerate(s.h.mt) if m.f]; return s
def s_dir(P, i): A, B = (Vector(P[i - 1][0]) + Vector(P[i - 1][-1])) / 2, (Vector(P[i][0]) + Vector(P[i][-1])) / 2; u = Vector(P[i][-1]) - Vector(P[i][0]); f = B - A; return (-u.y * f.x + u.x * f.y) > 0

class Roads:
    """أين الحفر والمسارات في العالم: حتى لا يخترقها عمود، ولا تُزرع نخلة في طريق"""
    def __init__(s, H):
        Journey.R = s; s.fl, s.tk = [], []
        for h in H:
            g = lambda L: Polygon([tuple((h.M @ Vector((p[0], p[1], 0)))[:2]) for p in L]).buffer(0)
            for a in h.h['art'] + h.trip:
                if a['g'] >= 0: continue
                if a['t'] == 'floor' and abs(a['pts'][0][0]) < 45: q = g(a['pts']); s.fl.append((q, a['z']['z'] + h.h['at'][2], bool(a.get('trip'))))
                elif a['t'] == 'patch' and a['skin'] == 'track':
                    P = a['P']; [s.tk.append((g([P[i][0], P[min(i + 3, len(P) - 1)][0], P[min(i + 3, len(P) - 1)][-1], P[i][-1]]), P[i][0][2] + h.h['at'][2])) for i in range(0, len(P) - 1, 3)]
                elif a['t'] == 'patch' and abs(a['P'][0][0][0]) < 45: q = g([r[0] for r in a['P']] + [r[-1] for r in a['P']][::-1]); s.fl.append((q, 0, False)) if not q.is_empty else None
        s.low = unary_union([q for q, z, t in s.fl] + [q for q, z in s.tk if z < .9]); s.high = unary_union([q for q, z in s.tk] + [q.buffer(1) for q, z, t in s.fl if t])
        s.view = unary_union([g([(o[0] + x[0] * u + y[0] * v, o[1] + x[1] * u + y[1] * v) for u, v in ((-a['W'] / 2 - 1.2, -10), (a['W'] / 2 + 1.2, -10), (a['W'] / 2 + 1.2, a['L'] + .5), (-a['W'] / 2 - 1.2, a['L'] + .5))]) for h in H for g in [lambda L, h=h: Polygon([tuple((h.M @ Vector((p[0], p[1], 0)))[:2]) for p in L]).buffer(0)] for a in h.trip if a.get('kind') == 'saha' for o, x, y in [(a['o'], a['x'], a['y'])]] or [Point(999, 999)]) # ما بين كاميرا اللاعب وساحته: لا جبل فيه ولا نخلة
    def block(s, x, y, z): p = Point(x, y); return any(q.distance(p) < .5 for q, zz, t in s.fl if t or zz < z) or any(q.distance(p) < .45 for q, zz in s.tk if zz < z - .1)
    def beneath(s, P, z): # المسارات التي تمر تحت منصة، أو None
        q = Polygon([(p.x, p.y) for p in P]).buffer(-.08); U = [t for t, zz in s.tk if zz < z - .7 and t.intersects(q)]; return unary_union(U) if U else None
    def points(s, step=.7):
        """نقاط على كل مسار ومنصة وارتفاعها، حتى تُحفر الأرض حولها: [[س، ص، ع]]"""
        o = []
        for q, z in s.tk: c = q.centroid; o.append((c.x, c.y, z))
        for q, z, t in s.fl:
            if t: x0, y0, x1, y1 = q.bounds; nx, ny = max(1, int((x1 - x0) / step)), max(1, int((y1 - y0) / step)); o += [(x, y, z) for x in [x0 + (x1 - x0) * i / nx for i in range(nx + 1)] for y in [y0 + (y1 - y0) * j / ny for j in range(ny + 1)] if q.buffer(.1).contains(Point(x, y))]
        return o
    def free(s, x, y, r=.4, tall=0): p = Point(x, y); return s.low.distance(p) > r and (not tall or s.high.distance(p) > tall) and (tall < 1.2 or s.view.distance(p) > r * .6)
    def cut(s, poly, r=.35): return poly.difference(s.low.buffer(r))
