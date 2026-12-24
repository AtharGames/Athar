"""صوت شاشة البداية (3.6 ثانية): python3 assets/splash/make-sound.py <مجلد أصوات خام>
يركّب splash.mp3 على توقيت الحركة في assets/athar-splash.css: انزلاق الورق، انبثاق الابتسامة، سقوط النقاط الثلاث وارتطامها،
كتابة الاسم، ثم الخط المضيء، ثم انتقال الشعار إلى الصفحة. المصادر والتراخيص في MANIFEST.md. يحتاج: pip install numpy scipy وffmpeg."""
import subprocess, sys, pathlib, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
SR = 48000; LIB = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).parent; N = int(SR * 3.6); M = np.zeros((N, 2)); rng = np.random.default_rng(8)
def rd(f, a=0, b=None, rate=1.0):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(LIB / f'{f}.flac'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    x = x[int(a * SR): int(b * SR) if b else None]
    return x if rate == 1 else np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def flt(x, lo=None, hi=None):
    if lo: x = sosfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
def fade(x, a=.004, b=.03): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def put(x, t, db, pan=0.0, peak=True): # db: مستوى الذروة
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20); i = int(t * SR); x = x[:max(0, N - i)]; g = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for c in (0, 1): M[i:i + len(x), c] += x * g[c] * 1.414
def bubble(f0, f1, d=.085): # فقاعة تنبثق: نغمة قصيرة جدًا تصعد وتنطفئ
    t = np.arange(int(d * SR)) / SR; f = f0 + (f1 - f0) * (t / d) ** .6; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .002) * np.exp(-t / (d * .30))
def fall(d=.21, f0=4600, f1=800): # هواء يهبط مع القطعة ويشتد قبل الارتطام
    n = int(d * SR); w = rng.normal(size=n + 2048); y = np.zeros(n); H = 512; win = np.hanning(1024)
    for i in range(0, n - 1, H // 2):
        u = i / n; fc = f0 * (f1 / f0) ** u; s = np.fft.rfft(w[i:i + 1024] * win); fr = np.fft.rfftfreq(1024, 1 / SR); s *= np.exp(-(np.log2(np.maximum(fr, 20) / fc) / .55) ** 2); k = np.fft.irfft(s) * win; e = min(n, i + 1024); y[i:e] += k[:e - i]
    return fade(y * np.linspace(.08, 1, n) ** 1.6, .02, .012)
def land(t, pan, f, db): # ارتطام ورقة: نقرة ورق، وجسم، وفقاعة
    put(flt(rd('library/sticker-press', .012, .16, 1.25), 180), t, db, pan); put(flt(rd('library/cardboard-tap-1', .008, .2, 2.4), 200), t, db - 5, pan); put(bubble(f, f * 1.75), t + .004, db - 5, pan)
    put(flt(rd('library/sticker-press', .012, .12, 1.6), 300), t + .235, db - 13, pan) # ارتداد صغير
# 0.00 الورق ينزلق من أعلى وأسفل
put(fade(rd('library/paper-slide', .06, .5)), 0.0, -9, -.25); put(fade(rd('library/page-flip', .02, .5, .82)), .05, -13, .3); put(flt(rd('motion/whoosh-1', 0, .5), 250), 0.0, -15)
# 0.10 الابتسامة تنبثق
put(bubble(240, 760, .16), .13, -8); put(flt(rd('motion/swish-1'), 300), .08, -14)
# 0.40 النقاط: يسار، يمين، ثم الوسط
for t0, pan, f, db in ((.40, -.45, 430, -3.5), (.58, .45, 505, -3), (.76, 0, 350, -1.5)): put(fall(), t0 + .11, -16, pan); land(t0 + .325, pan, f, db)
# 1.05 كتابة الاسم من اليمين إلى اليسار
w = flt(rd('library/pen-signature', .30, .92), 260); put(fade(w, .03, .06), 1.12, -9, .15); put(fade(flt(rd('library/pencil-strokes', .02, .62), 700), .03, .05), 1.09, -13, -.1); put(flt(rd('motion/swish-2', 0, .5), 350), 1.12, -17, .3)
# 1.60 الخط المضيء: جرّة قلم واحدة ثم بريق خافت
put(fade(flt(rd('library/pen-underline', 1.17, 1.60, 1.0), 260), .02, .10), 1.59, -7); put(fade(flt(rd('motion/shimmer-1', .16, .85), 1800), .04, .25), 1.70, -16)
# 2.82 الشعار ينتقل إلى الصفحة ثم يستقر
put(flt(rd('motion/whoosh-2', 0, .62), 220), 2.84, -8); put(flt(rd('motion/swish-1'), 300), 3.02, -15); put(bubble(300, 620, .10), 3.40, -11); put(flt(rd('library/sticker-press', .012, .16), 180), 3.40, -10)
M = np.stack([flt(M[:, c], 90, 13000) for c in (0, 1)], 1); M = np.tanh(M * 1.25) / np.tanh(1.25); M *= 10 ** (-1.5 / 20) / np.abs(M).max(); M[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '96k', str(OUT / 'splash.mp3')], input=M.astype(np.float32).tobytes(), check=True)
np.save('/tmp/splash.npy', M); print((OUT / 'splash.mp3').stat().st_size // 1024, 'KB')
