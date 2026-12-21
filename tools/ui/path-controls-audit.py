"""Exercise project scheduling controls with the fictional, disposable browser store."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def open_page(name):
  page.goto(a.base+'/2/apps/'+name,wait_until='domcontentloaded')
 def fit():
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
 open_page('path-controls.html?intro=off')
 page.wait_for_selector('#workspace:visible',timeout=120000)
 assert page.locator('#rows tr[data-activity]').count()==70
 fit()
 for mode,heading in [('resources','Resource loading'),('quality','Schedule quality'),('progress','Progress and earned value'),('baselines','Baseline manager')]:
  page.locator('[data-mode="'+mode+'"]').click()
  assert page.locator('#pc-analysis h2').inner_text()==heading
  fit()
  if mode=='progress':assert page.locator('.pc-progress-chart svg').is_visible()
 print('Mobile activities/resources/quality/progress/baselines fit',flush=True)
 # Capture named snapshot in disposable SQLite; then verify it survives another view.
 page.get_by_placeholder('Baseline name').fill('Audit baseline')
 page.get_by_placeholder('Planner name').fill('Test planner')
 page.get_by_role('button',name='Capture forecast').click()
 page.wait_for_function("Array.from(document.querySelectorAll('#pc-analysis select option')).some(o=>o.textContent.includes('Audit baseline'))",timeout=30000)
 assert page.locator('#pc-analysis').get_by_text('Snapshot activities',exact=True).is_visible()
 page.reload(wait_until='domcontentloaded')
 page.wait_for_selector('#workspace:visible',timeout=120000)
 page.locator('[data-mode="baselines"]').click()
 assert page.locator('#pc-analysis select option').filter(has_text='Audit baseline').count()==1
 # A deliberately impossible capacity produces a no-improvement preview, not a false success.
 page.locator('[data-mode="resources"]').click()
 page.locator('#pc-analysis input[type=number]').fill('1');page.locator('#pc-analysis input[type=number]').press('Tab')
 page.get_by_role('button',name='Preview resource levelling').click()
 page.get_by_text('No improving move found',exact=False).wait_for(timeout=30000)
 print('Named baseline persisted; capacity limit proposal verified',flush=True)
 # Actual 4-way logic draft against canonical graph, then commit with explicit reviewer.
 open_page('schedule-studio.html?intro=off&activity=activity-hi-t4-finish')
 page.wait_for_selector('#work:visible',timeout=120000)
 page.wait_for_selector('#edit-finish',timeout=30000)
 fit()
 assert page.locator('#add-type option').all_text_contents()==['FS','SS','FF','SF']
 existing=page.locator('.st-relationships select').first
 existing.select_option('FF')
 page.locator('.st-relationships input[type=number]').first.fill('2')
 page.locator('.st-relationships input[type=number]').first.press('Tab')
 page.locator('#preview').click()
 page.wait_for_selector('#commit-panel:visible',timeout=60000)
 assert page.locator('#draft-count').inner_text()=='1'
 page.locator('#planner').fill('Test planner')
 page.locator('#commit').click()
 page.wait_for_function("document.querySelector('#status').textContent.includes('Committed 1')",timeout=60000)
 assert page.locator('.st-relationships select').first.input_value()=='FF'
 print('FF + lag reviewed, committed and recalculated',flush=True)
 # Status and cost edit: report actual start and 20% on the same fictional activity.
 page.locator('#edit-actualStart').fill('2027-04-19');page.locator('#edit-actualStart').press('Tab')
 page.locator('#edit-pct').fill('20');page.locator('#edit-pct').press('Tab')
 page.locator('#edit-budgetCost').fill('100000');page.locator('#edit-budgetCost').press('Tab')
 page.locator('#edit-actualCost').fill('18000');page.locator('#edit-actualCost').press('Tab')
 page.locator('#preview').click();page.wait_for_selector('#commit-panel:visible',timeout=60000)
 page.locator('#commit').click();page.wait_for_function("document.querySelector('#status').textContent.includes('Committed 1')",timeout=60000)
 assert page.locator('#edit-pct').input_value()=='20'
 assert page.locator('#edit-actualStart').input_value()=='2027-04-19'
 print('Actuals, progress and cost persisted',flush=True)
 with page.expect_download() as download:page.locator('#export-inputs').click()
 path=download.value.path();page.locator('#input-file').set_input_files(path)
 page.wait_for_function("document.querySelector('#status').textContent.includes('0 imported edits')",timeout=30000)
 print('Editable CSV round-trip verified',flush=True)
 for w,h in [(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h});fit()
 open_page('path-controls.html?intro=off&activity=activity-hi-t4-finish')
 page.wait_for_selector('#workspace:visible',timeout=120000)
 assert page.locator('#detail').inner_text().find('FF +2 d')>=0
 page.locator('[data-mode="resources"]').click()
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h});fit()
 assert not errors,errors
 print('Four display sizes and downstream logic inspector verified',flush=True)
 b.close()
