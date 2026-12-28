"""نُقرة | يبني أصوات اللعب من تسجيلات حقيقية برخصة CC0 (studio/sound): ضرب كرة قولف، وسقوطها في الحفرة، وخزف، وخشب، وصفيح.
python3 nuqra/sounds/make.py          يصنع الملفات، ثم يطبع قياس كل صوت كما يخرج من سماعة جوال (لا تسمع ما دون 350 هرتز تقريبًا)
لماذا هكذا: قسنا تسجيلات قولف حقيقية وأصوات ثلاث ألعاب مفتوحة المصدر، فوجدنا الضربة تخمد في 20 مث، ونصف طاقتها فوق 1500 هرتز،
وسقوط الكرة 13 طقّة متناقصة في 1.3 ثانية. وكانت أصواتنا الأولى منخفضة (90٪ تحت 250 هرتز) فتضيع في الجوال."""
import subprocess, numpy as np, pathlib
H = pathlib.Path(__file__).resolve().parent; SRC = H.parent / 'studio/sound'; SR = 32000; rnd = np.random.default_rng(7)
def load(n): # علامة # في آخر الاسم: التسجيل كما هو بلا قصّ أوله
    f = next(SRC.glob(n.rstrip('#') + '.*')); a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    if n[-1] == '#': return a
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
def hitat(n, T=.45): x = load(n); return cut(x[:int(T * SR)], 9, min(.12, T * .4)) # من لحظة الصدمة
def arrow(a, b): x = load('arrow-1#'); return cut(x[int(a * SR):int(b * SR)] / np.abs(x[int(a * SR):int(b * SR)]).max(), 9, .03) # إطلاقة من تسجيل القوس الحقيقي
# الإطلاق: ست طبخات من تسجيلات حقيقية [(التسجيل، سرعته، تأخيره، قوته)]. اختيرت بنموذج تعرّف على الأصوات (YAMNet) يسمعها قوسًا أو نبيطة لا زجاجًا ولا آلة
LAUNCH = {1: [('A', 1.069, 0, 1), ('impactPunch_heavy_000', .73, 0, .708), ('cloth3', 1.285, 0, .938)], 2: [('A', .757, 0, 1), ('impactPunch_medium_002', 1.062, 0, .896), ('cloth2', 1.004, 0, .918)], 3: [('B', .717, 0, 1), ('impactPunch_medium_002', 1.188, .02, .907), ('whip-1', 1.24, .01, .631)],
    4: [('card-shove-1', 1.052, 0, 1), ('slap-1', 1.345, .01, .883), ('cloth3', 1.233, 0, .98)], 5: [('card-shove-4', 1.211, 0, 1), ('impactPunch_medium_000', 1.115, .004, .888), ('handleSmallLeather2', 1.133, .01, .905)], 6: [('whip-1', 1.271, 0, 1), ('pop-4', .895, 0, .959), ('cloth3', .931, .01, .923)]}
def launch(k): return mix(.42, *[(t, band(rate(arrow(.533, .662) if n == 'A' else arrow(1.110, 1.206) if n == 'B' else hitat(n), v), 110, 12000), g) for n, v, t, g in LAUNCH[k]])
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
    for i in range(2): # حواجز الساحات: التبن كتمة وخشخشة، والكفر مطاط يرتد
        SO, PN, CL = load(f'impactSoft_medium_00{2 * i}'), load(f'impactPunch_medium_00{2 * i}'), load(f'cloth{i + 2}')
        save(f'tibn{i}', mix(.28, (0, rate(SO, 1.1 - .08 * i), 1), (0, band(rate(PN, .95), 120, 5200), .8), (.006, band(rate(CL, 1.3), 900, 9500), .5))); save(f'kafar{i}', mix(.32, (0, rate(TN[i], .8 + .06 * i), 1), (0, rate(PN, 1.28), .85), (.002, PL[i], .22)))
    for i, k in enumerate((1.42, 1.55, 1.34)): save(f'clack{i}', mix(.16, (0, rate(GH[i], k), 1), (0, rate(PO, k * .82), .75), (0, rate(D, 1.15), .3))) # كرة بكرة
    CU, WB = cut(load('cup-set-down'), .16, .06), cut(load('impactWood_light_001'), .16, .06); L_, t_, d_, v_ = [], 0., .158, 1. # الكرة تتقافز داخل الكأس: ثماني طقّات تتقارب وتخفت. النموذج السامع كان يسمع الخليط السابق ضفدعًا، ويسمع هذا طرقًا وتقافزًا
    for i in range(8): L_.append((t_, rate(WB if i % 2 else CU, (1.47 if i % 2 else 1.07) * (1 + .03 * i)), v_)); t_ += d_; d_ *= .74; v_ *= .74
    save('hole', mix(1.1, *L_), -11.5, kb=96)
    A = load('applause-1'); a = A[int(1.2 * SR):int(4.1 * SR)].copy(); f = int(.18 * SR); a[:f] *= np.linspace(0, 1, f); save('claps', cut(a, 2.9, 1.7), -16, kb=64)
    B = load('celebration-applause-big'); save('cheer', mix(3.6, (0, load('celebration-popper'), .55), (.08, cut(B, 3.5, 1.6), 1)), -14, kb=72)
    save('shot', launch(5), -13) # نبيطة قوية. غيّر الرقم لاختيار غيرها، وكلها مسموعة في studio/sound/launch
    C_ = load('cord-pull'); save('cord0', band(rate(C_, .86), 200, 9000), -21); save('cord1', band(rate(C_, 1), 200, 9000), -21); save('skin0', band(rate(hitat('handleSmallLeather', .34), .9), 160, 8000), -21); save('skin1', band(rate(hitat('handleSmallLeather2', .25), .95), 160, 8000), -21)
    for n, a in OUT:
        s = np.abs(np.fft.rfft(a[:int(.09 * SR)], 16384)) ** 2; f = np.fft.rfftfreq(16384, 1 / SR); print(f'{n:8s} مدة {len(a) / SR:.2f}  للجوال {loud(phone(a)):6.1f}  منخفض {s[f < 250].sum() / s.sum() * 100:3.0f}٪ وسط {s[(f >= 250) & (f < 1500)].sum() / s.sum() * 100:3.0f}٪ عالٍ {s[f >= 1500].sum() / s.sum() * 100:3.0f}٪')
