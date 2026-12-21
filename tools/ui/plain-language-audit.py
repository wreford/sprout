"""Check plain-language public entry and representative operational layouts.
No production writes. The project is a fictional local SQLite seed.
"""
import sys
from playwright.sync_api import sync_playwright
base=sys.argv[1].rstrip('/')
chrome=sys.argv[2]
routes=[
 ('/','Exploring what is possible.'),
 ('/about.html','About'),
 ('/feature-comparison.html','Feature comparison'),
 ('/app/lab/','Lab'),
 ('/2/apps/path-multiverse.html','Schedule scenarios'),
 ('/2/apps/path-hail-mary.html','Schedule recovery'),
 ('/2/apps/crew-capacity.html','Crew capacity'),
 ('/2/apps/turnover-systems.html','System turnover'),
 ('/2/apps/quantity-progress.html','Quantity progress'),
 ('/2/apps/estimate-control.html','Estimate & cost control'),
 ('/2/apps/commercial-controls.html','Commercial controls'),
 ('/2/apps/transmittal-workspace.html','Controlled transmittals'),
 ('/2/apps/design-impact.html','Design impact'),
 ('/2/apps/site-placement.html','Tower placement'),
 ('/2/apps/model-federation.html','Model coordination'),
 ('/2/apps/path-controls.html','Schedule controls'),
 ('/2/apps/requirements-workspace.html','Requirements assurance'),
 ('/2/apps/risk-workspace.html','Risk register'),
 ('/2/apps/knowledge-workspace.html','Assumptions'),
 ('/2/apps/document-workspace.html','Document control'),
 ('/2/apps/commitment-workspace.html','Commitments'),
 ('/2/apps/schedule-studio.html','Schedule Studio'),
]
sizes=[(390,844),(844,390),(1440,900),(1920,1080)]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':390,'height':844},color_scheme='dark',reduced_motion='reduce')
 page=c.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 for route,title in routes:
  page.goto(base+route,wait_until='domcontentloaded',timeout=60000)
  page.locator('h1').first.wait_for(state='visible',timeout=20000)
  actual=' '.join(page.locator('h1').first.inner_text().split())
  assert title.lower() in actual.lower(),(route,title,actual)
  if route=='/':
   page.wait_for_selector('#collections .tool')
   assert page.locator('a[href="/feature-comparison.html"]').count()>=1
   assert page.locator('.choice-points').count()==3
   assert 'No AI connection required' in page.locator('.chooser-foot').inner_text()
   page.screenshot(path='/tmp/taskiap-plain-front.png')
  if route=='/app/lab/':
   assert page.locator('.lab-notes').count()==0 and page.get_by_text('Missing records',exact=True).count()>0
  if route=='/feature-comparison.html':
   page.wait_for_selector('#matrix tbody tr')
   assert page.locator('#llm-costs tbody tr').count()==9
  for w,h in sizes:
   page.set_viewport_size({'width':w,'height':h})
   page.wait_for_timeout(60)
   ov=page.evaluate('document.documentElement.scrollWidth-innerWidth')
   assert ov<=1,(route,w,h,ov)
  print('PASS',route,flush=True)
 for route in ['/assets/films/pulse.html','/assets/films/trace.html','/assets/films/scope.html','/assets/films/procs.html','/assets/films/pack.html','/assets/films/today.html','/assets/films/stock.html']:
  page.goto(base+route+'?play=1',wait_until='domcontentloaded')
  page.wait_for_timeout(150)
  assert page.locator('canvas').count() or page.locator('main').count(),route
  print('PASS',route,flush=True)
 assert not errors,errors
 b.close()
