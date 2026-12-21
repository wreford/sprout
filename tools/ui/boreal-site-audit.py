import os,sys,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
chrome=sys.argv[1] if len(sys.argv)>1 else os.environ.get('TASKIAP_CHROME');server=ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/2/apps/site-inspect.html?project=longlac-camp&model=longlac-camp'%server.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for w,h in [(390,844),(1440,900)]:
  p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1);errors=[];p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto(url,wait_until='load');p.wait_for_selector('#camp-3d[data-rendered="true"]',timeout=90000)
  assert p.locator('[data-view="3d"]').get_attribute('aria-pressed')=='true'
  print('size',w,h,'instances',p.locator('#camp-3d').get_attribute('data-instances'),'calls',p.locator('#camp-3d').get_attribute('data-draw-calls'),'errors',errors)
  assert int(p.locator('#camp-3d').get_attribute('data-instances'))==4621
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.locator('#area').select_option('lc-cwa-housing-A');p.wait_for_function("Number(document.querySelector('#camp-3d').dataset.instances)<4621")
  p.locator('#elements button').filter(has_text='building 01').first.click();p.locator('#detail button').filter(has_text='Inspect assembly parts').first.click();p.wait_for_function("Number(document.querySelector('#camp-3d').dataset.instances)<200")
  assert p.locator('#detail-group').input_value()=='lc-el-housing-A-01'
  p.locator('#detail-subgroup').select_option('lc-el-housing-A-01--level-01');p.wait_for_function("Number(document.querySelector('#camp-3d').dataset.instances) === 50")
  p.locator('#elements button').filter(has_text='Room module 01').first.click()
  assert 'lc-el-housing-A-01--level-01--room-01' in p.locator('#detail').inner_text()
  p.locator('#stage').select_option('reported');p.wait_for_function("document.querySelector('#maplabel').textContent.includes('Reported')")
  p.locator('[data-view="plan"]').click();assert p.locator('#map').is_visible()
  p.locator('[data-view="section"]').click();assert p.locator('#section-controls').is_visible()
  p.locator('[data-view="3d"]').click();assert p.locator('#camp-3d canvas').is_visible()
  p.screenshot(path=f'/tmp/boreal-site-{w}.png',full_page=False)
  assert not errors,errors
  p.close()
 b.close()
server.shutdown()
