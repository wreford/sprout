"""Actual Lab entry and HAL Auto video decode on phone and desktop; no external providers."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
 for w,h,route in [(390,844,'/app/lab/'),(844,390,'/2/lab/'),(1440,900,'/app/lab/')]:
  page=b.new_page(viewport={'width':w,'height':h},color_scheme='dark')
  errors=[]; requests=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('request',lambda r:requests.append(r.url))
  page.goto(a.base+route,wait_until='domcontentloaded')
  page.get_by_role('link',name='HAL Auto · Update from emails',exact=True).click()
  page.wait_for_url('**/2/lab/hal-auto.html')
  assert page.get_by_role('heading',name='HAL Auto').count()==1
  assert page.get_by_role('heading',name='HAL Auto').bounding_box()['y']<240
  assert page.locator('video').get_attribute('preload')=='none'
  assert page.locator('video').get_attribute('autoplay') is None
  page.wait_for_timeout(500)
  assert not any(x.endswith('hal-auto.mp4') for x in requests)
  assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
  assert page.locator('video').bounding_box()['height']>80
  page.locator('video').evaluate('v=>{v.muted=true;v.load()}')
  page.wait_for_function('document.querySelector("video").readyState>=2',timeout=20000)
  assert abs(page.locator('video').evaluate('v=>v.duration')-76)<.1
  assert page.locator('video').evaluate('v=>v.videoWidth')==1280
  page.locator('video').evaluate('v=>v.currentTime=38')
  page.wait_for_function('v=>!v.seeking&&v.currentTime>37',arg=page.locator('video').element_handle(),timeout=10000)
  page.locator('.hal-auto-transcript summary').click()
  assert page.locator('.hal-auto-transcript[open]').count()==1
  assert not errors,errors
  print(w,h,route,'loaded video metadata, seek, transcript, no prefetch or overflow',flush=True)
  page.close()
 b.close()
