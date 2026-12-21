#!/usr/bin/env python3
"""Route-by-route operational review, including historic Lab entries.
Runs on fictional local project data only. Reports observed browser state,
not a claim that every possible workflow, device or data state was tested.
"""
import argparse,json,subprocess,os,time,urllib.parse
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--chrome',required=True);p.add_argument('--out',required=True);p.add_argument('--screens',default='');p.add_argument('--only',default='');p.add_argument('--resume',action='store_true');a=p.parse_args()
root=Path(__file__).resolve().parents[2];os.chdir(root)
class Q(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Q);Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
catalog=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {VIEWS,viewURL,familyOf} from './2/host/workspace-views.js';console.log(JSON.stringify(Object.keys(VIEWS).map(k=>({key:k,route:viewURL(k,{project:'harbour-island'}),family:familyOf(k)?.[0]||'Resources',label:VIEWS[k].label,description:VIEWS[k].description}))))"],text=True))
routes=[]
def add(key,route,family,label,description=''):
    if route not in {x['route'] for x in routes}:routes.append(dict(key=key,route=route,family=family,label=label,description=description))
for x in catalog:
    if x['route'].startswith(('/2/','/parametricIDE/')):add(**x)
# Legacy direct links are still tested even when they have left the visible tree.
def bare(route):return urllib.parse.urlsplit(route).path.rstrip('/').removesuffix('/index.html')
known={bare(r['route']) for r in routes}
for family,folder in [('Older app','2/apps'),('Lab','2/lab')]:
    for path in sorted((root/folder).glob('*.html')):
        rel='/'+str(path.relative_to(root))
        if bare(rel) not in known and path.name!='app.html':add(folder+'/'+path.stem,rel,family,path.stem)
for key,url in [('landing','/'),('about','/about.html'),('apps-index','/2/apps/'),('source-workbench','/2/editor/site.html'),('sprout-ide','/2/ide/'),('sqlite','/2/sqlite/'),('sprout-editor','/2/editor/'),('architecture','/2/architecture.html')]:
    if bare(url) not in {bare(r['route']) for r in routes}:add(key,url,'Resources',key)
