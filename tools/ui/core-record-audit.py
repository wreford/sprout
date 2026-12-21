"""Verify universal record editor in a fresh browser-local project."""
import argparse,time
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':390,'height':844},has_touch=True);page=c.new_page()
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 url=a.base+'/2/apps/core-record.html?kind=risks&id=risk-hi-01&workspace=harbour-island'
 def wait_text(page,selector,text,seconds=120):
  until=time.monotonic()+seconds
  while time.monotonic()<until:
   if text in (page.locator(selector).text_content() or ''):return
   time.sleep(.15)
  raise AssertionError(page.locator(selector).text_content())
 def fit(page):
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
 def open_record(page):
  page.goto(url,wait_until='domcontentloaded');page.wait_for_selector('#work:visible',timeout=120000)
  wait_text(page,'#status','Stored record loaded')
 def add_field(page,key,val):
  page.locator('#add-field').click();page.locator('#key').fill(key);page.locator('#value').fill(val);page.locator('#field-apply').click()
 def save(page):
  page.locator('#review').click();page.locator('#who').fill('UI audit');page.locator('#save').click()
  wait_text(page,'#status','Saved and verified')
 open_record(page);fit(page)
 page.locator('#find-field').fill('id')
 assert page.locator('.cr-field').count()>=1
 page.locator('#find-field').fill('')
 add_field(page,'audit-field','A custom editable field')
 page.locator('.cr-note summary').click();page.locator('#raw').click()
 import json
 raw=json.loads(page.locator('#raw-value').input_value());raw[' exact key ']='original'
 page.locator('#raw-value').fill(json.dumps(raw));page.locator('#raw-apply').click()
 exact=page.locator('.cr-field').filter(has=page.locator('dt',has_text='exact key'))
 exact.get_by_role('button',name='Edit').click();page.locator('#value').fill('retained exact key')
 page.locator('#field-apply').click()
 assert 'retained exact key' in exact.inner_text()
 page.locator('#link-input').fill('https://example.test/reference');page.locator('#link-form button').click()
 wait_text(page,'#links','https://example.test/reference')
 page.locator('#link-input').fill('requirement-hi-203');page.locator('#link-form button').click()
 wait_text(page,'#status','field changes staged')
 page.locator('#review').click()
 assert page.locator('#diff').get_by_text('audit-field · add').is_visible()
 page.locator('#who').fill('UI audit');page.locator('#save').click()
 wait_text(page,'#status','Saved and verified')
 page.reload(wait_until='domcontentloaded');page.wait_for_selector('#work:visible',timeout=120000)
 wait_text(page,'#status','Stored record loaded')
 assert 'A custom editable field' in page.locator('#fields').inner_text()
 assert 'UI audit' in page.locator('#history').inner_text()
 assert page.locator('#links a[href="https://example.test/reference"]').get_attribute('rel')=='noopener noreferrer'
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h});fit(page)
 print('Generic field + record and HTTPS links persisted in SQLite, history and four viewports',flush=True)
 # Conflict guard: open another tab in same browser store, place draft in first,
 # commit a different field from second. First must not overwrite the record.
 other=c.new_page();open_record(other);add_field(page,'stale-field','First tab')
 add_field(other,'concurrent-field','Second tab');save(other)
 wait_text(page,'#status','Project records changed')
 assert page.locator('#review').is_disabled()
 page.on('dialog',lambda d:d.accept());page.locator('#reload').click();wait_text(page,'#status','Stored record loaded')
 assert 'Second tab' in page.locator('#fields').inner_text()
 assert 'First tab' not in page.locator('#fields').inner_text()
 assert not errors,errors
 print('Concurrent draft correctly blocked; second-tab change retained',flush=True)
 # Atlas entry point opens exact record and generic full-field editor.
 page.goto(a.base+'/2/apps/atlas.html?project=harbour-island#rec=risks/risk-hi-01',wait_until='domcontentloaded')
 page.get_by_role('link',name='Edit all fields').wait_for(timeout=120000)
 href=page.get_by_role('link',name='Edit all fields').get_attribute('href')
 assert 'kind=risks&id=risk-hi-01&workspace=harbour-island' in href
 print('CORE inspector entry point linked to exact editable record',flush=True)
 # Explicit CORE changes remain in the owning risk workspace with the same id.
 page.goto(a.base+'/2/apps/risk-workspace.html?project=harbour-island&show=risk-hi-01',wait_until='domcontentloaded')
 page.wait_for_selector('#rw-detail[open]',timeout=120000)
 page.locator('#rw-links a[href="https://example.test/reference"]').wait_for(timeout=30000)
 assert page.locator('#rw-links a[href="https://example.test/reference"]').get_attribute('rel')=='noopener noreferrer'
 page.locator('#rw-close').click()
 row=page.locator('[data-record-kind="risks"][data-record-id="risk-hi-01"]').first
 if not row.is_visible():
  page.locator('#rw-search').fill('risk-hi-01')
  row.wait_for(timeout=30000)
 row.click(button='right')
 page.get_by_role('menuitem',name='Edit all fields in CORE').wait_for(timeout=30000)
 print('Risk workspace reads same bookmark and exposes shared record context menu',flush=True)
 b.close()
