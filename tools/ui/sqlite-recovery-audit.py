"""Isolated real OPFS startup, failed migration, concurrent tabs, and unrelated database audit.
Run beside a local static server with --base http://localhost:PORT and --chrome CHROMIUM.
No public origin or existing profile is allowed.
"""
import argparse,json
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
assert urlparse(a.base).hostname in ('localhost','127.0.0.1')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for mode,version in [('fail',7),('unrelated',7),('good',8),('good',7)]:
  ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
  ctx.route('https://tile.openstreetmap.org/**',lambda r:r.abort())
  fixture=ctx.new_page();fixture.goto(a.base+'/robots.txt')
  def op(mode):
   result=fixture.evaluate('''arg=>new Promise((ok,no)=>{const w=new Worker("/tools/ui/sqlite-recovery-fixture.js",{type:"module"});w.onmessage=e=>{ok(e.data);w.terminate()};w.onerror=no;w.postMessage(arg)})''',{'mode':mode,'version':version})
   assert result.get('ok'),result
   return result
  original=op(mode);print(mode,version,'fixture',original,flush=True)
  pages=[ctx.new_page(),ctx.new_page()] if mode=='good' else [ctx.new_page()]
  errors=[]
  for i,page in enumerate(pages):
   page.on('pageerror',lambda e:errors.append(e.stack))
   page.goto(a.base+('/app/site/' if i==0 else '/2/apps/site.html')+'?project=harbour-island',wait_until='domcontentloaded')
  for page in pages:
   page.wait_for_function('document.body.dataset.idle==="1"||document.body.innerText.includes("This page could not start")',timeout=120000)
   assert page.locator('body').get_attribute('data-idle')=='1',page.locator('body').inner_text()[:300]
   if mode=='fail':
    warning=page.locator('#banner').inner_text()
    assert 'fixture original failure' in warning and 'kept' in warning,warning
    assert 'cannot rollback' not in warning,warning
   page.close()
  assert not errors,errors
  kept=op('inspect')
  assert kept['quick']=='ok' and json.loads(kept['custom'])['title']=='Fixture personal edit must survive',kept
  if mode=='fail':assert kept['version']==7 and kept['count']==original['count'] and kept['upgrades']==0 and kept['deleted'],kept
  elif mode=='unrelated':assert kept['version'] is None and kept['count']==original['count'] and not kept['harbour'] and kept['other'],kept
  else:assert kept['version']==9 and kept['upgrades']==1 and kept['deleted'],kept
  print(mode,version,'PASS',kept,flush=True)
  ctx.close()
 b.close()
