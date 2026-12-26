# نقش الأسطح: تضاريس من خامات Poly Haven (رخصة CC0، بلا اشتراط ذكر المصدر) تصير نقشًا كرتونيًا من ثلاث درجات
#   python3 khabsa/kits/naqsh.py [مجلد التنزيل]     يحتاج opencv-python. الناتج img/naqsh.webp يقرؤه world3d.js
#   الصورة شريط رمادي من مربعات متكررة SZ×SZ من أعلى لأسفل بترتيب LAYERS. 128 = بلا أثر، وأغمق ظل، وأفتح ضوء.
#   نأخذ اتجاهات السطح فقط (خريطة nor_gl) ونضيئها من جهة شمس اللعبة، فلا تدخل ألوان الصورة ولا واقعيتها، واللون يبقى من لوحة اللعبة.
import cv2, json, hashlib, os, sys, urllib.request
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); TMP = sys.argv[1] if len(sys.argv) > 1 else '/tmp/naqsh'; os.makedirs(TMP, exist_ok=True); SZ = 384; OUT = D + '/../img/naqsh.webp'
# الاسم في الموقع، تنعيم قبل التدريج، بداية النقش ونهايته (بوحدة الانحراف المعياري)
LAYERS = [('aerial_grass_rock', 2.6, .35, 1.5), ('aerial_beach_01', 4.2, .7, 1.9), ('coast_sand_01', 2.6, .5, 2.2), ('snow_02', 4., .5, 2.4), ('pavement_02', 1.6, .8, 2.6), ('plastered_stone_wall', 3.4, .45, 1.8), ('cliff_side', 2.4, .35, 1.7)]
UA = {'User-Agent': 'AtharGames-khabsa/1.0 (athar-games.com)'}; get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
def normal(n):
    p = f'{TMP}/{n}_nor_gl.jpg'
    if not os.path.exists(p):
        f = json.loads(get('https://api.polyhaven.com/files/' + n))['nor_gl']['1k']['jpg']; b = get(f['url']); assert hashlib.md5(b).hexdigest() == f['md5'], n; open(p, 'wb').write(b)
    return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB).astype(np.float32) / 127.5 - 1
out = []
for i, (n, s, lo, hi) in enumerate(LAYERS):
    L = np.array([-.55, .5 if i > 4 else -.5, .67], np.float32); L /= np.linalg.norm(L)   # الأرض: الشمس من أسفل يسار الصورة (−x، +z). الجدار: من أعلى اليسار
    h = (normal(n) * L).sum(2); w = 64; h = np.pad(h, w, mode='wrap'); h = cv2.GaussianBlur(h, (0, 0), s) - cv2.GaussianBlur(h, (0, 0), 60); h = h[w:-w, w:-w]; h = cv2.resize(h, (SZ, SZ), interpolation=cv2.INTER_AREA); h = (h - np.median(h)) / h.std()
    k = np.clip((np.abs(h) - lo) / (hi - lo), 0, 1); k = k * k * (3 - 2 * k); out.append(np.clip(128 + np.sign(h) * k * 120, 0, 255).astype(np.uint8))
cv2.imwrite(OUT, np.vstack(out), [cv2.IMWRITE_WEBP_QUALITY, 62]); print('naqsh.webp', os.path.getsize(OUT) // 1024, 'KB', len(out), 'طبقات')
if os.environ.get('SHOW'): cv2.imwrite(os.environ['SHOW'], np.hstack([cv2.imread(OUT, 0)[i * SZ:(i + 1) * SZ] for i in range(len(out))]))
