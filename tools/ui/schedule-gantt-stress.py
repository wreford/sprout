"""Synthetic UI-only stress. No project database is opened and no CPM rows are saved."""
import argparse,json
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 u=a.base.rstrip('/')+'/fixture-gantt-stress.html'
 page.route(u,lambda r:r.fulfill(status=200,content_type='text/html',body='<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/2/host/gantt.css"><style>*{box-sizing:border-box}body{margin:6px;font:14px system-ui;--card:#fff;--line:#ccc;--rule:#ddd;--muted:#666;--accent:#087886;--tint:#e3f2f5;--fg:#161c25;--bg:#fff;--on:#fff;--soft:#f2f3f5;--bad:#b22424;--ghost:#b0b0b0;--str:#848}</style><div class="v-gantt" id="fixture"></div>'))
 page.goto(u)
 result=page.evaluate("""async()=>{const {gantt}=await import('/2/host/gantt.js'),el=document.querySelector('#fixture'),iso=x=>new Date(Date.UTC(2027,0,1+x)).toISOString().slice(0,10),rows=Array.from({length:1000},(_,i)=>({id:'synthetic-'+i,name:'Synthetic row '+i,crew:'Crew '+i%10,start:iso(i%720),finish:iso(i%720+30),bstart:iso(i%720),bfinish:iso(i%720+30),pct:i%101,critical:i%30===0,after:i?[[('synthetic-'+(i-1)),'fs']]:[]})),events=[];const n={rows,zoom:'month',today:'2027-04-19',sel:'',tap:{},on:{},pinch:{}};const t=performance.now();gantt(el,n,e=>events.push(e));const w=el.querySelector('.gt-wrap'),count=el.querySelectorAll('.gt-bar,.gt-ms').length,duration=performance.now()-t,frameTimes=[];let prior=performance.now();for(let i=0;i<25;i++){w.scrollTop=i/24*(w.scrollHeight-w.clientHeight);w.scrollLeft=i/24*(w.scrollWidth-w.clientWidth);await new Promise(requestAnimationFrame);const now=performance.now();frameTimes.push(now-prior);prior=now}const allX=w.scrollWidth-w.clientWidth,allY=w.scrollHeight-w.clientHeight;w.scrollLeft=allX;w.scrollTop=allY;const corner=[w.scrollLeft,w.scrollTop,allX,allY],overflow=document.documentElement.scrollWidth-innerWidth;frameTimes.sort((a,b)=>a-b);window.synthetic={el,events,rows};return {count,duration:Math.round(duration),medianFrame:Math.round(frameTimes[12]),p95Frame:Math.round(frameTimes[23]),corner,overflow}}""")
 assert result['count']==1000 and result['overflow']==0,result
 assert abs(result['corner'][0]-result['corner'][2])<=1 and abs(result['corner'][1]-result['corner'][3])<=1,result
 page.locator('[data-t=filter]').click();page.locator('[data-control=query]').fill('synthetic-999')
 page.wait_for_function("document.querySelectorAll('.gt-bar').length===1")
 assert page.evaluate("synthetic.events.length===0&&synthetic.rows.length===1000")
 print(json.dumps(result),'; filtered to 1 row, no events or record mutations')
 page.locator('[data-t=clear]').click();page.locator('[data-panel=filter] [data-t=panel-close]').click()
 page.locator('[data-t=jump]').click();page.locator('[data-control=date]').fill('2028-05-01')
 page.locator('[data-panel=jump] [data-t=date]').click()
 page.wait_for_function("document.querySelector('[data-window]').innerText.includes('2028')",timeout=3000)
 page.locator('[data-control=scale]').select_option('fit')
 assert page.evaluate("(()=>{const w=document.querySelector('.gt-wrap');return w.scrollWidth<=w.clientWidth+2})()")
 assert page.locator('[data-t=edit]').is_disabled()
 for width,height in [(390,844),(844,390),(1440,900),(1920,1080)]:
  page.set_viewport_size({'width':width,'height':height})
  page.wait_for_timeout(100)
  page.locator('[data-t=focus]').click()
  chart=page.locator('.gt-wrap').bounding_box()
  assert chart['height']>=height-100,chart
  assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
  page.keyboard.press('Escape')
  assert not page.locator('.gt-focus').count()
  print(width,height,'expanded schedule chart',round(chart['height']),'px')
 b.close()
