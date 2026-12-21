from playwright.sync_api import sync_playwright
import argparse,json,time
parser=argparse.ArgumentParser();parser.add_argument('--base',default='http://127.0.0.1:8829');parser.add_argument('--chrome',default='/tmp/taskiap-browser-package/chromium');args=parser.parse_args()
BASE=args.base.rstrip('/')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.chrome,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE+'/2/apps/model-federation.html',wait_until='domcontentloaded')
 page.wait_for_function("document.querySelector('#status').textContent.includes('leaf envelopes')",timeout=120000)
 data=lambda:page.evaluate("""async()=>{let S=await import('/2/host/store.js');return await S.query("select kind,id,data,pos from records where kind in ('model-elements','model-sites','components','activities') order by kind,id")}""")
 before=data()
 page.locator('#importer summary').click()
 file={'format':'taskiap-site-envelopes-v1','source':'Mechanical sample','revision':'R1','units':'m','elements':[{'id':'duct-1','title':'Duct sample','ifc':'IfcDuctSegment','box':[-15,-10,-55,-50,5,9]}]}
 page.locator('#file').set_input_files({'name':'sample.json','mimeType':'application/json','buffer':json.dumps(file).encode()})
 page.locator('#mode').select_option('local')
 page.locator('#preview').click()
 page.locator('#store').click();page.locator('#reviewer').fill('Fictional modeller');page.locator('#apply').click()
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Saved independent')",timeout=60000)
 source_id=page.locator('#a').input_value()
 page.locator('#run').click();assert page.locator('#pairs button').count()>0
 assert 'Bounding' not in page.locator('#takeoff').inner_text() or 'IfcDuct' in page.locator('#takeoff').inner_text()
 page.locator('#issue-detail button').click();page.locator('#reviewer').fill('Fictional modeller');page.locator('#owner').fill('Coordination lead');page.locator('#apply').click()
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Saved coordination issue')",timeout=60000)
 page.locator('#run').click();assert page.locator('#issue-detail a').count()==1
 assert data()==before
 page.goto(BASE+'/2/apps/model-federation.html?project=harbour-island&source='+source_id);page.wait_for_function("document.querySelector('#status').textContent.includes('1 source revisions')",timeout=120000)
 assert page.locator('#a').input_value()==source_id
 page.locator('#run').click();assert page.locator('#issue-detail a').count()==1
 page.goto(BASE+'/2/apps/model-federation.html?project=harbour-island&show='+source_id);page.wait_for_function("document.querySelector('#status').textContent.includes('1 source revisions')",timeout=120000);assert page.locator('#a').input_value()==source_id
 for width,height in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':width,'height':height});assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,height)
 assert not errors,errors
 print('PASS source import, alignment, shared revision, candidate, traced issue, persistent status, official geometry unchanged, four viewports',flush=True)
 b.close()