if a.only:routes=[r for r in routes if r['key'] in a.only.split(',')]
# Desktop and phone use identical seeded browser storage. A separate full cold SITE
# benchmark exists; all following timings are warm-session route navigation.
metrics=r"""()=>{const main=document.querySelector('#app,main,.page,.triage-shell')||document.body;
const shown=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'};
const fold=e=>{const r=e.getBoundingClientRect();return shown(e)&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
const norm=e=>(e.getAttribute('aria-label')||e.textContent||e.getAttribute('title')||e.getAttribute('placeholder')||'').replace(/\s+/g,' ').trim().slice(0,110);
const controls=[...main.querySelectorAll('button,a[href],select,input,textarea,[role=button]')].filter(shown);
const heads=[...main.querySelectorAll('h1,h2,h3,h4,.v-heading,.cardtitle')].filter(shown);
const links=[...main.querySelectorAll('a[href]')].filter(shown);
const first=controls.filter(fold);const small=first.filter(e=>e.getBoundingClientRect().height<36&&e.getBoundingClientRect().width<100);
const big=[...main.querySelectorAll('canvas,iframe,svg,video')].filter(fold).map(e=>{const r=e.getBoundingClientRect();return[e.tagName,Math.round(r.width),Math.round(r.height)]}).filter(x=>x[1]>100&&x[2]>70);
return {title:document.title,headings:heads.slice(0,8).map(norm),controls:controls.length,foldControls:first.length,visibleActions:first.slice(0,14).map(norm),small:small.length,smallLabels:small.slice(0,5).map(norm),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),scrollScreens:Math.round(document.documentElement.scrollHeight/innerHeight*10)/10,heavy:heads.filter(e=>+getComputedStyle(e).fontWeight>600).length,underlined:links.filter(e=>getComputedStyle(e).textDecorationLine.includes('underline')).length,big,standard:document.documentElement.dataset.uiStandard||'',native:!!window.appName,nativeIdle:document.body.dataset.idle||'',workerMs:+document.body.dataset.ms||null,patchMs:+document.body.dataset.drawn||null,snap:!!document.querySelector('#app .snap'),bodyWords:(main.innerText||'').slice(0,1500),menuButton:!![...document.querySelectorAll('button')].find(e=>/menu|navigation/i.test(e.getAttribute('aria-label')||e.title||'')&&shown(e)),iframes:document.querySelectorAll('iframe').length}}"""
target="""()=>{const main=document.querySelector('#app,main,.page,.triage-shell')||document.body;
const selectors=['[data-id]','.v-row.calm','.trace-row','.pulse-report-tile','.b-card','.gt-bar','a[href*="show="]','a[href*="object="]','canvas','h2','h1','.v-heading','p'];
for(const q of selectors){for(const e of main.querySelectorAll(q)){const r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth||e.closest('input,textarea,select,[contenteditable],.v-code-edit,.v-code-view'))continue;
const x=Math.min(innerWidth-2,Math.max(2,r.left+Math.min(30,r.width/2))),y=Math.min(innerHeight-2,Math.max(2,r.top+Math.min(15,r.height/2)));
const t=document.elementFromPoint(x,y);if(!t||!e.contains(t))continue;
t.dispatchEvent(new MouseEvent('contextmenu',{button:2,buttons:2,bubbles:true,cancelable:true,clientX:x,clientY:y}));return {selector:q,label:(e.innerText||e.getAttribute('aria-label')||'').slice(0,100)}}
}document.body.dispatchEvent(new MouseEvent('contextmenu',{button:2,bubbles:true,cancelable:true,clientX:20,clientY:80}));return {selector:'body',label:''}}"""
menu="""()=>{const m=[...document.querySelectorAll('.ctx,[role=menu],#context')].find(e=>!e.hidden&&e.getBoundingClientRect().width>0);if(!m)return null;const r=m.getBoundingClientRect();return {items:[...m.querySelectorAll('button,[role=menuitem],a')].slice(0,15).map(e=>e.textContent.trim()),fits:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,head:m.querySelector('header')?.textContent.trim().slice(0,100)||''}}"""
outfile=Path(a.out);out=json.loads(outfile.read_text()) if a.resume and outfile.exists() else {};outfile.parent.mkdir(parents=True,exist_ok=True)
if a.screens:Path(a.screens).mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,color_scheme='light',reduced_motion='reduce')
    ctx.route('https://tile.openstreetmap.org/**',lambda r:r.abort())
    # Seed the fictional store once; keep future navigation metrics warm.
    warm=ctx.new_page();warm.goto(base+'/2/apps/site.html',wait_until='domcontentloaded')
    try:warm.wait_for_function('document.body.dataset.idle==="1"',timeout=90000)
    except Exception as e:print('warmup failed',e,flush=True)
    warm.close()
    for n,r in enumerate(routes,1):
        k=r['key'];page=ctx.new_page();errors=[];fail=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda response:fail.append(response.url) if response.status>=400 and response.url.startswith(base) else None)
        result={**r,'errors':errors,'httpErrors':fail};out[k]=result
        start=time.monotonic()
        try:
            if k=='sprout-ide':
                response=page.goto(base+'/2/lab/sprout.html',wait_until='domcontentloaded',timeout=18000)
                page.locator('#open-ide').click();page.wait_for_url('**/2/ide/**',timeout=18000)
            else: response=page.goto(base+r['route'],wait_until='domcontentloaded',timeout=18000)
            result['httpStatus']=response.status if response else None;result['domMs']=round((time.monotonic()-start)*1000)
            native=page.evaluate('!!window.appName&&!!document.querySelector("script[src*=frame]")')
            if native:
                try:page.wait_for_function('document.body.dataset.idle==="1"',timeout=18000)
                except:result['readyTimeout']=True
            else:
                page.wait_for_timeout(350)
                # Wait for the actual record-backed interface where possible.
                # A media/player surface can deliberately remain idle.
                if k in ['rounds','rounds-pack','2/lab/4d']:
                    try:page.wait_for_function("document.body.dataset.done==='1'||document.body.dataset.drawn==='1'",timeout=15000)
                    except:result['readyTimeout']=True
                elif k in ['site-path','site-pulse','2/lab/missing-records','path-hail-mary']:
                    try:page.wait_for_function("document.body.dataset.ready==='1'",timeout=15000)
                    except:result['readyTimeout']=True
                elif k in ['pack','pack-unlock','pack-jar']:
                    try:page.wait_for_function("!document.querySelector('#project')?.disabled&&document.querySelector('#project')?.options.length>0",timeout=15000)
                    except:result['readyTimeout']=True
                else:
                    try:page.wait_for_function("!/(Opening (?:the island's |project )?records|Opening project|Loading project|Loading records|Preparing project)/i.test(document.body.innerText)",timeout=10000)
                    except:result['readyTimeout']=True
                # Let visible structured surfaces initialize without waiting for optional media.
                if r['key'] in ['sprout-ide','source-workbench','sqlite']:
                    page.wait_for_timeout(500)
            result['readyMs']=round((time.monotonic()-start)*1000)
            result['phone']=page.evaluate(metrics)
            if a.screens and (k in ['home','today','pulse','site','path','schedule','iap-room','wbs','pack','requirements','atlas','sops','xtrud','rounds','personal-todo','lab','landing','sprout','sprout-ide','source-workbench','triage'] or result['phone']['overflow']>0):
                try:page.screenshot(path=str(Path(a.screens)/(k.replace('/','-')+'.png')),timeout=5000)
                except:pass
            page.set_viewport_size({'width':1440,'height':900});page.wait_for_timeout(90)
            result['desktop']=page.evaluate(metrics)
            result['contextTarget']=page.evaluate(target)
            page.wait_for_timeout(170)
            result['contextMenu']=page.evaluate(menu)
            page.keyboard.press('Escape')
            result['contextDismissed']=page.evaluate(menu) is None
            result['finalURL']=page.url.removeprefix(base)
            print(n,len(routes),k,result['readyMs'],'ms',result['phone']['overflow'],'overflow',len(errors),'errors','menu',bool(result['contextMenu']),flush=True)
        except Exception as e:
            result['error']=str(e).splitlines()[0];print(n,len(routes),k,'ERROR',result['error'],flush=True)
        finally:
            page.close();outfile.write_text(json.dumps(out,ensure_ascii=False,indent=2))
    ctx.close();browser.close()
print('Reviewed',len(out),'routes',flush=True)
