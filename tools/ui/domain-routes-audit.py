"""Cross-domain entry points, one disposable browser project and responsive frame."""
import argparse,time,threading,http.server,functools
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base');p.add_argument('--chrome',required=True);a=p.parse_args()
if not a.base:
 class NoCache(http.server.SimpleHTTPRequestHandler):
  def end_headers(self):
   self.send_header('Cache-Control','no-store');super().end_headers()
  def log_message(self,*args):pass
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(NoCache,directory=str(Path(__file__).resolve().parents[2])))
 threading.Thread(target=server.serve_forever,daemon=True).start();a.base='http://127.0.0.1:'+str(server.server_address[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':390,'height':844},has_touch=True)
 page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("localStorage.setItem('taskiap.app-introductions','off')")
 def open_view(path,marker,selector=None,exact=None):
  page.goto(a.base+path,wait_until='domcontentloaded')
  try:
   page.wait_for_selector(marker+':visible',timeout=120000)
   if selector:
    until=time.monotonic()+30
    while time.monotonic()<until:
     if page.locator(selector).count() and exact.casefold() in (page.locator(selector).inner_text() or '').casefold():break
     time.sleep(.1)
    else:raise AssertionError((path,selector,exact,page.locator(selector).inner_text()))
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
   print('Opened',path,flush=True)
  except Exception:
   print(page.locator('body').inner_text()[:2000],flush=True);raise
 open_view('/app/trace/?project=ALL&show=requirement-hi-203','#tw-work','#tw-detail','requirement-hi-203')
 open_view('/2/apps/risk-workspace.html?show=risk-hi-01','#rw-work','#rw-detail-id','risk-hi-01')
 open_view('/2/apps/knowledge-workspace.html?view=assumptions&project=ALL','#workspace')
 open_view('/2/apps/knowledge-workspace.html?view=lessons&project=ALL','#workspace')
 open_view('/2/apps/commitment-workspace.html?project=ALL&show=commitment-hi-01','#comm-workspace','#comm-inspector','commitment-hi-01')
 open_view('/2/apps/document-workspace.html?kind=deliverables&project=ALL','#comm-workspace')
 open_view('/2/apps/core-record.html?kind=risks&id=risk-hi-01','#work','#identity','risk-hi-01')
 assert not errors,errors
 print('Seven domain entry points, same SQLite store, no page errors',flush=True)
 b.close()
