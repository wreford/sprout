"""Synthetic XER exercise in an isolated browser; no production records."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
fixture=Path(__file__).resolve().parents[2]/'2/apps/fixtures/path-exchange-sample.xer'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True,accept_downloads=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    wait=lambda expression,arg=None:page.wait_for_function(expression,arg=arg,timeout=120000,polling=100)
    l=page.locator
    page.goto(a.base.rstrip('/')+'/2/apps/schedule-studio.html?intro=off',wait_until='domcontentloaded')
    page.wait_for_selector('#work:visible',timeout=120000)
    def review():
        l('#xer-open').click();l('#xer-file').set_input_files(str(fixture))
        page.wait_for_selector('#xer-options:visible',timeout=30000)
        l('#xer-source').select_option('100')
        l('#xer-build').click()
        assert l('#xer-stage').is_disabled(),l('#xer-review').inner_text()
        assert 'Blocking problems' in l('#xer-review').inner_text()
        l('#xer-assume').check();l('#xer-omit').check();l('#xer-build').click()
        assert 'Blocking problems' not in l('#xer-review').inner_text(),l('#xer-review').inner_text()
    review()
    assert l('#xer-summary').inner_text().startswith('4 activities')
    assert 'Relationships mapped' in l('#xer-review').inner_text()
    assert l('#xer-stage').is_enabled(),l('#xer-review').inner_text()
    for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(w,h)
    print('XER file selected; source mapping, blocker workflow, conversion review and four screen widths passed',flush=True)
    l('#xer-stage').click();assert l('#draft-count').inner_text()=='4'
    l('#preview').click();page.wait_for_selector('#commit-panel:visible',timeout=120000)
    assert '4 new' in l('#commit-description').inner_text()
    l('#planner').fill('XER audit planner');l('#commit').click()
    wait("document.querySelector('#status').textContent.includes('Committed 4')")
    print('Four imported activities reviewed in canonical forecast and committed in one transaction',flush=True)
    page.reload(wait_until='domcontentloaded');page.wait_for_selector('#work:visible',timeout=120000)
    review()
    assert l('#xer-stage').is_disabled(),l('#xer-review').inner_text()
    assert 'New drafts\n0' in l('#xer-review').inner_text() and 'Existing edits\n0' in l('#xer-review').inner_text(),l('#xer-review').inner_text()
    l('#xer-export').click()
    assert l('#xer-download').is_enabled()
    with page.expect_download() as info:l('#xer-download').click()
    f=info.value;content=Path(f.path()).read_text()
    assert f.suggested_filename.endswith('.xer') and 'XER-A' in content and 'PR_FS' in content and 'PR_SF' in content and '%E' in content
    print('Reloaded SQLite with stable activity identities, no duplicate drafts; prepared and downloaded XER',flush=True)
    assert not errors,errors
    b.close()
