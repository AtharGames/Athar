"""اتجاهات فنية ثلاثة على المشهد نفسه: مزرعة في الدلم. التشغيل: python3 art_test.py fakhar|sadu|layl [عينات]"""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from forge import *; from parts import *
style = sys.argv[1]; spp = int(sys.argv[2]) if len(sys.argv) > 2 else 40; W = int(sys.argv[3]) if len(sys.argv) > 3 else 960; s = reset()
if style == 'fakhar':  # فخار: طين مطفي وطلاء زجاجي لامع
    g = dict(coat=1, coat_rough=.05, rough=.35)
    material('mud', '#C98A5A', .8, bump=.25, scale=9, vary=.08, edge='#E9BE8F'); material('mud2', '#A9653D', .8, bump=.25, scale=9, vary=.08, edge='#D99C6A'); material('pot', '#8F4A2C', .7); material('dark', '#3A1F16', .9)
    material('lane', '#F6E7CB', .42, coat=.35, coat_rough=.2, bump=.05, scale=30, vary=.03); material('curb', '#D9683C', .4, coat=.7, coat_rough=.1, edge='#F3B98B', vary=.05); material('water', '#17A6A0', .1, coat=1, coat_rough=.02, vary=.1)
    material('leaf', '#2F8F5B', **g, vary=.12, edge='#A8D59A'); material('trunk', '#B5794E', .7, bump=.2, vary=.08, edge='#E0B084'); material('dates', '#F2A33C', **g); material('wood', '#8A5A3A', .7); material('white', '#FBF5EA', **g)
    material('crop', '#5DB06A', **g, vary=.1, edge='#CBE7A6'); material('crop2', '#3E9A63', **g, vary=.1, edge='#CBE7A6'); material('soil', '#C27A4B', .85, bump=.3, scale=6, vary=.08); material('s1', '#C27A4B', .85, bump=.3, scale=5, vary=.06); material('s2', '#E3B27D', .85, bump=.3, scale=5, vary=.06); material('s3', '#A95A3A', .85, bump=.3, scale=5, vary=.06); material('s4', '#7C3F2D', .85, bump=.3, scale=5, vary=.06)
    material('pole', '#FBF5EA', **g); material('flag', '#E8482F', **g); material('ball', '#FFFFFF', .2, coat=1, coat_rough=.03); material('floor', '#F2C9A0', .7); bg = ('#BFE3E0', '#FBE3C4'); lt = (-52, 40, '#FFE2B8', 4.2)
elif style == 'sadu':  # نسيج: لباد وصوف وخيوط
    g = dict(rough=.95, sheen=.7, bump=.9, scale=38)
    for n, c in dict(mud='#C9905E', mud2='#A86B43', pot='#8A4B33', dark='#2B1713', lane='#F3E6CC', curb='#B3262E', water='#2C8FA8', leaf='#3C7A4A', trunk='#A87850', dates='#E8A33A', wood='#7B4B33', white='#F6EFE0', crop='#7FA852', crop2='#567F3D', soil='#D9B48A', s1='#D9B48A', s2='#B3262E', s3='#2B1713', s4='#F0E0C4', pole='#F6EFE0', flag='#E0572E', floor='#E8D9C0').items(): material(n, c, vary=.1, **g)
    material('ball', '#FFFFFF', .5, bump=.3, scale=60); bg = ('#E9EEF0', '#F4E9DA'); lt = (-52, 48, '#FFF1DC', 3.4)
else:  # ليل: طين داكن موحّد ومسار مضيء
    for n, c in dict(mud='#3B3F6B', mud2='#2E3158', pot='#5A5F96', wood='#2A2C4E', trunk='#3A3E68', white='#6E74B0', soil='#2B2E52', s1='#2B2E52', s2='#363A66', s3='#22244A', s4='#1A1C3C', crop='#2F5A6B', crop2='#274A5E', leaf='#2F6B6B', floor='#1D1F42', curb='#4A4F86').items(): material(n, c, .55, coat=.25, coat_rough=.25, vary=.05, edge='#7F86C8')
    material('dark', '#FFB95E', emit=5); material('dates', '#FFB95E', emit=3); material('lane', '#FFE7B8', .5, emit=.55); material('water', '#35E0E0', .1, coat=1, emit=.9); material('pole', '#FFFFFF', emit=1.2); material('flag', '#FF5A5A', emit=1.6); material('ball', '#FFFFFF', emit=2.5); bg = ('#141738', '#3A3F7E'); lt = (-60, 38, '#9DB2FF', 1.0)
