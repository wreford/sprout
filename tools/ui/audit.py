from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,sys,os,subprocess,argparse
from pathlib import Path
parser=argparse.ArgumentParser(description="Audit every canonical working route against the shared UI standard")
parser.add_argument("--browser",default=os.environ.get("TASKIAP_CHROME"),help="Path to Chromium / Chrome headless shell (defaults to Playwright bundled browser)")
parser.add_argument("--output",default="/tmp/taskiap-ui-audit.json")
args=parser.parse_args()
os.chdir(Path(__file__).resolve().parents[2])
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Q);Thread(target=s.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{s.server_port}'
routes=json.loads(subprocess.check_output(["node","--input-type=module","-e","import {VIEWS,viewURL} from './2/host/workspace-views.js';console.log(JSON.stringify(Object.keys(VIEWS).map(k=>[k,viewURL(k,{project:'harbour-island'})])))"],text=True))
routes=[(k,u) for k,u in routes if u.startswith('/2/') or u.startswith('/parametricIDE/')]
# Explicit advanced Sprout surfaces remain real routes behind a single resource.
for k,u in [('sprout-editor','/2/ide/#source-workbench'),('source-workbench','/2/editor/site.html'),('app-creator-advanced','/2/lab/app-creator.html'),('sprout-examples','/2/lab/sprout-live.html')]:
 if u not in dict(routes).values():routes.append((k,u))
with sync_playwright() as p:
 b=p.chromium.launch(**({'executable_path':args.browser} if args.browser else {}),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
 ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,color_scheme='light')
 out={}
 for k,u in routes:
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   if k=='sprout-editor':
    page.goto(base+'/2/lab/sprout.html',wait_until='domcontentloaded')
    page.locator('#open-ide').click();page.wait_for_url('**/2/ide/**')
   else:page.goto(base+u,wait_until='domcontentloaded',timeout=25000)
   page.wait_for_function("document.documentElement.dataset.uiStandard==='readable'&&!!document.querySelector('link[data-ui-standard]')?.sheet",timeout=10000)
   # Native apps can show a pre-rendered first screen while the real shared store loads.
   if page.locator('#app .snap').count():
    try:page.wait_for_function("!document.querySelector('#app .snap')",timeout=20000)
    except:pass
   page.wait_for_timeout(150)
   vals=[]
   for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
    page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80)
    v=page.evaluate("""()=>{const q=':is(main,#app,.page,.triage-shell) :is(h1,h2,h3,h4,.v-heading,.cardtitle,.trace-name)';const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible';const titles=[...document.querySelectorAll(q)].filter(visible),links=[...document.querySelectorAll(':is(main,#app,.page,.triage-shell) a[href]')].filter(visible);return {w:document.documentElement.scrollWidth,standard:document.documentElement.dataset.uiStandard,snap:!!document.querySelector('#app .snap'),heavy:titles.filter(e=>Number(getComputedStyle(e).fontWeight)>500).map(e=>e.textContent.slice(0,50)).slice(0,4),underlined:links.filter(e=>getComputedStyle(e).textDecorationLine.includes('underline')).map(e=>e.textContent.slice(0,50)).slice(0,4),title:document.title}}""")
    vals.append(v)
   out[k]={'route':u,'viewports':vals,'errors':errors}
   print(k,[(v['w']-w,v['snap'],len(v['heavy']),len(v['underlined'])) for v,(w,h) in zip(vals,[(390,844),(844,390),(1440,900),(1920,1080)])],errors[:1],flush=True)
  except Exception as e:
   out[k]={'route':u,'error':str(e),'errors':errors}
   print(k,'ERROR',str(e).splitlines()[0],flush=True)
  finally:
   page.close()
   open(args.output,'w').write(json.dumps(out,indent=2))
 b.close()
bad=[]
for key,result in out.items():
 if result.get('error') or result.get('errors'):bad.append((key,result.get('error') or result['errors']))
 for viewport,width in zip(result.get('viewports',[]),[390,844,1440,1920]):
  if viewport['w']>width or viewport['heavy'] or viewport['underlined'] or viewport['snap']:
   bad.append((key,width,{k:viewport[k] for k in ('w','heavy','underlined','snap')}))
print(len(out),'working routes;',len(bad),'conformance findings',flush=True)
for issue in bad:print(issue,flush=True)
if bad:sys.exit(1)
