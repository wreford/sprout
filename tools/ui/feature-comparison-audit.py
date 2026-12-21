"""Local page comparison, filters, independent grades, source and canonical links."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':390,'height':844})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(a.base+'/feature-comparison.html')
 page.wait_for_selector('#matrix tbody tr')
 assert page.locator('#matrix thead th').count()==3
 assert page.locator('#enterprise tbody tr').count()==5
 assert page.locator('#summary tbody tr').count()==2
 assert page.locator('#costs tbody tr').count()==10
 page.locator('#llm-details summary').click()
 assert '$7,920' in page.locator('#llm-costs').inner_text() and '$79,200' in page.locator('#llm-costs').inner_text()
 page.locator('#ai-active').fill('0')
 assert '0 / 0 requests' in page.locator('#ai-note').inner_text()
 page.locator('#ai-active').fill('100')
 assert '$141,600' in page.locator('#costs').inner_text() and '$4,296,000' in page.locator('#costs').inner_text()
 page.locator('#gap').select_option('lab')
 assert page.locator('#matrix tbody .cmp-lab').count()>0
 page.locator('#gap').select_option('any')
 assert page.locator('#lab-index a').count()==33
 assert '59 of 59' in page.locator('#result').inner_text()
 page.locator('#find').fill('turnover')
 assert page.locator('#matrix tbody tr:not(.group)').count()>=1
 page.locator('#find').fill('')
 page.locator('#gap').select_option('gap')
 assert page.locator('#matrix tbody tr:not(.group)').count()<59
 page.locator('#gap').select_option('any')
 page.locator('#compare').select_option('all')
 assert page.locator('#matrix thead th').count()==10
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h})
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,h,page.evaluate('document.documentElement.scrollWidth'))
  assert page.locator('#matrix').is_visible()
 page.locator('#view-find').fill('turnover')
 assert page.locator('#view-index a[href*="turnover-systems"]').count()==1
 assert page.locator('#matrix a[href^="https://"]').count()>0
 with page.expect_download() as download: page.locator('#export').click()
 assert download.value.suggested_filename=='taskiap-feature-comparison.csv'
 assert not errors,errors
 print('PASS matrix, two grades, mobile/landscape/PC/TV widths, view index/source links and CSV')
 b.close()
