"""صور مراحل كل حفرة كما يراها اللاعب: بداية كل ساحة، وباب المكان الأخير، وقرب الكأس: python3 nuqra/tests/stages.py <عالم> [أرقام] [مجلد=/tmp/stages] [d]
لوحة جوال لكل ثلاث حفر (أو سطح المكتب مع d). الكرة توضع في المكان مباشرة، فالصورة هي ما يراه من وصل إليه"""
import sys, os, shot, cv2
from playwright.sync_api import sync_playwright
PUT = """(q)=>{const c=NQctx,H=c.G.H,s=H.sim,b=s.balls[0],C=H.C,R=0.1,out=[];const d=C.def.door||[0,-1],f=C.def.face||[0,1],z=C.def.dz||0,L=[];(C.sah||[]).forEach((a,i)=>{if(i){const u=(C.way[0].find(p=>{const x=p[0]-a.o[0],y=p[1]-a.o[1],v=x*a.y[0]+y*a.y[1],w=x*a.x[0]+y*a.x[1];return v>0.2&&v<a.L&&Math.abs(w)<a.W/2&&Math.abs((p[2]||0)-a.o[2])<1})||a.o);L.push([a.o[0]+a.y[0]*1.1+a.x[0]*((u[0]-a.o[0])*a.x[0]+(u[1]-a.o[1])*a.x[1])*0.6,a.o[1]+a.y[1]*1.1+a.x[1]*((u[0]-a.o[0])*a.x[0]+(u[1]-a.o[1])*a.x[1])*0.6,a.o[2],'a'+(i+1)])}});L.push([d[0]+f[0]*0.9,d[1]+f[1]*0.9,z,'f']);if(q==null)return L.map(e=>e[3]);const p=L[q];b.m=1;b.x=p[0];b.y=p[1];b.z=p[2]+R+0.02;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0;b.rest=0;b.on=-1;b.sx=b.lx=b.x;b.sy=b.ly=b.y;b.sz=b.lz=b.z;H.snaps=[H.shot()];c.play.st.cur=[[b.x,b.y,b.z]];c.play.st.prev=[[b.x,b.y,b.z]];c.play.aimYaw([b.x,b.y,b.z],true);return p[3]}"""
def run(world, nums, out, phone=True, tier=3, port=8141):
    os.makedirs(out, exist_ok=True); srv, base = shot.server(port); w, h = (390, 844) if phone else (1280, 720); F = {}; ER = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=shot.ARGS); c = b.new_context(viewport={'width': w, 'height': h}, has_touch=phone, is_mobile=phone); pg = c.new_page(); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: ER.append(str(e)[:400])); pg.goto(f'{base}/nuqra/?tier={tier}', wait_until='domcontentloaded'); pg.wait_for_function('window.NQctx&&document.querySelector("#gl").classList.contains("on")'); pg.add_style_tag(content='#zone,#say{display:none!important}')
            for n in nums:
                pg.evaluate('''(h)=>{const c=NQctx;c.hands=0;const s={...c.set,w:h.split('.')[0],pick:[h],time:0,cap:0};c.start('solo',['me'],{me:{n:'محمد',c:'#F2453D',d:9}},s,'x')}''', f'{world}.{n}'); pg.wait_for_function('window.NQ&&NQ.H&&NQctx.play.canHit()>=0'); pg.wait_for_timeout(3600); F[n] = []
                f = f'{out}/{world}{n}_0.jpg'; pg.screenshot(path=f, type='jpeg', quality=86); F[n].append(f)
                for q, _ in enumerate(pg.evaluate(PUT)): nm = pg.evaluate(PUT, q); pg.wait_for_timeout(3400); f = f'{out}/{world}{n}_{nm}.jpg'; pg.screenshot(path=f, type='jpeg', quality=86); F[n].append(f)
                print(n, len(F[n]), flush=True)
            c.close(); b.close()
    finally: srv.terminate()
    [print('!', e) for e in dict.fromkeys(ER)]; return F
if __name__ == '__main__':
    w = sys.argv[1]; nums = [int(a) for a in sys.argv[2:] if a.isdigit()] or list(range(1, 10)); out = next((a for a in sys.argv[2:] if '/' in a), '/tmp/stages'); phone = 'd' not in sys.argv[2:]; F = run(w, nums, out, phone); H = 700 if phone else 360
    im = [cv2.imread(f) for n in nums for f in F.get(n, [])]; im = [cv2.resize(i, (int(i.shape[1] * H / i.shape[0]), H), interpolation=cv2.INTER_AREA) for i in im]; k = 8 if phone else 3
    for j in range(0, len(im), k * 2):
        R = [cv2.hconcat(im[q:q + k]) for q in range(j, min(j + k * 2, len(im)), k)]; W = max(r.shape[1] for r in R); cv2.imwrite(f'{out}/{w}_{"m" if phone else "d"}{j // (k * 2) + 1}.jpg', cv2.vconcat([cv2.copyMakeBorder(r, 0, 0, 0, W - r.shape[1], cv2.BORDER_CONSTANT) for r in R]), [1, 86])
    print('تم', out)
