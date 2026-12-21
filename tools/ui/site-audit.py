#!/usr/bin/env python3
"""Cold SITE startup, persistent preview, viewport and actual controls smoke test.
Run with a local static server rooted in the repo and Python Playwright.
"""
import argparse,time,json
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',default='http://127.0.0.1:8765');p.add_argument('--chrome',required=True);p.add_argument('--screens',default='/tmp');opts=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=opts.chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
        ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1,is_mobile=w<900,has_touch=w<900)
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        t=time.monotonic();page.goto(opts.base+'/2/apps/site.html',wait_until='domcontentloaded')
        frame=page.frame_locator('.v-four-d iframe')
        frame.locator('body[data-drawn="1"]').wait_for(state='attached',timeout=90000)
        f=page.frame(url=lambda u:'/2/lab/4d.html' in u)
        f.evaluate('window.previewAudit=42')
        rendered=round(time.monotonic()-t,2)
        page.wait_for_function('document.body.dataset.idle === "1"',timeout=90000)
        ready=round(time.monotonic()-t,2)
        assert f.evaluate('window.previewAudit')==42, 'Preview iframe was destroyed on record hydration'
        assert f.evaluate("!document.documentElement.hasAttribute('data-preview')")
        page.get_by_role('button',name='AR / VR',exact=True).wait_for(state='visible');assert page.get_by_role('button',name='AR / VR',exact=True).count()==1
        page.wait_for_timeout(300)
        page.screenshot(path=f'{opts.screens}/site-final-{w}.png')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        assert f.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        print(w,h,'drawn',rendered,'ready',ready,'settings',f.evaluate('fourD.info'),'stages',page.locator('body').get_attribute('data-stages'),flush=True)
        assert frame.locator('#model-settings').is_visible()
        frame.locator('#model-settings').click()
        frame.get_by_role('button',name='Fast',exact=True).click()
        assert f.evaluate('fourD.info.most')==1
        frame.get_by_role('button',name='Blueprint',exact=True).click()
        assert f.evaluate('fourD.info.look')=='blueprint'
        frame.get_by_role('button',name='Stylized',exact=True).click()
        frame.get_by_role('button',name='Auto',exact=True).click()
        frame.locator('#model-settings').click()
        assert frame.locator('#model-settings-panel').is_hidden()
        frame.get_by_role('button',name='AWP',exact=True).click()
        assert f.evaluate('fourD.page.mode')=='awp'
        frame.get_by_role('button',name='4D',exact=True).click()
        assert f.evaluate('fourD.page.mode')=='build'
        page.get_by_role('combobox',name='Find a component',exact=True).select_option('hi-tower-t2')
        page.wait_for_function('document.body.dataset.idle === "1"')
        f.wait_for_function('fourD.page.picked[0] === "hi-tower-t2"')
        assert page.get_by_role('button',name='Related',exact=True).count()==1
        page.get_by_role('button',name='Tools',exact=True).click()
        assert page.get_by_role('link',name='Inspect & measure').is_visible()
        page.get_by_role('button',name='Hide tools',exact=True).click()
        page.get_by_role('combobox',name='SITE view',exact=True).select_option('map')
        page.locator('.site-workbench .v-map').wait_for(state='visible',timeout=60000)
        page.get_by_role('combobox',name='SITE view',exact=True).select_option('4d')
        page.frame_locator('.v-four-d iframe').locator('body[data-drawn="1"]').wait_for(state='attached',timeout=60000)
        assert not errors, errors
        if w==390:
            before=page.evaluate("""async()=>{const S=await import('/2/host/store.js');const row=(await S.query("select count(*) n from records"))[0].n;await S.write([['rfis','qc-site-retained',{id:'qc-site-retained',project:'harbour-island',title:'Isolated QC test record'},99999]],[],false,[],'QC audit');return {row,lasting:S.lasting}}""")
            assert before['row']==27424 and before['lasting'],before
            started=time.monotonic();page.reload(wait_until='domcontentloaded')
            page.wait_for_function('document.body.dataset.idle === "1"',timeout=90000)
            actual=page.evaluate("""async()=>{const S=await import('/2/host/store.js');return (await S.query("select (select count(*) from records) n,(select count(*) from records where id='qc-site-retained') retained,(select count(*) from events where kind='seeded') seeded"))[0]}""")
            assert actual=={'n':27425,'retained':1,'seeded':1},actual
            print('warm reload',round(time.monotonic()-started,2),'s, private test record and single seed preserved',flush=True)
        print('PASS',w,h,'display settings, selected element, relationships, tools, map and return',flush=True)
        ctx.close()
    b.close()
