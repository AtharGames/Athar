"""نُقرة | نقوش الأسطح: طبقات 512 متكررة، كل طبقة (إضاءة، ميل س، ميل ص). أصلها تضاريس وألوان من Poly Haven برخصة CC0 (المصادر في CREDITS.md).
لا تدخل ألوان الصور ولا واقعيتها: نأخذ النتوء والتباين فقط، واللون من look.json."""
import numpy as np, cv2, json, pathlib, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent; S = 512; TMP = pathlib.Path('/tmp/ph'); TMP.mkdir(exist_ok=True)
SRC = {'plaster': 'clay_plaster', 'wood': 'wood_planks_grey', 'straw': 'thatch_roof_angled', 'stone': 'cliff_side', 'leaf': 'leafy_grass'}
def get(asset, kind):
    f = TMP / f'{asset}_{kind}.jpg'
    if not f.exists():
        q = urllib.request.Request(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{asset}_{kind}_1k.jpg', headers={'User-Agent': 'nuqra-build'}); f.write_bytes(urllib.request.urlopen(q).read())
    return cv2.imread(str(f))
def tileblur(a, s): p = int(s * 3) + 1; b = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_WRAP); return cv2.GaussianBlur(b, (0, 0), s)[p:-p, p:-p]
def norm(a, k=2.6): a = a - tileblur(a, 60); a = a / (a.std() * k + 1e-6); return np.clip(a, -1, 1)
def slopes(h, k): dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; return np.clip(dx, -1, 1), np.clip(dy, -1, 1)
def layer(lum, h, k): dx, dy = slopes(h, k); return np.stack([lum, dx, dy], 2)
rng = np.random.default_rng(5); out = {}
# طين مصقول: نقط الحديد الدقيقة، وأثر أصابع الدولاب
f = rng.normal(size=(S, S)).astype(np.float32); soft = norm(tileblur(f, 14)); fine = norm(tileblur(f, 1.4)); sp = np.zeros((S, S), np.float32); pts = rng.integers(0, S, (420, 2)); rad = rng.gamma(2, .55, 420) + .5
for (x, y), r in zip(pts, rad):
    for ox in (-S, 0, S):
        for oy in (-S, 0, S): cv2.circle(sp, (int(x + ox), int(y + oy)), max(1, int(round(r))), float(min(1, .4 + r * .22)), -1, cv2.LINE_AA)
out['clay'] = layer(np.clip(soft * .35 + fine * .12 - tileblur(sp, .6) * .9, -1, 1), soft * .5 + fine * .25, 2.2)
for k, a in SRC.items():
    d = cv2.resize(cv2.cvtColor(get(a, 'diff'), cv2.COLOR_BGR2GRAY), (S, S), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; h = cv2.resize(cv2.cvtColor(get(a, 'disp'), cv2.COLOR_BGR2GRAY), (S, S), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    out[k] = layer(np.clip(norm(d) * .6 + norm(h) * .5, -1, 1), norm(h) * .6 + norm(d) * .15, 1.6)
order = json.loads((ROOT / 'look.json').read_text())['detail']; strip = np.concatenate([out[k] for k in order], 0); (ROOT / 'img').mkdir(exist_ok=True)
im = ((strip * .5 + .5) * 255 + .5).astype(np.uint8); cv2.imwrite(str(ROOT / 'img/detail.webp'), im[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, 58]); print((ROOT / 'img/detail.webp').stat().st_size // 1024, 'ك.ب', im.shape)
cv2.imwrite('/tmp/detail.png', np.concatenate([np.concatenate([cv2.cvtColor(((out[k][:, :, 0] * .5 + .5) * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR) for k in order[i:i + 3]], 1) for i in (0, 3)], 0)[::2, ::2])
