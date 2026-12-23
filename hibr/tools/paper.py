"""ورقة الجواب في «تحدي الصور»: ورق أخضر فاتح مجعّد، مولّد بالكامل (وجوه مثلثة بميل عشوائي، كسرات تلمع، ثم إضاءة من فوق اليسار).
python3 hibr/tools/paper.py ← hibr/img/paper-green.webp"""
import pathlib, cv2, numpy as np
r = np.random.default_rng(5); W, H = 1200, 840; Z = np.zeros((H, W), np.float32); E = np.zeros((H, W), np.float32); S = np.zeros((H, W), np.float32)
def noise(c, a): return cv2.resize(r.normal(0, 1, (H//c+3, W//c+3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)*a
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
for n, amp, edge in ((70, 1.0, 1.0), (260, .62, .6), (900, .34, .3)):
    p = r.random((n, 2))*[W+300, H+300]; sd = cv2.Subdiv2D((0, 0, W+400, H+400)); [sd.insert((float(a), float(b))) for a, b in p]
    f = np.zeros((H+300, W+300), np.float32); e = np.zeros_like(f)
    for t in sd.getTriangleList():
        q = np.round(t.reshape(3, 2)*16).astype(np.int32); v = float(np.clip(r.normal(0, 1), -2, 2)); cv2.fillPoly(f, [q], v, cv2.LINE_AA, 4)
        for k in range(3):
            if r.random() < .45: cv2.line(e, tuple(map(int, q[k])), tuple(map(int, q[(k+1) % 3])), float(r.choice([-1, 1])), 1 if edge < 1 else 2, cv2.LINE_AA, 4)
    # انحناء خفيف حتى لا تبقى الحواف مستقيمة تمامًا
    mx, my = xx+150+noise(70, 11)+noise(26, 3), yy+150+noise(70, 11)+noise(26, 3)
    S += cv2.remap(f, mx, my, cv2.INTER_LINEAR)*amp; E += cv2.remap(cv2.GaussianBlur(e, (0, 0), .8), mx, my, cv2.INTER_LINEAR)*edge
S = .62*cv2.GaussianBlur(S, (0, 0), 1.6)+.38*cv2.GaussianBlur(S, (0, 0), 14)
L = np.tanh(S/S.std()*.55)*.5+np.tanh(E)*.42+noise(240, .16)+r.normal(0, .04, (H, W)).astype(np.float32)
I = np.clip(np.array([60, 138, 40], np.float32)*(1+.30*L[..., None]), 0, 255).astype(np.uint8)
cv2.imwrite(str(pathlib.Path(__file__).resolve().parents[1]/'img/paper-green.webp'), I, [cv2.IMWRITE_WEBP_QUALITY, 60]); cv2.imwrite('/tmp/paper.png', I)
