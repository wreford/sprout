"""Visual Demos: actual Lab entry, loaded images, lightbox and responsive layout."""
import argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);p.add_argument('--expected',type=int,default=7);a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
    for w,h in [(390,844),(844,390),(1440,900)]:
        page=b.new_page(viewport={'width':w,'height':h},color_scheme='dark')
        errors=[];bad=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.on('response',lambda response: bad.append(response.url) if response.status>=400 and ('visual-demos' in response.url) else None)
        page.goto(a.base+'/app/lab/',wait_until='domcontentloaded')
        page.get_by_role('link',name='Visual Demos',exact=True).click()
        page.wait_for_url('**/visual-demos.html')
        title=page.get_by_role('heading',name='Visual Demos',exact=True)
        assert title.count()==1 and title.bounding_box()['y']<240
        assert page.locator('.scene').count()==a.expected
        assert page.locator('#around-grid .scene').count()==a.expected-3
        for card in page.locator('.scene-image').all():
            card.scroll_into_view_if_needed()
            page.wait_for_function('a=>a.querySelector("img").complete&&a.querySelector("img").naturalWidth>0',arg=card.element_handle())
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        page.locator('.scene-image').first.click();page.locator('.viewer[open]').wait_for()
        page.wait_for_function('document.querySelector("#viewer-image").complete&&document.querySelector("#viewer-image").naturalWidth>0')
        assert page.locator('.viewer').get_by_role('heading',name='Project Control Centre',exact=True).is_visible()
        page.keyboard.press('Escape');page.locator('.viewer[open]').wait_for(state='hidden')
        assert page.locator('.scene-image').first.evaluate('a=>document.activeElement===a')
        page.locator('.source summary').click();refs=page.locator('.reference-grid a');assert refs.count()==4
        for ref in refs.all():
            ref.scroll_into_view_if_needed()
            page.wait_for_function('a=>a.querySelector("img").complete&&a.querySelector("img").naturalWidth>0',arg=ref.element_handle())
        refs.last.click();page.locator('.viewer[open]').wait_for()
        page.get_by_role('button',name='Close expanded image').click()
        assert not page.locator('.viewer[open]').count()
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        assert not errors,errors
        assert not bad,bad
        print(w,h,f'Lab link, {a.expected} images, 4 references, first viewport, expansion/close/focus and no overflow/errors passed')
        page.close()
    b.close()
