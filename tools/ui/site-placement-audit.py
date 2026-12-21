"""Disposable Harbour Island browser store. Real SITE entry and persistence."""
import argparse,time
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(a.base+'/2/apps/site.html?intro=off',wait_until='domcontentloaded')
 page.wait_for_function("document.body.dataset.idle==='1' && [...document.querySelectorAll('a')].some(a=>a.textContent==='Move towers')",timeout=120000)
 page.locator('a[href*="site-placement"]').last.click()
 page.wait_for_function("document.querySelector('#status')?.textContent.includes('ready')",timeout=120000)
 page.locator('#assembly').select_option('hi-tower-t2')
 val=lambda:page.locator('#north').input_value()
 assert val()=='-30',val()
 grab=lambda:page.evaluate("""async()=>{const S=await import('/2/host/store.js');return await S.query("select kind,id,data,pos from records where kind in ('model-elements','components','activities','laydown','model-sites') order by kind,id")}""")
 before=grab()
 # Real pointer drag; do not save the preview.
 bounds=page.locator('[data-tower="hi-tower-t2"]').bounding_box()
 cx=bounds['x']+bounds['width']/2;cy=bounds['y']+bounds['height']/2
 page.mouse.move(cx,cy);page.mouse.down();page.mouse.move(cx,cy+18,steps=6);page.mouse.up()
 assert val()!='-30',val()
 page.locator('#cancel').click();assert val()=='-30'
 def apply(x,y):
  page.locator('#east').fill(str(x));page.locator('#north').fill(str(y));page.locator('#save').click()
  page.locator('#reviewer').fill('Fictional placement tester');start=time.monotonic();page.locator('#apply').click()
  page.wait_for_function("document.querySelector('#status').textContent.startsWith('Saved')",timeout=60000)
  print('Commit & refresh',round(time.monotonic()-start,2),'s',flush=True)
 apply(10,-145)
 mid=grab()
 assert len(mid)==len(before)
 assert sum(a!=b for a,b in zip(before,mid))==444
 assert all(a==b for a,b in zip(before,mid) if a['kind']!='model-elements')
 page.locator('#back').click()
 page.wait_for_function("document.body.dataset.idle==='1' && document.querySelector('.v-four-d iframe')?.src.includes('#placements=')",timeout=120000)
 assert page.evaluate("!new URL(document.querySelector('.v-four-d iframe').src).searchParams.has('placements')")
 assert page.evaluate("JSON.parse(new URLSearchParams(new URL(document.querySelector('.v-four-d iframe').src).hash.slice(1)).get('placements')).some(x=>x.id==='hi-tower-t2'&&x.center[1]===-145)")
 frame=page.locator('.v-four-d iframe').last.element_handle().content_frame()
 frame.wait_for_function("document.body.dataset.sitePlacements || document.querySelector('#head')?.textContent.includes('draw 3D')",timeout=60000)
 if frame.evaluate("Boolean(document.body.dataset.sitePlacements)"):
  assert frame.evaluate("JSON.parse(document.body.dataset.sitePlacements).some(x=>x.id==='hi-tower-t2'&&x.box[2]===-175)")
  frame.wait_for_function("document.body.dataset.drawn==='1'",timeout=60000)
  print('4D applied stored geometry and drew scene',flush=True)
 else: print('Headless browser lacks WebGL; fragment delivered, pure overlay tested separately',flush=True)
 page.goto(a.base+'/2/apps/site-inspect.html?project=harbour-island&model=harbour-island&object=hi-tower-t2')
 page.wait_for_function("document.querySelector('#detail')?.textContent.includes('Tower T2')",timeout=120000)
 assert '-145' in page.locator('#detail').inner_text()
 print('Inspector selected relocated tower',flush=True)
 page.locator('#detail').get_by_text('Move tower',exact=True).click()
 page.wait_for_function("document.querySelector('#status')?.textContent.includes('ready')",timeout=120000)
 page.reload();page.wait_for_function("document.querySelector('#status').textContent.includes('ready')",timeout=120000)
 page.locator('#assembly').select_option('hi-tower-t2');assert val()=='-145',val()
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h})
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,h)
 apply(15,-160)
 page.locator('#reset').click();assert val()=='-30'
 page.locator('#save').click();page.locator('#apply').click();page.wait_for_function("document.querySelector('#status').textContent.startsWith('Saved')",timeout=60000)
 assert val()=='-30'
 assert not errors,errors
 print('PASS actual SITE entry, guarded persisted move, refresh, two moves/reset, four viewport widths, 444 geometry-only changes')
 b.close()
