"""يولّد رسومات «صدى» الأصلية: python3 sada/img/make.py
rock.webp ملمس صخر رمادي يتكرر (يُلوَّن من الثيم)، وscene.js مسارات الجبال والأوجه المظللة."""
import json, math, pathlib, random
import numpy as np
from PIL import Image
OUT = pathlib.Path(__file__).parent

# ---------- ملمس الصخر ----------
def noise(n, beta, seed, sx=1.0, sy=1.0):
    r = np.random.default_rng(seed); f = np.fft.fft2(r.standard_normal((n, n)))
    ky, kx = np.meshgrid(np.fft.fftfreq(n) * n * sy, np.fft.fftfreq(n) * n * sx, indexing='ij')
    k = np.hypot(kx, ky); k[0, 0] = 1; f *= k ** (-beta / 2); f[0, 0] = 0
    x = np.real(np.fft.ifft2(f)); return (x - x.mean()) / x.std()
N = 512
h = noise(N, 2.5, 3) * 1.0 + noise(N, 1.2, 5) * .28 + noise(N, 2.2, 9, .28, 1.5) * .8   # الأخير طبقات أفقية
c = np.abs(noise(N, 3.0, 21)); h -= 2.2 * np.exp(-(c / .035) ** 2)                      # شقوق
gy, gx = np.roll(h, -1, 0) - np.roll(h, 1, 0), np.roll(h, -1, 1) - np.roll(h, 1, 1)
l = -gx * .8 - gy * 1.0; l = np.tanh(l / (l.std() * 2.2)) * 52 + h * 7
Image.fromarray(np.clip(128 + l, 0, 255).astype('uint8')).save(OUT / 'rock.webp', quality=62, method=6)

# ---------- الجبال ----------
def ridge(pts, amp, seed, depth=3):
    r = random.Random(seed)
    for d in range(depth):
        out = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); k = amp * L * (.16 if d else .2)
            out += [((a[0] + b[0]) / 2 + r.uniform(-k, k) * .5, (a[1] + b[1]) / 2 + r.uniform(-k, k)), b]
        pts = out
    return pts
P = lambda pts, z=True: 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + ('Z' if z else '')
def mountain(ctrl, base, amp, seed, sun, n=26, long=.5, wide=20, strata=5, wob=10):
    """محيط الجبل، وأخاديد مظللة بجانبها حواف مضيئة ناحية الشمس، وطبقات صخرية أفقية"""
    r = random.Random(seed * 7 + 1); top = ridge(ctrl, amp, seed); body = top + [(top[-1][0], base), (top[0][0], base)]
    x0, x1 = top[0][0], top[-1][0]
    def y_at(x):
        for p, q in zip(top, top[1:]):
            if min(p[0], q[0]) <= x <= max(p[0], q[0]) and p[0] != q[0]: return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])
        return base
    lit, dark, lines = [], [], []
    for k in range(n):
        x = x0 + (x1 - x0) * (k + r.uniform(.1, .9)) / n; y = y_at(x); H = base - y
        if H < 30: continue
        L = H * r.uniform(.35, 1) * long * 2; w = wide * r.uniform(.4, 1.5); away = 1 if x > sun else -1; y -= 6
        A, B, C = [], [], []
        for i in range(8):
            t = i / 7; cx = x + away * t * w * r.uniform(.2, 1.1); ww = w * (1 - t) ** .75 * r.uniform(.75, 1.15); yy = y + L * t
            A.append((cx - ww / 2, yy)); B.append((cx + ww / 2, yy)); C.append((cx - away * (ww / 2 + w * .32 * (1 - t)), yy))
        dark.append(A + B[::-1]); lit.append((C + A[::-1]) if away > 0 else (B + C[::-1]))
    for k in range(1, strata + 1):
        x = x0
        while x < x1:
            seg = r.uniform(.05, .2) * (x1 - x0); pts = []
            for i in range(7):
                X = x + seg * i / 6; pts.append((X, y_at(min(max(X, x0), x1)) * .12 + (min(p[1] for p in top) + (base - min(p[1] for p in top)) * k / (strata + 1)) * .88 + r.uniform(-wob, wob)))
            th = r.uniform(3, 9); lines.append(pts + [(p[0], p[1] + th * math.sin(math.pi * i / 6)) for i, p in enumerate(pts)][::-1]); x += seg + r.uniform(.01, .06) * (x1 - x0)
    J = lambda L: ''.join(P(p) for p in L)
    return dict(d=P(body), lit=J(lit), dark=J(dark), lines=J(lines), rim=P(top, False))
S = {}
sun = 800
S['far'] = mountain([(-20, 600), (120, 520), (230, 560), (350, 470), (470, 540), (600, 600), (730, 640), (860, 628), (980, 590), (1110, 500), (1230, 545), (1370, 470), (1500, 540), (1620, 500)], 1000, .55, 4, sun, 40, .22, 13, 2)
S['mid'] = mountain([(-20, 420), (60, 400), (110, 440), (200, 372), (300, 384), (330, 470), (420, 500), (470, 590), (560, 640), (660, 720), (800, 742), (930, 716), (1030, 640), (1110, 606), (1150, 500), (1240, 470), (1270, 380), (1390, 356), (1440, 420), (1520, 396), (1620, 430)], 1000, .5, 11, sun, 46, .3, 18, 4)
S['nearL'] = mountain([(-20, 120), (40, 150), (90, 138), (120, 250), (190, 280), (214, 400), (280, 440), (300, 560), (360, 612), (400, 720), (470, 800), (540, 1000)], 1000, .42, 23, sun, 17, .42, 24, 7)
S['nearR'] = mountain([(1060, 1000), (1130, 812), (1200, 742), (1234, 610), (1300, 570), (1324, 430), (1396, 392), (1420, 260), (1500, 226), (1530, 110), (1580, 96), (1620, 120)], 1000, .42, 31, sun, 17, .42, 24, 7)
S['floor'] = mountain([(-20, 880), (160, 860), (330, 890), (520, 936), (700, 958), (900, 960), (1080, 930), (1270, 886), (1440, 858), (1620, 874)], 1010, .25, 8, sun, 30, .4, 16, 1)
# جبل الصدى: هرم مدرّج تُنقش عليه الألواح (١٠٠٠×٧٠٠)
S['echo'] = mountain([(0, 700), (18, 600), (70, 560), (92, 430), (150, 402), (176, 286), (236, 262), (268, 150), (330, 128), (366, 52), (438, 34), (500, 14), (566, 30), (640, 50), (672, 126), (734, 150), (764, 258), (826, 284), (850, 404), (908, 428), (930, 556), (984, 600), (1000, 700)], 700, .34, 17, 250, 30, .34, 15, 6, 6)
# حافة يقف عليها الفريق (٤٠٠×١٢٠)
S['ledge'] = mountain([(0, 30), (60, 14), (150, 20), (240, 10), (330, 18), (400, 34)], 120, .2, 5, 200, 22, .4, 9, 1, 3)
(OUT.parent / 'scene-data.js').write_text('/* مولّد من img/make.py: مسارات الجبال */\nwindow.SADA_SCENE = ' + json.dumps(S, separators=(',', ':')) + ';\n')
print({k: sum(map(len, v.values())) for k, v in S.items()}, (OUT / 'rock.webp').stat().st_size)
