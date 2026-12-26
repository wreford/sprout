from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import time, os, sys
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[2])
chrome = sys.argv[1] if len(sys.argv)>1 else os.environ.get("TASKIAP_CHROME")
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Q);Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for w,h in [(390,844),(1440,900)]:
  ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion='reduce')
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for title,ready in [('Cedar Creek',"document.querySelector('#next')?.textContent.trim().length>30 && document.querySelector('#trail-scene canvas')"),('Boreal Ridge',"document.querySelector('#featured-work')?.textContent.includes('12') && document.querySelector('#camp-scene canvas')"),('Harbour Island',"document.body.dataset.startup==='ready' && document.querySelector('.v-home-site') && !document.querySelector('#app > .snap')")]:
   page.goto(url,wait_until='domcontentloaded')
   assert page.locator('.project-choice').count()==3
   start=time.monotonic();page.get_by_role('link',name=title,exact=False).filter(has_text=title).first.click()
   try: page.wait_for_function(ready,timeout=120000)
   except Exception:
    print('Startup diagnostic', title, page.locator('body').get_attribute('data-startup'), page.locator('.startup-notice').all_text_contents(), errors, flush=True); raise
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),title
   print(w,h,title,round(time.monotonic()-start,2),'s',page.url,'errors',errors,flush=True)
   assert not errors,errors
  ctx.close()
 b.close()
server.shutdown()
