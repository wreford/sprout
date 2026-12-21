"""Exercise the actual native SITE WBS scope and LOD controls on phone and desktop."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(390,844),(1440,900)]:
        page=b.new_page(viewport={'width':w,'height':h});errors=[]
        page.on('pageerror',lambda e:errors.append(e.stack))
        page.route('https://tile.openstreetmap.org/**',lambda route:route.abort())
        page.goto(a.base+'/2/apps/site.html?project=harbour-island&show=construction-work-area-hi-towers-2',wait_until='domcontentloaded')
        page.wait_for_function('document.body.dataset.idle==="1"',timeout=90000)
        scene=page.locator('.v-scene')
        scene.locator('canvas').wait_for(timeout=60000)
        page.wait_for_function('document.querySelector(".v-scene")?._ui?.n?.cwa==="construction-work-area-hi-towers-2"')
        ids=scene.evaluate('e=>e._ui.n.items.map(x=>x.id)')
        assert ids==['hi-tower-t1','hi-tower-t2','hi-tower-t3','hi-tower-t4','hi-tower-t5'],ids
        assert scene.evaluate('e=>e._ui.extras.length')==1
        assert 'create=1&cwa=construction-work-area-hi-towers-2' in page.get_by_role('link',name='Create work package').get_attribute('href')
        def turn(action):
            v=page.evaluate('+document.body.dataset.views');action()
            page.wait_for_function('v=>+document.body.dataset.views>v&&document.body.dataset.idle==="1"',arg=v,timeout=60000)
        turn(lambda:page.get_by_role('combobox',name='Model detail').select_option('hi-tower-t2'))
        assert scene.evaluate('e=>e._ui.n.items.length')>10
        assert scene.evaluate('e=>e._ui.n.focus')=='hi-tower-t2'
        sub=page.get_by_role('combobox',name='Subassembly / floor band')
        subid=sub.locator('option').nth(1).get_attribute('value')
        turn(lambda:sub.select_option(subid))
        assert scene.evaluate('e=>e._ui.n.focus')==subid
        assert scene.evaluate('e=>e._ui.n.items.length')>0
        turn(lambda:page.get_by_role('combobox',name='SITE view').select_option('map'))
        view=page.locator('.v-map')
        assert view.evaluate('e=>e._ui.n.cwa')=='construction-work-area-hi-towers-2'
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        turn(lambda:page.get_by_role('combobox',name='Construction work area').select_option('construction-work-area-hi-tunnel-1'))
        assert view.evaluate('e=>e._ui.n.cwa')=='construction-work-area-hi-tunnel-1'
        assert view.evaluate('e=>e._ui.n.items.some(x=>x.id==="hi-tunnel-tube")')
        assert view.evaluate('e=>e._ui.z')<18 # fit the actual 1.556 km long tube, not just the portal
        assert not errors,errors
        print(w,h,'CWA linked scope, LOD 0/1/2, extent, map and PACK link passed',flush=True)
        page.close()
    b.close()
