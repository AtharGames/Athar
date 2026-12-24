"""صوت شاشة البداية (3.6 ثانية): python3 assets/splash/make-sound.py <مجلد SFX Kit> <مجلد أصوات خام>
يركّب splash.mp3 من تسجيلات جاهزة فقط (لا صوت مولّد هنا) على توقيت الحركة في assets/athar-splash.css.
المصادر والتراخيص في MANIFEST.md. يحتاج: pip install numpy scipy وffmpeg."""
import json, subprocess, sys, pathlib, numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; KIT, LIB = map(pathlib.Path, sys.argv[1:3]); OUT = pathlib.Path(__file__).parent; N = int(SR * 3.6); M = np.zeros((N, 2))
K = {x['id']: x for x in json.loads((KIT / 'sounds.json').read_text())['sounds']}
def rd(n, a=0, b=None, rate=1.0): # اسم من SFX Kit، أو «library/…» من مكتبة خام
    f = LIB / f'{n}.flac' if '/' in n else KIT / K[n]['file']
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)[int(a * SR): int(b * SR) if b else None]
    return x if rate == 1 else np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def put(n, t, db, pan=0.0, a=0, b=None, rate=1.0, at=None, lo=110): # t: لحظة نقطة التزامن (at) على الخط الزمني، وdb مستوى الذروة
    x = sosfilt(butter(2, lo, 'high', fs=SR, output='sos'), rd(n, a, b, rate)); k, m = int(.004 * SR), int(min(.05, len(x) / SR / 3) * SR); x[:k] *= np.linspace(0, 1, k); x[-m:] *= np.linspace(1, 0, m)
    at = (K[n]['sync']['at'] if '/' not in n else 0) / rate if at is None else at; i = int((t - at) * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x / np.abs(x).max() * 10 ** (db / 20); x = x[:N - i]
    for c, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))): M[i:i + len(x), c] += x * g * 1.414
# الورق ينزلق من أعلى وأسفل
put('foley-paper-slide', 0, -13, -.3); put('library/paper-slide', 0, -15, .3, .06); put('props-page-turn', 0, -17, 0, 0, .40)
# الابتسامة تنبثق
put('swish-soft', .10, -14); put('pop-large-in', .15, -5); put('pop-large-bubble', .16, -9)
# النقاط الثلاث: كل واحدة تهبط بهواء خفيف ثم ترتطم. يسار، يمين، ثم الوسط
for hit, pan, sw, pop, rate, db in ((.725, -.45, 'whoosh-fast-soft', 'pop-medium-in', 1.0, -2), (.905, .45, 'swish-soft', 'pop-medium-in', 1.12, -2), (1.085, 0, 'whoosh-fast-soft', 'pop-large-in', 1.0, -1)):
    put(sw, hit - .10, -15, pan); put(pop, hit, db, pan, rate=rate); put('impact-light-firm', hit, db - 2, pan, rate=rate); put('foley-card-touch', hit, db - 8, pan); put('impact-light-firm', hit + .235, db - 15, pan, rate=1.25)
# الاسم يُكتب بقلم من اليمين إلى اليسار
put('writing-marker-write', 1.10, -9, .2, .20, .74, at=0); put('library/pencil-strokes', 1.10, -15, -.2, .02, .56)
# الخط: جرّة قلم واحدة
put('writing-highlighter', 1.62, -12, .1); put('library/pen-underline', 1.64, -13, -.1, 1.17, 1.52, lo=260)
# الشعار ينتقل إلى الصفحة ثم يستقر
put('whoosh-medium-medium', 3.08, -9); put('pop-medium-in', 3.40, -8); put('foley-paper-touch', 3.40, -14)
M = np.tanh(M * 1.2) / np.tanh(1.2); M *= 10 ** (-1.5 / 20) / np.abs(M).max(); M[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '96k', str(OUT / 'splash.mp3')], input=M.astype(np.float32).tobytes(), check=True)
if len(sys.argv) > 3: np.save(sys.argv[3], M)
print((OUT / 'splash.mp3').stat().st_size // 1024, 'KB')
