"""Exercise real estimate/quote/forecast and verified shared draft revision."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[];page.on('pageerror',lambda x:errors.append(str(x)))
 page.goto(a.base+'/2/apps/estimate-control.html?project=harbour-island&wbs=harbour-island-tunnel.1')
 page.wait_for_selector('#ec-workspace:visible',timeout=120000)
 assert 'Committed value' in page.locator('#ec-kpis').inner_text()
 page.locator('#ec-add').click()
 line=page.locator('[data-item="0"]')
 for key,val in {'description':'Concrete placement','unit':'m3','quantity':'100','basis':'Illustrative takeoff and rates','production':'10','workers':'4','labourRate':'80','machines':'1','equipmentRate':'120','materialPerUnit':'1.05','materialRate':'150','otherRate':'2','factor':'1.1'}.items():line.locator('[data-field="'+key+'"]').fill(val)
 assert '20,670' in page.locator('#ec-total').inner_text(),page.locator('#ec-total').inner_text()
 page.locator('[data-tab="quotes"]').click();page.locator('#ec-add-quote').click()
 quote=page.locator('#ec-quote-lines article').first
 for key,val in {'vendor':'Supplier A','basis':'Example quote missing freight','quantity':'100','unit':'m3','amount':'19000','add':'1000','deduct':'500'}.items():quote.locator('[data-field="'+key+'"]').fill(val)
 assert '19,500' in page.locator('#ec-quote-0').inner_text()
 page.locator('[data-tab="forecast"]').click()
 for key,val in {'actual':'10000','actualBasis':'Illustrative ledger','etcBasis':'Remaining placement','budgetDelta':'100','reserve':'500','draw':'200','revisionBasis':'Review allowance'}.items():page.locator('#ec-'+key).fill(val)
 page.locator('#ec-etcMode').select_option('assembly');page.locator('#ec-assemblyRemaining').check()
 assert '30,670' in page.locator('#ec-forecast-result').inner_text(),page.locator('#ec-forecast-result').inner_text()
 grab=lambda:page.evaluate("""async()=>{const s=await import('/2/host/store.js');return await s.query("select kind,id,data,pos from records where kind in ('projects','wbs','commitments','changes','activities','time') order by kind,id")}""")
 before=grab()
 page.locator('[data-tab="review"]').click();page.locator('#ec-include-forecast').check()
 for key,val in {'title':'Audit estimate','reviewer':'Estimator','owner':'Cost lead','due':'2027-04-21','notes':'Review only, no approval'}.items():page.locator('#ec-'+key).fill(val)
 page.locator('#ec-preview').click();page.wait_for_selector('#ec-confirm:visible',timeout=10000);page.locator('#ec-commit').click()
 page.wait_for_function("document.querySelector('#ec-message').textContent.includes('Saved and verified')",timeout=60000)
 assert before==grab()
 rows=page.evaluate("""async()=>{const s=await import('/2/host/store.js');return (await s.query("select data from records where kind='actions' and id like 'action-estimate-%'")).map(r=>JSON.parse(r.data))}""")
 assert len(rows)==1 and rows[0]['estimateControl']['forecast']['eac']==30670,rows
 assert rows[0]['estimateControl']['quotes'][0]['result']['equivalent']==19500
 page.reload();page.wait_for_selector('#ec-workspace:visible',timeout=120000);page.locator('[data-tab="review"]').click()
 page.get_by_role('button',name='Use as next revision').click()
 assert '20,670' in page.locator('#ec-review-result').inner_text()
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h})
  for tab in ['estimate','quotes','forecast','review']:
   page.locator('[data-tab="'+tab+'"]').click()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,tab)
 # Generate a genuine measure/claim through quantity-progress's reviewed UI.
 page.goto(a.base+'/2/apps/quantity-progress.html?project=harbour-island&activity=activity-hi-tunnel-tube')
 page.wait_for_selector('#qp-workspace:visible',timeout=120000)
 page.locator('#new-measure').click()
 assert page.locator('#m-activity').input_value()=='activity-hi-tunnel-tube'
 for id,v in {'m-title':'Tube placements','m-planned':'20','m-unit':'each','m-basis':'Illustrative measured basis','m-who':'Field planner'}.items():page.locator('#'+id).fill(v)
 page.locator('#measure-dialog details summary').click()
 page.locator('#m-budget').fill('20000');page.locator('#m-labourRate').fill('100');page.locator('#m-equipmentRate').fill('200')
 page.locator('#measure-form button[type=submit]').click();page.wait_for_selector('#measure-dialog:not([open])',state='attached',timeout=60000)
 page.wait_for_function("document.querySelector('#qp-status').textContent.includes('Saved and verified')",timeout=60000)
 page.get_by_text('Claim progress',exact=True).click()
 for id,v in {'c-quantity':'4','c-hours':'8','c-crew':'Marine crew','c-equipmentHours':'3','c-equipment':'Plant','c-note':'Measured work','c-who':'Foreman'}.items():page.locator('#'+id).fill(v)
 page.locator('#claim-form button[type=submit]').click();page.wait_for_selector('#claim-dialog:not([open])',state='attached',timeout=60000)
 page.wait_for_function("document.querySelector('#qp-status').textContent.includes('Saved and verified')",timeout=60000)
 for field in ['quantity','hours','equipment']:
  page.locator('[data-decision="'+field+'"]').click();page.wait_for_selector('#review-dialog[open]',timeout=10000);page.locator('#d-decision').select_option('Accepted');page.locator('#d-reason').fill('Independent measured review');page.locator('#d-who').fill('Reviewer');page.locator('#decision-form button[type=submit]').click();page.wait_for_selector('#review-dialog:not([open])',state='attached',timeout=60000)
  page.wait_for_function("document.querySelector('#qp-status').textContent.includes('Saved and verified')",timeout=60000)
 claim_id=page.locator('[data-claim]').get_attribute('data-claim')
 page.goto(a.base+'/2/apps/estimate-control.html?project=harbour-island&wbs=harbour-island-tunnel.1')
 page.wait_for_selector('#ec-workspace:visible',timeout=120000)
 progress=page.locator('#ec-progress')
 assert '4 / 20 each' in progress.inner_text() and '8 h' in progress.inner_text() and '3 h' in progress.inner_text() and '4,000' in progress.inner_text(),progress.inner_text()
 progress.locator('details summary').click();assert progress.locator('a[href*="'+claim_id+'"]').count()==1
 progress.get_by_role('button',name='Copy remaining labour to estimate').click()
 assert '3,200' in page.locator('#ec-total').inner_text(),page.locator('#ec-total').inner_text()
 assert progress.get_by_role('button',name='Already included in working estimate').is_disabled()
 page.locator('[data-tab="forecast"]').click()
 assert page.locator('#ec-actual').input_value()==''
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,h)
 assert not errors,errors
 print('PASS assembly, normalized quote, actual+ETC, reserve movement, verified shared action, no source writes, four viewport widths',flush=True)
 b.close()
