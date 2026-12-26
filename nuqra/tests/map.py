"""خريطة العالم من فوق: كل الحفر برحلاتها، وأين يتقاطع مساران بارتفاع متقارب
python3 nuqra/tests/map.py dilam [x0 y0 x1 y1]   ← /tmp/map_<عالم>.png"""
import json, subprocess, sys, pathlib, re, numpy as np, cv2
from shapely.geometry import Polygon
from shapely.ops import unary_union
HERE = pathlib.Path(__file__).resolve().parent; R = str(HERE.parent)
JS = '''const W=require('%s/js/worlds.js'),C=require('%s/js/course.js');console.log(JSON.stringify(W.get('%s').holes.map(h=>{const c=C.compile(h),a=(h.rot||0)/180*Math.PI,s=Math.sin(a),k=Math.cos(a),w=(p)=>[h.at[0]+p[0]*k-p[1]*s,h.at[1]+p[0]*s+p[1]*k,(p[2]||0)+(h.at[2]||0)];return{id:h.id,len:c.len,K:c.K,tee:w(c.tee),cup:w(c.cup),way:(c.way||[]).slice(0,1).map(L=>L.map(w)),
art:c.art.filter(q=>q.g===-1&&(q.t==='floor'||q.t==='patch')).map(q=>q.t==='floor'?{z:q.z.z+(h.at[2]||0),core:q.tag&&/^r\\\\d|^qim|^belt|^sirat/.test(q.tag)?0:1,p:q.pts.map(e=>w([e[0],e[1],q.z.z+(q.z.gx||0)*(e[0]-(q.z.x||0))+(q.z.gy||0)*(e[1]-(q.z.y||0))]))}:{z:null,core:0,rows:q.P.map(r=>[w(r[0]),w(r[r.length-1])])}).filter(q=>!q.p||q.p[0][0]<h.at[0]+45)}})))'''
def load(w): return json.loads(subprocess.run(['node', '-e', JS % (R, R, w)], capture_output=True, text=True, check=True).stdout)
def shapes(h):
    o = []
    for a in h['art']:
        if a.get('p'): g = Polygon([p[:2] for p in a['p']]).buffer(0); o.append((g, np.mean([p[2] for p in a['p']])))
        else:
            r = a['rows']
            for i in range(0, len(r) - 1, 2):
                j = min(i + 2, len(r) - 1); g = Polygon([r[i][0][:2], r[j][0][:2], r[j][1][:2], r[i][1][:2]]).buffer(0); o.append((g, (r[i][0][2] + r[j][1][2]) / 2)) if g.area > 1e-4 else None
    return [q for q in o if not q[0].is_empty]
if __name__ == '__main__':
    w = sys.argv[1]; B = [float(v) for v in sys.argv[2:6]] or [-52, -48, 52, 32]; H = load(w); s = 14; W_, H_ = int((B[2] - B[0]) * s), int((B[3] - B[1]) * s); im = np.full((H_, W_, 3), (214, 232, 240), np.uint8); X = lambda p: (int((p[0] - B[0]) * s), int((B[3] - p[1]) * s))
    for x in range(-60, 61, 10): cv2.line(im, X((x, B[1])), X((x, B[3])), (190, 205, 212), 1); cv2.putText(im, str(x), (X((x, 0))[0] + 2, H_ - 6), 0, .45, (120, 120, 120), 1)
    for y in range(-60, 61, 10): cv2.line(im, X((B[0], y)), X((B[2], y)), (190, 205, 212), 1); cv2.putText(im, str(y), (3, X((0, y))[1] - 3), 0, .45, (120, 120, 120), 1)
    src = (HERE.parent / 'studio' / f'{w}.py'); t = src.read_text() if src.exists() else ''
    for m in re.finditer(r'\bfield\((-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)', t): a = [float(v) for v in m.groups()]; cv2.rectangle(im, X((a[0], a[3])), X((a[2], a[1])), (150, 205, 160), -1)
    C = [(214, 90, 30), (60, 160, 40), (40, 60, 220), (190, 60, 160), (30, 150, 220), (150, 120, 20), (90, 40, 130), (20, 90, 160), (120, 60, 20)]; S = [shapes(h) for h in H]
    for i, (h, L) in enumerate(zip(H, S)):
        for g, z in sorted(L, key=lambda q: q[1]):
            c = np.array(C[i]) * .55 + np.array((255, 255, 255)) * .45 * min(1, .5 + z * .12); [cv2.fillPoly(im, [np.array([X(p) for p in q.exterior.coords], np.int32)], tuple(float(v) for v in c)) for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon']
        for L_ in h['way']: cv2.polylines(im, [np.array([X(p) for p in L_ if p[0] < 60], np.int32)], False, (255, 255, 255), 1, cv2.LINE_AA)
        cv2.circle(im, X(h['tee']), 6, (0, 0, 0), -1); cv2.circle(im, X(h['cup']), 5, (0, 0, 255), -1); cv2.putText(im, f"{i + 1} {h['id']} {h['len']:.0f}m z{h['tee'][2]:.1f}", (X(h['tee'])[0] + 8, X(h['tee'])[1] - 8), 0, .55, (0, 0, 0), 2)
    for i in range(len(H)):
        for j in range(i + 1, len(H)):
            for a, za in S[i]:
                for b, zb in S[j]:
                    if abs(za - zb) < 1.25 and a.buffer(.3).intersects(b.buffer(.3)): p = a.centroid; print(f"تقاطع {H[i]['id']} و{H[j]['id']} عند {p.x:.0f},{p.y:.0f} (ارتفاع {za:.1f} و{zb:.1f})"); cv2.circle(im, X((p.x, p.y)), 14, (0, 0, 255), 2); break
                else: continue
                break
    cv2.imwrite(f'/tmp/map_{w}.png', im); print(f'/tmp/map_{w}.png', im.shape, ' '.join(f"{h['id']}:{h['len']:.0f}" for h in H))
