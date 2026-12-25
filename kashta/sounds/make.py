# مؤثرات «كشتة القروم»: قصّ ومزج لتسجيلات حقيقية CC0 فقط، بلا توليد ولا موسيقى ولا آلات (المصادر في MANIFEST.md)
# التشغيل: python3 make.py <مجلد sounds/library من مهارة khaam-motion-sounds> <مجلد التسجيلات المنزّلة>   (يحتاج ffmpeg)
import pathlib, re, subprocess, sys
LIB, SRC, HERE = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(__file__).resolve().parent
R = lambda k: f'asetrate=48000*{k},aresample=48000'
cut = lambda a, b: f'aresample=48000,atrim={a}:{b},asetpts=N/SR/TB'
JOBS = {
    # بوري شاص أبو صالح: ضغطة قصيرة ثم أطول
    'horn': (['2-54086-A-43.wav'], f'[0]{cut(0, 1.95)},lowpass=5200,afade=t=out:st=1.7:d=0.25'),
    'truck': (['3-128160-A-44.wav'], f'[0]{cut(0.4, 3.4)},highpass=45,afade=t=in:d=0.5,afade=t=out:st=2.1:d=0.9'),
    'sheep': (['2-182508-A-8.wav'], f'[0]{cut(2.35, 3.45)},highpass=160,afade=t=in:d=0.03,afade=t=out:st=0.85:d=0.25'),
    'goat': (['581240_2247456.mp3'], f'[0]{cut(0.36, 1.25)},highpass=140,afade=t=in:d=0.02,afade=t=out:st=0.7:d=0.19'),
    # خف البعير على الرمل: أثقل وأبطأ من خطوة الرجال
    'camel': (['footsteps-sand.flac'], f'[0]aresample=48000,{R(0.7)},atrim=0:2.1,lowpass=2600,bass=g=5:f=110,afade=t=out:st=1.6:d=0.5'),
    'step': (['footsteps-sand.flac'], '[0]aresample=48000,atrim=0:1.5,afade=t=out:st=1.15:d=0.35'),
    # الغرض يطيح على الرمل
    'drop': (['shovel-sand.flac', 'cardboard-tap-2.flac'], f'[0]aresample=48000,{R(0.8)},lowpass=4200[a];[1]aresample=48000,{R(0.62)},lowpass=900,volume=0.9[b];[a][b]amix=2:normalize=0,atrim=0:0.75,afade=t=out:st=0.45:d=0.3'),
    'coins': (['362759_1431924.mp3'], f'[0]{cut(0.16, 0.92)},highpass=300,afade=t=out:st=0.5:d=0.26'),
    'fire': (['4-181563-A-12.wav'], f'[0]{cut(0.5, 3.3)},highpass=120,afade=t=in:d=0.25,afade=t=out:st=1.9:d=0.9'),
}
for name, (files, chain) in JOBS.items():
    src = [x for f in files for x in ('-i', str((LIB if f.endswith('.flac') else SRC) / f))]
    # علوّ واحد لكل الملفات: أعلى نقطة عند −٢ ديسيبل
    probe = subprocess.run(['ffmpeg', '-hide_banner', *src, '-filter_complex', chain + ',volumedetect[o]', '-map', '[o]', '-ac', '1', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
    gain = -2 - float(re.search(r'max_volume: (-?[\d.]+)', probe).group(1))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *src, '-filter_complex', chain + f',volume={gain}dB,aresample=44100[o]', '-map', '[o]', '-ac', '1', '-b:a', '80k', str(HERE / (name + '.mp3'))], check=True)
    print(name, (HERE / (name + '.mp3')).stat().st_size // 1024, 'KB')
