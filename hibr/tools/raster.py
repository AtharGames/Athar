import asyncio,glob,os,base64
from playwright.async_api import async_playwright
O='/home/claude/athar/hibr/media'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); q=await b.new_page()
        await q.set_content('<canvas id=c></canvas>')
        for d,w,h,ql in (('maps',560,420,.82),('flags',400,300,.86)):
            for f in sorted(glob.glob(f'{O}/{d}/*.svg')):
                s=open(f,encoding='utf8').read()
                if 'width=' not in s.split('>')[0]: s=s.replace('<svg',f'<svg width="{w}" height="{h}"',1)
                r=await q.evaluate('''async([s,w,h,ql])=>{const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);await i.decode();const c=document.getElementById('c');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);return c.toDataURL('image/webp',ql).split(',')[1]}''',[s,w,h,ql])
                open(f[:-3]+'webp','wb').write(base64.b64decode(r)); os.rename(f,f'/home/claude/src/out/{d}_{os.path.basename(f)}')
        await b.close()
asyncio.run(main())
