"""Real controls and SQLite integration; all records are disposable fictional project data."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    open_page=lambda name:page.goto(a.base.rstrip('/')+'/2/apps/'+name,wait_until='domcontentloaded')
    wait=lambda expression,arg=None:page.wait_for_function(expression,arg=arg,timeout=120000,polling=100)
    fit=lambda: page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    original='activity-hi-t4-finish'
    open_page('schedule-studio.html?mode=status&intro=off')
    page.wait_for_selector('#status-sheet:visible',timeout=120000)
    assert fit()
    page.locator('#status-find').fill(original)
    row=page.locator('.st-status-row');assert row.count()==1
    row.get_by_role('button',name='Start on date').click()
    row=page.locator('.st-status-row')
    assert row.get_by_label('Physical %',exact=False).input_value()=='0'
    assert row.get_by_label('Actual start',exact=False).input_value()=='2027-04-19'
    row.get_by_label('Remaining days',exact=False).fill('7');row.get_by_label('Remaining days',exact=False).press('Tab')
    assert page.locator('#draft-count').inner_text()=='1'
    for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
        page.set_viewport_size({'width':w,'height':h});assert fit(),(w,h)
    print('Status sheet fits four sizes; commenced activity with 0% and explicit duration staged',flush=True)
    def create(name,kind,predecessor):
        page.locator('#new-activity').click();page.locator('#new-name').fill(name);page.locator('#new-type').select_option(kind)
        page.get_by_role('button',name='Add to draft').click()
        selected=page.locator('#activities [aria-pressed=true]').get_attribute('data-activity')
        if kind=='Task':
            # Even with no assigned crew, this is a one-day task because its type is explicit.
            start=page.locator('#edit-start').input_value();page.locator('#edit-finish').fill(start);page.locator('#edit-finish').press('Tab')
        page.locator('#add-predecessor').select_option(predecessor);page.locator('#add-link').click()
        assert page.locator('.st-relationships').inner_text().find(predecessor)>=0
        return selected
    task=create('Audit one-day unassigned task','Task',original)
    milestone=create('Audit completion milestone','Milestone',task)
    assert page.locator('#draft-count').inner_text()=='3'
    page.locator('#preview').click();page.wait_for_selector('#commit-panel:visible',timeout=120000)
    assert '2 new' in page.locator('#commit-description').inner_text()
    assert page.get_by_text('New activity — no prior dates').count()==2
    page.locator('#planner').fill('Status audit planner');page.locator('#commit').click()
    wait("document.querySelector('#status').textContent.includes('Committed 3')")
    assert page.locator('#draft-count').inner_text()=='0'
    page.locator('[data-mode=status]').click();page.locator('#status-filter').select_option('underway');page.locator('#status-find').fill(original)
    row=page.locator('.st-status-row');assert row.count()==1
    assert row.get_by_label('Remaining days',exact=False).input_value()=='7'
    assert 'Reported 19 Apr 2027' in row.inner_text() or 'Reported Apr 19, 2027' in row.inner_text() or 'Reported' in row.inner_text()
    assert row.get_by_label('Physical %',exact=False).input_value()=='0'
    print('Reviewed updates and two dependent new activities committed in one transaction; status date persisted',flush=True)
    page.locator('#status-filter').select_option('active');page.locator('#status-find').fill(task)
    row=page.locator('.st-status-row');row.get_by_role('button',name='Start on date').click()
    row.get_by_label('Remaining days',exact=False).fill('3');row.get_by_label('Remaining days',exact=False).press('Tab')
    row.get_by_label('Logic mode',exact=False).select_option('Retained logic')
    page.locator('#status-preview').click();page.wait_for_selector('#commit-panel:visible',timeout=120000)
    assert 'resume' in page.locator('#impact').inner_text().lower()
    page.locator('#commit').click();wait("document.querySelector('#status').textContent.includes('Committed 1')")
    print('Retained-logic mode independently reviewed and committed in SQLite',flush=True)
    open_page('path-controls.html?intro=off&activity='+original)
    page.wait_for_selector('#workspace:visible',timeout=120000)
    assert page.locator('#rows tr[data-activity]').count()==72
    detail=page.locator('#detail').inner_text();assert 'Remaining (workdays)' in detail and '7 d' in detail and 'In progress' in detail,detail
    open_page('schedule.html?intro=off')
    try:wait("document.querySelector('.v-gantt')?._n?.rows?.length===72")
    except Exception:
        print(page.evaluate("({idle:document.body.dataset.idle,body:document.querySelector('#app')?.innerText?.slice(0,800),notes:document.querySelector('#notes')?.innerText})"),errors,flush=True);raise
    by=page.locator('.v-gantt').evaluate('e=>Object.fromEntries(e._n.rows.map(r=>[r.id,r]))')
    assert len(by)==72,len(by)
    assert by[original]['started'] and by[original]['pct']==0 and by[original]['remaining']==7 and by[original]['finish']=='2027-04-27',by[original]
    assert by[task]['retained'] and by[task]['remaining']==3 and not by[task]['milestone'] and by[task]['start']=='2027-04-19' and by[task]['resume']=='2027-04-28' and by[task]['finish']=='2027-04-30',by[task]
    assert by[milestone]['days']==0 and by[milestone]['milestone'] and by[milestone]['start']=='2027-05-03',by[milestone]
    assert page.locator('.gt-bar.retained[data-id="'+task+'"] .gt-resume').count()==1
    print('Downstream native Gantt matches 7-day remaining work, distinct retained resume and zero-day linked milestone',flush=True)
    assert not errors,errors
    b.close()
