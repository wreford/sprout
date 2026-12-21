"""Actual SITE native event, retained geometry and map paint benchmark.
Run from the repository root with a local static server. --baseline reports
the same measurements without requiring the new retention instrumentation.
"""
import argparse,time,statistics
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);p.add_argument('--baseline',action='store_true');a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    # Benchmark locally: no external tiles, so the same map geometry is drawn.
    ctx.route('https://tile.openstreetmap.org/**',lambda route:route.abort())
    page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    t=time.monotonic();page.goto(a.base+'/2/apps/site.html',wait_until='domcontentloaded')
    page.frame_locator('.v-four-d iframe').locator('body[data-drawn="1"]').wait_for(timeout=90000)
    preview=round((time.monotonic()-t)*1000);page.wait_for_function('document.body.dataset.idle==="1"',timeout=90000)
    ready=round((time.monotonic()-t)*1000)
    print('preview ms',preview,'cold ready ms',ready,flush=True)
    worker={}
    def turn(label,action):
        v=page.evaluate('+document.body.dataset.views');start=time.monotonic();action()
        page.wait_for_function('v=>+document.body.dataset.views>v&&document.body.dataset.idle==="1"',arg=v,timeout=60000)
        ms=int(page.locator('body').get_attribute('data-ms'));worker.setdefault(label,[]).append(ms)
        print(label,round((time.monotonic()-start)*1000),'ms worker',ms,'patch',page.locator('body').get_attribute('data-drawn'),flush=True)
    turn('select',lambda:page.get_by_role('combobox',name='Find a component',exact=True).select_option('hi-tower-t2'))
    turn('tools',lambda:page.get_by_role('button',name='Tools',exact=True).click())
    opt=page.get_by_role('combobox',name='Model detail',exact=True)
    turn('detail',lambda:opt.select_option('hi-tower-t2'))
    scene=page.locator('.v-scene');scene.locator('canvas').wait_for(timeout=60000)
    if not a.baseline: page.wait_for_function('document.querySelector(".v-scene")?.dataset.geometryBuilds')
    picker=page.get_by_role('combobox',name='Find a component',exact=True)
    ids=picker.locator('option').evaluate_all('(a)=>a.map(e=>e.value)').copy()
    assert len(ids)==36,ids
    before=scene.evaluate('e=>({builds:e.dataset.geometryBuilds,group:e._ui.group.children.length,calls:e.dataset.drawCalls})')
    # Save a reference to a real underlying mesh; navigation must not replace it.
    scene.evaluate('e=>{e._retained=e._ui.group.children.find(m=>m.userData.id)}')
    for i in [1,2,1,3,2,1]:
        turn('detail select',lambda:picker.select_option(ids[i]))
    page.wait_for_timeout(250)
    after=scene.evaluate('e=>({builds:e.dataset.geometryBuilds,group:e._ui.group.children.length,calls:e.dataset.drawCalls,retained:e._ui.group.children.includes(e._retained)})')
    if not a.baseline:
        assert before['builds']==after['builds'] and after['retained'],(before,after)
    print('geometry',before,after,flush=True)
    turn('map',lambda:page.get_by_role('combobox',name='SITE view',exact=True).select_option('map'))
    canvas=page.locator('.site-canvas');canvas.wait_for(timeout=60000)
    # Let asynchronous terrain and GIS layer loads finish, not time the network.
    page.wait_for_function('document.querySelector(".v-map")?._ui?.ground?.length>0',timeout=30000)
    page.wait_for_timeout(300)
    # 24 wheel events in a single event-loop turn, exactly same net zoom on both builds.
    bursts=canvas.evaluate("""async c=>{
      const g=c.getContext('2d'),set=g.setTransform,p=c.getBoundingClientRect(),u=c.closest('.v-map')._ui;
      let paints=0;g.setTransform=function(...a){paints++;return set.apply(this,a)};
      const results=[];
      for(let trial=0;trial<5;trial++){
        paints=0;const t=performance.now();
        for(let i=0;i<24;i++)c.dispatchEvent(new WheelEvent('wheel',{deltaY:(trial%2?1:-1),clientX:p.x+p.width/2,clientY:p.y+p.height/2,bubbles:true,cancelable:true}));
        const dispatched=performance.now()-t;
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        results.push({paint:paints,dispatchMs:dispatched,totalMs:performance.now()-t});
      }
      g.setTransform=set;return results;
    }""")
    print('map zoom bursts',bursts,flush=True)
    if not a.baseline: assert all(x['paint']<=2 for x in bursts),bursts
    turn('overview',lambda:opt.select_option(''))
    frame=page.frame_locator('.v-four-d iframe');frame.locator('body[data-drawn="1"]').wait_for(timeout=90000)
    frame.locator('#model-settings').click();frame.get_by_role('button',name='Detailed',exact=True).click()
    f=page.frame(url=lambda u:'/2/lab/4d.html' in u)
    f.wait_for_function('fourD.info.look==="detailed"');page.wait_for_timeout(400)
    frame.get_by_role('button',name='Stylized',exact=True).click();frame.locator('#model-settings').click()
    frame.get_by_role('button',name='AWP',exact=True).click()
    assert f.evaluate('fourD.page.mode')=='awp'
    frame.get_by_role('button',name='4D',exact=True).click()
    assert f.evaluate('fourD.page.mode')=='build'
    assert not errors,errors
    print('median native worker ms',{k:statistics.median(v) for k,v in worker.items()},flush=True)
    print('PASS retained geometry, map burst, detailed look, and AWP',flush=True)
    ctx.close();b.close()
