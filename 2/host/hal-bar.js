// A local, read-only command conversation. No provider, posts or project writes.
const projectDefault = 'harbour-island'
const routes = {home:'home', site:'site', pulse:'pulse', core:'atlas', atlas:'atlas', today:'today', path:'path', scope:'wbs', pack:'wbs', wbs:'wbs', trace:'requirements', procs:'sops', 'field reports':'field-reports', 'field-reports':'field-reports', rfi:'rfi'}
const special = {rounds:'/2/lab/rounds.html'}
const names = {atlas:'CORE', wbs:'SCOPE / PACK', sops:'PROCS', requirements:'TRACE', parametricIDE:'XTRŮD', iap:'IAP'}
const css = `
:host{position:fixed;z-index:39;right:max(12px,env(safe-area-inset-right));bottom:calc(max(12px,env(safe-area-inset-bottom)) + var(--keyboard,0px));font:16px/1.42 "Atkinson Hyperlegible",system-ui,sans-serif;max-width:calc(100% - 24px);color:#eff7fb}
*{box-sizing:border-box}[hidden]{display:none!important}button,input{font:inherit}button,a{cursor:pointer;touch-action:manipulation}
:focus-visible{outline:2px solid #8aeee6;outline-offset:2px}
button,.channels{border:1px solid #415966;background:#1c3240;color:inherit;border-radius:9px;min-height:44px;padding:7px 12px;font-weight:700}
button:hover,.channels:hover{border-color:#84ded9}
.launcher,.bar{background:#10222f;border:1px solid #49606d;box-shadow:0 8px 34px #0005}
.launcher{border-radius:30px;padding:8px 15px;display:flex;align-items:center;gap:9px}
.eye{width:10px;height:10px;display:inline-block;border-radius:50%;background:#ff868e;box-shadow:0 0 0 4px #ff868e16}
.bar{width:min(427px,100%);max-height:calc(min(100dvh,var(--visible,100dvh)) - 26px - env(safe-area-inset-top) - env(safe-area-inset-bottom));border-radius:18px;display:flex;flex-direction:column;overflow:hidden}
:host([open]){width:min(427px,calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)))}
.head,.form,.actions,.identity{display:flex;align-items:center;gap:8px}
.head{padding:7px 10px 7px 16px;border-bottom:1px solid #304954;justify-content:space-between;flex:none}
.identity{min-width:0;gap:9px}.identity b{font-size:18px}.identity .eye{flex:none}
.sub{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#c3d5de}
.head button{background:transparent;border:0;width:44px;padding:0;font-size:24px}.head button:hover{background:#253f4e}
.controls{display:flex;gap:0}.controls svg{vertical-align:middle}
.actions{flex-wrap:wrap;padding:12px 14px}.actions button,.channels{font-size:14px;flex:auto;text-align:center;padding-inline:9px}
.channels{display:inline-flex;align-items:center;justify-content:center;gap:6px;text-decoration:none}
.scroll{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.log{padding:0 15px}.log:empty{display:none}.msg{margin-bottom:10px;overflow-wrap:anywhere;white-space:pre-wrap;font-size:15px}.msg b{display:block;color:#8ce6df;font-size:13px}.msg a,.levels a{color:#9cebe3;display:inline-block;padding:5px 0}
.levels{margin:0 15px 12px;border-top:1px solid #36505c}
summary{cursor:pointer;color:#cde1e8;font-size:15px;font-weight:700;padding:12px 0 6px}
ol{list-style:none;counter-reset:level;padding:0;margin:0}li{position:relative;padding:9px 0 9px 32px;color:#b9cdd6;font-size:14px}li b{display:block;color:#f3f8fa;font-size:16px}
li:before{counter-increment:level;content:counter(level);position:absolute;left:0;top:10px;color:#97e6df;border:1px solid #486677;border-radius:50%;width:22px;height:22px;text-align:center;line-height:22px}
.form{flex:none;padding:10px;border-top:1px solid #34505c}.form input{flex:1;min-width:0;color:inherit;background:#091924;border:1px solid #446170;border-radius:9px;min-height:44px;padding:8px 10px;font-size:16px}.form input::placeholder{color:#9fb5c1}.form button{background:#96e8df;color:#0a2329}
.bar.compact{flex-direction:row;align-items:center}.compact .scroll,.compact .sub,.compact .collapse{display:none}.compact .head{padding:0 0 0 14px;border:none;gap:2px}.compact .form{flex:1;min-width:0;border:0;padding:5px 5px 5px 0}
.bar:not(.compact){min-height:min(215px,55dvh)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(max-width:460px){.compact .identity b{font-size:15px}.actions{gap:6px}.actions button,.channels{font-size:14px;padding-inline:7px}}
@media(max-height:380px){.head{padding-block:1px}.form{padding-block:5px}.bar{min-height:0!important}}
`
function mount() {
  if (document.querySelector('taskiap-hal-bar')) return
  const host=document.createElement('taskiap-hal-bar'), ui=host.attachShadow({mode:'open'})
  ui.innerHTML=`<style>${css}</style>
  <button class="launcher" type="button" aria-expanded="false" aria-controls="hal-panel"><i class="eye" aria-hidden="true"></i>HAL</button>
  <section class="bar" id="hal-panel" aria-label="HAL" hidden>
    <header class="head">
      <div class="identity"><i class="eye" aria-hidden="true"></i><b>HAL</b><span class="sub"></span></div>
      <div class="controls"><button class="expand" type="button" aria-expanded="false" aria-controls="hal-body" aria-label="Compact HAL"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M3 9h12" stroke="currentColor" stroke-width="2"/></svg></button>
      <button class="collapse" type="button" aria-label="Close HAL">×</button></div>
    </header>
    <div id="hal-body" class="scroll">
      <div class="actions">
        <button type="button" data-command="/context">This page</button>
        <button type="button" data-command="/help">Commands</button>
        <a class="channels" href="/2/apps/pulse.html?show=pulse-threads">Channels ↗</a>
      </div>
      <div class="log" id="hal-log" role="log" aria-live="polite"></div>
      <details class="levels"><summary>Four levels of HAL</summary>
        <ol>
          <li><b>Built-in commands</b>Available here. Try /context or /open SITE. No model required.</li>
          <li><b>SQLite queries</b>Count records or write your own read-only query in this browser.<br><a href="/2/sqlite/?view=sql">Open the SQL editor →</a></li>
          <li><b>Local AI</b>A supported browser such as Chrome can run a model on the device. <span class="local-state"></span></li>
          <li><b>Frontier models</b>From lower-cost Gemini options to Fable and Astra for more involved reviews. No provider is connected to this panel.</li>
        </ol>
      </details>
    </div>
    <form class="form"><label class="sr" for="hal-command">HAL command</label><input id="hal-command" placeholder="Try /help" maxlength="350" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">Ask</button></form>
  </section>`
  document.body.append(host)
  const space=document.createElement('style');space.textContent='html:not([data-view="wall"]) body .mainwrap>.page,body:not(.framed) .page{padding-bottom:calc(78px + env(safe-area-inset-bottom))}body[data-hal-visible] .v-column.box.dock,body[data-hal-visible] .v-column.composer,body[data-hal-visible] .v-frame.timebar{bottom:calc(64px + env(safe-area-inset-bottom))}body:has(.capturing,.keybar) taskiap-hal-bar,body:has(.pulse-ui .composer) taskiap-hal-bar:not([open]){display:none}';document.head.append(space)
  const $=sel=>ui.querySelector(sel), launch=$('.launcher'), bar=$('.bar'), expand=$('.expand'), log=$('.log'), field=$('input')
  const app=()=> host.dataset.app || window.appName || (location.pathname.endsWith('/parametricIDE/plan.html') ? 'iap' : location.pathname.includes('/parametricIDE/') ? 'parametricIDE' : '') || location.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/,'') || 'home'
  const selected=()=>new URLSearchParams(location.search).get('show') || (location.hash.startsWith('#rec=') ? location.hash.split('/').at(-1) : '')
  let project=projectDefault, mode=0, rows=[], busy=false
  const key=()=> 'taskiap.hal.session.'+project
  function load(){try {const parsed=JSON.parse(sessionStorage.getItem(key())); rows=Array.isArray(parsed)?parsed:[]} catch {rows=[]}}
  const write=()=> {try{sessionStorage.setItem(key(),JSON.stringify(rows.slice(-36)))}catch{}}
  const link=(name,id)=>'/2/apps/'+name+'.html'+(id?'?show='+encodeURIComponent(id):'')
  const add=(who,text,href,label)=>rows.push({who,text,href,label})
  function draw(){
    $('.sub').textContent=(names[app()] || app().toUpperCase())+' · '+project.split('-').map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' ')
    log.replaceChildren()
    for(const m of rows){const item=document.createElement('div');item.className='msg';const by=document.createElement('b');by.textContent=m.who+' ';item.append(by,document.createTextNode(m.text));if (typeof m.href==='string' && /^\/(?:2\/|parametricIDE\/)/.test(m.href)){const a=document.createElement('a');a.href=m.href;a.textContent=m.label||'Open';item.append(document.createElement('br'),a)}log.append(item)}
    if(log.lastElementChild&&!log.hidden){
      const scroll=$('.scroll')
      scroll.scrollTop=scroll.scrollTop+log.getBoundingClientRect().bottom-scroll.getBoundingClientRect().bottom
    }
  }
  const modeKey='taskiap.hal.mode'
  $('.local-state').textContent='LanguageModel' in window?'This panel has no local model connected.':'This browser does not expose the Prompt API.'
  // Fit the keyboard's visual viewport without changing the page underneath.
  function fitKeyboard(){
    const v=window.visualViewport
    if(!v||!mode)return
    host.style.setProperty('--keyboard',Math.max(0,innerHeight-v.height-v.offsetTop)+'px')
    host.style.setProperty('--visible',v.height+'px')
  }
  window.visualViewport?.addEventListener('resize',fitKeyboard)
  window.visualViewport?.addEventListener('scroll',fitKeyboard)
  function view(next,focus=false){
    mode=next
    document.body.toggleAttribute('data-hal-visible',mode>0)
    host.toggleAttribute('open',mode>0)
    bar.classList.toggle('compact',mode===1)
    if(focus||mode!==2)try{sessionStorage.setItem(modeKey,String(mode===1?1:0))}catch{}
    launch.hidden=!!mode
    launch.setAttribute('aria-expanded',String(!!mode))
    bar.hidden=!mode
    log.hidden=mode!==2
    expand.setAttribute('aria-expanded',String(mode===2))
    expand.title=mode===2?'Compact HAL':'Expand HAL'
    expand.setAttribute('aria-label',expand.title)
    expand.querySelector('path').setAttribute('d',mode===2?'M3 9h12':'M3 9h12M9 3v12')
    if(!mode)host.style.removeProperty('--keyboard')
    fitKeyboard()
    draw()
    if(focus)(mode===2?expand:mode===1?field:launch).focus({preventScroll:true})
  }
  function threadUrl(show='pulse-threads', say=''){
    const params=new URLSearchParams({show});
    if(say)params.set('say',say)
    return '/2/apps/pulse.html?'+params
  }
  const help='Use /context for this page, /open SITE for an app, /thread REPORT-ID for a field report or /sql for the read-only query editor. To message people, open Channels.'
  async function answer(input,scope){
    if (/^\/?sql(?:ite)?$/i.test(input))return ['Run the sample count or edit the query. It reads local records.','/2/sqlite/?view=sql','Open SQLite']
    if (/^(hi|hello|hey)[.!]?$/i.test(input))return ['What do you need? Try /context or /open SITE. Messages to other people go in Channels.']
    if (/^(?:\/?help|what can you do\??)$/i.test(input))return [help]
    if (/^(?:\/?context|where am i\??)$/i.test(input))return ['Current app: '+(names[app()]||app().toUpperCase())+(selected()?' · Record '+selected():'')+' · Project '+scope+'.']
    const open=input.match(/^\/?open\s+(.+)$/i)
    if(open){const n=open[1].trim().toLowerCase().replaceAll('ů','u'), route=routes[n];if(n==='xtrud'||n==='iap')return ['The standalone '+open[1]+' route is not exposed on this site.'];return special[n]||route?['App link ready.',special[n]||link(route),'Open '+open[1]]:['No matching app. Try SITE, PULSE, CORE, SCOPE, TRACE or ROUNDS.']}
    if (/^\/?channels$/i.test(input))return ['Open human project and trade channels.','/2/apps/pulse.html?show=pulse-threads','Open channels']
    if (input.startsWith('?') || /^\/[a-z][a-z-]+\s+\S/i.test(input) && !/^\/(?:thread|report)\s/i.test(input))
      return ['Review this in Channels before sending it. HAL hasn’t run or posted it.',threadUrl('pulse-threads',input),'Open prepared channel draft']
    const thread=input.match(/^\/?(?:thread|report)(?:\s+([a-z0-9][a-z0-9_-]{0,99}))?$/i)
    if(thread){
      const id=(thread[1]||selected()).toLowerCase()
      if(!id)return ['Enter a field report ID, for example /thread hazard-hi-1.','/2/apps/field-reports.html','Open Field reports']
      try {
        const readFrame = () => new Promise((resolve,reject)=>{
          const token = Math.random().toString(36).slice(2)
          const done = e => { if(e.detail?.token===token){ clearTimeout(timeout); removeEventListener('taskiap:hal-thread-result',done); e.detail.error?reject():resolve(e.detail) } }
          const timeout=setTimeout(()=>{removeEventListener('taskiap:hal-thread-result',done);reject()},5000)
          addEventListener('taskiap:hal-thread-result',done)
          dispatchEvent(new CustomEvent('taskiap:hal-thread',{detail:{id,token}}))
        })
        const fromStore=async()=>{
          const st=await import('./store.js'), [reports,messages]=await Promise.all([st.list('field-reports'),st.list('messages')])
          const r=reports?.find(r=>String(r.id).toLowerCase()===id&&r.project===scope)
          const ms=(messages||[]).filter(m=>m.project===scope&&(String(m.thread).toLowerCase()===id||String(m.capture?.id).toLowerCase()===id)).slice(-6)
          return {r,ms}
        }
        if(window.appName&&!document.body.dataset.running) await new Promise(resolve=>{
          const finish=()=>{clearTimeout(timer);removeEventListener('projects',finish);resolve()}
          const timer=setTimeout(finish,2000)
          addEventListener('projects',finish,{once:true})
        })
        const {r,ms}=window.appName ? await readFrame() : await fromStore()
        if(!r&&!ms.length)return ['No matching report thread in this project.','/2/apps/field-reports.html','Open Field reports']
        const summary=r?[r.id+' · '+r.title,[r.location,r.by,r.at].filter(Boolean).join(' · ')]:[id]
        return [summary.filter(Boolean).concat(ms.map(m=>String(m.who||'PULSE')+': '+String(m.text||'').slice(0,280))).join('\n'),r?link('field-reports',r.id):link('pulse'),'Open source']
      }catch{return ['The local report store is unavailable.','/2/apps/field-reports.html','Open Field reports']}
    }
    return ['No local command matches that. '+help]
  }
  async function ask(input){
    if(busy)return
    $('.levels').open=false
    busy=true;$('.form button').disabled=true
    const scope=project
    add('You',input);write();view(2)
    try {const response=await answer(input,scope);if(scope===project){add('HAL',...response);write();draw()}}
    finally{busy=false;$('.form button').disabled=false}
  }
  launch.onclick=()=>view(2,true)
  expand.onclick=()=>view(mode===2?1:2,true)
  for(const b of ui.querySelectorAll('[data-command]'))b.onclick=()=>ask(b.dataset.command)
  $('.collapse').onclick=()=>view(0,true)
  ui.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode){e.stopPropagation();view(mode===2?1:0,true)}})
  $('.form').onsubmit=e=>{e.preventDefault();const value=field.value.trim();if(value&&!busy){field.value='';field.focus();ask(value)}}
  addEventListener('projects',e=>{const next=e.detail?.project;if(typeof next==='string'&&/^[a-z0-9_-]{1,80}$/i.test(next)&&next!==project){project=next;load();draw()}})
  load()
  let keptMode=0
  try{if(sessionStorage.getItem(modeKey)==='1'&&!matchMedia('(max-width:760px)').matches)keptMode=1}catch{}
  view(document.documentElement.dataset.view==='wall'?0:keptMode)
  if(new URLSearchParams(location.search).get('hal')==='commands')view(2)
  if(new URLSearchParams(location.search).get('hal')==='thread'){ let started=false; const run=()=>{if(!started){started=true;ask('/thread')}}; if(window.appName){addEventListener('projects',run,{once:true});setTimeout(run,1200)} else run() }
}
if(new URLSearchParams(location.search).has('hal-embed')&&window.parent!==window&&location.pathname.endsWith('/pulse.html')){
  const style=document.createElement('style')
  style.textContent='#side,.mainwrap>.top,.page>footer{display:none!important}.shell{display:block!important}.mainwrap{margin:0!important;width:100%!important}.page{padding:.35rem!important}'
  document.head.append(style)
} else if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount()
