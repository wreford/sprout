"""Isolated rendering benchmark on Harbour's real (fictional) published model frontier.
No browser database is opened or written by the scene fixture; external tiles blocked.
Run with a local static server, --base/--chrome. Same exact geometry on both revisions.
"""
import argparse,json,statistics
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);p.add_argument('--output',required=True);p.add_argument('--dated',action='store_true');p.add_argument('--expected');a=p.parse_args()
def med(rows,key):return round(statistics.median(r[key] for r in rows),3)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    ctx=b.new_context(viewport={'width':900,'height':620},device_scale_factor=1)
    ctx.route('https://tile.openstreetmap.org/**',lambda route:route.abort())
    page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    result={}
    for mode,level in [('scene',1),('scene',2),('map',1),('map',2)]:
        page.goto(a.base+'/tools/ui/fixtures/site-density.html?'+('dated&' if a.dated else ''),wait_until='domcontentloaded')
        page.wait_for_function("document.body.dataset.ready==='1'")
        page.evaluate('(x)=>fixture.change(...x)',[mode,level])
        page.wait_for_function("document.getElementById('view').dataset.ms",timeout=90000)
        page.evaluate("fixture.settle()")
        r={'initial':page.evaluate("fixture.snapshot()"),'picks':page.evaluate("fixture.picks()")}
        if mode=='scene':
            vals=[page.evaluate("fixture.orbit(1.0)") for _ in range(10)]
            r['orbit']={'medianMs':med(vals,'ms'),'wallMs':med(vals,'wall'),'medianDraws':med(vals,'draws')}
            vals=[page.evaluate("fixture.select(fixture.firstId())"),page.evaluate("fixture.select('')")]
            r['select']={'medianMs':med(vals,'ms'),'wallMs':med(vals,'wall')}
        else:
            page.evaluate("fixture.zoom(-90,-10,21)")
            r['zoomPicks']=page.evaluate("fixture.picks()")
            vals=[page.evaluate("fixture.pan(1.0)") for _ in range(12)]
            r['pan']={'medianMs':med(vals,'ms'),'wallMs':med(vals,'wall'),'end':vals[-1]}
        result[f'{mode}-{level}']=r
        print(mode,level,{k:v for k,v in r.items() if 'picks' not in k.lower()},flush=True)
    assert not errors,errors
    if a.expected:
        expected=json.load(open(a.expected))
        for mode,r in result.items():
            for name in [k for k in r if 'picks' in k.lower()]:
                assert r[name]==expected[mode][name],(mode,name,r[name],expected[mode][name])
        print('PASS exact 294 sampled X-ray record IDs',flush=True)
    with open(a.output,'w') as f:json.dump(result,f,indent=2)
    ctx.close();b.close()
