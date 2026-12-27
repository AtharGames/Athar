"""هل يعترض طريقَ الكرة شيء من المجسمات؟ (صخرة أو نخلة أو عمود يخترق المسار): python3 nuqra/tests/clear.py <عالم>
يمشي على طريق كل حفرة وعلى أرض كل ساحة (المتر بالسالب رقم الساحة)، ويرمي أشعة إلى الأعلى والأمام من مكان الكرة. ما يُطبع: الحفرة، والمتر، والقطعة وخامتها. تجاوز السقف المعروف (لفّة الحلزون وتحت القمع)."""
import sys, os, json, subprocess, pathlib, math, collections
HERE = pathlib.Path(__file__).resolve().parent; wd = sys.argv[1]; f = HERE.parent / 'studio' / f'{wd}.py'
JS = r"""const R=process.argv[1]+'/js/',W=require(R+'worlds.js'),C=require(R+'course.js'),D=W.get(process.argv[2]),o=[];D.holes.forEach((h,i)=>{const c=C.compile(h),a=(h.rot||0)*Math.PI/180,k=Math.cos(a),s=Math.sin(a);let L=0;c.way.forEach((P)=>{for(let q=1;q<P.length;q++){const A=P[q-1],B=P[q];if(A[0]>45||B[0]>45)continue;const l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(c.gates.some(g=>g.out&&Math.hypot(g.x-A[0],g.y-A[1])<0.9&&Math.hypot(g.out[0]-B[0],g.out[1]-B[1])<1.4))continue;const n=Math.max(1,Math.round(l/0.35));for(let j=0;j<n;j++){const u=j/n,x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u,z=(A[2]||0)+((B[2]||0)-(A[2]||0))*u,dx=(B[0]-A[0])/(l||1),dy=(B[1]-A[1])/(l||1);o.push([i+1,+(L+l*u).toFixed(1),h.at[0]+x*k-y*s,h.at[1]+x*s+y*k,z+(h.at[2]||0),dx*k-dy*s,dx*s+dy*k])}L+=l}});const T=c.T,inT=(i,x,y)=>{const v=(j,e)=>T.v[i*16+j*3+e],g=(p,q)=>(v(q,0)-v(p,0))*(y-v(p,1))-(v(q,1)-v(p,1))*(x-v(p,0)),A=g(0,1),B=g(1,2),D=g(2,0);if(!((A>=0&&B>=0&&D>=0)||(A<=0&&B<=0&&D<=0)))return null;const n=[9,10,11].map(e=>T.v[i*16+e]);return v(0,2)-(n[0]*(x-v(0,0))+n[1]*(y-v(0,1)))/n[2]};(c.sah||[]).forEach(q=>{for(let u=-q.W/2+.3;u<q.W/2;u+=.5)for(let v=.3;v<q.L;v+=.5){const x=q.o[0]+q.x[0]*u+q.y[0]*v,y=q.o[1]+q.x[1]*u+q.y[1]*v;let z=null;for(let i=0;i<T.n;i++){if(T.v[i*16+11]<.7)continue;const h=inT(i,x,y);if(h!==null&&h<q.o[2]+.7&&h>q.o[2]-1.2&&(z===null||h>z))z=h}if(z!==null)o.push([i+1,-q.n,h.at[0]+x*k-y*s,h.at[1]+x*s+y*k,z+(h.at[2]||0),k,s])}})});console.log(JSON.stringify(o))"""
road = json.loads(subprocess.run(['node', '-e', JS, str(HERE.parent), wd], capture_output=True, text=True, check=True).stdout)
sys.argv = ['x']; g = {'__name__': 'dry', '__file__': str(f)}; sys.path.insert(0, str(f.parent)); os.chdir(f.parent); exec(compile(open(f).read(), str(f), 'exec'), g); W = g['W']; W.build()
import bpy, numpy as np; from mathutils import Vector; from mathutils.bvhtree import BVHTree
bpy.context.view_layer.update(); V, F, N = [], [], []
def add(o, n):
    b = len(V); M = o.matrix_world; V.extend((M @ v.co) for v in o.data.vertices); mt = [s.material.name if s.material else '' for s in o.material_slots]
    for p in o.data.polygons: F.append([b + i for i in p.vertices]); N.append((n, mt[p.material_index] if mt else ''))
for k, o in W.o.items():
    if not k.endswith('in') and not k.endswith('x'): add(o, k)
for (n, *_), o in zip(W.ins, W.io): add(o, n)
T = BVHTree.FromPolygons(V, F); out = collections.OrderedDict()
for h, s, x, y, z, dx, dy in road:
    for e in (0, .38, -.38, .58, -.58):
        p = Vector((x - dy * e, y + dx * e, z + .16)); hits = []
        a = T.ray_cast(p, Vector((0, 0, 1)), .75) if abs(e) < .5 else (None,); hits.append(('فوق', a)) if a[0] else None
        b = T.ray_cast(p + Vector((0, 0, .1)), Vector((dx, dy, 0)), .36); hits.append(('أمام', b)) if b[0] else None
        for w, q in hits:
            n, m = N[q[2]]; key = (h, n, m, w); r = out.setdefault(key, [s, s, 0, tuple(round(v, 1) for v in q[0])]); r[0] = min(r[0], s); r[1] = max(r[1], s); r[2] += 1
bad = 0
for (h, n, m, w), (a, b, c, at) in sorted(out.items()):
    if c < 2 and n == f'h{h}': continue
    own = n == f'h{h}'; bad += not own; print('✗' if not own else '·', f'{wd} {h} عند {a}–{b} م: {n} ({m}) {w}، {c} نقطة' + ('' if own else f' عند {at}'))
print('لا شيء غريب على الطريق' if not bad else f'{bad} قطعة غريبة على الطريق')
