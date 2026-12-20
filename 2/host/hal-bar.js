// A local, read-only command conversation. No provider, posts or project writes.
const projectDefault = 'harbour-island'
const routes = {home:'home', site:'site', pulse:'pulse', core:'atlas', atlas:'atlas', today:'today', path:'path', scope:'wbs', pack:'wbs', wbs:'wbs', trace:'requirements', procs:'sops', 'field reports':'field-reports', 'field-reports':'field-reports', rfi:'rfi'}
const special = {rounds:'/2/lab/rounds.html'}
const names = {atlas:'CORE', wbs:'SCOPE / PACK', sops:'PROCS', requirements:'TRACE', parametricIDE:'XTRŮD', iap:'IAP'}
const css = `
:host{position:fixed;z-index:39;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));font:15px/1.4 system-ui;max-width:calc(100% - 24px);color:#edf7fa}
*{box-sizing:border-box}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer}button,a,input{outline-offset:3px}button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #7fe2df}
button{border:1px solid #597480;background:#203542;color:inherit;border-radius:7px;min-height:40px;padding:.3rem .65rem;font-weight:700;white-space:nowrap}.launcher{border-radius:50px;background:#15242e;box-shadow:0 2px 12px #0007}.eye{color:#ff7e87;margin-inline-end:.32em}
.bar{display:flex;flex-direction:column;width:min(410px,calc(100vw - 24px));max-height:calc(100dvh - 38px);border-radius:12px;background:#14222d;border:1px solid #597480;box-shadow:0 4px 24px #0008;overflow:hidden}
.head,.form{display:flex;align-items:center;padding:.45rem;gap:.35rem}.full{color:#a5f4ec;font-size:.78rem;white-space:nowrap}.channelsFrame{width:100%;height:min(49dvh,440px);min-height:200px;border:0;border-top:1px solid #597480;background:#14222d}.bar.compact{display:flex;flex-direction:row;width:min(430px,calc(100vw - 24px))}.bar.compact .head{padding:.25rem .35rem}.bar.compact .form{flex:1;min-width:0;padding:.25rem;border-top:0}.bar.compact .sub{display:none}.bar.compact .head span{font-size:.8rem}.bar.compact button{padding-inline:.38rem}.head span{margin-right:auto;font-weight:700}.form{border-top:1px solid #3d515c}.form input{flex:1;min-width:0;border:1px solid #597480;background:#0c1821;color:#edf7fa;border-radius:7px;min-height:40px;padding:.3rem .55rem}.form button{background:#6de0d7;color:#132726}
.sub{padding:0 .65rem .45rem;color:#b8c7d0;font-size:.79rem}.log{min-height:65px;max-height:min(40dvh,310px);overflow:auto;overscroll-behavior:contain;padding:.3rem .65rem;border-block:1px solid #3d515c}.msg{padding:.42rem 0;white-space:pre-wrap;overflow-wrap:anywhere;border-bottom:1px solid #3d515c}.msg:last-child{border:none}.msg b{color:#8ce6df}.msg a{color:#a5f4ec;display:inline-block;margin-top:.25rem}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}@media(max-width:420px){button,.form input{min-height:44px}}
`
function mount() {
  if (document.querySelector('taskiap-hal-bar')) return
  const host=document.createElement('taskiap-hal-bar'), ui=host.attachShadow({mode:'open'})
  ui.innerHTML=`<style>${css}</style><button class="launcher" type="button" aria-expanded="false" aria-controls="hal-panel"><span class="eye" aria-hidden="true">●</span>HAL</button><section class="bar" id="hal-panel" aria-label="HAL command panel" hidden><header class="head"><span><i class="eye" aria-hidden="true">●</i> HAL</span><button class="expand" type="button" aria-expanded="false" aria-controls="hal-log">Expand</button><a class="full" href="/2/apps/pulse.html?show=pulse-threads" hidden>Full page</a><button class="channels" type="button" hidden>Channels</button><button class="collapse" type="button" aria-label="Collapse HAL">×</button></header><div class="sub"></div><div class="log" id="hal-log" role="log" aria-live="polite" hidden></div><iframe class="channelsFrame" title="PULSE project, trade and record channels" hidden></iframe><form class="form"><label class="sr" for="hal-command">HAL command</label><input id="hal-command" placeholder="Try /help or /thread" maxlength="350" autocomplete="off"><button type="submit">Ask</button></form></section>`
  document.body.append(host)
  const space=document.createElement('style');space.textContent='html:not([data-view="wall"]) body .mainwrap>.page,body:not(.framed) .page{padding-bottom:calc(78px + env(safe-area-inset-bottom))}body[data-hal-visible] .v-column.box.dock,body[data-hal-visible] .v-column.composer,body[data-hal-visible] .v-frame.timebar{bottom:calc(64px + env(safe-area-inset-bottom))}body:has(.capturing,.keybar) taskiap-hal-bar{display:none}';document.head.append(space)
  const $=sel=>ui.querySelector(sel), launch=$('.launcher'), bar=$('.bar'), expand=$('.expand'), log=$('.log'), field=$('input')
  const app=()=> host.dataset.app || window.appName || (location.pathname.endsWith('/parametricIDE/plan.html') ? 'iap' : location.pathname.includes('/parametricIDE/') ? 'parametricIDE' : '') || location.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/,'') || 'home'
  const selected=()=>new URLSearchParams(location.search).get('show') || (location.hash.startsWith('#rec=') ? location.hash.split('/').at(-1) : '')
  let project=projectDefault, mode=0, rows=[], busy=false, inChannels=false
  const key=()=> 'taskiap.hal.session.'+project
  function load(){try {const parsed=JSON.parse(sessionStorage.getItem(key())); rows=Array.isArray(parsed)?parsed:[]} catch {rows=[]}}
  const write=()=> {try{sessionStorage.setItem(key(),JSON.stringify(rows.slice(-36)))}catch{}}
  const link=(name,id)=>'/2/apps/'+name+'.html'+(id?'?show='+encodeURIComponent(id):'')
  const add=(who,text,href,label)=>rows.push({who,text,href,label})
  function draw(){
    $('.sub').textContent=(names[app()] || app().toUpperCase())+' · '+project+' · Local commands only'
    log.replaceChildren()
    for(const m of rows){const item=document.createElement('div');item.className='msg';const by=document.createElement('b');by.textContent=m.who+' ';item.append(by,document.createTextNode(m.text));if (typeof m.href==='string' && /^\/(?:2\/|parametricIDE\/)/.test(m.href)){const a=document.createElement('a');a.href=m.href;a.textContent=m.label||'Open';item.append(document.createElement('br'),a)}log.append(item)}
    log.scrollTop=log.scrollHeight
  }
  const modeKey='taskiap.hal.mode'
  function view(next,focus=false){mode=next;document.body.toggleAttribute('data-hal-visible',mode>0);bar.classList.toggle('compact',mode===1);
    if(focus||mode!==2)try{sessionStorage.setItem(modeKey,String(mode===2?1:mode))}catch{};if(next!==2) inChannels=false;
    $('.channels').hidden=mode!==2;$('.channels').textContent=inChannels?'Commands':'Channels';
    $('.channelsFrame').hidden=!inChannels;$('.full').hidden=!inChannels;$('.form').hidden=inChannels;launch.hidden=!!mode;launch.setAttribute('aria-expanded',String(!!mode));bar.hidden=!mode;log.hidden=mode!==2||inChannels;expand.setAttribute('aria-expanded',String(mode===2));expand.textContent=mode===2?'Compact':'Expand';draw();if(focus)(mode?field:launch).focus({preventScroll:true})}
  function threadUrl(show='pulse-threads', say=''){
    const params=new URLSearchParams({show});
    if(say)params.set('say',say)
    return '/2/apps/pulse.html?'+params
  }
  const help='Commands: /context shows this page; /open SITE opens an app link; /thread REPORT-ID reads a PULSE thread. HAL does not send messages, edit records, or use an AI provider.'
  async function answer(input,scope){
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
    busy=true;$('.form button').disabled=true
    const scope=project
    add('You',input);write();view(2)
    try {const response=await answer(input,scope);if(scope===project){add('HAL',...response);write();draw()}}
    finally{busy=false;$('.form button').disabled=false}
  }
  launch.onclick=()=>view(1,true)
  expand.onclick=()=>view(mode===2?1:2)
  $('.channels').onclick=()=>{
    inChannels=!inChannels
    const frame=$('.channelsFrame')
    if(inChannels&&!frame.getAttribute('src'))frame.src=threadUrl()+'&hal-embed=1'
    view(2)
  }
  $('.collapse').onclick=()=>view(0,true)
  ui.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode){e.stopPropagation();view(mode===2?1:0,true)}})
  $('.form').onsubmit=e=>{e.preventDefault();const value=field.value.trim();if(value&&!busy){field.value='';field.focus();ask(value)}}
  addEventListener('projects',e=>{const next=e.detail?.project;if(typeof next==='string'&&/^[a-z0-9_-]{1,80}$/i.test(next)&&next!==project){project=next;load();draw()}})
  load();let keptMode=1;try{if(sessionStorage.getItem(modeKey)==='0')keptMode=0}catch{}
  view(document.documentElement.dataset.view==='wall'?0:keptMode)
  if(new URLSearchParams(location.search).get('hal')==='thread'){ let started=false; const run=()=>{if(!started){started=true;ask('/thread')}}; if(window.appName){addEventListener('projects',run,{once:true});setTimeout(run,1200)} else run() }
}
if(new URLSearchParams(location.search).has('hal-embed')&&window.parent!==window&&location.pathname.endsWith('/pulse.html')){
  const style=document.createElement('style')
  style.textContent='#side,.mainwrap>.top,.page>footer{display:none!important}.shell{display:block!important}.mainwrap{margin:0!important;width:100%!important}.page{padding:.35rem!important}'
  document.head.append(style)
} else if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount()
