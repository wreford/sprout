"""Browser test against locally served TaskIAP; no production writes."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
 c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 page=c.new_page()
 page.on('pageerror',lambda err: print('PAGE ERROR',err))
 page.goto(a.base+'/2/apps/pack.html?project=harbour-island&create=1&cwa=construction-work-area-hi-tunnel-1&element=hi-tunnel-tube--d-joint-01')
 page.wait_for_selector('#pc-name',timeout=120000)
 print('creator loaded',page.locator('#pc-count').inner_text())
 assert page.locator('#pc-count').inner_text().startswith('1 selected')
 page.locator('#pc-name').fill('Joint one test IWP')
 page.locator('#pc-notes').fill('Survey joint one, no installation release.')
 page.locator('#pc-check').check()
 page.on('dialog',lambda d:d.accept('Test planner'))
 page.locator('#pc-submit').click()
 page.wait_for_function("!document.querySelector('#pack-create-dialog').open || document.querySelector('#pc-error').textContent",timeout=120000)
 if page.locator('#pack-create-dialog').evaluate('(e)=>e.open'):
  raise AssertionError(page.locator('#pc-error').inner_text())
 page.wait_for_function("document.querySelector('#detail h2')?.textContent==='Joint one test IWP'",timeout=120000)
 package=page.url.split('show=')[1].split('&')[0]
 print('package created:',package)
 res=page.evaluate("""async id=>{const s=await import('/2/host/store.js');const rows=await s.query("select kind,id,data from records where id=? or id like '%joint-01' or id='activity-hi-tunnel-tube'",[id]);return rows.map(r=>({...r,data:JSON.parse(r.data)}));}""",package)
 row=next(r['data'] for r in res if r['kind']=='wbs' and r['id']==package)
 assert row['status']=='Planned' and row['parent']=='construction-work-package-hi-tunnel-1.2'
 assert row['modelElementIds']==['hi-tunnel-tube--d-joint-01']
 component=next(r['data'] for r in res if r['id']==row['componentIds'][0])
 assert component['wbs']==package
 activity=next(r['data'] for r in res if r['id']=='activity-hi-tunnel-tube')
 assert activity['wbs']=='construction-work-package-hi-tunnel-1.2'
 print('DB relationships verified')
 page.reload();page.wait_for_function("document.querySelector('#detail h2')?.textContent==='Joint one test IWP'",timeout=120000)
 print('reopened after reload',page.locator('#detail h2').inner_text())
 page.goto(a.base+'/2/apps/wbs.html');page.wait_for_timeout(2500)
 r=page.evaluate("""async id=>{const s=await import('/2/host/store.js');return (await s.query("select id from records where kind='wbs' and id=?",[id]))[0]?.id;}""",package)
 assert r==package
 print('SCOPE shared database sees same package')
 b.close()
