"""Disposable store: exercise both specialized workspaces, real persistence and layout."""
import argparse
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True,accept_downloads=True)
    errors=[]
    page.on('pageerror',lambda e:(errors.append(str(e)),print('page error:',e,flush=True)))
    def open_page(path):
        page.goto(a.base+'/2/apps/'+path,wait_until='domcontentloaded')
        page.wait_for_function("document.querySelector('#comm-workspace')&&!document.querySelector('#comm-workspace').hidden",polling=100,timeout=120000)
        print('Opened',path,flush=True)
    def fit():
        size=page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
        assert size['scroll']<=size['width']+1,size
    def save_form():
        page.locator('#comm-reviewer').fill('Audit Reviewer')
        page.locator('#comm-editor button',has_text='Review changes').click()
        page.locator('#comm-preview button',has_text='Save reviewed changes').click()
        page.wait_for_function("document.querySelector('#comm-message').textContent.includes('Saved to shared')",polling=100,timeout=120000)
    open_page('commitment-workspace.html?show=commitment-hi-01')
    fit()
    assert 'Immersed-tube tunnel' in page.locator('#comm-inspector h2').inner_text()
    assert '150 parent references' in page.locator('#comm-summary-note').inner_text()
    assert 'Accepted' in page.locator('#comm-inspector').inner_text()
    page.locator('#comm-inspector button',has_text='Edit record').click()
    page.locator('#comm-editor [name=value]').fill('1214000000')
    assert page.locator('#comm-editor [name=wbs]').get_attribute('list')=='comm-wbs-candidates'
    page.locator('#comm-editor [name=wbs]').fill('harbour-island-tunnel.2')
    page.locator('#comm-link-value').fill('https://example.test/review,a')
    page.locator('#comm-inspector button',has_text='Attach').click()
    page.wait_for_function("document.querySelector('#comm-message').textContent.includes('Link staged')",polling=100)
    save_form()
    assert '$1,214,000,000' in page.locator('#comm-inspector').inner_text()
    link=page.locator('#comm-related a[href="https://example.test/review,a"]')
    link.wait_for()
    assert link.get_attribute('rel')=='noopener noreferrer'
    page.reload(wait_until='domcontentloaded');page.wait_for_function("document.querySelector('#comm-workspace')&&!document.querySelector('#comm-workspace').hidden",polling=100,timeout=120000)
    assert '$1,214,000,000' in page.locator('#comm-inspector').inner_text()
    page.locator('#comm-inspector summary',has_text='Show recent').click()
    page.wait_for_function("document.querySelector('#comm-inspector details').textContent.includes('Audit Reviewer')",polling=100)
    page.select_option('#comm-view','vendor')
    assert page.locator('.comm-rollups details').count()>0
    page.select_option('#comm-view','register')
    page.select_option('#comm-reference','reference')
    assert '150 shown' in page.locator('#comm-count').inner_text()
    with page.expect_download() as download:
        page.click('#comm-export')
    assert 'commitments' in download.value.suggested_filename
    print('Commitments: financial edit, URL link, reload, revision log, vendor drill and CSV pass',flush=True)
    open_page('document-workspace.html?kind=deliverables&show=deliverable-hi-tube-t07')
    assert 'Trench final turnover index' in page.locator('#comm-inspector h2').inner_text()
    page.locator('#comm-inspector button',has_text='Edit record').click()
    page.select_option('#comm-editor [name=status]','Accepted')
    page.locator('#comm-editor [name=reviewReference]').fill('TEST disposition only')
    page.locator('#comm-editor [name=reviewNote]').fill('Disposable review evidence test.')
    page.locator('#comm-accept').check()
    save_form()
    assert 'Accepted' in page.locator('#comm-inspector').inner_text()
    page.locator('#comm-tabs button',has_text='Design packages').click()
    page.locator('#comm-search').fill('T4 structure')
    page.locator('.comm-row').first.click()
    page.locator('#comm-inspector button',has_text='Edit record').click()
    page.locator('#comm-editor [name=rev]').fill('AUDIT')
    save_form()
    assert 'AUDIT' in page.locator('#comm-inspector').inner_text()
    page.locator('#comm-tabs button',has_text='Submittals').click()
    page.select_option('#comm-view','queue')
    assert page.locator('.comm-queue section').count()>0
    for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
        page.set_viewport_size({'width':w,'height':h});fit()
    print('Documents: guarded deliverable acceptance, package revision, review queue and four viewport sizes pass',flush=True)
    page.locator('#comm-tabs button',has_text='Documents ·').click()
    page.locator('#comm-add').click()
    page.locator('#comm-editor [name=title]').fill('Audit document')
    page.locator('#comm-editor [name=documentNo]').fill('AUD-001')
    page.locator('#comm-editor [name=rev]').fill('A')
    page.locator('#comm-link-value').fill('hi-island-fill')
    page.locator('#comm-inspector button',has_text='Attach').click()
    page.wait_for_function("document.querySelector('#comm-message').textContent.includes('Link staged')",polling=100)
    save_form()
    docid=page.locator('#comm-inspector').get_attribute('data-record-id')
    assert docid.startswith('document-'),docid
    assert 'Audit document' in page.locator('#comm-inspector h2').inner_text()
    open_page('document-workspace.html?show='+docid)
    assert 'Audit document' in page.locator('#comm-inspector h2').inner_text()
    page.locator('#comm-inspector button',has_text='Edit record').click()
    page.locator('#comm-editor [name=rev]').fill('B')
    save_form()
    assert 'Revision' in page.locator('#comm-inspector').inner_text()
    page.locator('#comm-related a',has_text='Open conceptual drawing').wait_for()
    assert not errors,errors
    print('Standalone document create, unique number, deep-link kind recognition, revision and conceptual source links pass',flush=True)
    b.close()
