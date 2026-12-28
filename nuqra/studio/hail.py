"""نُقرة | العالم الثاني: حائل. python3 studio/hail.py  (QUICK=1 للتجربة، ONLY=h1,base لإعادة خبز جزء)
الواقع: الجرانيت الوردي المكوّر ورمل النفود الأحمر، وبيوت الطين بشرفاتها البيضاء، وقلعة أعيرف فوق جبلها، والمبيّت المرصّع، ونقوش جبة. والتقدير: توزيعها على جبل واحد، وكل ما بداخل المبيّت."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.')
from land import *; from rihla_art import *
W = World('hail'); H = [Hole(h) for h in W.D['holes']]; GZ = -.46; rnd = random.Random(21); ID = {h.h['id']: i for i, h in enumerate(H)}
def commit(k, dens=1.7):
    i = ID[k]; h = H[i]; h.open(); W.put(f'h{i + 1}', h.fix, h.M, dens); W.decal(f'h{i + 1}', h.dec, h.M); [W.mover(i, h.k0 + j, m) for j, m in enumerate(h.mv) if m.f]
def bbox(P): return min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P)
def studs(m, pts, r=.035, M=None): [m.join(lathe([(r, 0), (r * .8, r * .5), (.002, r * .75)], 7, 'gold', cap=False), M @ Matrix.Translation(p) if M else Matrix.Translation(p)) for p in pts]
def tri_open(w=.16, h=.2, d=.05): return Mesh().add([(-w / 2, 0, 0), (w / 2, 0, 0), (0, 0, h), (-w / 2 - .035, .0, -.03), (w / 2 + .035, .0, -.03), (0, 0, h + .06), (-w / 2, d, 0), (w / 2, d, 0), (0, d, h)], [(3, 4, 1, 0), (4, 5, 2, 1), (5, 3, 0, 2), (6, 7, 8), (0, 1, 7, 6), (1, 2, 8, 7), (2, 0, 6, 8)], ['jass'] * 3 + ['dark'] * 4) # فتحة مثلثة بإطار جص، وجهها للجنوب
def tyre_tracks(m, pts, z=.004, g=.15, w=.05): [m.join(sweep([(s * g + w, z), (s * g - w, z)], pts, 'path')) for s in (-1, 1)]

# ١) نار حاتم: أثافي بازلت حول الجمر
h = H[ID['nar']]; h.lanes().rims().tee(); Q = Mesh(); r_ = random.Random(3)
# سرير الجمر: رماد داكن في الطرف، ثم جمر متعرج الحافة، ثم قلب متوهج، وفحم متناثر وألسنة لهب قصيرة تمر الكرة من بينها. (كان قرصًا ورديًا عليه أعواد، يشبه الفطيرة)
Q.join(lathe([(.74, .006), (.62, .013), (.004, .015)], 36, 'dark', cap=False), T(0, 6.2, 0)); Q.join(lathe([(.725, .0), (.725, -.3), (.004, -.3)], 32, 'ped', cap=False), T(0, 6.2, 0))
def blob_(R, wob, z, n, mat, sd): # بقعة بحافة متعرجة، ووسطها أعلى بشعرة
    P = [(R * (1 + wob * (sin(3 * a + sd) * .5 + sin(7 * a + sd * 2.3) * .32 + sin(12 * a + sd * 4.1) * .18))) for a in [TAU * k / n for k in range(n)]]; Q.add([(P[k] * cos(TAU * k / n), 6.2 + P[k] * sin(TAU * k / n), z) for k in range(n)] + [(0, 6.2, z + .006)], [(k, (k + 1) % n, n) for k in range(n)], mat)
blob_(.56, .16, .018, 44, 'ember', 1.1); blob_(.27, .24, .026, 30, 'glow', 2.7)
for k in range(30): a = r_.uniform(0, TAU); q = .2 + .46 * math.sqrt(r_.random()); Q.join(rock(r_.uniform(.03, .062), k, 1, 'dark' if k % 4 else 'basalt', .34, .6), T(q * cos(a), 6.2 + q * sin(a), .018))
for k in range(6): a = TAU * k / 6 + .4; q = .16 + .2 * (k % 2); H_ = .2 - .05 * (k % 3); Q.join(lathe([(.035, 0), (.055, H_ * .28), (.032, H_ * .62), (.003, H_)], 7, 'glow' if k % 2 else 'ember', cap=False), T(q * cos(a), 6.2 + q * sin(a), .018, rx=.2 * sin(a), ry=-.16 * cos(a)))
h.dec.join(lathe([(.80, .003), (.745, .003)], 40, 'gold', cap=False), T(0, 6.2, 0)); h.dec.join(lathe([(1.74, .003), (1.70, .003)], 48, 'inlay', cap=False), T(0, 6.2, 0)); h.fix.join(Q)
for j, a in enumerate(h.arts(t='post', skin='athfiya')):
    # صخر جرانيت غير منتظم، لكل واحدة لون وهيئة وقمة مسطّحة للقِدر. (كانت ثلاث كتل سوداء متشابهة، فتبدو من بعيد عينين وأنفًا)
    s_ = rock(1, j * 11 + 4, 3, ('granite', 'granite3', 'granite2')[j % 3], .24, 1, 1.15); w_ = (.46, .43, .47)[j % 3]; g_ = (.62, .56, .66)[j % 3]; c_, z_ = cos(j * 1.9 + .4), sin(j * 1.9 + .4); s_.v = [((x * c_ - y * z_ * .86) * w_, (x * z_ + y * c_ * .86) * w_, min(g_, max(-.02, g_ * .46 + z * g_ * .62))) for x, y, z in s_.v]; h.mv[0].join(s_, T(a['x'], a['y'], 0)); an = math.atan2(a['y'] - 6.2, a['x'])
    h.mv[0].join(lathe([(.47, .003), (.52, .012), (.5, .004)], 16, 'dark', cap=False), T(a['x'], a['y'], 0)) # رماد عند قاعدة الحجر. لا خط على وجهه حتى لا يشبه ملامح
commit('nar', 1.8)

# ٢) الأسوار الثلاثة: أنصاف سور طين بشرفات بيضاء، تغوص في شق ظاهر
h = H[ID['aswar']]; h.lanes().rims().tee(); [h.mound(a) for a in h.arts(skin='dune')]
for y in (3.4, 6.4, 9.4): h.dec.join(sweep([(.125, .003), (-.125, .003)], [(-1.42, y, 0), (1.42, y, 0)], 'cup'))
for a in h.arts(t='wall', skin='sur'):
    (x0, y, _), (x1, _, _) = a['pts'][0][:3], a['pts'][-1][:3]; m = h.mv[a['g']]; x0, x1 = min(x0, x1), max(x0, x1); m.join(box(x0, y - .1, -.03, x1, y + .1, .3, 'mud')); m.join(box(x0 - .006, y - .112, .05, x1 + .006, y + .112, .1, 'red')); m.join(merlons([(x0, y), (x1, y)], .3, .31, .18, 'mud', 'jass', w=.24, h=.09))
    for sg in (-1, 1): [m.join(tri_open(.13, .12, .02), T(lerp(x0, x1, t), y + sg * .102, .14, rz=0 if sg < 0 else pi)) for t in (.18, .5, .82)]
commit('aswar', 1.8)

# ٧) المبيّت: صندوق أرز مرصّع بالنحاس، وغرفة داخله، وسطح بيت طين
h = H[ID['mubayyat']]; h.lanes(('lane',), tags=('yard',)).tee(); h.rims(skins=('wall',)); [h.planks(a, legs=None) for a in h.arts(skin='plank')]; Q = Mesh()
cx0, cx1, cy0, cy1 = -1.46, .32, 6.48, 7.72; Q.join(box(cx0, cy0, GZ, cx1, cy1, .98, 'cedar2')); Q.join(box(cx0 - .06, cy0 - .06, .96, cx1 + .06, cy1 + .06, 1.03, 'cedar'))
for x in (cx0, cx1): [Q.join(box(x - .07, y - .07, GZ, x + .07, y + .07, 1.0, 'gold')) for y in (cy0, cy1)]
for z in (.08, .84): Q.join(box(cx0, cy0 - .03, z, cx1, cy0 + .02, z + .06, 'gold'))
Q.join(box(-.98, 6.455, 0, -.14, 6.5, .58, 'dark')); Q.join(sweep([(.05, -.04), (.06, .04), (-.05, .05), (-.05, -.04)], [(-1.04, 6.45, 0), (-1.04, 6.45, .01)], 'gold'))
for a, b_ in (((-1.03, 0), (-1.03, .62)), ((-1.03, .62), (-.09, .62)), ((-.09, .62), (-.09, 0))): Q.join(tube([(a[0], 6.44, a[1]), (b_[0], 6.44, b_[1])], .045, 7, 'gold'))
studs(Q, [(x, 6.45, z) for x in (-1.3, -1.18, .06, .18) for z in (.2, .36, .52, .68)], .045, Matrix.Identity(4)) if False else [Q.join(lathe([(.05, 0), (.04, .025), (.002, .04)], 8, 'gold', cap=False), T(x, 6.478, z, rx=pi / 2)) for x in (-1.32, -1.18, .06, .2) for z in (.22, .38, .54, .7)]
LID = Mesh(); LID.join(box(cx0 - .04, 0, 0, cx1 + .04, 1.3, .1, 'cedar2')); [LID.join(box(cx0 - .05, y, -.01, cx1 + .05, y + .07, .12, 'gold')) for y in (.02, .6, 1.2)]; Q.join(LID, T(0, cy1, 1.03, rx=math.radians(0)) @ Matrix.Rotation(math.radians(112), 4, 'X') @ T(0, 0, 0)) # غطاء مرفوع إلى الخلف
Q.join(box(cx0 + .1, cy0 + .1, .9, cx1 - .1, cy1 - .1, 1.035, 'glow'))
q_r = random.Random(12) # كومة دنانير وعقد لؤلؤ: لا جواهر كبيرة متقابلة ولا شكل يشبه العيون
for k in range(70): x, y = q_r.uniform(cx0 + .22, cx1 - .22), q_r.uniform(cy0 + .24, cy1 - .2); hz = 1.05 + .2 * max(0, 1 - ((x + .57) / .8) ** 2) * max(0, 1 - ((y - 7.12) / .5) ** 2); Q.join(lathe([(.075, 0), (.075, .02), (.004, .022)], 9, 'gold', cap=False), T(x, y, hz, rx=q_r.uniform(-.5, .5), ry=q_r.uniform(-.5, .5)))
[Q.join(rock(.045, k, 1, 'white', .05, 1), T(-1.05 + .055 * k, 6.95 + .16 * sin(k * .33), 1.16 + .11 * sin(pi * k / 17))) for k in range(18)]
# البيت تحت السطح
rf = [a for a in h.arts(t='floor', tag='roof')][0]; x0, y0, x1, y1 = bbox(rf['pts']); h.slab(rf, 'lane', 'mud', .16); h.rims(skins=()); Q.join(prism([(x0 - .12, y0 - .12), (x1 + .12, y0 - .12), (x1 + .12, y1 + .12), (x0 - .12, y1 + .12)], GZ, 1.05, 'mud')); Q.join(box(x0 - .16, y0 - .16, .74, x1 + .16, y1 + .16, .82, 'jass'))
for x in (.5, 1.9, 2.9, 3.9): Q.join(tri_open(.24, .34, .06), T(x, y0 - .125, .28)); Q.join(tri_open(.24, .34, .06), T(x1 + .125, y0 + .4 + (x - .5) * 1.0, .28, rz=pi / 2))
Q.join(merlons([(x1 + .28, y0 - .1), (x1 + .28, y1 + .28), (x0 - .28, y1 + .28), (x0 - .28, y0 + .1)], 1.2, .5, .16, 'mud', 'jass', w=.32, h=.2)); Q.join(sweep([(.1, -.35), (.1, 0), (-.1, 0), (-.1, -.35)], [(x1 + .28, y0 - .12, 1.2), (x1 + .28, y1 + .28, 1.2), (x0 - .28, y1 + .28, 1.2), (x0 - .28, y0 - .12, 1.2)], 'mud'))
Q.join(box(-1.44, 9.86, 1.2, -1.3, 10.74, 2.2, 'gold')); Q.join(lathe([(.17, 0), (.004, 0)], 20, 'dark', cap=False), T(-1.292, 10.3, 1.72, ry=pi / 2)); Q.join(box(-1.31, 10.2, 1.22, -1.288, 10.4, 1.7, 'dark')); [Q.join(lathe([(.05, 0), (.04, .02), (.002, .035)], 8, 'red', cap=False), T(-1.3, y, z, ry=pi / 2)) for y in (9.96, 10.64) for z in (1.32, 2.08)] # صفيحة المفتاح
h.fix.join(Q); d = h.mv[0]; d.join(box(-.97, 6.4, .02, -.15, 6.47, .56, 'cedar')); [d.join(box(-.97, 6.385, z, -.15, 6.41, z + .05, 'gold')) for z in (.08, .44)]; d.join(tube([(-.8, 6.375, .3), (-.72, 6.34, .27), (-.4, 6.34, .27), (-.32, 6.375, .3)], .02, 6, 'gold'))
# داخل الصندوق
I = Mesh(); X = 60
Rm = [a for a in h.arts(t='floor', tag='room')][0]; J = Hole(W.D['holes'][ID['mubayyat']]); J.slab(Rm, 'cedar', 'cedar2', .2); J.slab([a for a in J.arts(t='floor', tag='shelf')][0], 'cedar', 'cedar2', .2); [J.deck(a, top='cedar', side='cedar2', base=-.2) for a in J.arts(t='patch', skin='cedar')]
for k in range(-3, 4): J.dec.join(sweep([(.008, .003), (-.008, .003)], [(X + k * .9, 1.95, 0), (X + k * .9, 8.75, 0)], 'cedar2'))
for (x, y, z, w, d_, h_) in ((X - 4.1, 5, -.2, .86, 4.4, .7), (X + 4.1, 5, -.2, .86, 4.4, .7)): I.join(box(x - w, y - d_, z, x + w, y + d_, .5, 'cedar2'))
I.join(box(X - 5, 8.88, -.2, X + 5, 9.4, .5, 'cedar2')); I.join(box(X - 3.4, -1.7, -.2, X - 1.08, 1.82, .95, 'cedar2')); I.join(box(X + 1.08, -1.7, -.2, X + 3.4, 1.82, .95, 'cedar2'))
def panel(x0, y0, x1, y1, z0=.4, z1=5.4): # جدار ألواح أرز وصفوف مسامير نحاس كبيرة
    a, b_ = Vector((x0, y0, 0)), Vector((x1, y1, 0)); L = (b_ - a).length; n = round(L / .62); rz = math.atan2(y1 - y0, x1 - x0)
    for k in range(n): I.join(box(L * k / n + .008, 0, z0, L * (k + 1) / n - .008, .2, z1, 'cedar' if (k * 7) % 3 else 'cedar2'), T(x0, y0, 0, rz=rz))
    for z in (1.5, 3.6): I.join(box(0, -.05, z, L, .04, z + .34, 'gold'), T(x0, y0, 0, rz=rz)); [I.join(lathe([(.13, 0), (.11, .07), (.05, .12), (.003, .13)], 10, 'red' if k % 2 else 'white', cap=False), T(x0, y0, 0, rz=rz) @ T(L * (k + .5) / max(1, n // 2), -.05, z + .17, rx=pi / 2)) for k in range(max(1, n // 2))]
panel(X - 5, 9.3, X + 5, 9.3); panel(X - 4.96, -1.7, X - 4.96, 9.4); panel(X + 4.96, 9.4, X + 4.96, -1.7); panel(X + 5, -1.6, X - 5, -1.6)
I.join(box(X - .62, 9.22, .5, X + .62, 9.3, 2.5, 'gold')); I.join(lathe([(.3, 0), (.004, 0)], 24, 'glow', cap=False), T(X, 9.21, 1.72, rx=pi / 2)); I.join(box(X - .17, 9.205, .5, X + .17, 9.225, 1.6, 'glow')); I.join(box(X - .5, 8.86, 0, X + .5, 8.96, .62, 'gold')); I.join(box(X - .42, 8.83, 0, X + .42, 8.9, .54, 'dark'))
for s_ in (-1, 1): # كنوز الصندوق: خواتم ومباخر وقماش سدو مطوي وقوارير
    x = X + s_ * 4.1
    for k, (y, kind) in enumerate(((1.2, 'cloth'), (2.9, 'ring'), (4.5, 'mabkhara'), (6.1, 'bottle'), (7.7, 'cloth'))):
        kind = kind if s_ < 0 else {'cloth': 'bottle', 'ring': 'mabkhara', 'mabkhara': 'cloth', 'bottle': 'ring'}[kind]
        if kind == 'cloth': [I.join(box(x - .6, y - .52, .5 + j * .22, x + .6, y + .52, .5 + (j + 1) * .22 - .012, ('red', 'white', 'rim', 'teal', 'gold')[(j + k + (s_ > 0)) % 5])) for j in range(4)]
        elif kind == 'ring': I.join(lathe([(.42, -.12), (.52, -.09), (.52, .09), (.42, .12), (.38, 0), (.42, -.12)], 26, 'gold', cap=False), T(x, y, .98, ry=pi / 2, rz=.5)); I.join(rock(.22, 4, 2, 'teal' if s_ > 0 else 'red', .1, .8), T(x, y, 1.55))
        elif kind == 'mabkhara': I.join(lathe([(.34, .5), (.36, .62), (.14, .8), (.12, .98), (.3, 1.2), (.44, 1.62), (.38, 1.66), (.3, 1.5, 'dark'), (.003, 1.48, 'ember')], 4, 'red', cap=False), T(x, y, 0, rz=pi / 4 + .2)); [I.join(lathe([(.05, 0), (.04, .025), (.002, .04)], 6, 'gold', cap=False), T(x - s_ * .3, y + q, 1.4, ry=-s_ * pi / 2)) for q in (-.15, .15)]
        else: I.join(lathe([(.3, .5), (.36, .6), (.36, 1.05), (.26, 1.22), (.1, 1.3), (.1, 1.5), (.16, 1.54), (.004, 1.56)], 14, 'teal' if k % 2 else 'rim', cap=False), T(x, y, 0)); I.join(lathe([(.1, 1.52), (.15, 1.62), (.1, 1.76), (.003, 1.86)], 10, 'gold', cap=False), T(x, y, 0))
J.rims(skins=('wall',), mat='rim') if False else None
for a in J.arts(t='wall', skin='wall'):
    if a['pts'][0][0] > 30: J.fix.join(sweep(rim(a['h'], a['th'], .1), a['pts'], 'rim' if a['h'] < .4 else 'cedar2', closed=a['closed']))
for a in J.arts(t='post', skin='stud'): J.fix.join(lathe([(.235, 0), (.235, .03), (.2, .05), (.2, .2), (.17, .29), (.09, .345), (.003, .36)], 18, 'gold', cap=False), T(a['x'], a['y'], 0))
for a in J.arts(t='block', skin='drawer'):
    x0, y0, x1, y1 = bbox(a['pts']); m = h.mv[a['g']]; f_ = x1 if x1 < X else x0; m.join(box(x0, y0 + .02, .01, x1, y1 - .02, .34, 'cedar2')); m.join(box(f_ - .03, y0, .01, f_ + .03, y1, .37, 'red')); m.join(box(f_ - .045, y0 + .1, .05, f_ + .045, y1 - .1, .32, 'cedar')); m.join(lathe([(.05, -.05), (.07, 0), (.05, .05)], 10, 'gold', cap=False), T(f_, (y0 + y1) / 2, .19, ry=pi / 2)); m.join(tube([(f_ + (.06 if x1 < X else -.06), (y0 + y1) / 2 - .16, .19), (f_ + (.1 if x1 < X else -.1), (y0 + y1) / 2, .15), (f_ + (.06 if x1 < X else -.06), (y0 + y1) / 2 + .16, .19)], .024, 6, 'gold')); m.join(box(x0 + .1, y0 + .12, .3, x1 - .1, y1 - .12, .4, ('teal', 'gold', 'rim', 'white')[a['g'] % 4]))
nm = f"h{ID['mubayyat'] + 1}in"; W.put(nm, I, h.M, .9); W.put(nm, J.fix, h.M, 2); W.decal(nm, J.dec, h.M); q_ = area(tuple(h.M @ Vector((X, 2.6, 9))), tuple(h.M @ Vector((X, 4.4, 0))), 6, '#FFDDB0', 2300); W.lamps.append(q_)
h.fix.v, h.fix.f, h.fix.m, h.fix.p = (lambda F: (F.v, F.f, F.m, F.p))(h.fix); 
def cut_far(m): # ما بداخل الصندوق له ملفه، فلا يتكرر مع الخارج
    k = [i for i, f in enumerate(m.f) if m.v[f[0]][0] < 45]; n = Mesh(); mp = {}
    for i in k:
        t = []
        for v in m.f[i]:
            if v not in mp: mp[v] = len(n.v); n.v.append(m.v[v])
            t.append(mp[v])
        n.f.append(tuple(t)); n.m.append(m.m[i]); n.p.append(m.p[i] if i < len(m.p) else 0)
    return n
h.fix = cut_far(h.fix); h.dec = cut_far(h.dec); commit('mubayyat', 1.6)

# ٤) درب الرالي: مسار مائل، وطعوس، وسيارتان، ولوحات تنزل وترتفع
h = H[ID['rally']]; h.lanes().rims().tee(); Q = Mesh()
for a in h.arts(t='patch', skin='track'):
    h.deck(a); M_ = a['mid']; L_ = [(Vector(p) + Vector((0, 0, .0))) for p in M_]; P_ = a['P']; k = len(P_[0]) // 2
    for s_ in (-1, 1): # أثر الكفرات على وسط المسار
        v = []; [v.extend([Vector(r[k]).lerp(Vector(r[k + s_]), .30) + Vector((0, 0, .004)), Vector(r[k]).lerp(Vector(r[k + s_]), .42) + Vector((0, 0, .004))]) for r in P_]; n = len(P_); h.dec.add([tuple(p) for p in v], [((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) if s_ < 0 else (2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)) for i in range(n - 1)], 'path')
for a in h.arts(t='patch', skin='dune'): h.deck(a, top='dune', side='ped', base=-1.35) if a.get('kind') else h.mound(a)
def car(c, c2): # سيارة رالي: طولها على المحور x
    m = Mesh(); m.join(prism([(-.42, .1), (.42, .1), (.42, .2), (.2, .235), (.1, .34), (-.2, .34), (-.28, .235), (-.42, .235)], -.19, .19, c), Matrix.Rotation(pi / 2, 4, 'X')); m.join(prism([(.185, .235), (.095, .325), (-.19, .325), (-.255, .235)], -.196, .196, 'dark'), Matrix.Rotation(pi / 2, 4, 'X')); m.join(box(-.19, -.17, .335, .1, .17, .36, c2)); m.join(box(-.43, -.2, .12, .43, .2, .16, c2))
    for x in (-.27, .27):
        for y in (-.2, .2): m.join(lathe([(.03, -.05), (.09, -.055), (.115, -.03), (.115, .03), (.09, .055), (.03, .05)], 12, 'tyre', cap=False), T(x, y, .115, rx=pi / 2)); m.join(lathe([(.004, -.06), (.05, -.06), (.05, .06), (.004, .06)], 8, 'metal', cap=False), T(x, y, .115, rx=pi / 2))
    m.join(lathe([(.03, -.05), (.1, -.03), (.1, .03), (.03, .05)], 12, 'tyre', cap=False), T(-.45, 0, .24, ry=pi / 2)); [m.join(lathe([(.035, 0), (.03, .02), (.003, .025)], 8, 'glow', cap=False), T(.42, y, .175, ry=pi / 2)) for y in (-.12, .12)]; [m.join(box(x - .03, -.12, .36, x + .03, .12, .39, 'glow')) for x in (.05,)]
    return m
h.mv[0].join(car('red', 'white'), T(0, 1.77, 0)); h.mv[1].join(car('teal', 'gold'), T(7.2, 7.92, .15, rz=pi / 2))
h.dec.join(sweep([(.22, .003), (.15, .003)], [(-1.2, 1.77, 0), (1.2, 1.77, 0)], 'path')); h.dec.join(sweep([(-.15, .003), (-.22, .003)], [(-1.2, 1.77, 0), (1.2, 1.77, 0)], 'path'))
for a in h.arts(t='wall', skin='sign'): # حاجز بأسهم
    p, q = Vector(a['pts'][0]), Vector(a['pts'][-1]); d = q - p; L = d.length; rz = math.atan2(d.y, d.x); m = h.mv[a['g']]; M_ = T(p.x, p.y, 0, rz=rz); m.join(box(0, -.06, .06, L, .06, .38, 'white'), M_); n = max(3, round(L / .3))
    for k in range(n):
        x = L * (k + .15) / n; w = L / n * .42
        for sg in (-1, 1): m.add([M_ @ Vector(v) for v in ((x, sg * .064, .08), (x + w, sg * .064, .08), (x + w * 1.6, sg * .064, .22), (x + w, sg * .064, .36), (x, sg * .064, .36), (x + w * .6, sg * .064, .22))], [(0, 1, 2, 5), (5, 2, 3, 4)] if sg < 0 else [(5, 2, 1, 0), (4, 3, 2, 5)], 'red')
    [m.join(box(x - .04, -.075, -.03, x + .04, .075, .42, 'rim'), M_) for x in (.03, L - .03)]; h.dec.join(sweep([(.1, .003), (-.1, .003)], [tuple(p), tuple(q)], 'cup'))
for x in (-1.95, 1.75): Q.join(tube([(x, 13.35, GZ), (x, 13.35, 2.1)], .07, 8, 'rim')); Q.join(lathe([(.12, 0), (.13, .08), (.004, .16)], 10, 'gold', cap=False), T(x, 13.35, 2.08)) # بوابة النهاية
Q.join(box(-1.95, 13.31, 1.45, 1.75, 13.39, 2.0, 'white')); [Q.join(box(-1.95 + .2314 * i, 13.295, 1.45 + .1375 * j, -1.95 + .2314 * (i + 1), 13.312, 1.45 + .1375 * (j + 1), 'red')) for i in range(16) for j in range(4) if (i + j) % 2]
for i, (x, y) in enumerate(((2.6, 2.2), (3.4, 2.3), (4.2, 2.2), (5.0, 2.35), (8.9, 4.2), (9.2, 5.0), (9.35, 5.8), (5.4, 13.2), (4.4, 13.35))): Q.join(lathe([(.1, -.09), (.22, -.1), (.27, -.05), (.27, .05), (.22, .1), (.1, .09), (.1, -.09)], 16, 'tyre' if i % 2 else 'white', cap=False), T(x, y, GZ + .1)); Q.join(lathe([(.1, -.09), (.22, -.1), (.27, -.05), (.27, .05), (.22, .1), (.1, .09), (.1, -.09)], 16, 'white' if i % 2 else 'red', cap=False), T(x, y, GZ + .29))
for a in h.arts(t='block', skin='tyres'): # جدار كفرات قبل الحفرة
    x0, y0, x1, y1 = bbox(a['pts']); [Q.join(lathe([(.08, 0), (.16, .0), (.178, .05), (.178, .11), (.16, .158), (.08, .158), (.08, 0)], 16, 'tyre' if (k + j) % 2 else 'white', cap=False), T(lerp(x0 + .17, x1 - .17, k / 3), (y0 + y1) / 2, j * .16)) for k in range(4) for j in range(2)]
h.fix.join(Q); commit('rally', 1.6)

# ٣) المهراس: جرن جرانيت، ويده تصعد وتنزل
h = H[ID['mihras']]; h.lanes(('lane',)).rims().tee(); [h.deck(a, top=lambda x, y, z: 'granite3' if z > -.3 or math.hypot(x, y - 7) < 1.0 else 'granite', edge='') for a in h.arts(t='patch', skin='granite')]
for a in h.arts(t='floor', skin='granite'): h.slab(a, 'granite3', 'granite', .05)
h.dec.join(lathe([(2.31, .004), (2.25, -.002)], 48, 'gold', cap=False), T(0, 7, 0)); h.fix.join(lathe([(2.33, -.02), (2.33, -.9), (.01, -.9)], 44, 'ped', cap=False), T(0, 7, 0))
h.rims(skins=('jarn',), mat='red', inlay=None, g=0, d=.02); a = h.arts(t='wall', skin='jarn')[0]
for p in a['pts'][3:-2:4]: h.mv[0].join(lathe([(.05, .0), (.045, .03), (.003, .05)], 8, 'gold', cap=False), T(p[0], p[1], .3))
z0 = h.h['cup'][2]; y_ = Mesh(); y_.join(lathe([(.02, z0 + .02), (.24, z0 + .03), (.3, z0 + .12), (.3, z0 + .34), (.25, z0 + .5), (.17, z0 + .7), (.16, z0 + 1.2), (.2, z0 + 1.5), (.25, z0 + 1.62), (.25, z0 + 1.78), (.16, z0 + 1.92), (.003, z0 + 1.95)], 22, 'wood2', cap=False)); [y_.join(lathe([(r + .012, z0 + z), (r + .022, z0 + z + .05), (r + .012, z0 + z + .1)], 22, 'gold', cap=False)) for r, z in ((.3, .16), (.165, .86), (.165, 1.04), (.25, 1.64))]; h.mv[1].join(y_, T(0, 7, 0))
Q = Mesh() # حبال قهوة وفناجين وهاون صغير عند طرف الحفرة
for k, (x, y, r_) in enumerate(((-3.6, 1.2, .34), (-3.0, .5, .26), (3.4, 1.0, .3))): Q.join(lathe([(r_ * .45, 0), (r_ * .9, r_ * .5), (r_, r_ * 1.1), (r_ * .88, r_ * 1.12), (r_ * .75, r_ * .6), (.003, r_ * .4, 'dark')], 18, ('white', 'white', 'granite3')[k], cap=False), T(x, y, GZ)); Q.join(lathe([(r_ * .985, r_ * .82), (r_ * 1.01, r_ * .92), (r_ * 1.0, r_ * 1.0)], 18, 'red', cap=False), T(x, y, GZ))
h.fix.join(Q); commit('mihras', 1.7)

# ٥) صخرة جبة: وجهها مقعّر أملس، وظهرها صخر منقوش
h = H[ID['jubbah']]; h.lanes().rims().tee(); [h.deck(a) for a in h.arts(t='patch', skin='track')]; [h.deck(a, top='dune', base=-1.35) for a in h.arts(t='patch', skin='dune')]
CAMEL = [[(-.5, 0), (-.46, .34), (-.4, .42), (-.2, .46), (-.08, .66), (.06, .64), (.16, .46), (.3, .44), (.42, .62), (.46, .82), (.6, .84), (.64, .78)], [(-.3, .42), (-.34, .0)], [(.2, .44), (.18, 0)], [(.3, .42), (.34, 0)]]; IBEX = [[(-.3, 0), (-.28, .26), (.16, .28), (.18, 0)], [(-.2, .26), (-.16, 0)], [(.08, .26), (.04, 0)], [(.16, .28), (.28, .44), (.36, .4)], [(.28, .44), (.16, .7), (-.02, .74), (-.12, .64)]]
def carve(m, art, M, s=1, mat='jass', w=.022): # نقش محفور بخطوط
    for L in art:
        for p, q in zip(L, L[1:]): a, b_ = Vector((p[0] * s, 0, p[1] * s)), Vector((q[0] * s, 0, q[1] * s)); d = (b_ - a).normalized() * w * .5; n = Vector((-d.z, 0, d.x)); m.add([tuple(M @ v) for v in (a - d - n, b_ + d - n, b_ + d + n, a - d + n)], [(0, 1, 2, 3)], mat)
a = h.arts(t='wall', skin='rock')[0]; PT = [Vector(p) for p in a['pts']]; m = h.mv[0]; c_ = Vector((-1.02, 3.68, 0)); n = len(PT); lv = [(-.0, -.12, .12), (.3, -.12, .13), (.5, -.11, .26), (.62, -.08, .2)]; v = []
for z, i_, o_ in lv:
    for sgn, off in ((0, i_), (1, o_)): v += [tuple(p + (p - c_).normalized() * (off + (.05 * noise.noise(Vector((p.x * 2, p.y * 2, z * 4))) if sgn else 0)) + Vector((0, 0, z))) for p in PT]
f = []; mt = []
for k in range(len(lv) - 1):
    A, B, C_, D = 2 * k * n, 2 * (k + 1) * n, (2 * k + 1) * n, (2 * k + 3) * n
    for i in range(n - 1): f += [(A + i + 1, A + i, B + i, B + i + 1), (C_ + i, C_ + i + 1, D + i + 1, D + i)]; mt += ['granite3', 'granite2']
    for i, w in ((0, 1), (n - 1, 0)): q = (A + i, C_ + i, D + i, B + i); f.append(q if w else q[::-1]); mt.append('granite2')
t_ = 2 * (len(lv) - 1) * n; f += [(t_ + i, t_ + n + i, t_ + n + i + 1, t_ + i + 1) for i in range(n - 1)]; mt += ['granite3'] * (n - 1); m.add(v, f, mt)
[m.join(rock(.17, k + 9, 2, 'granite', .25, .8), T(*(PT[i] + (PT[i] - c_).normalized() * .1 + Vector((0, 0, .5))))) for k, i in enumerate((2, 5, 8))]; [m.join(rock(.235, k + 31, 3, 'granite2', .14, 1.15), T(*(PT[i] + (PT[i] - c_).normalized() * .06 + Vector((0, 0, .24))))) for k, i in enumerate((0, n - 1))] # طرفاه صخرتان، فلا يبدو مقطوعًا
for a in h.arts(t='block', skin='rock'): h.fix.join(prism(ccw(a['pts']), 0, .3, 'granite2')); ce = Vector((sum(p[0] for p in a['pts']) / 4, sum(p[1] for p in a['pts']) / 4, .34)); [h.fix.join(rock(.3, k + 20, 3, 'granite2', .2, .55), T(ce.x + (k - 1) * .46 * cos(math.radians(28)), ce.y + (k - 1) * .46 * sin(math.radians(28)), .3)) for k in range(3)]
Q = Mesh(); SL = rock(2.0, 31, 4, 'granite2', .16, .95, .7); SL.v = [(x * 1.35, max(-.42, y * .36), z) for x, y, z in SL.v]; SP = T(-4.6, 9.2, 1.05, rz=.5) @ Matrix.Scale(.8, 4); Q.join(SL, SP) # لوح نقوش بجانب الحفرة، بعيدًا عن طريق الحفرة ٧
h.fix.join(Q); k_ = Mesh(); bv = BVHTree.FromPolygons([Vector(v) for v in SL.v], SL.f)
def onrock(art, x, z, s): # يلصق النقش على وجه الصخرة
    g = Mesh(); carve(g, art, T(x, -3, z), s, 'jass', .05); w = []
    for q in g.v: h_ = bv.ray_cast(Vector((q[0], -3, q[2])), Vector((0, 1, 0))); w.append((q[0], (h_[0].y if h_[0] is not None else 0) - .03, q[2]))
    g.v = w; k_.join(g)
onrock(CAMEL, -1.1, -.2, .95); onrock(CAMEL, .35, -.75, .8); onrock(IBEX, 1.25, .1, .9); onrock(IBEX, .2, .75, .75); onrock(IBEX, -1.55, .85, .6); h.fix.join(k_, SP); commit('jubbah', 1.5)

# ٦) المنجنيق: برج خشب وذراع، وسطح قلعة
h = H[ID['manjaniq']]; h.lanes().rims(skins=('wall',)).tee(); [h.deck(a) for a in h.arts(t='patch', skin='track')]; Q = Mesh(); rf = h.arts(t='floor', tag='roof')[0]; x0, y0, x1, y1 = bbox(rf['pts']); h.slab(rf, 'lane', 'mud', .16)
Q.join(prism([(x0 - .1, y0 - .1), (x1 + .1, y0 - .1), (x1 + .1, y1 + .1), (x0 - .1, y1 + .1)], GZ, 1.36, 'mud')); Q.join(box(x0 - .14, y0 - .14, 1.02, x1 + .14, y1 + .14, 1.1, 'jass')); [Q.join(tri_open(.26, .38, .06), T(x, y0 - .105, .3)) for x in (-1.9, -.65, .65, 1.9)]; [Q.join(tri_open(.26, .38, .06), T(x1 + .105, y, .3, rz=pi / 2)) for y in (8.3, 9.6, 10.9, 12.2)]
Q.join(sweep([(.1, -.6), (.1, 0), (-.1, 0), (-.1, -.6)], [(x1 + .26, y0 + .3, 1.5), (x1 + .26, y1 + .26, 1.5), (x0 - .26, y1 + .26, 1.5), (x0 - .26, 9.6, 1.5)], 'mud')); Q.join(merlons([(x1 + .26, y0 + .3), (x1 + .26, y1 + .26), (x0 - .26, y1 + .26), (x0 - .26, 9.6)], 1.5, .5, .18, 'mud', 'jass', w=.32, h=.2))
py, pz = 5.6, .9
for x in (-.62, .62): Q.join(tube([(x, py - .75, GZ), (x * .92, py, pz + .16)], .075, 8, 'wood')); Q.join(tube([(x, py + .75, GZ), (x * .92, py, pz + .16)], .075, 8, 'wood')); Q.join(tube([(x, py - .5, .08), (x, py + .5, .08)], .05, 7, 'wood2')); Q.join(tube([(x, py - .95, GZ + .06), (x, py + .95, GZ + .06)], .07, 7, 'wood2')); Q.join(lathe([(.13, -.05), (.13, .05)], 12, 'gold'), T(x * .95, py, pz, ry=pi / 2))
Q.join(tube([(-.72, py, pz), (.72, py, pz)], .05, 8, 'metal')); h.fix.join(Q); m = h.mv[0]; e0, e1 = Vector((0, 3.85, .16)), Vector((0, 6.75, 1.34)); m.join(tube([tuple(e0), tuple(Vector((0, py, pz))), tuple(e1)], .075, 8, 'wood2')); [m.join(lathe([(.09, -.05), (.1, 0), (.09, .05)], 10, 'gold', cap=False), T(0, lerp(3.85, 6.75, t), lerp(.16, 1.34, t), rx=-pi / 2 + .39)) for t in (.25, .5, .82)]
m.join(lathe([(.1, -.06), (.34, -.03), (.44, .06), (.47, .16), (.42, .165), (.36, .07), (.004, .02)], 22, 'red', cap=False), T(0, 3.62, .03)); m.join(box(-.34, 6.55, .72, .34, 7.1, 1.3, 'basalt')); [m.join(box(-.36, y, .7, .36, y + .07, 1.32, 'gold')) for y in (6.6, 6.98)]
for a in h.arts(t='wall', skin='sign'):
    m = h.mv[a['g']]; p, q = a['pts'][0], a['pts'][-1]; m.join(box(p[0], p[1] - .06, .02, q[0], p[1] + .06, .38, 'white')); [m.join(box(p[0] + .02 + k * .31, p[1] - .068, .04, p[0] + .17 + k * .31, p[1] + .068, .36, 'red')) for k in range(4)]; h.dec.join(sweep([(.1, .003), (-.1, .003)], [p[:3], q[:3]], 'cup'))
h.rims(skins=('sur',), mat='red', inlay=None, g=2, d=.0); P_ = h.arts(t='wall', skin='sur')[0]['pts']; [h.mv[2].join(lathe([(.09, 0), (.1, .36), (.05, .44), (.003, .46)], 10, 'gold', cap=False), T(p[0], p[1], p[2])) for p in (P_[0], P_[-1])]
h.dec.join(lathe([(1.62, .003), (1.57, .003)], 44, 'inlay', cap=False), T(0, 10.8, 1.5)); commit('manjaniq', 1.5)

# ٨) ممشى السور: ممر فوق سور القلعة، وبرجان يصعدان وينزلان
h = H[ID['mamsha']]; h.ground = GZ - 1.3; zg = h.ground; h.rims(skins=('wall',), d=.2).tee(); Q = Mesh()
for a in h.arts(t='floor', skin='walk'):
    h.slab(a, 'lane', 'mud', .26); z_ = a['z']['z']; U = Polygon(ccw([p[:2] for p in a['pts']])).buffer(.13, join_style=2)
    for ex, ho in rings(U): Q.join(prism(ex, zg, z_ - .2, 'mud', 'mud'))
[h.deck(a, top='dune', side='mud', th=.24) for a in h.arts(t='patch', skin='dune')]
Q.join(prism([(1.0, -.7), (2.72, -.7), (2.72, .7), (1.0, .7)], zg, -.28, 'mud'))
for a in h.arts(t='wall', skin='merlon'): Q.join(sweep([(.1, zg), (.085, .82), (-.085, .82), (-.1, zg)], [(p[0], p[1], 0) for p in a['pts']], 'mud')); Q.join(sweep([(.11, .64), (.11, .7), (-.11, .7), (-.11, .64)], [(p[0], p[1], 0) for p in a['pts']], 'jass')); Q.join(merlons(a['pts'], .82, .36, .17, 'mud', 'jass', w=.24, h=.12))
for x, y in ((0, 2.2), (0, 3.4), (0, 4.6)): [Q.join(tri_open(.2, .3, .05), T(sx * .8, y, -.8, rz=pi / 2 if sx > 0 else -pi / 2)) for sx in (-1, 1)]
for x in (2.2, 3.4, 4.6): Q.join(tri_open(.22, .34, .05), T(x, 6.62 - .755, -.4))
h.fix.join(Q)
for a in h.arts(t='floor', skin='towertop'): h.slab(a, 'lane', 'mud2', 1.55); x0, y0, x1, y1 = bbox(a['pts']); h.mv[a['g']].join(sweep([(-.03, .003), (-.09, .003)], [(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], 'red', closed=True)); [h.mv[a['g']].join(lathe([(.42 - .15 * k, .004), (.36 - .15 * k, .004)], 24, 'red', cap=False), T((x0 + x1) / 2, (y0 + y1) / 2, 0)) for k in range(2)]
commit('mamsha', 1.4)

# ٩) قلعة أعيرف: أربعة أبراج، وأسوار تنطوي جسورًا، وحجرة تلف
h = H[ID['airif']]; h.lanes().rims().tee(); Q = Mesh(); I_, Q_ = 4.5, 2.85; a = h.arts(t='floor', skin='court')[0]; h.slab(a, 'lane', 'mud', .2); Q.join(prism([(-Q_, -Q_), (Q_, -Q_), (Q_, Q_), (-Q_, Q_)], -1.1, -.18, 'mud')); Q.join(box(-I_ - .1, -I_ - .1, -1.2, I_ + .1, I_ + .1, -1.1, 'granite2'))
for p, q in (((-I_, -I_), (I_, -I_)), ((I_, -I_), (I_, I_)), ((I_, I_), (-I_, I_)), ((-I_, I_), (-I_, -I_))): d = (Vector(q) - Vector(p)).normalized(); n_ = Vector((d.y, -d.x)); v = [(*p, -1.12), (*q, -1.12), (*q, -.03), (*p, -.03)]; o_ = [(x + n_.x * .15, y + n_.y * .15, z) for x, y, z in v]; Q.add(v + o_, [(0, 1, 2, 3)[::-1], (4, 5, 6, 7), (3, 2, 6, 7), (0, 4, 5, 1)], 'granite')
def keep(M, w=.5, hh=2.15): # برج ركن مخروط بشرفات
    m = Mesh(); m.join(lathe([(w * 1.5, 0), (w * 1.34, hh * .62), (w * 1.26, hh)], 4, 'mud', cap=True), T(0, 0, 0, rz=pi / 4)); m.join(lathe([(w * 1.37, hh * .72), (w * 1.37, hh * .78)], 4, 'jass', cap=False), T(0, 0, 0, rz=pi / 4)); e = w * .84; m.join(merlons([(-e, -e), (e, -e), (e, e), (-e, e)], hh, .42, .14, 'mud', 'jass', closed=True, w=.24, h=.14)); [m.join(tri_open(.16, .24, .05), T(0, 0, 0, rz=r) @ T(0, -w * .985, hh * .36)) for r in (0, pi / 2, pi, 1.5 * pi)]; return m
for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): Q.join(keep(None), T(x * (Q_ + .02), y * (Q_ + .02), -.02)); Q.join(prism([(x * Q_ + dx * .56, y * Q_ + dy * .56) for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], -1.12, 0, 'mud'))
h.fix.join(Q)
for a in h.arts(t='floor', skin='fold'): # سور من الخارج، ودفّ خشب من الداخل
    g_ = a['g']; m = h.mv[g_]; x0, y0, x1, y1 = bbox(a['pts']); hx = g_ in (0, 2); n = 9; z1, z0 = -.005, -.2; m.join(box(x0, y0, z0, x1, y1, z0 + .1, 'mud'))
    for k in range(n): t0, t1 = k / n, (k + 1) / n; m.join(box(*( (lerp(x0, x1, t0) + .008, y0, z0 + .1, lerp(x0, x1, t1) - .008, y1, z1, 'wood2' if k % 2 else 'wood') if hx else (x0, lerp(y0, y1, t0) + .008, z0 + .1, x1, lerp(y0, y1, t1) - .008, z1, 'wood2' if k % 2 else 'wood'))))
    for t in (.14, .82): m.join(box(*((x0, lerp(y0, y1, t) - .05, z1 - .02, x1, lerp(y0, y1, t) + .05, z1 + .006, 'gold') if hx else (lerp(x0, x1, t) - .05, y0, z1 - .02, lerp(x0, x1, t) + .05, y1, z1 + .006, 'gold'))))
    out = {0: (0, -1), 1: (1, 0), 2: (0, 1), 3: (-1, 0)}[g_]; far = {0: y0, 1: x1, 2: y1, 3: x0}[g_] # الشرفات على الطرف الذي يعلو حين ينطوي
    for k in range(7):
        t = (k + .5) / 7
        for w_, l0, l1, mt_ in ((.2, 0, .13, 'mud'), (.09, .13, .25, 'jass')):
            c = lerp(x0, x1, t) if hx else lerp(y0, y1, t); s_ = out[1] if hx else out[0]; A, B = sorted((far + s_ * l0, far + s_ * l1)); m.join(box(c - w_, A, z0, c + w_, B, z0 + .1, mt_) if hx else box(A, c - w_, z0, B, c + w_, z0 + .1, mt_))
        if k % 2: # فتحات مثلثة على الوجه الخارجي
            q = [(-.1, .55), (.1, .55), (0, .85)]; L_ = abs((y1 - y0) if hx else (x1 - x0)); c = lerp(x0, x1, t) if hx else lerp(y0, y1, t); base_ = {0: y1, 1: x0, 2: y0, 3: x1}[g_]; pts = [((c + u, base_ + s_ * v * L_ / 1.2) if hx else (base_ + s_ * v * L_ / 1.2, c + u)) for u, v in q]; m.add([(p[0], p[1], z0 - .004) for p in pts] , [(0, 2, 1), (0, 1, 2)], 'dark')
h.rims(skins=('jass',), mat='jass', inlay=None, g=4, d=.0); P_ = h.arts(t='wall', skin='jass')[0]['pts']; [h.mv[4].join(lathe([(.1, 0), (.11, .38), (.05, .46), (.003, .48)], 10, 'red', cap=False), T(p[0], p[1], 0)) for p in (P_[0], P_[-1])]; [h.mv[4].join(lathe([(.07, 0), (.06, .06), (.003, .09)], 8, 'gold', cap=False), T(p[0], p[1], .34)) for p in P_[1:-1]]
for k in range(8): A = TAU * k / 8; p = [(cos(A - .2) * .42, sin(A - .2) * .42), (cos(A) * .8, sin(A) * .8), (cos(A + .2) * .42, sin(A + .2) * .42)]; h.dec.add([(q[0], q[1], .003) for q in p], [(0, 1, 2)], 'inlay' if k % 2 else 'gold')
commit('airif', 1.5)

# ============ الجبل والنفود ============
RIDGE = [(-11.4, -2.4, 3.2, 2.7), (-11.8, 4.4, 5.2, 3.2), (-12.0, 11.2, 6.4, 3.5), (-10.4, 18.0, 7.0, 4.0), (-3.6, 21.4, 7.8, 4.2), (4.2, 21.4, 6.6, 3.8)]
# سلسلتا أجا وسلمى حول العالم: بدايات الحفر على أكتافها، والدروب محفورة فيها
RANGE = [(27, 46, 13.4, 9), (14, 48, 9.6, 8), (38, 47, 11.6, 8), (51, 43, 10.6, 8), (2, 48, 8.4, 8), (-12, 49, 7.6, 8), (-24, 47, 7.0, 8), (-37, 46, 8.6, 8), (-51, 43, 10.6, 8), (-53, 30, 8.4, 7), (-54, 17, 8.6, 7), (-52, 6, 10.6, 6.5), (-55, -8, 8.6, 7), (-54, -22, 6.0, 7), (-51, -40, 4.2, 6.5), (-38, -47, 3.6, 7), (-26, -50, 4.6, 5.5), (38, -50, 5.6, 7), (53, -40, 6.4, 6.5), (55, -24, 5.0, 7), (54, -6, 6.6, 7), (53, 15, 8.8, 6.5), (55, 29, 8.6, 7), (38, 24, 3.6, 5), (-32, 28, 3.2, 6), (30, -18, 1.8, 5)]
def softbox(x, y, x0, y0, x1, y1, f): d = math.hypot(max(x0 - x, 0, x - x1), max(y0 - y, 0, y - y1)); return 1 - sm(0, f, d)
def dune(x, y, cx, cy, h_, wid, ang): # كثيب هلالي: ظهر طويل ووجه حاد
    c, s = cos(ang), sin(ang); u = (x - cx) * c + (y - cy) * s; v = -(x - cx) * s + (y - cy) * c; u += .16 * v * v / wid; return h_ * math.exp(-(v / wid) ** 2) * (sm(-3.4 * h_, 0, u) if u < 0 else 1 - sm(0, 1.5 * h_, u))
DUNES = [(-34, -20, 2.4, 6.4, 2.2), (-38, -33, 1.6, 4.4, .6), (-12, -38, 1.7, 4.6, .8), (24, -37.6, 1.9, 4.6, .4), (41, -20, 2.2, 5.6, .9), (36, 2, 1.8, 5, .3), (-32, 2, 2.0, 5.4, 1.9), (20, 32, 2.4, 5.6, .5), (-24, 33, 2.2, 5.6, 2.4), (-36, 18, 1.8, 4.6, 1.2), (6, 30, 1.6, 4.6, .2), (27.6, -14.6, 2.6, 5.2, .5), (28.6, -21.6, 1.7, 3.6, .9), (11.6, -11.6, 1.2, 2.8, 1.1), (11.4, -21.8, .8, 2.0, .4), (-27.8, -11.8, 1.8, 4.0, 2.5), (-25.4, -20.8, 1.4, 3.4, 2.2), (-10.2, -14.4, 1.0, 2.6, .5), (28.0, 15.6, 1.8, 4.0, .2)]
def natural(x, y):
    z = -.46 + .1 * noise.noise(Vector((x * .16, y * .16, 3))) + .05 * noise.noise(Vector((x * .5, y * .5, 7)))
    z += max([dune(x, y, *d) for d in DUNES] + [0]) + .035 * sin((x * .8 + y * .6) * 2.6 + 1.2 * sin(x * .5)) * (1 if x > 24 or x < -22 or 9 < x < 13 else .3)
    for x0, y0, x1, y1, h_, f in ((-26.4, -4.2, -14.6, 5.6, 2.14, 3.2), (-25, 8, -16, 22.6, 2.74, 3.0), (13.4, -2.6, 28, 9, 1.54, 3.0), (11.4, 10, 20.4, 24, 2.14, 2.8)): z = smax(z, -.46 + (h_ + .46) * softbox(x, y, x0, y0, x1, y1, f))
    z = smax(z, -.46 + 4.8 * softbox(x, y, -6.6, -1.2, 6.6, 14.8, 6.6), .8)
    for cx, cy, h_, r in RIDGE + RANGE: d = math.hypot(x - cx, y - cy) / r; z = smax(z, -.46 + (h_ + .46) * math.exp(-d * d), 1.0)
    return z
def dig(x, y):
    p = H[ID['airif']].M.inverted() @ Vector((x, y, 0)); q = H[ID['mihras']].M.inverted() @ Vector((x, y, 0)); return .9 * (1 - sm(4.6, 5.3, max(abs(p.x), abs(p.y)))) + .7 * (1 - sm(2.4, 3.0, math.hypot(q.x, q.y - 7)))
ROADS = Roads(H); YC = -2.4; OUT = [(x, y + YC) for x, y in super_(55.4, 50, 5, .022, 2.0, 200)]; L = Land(H, OUT, natural, {ID['mamsha']: -.46 - 1.3}, rings=74, dig=dig, blend=1.9, center=(0, YC), roads=ROADS.points(), cut=(.8, 1.5, .55)); W.put('base', L.mesh, None, 1); W.size['base'] = 2048;
HL = dict(khos='cedar2', slide='slide', arrow='white', trim='jass', body='mud', under='mud2', stones=('granite', 'granite3', 'granite2'), hajiz='stone', rock=('granite', 'granite2', 'granite3'), stone='granite3', soil='path', sadu=('red', 'dark', 'white', 'gold'), mass=('granite', 'granite3', 'granite2', 'granite', 'granite3'), cap='granite3', scrub='leaf', flower='bloom', bronze='gold', fruit=('gold', 'red', 'bloom'))
import saha_art
def c_car(m, w, d, h, L, r): m.join(car('red', 'white'), Matrix.Diagonal((w / 1.0, d / .56, 1.6, 1)))
def w_lawh(m, P, h, t, r, L): # لوح جرانيت عليه نقوش وعول وجِمال
    for a, b, ln, rz in saha_art.segs(P):
        M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z'); m.join(saha_art.cbox(ln, t + .12, h + .3, .07, 'granite2'), M0)
        [carve(m, art, M0 @ T(ln * x, -sd * (t / 2 + .066), .1, rz=0 if sd > 0 else pi), .5) for sd in (1, -1) for x, art in ((.27, IBEX), (.73, CAMEL))]
saha_art.CART['car'] = c_car; saha_art.WALL['lawh'] = w_lawh
STY = dict(nar=dict(carry='stone', stones=('granite', 'granite3', 'granite2'), house='rock'), aswar=dict(carry='arch', house='bayt'), mihras=dict(carry='wood', house='bayt'), rally=dict(carry='wood', house='dakka'), jubbah=dict(carry='stone', stones=('s1', 's2', 's3'), house='rock'), manjaniq=dict(carry='wood', house='rock'), mubayyat=dict(carry='arch', house='rock', araba='kais'), mamsha=dict(carry='arch', house='bayt', araba='hatab'), airif=dict(carry='stone', stones=('granite', 'granite3', 'granite2'), house='rock', step=4.2))
JR = [Journey(W, h, i, {**HL, **STY[h.h['id']]}, 5, L.z) for i, h in enumerate(H)]; [j.build(ROADS.block) for j in JR]
FOOT = unary_union([Polygon([tuple((j.h.M @ Vector((x, y, 0)))[:2]) for x, y in f.exterior.coords]) for j in JR for f in j.foot]); _clear = L.clear
SET = dict(camp=(18.6, 37.6, 7.4), bivouac=(44.2, -30.6, 7.6), oasis=(6.2, 27.2, 6.8), qishla=(-43.2, -30.6, 8.2), arch=(46.0, 14.4, 5.6), town=(-47.4, 11.6, 6.4), glyph=(46.2, -2.8, 6.2), wells=(-29.4, -41.4, 5.6)) # مخيّم، واستراحة رالي، وواحة، وقصر القشلة، وقوس صخر، وقرية، ونقوش، وبئر
def level(cx, cy, r): return sorted(L.z(cx + r * .6 * cos(TAU * k / 12), cy + r * .6 * sin(TAU * k / 12)) for k in range(12))[6]
FOOT = unary_union([FOOT] + [Point(x, y).buffer(r) for x, y, r in SET.values()])
def clear(x, y, r=.5, tall=1.6): return _clear(x, y, r) and FOOT.distance(Point(x, y)) > r and ROADS.free(x, y, r + .3, tall + r * .5)
L.clear = clear; W.put('base', L.sides(('s1', 's2', 's3', 's2', 's4'), (.7, 1.8, 2.5, 3.8, 5.1), 3), None, .45)
rocks = Mesh(); BIG = [(-11.2, -2.6, 2.1, 1.15), (-11.6, 2.4, 2.4, 1.35), (-10.6, 6.6, 2.4, 1.5), (-12.4, 10.4, 2.7, 1.35), (-11.4, 14.6, 2.7, 1.55), (-12.2, 18.8, 2.5, 1.25), (-8.4, 19.6, 3.0, 1.55), (-4.6, 21.8, 2.9, 1.75), (-.6, 20.6, 2.6, 1.5), (3.6, 21.6, 2.9, 1.5), (7.4, 21.4, 2.3, 1.45), (7.6, 18.2, 1.6, 1.3), (-9.6, 2.6, 1.7, 1.2), (-9.4, 15.4, 2.0, 1.5)]
RB = []
def hits(x, y, r, k): # هل تقطع الصخرة مسارًا أو منصة؟
    P = Point(x, y); top = L.z(x, y) + r * 1.25 * k + .35; return any(zz - .4 < top and q.distance(P) < r * 1.12 + .3 for q, zz in ROADS.tk) or any(t and zz - .7 < top and q.distance(P) < r * 1.12 + .3 for q, zz, t in ROADS.fl) or FOOT.distance(P) < r * .9 or (r * k > .8 and ROADS.view.distance(P) < r * .8)
def fit(x, y, r, k): # أقرب مكان خالٍ بالحجم نفسه، ثم بحجم أصغر
    for q in (1, .84, .68):
        for d in range(0, 11):
            for j in range(1 if d == 0 else 14):
                a, b = x + d * .4 * cos(TAU * j / 14), y + d * .4 * sin(TAU * j / 14)
                if not hits(a, b, r * q, k) and _clear(a, b, r * q * .7): return a, b, r * q
    return None
for i, (x, y, r, k) in enumerate(BIG):
    f_ = fit(x, y, r, k)
    if not f_: print('صخرة كبيرة متروكة', x, y); continue
    x, y, r = f_
    z = L.z(x, y); rocks.join(crag(r * 1.12, i * 3 + 2, 3, planes=8 + i % 4, cracks=3, flat=k * .92), T(x, y, z + r * .06, rz=i * 1.3)); RB.append((x, y, r))
r2 = random.Random(5); n = 0; tries = 0
while n < 70 and tries < 9000:
    tries += 1; x, y = r2.uniform(-31, 31), r2.uniform(-25.5, 25.5)
    if not L.poly.contains(Point(x, y)): continue
    sl = 1 - L.nz(x, y); z = L.z(x, y)
    if sl < .13 and r2.random() > (.05 if z > .6 else .012): continue
    r = r2.uniform(.42, 1.25) * (1.15 if z > 2 else .9)
    if not L.clear(x, y, r * .92 + .12) or any(math.hypot(x - a, y - b) < (r + c) * .66 for a, b, c in RB): continue
    RB.append((x, y, r)); n += 1; rocks.join(crag(r * 1.08, n * 2 + 1, 2, (('granite', 'granite2'), ('granite', 'granite2'), ('granite3', 'granite2'), ('granite2', 'granite2'))[n % 4], planes=7 + n % 4, cracks=1 + n % 2, flat=r2.uniform(.72, 1.05)), T(x, y, z + r * r2.uniform(-.1, .25), rz=n))
rocks.v = [(x, y, min(z, 4.5)) if abs(x) < 6.46 and -.8 < y < 14.46 else (x, y, z) for x, y, z in rocks.v] # لا صخرة تطلع من أرض القلعة
W.put('rocks', rocks, None, 1)

# ============ النبات والبيوت وبيت الشعر ============
def talh(seed=0, h_=1.9): # طلح: جذع متفرع ومظلة مسطحة
    r = random.Random(seed); m = Mesh(); top = []
    for k in range(3):
        a = TAU * k / 3 + r.uniform(-.4, .4); e = Vector((cos(a) * r.uniform(.5, .85), sin(a) * r.uniform(.5, .85), h_ * r.uniform(.84, 1.0))); m.join(tube([(0, 0, -.1), (cos(a) * .1, sin(a) * .1, h_ * .34), tuple(e * .62 + Vector((0, 0, h_ * .1))), tuple(e)], .085, 6, 'trunk', taper=lambda t: 1.15 - .7 * t)); top.append(e)
    for k, e in enumerate(top + [Vector((0, 0, h_ * 1.04))]):
        R_ = r.uniform(.66, .86); m.join(rock(R_ * .8, seed * 5 + k, 2, 'leaf2', .25, .2, 1.6), T(e.x, e.y, e.z + .04))
        for q in range(26): # أغصان ريشية تكسر الحافة
            a = TAU * q / 13 + r.uniform(-.2, .2); lay = q // 13; d = R_ * (r.uniform(.72, 1.0) if lay == 0 else r.uniform(.12, .66)); c = Vector((e.x + cos(a) * d, e.y + sin(a) * d, e.z + .06 + (.1 if lay else 0) + r.uniform(-.02, .05))); o = Vector((cos(a), sin(a), r.uniform(.05, .5) if lay == 0 else r.uniform(.5, 1.1))).normalized(); sd = o.cross(Vector((0, 0, 1))).normalized(); L_ = r.uniform(.2, .32); w = r.uniform(.09, .14); m.add([c - o * L_ * .4, c + sd * w + o * L_ * .2, c + o * L_, c - sd * w + o * L_ * .2, c + Vector((0, 0, .05)) + o * L_ * .25], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], 'leaf' if q % 3 else 'leaf2')
    return m
def arfaj(): m = Mesh(); r = random.Random(3); [m.join(rock(r.uniform(.16, .27), i, 2, 'bloom' if i % 2 else 'leaf', .3, .9), T(r.uniform(-.22, .22), r.uniform(-.22, .22), .13)) for i in range(5)]; return m
for k, a in (('talhA', talh(1)), ('talhB', talh(2, 2.4)), ('talhC', talh(4, 1.5))): W.proto(k, a, .5)
W.proto('arfaj', arfaj(), .3); W.proto('stone', crag(.3, 5, 2, cracks=0, flat=.8)); W.proto('stone2', crag(.3, 8, 2, ('granite3', 'granite3'), cracks=0, flat=.8))
# جلاميد منثورة في العالم الكبير: ستة أشكال تتكرر بأحجام واتجاهات مختلفة
for k in range(6): W.proto(f'rock{k}', crag(1, 31 + k * 7, 2, (('granite', 'granite2'), ('granite', 'granite2'), ('granite3', 'granite2'))[k % 3], planes=7 + k % 4, cracks=1 + k % 2, flat=.78 + .06 * (k % 5)))
r3 = random.Random(9); n = 0
for _ in range(16000):
    if n > 250: break
    x, y = r3.uniform(-54, 54), r3.uniform(-52, 47)
    if not L.poly.contains(Point(x, y)): continue
    z = L.z(x, y); sl = 1 - L.nz(x, y); wild = z > 2.2 or abs(x) > 40 or y > 30 or y < -40
    if r3.random() > (.75 if wild and sl > .08 else .35 if wild else .035): continue
    r = r3.uniform(.45, 2.5 if z > 4 else 1.6 if wild else .9)
    if not L.clear(x, y, r * .95 + .2) or any(math.hypot(x - a, y - b) < (r + c) * .62 for a, b, c in RB): continue
    RB.append((x, y, r)); n += 1; W.inst(f'rock{n % 6}', x, y, z + r * r3.uniform(-.12, .22), r3.uniform(0, 6.28), r, r3.uniform(-1, 1))
TL = [(-10.4, -19.6), (-10.8, -9.4), (-9.0, -23.6), (.2, -14.6), (.6, -9.2), (-1.6, -22.4), (10.6, -16.4), (11.4, -7.0), (12.6, -23.6), (-20.6, -9.6), (-22.6, -14.6), (-20.2, -21.8), (25.8, -5.6), (28.6, 1.6), (28.4, 8.8), (24.0, 12.4), (23.2, 18.4), (-28.6, 1.6), (-27.4, 8.6), (-26.0, 17.6), (-14.8, -7.2), (10.6, 1.4), (10.2, 6.6), (9.0, 12.4), (26.4, -23.2), (22.2, 22.0), (-9.4, -4.4), (-16.2, 6.8), (4.4, -6.6)] + [(rnd.uniform(-52, 52), rnd.uniform(-49, 45)) for _ in range(150)]
TL = [p for i, p in enumerate(TL) if all(math.dist(p, q) > 3.4 for q in TL[:i])]
for i, (x, y) in enumerate(TL):
    if L.poly.buffer(-1).contains(Point(x, y)) and L.z(x, y) < 5 and L.nz(x, y) > .82 and L.clear(x, y, .7, 2.0) and all(math.hypot(x - a, y - b) > r + .4 for a, b, r in RB): W.inst(('talhA', 'talhB', 'talhC')[i % 3], x, y, L.z(x, y) - .03, i * 1.9, rnd.uniform(.9, 1.2), rnd.uniform(-1, 1))
c_ = 0
for i in range(2600):
    x, y = rnd.uniform(-53, 53), rnd.uniform(-50, 45)
    if c_ > 330: break
    if not L.clear(x, y, .42) or any(math.hypot(x - a, y - b) < r * .8 for a, b, r in RB): continue
    z = L.z(x, y); flat = L.nz(x, y) > .9
    if flat and i % 3 == 0 and z < 1.8: W.inst('arfaj', x, y, z, i, rnd.uniform(.7, 1.25), rnd.uniform(-1, 1), 1); c_ += 1
    elif i % 3: W.inst('stone' if i % 2 else 'stone2', x, y, z, i, rnd.uniform(.5, 1.7) if not flat else rnd.uniform(.4, 1.1), rnd.uniform(-1, 1), 1); c_ += 1
CH = ['base']
def house(x, y, w, d, hh, rz=0, door=True, seed=0, tower=0):
    M_ = T(x, y, L.z(x, y) - .12, rz=rz); m = Mesh(); P = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; m.join(prism([(a * 1.05, b * 1.05) for a, b in P], 0, .22, 'mud2')); q = Mesh(); q.v = [(a * 1.04, b * 1.04, .2) for a, b in P] + [(a * .97, b * .97, hh) for a, b in P]; q.f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]; q.m = ['mud'] * 5; m.join(q)
    e = .05; W_ = [(a * .97 - (e if a > 0 else -e), b * .97 - (e if b > 0 else -e)) for a, b in P]; m.join(sweep([(.09, -.02), (.09, .16), (-.09, .16), (-.09, -.02)], [(a, b, hh) for a, b in W_], 'mud', closed=True)); m.join(merlons(W_, hh + .16, .42, .16, 'mud', 'jass', closed=True, w=.26, h=.13)); m.join(sweep([(.03, 0), (.03, .07), (-.03, .07), (-.03, 0)], [(a * 1.0, b * 1.0, hh - .14) for a, b in P], 'jass', closed=True))
    if door: m.join(box(-.3, -d / 2 * 1.035 - .03, .2, .3, -d / 2 * 1.02 + .06, 1.05, 'wood')); [m.join(box(-.3, -d / 2 * 1.035 - .045, z, .3, -d / 2 * 1.02, z + .06, 'gold')) for z in (.36, .8)]; m.join(tube([(-.42, -d / 2 * 1.03 - .02, .2), (-.42, -d / 2 * 1.03 - .02, 1.16), (.42, -d / 2 * 1.03 - .02, 1.16), (.42, -d / 2 * 1.03 - .02, .2)], .045, 5, 'jass'))
    for s_ in (-1, 1):
        if w > 1.7: m.join(tri_open(.2, .28, .05), T(s_ * w * .33, -d / 2 * 1.0 - .012, hh * .56))
        m.join(tri_open(.2, .28, .05), T(s_ * w / 2 * 1.0 + s_ * .012, 0, hh * .56, rz=s_ * pi / 2))
    if seed % 2: m.join(box(-w * .3, -d / 2 - .02, hh * .52, -w * .3 + .16, -d / 2 + .02, hh * .52 + .2, 'glow'))
    W.put(CH[0], m, M_, .9)
house(-21.6, -18.2, 2.4, 2.2, 1.7, .4, seed=1); house(-24.6, -14.2, 2.8, 2.2, 2.1, .6, seed=2); house(-26.6, 12.6, 2.2, 2.6, 1.9, .1, seed=3); house(-26.0, 20.4, 2.4, 2.0, 1.6, .5, seed=5); house(-14.9, 11.6, 1.9, 1.9, 1.5, -.3, seed=4) if L.clear(-14.9, 11.6, 1.2) else None
# برج القلعة الكبير خلف الحفرة الأخيرة، وسوره
zt = L.z(-3.4, 15.6); BT = Mesh(); BT.join(lathe([(1.9, -1.2), (1.62, 2.6), (1.5, 4.6)], 4, 'mud', cap=True), T(0, 0, 0, rz=pi / 4)); BT.join(lathe([(1.66, 3.5), (1.66, 3.62)], 4, 'jass', cap=False), T(0, 0, 0, rz=pi / 4)); BT.join(merlons([(-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0)], 4.6, .5, .17, 'mud', 'jass', closed=True, w=.32, h=.2)); [BT.join(tri_open(.28, .42, .06), T(0, 0, 0, rz=r) @ T(q, -(1.62 * .7071 - .05), z)) for r in (0, pi / 2, 1.5 * pi) for q, z in ((-.4, 1.4), (.4, 1.4), (0, 2.4))]; BT.join(box(-.2, -1.22, 2.95, .2, -1.05, 3.3, 'glow')); W.put('base', BT, T(-3.4, 16.4, zt), .9); W.put('base', flag(1.9, 'red'), T(-3.4, 16.4, zt + 4.6), .5) if False else None
WL = Mesh()
for P in ([(-6.9, 15.4), (-5.0, 15.7)], [(-1.8, 15.7), (3.0, 15.7), (6.9, 15.4)]): zz = min(L.z(*p) for p in P) - .5; WL.join(mudwall(P, zz, 1.7, .32)); WL.join(merlons(P, zz + 1.7, .5, .2, 'mud', 'jass', w=.32, h=.18))
W.put('base', WL, None, .8)
def tent(x, y, rz): # بيت شعر: سقف منسوج مخطط وأروقة
    m = Mesh(); L_, D_ = 3.4, 2.3; n = 12; rows = [(-1, .62), (-.72, .98), (-.3, 1.3), (0, 1.42), (.3, 1.3), (.72, .98), (1, .62)]; v = []; f = []; mt = []
    for j, (t, z) in enumerate(rows):
        for i in range(n + 1): u = i / n * 2 - 1; sag = .13 * (1 - cos(u * 3 * pi)) * .5; v.append((u * L_ / 2 * (1 + .06 * abs(t)), t * D_ / 2, z - sag - .1 * u * u))
    for j in range(len(rows) - 1):
        for i in range(n): a = j * (n + 1) + i; f.append((a, a + 1, a + n + 2, a + n + 1)); mt.append('white' if j in (0, 5) else 'red' if j == 2 else 'tent')
    o = len(v); v += [(p[0], p[1], p[2] - .035) for p in v]; f2 = [tuple(i + o for i in q[::-1]) for q in f]; k = n + 1; m.add(v, f + f2 + [(i, i + o, i + 1 + o, i + 1) for i in range(n)] + [((len(rows) - 1) * k + i + 1, (len(rows) - 1) * k + i + 1 + o, (len(rows) - 1) * k + i + o, (len(rows) - 1) * k + i) for i in range(n)], mt + ['tent'] * len(f) + ['tent'] * (2 * n))
    for u in (-.66, 0, .66): m.join(tube([(u * L_ / 2, 0, 0), (u * L_ / 2, 0, 1.52)], .04, 6, 'wood'))
    for u in (-1, -.33, .33, 1):
        for s_ in (-1, 1): p = (u * L_ / 2 * 1.05, s_ * D_ / 2, .55 if abs(u) == 1 else .6); m.join(tube([(p[0], p[1], 0), p], .03, 5, 'wood')); m.join(tube([p, (p[0] * 1.12, p[1] * 1.75, .0)], .014, 4, 'white'))
    m.join(box(-1.5, .95, .0, 1.5, 1.05, .8, 'tent')); m.join(box(-1.5, .93, .3, 1.5, .96, .42, 'red')); m.join(box(-1.3, -.7, .0, 1.3, .8, .03, 'red')); m.join(box(-1.2, -.6, .025, 1.2, .7, .035, 'rim')); [m.join(box(q - .3, .5, .03, q + .3, .82, .2, 'white' if k % 2 else 'gold')) for k, q in enumerate((-.9, 0, .9))]; W.put(CH[0], m, T(x, y, L.z(x, y) - .02, rz=rz), .9)
tent(-10.6, -13.0, -.35)
def dallah(s): # دلة قهوة ذهبية كبيرة
    m = lathe([(.42, 0), (.46, .06), (.4, .16), (.5, .5), (.52, .72), (.36, 1.02), (.2, 1.2), (.19, 1.3), (.3, 1.5), (.33, 1.56), (.27, 1.6), (.2, 1.74), (.08, 1.84), (.05, 1.96), (.09, 2.02), (.03, 2.12), (.003, 2.16)], 28, 'gold', cap=False); m.join(tube([(.34, 0, 1.02), (.62, 0, 1.14), (.86, 0, 1.44), (1.04, 0, 1.5)], .1, 9, 'gold', taper=lambda t: 1.35 - .8 * t)); m.join(tube([(-.28, 0, 1.46), (-.7, 0, 1.4), (-.78, 0, 1.0), (-.66, 0, .62), (-.48, 0, .52)], .055, 8, 'gold')); m.join(lathe([(.505, .6), (.53, .64), (.505, .68)], 28, 'red', cap=False)); m.join(lathe([(.21, 1.2), (.235, 1.24), (.21, 1.28)], 28, 'red', cap=False)); q = Mesh(); q.join(m, Matrix.Diagonal((s, s, s, 1))); return q
W.put('base', dallah(1.05), T(-19.6, -12.4, L.z(-19.6, -12.4) - .03, rz=-.7), 1.1)
for x, y in ((-18.6, -13.3), (-18.9, -13.9), (-19.6, -14.1)): W.put('base', lathe([(.1, 0), (.17, .06), (.2, .24), (.18, .25), (.15, .1), (.003, .07, 'dark')], 14, 'white', cap=False), T(x, y, L.z(x, y)), .8)
for k, c in enumerate(([(-15.4, -9.4), (-12.6, -9.8), (-9.4, -12.4), (-8.0, -18.6), (-6.8, -23.4)], [(-4.6, -9.0), (-1.4, -10.4), (.4, -14.0), (1.8, -19.6), (3.0, -22.0)], [(5.0, -9.2), (9.6, -9.0), (11.8, -14.2), (13.2, -21.0)], [(15.4, -7.6), (13.8, -6.0), (15.0, -4.4), (16.8, -3.8)], [(24.6, 9.0), (21.4, 9.6), (18.4, 9.6)], [(-19.6, 8.4), (-20.6, 7.2), (-21.6, 5.4)], [(-14.4, -5.4), (-9.0, -6.2), (-3.4, -4.4), (-.4, -1.6)], [(2.0, -8.4), (1.0, -5.2), (.2, -1.6)])): L.trail(W, c, .62, k + 1, mat=None)
# ============ مشاهد العالم الكبير ============
CH[0] = 'dar'; W.size['dar'] = 1024; D_ = Mesh(); rn = random.Random(12)
# المخيّم: بيوت شعر في قوس حول نار، ودلة، وشداد وقِرب
cx, cy, _ = SET['camp']
for a_ in (.35, 1.3, 2.25, 3.2): tent(cx + 4.6 * cos(a_), cy + 4.2 * sin(a_), a_ - pi / 2)
z0 = L.z(cx, cy); [D_.join(rock(.17, k, 1, 'basalt', .3, .8), T(cx + .62 * cos(TAU * k / 9), cy + .62 * sin(TAU * k / 9), z0 + .04)) for k in range(9)]; D_.join(lathe([(.5, .05), (.004, .16)], 12, 'ember', cap=False), T(cx, cy, z0)); [D_.join(tube([(cx + .5 * cos(a), cy + .5 * sin(a), z0 + .06), (cx - .14 * cos(a), cy - .14 * sin(a), z0 + .42)], .05, 6, 'wood')) for a in (0, 1.26, 2.5, 3.8, 5.0)]
D_.join(dallah(.42), T(cx + 1.2, cy - .5, z0)); D_.join(dallah(.3), T(cx + 1.55, cy - .1, z0, rz=1)); [D_.join(prism([(q[0] * 1.1, q[1] * .7) for q in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 0, .04, 'red', 'red'), T(cx + 2.1 * cos(a), cy + 2.1 * sin(a), L.z(cx + 2.1 * cos(a), cy + 2.1 * sin(a)) + .01, rz=a + pi / 2)) for a in (-.5, -1.5, -2.5)]; [D_.join(box(-.95, -.55, .045, .95, .55, .052, 'white'), T(cx + 2.1 * cos(a), cy + 2.1 * sin(a), L.z(cx + 2.1 * cos(a), cy + 2.1 * sin(a)) + .01, rz=a + pi / 2)) for a in (-.5, -1.5, -2.5)]
# استراحة الرالي: بوابة شطرنجية، وسيارات، وكفرات، وأعلام، وآثار عجلات
cx, cy, _ = SET['bivouac']; zg = lambda x, y: L.z(x, y)
for k, (dx, dy, a_, c, c2) in enumerate(((-2.6, .4, .5, 'red', 'white'), (-.2, 1.9, .9, 'teal', 'gold'), (2.4, 1.6, 1.3, 'gold', 'red'), (3.6, -1.6, 2.6, 'white', 'teal'))): m = Mesh(); m.join(car(c, c2), Matrix.Diagonal((2.1, 2.1, 2.1, 1))); D_.join(m, T(cx + dx, cy + dy, zg(cx + dx, cy + dy) + .02, rz=a_))
gx, gy = cx - 1.0, cy - 4.2; e_ = .006; gz = max(zg(gx - 2.6, gy), zg(gx + 2.6, gy)); [D_.join(box(-.3, -.3, -1.2, .3, .3, 3.1, 'rim'), T(gx + q, gy, gz)) for q in (-2.6, 2.6)]; D_.join(box(-2.9, -.2, 2.5, 2.9, .2, 3.4, 'white'), T(gx, gy, gz)); [D_.join(box(-2.9 + .3625 * i, -.225, 2.5 + .3 * j, -2.9 + .3625 * (i + 1), .225, 2.5 + .3 * (j + 1) + e_, "red"), T(gx, gy, gz)) for i in range(16) for j in range(3) if (i + j) % 2]
for k in range(10): q = Vector((gx + (-1) ** k * (2.6 + rn.uniform(.5, 1.6)), gy + rn.uniform(-.8, 1.2), 0)); D_.join(lathe([(.16, -.13), (.33, -.15), (.4, -.07), (.4, .07), (.33, .15), (.16, .13), (.16, -.13)], 14, ('tyre', 'white', 'red')[k % 3], cap=False), T(q.x, q.y, zg(q.x, q.y) + .14 + .28 * (k % 2)))
for a_ in (.2, 1.1, 2.0, 3.0): q = (cx + 5.4 * cos(a_), cy + 5.0 * sin(a_)); z = zg(*q); D_.join(tube([(*q, z - .1), (*q, z + 2.6)], .04, 6, 'wood')); D_.join(prism([(0, 1.7), (1.1, 2.1), (0, 2.5)], -.02, .02, 'red' if a_ < 1.5 else 'teal'), T(q[0], q[1], z, rx=pi / 2))
def ruts(P, w=.52, g=.13): # آثار عجلات طويلة على الرمل
    N = 40; C = []
    for i in range(N + 1): t = i / N * (len(P) - 1); k = min(int(t), len(P) - 2); u = t - k; a, b, c, d = (Vector((*P[max(0, min(len(P) - 1, k + q))], 0)) for q in (-1, 0, 1, 2)); C.append(.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    for sd in (-1, 1):
        run = []
        for i in range(N + 1):
            d = (C[min(N, i + 1)] - C[max(0, i - 1)]).normalized(); s_ = Vector((-d.y, d.x, 0)); a, b = C[i] + s_ * (sd * w - g), C[i] + s_ * (sd * w + g)
            if ROADS.low.distance(Point(C[i].x, C[i].y)) > 1.3 and L.poly.buffer(-1).contains(Point(C[i].x, C[i].y)) and _clear(C[i].x, C[i].y, .9): run.append((a, b))
            if (len(run) and (i == N or not (ROADS.low.distance(Point(C[i].x, C[i].y)) > 1.3))) and len(run) > 1: m = Mesh(); m.add([Vector((v.x, v.y, L.z(v.x, v.y) + .014)) for q in run for v in q], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(len(run) - 1)], 'path'); W.decal('base', m); run = []
ruts([(gx, gy - 4), (gx, gy), (cx - .6, cy + 1), (40, -12), (43.4, -3), (42, 8), (44, 18)]); ruts([(gx - 1, gy - 1.4), (34, -27), (26, -34), (17, -37.4), (8, -39.6)]); ruts([(cx, cy + 3), (47, -14), (49, -6)])
# الواحة: بركة بحافة صخر، ونخيل، وبيتان
cx, cy, _ = SET['oasis']; zc = level(cx, cy, 5); PN = [(cx + 3.0 * (1 + .16 * sin(3 * a + 1)) * cos(a), cy - .3 + 2.0 * (1 + .14 * sin(2 * a)) * sin(a)) for a in [TAU * k / 26 for k in range(26)]]; W.water(Polygon(PN), zc + .17, .3); D_.join(prism(ccw(PN), zc - .9, zc + .02, 'granite2', 'granite2')); D_.join(sweep([(.34, -.7), (.3, .16), (.1, .3), (-.16, .28), (-.2, -.1)], [(*p, zc) for p in PN], 'granite3', closed=True))
for k, a in (('nakhA', palm(3.6, 1, leaf='leaf2', dates='bloom')), ('nakhB', palm(2.8, 2, leaf='leaf', dates='bloom'))): W.proto(k, a, 1)
for k in range(15): a_ = TAU * k / 15 + rn.uniform(-.1, .1); q = rn.uniform(4.0, 5.8); x, y = cx + q * cos(a_), cy + q * .86 * sin(a_); W.inst('nakhA' if k % 3 else 'nakhB', x, y, L.z(x, y) - .04, k * 1.7, rn.uniform(.85, 1.2), rn.uniform(-1, 1))
for k in range(26): a_ = rn.uniform(0, TAU); q = rn.uniform(3.3, 6.2); x, y = cx + q * cos(a_), cy + q * .84 * sin(a_); W.inst('arfaj', x, y, L.z(x, y), k, rn.uniform(.6, 1.1), rn.uniform(-1, 1), 1)
# قصر القشلة: حصن طين بأبراجه وشرفاته البيضاء
cx, cy, _ = SET['qishla']; zq = min(L.z(cx + dx * 5.6, cy + dy * 4.4) for dx in (-1, 0, 1) for dy in (-1, 0, 1)) - .1; zt_ = max(L.z(cx + dx * 5.2, cy + dy * 4.0) for dx in (-1, 0, 1) for dy in (-1, 0, 1)); QH = Mesh(); X_, Y_ = 5.4, 4.1; hw = zt_ - zq + 2.3; PL_ = [(-X_, -Y_), (X_, -Y_), (X_, Y_), (-X_, Y_)]
QH.join(prism(PL_, 0, zt_ - zq + .06, 'mud2', 'path')); QH.join(mudwall(PL_, 0, hw, .42, closed=True)); QH.join(merlons(PL_, hw, .52, .22, 'mud', 'jass', closed=True, w=.34, h=.2)); QH.join(sweep([(.25, 0), (.25, .1), (-.25, .1), (-.25, 0)], [(*p, hw - .42) for p in PL_], 'jass', closed=True))
for x, y in PL_ + [(0, Y_), (-X_, 0), (X_, 0)]: QH.join(keep(None, .92, hw + 1.5), T(x, y, 0))
[QH.join(tri_open(.26, .4, .06), T(x, -Y_ - .32, zt_ - zq + .9)) for x in (-4.0, -3.1, -2.2, 2.2, 3.1, 4.0)]; [QH.join(tri_open(.26, .4, .06), T(sg * (X_ + .32), y, zt_ - zq + .9, rz=sg * pi / 2)) for sg in (-1, 1) for y in (-2.6, -1.7, 1.7, 2.6)]
QH.join(box(-1.25, -Y_ - .62, 0, 1.25, -Y_ + .3, hw + .5, 'mud')); QH.join(merlons([(-1.05, -Y_ - .42), (1.05, -Y_ - .42)], hw + .5, .42, .2, 'mud', 'jass', w=.28, h=.17)); QH.join(box(-.72, -Y_ - .68, zt_ - zq - .3, .72, -Y_ - .5, zt_ - zq + 1.75, 'wood')); QH.join(tube([(-.82, -Y_ - .64, 0), (-.82, -Y_ - .64, zt_ - zq + 1.85), (.82, -Y_ - .64, zt_ - zq + 1.85), (.82, -Y_ - .64, 0)], .08, 6, 'jass')); [QH.join(box(-.72, -Y_ - .72, zt_ - zq + v, .72, -Y_ - .5, zt_ - zq + v + .08, 'gold')) for v in (.4, 1.2)]
QH.join(box(-X_ + .5, Y_ - 1.7, zt_ - zq, X_ - .5, Y_ - .3, zt_ - zq + 1.25, 'mud')); [QH.join(box(x - .3, Y_ - 1.76, zt_ - zq, x + .3, Y_ - 1.66, zt_ - zq + .9, 'dark')) for x in (-3.6, -2.2, -.8, .8, 2.2, 3.6)]; D_.join(QH, T(cx, cy, zq))
for x, y in ((cx - 3.6, cy - 6.6), (cx + 3.4, cy - 6.7), (cx + 6.9, cy - 2.4), (cx - 7.2, cy + 1.2)): W.inst('nakhB', x, y, L.z(x, y) - .04, x, 1.05, .2)
# قوس الجرانيت: صخرتان بينهما عتبة طبيعية
cx, cy, _ = SET['arch']; za = L.z(cx, cy) - .3
for k, (dx, dy, r_, f_, dz) in enumerate(((-2.7, 0, 1.75, 1.75, .9), (2.6, .2, 1.95, 1.6, .9), (0, .1, 1.5, .5, 4.05), (-1.5, .1, 1.2, .8, 3.5), (1.5, 0, 1.25, .75, 3.6), (-4.4, -1.2, .9, .9, .2), (4.3, 1.3, 1.1, .85, .3), (3.9, -1.9, .7, .9, .1))): D_.join(crag(1, 71 + k * 3, 3 if k < 3 else 2, ('granite', 'granite2') if k % 3 else ('granite3', 'granite2'), planes=8, cracks=2), T(cx + dx, cy + dy, za + dz, rz=k) @ Matrix.Diagonal((r_ * (1.35 if k == 2 else 1), r_, r_ * f_, 1)))
# القرية: بيوت متجاورة وسور قصير
cx, cy, _ = SET['town']; [house(cx + dx, cy + dy, w, d, h_, a_, seed=k) for k, (dx, dy, w, d, h_, a_) in enumerate(((-3.6, 2.2, 3.2, 2.6, 2.3, .1), (.2, 3.0, 2.6, 2.4, 1.8, -.12), (3.8, 1.6, 2.8, 3.0, 2.6, -.4), (-4.2, -1.8, 2.4, 2.8, 1.7, .3), (3.4, -2.6, 2.6, 2.2, 1.9, -.2)))]; zz = level(cx, cy, 5) - .4; D_.join(mudwall([(cx - 1.8, cy - 4.6), (cx + .6, cy - 5.0)], zz, 1.2, .26)); [W.inst('nakhA' if k % 2 else 'nakhB', x, y, L.z(x, y) - .04, k, 1, 0) for k, (x, y) in enumerate(((cx - 1.4, cy + .2), (cx + .9, cy - 1.0), (cx - 1.9, cy - 3.0)))]
# جبل النقوش: لوح صخر عليه جِمال ووعول كنقوش جبة والشويمس
cx, cy, _ = SET['glyph']; zp = L.z(cx, cy); G_ = rock(3.2, 47, 4, 'granite2', .16, .95, .7); G_.v = [(x * 1.5, max(-.7, y * .42), z) for x, y, z in G_.v]; bv = BVHTree.FromPolygons([Vector(v) for v in G_.v], G_.f); k_ = Mesh(); [onrock(*q) for q in ((CAMEL, -2.6, -.2, 1.5), (CAMEL, .2, -1.0, 1.35), (IBEX, 2.4, -.1, 1.5), (IBEX, -.4, 1.2, 1.2), (IBEX, 1.6, 1.5, .9), (CAMEL, -1.6, 1.4, .9))]; D_.join(G_, T(cx, cy + 1.2, zp + 1.7)); D_.join(k_, T(cx, cy + 1.2, zp + 1.7)); [D_.join(crag(q, 90 + k, 2, ('granite', 'granite2'), cracks=1), T(cx + dx, cy + dy, zp + q * .2)) for k, (dx, dy, q) in enumerate(((-4.8, 1.6, 1.3), (4.9, 1.9, 1.5), (-3.6, -1.8, .55), (3.2, -2.2, .7), (4.6, -1.0, .5)))]
# البئر: فوهة حجر وبكرة، وحوضان، وخيمتان
cx, cy, _ = SET['wells']; zw = L.z(cx, cy); D_.join(lathe([(1.25, -.4), (1.2, .5), (1.05, .62), (.86, .6), (.84, -.2), (.01, -.2, 'dark')], 18, 'granite3', cap=False), T(cx, cy, zw)); [D_.join(tube([(cx + q * 1.15, cy, zw), (cx + q * .5, cy, zw + 2.3)], .09, 7, 'trunk')) for q in (-1, 1)]; D_.join(tube([(cx - .75, cy, zw + 2.2), (cx + .75, cy, zw + 2.2)], .07, 7, 'wood')); D_.join(lathe([(.1, -.08), (.3, -.08), (.24, 0), (.3, .08), (.1, .08)], 14, 'wood2', cap=False), T(cx, cy, zw + 2.2, ry=pi / 2)); D_.join(tube([(cx, cy - .3, zw + 2.2), (cx, cy - .3, zw + .5)], .02, 4, 'white'))
for q in (-1, 1): D_.join(box(-.9, -.35, -.3, .9, .35, .42, 'granite3'), T(cx + q * 2.6, cy - .8, zw, rz=q * .3)); D_.join(box(-.76, -.22, .3, .76, .22, .435, 'teal'), T(cx + q * 2.6, cy - .8, zw, rz=q * .3))
tent(cx - 2.6, cy + 2.8, .25); tent(cx + 2.4, cy + 3.0, -.3); W.put('dar', D_, None, 1); CH[0] = 'base'
B = Mesh(); B.join(lathe([(.01, -9.6), (74, -9.6), (76.4, -8.4), (76.4, -6.8), (75.2, -5.9), (72.6, -5.62), (52, -5.62), (51.8, -5.56), (.01, -5.56)], 120, 'wheel', cap=False)); B.join(dolab(-5.62, 52, 73.4)); W.put('base', B, T(0, YC, 0), .06)
if __name__ == '__main__': W.run()