# ----- المشهد
rr = lambda x0, y0, x1, y1, r, n=6: [(cx + r * cos(a0 + pi / 2 * i / n), cy + r * sin(a0 + pi / 2 * i / n)) for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, pi / 2), (x0 + r, y0 + r, pi), (x1 - r, y0 + r, 1.5 * pi)) for i in range(n + 1)]
base = rr(-8.6, -6.2, 8.6, 6.6, 1.1); den = [(lerp(a[0], b[0], t / 5), lerp(a[1], b[1], t / 5)) for a, b in zip(base, base[1:] + base[:1]) for t in range(5)]
f = lambda k: (lambda x, y: -[0, .38, .95, 1.25, 1.95, 2.7][k] + (0 if k in (0, 5) else .13 * sin(x * .55 + k * 1.7) + .1 * sin(y * .8 + k) + .07 * sin(x * 1.7 - y + k)))
for i, mt in enumerate(('s1', 's2', 's3', 's2', 's4')): prism([(x * (1 + .006 * (i % 2)), y * (1 + .006 * (i % 2))) for x, y in den], f(i + 1), f(i), mt, 'soil').obj(f'slab{i}', bevel=.05 if i == 0 else .015, limit=60)
# حقل دائري
fx, fy = -4.9, 2.3; prism([(fx + 3.1 * cos(a), fy + 3.1 * sin(a)) for a in [TAU * i / 72 for i in range(72)]], 0, .1, 'crop2').obj('f0', bevel=.03)
m = Mesh()
for k in range(9): r = .35 + k * .32; m.join(lathe([(r, .09), (r + .03, .2), (r + .12, .25), (r + .21, .2), (r + .24, .09)], 72, 'crop' if k % 2 else 'crop2', cap=False), T(fx, fy))
m.obj('rows'); arm = Mesh(); arm.join(tube([(0, 0, 0), (0, 0, 1.1)], .06, 8, 'white')); 
for i in range(3): arm.join(tube([(i * 1.0 + .05, 0, 1.0), (i * 1.0 + .55, 0, 1.18), (i * 1.0 + 1.0, 0, 1.0)], .035, 6, 'white')); x = i + 1.0; arm.join(tube([(x - .22, 0, .2), (x, 0, 1.0), (x + .22, 0, .2)], .03, 6, 'white')); [arm.join(lathe([(.02, -.05), (.17, -.05), (.17, .05), (.02, .05)], 14, 'dark' if style != 'layl' else 'white'), T(x + q, 0, .24, rx=pi / 2)) for q in (-.22, .22)]
arm.obj('arm').matrix_world = T(fx, fy, .1, rz=-.55)
# الأبراج على قاعدتها
bx, by = 3.4, 3.7; box(-4.4, -1.15, 0, 4.4, 1.25, 1.15, 'mud2').obj('bb', bevel=.06, seg=3).matrix_world = T(bx, by)
w = Mesh()
for i in range(5): w.join(box(-.13, -.05, -.12, .13, .05, .12, 'dark'), T(bx - 3.5 + i * 1.75 + .85, by - 1.15, .72)); 
w.join(box(-.24, -.06, 0, .24, .06, .62, 'dark'), T(bx, by - 1.15, 0)); w.join(tube([(-.34, -.1, .66), (.34, -.1, .66)], .05, 6, 'wood'), T(bx, by - 1.15)); w.obj('win')
for i in range(5): tower(3.9 + .25 * (i % 2), .82, i, n=26, cap=i in (1, 2)).obj(f'tw{i}').matrix_world = T(bx - 3.5 + i * 1.75, by, 1.1)
q = Mesh(); [q.join(tube([(bx - 4.5, by + d, 1.1 + zz), (bx + 4.4, by + d, 1.1 + zz)], .032, 6, 'wood')) for d, zz in ((-.1, 3.6), (.15, 2.7), (-.2, 1.9))]; q.obj('poles')
# المسار والساقية
lane = [(-1.4, -5.2), (1.0, -5.2), (1.0, -1.1), (6.7, -1.1), (6.7, 1.4), (-1.4, 1.4)]; prism(lane, 0, .3, 'curb', 'lane').obj('lane', bevel=.0)
pts = [Vector((*p, .3)) for p in lane]; sweep(CURB, [tuple(p) for p in pts], 'curb', closed=True).obj('curb', bevel=.02)
prism([(-8.2, -3.2), (8.2, -3.2), (8.2, -2.2), (-8.2, -2.2)], .02, .2, 'water').obj('wat'); 
for y in (-3.3, -2.1): sweep([(-.12, 0), (-.1, .3), (0, .36), (.1, .3), (.12, 0)], [(x, y + .05 * sin(x), .02) for x in [-8.3 + i * .5 for i in range(34)] if not -1.6 < x < 1.2 or True], 'mud').obj('bank', smooth=60)
prism([(-1.4, -3.15), (1.0, -3.15), (1.0, -2.25), (-1.4, -2.25)], .28, .33, 'wood').obj('br', bevel=.01)
for x in (-1.0, .6): box(x - .36, -1.95, .3, x + .36, -1.83, 1.0 if x > 0 else .55, 'wood').obj('gate', bevel=.03); 
for x in (-1.42, -.2, 1.02): tube([(x, -1.9, .2), (x, -1.9, 1.25)], .06, 8, 'trunk').obj('gp')
tube([(-1.5, -1.9, 1.22), (1.1, -1.9, 1.22)], .055, 8, 'trunk').obj('gt'); flag().obj('flag').matrix_world = T(5.7, .2, .3); lathe([(.001, .31), (.21, .31)], 32, 'dark', cap=False).obj('cup').matrix_world = T(5.7, .2, -.005)
b = lathe([(.13 * sin(pi * i / 14) + 1e-4, -.13 * cos(pi * i / 14)) for i in range(15)], 28, 'ball', cap=False).obj('ball', smooth=180); b.location = (-.3, -4.3, .43)
for i, (x, y, h) in enumerate(((-7.3, -4.9, 2.7), (-5.6, -5.2, 3.3), (-3.6, -4.6, 2.6), (3.2, -4.9, 3.1), (5.0, -4.3, 2.6), (7.4, -5.1, 3.4), (7.7, 2.0, 3.0), (-7.6, -1.2, 2.8), (-.9, 5.4, 3.0))): palm(h, i, size=1.05).obj(f'palm{i}', smooth=50).matrix_world = T(x, y, 0, rz=i)
prism([(-60, -60), (60, -60), (60, 60), (-60, 60)], -2.75, -2.7, 'floor').obj('floor'); sky(*bg, strength={'fakhar': .85, 'sadu': .95, 'layl': .5}[style]); sun(*lt)
if style == 'layl': area((3, -9, 7), (0, 0, 0), 8, '#7C8CFF', 160)
area((-9, -12, 15), (0, 0, 0), 5, '#FFFFFF', dict(fakhar=700, sadu=0, layl=0)[style] + 1e-3); area((12, 4, 11), (0, 0, 0), 4, '#CFE9FF', dict(fakhar=420, sadu=0, layl=0)[style] + 1e-3)
cam((-13, -23, 15.5), (.3, .1, .6), 36, fstop=0, w=W, h=W * 2 // 3); shoot(f'/tmp/art_{style}.jpg', spp, exposure={'fakhar': -.15, 'sadu': 0, 'layl': .6}[style])
