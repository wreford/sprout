"""Run against a local checkout: python tools/ui/welcome-audit.py http://127.0.0.1:8931."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base=sys.argv[1].rstrip('/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=sys.argv[2] if len(sys.argv)>2 else None,headless=True,args=['--no-sandbox'])
    for w,h in [(390,844),(844,390),(1440,900),(1920,1080)]:
        context=browser.new_context(viewport={'width':w,'height':h})
        page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base+'/')
        page.locator('#welcome[open] canvas').wait_for()
        frame=page.locator('#welcome[open]').bounding_box()
        assert frame['width']==w and frame['height']==h, frame
        page.locator('#welcome-scene button').click(position={'x':int(w/2),'y':int(h/2)})
        assert page.locator('#welcome-scene button').get_attribute('aria-label')=='Resume animation'
        page.locator('#welcome-scene button').click(position={'x':int(w/2),'y':int(h/2)})
        if w==390: # Actual end-to-end automatic close
            page.locator('#welcome[open]').wait_for(state='hidden',timeout=26000)
        else: page.locator('#welcome-skip').click()
        assert not page.locator('#welcome').evaluate('(d)=>d.open')
        page.locator('#welcome-scene canvas').wait_for(state='detached')
        page.reload()
        page.locator('#collections .tool').first.wait_for()
        assert not page.locator('#welcome').evaluate('(d)=>d.open')
        page.locator('#site-menu').click()
        page.locator('#replay-intro').click()
        page.locator('#welcome[open] canvas').wait_for()
        page.keyboard.press('Escape')
        assert not page.locator('#welcome').evaluate('(d)=>d.open')
        assert not errors,errors
        print(w,h,'first visit, exit, repeat, replay: PASS',flush=True)
        context.close()
    context=browser.new_context(reduced_motion='reduce')
    page=context.new_page();page.goto(base+'/')
    page.locator('#collections .tool').first.wait_for()
    assert not page.locator('#welcome').evaluate('(d)=>d.open')
    page.locator('#site-menu').click();page.locator('#replay-intro').click()
    page.locator('#welcome[open] canvas').wait_for()
    assert page.locator('#welcome-scene button').get_attribute('aria-label')=='Replay TaskIAP animation'
    page.locator('#welcome-skip').click()
    names=[p.name for p in Path('icons').glob('*.svg')]
    for name in names:
        page.goto(base+'/icons/'+name)
        assert page.locator('.brand-breathe').count()==1
        assert page.locator('.brand-breathe').evaluate('(e)=>getComputedStyle(e).animationName')=='none',name
    page.emulate_media(reduced_motion='no-preference')
    for name in names:
        page.goto(base+'/icons/'+name)
        assert page.locator('.brand-breathe').evaluate('(e)=>getComputedStyle(e).animationName')=='brand-breathe',name
        assert page.locator('.brand-breathe').evaluate('(e)=>getComputedStyle(e).animationIterationCount')=='infinite',name
    print(len(names),'SVG marks: normal and reduced motion PASS',flush=True)
    context.close()
    context=browser.new_context();page=context.new_page()
    page.goto(base+'/#tools');page.locator('#collections .tool').first.wait_for()
    assert not page.locator('#welcome').evaluate('(d)=>d.open')
    print('deep link: PASS');browser.close()
