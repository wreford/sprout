"""User-facing app launch, saved dashboard preset and Sprout syntax regression."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args();base=a.base.rstrip('/')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
 page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def idle():page.wait_for_function('document.body.dataset.idle==="1"',timeout=90000)
 page.goto(base+'/2/apps/home.html',wait_until='domcontentloaded');idle()
 page.wait_for_function('document.querySelector(".v-dash>.t")?._n?.name==="cost"',timeout=20000)
 page.wait_for_function('[...document.querySelectorAll(".v-dash>.t")].some(e=>e.innerText.includes("installation packages"))',timeout=30000)
 page.get_by_role('button',name='Arrange',exact=True).click();page.get_by_role('button',name='Add tile',exact=True).click()
 page.get_by_role('combobox',name='Layout preset',exact=True).select_option('field');idle()
 page.get_by_role('button',name='Done',exact=True).click();idle()
 names=page.locator('.v-dash>.t').evaluate_all('(a)=>a.map(e=>e._n?.name)');assert names[0]=='field-captures'
 page.reload();idle();assert page.locator('.v-dash>.t').evaluate_all('(a)=>a.map(e=>e._n?.name)')==names
 print('Dashboard: actual field preset saved and restored',flush=True)
 page.goto(base+'/',wait_until='domcontentloaded');page.locator('#welcome-skip').click();page.locator('#site-menu').click()
 page.locator('.tree-branch').filter(has=page.locator('[data-view-key="site"]')).first.locator('summary').first.click()
 link=page.locator('[data-view-key="site"]');assert 'intro=site' in link.get_attribute('href')
 link.click();page.locator('.taskiap-app-welcome[open] iframe').wait_for(timeout=30000);page.get_by_role('button',name='Disable intros',exact=True).click()
 assert page.evaluate('localStorage.getItem("taskiap.app-introductions")')=='off'
 page.goto(base+'/2/apps/path.html?intro=path',wait_until='domcontentloaded');page.wait_for_function('!location.search.includes("intro")',timeout=10000);assert not page.locator('.taskiap-app-welcome').count()
 page.goto(base+'/',wait_until='domcontentloaded');page.locator('#site-menu').click();page.get_by_role('switch',name='App introductions: Off').click()
 assert page.evaluate('localStorage.getItem("taskiap.app-introductions")')=='on'
 page.goto(base+'/2/lab/sprout.html?intro=sprout',wait_until='domcontentloaded');page.locator('.taskiap-app-welcome[open] iframe').wait_for(timeout=20000);page.get_by_role('button',name='Skip to Sprout').click()
 page.goto(base+'/2/lab/sprout-live.html',wait_until='domcontentloaded');page.locator('button[data-live-pane=editor]').click();page.locator('.sprout-highlight.highlighting').wait_for(timeout=10000)
 ta=page.locator('#source');code='a : 42\n-- quiet note\nb : "some text"\na + 1';ta.fill(code);page.wait_for_function('document.querySelector(".sprout-highlight-mirror")?.innerText.includes("quiet note")')
 assert ta.input_value()==code and page.locator('.sprout-highlight-mirror i.note').count()>0 and page.locator('.sprout-highlight-mirror i.num').count()>0
 print('App launch/disable/re-enable and syntax: passed',flush=True)
 for slug in ['punch','requirements','milestones-ahead','change-orders']:
  page.goto(base+'/2/apps/'+slug+'.html',wait_until='domcontentloaded');idle()
  before=page.locator('.register-pages').first.inner_text();assert '1–24' in before,before
  page.locator('.register-pages').first.get_by_role('button',name='Next',exact=True).click();page.wait_for_function('document.querySelector(".register-pages")?.innerText.includes("25–48")',timeout=30000);idle()
  after=page.locator('.register-pages').first.inner_text();assert '25–48' in after,after
  print(slug,before.replace('\n',' '),'->',after.replace('\n',' '),'phone screens',round(page.evaluate('document.documentElement.scrollHeight/innerHeight'),1),flush=True)
  if slug=='punch':
   page.get_by_role('button',name='Sheet',exact=True).click();idle();assert not page.locator('.register-pages').is_visible()
 assert not errors,errors
 ctx.close();b.close()
