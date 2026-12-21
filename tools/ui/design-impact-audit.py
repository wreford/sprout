"""Exercise real design-impact review, native forecast and guarded local writes."""
import argparse,json
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[];page.on('pageerror',lambda x:errors.append(str(x)))
 page.goto(a.base+'/2/apps/site-placement.html?project=harbour-island&model=harbour-island&object=hi-tower-t2')
 page.wait_for_function("document.querySelector('#status')?.textContent.includes('ready')",timeout=120000)
 page.locator('#assembly').select_option('hi-tower-t2')
 page.locator('#north').fill('-145')
 page.locator('#design-impact').click()
 page.wait_for_selector('#di-work:visible',timeout=120000)
 assert 'target=' in page.url.split('#')[1]
 assert page.locator('#di-north').input_value()=='-145'
 assert '444' in page.locator('#di-kpis').inner_text()
 assert page.locator('#di-interfaces a').count()>0
 print('Placement handoff and fixed infrastructure screen',flush=True)
 for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':w,'height':h})
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,h)
 page.set_viewport_size({'width':390,'height':844})
 page.locator('#di-search').fill('outrigger')
 row=page.locator('[data-record-id="requirement-hi-303"]')
 row.locator('input').check()
 page.locator('#di-search').fill('')
 page.locator('#di-activity').select_option('activity-hi-t2-structure')
 page.locator('#di-days').fill('10')
 page.locator('#di-run').click()
 page.wait_for_function("document.querySelector('#di-forecast').textContent.includes('native runs') || document.querySelector('#di-forecast').textContent.includes('Not modelled:')",timeout=120000)
 assert '500 native runs' in page.locator('#di-forecast').inner_text(),page.locator('#di-forecast').inner_text()
 print('Native forecast',page.locator('#di-forecast').inner_text()[:240],flush=True)
 for key,val in {'estimate-desc':'Rework allowance','qty':'12','unit':'m','rate':'100','allowance':'10','reason':'Fictional design assessment','who':'Reviewer'}.items():
  page.locator('#di-'+key).fill(val)
 page.locator('#di-action summary').click()
 page.locator('#di-action-owner').fill('Planner')
 page.locator('#di-action-due').fill('2027-04-20')
 grab=lambda:page.evaluate("""async()=>{const S=await import('/2/host/store.js');return await S.query("select kind,id,data,pos from records where kind in ('model-elements','components','activities','requirements','commitments','laydown','model-sites') order by kind,id")}""")
 drafts=lambda:page.evaluate("""async()=>{const S=await import('/2/host/store.js');return (await S.query("select data from records where kind='changes' and id like 'change-design-%'")).map(r=>JSON.parse(r.data))}""")
 before=grab()
 page.locator('#di-save').click()
 page.wait_for_selector('#di-review:visible',timeout=3000)
 page.locator('#di-commit').click()
 page.wait_for_function("document.querySelector('#di-status').textContent.includes('saved and verified')",timeout=60000)
 assert before==grab()
 d=drafts()[0]
 assert d['status']=='Draft' and d['value']==1320 and 'requirement-hi-303' in d['links'],d
 assert d['designImpact']['schedule']['result']['runs']==500
 action=page.evaluate("""async(id)=>{const S=await import('/2/host/store.js');return await S.query("select id from records where kind='actions' and data->>'from'=?",[id])}""",d['id'])
 assert len(action)==1
 print('Draft + action persisted; original records untouched',flush=True)
 page.reload();page.wait_for_selector('#di-work:visible',timeout=120000)
 page.locator('#di-reason').fill('Reviewed concept placement');page.locator('#di-who').fill('Reviewer')
 page.locator('#di-apply').click()
 page.wait_for_selector('#di-review:visible',timeout=3000)
 assert '444 geometry members' in page.locator('#di-review-content').inner_text()
 page.locator('#di-commit').click()
 page.wait_for_function("document.querySelector('#di-status').textContent.includes('saved and verified')",timeout=60000)
 after=grab()
 assert len(before)==len(after)
 assert sum(x!=y for x,y in zip(before,after))==444
 assert all(x==y for x,y in zip(before,after) if x['kind']!='model-elements')
 assert len(drafts())==2
 page.goto(a.base+'/2/apps/site-inspect.html?project=harbour-island&model=harbour-island&object=hi-tower-t2')
 page.wait_for_function("document.querySelector('#detail')?.textContent.includes('Tower T2')",timeout=120000)
 assert '-145' in page.locator('#detail').inner_text()
 assert not errors,errors
 print('PASS reviewed atomic placement, independent project records unchanged, inspector + four display widths',flush=True)
 b.close()
