"""نُقرة | ضغط أبطأ وأصغر لملفات .nq (الصيغة نفسها، ويفكه المتصفح كما هو): python3 studio/zop.py worlds/<عالم> …
يحتاج pip install zopfli. يوفّر نحو ٧٪ في دقيقة لكل عالم"""
import sys, zlib, pathlib, concurrent.futures as cf
def one(p):
    import zopfli.zlib as Z
    b = p.read_bytes()
    if b[:4] != b'NZ01': return len(b), len(b)
    z = b[:8] + Z.compress(zlib.decompress(b[8:]), numiterations=5)
    if len(z) < len(b): p.write_bytes(z)
    return len(b), min(len(b), len(z))
def squeeze(d):
    with cf.ProcessPoolExecutor(2) as ex: R = list(ex.map(one, sorted(pathlib.Path(d).glob('*.nq'), key=lambda p: -p.stat().st_size)))
    return sum(r[0] for r in R), sum(r[1] for r in R)
if __name__ == '__main__':
    for d in sys.argv[1:]: a, b = squeeze(d); print(d, a // 1024, '←', b // 1024, 'ك.ب')
