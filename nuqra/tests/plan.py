"""مخطط سريع للحفرة من أشكال التصادم (بلا بلندر): python3 nuqra/tests/plan.py dilam 4 5 6  ← /tmp/plan_*.png، ولكل حالة عمود"""
import json, subprocess, sys, pathlib, math, numpy as np, cv2
HERE = pathlib.Path(__file__).resolve().parent
JS = '''const W=require('%s/js/worlds.js'),C=require('%s/js/course.js'),S=require('%s/js/sim.js');const o=[];for(const i of %s){const c=C.compile(W.get('%s').holes[i-1]),T=(t)=>Array.from({length:t.n},(_,k)=>[...t.v.slice(k*16,k*16+9),t.mat[k]]);const st=[];for(let k=0;k<c.K;k++){const Q={k,from:k,t0:-9999};st.push({m:c.movers.map((m)=>({p:Array.from(S.pose(m,60,Q,new Float64Array(12))),t:T(m.T),posts:m.posts})),w:c.pools.filter((p)=>p.skin!=='none').map((p)=>({z:S.val(p.z,60,Q),s:p.poly||[p.x,p.y,p.r]})),v:c.winds.map((w)=>({s:w.poly,a:w.a,f:w.on===undefined?1:S.val(w.on,60,Q)})),b:c.belts.map((b)=>b.on===undefined?1:S.val(b.on,60,Q))});}o.push({id:c.id,t:T(c.T),posts:c.posts,tee:c.tee,cup:c.cup,gates:c.gates.map((g)=>[g.x,g.y,g.z,g.out]),st,way:c.def.way})}console.log(JSON.stringify(o))'''
MC = {0: (196, 226, 236), 1: (230, 230, 170), 2: (120, 200, 120), 3: (90, 130, 190), 4: (90, 140, 190), 5: (190, 90, 30), 6: (110, 120, 170), 7: (80, 80, 230), 8: (150, 150, 150)}
def draw(h, st, az=-1.05, W=430, H=620, xm=30):
    P = [np.array(t[:9]).reshape(3, 3) for t in h['t']]; M = [t[9] for t in h['t']]; 
    for m in st['m']:
        R = np.array(m['p'][:9]).reshape(3, 3); T = np.array(m['p'][9:]); P += [np.array(t[:9]).reshape(3, 3) @ R.T + T for t in m['t']]; M += [20 + t[9] for t in m['t']]
    keep = [i for i, p in enumerate(P) if p[:, 0].mean() < xm]; P = [P[i] for i in keep]; M = [M[i] for i in keep]; A = np.array(P); lo = A.reshape(-1, 3).min(0); hi = A.reshape(-1, 3).max(0); c = (lo + hi) / 2; el = .98; s = min((W - 30) / max(1, hi[0] - lo[0]), (H - 40) / max(1, (hi[1] - lo[1]) * math.sin(el) + (hi[2] - lo[2]) * math.cos(el)))
    pj = lambda q: (np.stack([(q[..., 0] - c[0]) * s + W / 2, H / 2 - ((q[..., 1] - c[1]) * math.sin(el) + (q[..., 2] - c[2]) * math.cos(el)) * s], -1), (q[..., 1]) * -math.cos(el) + q[..., 2] * math.sin(el))
    im = np.full((H, W, 3), 60, np.uint8); items = []; L = np.array([-.5, -.4, .77])
    for p, m in zip(P, M):
        n = np.cross(p[1] - p[0], p[2] - p[0]); n = n / (np.linalg.norm(n) + 1e-9); v = n @ np.array([0, -math.cos(el), math.sin(el)]); 
        if v < 0: continue
        x, d = pj(p); col = np.array(MC.get(m % 20, (200, 200, 200)), float) * (.55 + .45 * max(0, n @ L)); col = col * [1, .8, 1.15] if m >= 20 else col; items.append((d.mean() - (0 if n[2] > .5 else 0), x, np.clip(col, 0, 255)))
    for w in st['w']:
        q = w['s']; q = [(q[0] + q[2] * math.cos(a / 16 * math.tau), q[1] + q[2] * math.sin(a / 16 * math.tau)) for a in range(16)] if not isinstance(q[0], list) else q; x, d = pj(np.array([[a, b, w['z']] for a, b in [r[:2] for r in q]])); items.append((d.mean() - .02, x, (200, 170, 40)))
    for d, x, c_ in sorted(items, key=lambda t: t[0]): cv2.fillPoly(im, [np.round(x * 8).astype(np.int32)], tuple(int(v) for v in c_), cv2.LINE_AA, 3)
    for v in st['v']:
        q = np.array(v['s'])[:, :2]; m0 = q.mean(0); a = np.array(v['a'][:2]) * v['f'] * .6; x, _ = pj(np.array([[*m0, .3], [*(m0 + a), .3]])); cv2.arrowedLine(im, tuple(int(t) for t in x[0]), tuple(int(t) for t in x[1]), (255, 80, 255), 3) if abs(v['f']) > .1 else None
    for q, col, r in ((h['tee'], (255, 255, 255), 4), (h['cup'], (0, 0, 0), max(3, int(.2 * s)))): x, _ = pj(np.array(q)); cv2.circle(im, tuple(int(t) for t in x), r, col, -1, cv2.LINE_AA)
    for w in h.get('way') or []:
        x, _ = pj(np.array([[*p] for p in w if p[0] < xm] or [[0, 0, 0]])); cv2.polylines(im, [x.astype(np.int32)], False, (0, 0, 255), 1, cv2.LINE_AA)
    return im
if __name__ == '__main__':
    w, ids = sys.argv[1], [int(a) for a in sys.argv[2:]]; R = str(HERE.parent); o = json.loads(subprocess.run(['node', '-e', JS % (R, R, R, json.dumps(ids), w)], capture_output=True, text=True, check=True).stdout)
    for i, h in zip(ids, o): im = cv2.hconcat([draw(h, s) for s in h['st']]); f = f'/tmp/plan_{w}{i}.png'; cv2.imwrite(f, im); print(f, h['id'])
