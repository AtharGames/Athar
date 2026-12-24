# مؤثرات «أعلام الدول»: قصّ ومزج لتسجيلات حقيقية CC0 فقط، بلا توليد ولا موسيقى ولا آلات (المصادر في MANIFEST.md)
# التشغيل: python3 make.py <مجلد sounds/library من مهارة khaam-motion-sounds>   (يحتاج ffmpeg)
import pathlib, re, subprocess, sys
LIB, HERE = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent
R = lambda k: f'asetrate=48000*{k},aresample=48000'
JOBS = {
    # رفرفة علم: قماش ثقيل يتموّج سريعًا مع خفقة هواء
    'flap': (['cloth-rustle', 'wings-fly-away'],
             f'[0]aresample=48000,{R(1.3)},highpass=140,tremolo=f=8.5:d=0.75,volume=1.3[a];[1]aresample=48000,atrim=0.2:1.5,asetpts=N/SR/TB,{R(0.62)},lowpass=1500,highpass=90,volume=0.55[b];[a][b]amix=2:normalize=0:duration=shortest,atrim=0:1.15,afade=t=in:d=0.03,afade=t=out:st=0.7:d=0.45'),
    # حبل السارية ينسحب على البكرة
    'rope': (['cord-pull', 'cord-pull', 'tin-set-down'],
             f'[0]aresample=48000[a];[1]aresample=48000,{R(1.18)},adelay=330:all=1,volume=0.8[b];[2]aresample=48000,{R(1.9)},adelay=640:all=1,highpass=900,volume=0.22[c];[a][b][c]amix=3:normalize=0,atrim=0:0.95,afade=t=out:st=0.7:d=0.25'),
    # القماش ينطوي بهدوء
    'fold': (['cloth-rustle'], f'[0]aresample=48000,{R(0.86)},lowpass=5200,atrim=0.1:1.25,asetpts=N/SR/TB,afade=t=in:d=0.08,afade=t=out:st=0.75:d=0.4'),
}
for name, (files, chain) in JOBS.items():
    src = [x for f in files for x in ('-i', str(LIB / (f + '.flac')))]
    # علوّ واحد لكل الملفات: أعلى نقطة عند −٢ ديسيبل (المقاطع أقصر من أن يقيسها loudnorm)
    probe = subprocess.run(['ffmpeg', '-hide_banner', *src, '-filter_complex', chain + ',volumedetect[o]', '-map', '[o]', '-ac', '1', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
    gain = -2 - float(re.search(r'max_volume: (-?[\d.]+)', probe).group(1))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *src, '-filter_complex', chain + f',volume={gain}dB,aresample=44100[o]', '-map', '[o]', '-ac', '1', '-b:a', '80k', str(HERE / (name + '.mp3'))], check=True)
    print(name, (HERE / (name + '.mp3')).stat().st_size // 1024, 'KB')
