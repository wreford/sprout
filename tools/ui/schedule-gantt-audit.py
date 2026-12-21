"""Working schedule regression using a disposable browser and fictional store ONLY."""
import argparse,time,json
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    t=time.monotonic()
    page.goto(a.base.rstrip('/')+'/2/apps/schedule.html?intro=off',wait_until='domcontentloaded')
    page.wait_for_function("document.body.dataset.idle==='1' && document.querySelector('.gt-wrap .gt-bar')",timeout=120000,polling=100)
    print('Cold schedule ready',round(time.monotonic()-t,2),'s',flush=True)
    g=page.locator('.v-gantt');scope=lambda c:g.locator(c)
    wait=lambda expression,arg=None:page.wait_for_function(expression,arg=arg,timeout=30000,polling=100)
    click=lambda c:scope(c).click()
    select=lambda c,v:scope(c).select_option(v)
    rows=lambda:g.evaluate("e=>e._n.rows.map(r=>({id:r.id,start:r.start,finish:r.finish,days:r.days,critical:r.critical,pct:r.pct,milestone:r.milestone,crew:r.crew,wbs:r.wbs,after:r.after}))")
    source=rows();assert len(source)==70,len(source)
    assert g.evaluate("e=>e._n['scope-nodes'].length")>8
    assert scope('[data-control=scale]').input_value()=='month'
    assert g.evaluate("e=>e.querySelector('.gt-tools').scrollWidth===e.querySelector('.gt-tools').clientWidth")
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    click('[data-t=filter]');select('[data-control=status]','critical')
    count=len([r for r in source if r['critical'] and r['pct']<100])
    assert scope('.gt-names [data-id]:not(.grp)').count()==count
    select('[data-control=status]','all')
    areas=scope('[data-control=area] option').all_text_contents()
    assert len(areas)>2,areas
    area=scope('[data-control=area] option').nth(1).get_attribute('value')
    select('[data-control=area]',area)
    assert 0<scope('.gt-names [data-id]:not(.grp)').count()<70
    select('[data-control=area]','')
    select('[data-control=group]','area')
    group=scope('.gt-names .grp').first
    groupid=group.get_attribute('data-id');before=scope('.gt-names [data-id]:not(.grp)').count()
    click('[data-panel=filter] [data-t=panel-close]');group.click()
    assert scope('.gt-names [data-id]:not(.grp)').count()<before
    scope('.gt-names [data-id="'+groupid+'"]').click()
    assert scope('.gt-names [data-id]:not(.grp)').count()==before
    click('[data-t=filter]')
    select('[data-control=group]','crew')
    assert scope('.gt-names .grp').count()>2
    select('[data-control=group]','none')
    select('[data-control=density]','dense')
    assert int(g.evaluate("e=>parseInt(e.style.getPropertyValue('--rh'))"))<42
    scope('[data-control="layer:baseline"]').uncheck()
    assert scope('.gt-base').count()==0
    scope('[data-control="layer:baseline"]').check()
    assert scope('.gt-base').count()==70
    scope('[data-control="layer:links"]').uncheck()
    assert scope('.gt-links > path').count()==0
    scope('[data-control="layer:links"]').check()
    assert scope('.gt-links > path').count()>0
    scope('[data-control=query]').fill('activity-hi-tunnel-tube')
    wait("document.querySelectorAll('.gt-names [data-id]:not(.grp)').length===1")
    assert scope('.gt-names [data-id]').get_attribute('data-id')=='activity-hi-tunnel-tube'
    click('[data-panel=filter] [data-t=panel-close]')
    started=time.monotonic();scope('.gt-names [data-id]').click()
    page.wait_for_function("document.querySelector('a[href*=\"activity=activity-hi-tunnel-tube\"][href*=site-path]')",timeout=30000,polling=100)
    assert page.locator('a[href*="activity=activity-hi-tunnel-tube"][href*=pulse-path]').count()
    assert page.locator('.sched-context a[href*="/app/pack/"][href*="show="]').count()
    print('Tunnel details and actual links ready in',round((time.monotonic()-started)*1000),'ms',flush=True)
    page.get_by_role('button',name='Close',exact=True).click()
    click('[data-t=filter]');click('[data-panel=filter] [data-t=clear]');click('[data-panel=filter] [data-t=panel-close]')
    assert rows()==source,'filtering/grouping must never change schedule source records'
    print('Status/search/area/crew groups, density, overlays, actual SITE/PACK/PULSE links, source parity verified',flush=True)
    for corner in ['tl','tr','bl','br']:
        click('[data-t=jump]');click('[data-t='+corner+']')
        val=g.evaluate("""e=>{const w=e.querySelector('.gt-wrap'),r=w.getBoundingClientRect(),nm=e.querySelector('.gt-names').getBoundingClientRect(),axis=e.querySelector('.gt-axis').getBoundingClientRect(),head=e.querySelector('.gt-names .head').getBoundingClientRect();return {x:w.scrollLeft,y:w.scrollTop,maxX:w.scrollWidth-w.clientWidth,maxY:w.scrollHeight-w.clientHeight,nameLeft:nm.left-r.left,headerTop:head.top-r.top,axisTop:axis.top-r.top}}""")
        assert abs(val['x']-(val['maxX'] if corner[1]=='r' else 0))<=1,val
        assert abs(val['y']-(val['maxY'] if corner[0]=='b' else 0))<=1,val
        assert abs(val['nameLeft'])<=1 and abs(val['headerTop'])<=1 and abs(val['axisTop'])<=1,val
    click('[data-t=jump]');scope('[data-control=date]').fill('2030-01-01');click('[data-panel=jump] [data-t=date]')
    wait("document.querySelector('.gt-summary [data-window]').innerText.includes('2030')")
    select('[data-control=scale]','fit')
    assert g.evaluate("e=>e.classList.contains('gt-fit')")
    fit=g.evaluate("e=>({all:e.querySelector('.gt-wrap').scrollWidth,visible:e.querySelector('.gt-wrap').clientWidth})")
    assert fit['all']<=fit['visible']+2,fit
    assert scope('[data-t=edit]').is_disabled()
    page.screenshot(path='/tmp/schedule-fit-phone.png')
    select('[data-control=scale]','week')
    wait("!document.querySelector('.v-gantt').classList.contains('gt-fit') && document.querySelector('.gt-zoom select').value==='week'")
    click('.gt-tools [data-t=today]')
    # Roomy and expanded mode preserve one scrollport at all display sizes.
    for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(250)
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        click('[data-t=focus]');assert g.evaluate("e=>e.classList.contains('gt-focus')")
        chart=scope('.gt-wrap').bounding_box();assert chart['height']>=h-100,chart
        click('[data-t=jump]');click('[data-t=br]')
        val=g.evaluate("e=>{const w=e.querySelector('.gt-wrap');return [w.scrollLeft,w.scrollWidth-w.clientWidth,w.scrollTop,w.scrollHeight-w.clientHeight]}")
        assert abs(val[0]-val[1])<=1 and abs(val[2]-val[3])<=1,val
        page.keyboard.press('Escape');assert not g.evaluate("e=>e.classList.contains('gt-focus')")
        print(w,h,'actual chart height in expanded mode',round(chart['height']),'px',flush=True)
    page.set_viewport_size({'width':390,'height':844});click('.gt-tools [data-t=today]')
    assert not g.evaluate("e=>e.classList.contains('gt-editing')")
    # Inspection drag pans without saving dates. Actual source stays identical.
    visible=page.evaluate("""()=>{const g=document.querySelector('.v-gantt'),w=g.querySelector('.gt-wrap').getBoundingClientRect(),n=g.querySelector('.gt-names').getBoundingClientRect();for(const e of g.querySelectorAll('.gt-bar')){const r=e.getBoundingClientRect(),l=Math.max(r.left,n.right+4),rr=Math.min(r.right,w.right-4);if(rr-l>35&&r.top>=w.top+45&&r.bottom<w.bottom-5)return {x:l+10,y:r.top+r.height/2}}}""")
    assert visible
    page.mouse.move(visible['x'],visible['y']);page.mouse.down();page.mouse.move(visible['x']+26,visible['y'],steps=5);page.mouse.up()
    assert rows()==source
    click('[data-t=edit]');assert g.evaluate("e=>e.classList.contains('gt-editing')")
    assert scope('.gt-bar .end').count()>0
    click('[data-t=edit]');assert not g.evaluate("e=>e.classList.contains('gt-editing')")
    page.get_by_role('button',name='Pull plan',exact=True).click();page.wait_for_function("document.querySelector('.v-wall')",timeout=30000,polling=100)
    page.get_by_role('button',name='Gantt',exact=True).click();page.wait_for_function("document.querySelector('.gt-wrap .gt-bar')",timeout=30000,polling=100)
    assert not errors,errors
    print('Fit, all corners and sticky headers, all display sizes, pan-safe inspect mode, explicit edit controls and native pull plan passed',flush=True)
    b.close()
