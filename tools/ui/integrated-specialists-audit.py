"""Exercise shared navigation context on actual specialist entry pages."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':390,'height':844});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 base=a.base+'/2/apps/'
 page.goto(base+'pack.html?project=harbour-island&type=CWP&show=construction-work-package-hi-tunnel-1.2')
 page.wait_for_function("document.querySelector('#detail a[href*=\"quantity-progress\"]')",timeout=120000)
 for slug in ['turnover-systems','quantity-progress','crew-capacity']:
  href=page.locator('#detail a[href*="'+slug+'"]').get_attribute('href')
  assert 'package=construction-work-package-hi-tunnel-1.2' in href,href
 page.locator('#detail a[href*="turnover-systems"]').click()
 page.wait_for_function("document.querySelector('#to-title')?.textContent.length>0",timeout=120000)
 assert page.locator('#to-system').input_value()=='construction-work-package-hi-tunnel-1.2',page.locator('#to-bounds').inner_text()
 page.goto(base+'path-controls.html?project=harbour-island&activity=activity-hi-t2-structure&date=2027-04-19')
 page.wait_for_function("document.querySelector('#crew-capacity-link')?.href.includes('activity-hi-t2-structure')",timeout=120000)
 page.locator('#crew-capacity-link').click()
 page.wait_for_selector('#cc-work:visible',timeout=120000)
 assert page.locator('#cc-source').input_value()=='activity-hi-t2-structure'
 page.goto(a.base+'/feature-comparison.html')
 page.wait_for_selector('#matrix tbody tr')
 page.locator('#view-find').fill('quantity progress')
 assert page.locator('#view-index a[href*="quantity-progress"]').count()==1
 assert not errors,errors
 print('PASS PACK selected scope → turnover; PATH selected activity → crew capacity; comparison → actual workspace')
 b.close()
