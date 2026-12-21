"""Disposable-browser audit for the real SQLite knowledge workspaces."""
import argparse
import contextlib
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser()
p.add_argument('--base')
p.add_argument('--chrome',default='/usr/bin/chromium')
p.add_argument('--screenshots')
a=p.parse_args()
root=Path(__file__).resolve().parents[2]
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
    def log_message(self,*args):pass
@contextlib.contextmanager
def base():
    if a.base:
        yield a.base
    else:
        with http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler) as srv:
            threading.Thread(target=srv.serve_forever,daemon=True).start()
            try:yield 'http://127.0.0.1:'+str(srv.server_port)
            finally:srv.shutdown()
with base() as origin,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:print('browser error:',e.text,flush=True) if e.type=='error' else None)
    def open_page(view,id):
        page.goto(origin+'/2/apps/knowledge-workspace.html?view='+view+'&show='+id,wait_until='domcontentloaded')
        page.wait_for_function("document.querySelector('#workspace') && !document.querySelector('#workspace').hidden",timeout=120000,polling=250)
        page.wait_for_function("document.querySelector('#detail form')",timeout=30000,polling=200)
    def fit():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
    def fits():
        for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
            page.set_viewport_size({'width':w,'height':h})
            fit()
            if a.screenshots:
                page.screenshot(path=os.path.join(a.screenshots,f'knowledge-{page.get_by_role("heading",level=1).inner_text().split()[0]}-{w}.png'))
        page.set_viewport_size({'width':390,'height':844})
    def wait_message(text):page.get_by_role('status').filter(has_text=text).wait_for(timeout=60000)
    def read_record(kind,id):
        return page.evaluate("""async ([kind,id])=>{const S=await import('../host/store.js');return (await S.query('select data,pos from records where kind=? and id=?',[kind,id]))[0]}""",[kind,id])
    def exact_picker(section,id):
        section.get_by_placeholder('Find activity, package, requirement, work record…').fill(id)
        section.get_by_role('button',name='Choose exact ID').click()
    open_page('assumptions','assumption-hi-01')
    assert page.locator('#detail').get_by_role('heading',name='A tower floor every five days on T2 and T3').count()==1
    fits()
    before=read_record('assumptions','assumption-hi-01')
    page.locator('#actor').fill('Knowledge audit reviewer')
    page.get_by_label('Disposition').select_option('Validated')
    page.get_by_label('Review reason / verification result').fill('Disposable audit: reviewed the fictitious T1 cycle log.')
    page.get_by_role('button',name='Save reviewed changes').click()
    wait_message('Saved assumption.')
    result=read_record('assumptions','assumption-hi-01')
    import json
    r=json.loads(result['data'])
    assert r['status']=='Validated' and r['reviewedBy']=='Knowledge audit reviewer'
    assert r['reviewNote'].startswith('Disposable audit') and result['pos']==before['pos']
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("document.querySelector('#workspace') && !document.querySelector('#workspace').hidden",timeout=120000,polling=250)
    assert page.get_by_label('Disposition').input_value()=='Validated'
    page.locator('#actor').fill('Knowledge audit reviewer')
    page.get_by_placeholder('Find related record or paste HTTPS URL').fill('https://example.org/knowledge-audit')
    page.get_by_role('button',name='Add exact ID / HTTPS').click()
    wait_message('Link saved.')
    assert page.get_by_role('link',name='https://example.org/knowledge-audit').get_attribute('rel')=='noopener noreferrer'
    assert 'https://example.org/knowledge-audit' in json.loads(read_record('assumptions','assumption-hi-01')['data'])['links']
    print('Assumption review persisted with author, reason, original position; safe link added.',flush=True)

    open_page('lessons','lesson-hi-field-site-quay-02')
    assert page.locator('#detail').get_by_text('Proposed / unverified',exact=True).count()>=1
    assert page.locator('#summary').get_by_text('Proposed / unverified',exact=True).count()==1
    fits()
    page.locator('#actor').fill('Knowledge audit reviewer')
    page.get_by_role('button',name='Back to records').click()
    assert page.locator('#rows').is_visible() and not page.locator('#inspector').is_visible()
    discovery=page.locator('#discovery')
    exact_picker(discovery,'activity-hi-quay-pad')
    assert page.locator('#rows').get_by_text('Shared terms:',exact=False).count()>0
    # The selected discovery target carries into the individual lesson's explicit application area.
    selected=page.locator('#rows [data-record=lesson-hi-field-site-quay-02]')
    if not selected.count():
        # The library may contain more matches than one page; filter by the exact lesson ID.
        page.locator('#query').fill('lesson-hi-field-site-quay-02')
    if not selected.count():
        page.get_by_role('button',name='Show all lessons').click()
        page.locator('#query').fill('lesson-hi-field-site-quay-02')
    selected.click()
    assert page.locator('#inspector').is_visible() and not page.locator('#rows').is_visible()
    # If the direct match wasn't present, explicitly choose the target in the detail instead.
    if not page.get_by_text('Plan a follow-up to apply this lesson',exact=True).count():
        exact_picker(page.locator('#detail'), 'activity-hi-quay-pad')
    page.get_by_text('Plan a follow-up to apply this lesson',exact=True).click()
    plan=page.locator('details').filter(has=page.locator('summary').get_by_text('Plan a follow-up to apply this lesson',exact=True))
    plan.get_by_label('Action owner').fill('Audit planner')
    plan.get_by_label('Due date').fill('2027-04-22')
    plan.get_by_label('What needs to be done').fill('Disposable audit: try survey-readiness check on pad work.')
    plan.get_by_role('button',name='Create linked action').click()
    wait_message('Linked follow-up action created')
    action=page.evaluate("""async ()=>{const S=await import('../host/store.js');const r=await S.query("select data,pos from records where kind='actions' and json_extract(data,'$.title')=?",['Disposable audit: try survey-readiness check on pad work.']);return r[0]}""")
    generated=json.loads(action['data'])
    assert generated['from']=='lesson-hi-field-site-quay-02' and generated['links']=='activity-hi-quay-pad' and generated['status']=='Open'
    before=read_record('lessons','lesson-hi-field-site-quay-02')
    page.get_by_text('Record an actual application and its feedback',exact=True).click()
    form=page.locator('details').filter(has=page.locator('summary').get_by_text('Record an actual application and its feedback',exact=True))
    form.get_by_label('What was implemented').fill('Disposable audit: performed survey-readiness check.')
    form.get_by_label('Observed result / feedback').fill('The sample check found a missing benchmark.')
    form.get_by_label('Existing follow-up to close (optional)').select_option(generated['id'])
    form.get_by_role('button',name='Save application feedback').click()
    wait_message('linked action marked Done')
    l=read_record('lessons','lesson-hi-field-site-quay-02')
    assert json.loads(l['data'])['applied'].startswith(json.loads(before['data'])['applied'])
    assert 'missing benchmark' in json.loads(l['data'])['applied'] and l['pos']==before['pos']
    done=read_record('actions',generated['id'])
    assert json.loads(done['data'])['status']=='Done' and done['pos']==action['pos']
    assert page.locator('#detail').get_by_text('Outcome noted',exact=True).count()==1
    print('Lesson discovery with shared terms; real linked action, feedback and atomic close observed in SQLite.',flush=True)
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("document.querySelector('#workspace') && !document.querySelector('#workspace').hidden",timeout=120000,polling=250)
    assert 'missing benchmark' in page.locator('#detail').inner_text()
    # Force a competing edit between the page's source revision and its attempted save.
    page.locator('#actor').fill('Stale audit reviewer')
    page.get_by_text('Edit lesson source text and category',exact=True).click()
    page.get_by_label('What we do differently now').fill('This stale draft must not win')
    page.evaluate("""async ()=>{const S=await import('../host/store.js');const x=(await S.query("select data,pos,(select max(n) from changes) revision from records where kind='lessons' and id='lesson-hi-field-site-quay-02'"))[0];const r=JSON.parse(x.data);r.learned='Competing edit preserved';await S.guardedWrite([['lessons',r.id,r,x.pos]],Number(x.revision),'Competing editor')}""")
    page.get_by_role('button',name='Save reviewed changes').click()
    wait_message('Not saved:')
    assert json.loads(read_record('lessons','lesson-hi-field-site-quay-02')['data'])['learned']=='Competing edit preserved'
    assert not errors,errors
    print('Stale write rejected; competing source retained.',flush=True)
    # New lesson capture uses the existing schema; no fabricated completion status.
    page.goto(origin+'/2/apps/knowledge-workspace.html?view=lessons',wait_until='domcontentloaded')
    page.wait_for_function("document.querySelector('#workspace') && !document.querySelector('#workspace').hidden",timeout=120000,polling=250)
    page.get_by_role('button',name='Capture lesson',exact=True).click()
    page.locator('#actor').fill('Audit capture')
    capture=page.locator('#detail form')
    capture.get_by_label('Lesson',exact=True).fill('Disposable audit lesson')
    capture.get_by_label('Project',exact=True).select_option('harbour-island')
    capture.get_by_label('Category',exact=True).select_option('Design')
    capture.get_by_label('What happened').fill('Example work exposed a coordination issue.')
    capture.get_by_label('What we do differently now').fill('Check coordination before issue.')
    capture.get_by_role('button',name='Create record').click()
    wait_message('Saved lesson.')
    r=page.evaluate("""async ()=>{const S=await import('../host/store.js');return JSON.parse((await S.query("select data from records where kind='lessons' and json_extract(data,'$.title')=?",['Disposable audit lesson']))[0].data)}""")
    assert r['category']=='Design' and r['project']=='harbour-island' and 'status' not in r and not r.get('applied')
    page.get_by_role('button',name='Assumption review').click()
    page.get_by_role('button',name='New assumption',exact=True).click()
    capture=page.locator('#detail form')
    capture.get_by_label('Assumption',exact=True).fill('Disposable audit assumption')
    capture.get_by_label('Basis / supporting facts').fill('Pending example design evidence.')
    capture.get_by_label('Accountable owner').fill('Audit planner')
    capture.get_by_label('Verify by').fill('2027-04-21')
    capture.get_by_label('Consequence if wrong').fill('Revise coordination.')
    capture.get_by_role('button',name='Create record').click()
    wait_message('Saved assumption.')
    r=page.evaluate("""async ()=>{const S=await import('../host/store.js');return JSON.parse((await S.query("select data from records where kind='assumptions' and json_extract(data,'$.title')=?",['Disposable audit assumption']))[0].data)}""")
    assert r['status']=='Open' and r['made']=='2027-04-19' and r['owner']=='Audit planner'
    print('Real assumption and lesson capture persisted; no invented lesson status.',flush=True)
    print('Four viewports in both views; replay persisted feedback; no page errors.',flush=True)
    browser.close()
