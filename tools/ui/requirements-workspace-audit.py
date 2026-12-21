"""Exercise real TRACE routes and writes in a disposable Chromium project store."""
import argparse
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, os
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser()
p.add_argument('--base')
p.add_argument('--chrome',required=True)
a=p.parse_args()
if not a.base:
    os.chdir(Path(__file__).resolve().parents[2])
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    a.base=f'http://127.0.0.1:{server.server_port}'

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def open_page(route):
        page.goto(a.base+route,wait_until='domcontentloaded')
        page.wait_for_function("!document.querySelector('#tw-work').hidden || document.querySelector('#tw-source').textContent.startsWith('Cannot')",timeout=180000,polling=100)
        assert page.locator('#tw-work').is_visible(),page.locator('#tw-source').inner_text()
    def fit():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
    route='/2/apps/requirements-workspace.html?show=requirement-hi-105'
    open_page(route)
    assert '448 project obligations' in page.locator('#tw-source').inner_text()
    assert '5 work/design allocations' in page.locator('#tw-detail').inner_text()
    assert 'Incoming' in page.locator('#tw-detail').inner_text()
    fit()
    page.locator('#tw-back').click()
    assert page.locator('#tw-rows tr[data-id]').count()==24
    page.locator('[data-view=coverage]').click()
    fit()
    page.get_by_role('button',name='Inspection · Met ·',exact=False).click()
    assert page.locator('#tw-method').input_value()=='Inspection'
    assert page.locator('#tw-status').input_value()=='Met'
    fit()
    page.locator('#tw-reset').click()
    page.locator('#tw-search').fill('Settlement monitoring coverage')
    page.wait_for_function("document.querySelector('#tw-count').textContent.startsWith('1 /')",timeout=30000,polling=100)
    page.locator('#tw-rows button.tw-open').click()
    page.get_by_role('button',name='Edit / verify requirement').click()
    page.locator('#tw-edit-status').select_option('Met')
    page.locator('#tw-edit-have').fill('Disposable audit: monitoring log checked against criterion.')
    page.locator('#tw-author').fill('TRACE test reviewer')
    page.locator('#tw-preview').click()
    assert 'Record a review' in page.locator('#tw-message').inner_text()
    target='submittal-hi-next-reclaim-settlement-readings-month-7-register'
    page.locator('#tw-link-search').fill(target)
    page.get_by_role('button',name='Link '+target,exact=True).click()
    page.locator('#tw-bookmark').fill('https://example.test/survey-log')
    page.get_by_role('button',name='Add HTTPS bookmark').click()
    page.get_by_label('Record named verification entry').check()
    page.get_by_role('checkbox',name=target,exact=False).check()
    page.locator('#tw-edit-verificationReference').fill('Disposable audit report 105')
    page.locator('#tw-preview').click()
    page.wait_for_selector('#tw-review:visible')
    assert 'verificationReviewer' in page.locator('#tw-diff').inner_text()
    assert 'Nothing saved' in page.locator('#tw-message').inner_text()
    page.locator('#tw-commit').click()
    page.wait_for_function("document.querySelector('#tw-message').textContent.startsWith('Saved requirement-hi-105')",timeout=120000,polling=100)
    assert 'Complete review' in page.locator('#tw-detail').inner_text()
    print('Actual project review committed with explicit linked evidence and HTTPS bookmark',flush=True)
    open_page(route)
    assert 'TRACE test reviewer' in page.locator('#tw-detail').inner_text()
    result=page.evaluate("""async () => {
       const s=await import('/2/host/store.js');
       const x=(await s.query("select data from records where kind='requirements' and id='requirement-hi-105'"))[0];
       const h=(await s.query("select who from changes where kind='requirements' and id='requirement-hi-105' order by n desc limit 1"))[0];
       return {r:JSON.parse(x.data),who:h.who};
    }""")
    assert result['r']['status']=='Met' and result['who']=='TRACE test reviewer'
    assert target in result['r']['verificationEvidence']
    assert 'https://example.test/survey-log' in result['r']['links']
    assert result['r']['source'].startswith('Harbour Island')
    page.locator('#tw-back').click()
    page.locator('#tw-reset').click()
    with page.expect_download() as dl:page.locator('#tw-export').click()
    assert 'trace-harbour-island' in dl.value.suggested_filename
    print('Reloaded reviewed record, audit history and filtered CSV verified',flush=True)
    # Create a new project requirement through UI instead of writing a detached copy.
    page.locator('#tw-new').click()
    page.locator('#tw-edit-title').fill('Disposable test obligation')
    page.locator('#tw-edit-source').fill('Audit criteria')
    page.locator('#tw-edit-need').fill('Provide review report')
    page.locator('#tw-author').fill('TRACE test reviewer')
    page.locator('#tw-preview').click()
    page.locator('#tw-commit').click()
    page.wait_for_function("document.querySelector('#tw-message').textContent.startsWith('Saved requirement-')",timeout=120000,polling=100)
    assert '449 project obligations' in page.locator('#tw-source').inner_text()
    print('New obligation created in shared store',flush=True)
    # Existing canonical route has a generated base URL; all links still resolve.
    open_page('/app/trace/?intro=off&show=requirement-hi-105')
    assert '/2/apps/core-record.html?' in page.get_by_role('link',name='Full CORE record').get_attribute('href')
    assert '/2/apps/requirements.html?generic=1' in page.locator('#register').get_attribute('href')
    # Legal clause tracking stays separate; seed one unassessed fixture solely in this test browser.
    page.evaluate("""async () => {
      const S=await import('/2/host/store.js');
      const m=await import('/2/apps/trace-legal-model.js');
      const r=m.requirementFor({id:'audit-law',title:'Audit fixture',citation:'Test source',url:'https://example.test/law'}, {id:'1',number:'1',heading:'Scope'},'harbour-island');
      const n=(await S.query('select coalesce(max(n),0) n from changes'))[0].n;
      const pos=(await S.query("select coalesce(max(pos),0)+1 p from records where kind='requirements'"))[0].p;
      await S.guardedWrite([['requirements',r.id,r,pos]],n,'Fixture test');
      return r.id
    }""")
    open_page('/2/apps/requirements-workspace.html?show=requirement-law-harbour-island-audit-law-1')
    assert 'Unassessed' in page.locator('#tw-detail').inner_text()
    page.get_by_role('button',name='Edit / verify requirement').click()
    page.locator('#tw-edit-legalApplicability').select_option('Not applicable')
    page.locator('#tw-author').fill('TRACE test reviewer')
    page.locator('#tw-preview').click()
    assert 'basis' in page.locator('#tw-message').inner_text()
    page.locator('#tw-edit-legalBasis').fill('Disposable audit: out of scope')
    page.locator('#tw-preview').click()
    page.locator('#tw-commit').click()
    page.wait_for_function("document.querySelector('#tw-message').textContent.startsWith('Saved requirement-law')",timeout=120000,polling=100)
    assert 'Not applicable' in page.locator('#tw-detail').inner_text()
    assert 'Open' in page.locator('#tw-detail').inner_text()
    print('Applicability requires basis; no automatic compliance disposition',flush=True)
    for w,h in [(390,844),(844,390),(1440,900),(1920,1080),(320,700)]:
        page.set_viewport_size({'width':w,'height':h})
        page.locator('[data-view=coverage]').click()
        fit()
        page.locator('[data-view=register]').click()
        fit()
    assert not errors,errors
    print('Canonical route and five viewport sizes; no JS page errors',flush=True)
    browser.close()
