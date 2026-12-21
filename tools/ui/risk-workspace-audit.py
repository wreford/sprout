"""Disposable Chromium test of risk prioritization, reviewed writes and layouts."""
import argparse, subprocess, threading, http.server, functools
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base');p.add_argument('--chrome',default='/usr/bin/chromium');a=p.parse_args()
if not a.base:
 class NoCache(http.server.SimpleHTTPRequestHandler):
  def end_headers(self):
   self.send_header('Cache-Control','no-store');super().end_headers()
  def log_message(self,*args): pass
 root=Path(__file__).resolve().parents[2];handler=functools.partial(NoCache,directory=str(root));server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
 threading.Thread(target=server.serve_forever,daemon=True).start();a.base='http://127.0.0.1:'+str(server.server_address[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']);ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,accept_downloads=True);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def ready():
  page.wait_for_selector('#rw-work:visible',timeout=120000)
  assert not errors,errors
 def fit():
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
 def open_route(route='risk-workspace.html'):
  page.goto(a.base+'/2/apps/'+route,wait_until='domcontentloaded');ready()
 open_route();assert page.locator('#rw-matrix button').count()==25;fit();print('Mobile risk matrix and register loaded',flush=True)
 page.locator('[data-mode="inherent"]').click();assert page.locator('#rw-unrated').inner_text().split('·')[-1].strip().isdigit();page.locator('[data-mode="current"]').click();page.locator('[data-p="2"][data-i="4"]').click();assert 'L2 / I4' in page.locator('#rw-count').inner_text();page.locator('#rw-reset').click()
 page.locator('#rw-search').fill('Another joint leaks at a cross-passage');assert page.locator('#rw-rows tr').count()==1;page.locator('#rw-rows button').click();page.wait_for_selector('#rw-detail[open]');assert page.locator('#rw-edit-p').input_value()=='2';assert page.locator('#rw-edit-inherentP').input_value()==''
 # Target is separately reviewable, does not change PATH inputs until explicitly adopted.
 page.locator('#rw-edit-inherentP').select_option('3');page.locator('#rw-edit-inherentI').select_option('4');page.locator('#rw-edit-targetP').select_option('1');page.locator('#rw-edit-targetI').select_option('3');page.locator('#rw-edit-targetCost').fill('2000000');page.locator('#rw-edit-targetDays').fill('7');page.locator('#rw-edit-treatment').select_option('Reduce');page.locator('#rw-edit-reviewDue').fill('2027-05-15');page.locator('#rw-review').click();page.wait_for_selector('#rw-save:visible',timeout=30000);assert 'No current PATH/FMC input has changed' in page.locator('#rw-preview').inner_text();page.locator('#rw-reviewer').fill('Risk audit reviewer');page.locator('#rw-save').click();page.wait_for_function("document.querySelector('#rw-detail-status').textContent.includes('Reviewed changes saved')",timeout=60000);assert page.locator('#rw-edit-p').input_value()=='2';assert page.locator('#rw-edit-targetP').input_value()=='1';assert page.locator('#rw-edit-inherentP').input_value()=='3';print('Separate inherent / residual assessments saved through reviewed SQLite guard',flush=True)
 # Reload exact record and adopt target explicitly; current now changes.
 page.reload(wait_until='domcontentloaded');ready();page.wait_for_selector('#rw-detail[open]',timeout=30000);assert page.locator('#rw-edit-targetCost').input_value()=='2000000';page.get_by_role('button',name='Copy target into current draft').click();assert page.locator('#rw-edit-p').input_value()=='1';page.locator('#rw-review').click();page.wait_for_selector('#rw-save:visible');assert 'changes current PATH/FMC inputs' in page.locator('#rw-preview').inner_text();page.locator('#rw-reviewer').fill('Risk audit reviewer');page.locator('#rw-save').click();page.wait_for_function("document.querySelector('#rw-detail-status').textContent.includes('Reviewed changes saved')",timeout=60000);assert page.locator('#rw-edit-p').input_value()=='1';assert page.locator('#rw-edit-cost').input_value()=='2000000';page.locator('#rw-close').click();print('Explicit current adoption persisted',flush=True)
 # Add a new risk into the same register and link an actual other record.
 page.locator('#rw-add').click();page.locator('#rw-edit-title').fill('Audit fictional risk');page.locator('#rw-edit-p').select_option('4');page.locator('#rw-edit-i').select_option('3');page.locator('#rw-edit-owner').fill('Risk audit reviewer');page.locator('#rw-edit-links').fill('activity-hi-tunnel-open, https://example.test/risk-reference');page.locator('#rw-review').click();page.wait_for_selector('#rw-save:visible');page.locator('#rw-reviewer').fill('Risk audit reviewer');page.locator('#rw-save').click();page.wait_for_function("document.querySelector('#rw-detail-status').textContent.includes('Reviewed changes saved')",timeout=60000);assert page.locator('#rw-edit-title').input_value()=='Audit fictional risk';page.locator('#rw-links a[href="https://example.test/risk-reference"]').wait_for(timeout=30000);assert page.locator('#rw-links a[href="https://example.test/risk-reference"]').get_attribute('rel')=='noopener noreferrer';page.locator('#rw-close').click();page.locator('#rw-reset').click();page.locator('#rw-search').fill('Audit fictional risk');assert page.locator('#rw-rows tr').count()==1
 with page.expect_download() as dl:page.locator('#rw-export').click()
 assert 'Audit fictional risk' in Path(dl.value.path()).read_text();print('Created linked risk and verified filtered CSV',flush=True)
 for w,h in [(844,390),(1366,768),(1920,1080),(2560,1440)]:
  page.set_viewport_size({'width':w,'height':h});fit();page.locator('#rw-rows button').click();page.wait_for_selector('#rw-detail[open]');assert page.locator('#rw-detail').evaluate('e=>e.scrollWidth<=e.clientWidth+1');page.locator('#rw-close').click();print(f'Layout {w}×{h} fits',flush=True)
 assert not errors,errors
 b.close()
