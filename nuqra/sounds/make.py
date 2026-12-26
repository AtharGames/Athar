"""نُقرة | يبني أصوات اللعب من تسجيلات حقيقية برخصة CC0 (studio/sound): ضرب كرة قولف، وسقوطها في الحفرة، وخزف، وخشب، وصفيح.
python3 nuqra/sounds/make.py          يصنع الملفات، ثم يطبع قياس كل صوت كما يخرج من سماعة جوال (لا تسمع ما دون 350 هرتز تقريبًا)
لماذا هكذا: قسنا تسجيلات قولف حقيقية وأصوات ثلاث ألعاب مفتوحة المصدر، فوجدنا الضربة تخمد في 20 مث، ونصف طاقتها فوق 1500 هرتز،
وسقوط الكرة 13 طقّة متناقصة في 1.3 ثانية. وكانت أصواتنا الأولى منخفضة (90٪ تحت 250 هرتز) فتضيع في الجوال."""
import subprocess, numpy as np, pathlib
H = pathlib.Path(__file__).resolve().parent; SRC = H.parent / 'studio/sound'; SR = 32000; rnd = np.random.default_rng(7)
def load(n):
    f = next(SRC.glob(n + '.*')); a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    e = np.abs(a) > np.abs(a).max() * .06; i = max(0, int(e.argmax()) - 24); return a[i:] / np.abs(a).max() # من أول لحظة للصوت
