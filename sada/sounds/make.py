"""يولّد أصوات «صدى»: python3 make.py <مجلد sounds/library من khaam-motion-sounds>
كلها مؤثرات: هواء مفلتر واصطدام حجارة وتسجيلات CC0. لا نغمات ولا آلات ولا موسيقى."""
import pathlib, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
SR = 44100; OUT = pathlib.Path(__file__).parent; LIB = pathlib.Path(sys.argv[1]); R = np.random.default_rng(12)
t = lambda d: np.arange(int(SR * d)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def rec(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(LIB / f'{n}.flac'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float)
def put(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * g
def save(n, x, peak=.8, rate='64k'):
    x = x / np.abs(x).max() * peak; f = int(.004 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 4:] *= np.linspace(1, 0, f * 4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, str(OUT / f'{n}.mp3')], input=x.astype('f4').tobytes(), check=True)

# نداء من الهواء: نَفَس يمر بشكل الفم «هوو»، بلا طبقة صوتية (لا نغمة)
def breath(d, f=((520, .9), (980, .7), (2400, .25)), bend=1.12):
    T = t(d); n = R.standard_normal(len(T)); y = np.zeros(len(T))
    for c, g in f:
        k = 24; hop = len(T) // k + 1
        for j in range(k):   # الشكل ينفتح قليلًا مع الوقت
            a, b = j * hop, min((j + 2) * hop, len(T)); w = np.hanning(max(b - a, 2))[:b - a]; cc = c * (1 + (bend - 1) * j / k)
            y[a:b] += bp(n[a:b], cc * .82, cc * 1.2) * g * w
    e = np.minimum(T / .05, 1) * np.exp(-np.maximum(T - .12, 0) * 7); return y * e
def valley(x, taps, total):
    out = np.zeros(int(SR * total)); put(out, x, 0)
    for at, g, cut in taps: put(out, lp(x, cut, 1), at, g)
    return out
b = breath(.55)
save('call', valley(b, [(.19, .22, 1500)], 1.0), .62)
b2 = b[:int(.3 * SR)] * np.exp(-np.maximum(t(.55)[:int(.3 * SR)] - .09, 0) * 16)   # نَفَس أقصر حتى يتميز كل تكرار
save('echo', valley(lp(b2, 2600, 1), [(.23, .58, 1700), (.48, .34, 1150), (.76, .18, 850), (1.06, .08, 650)], 1.8), .62)
save('fade', valley(lp(b, 900, 1), [(.24, .35, 600), (.5, .12, 420)], 1.3), .3)

# حجر: اصطدام قصير بأنماط اهتزاز غير متناسقة (تصمت خلال أجزاء من الثانية)
def stone(size=1.0, bright=1.0):
    T = t(.16 * size + .05); y = np.zeros(len(T))
    for f in (430, 710, 1180, 1870, 2950):
        fr = f / size * R.uniform(.9, 1.1); y += np.sin(2 * np.pi * fr * T + R.uniform(0, 6)) * np.exp(-T * R.uniform(75, 130) / size) * (900 / fr) ** (.6 / bright)
    y += bp(R.standard_normal(len(T)), 500, 5200) * np.exp(-T * 150) * 1.6 + lp(R.standard_normal(len(T)), 190) * np.exp(-T * 38) * 3.2 * size
    return y
gravel = rec('shovel-sand'); step = rec('footsteps-sand'); scrape = rec('paper-slide')
buf = np.zeros(int(SR * 1.5)); at, gap = .0, .026
while at < .78:
    put(buf, stone(R.uniform(.5, .95)), at, R.uniform(.35, .8) * (.5 + at)); at += gap * R.uniform(.7, 1.4); gap *= 1.07
put(buf, bp(R.standard_normal(int(SR * .85)), 300, 1500) * np.sin(np.pi * np.linspace(0, 1, int(SR * .85))) ** .7, 0, .35); put(buf, gravel, .05, 2.2)
for k, (a, g) in enumerate(((.80, 1.7), (.97, .8), (1.08, .42), (1.15, .22))): put(buf, stone(1.7 - k * .25), a, g)
save('stone', buf, .82)
# لوح صخري ينقلب: احتكاك ثم استقرار
T = t(.42); sc = bp(R.standard_normal(len(T)), 260, 1500) * (.45 + .55 * np.abs(lp(R.standard_normal(len(T)), 38)) / .04).clip(0, 1.6) * np.sin(np.pi * np.linspace(0, 1, len(T))) ** .8
buf = np.zeros(int(SR * .8)); put(buf, sc, 0, .8); put(buf, gravel, 0, 1.1); put(buf, stone(1.35), .37, 1.5); put(buf, stone(.7), .44, .35); save('slab', buf, .72)
save('pebble', np.concatenate([stone(.55), np.zeros(900)]), .5)
buf = np.zeros(int(SR * .5)); put(buf, stone(1.2), 0, 1.3); put(buf, stone(.9), .07, .7); save('knock', valley(buf, [(.21, .25, 1400), (.44, .1, 900)], 1.0), .8)
# حفر سريع: إزميل على صخر (عنوان الجولة)
buf = np.zeros(int(SR * .9))
for k in range(4): put(buf, stone(.6, 1.4), .02 + k * .15 + R.uniform(0, .02), .7 + .1 * k)
save('chisel', valley(buf, [(.23, .2, 1500)], 1.2), .55)
# ريح خفيفة تتكرر بلا فاصل
D, X = 16, 3; T = t(D + X); n = R.standard_normal(len(T)); slow = lambda f, p: .5 + .5 * np.sin(2 * np.pi * f * T + p)
w = bp(n, 160, 420, 1) * (.35 + .65 * slow(1 / 7.3, 1)) + bp(R.standard_normal(len(T)), 420, 1000, 1) * .5 * slow(1 / 5.1, 2.4) ** 2 + bp(R.standard_normal(len(T)), 1100, 2300, 1) * .12 * slow(1 / 9.7, .6) ** 3
c = X * SR; f = np.linspace(0, 1, c); loop = w[:D * SR].copy(); loop[:c] = w[:c] * np.sqrt(f) + w[D * SR:D * SR + c] * np.sqrt(1 - f)
x = loop / np.abs(loop).max() * .5
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '48k', str(OUT / 'wind.mp3')], input=x.astype('f4').tobytes(), check=True)
# تصفيق قصير لنهاية الجولة: من مقطع إعلان الفائز الموجود في المستودع
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '1.6', '-t', '2.2', '-i', str(OUT / '../../assets/sounds/winner-cheer.mp3'), '-ac', '1', '-af', 'afade=t=in:d=0.12,afade=t=out:st=1.3:d=0.9,volume=0.8', '-b:a', '64k', str(OUT / 'claps.mp3')], check=True)
