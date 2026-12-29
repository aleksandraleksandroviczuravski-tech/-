import sys, base64, subprocess, threading, http.server, functools
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.json':'application/json'}
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920}); errs=[]
    pg.on('console',lambda m: m.type=='error' and print('ERR',m.text[:300])); pg.on('pageerror',lambda e: print('PAGEERR',str(e)[:400]))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_function('window.ready===true',timeout=120000)
    get=lambda n: base64.b64decode(pg.evaluate(f'frame({n})').split(',')[1])
    total=pg.evaluate('TOTAL')
    if mode=='stills':
        import json, time
        a=0
        for i,s in enumerate(json.load(open('shots.json'))):
            n=int(a+s['d']*30*float(sys.argv[2])); t=time.time(); open(f'out/s{i:02d}.jpg','wb').write(get(n)); a+=round(s['d']*30)
        print('total',total,'sec/frame',time.time()-t)
    else:
        lo,hi=int(sys.argv[2]),int(sys.argv[3]); hi=min(hi,total)
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',f'out/part{lo:05d}.tmp.mp4'],stdin=subprocess.PIPE)
        for n in range(lo,hi): ff.stdin.write(get(n))
        ff.stdin.close(); assert ff.wait()==0
        import os; os.rename(f'out/part{lo:05d}.tmp.mp4',f'out/part{lo:05d}.mp4'); print('done',lo,hi)
    b.close()