def rate(a, k): i = np.arange(0, len(a) - 1, k); return np.interp(i, np.arange(len(a)), a)
def band(a, lo=0, hi=1e9, n=2): f = np.fft.rfftfreq(len(a) + 2048, 1 / SR); g = 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** (2 * n)) / np.sqrt(1 + (f / hi) ** (2 * n)); return np.fft.irfft(np.fft.rfft(a, len(a) + 2048) * g)[:len(a)]
def cut(a, t, f=.03): n = min(len(a), int(t * SR)); a = a[:n].copy(); q = min(n, int(f * SR)); a[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 2; return a
def mix(T, *L):
    o = np.zeros(int(T * SR))
    for t, a, g in L: i = int(t * SR); m = min(len(a), len(o) - i); o[i:i + m] += a[:m] * g
    return cut(o, T, .02)
def loud(a, w=.05): n = int(w * SR); e = np.convolve(a * a, np.ones(n) / n, 'full'); return 10 * np.log10(e.max() + 1e-12)
phone = lambda a: band(a, 350, 14000)
def save(n, a, L=-14, top=.95, kb=80): # يوحّد علوّه كما يسمعه الجوال، ثم حدّ ناعم للقمم
    a = a * 10 ** ((L - loud(phone(a))) / 20); p = np.abs(a); a = np.where(p > .7, np.sign(a) * (.7 + (top - .7) * np.tanh((p - .7) / (top - .7))), a)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', f'{kb}k', str(H / f'{n}.mp3')], input=a.astype(np.float32).tobytes(), check=True); OUT.append((n, a)); return a
OUT = []
def glide(T, P, seed): # تدحرج: همس ناعم متصل بلا طقّات ولا نبض، في حلقة بلا قطع. P: [(تردد الذروة، عرضها، قوتها)]
    r = np.random.default_rng(seed); n = int(T * SR); f = np.fft.rfftfreq(n, 1 / SR); g = sum(k * np.exp(-.5 * (np.log2(np.maximum(f, 1) / c) / w) ** 2) for c, w, k in P); a = np.fft.irfft(g * np.exp(2j * np.pi * r.random(len(f))), n)
    for _ in range(3): m = int(.03 * SR); e = np.sqrt(np.fft.irfft(np.fft.rfft(a * a) * np.fft.rfft(np.r_[np.ones(m) / m, np.zeros(n - m)]), n).clip(1e-12)); a = a / np.roll(e, -m // 2) # علوّ ثابت: لا يعلو ويهبط
    return np.r_[a, a[:int(.4 * SR)]] # يعيد أوله في آخره: اللعبة تكرر 3.2 ث من داخله، فلا يُسمع فراغ ترميز mp3
if __name__ == '__main__':
    P, D, C, PO = band(load('golf-putt'), 210), band(load('golf-click'), 900, 9500), load('golf-cup'), cut(load('porcelain-1'), .095)
    GH = [band(load(f'impactGlass_heavy_00{i}'), 330, n=3) for i in range(4)]; GL = [load(f'impactGlass_light_00{i}') for i in range(4)]; GE = [band(load(f'impactGeneric_light_00{i}'), 240) for i in range(4)]; WL = [band(load(f'impactWood_light_00{i}'), 170) for i in range(4)]; WM = [band(load(f'impactWood_medium_00{i}'), 150) for i in range(4)]; TN = [band(load(f'impactTin_medium_00{i}'), 260) for i in (0, 2)]; PL = [band(load(f'impactPlate_light_00{i}'), 220) for i in (0, 2)]; SF = [load(f'impactSoft_medium_00{i}') for i in (0, 2)]; FC = [band(load(f'footstep_concrete_00{i}'), 260) for i in (0, 2)]
    for i in range(2): # المضرب والكرة: خفيفة، ومتوسطة، وقوية
        k = 1 + .05 * (i - .5); save(f'hita{i}', mix(.2, (0, rate(P, k), 1), (0, rate(GE[i], k), .3), (.001, rate(D, 1.1), .12)))
        save(f'hitb{i}', mix(.24, (0, rate(P, k * .97), 1), (0, rate(GH[i], k * .92), .42), (.001, D, .42), (0, WM[i], .35))); save(f'hitc{i}', mix(.3, (0, rate(P, k * .93), 1), (0, rate(GH[i + 2], k * .84), .5), (.001, rate(D, .95), .95), (0, rate(WM[i + 1], .86), .8)))
    for i, k in enumerate((1, 1.07, .94, 1.13)): # حافة مزجّجة: طقّة خزف
        save(f'wall{i}', mix(.22, (0, rate(GH[i], k * .96), 1), (0, rate(PO, k * .92), .8), (0, rate(GL[i], k), .34), (0, GE[i], .22)))
        save(f'wood{i}', mix(.24, (0, rate(WL[i], k * 1.05), 1), (0, rate(WM[i], k), .85), (0, rate(GE[i], .8), .3), (0, rate(D, 1.2), .22)))
    for i in range(2): save(f'bump{i}', mix(.3, (0, rate(TN[i], 1.06 - .1 * i), 1), (0, PL[i], .55), (0, D, .16))); save(f'stone{i}', mix(.2, (0, rate(GE[i], .92), 1), (0, FC[i], .5), (0, rate(PO, .8), .22))); save(f'land{i}', mix(.16, (0, rate(GE[i + 2], .85), .9), (0, SF[i], .5)))
    for i, k in enumerate((1.42, 1.55, 1.34)): save(f'clack{i}', mix(.16, (0, rate(GH[i], k), 1), (0, rate(PO, k * .82), .75), (0, rate(D, 1.15), .3))) # كرة بكرة
    save('hole', mix(1.36, (0, C, 1.5), (0, rate(TN[0], .92), .3), (0, WM[1], .3), (.05, rate(TN[1], 1), .2), (.12, rate(TN[0], 1.08), .14), (.265, rate(TN[1], 1.12), .08)), -11.5, kb=96) # سقوط حقيقي في حفرة قولف مصغّر، ومعه جسم الكأس
    A = load('applause-1'); a = A[int(1.2 * SR):int(4.1 * SR)].copy(); f = int(.18 * SR); a[:f] *= np.linspace(0, 1, f); save('claps', cut(a, 2.9, 1.7), -16, kb=64)
    B = load('celebration-applause-big'); save('cheer', mix(3.6, (0, load('celebration-popper'), .55), (.08, cut(B, 3.5, 1.6), 1)), -14, kb=72); save('tick', cut(load('tick_002'), .06, .02), -18)
    save('rolla', glide(3.2, [(520, .95, 1), (1500, .8, .22)], 1), -27, kb=56); save('rollw', glide(3.2, [(300, .8, 1), (760, .7, .4)], 2), -26, kb=56)
    for n, a in OUT:
        s = np.abs(np.fft.rfft(a[:int(.09 * SR)], 16384)) ** 2; f = np.fft.rfftfreq(16384, 1 / SR); print(f'{n:8s} مدة {len(a) / SR:.2f}  للجوال {loud(phone(a)):6.1f}  منخفض {s[f < 250].sum() / s.sum() * 100:3.0f}٪ وسط {s[(f >= 250) & (f < 1500)].sum() / s.sum() * 100:3.0f}٪ عالٍ {s[f >= 1500].sum() / s.sum() * 100:3.0f}٪')
