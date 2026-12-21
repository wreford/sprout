"""Actual SITE entry point, isolated fictional dataset. No real project writes."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);p.add_argument('--screens',default='/tmp');p.add_argument('--require-fine',action='store_true');a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=1);errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('https://tile.openstreetmap.org/**',lambda route:route.abort())
    page.goto(a.base+'/app/site/?project=harbour-island&show=construction-work-area-hi-towers-2',wait_until='domcontentloaded')
    page.wait_for_function('document.body.dataset.idle==="1"',timeout=90000)
    def turn(action):
        v=page.evaluate('+document.body.dataset.views');action()
        page.wait_for_function('v=>+document.body.dataset.views>v&&document.body.dataset.idle==="1"',arg=v,timeout=60000)
    turn(lambda:page.get_by_role('combobox',name='SITE view').select_option('map'))
    turn(lambda:page.get_by_role('combobox',name='Construction work area').select_option(''))
    turn(lambda:page.get_by_role('combobox',name='Model detail').select_option('#site-assemblies'))
    m=page.locator('.v-map')
    page.wait_for_function('document.querySelector(".v-map")?._ui?.n?.items?.length===459')
    assert m.evaluate('e=>e._ui.n.dated&&e._ui.n.backdrop.length===1')
    assert sum(m.evaluate('e=>e._ui.n.items.map(x=>x.shapes.length)'))==580
    # The island is framed by default; the corridor remains available on
    # demand. Camera-only fit never changes the selected records or geometry.
    turn(lambda:page.get_by_role('combobox',name='SITE view').select_option('model'))
    global_scene=page.locator('.v-scene')
    global_scene.locator('canvas').wait_for(timeout=60000)
    page.wait_for_function("document.querySelector('.v-scene')?.dataset.totalShapes==='580'")
    core=global_scene.evaluate('e=>e._ui.cam.position.distanceTo(e._ui.ctl.target)')
    page.get_by_role('button',name='Fit all',exact=True).click()
    all_distance=global_scene.evaluate('e=>e._ui.cam.position.distanceTo(e._ui.ctl.target)')
    assert all_distance>core*1.2
    page.get_by_role('button',name='Fit island',exact=True).click()
    assert abs(global_scene.evaluate('e=>e._ui.cam.position.distanceTo(e._ui.ctl.target)')-core)<.001
    assert global_scene.evaluate('e=>e.dataset.totalShapes')=='580'
    turn(lambda:page.get_by_role('combobox',name='SITE view').select_option('map'))
    assert page.get_by_role('combobox',name='Find a component').locator('option').count()<=82
    search=page.locator('input[placeholder="Search model"]')
    assert search.count()==1
    turn(lambda:search.fill('ferry'))
    assert page.get_by_role('combobox',name='Find a component').locator('option').count()<80
    turn(lambda:search.fill(''))
    page.locator('.site-layers').click()
    page.get_by_text('Model structure extents',exact=True).click()
    page.get_by_role('button',name='Inspect map',exact=True).click()
    page.wait_for_function('document.querySelector(".v-map")?._ui?.gis?.projected.some(x=>x.l.derived)')
    assert m.evaluate('e=>e._ui.gis.modelLayers.flatMap(l=>l.features).length')==457
    page.screenshot(path=a.screens+'/SITE-dated-assemblies-map.png')
    # Select a real visible footprint by its projected centre. The actual inspector
    # must identify an existing model record; selecting it must use that exact ID.
    point=m.evaluate("""e=>{const u=e._ui;const r=u.c.getBoundingClientRect();const f=u.gis.projected.find(x=>x.l.derived&&x.type==='poly'&&x.data[0].every(p=>p[0]>2&&p[0]<r.width-2&&p[1]>2&&p[1]<r.height-2));if(!f)return null;const [x,y]=f.data[0].reduce((a,p)=>[a[0]+p[0],a[1]+p[1]],[0,0]).map(v=>v/f.data[0].length);return [r.left+x,r.top+y]}""")
    assert point, 'no visible test footprint'
    page.locator('.site-layers').click()
    page.mouse.click(*point)
    page.get_by_role('button',name='Select model item').wait_for(timeout=10000)
    selected=m.evaluate('e=>{const g=e._ui.gis;return g.data.find(l=>l.id===g.selected.layer).features[g.selected.feature].modelElement}')
    turn(lambda:page.get_by_role('button',name='Select model item').click())
    assert m.evaluate('e=>e._ui.n.items.find(x=>x.chosen)?.id')==selected
    turn(lambda:page.get_by_role('combobox',name='Construction work area').select_option('construction-work-area-hi-towers-2'))
    turn(lambda:page.get_by_role('combobox',name='Model detail').select_option('#area-leaves'))
    assert m.evaluate('e=>e._ui.n.items.length')==1560
    assert page.get_by_role('combobox',name='Find a component').locator('option').count()<=82
    turn(lambda:page.get_by_role('combobox',name='Model detail').select_option('hi-tower-t2'))
    turn(lambda:page.get_by_role('combobox',name='Subassembly / floor band').select_option('#leaf:hi-tower-t2'))
    assert m.evaluate('e=>e._ui.n.items.length')>280
    turn(lambda:page.get_by_role('combobox',name='SITE view').select_option('model'))
    scene=page.locator('.v-scene');scene.locator('canvas').wait_for(timeout=60000)
    page.screenshot(path=a.screens+'/SITE-full-dated-tower.png')
    turn(lambda:page.get_by_role('combobox',name='Subassembly / floor band').select_option('hi-tower-t2'))
    turn(lambda:page.get_by_role('button',name='LOD 3 · Fine detail').click())
    page.wait_for_function('document.querySelector(".v-scene")?._ui?.n?.fine===true')
    assert scene.evaluate('e=>e._ui.n.items.reduce((n,r)=>n+r.shapes.length,0)')>10
    if a.require_fine:
        # Perf renderer exposes actual submitted fine solids separately from canonical rows.
        page.wait_for_function('(()=>{const e=document.querySelector(".v-scene");return +e?.dataset.totalShapes>e?._ui?.n?.items?.reduce((n,r)=>n+r.shapes.length,0)})()')
    page.screenshot(path=a.screens+'/SITE-tower-fine-detail.png')
    assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
    assert not errors,errors
    print('390x844: site-wide dated assembly, capped search, GIS linked select, CWA LOD2 and focused LOD3 controls passed',flush=True)
    b.close()
