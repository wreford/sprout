"""Exercise independent measured quantity and time decisions in disposable browser data."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--base',default='http://127.0.0.1:8825')
p.add_argument('--chrome',default='/tmp/taskiap-browser-package/chromium')
a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':390,'height':844})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 base=a.base+'/2/apps/quantity-progress.html?project=harbour-island&activity=activity-hi-t2-structure'
 page.goto(a.base+'/2/apps/quantity-progress.html?project=harbour-island');page.wait_for_selector('#qp-workspace:visible',timeout=120000)
 page.get_by_text('Use tunnel scope example',exact=True).click();assert page.locator('#m-planned').input_value()=='18';assert page.locator('#m-activity').input_value()=='activity-hi-tunnel-tube';page.locator('#measure-dialog [data-close]').click()
 page.goto(base);page.wait_for_selector('#qp-workspace:visible',timeout=120000)
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h})
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,h)
 page.set_viewport_size({'width':390,'height':844})
 page.locator('#new-measure').click();page.wait_for_selector('#measure-dialog[open]')
 assert page.locator('#m-activity').input_value()=='activity-hi-t2-structure'
 for id,v in {'m-title':'Frame installation','m-planned':'20','m-unit':'each','m-basis':'Demonstration takeoff: twenty measured frames','m-who':'Field planner'}.items():page.locator('#'+id).fill(v)
 page.locator('.step-title').fill('Installed');page.locator('.step-weight').fill('80')
 page.locator('#add-step').click();page.locator('.step-title').last.fill('Inspected');page.locator('.step-weight').last.fill('20')
 page.locator('#measure-dialog details summary').click();page.locator('#m-budget').fill('200000');page.locator('#project-rate').click();page.locator('#m-equipmentRate').fill('80')
 page.locator('#measure-form button[type=submit]').click();page.wait_for_selector('#measure-dialog:not([open])',state='attached',timeout=30000);page.wait_for_function("document.querySelector('#qp-status').textContent.includes('Saved and verified')",timeout=30000)
 assert 'Frame installation' in page.locator('#inspector').inner_text()
 grab=lambda:page.evaluate("""async()=>{const S=await import('/2/host/store.js');return await S.query("select kind,id,data,pos from records where kind in ('activities','wbs','components','time','field-reports','commitments') order by kind,id")}""")
 before=grab()
 page.get_by_text('Claim progress',exact=True).click();page.wait_for_selector('#claim-dialog[open]')
 for id,v in {'c-quantity':'12','c-hours':'48','c-crew':'Structural crew','c-equipmentHours':'6','c-equipment':'Crane 1','c-note':'Approved daily measure and labour ticket','c-who':'Foreman'}.items():page.locator('#'+id).fill(v)
 page.locator('#c-report').select_option(index=1)
 page.locator('#claim-form button[type=submit]').click();page.wait_for_selector('#claim-dialog:not([open])',state='attached',timeout=30000);page.wait_for_function("document.querySelector('#qp-status').textContent.includes('Saved and verified')",timeout=30000)
 assert page.locator('[data-decision]').count()==3
 for field,decision in [('quantity','Accepted'),('hours','Accepted'),('equipment','Rejected')]:
  page.locator('[data-decision="'+field+'"]').click();page.locator('#d-decision').select_option(decision);page.locator('#d-reason').fill('Independent field review');page.locator('#d-who').fill('Reviewer');page.locator('#decision-form button[type=submit]').click()
  page.wait_for_selector('#review-dialog:not([open])',state='attached',timeout=30000);page.wait_for_function("document.querySelector('#qp-status').textContent.includes('Saved and verified')",timeout=30000)
  if field=='quantity':
   assert '48%' in page.locator('#inspector').inner_text()
   assert 'Review labour' in page.locator('#inspector').inner_text()
 assert '0.2 each/person-h' in page.locator('#inspector').inner_text()
 assert '$5,760' in page.locator('#inspector').inner_text()
 assert '$96,000' in page.locator('#inspector').inner_text()
 assert 'Review labour' not in page.locator('#inspector').inner_text()
 assert before==grab()
 claim_id=page.locator('[data-claim]').get_attribute('data-claim')
 page.goto(a.base+'/2/apps/quantity-progress.html?project=harbour-island&show='+claim_id)
 page.wait_for_selector('#qp-workspace:visible',timeout=120000);assert '48%' in page.locator('#inspector').inner_text();assert page.locator('.qp-focused').get_attribute('data-claim')==claim_id
 page.reload();page.wait_for_selector('#qp-workspace:visible',timeout=120000);assert '48%' in page.locator('#inspector').inner_text()
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,h)
 assert not errors,errors
 print('PASS persisted quantity/weighted steps, independent labour and equipment decisions, productivity + cost, PULSE link, no baseline changes, 4 widths',flush=True)
 b.close()
