/* Actual TaskIAP screen identity for the embedded working demo apps.
 * Keep all original controls, model calculations and IDs intact. Only presentation
 * changes; the separate PULSE/field and 3D scene owners keep their own scene logic.
 * The first-party kit and site fonts are cacheable, as are the actual animated marks.
 */
(()=>{
 const APP={
  '0':{key:'today',name:'TODAY',mark:'today'},
  '2':{key:'iap',name:'IAP',mark:'iap-mark'},
  participant:{key:'iap',name:'IAP · Crew',mark:'iap-mark'},
  '3':{key:'fmc',name:'PATH · FMC',mark:'path'},
  '4':{key:'handoff',name:'CORE · Handoff',mark:'core-mark'},
  '6':{key:'hal',name:'HAL',mark:'hal'},
  '7':{key:'xtrud',name:'XTRŮD',mark:'xtrud-mark'},
  '8':{key:'pack',name:'PACK',mark:'pack'}
 };
 const style=`
:root[data-taskiap-demo-shell]{
 color-scheme:dark;--bg:#16181d;--panel:#1f2228;--soft:#23262d;--line:#343944;--ink:#eef0f3;--mut:#a4abb6;
 --act:#3ad7ea;--act-tint:#0e3a42;--on-act:#0b1d21;--now:#ff4fa8;--now-tint:#4a1430;
 --late:#ff6b66;--late-tint:#3d1514;--risk:#f0b429;--risk-tint:#3a2b0d;--met:#3ecf7a;--met-tint:#13301d;
 --critical:#b48cff;--critical-tint:#2a1d45;--bar:#101216;--brand-teal:#19c6dc;--brand-pink:#ff4fa8;
 --dim:var(--mut);--muted:var(--mut);--fg:var(--ink);--text:var(--ink);--night:var(--bg);--paper:var(--panel);
 --surface:var(--panel);--raised:var(--soft);--layer:var(--soft);--panel2:var(--soft);--hair:var(--line);
 --a:var(--act);--cyan:var(--act);--cool:var(--act);--ice:var(--act);--amber:var(--risk);--warn:var(--risk);
 --warm:var(--risk);--green:var(--met);--lime:var(--met);--pink:var(--now);--red:var(--late);
 --sans:"Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",sans-serif;--head:"Barlow Condensed","Arial Narrow",sans-serif;
 --pad:16px;--r-s:6px;--r-m:12px;--demo-toolbar-height:44px;
 font:16px/1.4 var(--sans);
}
:root[data-taskiap-demo-shell] body{margin:0;background:var(--bg)!important;color:var(--ink)!important;font:16px/1.4 var(--sans)}
:root[data-taskiap-demo-shell] :is(h1,h2,h3,h4){font-family:var(--head)!important;letter-spacing:.15px!important;line-height:1.1;font-weight:700}
:root[data-taskiap-demo-shell] h1{font-size:clamp(1.85rem,3.2vw,2.5rem);font-weight:800}
:root[data-taskiap-demo-shell] h2{font-size:1.4rem}
:root[data-taskiap-demo-shell] :is(button,input,textarea,select){font-family:var(--sans)!important;font-variant-numeric:tabular-nums}
:root[data-taskiap-demo-shell] button{font-weight:700;border-radius:var(--r-s);border-color:var(--line);background-color:var(--soft);color:var(--ink);box-shadow:none}
:root[data-taskiap-demo-shell] button:not(:disabled):hover{border-color:var(--act)}
:root[data-taskiap-demo-shell] :is(.primary,button[aria-pressed=true]:not(.package):not(.source-button):not(.ticket),.btn.primary){background:var(--act)!important;color:var(--on-act)!important;border-color:var(--act)!important}
:root[data-taskiap-demo-shell] button:disabled{background:var(--soft)!important;color:var(--mut)!important;border-color:var(--line)!important;cursor:not-allowed}
:root[data-taskiap-demo-shell] :is(input:not([type=range]),select,textarea){background:var(--bg);border-color:var(--line);color:var(--ink)}
:root[data-taskiap-demo-shell] input[type=range]{accent-color:var(--act)}
:root[data-taskiap-demo-shell] :is(button,input,textarea,select,a,summary,[tabindex]):focus-visible{outline-color:var(--act)!important}
:root[data-taskiap-demo-shell] :is(.card,.panel,.work,.sources,.stat,.ticket,.section,.package,.message,.note,.room,.report section){
 border-color:var(--line);border-radius:var(--r-m);box-shadow:none
}
:root[data-taskiap-demo-shell] :is(.card,.panel,.work,.sources,.stat,.room,.report section){background:var(--panel)}
:root[data-taskiap-demo-shell] :is(.eyebrow,.marker,.prehead,.view-label,.tag,.label,.mono,.type,.badge,.eye){
 font-family:var(--head);letter-spacing:1px;text-transform:uppercase;font-weight:700
}
:root[data-taskiap-demo-shell] :is(.eyebrow,.marker,.view-label,.prehead,.label,.eye){color:var(--mut)}
:root[data-taskiap-demo-shell] :is(.hold,.hold-status,.chip.held,.warning){color:var(--risk);background:var(--risk-tint);border-color:color-mix(in srgb,var(--risk) 33%,var(--line))}
:root[data-taskiap-demo-shell] :is(.chip.ready,.status.clear){color:var(--met);background:var(--met-tint);border-color:color-mix(in srgb,var(--met) 35%,var(--line))}
:root[data-taskiap-demo-shell] [hidden]{display:none!important}
/* Real site toolbar: concise, non-navigating demo identity. The source controls
   continue to be the real buttons in the scene; there are no dummy hamburger icons. */
.taskiap-demo-workbar{display:flex;align-items:center;gap:8px;min-height:var(--demo-toolbar-height);width:100%;padding:4px 13px;color:var(--ink);background:var(--bar);border-bottom:3px solid transparent;border-image:linear-gradient(90deg,var(--brand-teal),var(--brand-pink)) 1;box-sizing:border-box;font:700 15px/1.1 var(--sans);white-space:nowrap}
.taskiap-demo-workbar .ti-site{display:inline-flex;align-items:center;gap:6px;flex:none}
.taskiap-demo-workbar .ti-site img{width:27px;height:27px;border-radius:6px;display:block}
.taskiap-demo-workbar .ti-wordmark{font:800 23px/1 var(--head);letter-spacing:.3px}
.taskiap-demo-workbar .ti-wordmark b{color:var(--brand-teal)}
.taskiap-demo-workbar .ti-divider{height:23px;border-left:1px solid var(--line);margin-left:2px}
.taskiap-demo-workbar .ti-app{display:inline-flex;align-items:center;gap:5px;min-width:0}
.taskiap-demo-workbar .ti-app img{width:27px;height:27px;border-radius:6px;display:block;flex:none}
.taskiap-demo-workbar .ti-app-label{font:700 19px/1 var(--head);overflow:hidden;text-overflow:ellipsis}
.taskiap-demo-workbar .ti-context{margin-left:auto;color:var(--mut);font-size:12px;font-weight:400;overflow:hidden;text-overflow:ellipsis}
.taskiap-demo-workbar .ti-context strong{font-size:11px;color:var(--act);letter-spacing:.08em}
@media(max-width:560px){.taskiap-demo-workbar{gap:5px;padding-inline:8px}.taskiap-demo-workbar .ti-wordmark{font-size:21px}.taskiap-demo-workbar .ti-app-label{font-size:17px}.taskiap-demo-workbar .ti-context{font-size:0}.taskiap-demo-workbar .ti-context strong{font-size:11px}.taskiap-demo-workbar .ti-site img,.taskiap-demo-workbar .ti-app img{width:25px;height:25px}}
/* De-duplicate just the existing demo mast-brand, not actual app headings or controls. */
:root[data-taskiap-demo-shell="today"] body>.shell>header,
:root[data-taskiap-demo-shell="iap"] body>header.top,
:root[data-taskiap-demo-shell="fmc"] main>header,
:root[data-taskiap-demo-shell="handoff"] body>header.top,
:root[data-taskiap-demo-shell="hal"] body>header.shell.bar,
:root[data-taskiap-demo-shell="xtrud"] main>header,
:root[data-taskiap-demo-shell="pack"] body>header{display:none!important}
/* TODAY: maintain the quiet opening scene while making the briefing a real TODAY card,
   not an oversized magazine cover. The existing check/draft flow is left untouched. */
:root[data-taskiap-demo-shell="today"] body>.shell{padding:0;max-width:none}
:root[data-taskiap-demo-shell="today"] main{max-width:1280px;margin:auto;padding:14px 16px}
:root[data-taskiap-demo-shell="today"] :is(.frame,.plan){border-radius:12px}
:root[data-taskiap-demo-shell="today"] .frame{min-height:calc(100vh - 72px)!important}
:root[data-taskiap-demo-shell="today"] .frame h1{font-size:clamp(2.65rem,6vw,4.65rem)}
:root[data-taskiap-demo-shell="today"] .breath{color:#eef0f3}.taskiap-demo-workbar+.shell .orb{background:var(--risk);box-shadow:none}
:root[data-taskiap-demo-shell="today"] .plan{background:var(--panel)!important;padding:18px}
:root[data-taskiap-demo-shell="today"] .plan h1{font-size:2.2rem}
:root[data-taskiap-demo-shell="today"] .plan .card{background:var(--soft)}
:root[data-taskiap-demo-shell="today"] .plan .card.hold{background:var(--risk-tint);color:var(--ink);border-left:3px solid var(--risk)}
:root[data-taskiap-demo-shell="today"] .plan .hold .mark{color:var(--risk)}
:root[data-taskiap-demo-shell="today"] .hal{background:url('/icons/hal.svg') center/contain no-repeat!important;border:0!important;border-radius:4px!important;width:28px!important;height:20px!important;box-shadow:none!important}
:root[data-taskiap-demo-shell="today"] .ghost{color:var(--ink);background:var(--soft)}
/* IAP stays a sticky-note pull-planning wall; sticky colours identify trades,
   while purple, not red, identifies a critical chain in the TaskIAP kit. */
:root[data-taskiap-demo-shell="iap"] main#app{margin:12px auto;padding:0;width:calc(100% - 24px)}
:root[data-taskiap-demo-shell="iap"] .intro h1{font-size:2.4rem;letter-spacing:.2px}
:root[data-taskiap-demo-shell="iap"] .wall{background:#101216;background-image:radial-gradient(#343944 1px,transparent 1px);border-radius:12px}
:root[data-taskiap-demo-shell="iap"] .wall .note{color:#172830;border-radius:6px;border-top-width:5px}
:root[data-taskiap-demo-shell="iap"] .note.critical{outline:3px solid var(--critical);outline-offset:-4px}
:root[data-taskiap-demo-shell="iap"] .wall .note input{background:#fff;color:#1c1f24;border-color:#9babb5}
:root[data-taskiap-demo-shell="iap"] .stat b{font:800 1.6rem/1 var(--head)}
/* PATH/FMC uses real forecast semantics and neutral tiles; the engine and chart
   remain unchanged. Teal = alternate plan, amber = baseline uncertainty. */
:root[data-taskiap-demo-shell="fmc"] main{padding:16px}
:root[data-taskiap-demo-shell="fmc"] .intro h1{font-size:2.35rem}
:root[data-taskiap-demo-shell="fmc"] .card b{font-family:var(--head);font-size:2.15rem}
:root[data-taskiap-demo-shell="fmc"] .card{background:var(--panel);border-top:3px solid var(--line)}
:root[data-taskiap-demo-shell="fmc"] .card:has(.warm){border-top:3px solid var(--risk)}
:root[data-taskiap-demo-shell="fmc"] .card:has(.cool){border-top:3px solid var(--act)}
:root[data-taskiap-demo-shell="fmc"] .plot{background:var(--bg)}
/* CORE actions/report — slate Kanban columns, actual TaskIAP teal selection. */
:root[data-taskiap-demo-shell="handoff"] main{padding:14px 16px;max-width:1280px}
:root[data-taskiap-demo-shell="handoff"] .mast{padding:12px 0}
:root[data-taskiap-demo-shell="handoff"] .mast h1{font-size:2.35rem}
:root[data-taskiap-demo-shell="handoff"] .mast h1 span{color:var(--act)}
:root[data-taskiap-demo-shell="handoff"] :is(.ticket,.source-button){background:var(--soft);border-color:var(--line)}
:root[data-taskiap-demo-shell="handoff"] .ticket h4{font-size:1.2rem}
:root[data-taskiap-demo-shell="handoff"] :is(.source-button,.src-link){color:var(--act)}
:root[data-taskiap-demo-shell="handoff"] .switcher button[aria-pressed=true]{background:var(--act);color:var(--on-act)}
/* HAL uses the actual iris-bearing wordmark and a compact command-panel
   hierarchy; the source inspector is a normal CORE-like panel. */
:root[data-taskiap-demo-shell="hal"] main.shell{width:min(calc(100% - 24px),1280px);padding:12px 0}
:root[data-taskiap-demo-shell="hal"] .mast{gap:12px;padding:8px 0 14px}
:root[data-taskiap-demo-shell="hal"] .mast h1{font-size:2.35rem}
:root[data-taskiap-demo-shell="hal"] .hal-eye{width:60px!important;height:50px!important;aspect-ratio:auto!important;border:0!important;border-radius:7px;background:#202429 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='287 136 66 66'%3E%3Ccircle cx='320' cy='169' r='26' fill='%23fa404b' opacity='.12'/%3E%3Ccircle cx='320' cy='169' r='19' fill='none' stroke='%23fd5d60' stroke-width='2.1'/%3E%3Ccircle cx='320' cy='169' r='12.5' fill='%23ff454e'/%3E%3Ccircle cx='320' cy='169' r='4.4' fill='%23ffe2ce'/%3E%3C/svg%3E") center/contain no-repeat!important;box-shadow:none}
:root[data-taskiap-demo-shell="hal"] .hal-eye::before,:root[data-taskiap-demo-shell="hal"] .hal-eye::after{display:none}
:root[data-taskiap-demo-shell="hal"] .message{background:var(--soft)}
:root[data-taskiap-demo-shell="hal"] .message.user{background:var(--act-tint);border-color:#26606b}
:root[data-taskiap-demo-shell="hal"] .head{font:700 1rem/1.2 var(--head)}
:root[data-taskiap-demo-shell="hal"] .cite{color:var(--act)}
:root[data-taskiap-demo-shell="hal"] .compose input{background:var(--bg)}
/* XTRUD: controls and parametric viewport only; no modification to geometry,
   constraint calculations, mouse/slider logic or the model itself. */
:root[data-taskiap-demo-shell="xtrud"] main{padding:14px 16px;max-width:1280px}
:root[data-taskiap-demo-shell="xtrud"] main>h1{font-size:2.35rem}
:root[data-taskiap-demo-shell="xtrud"] .viewport{background:var(--bg)}
:root[data-taskiap-demo-shell="xtrud"] .panel{background:var(--panel)}
:root[data-taskiap-demo-shell="xtrud"] .status:not(.clear){background:var(--risk-tint);border-color:var(--risk);color:var(--risk)}
:root[data-taskiap-demo-shell="xtrud"] .metric b{font-family:var(--head);font-size:1.65rem}
/* PACK: compact package list with status chips, source links and explicit gates. */
:root[data-taskiap-demo-shell="pack"] main{padding-inline:16px;max-width:1280px}
:root[data-taskiap-demo-shell="pack"] .hero{padding:14px 0}
:root[data-taskiap-demo-shell="pack"] .hero h1{font-size:2.35rem}
:root[data-taskiap-demo-shell="pack"] .hero h1 span{color:var(--act)}
:root[data-taskiap-demo-shell="pack"] :is(.package,.map,.section){background:var(--soft)}
:root[data-taskiap-demo-shell="pack"] .package[aria-pressed=true]{background:var(--act-tint);box-shadow:inset 3px 0 0 var(--now);border-color:var(--act)}
:root[data-taskiap-demo-shell="pack"] .gate button:not(:disabled){background:var(--act);color:var(--on-act)}
:root[data-taskiap-demo-shell="pack"] .evidence-bar button{color:var(--act)}
@media(max-width:560px){:root[data-taskiap-demo-shell] h1{font-size:1.95rem}:root[data-taskiap-demo-shell] main{min-width:0}:root[data-taskiap-demo-shell] .grid>*{min-width:0}}

/* App structure: the same actual task surfaces, now in the corresponding
   working-app hierarchy. The active selectors remain those of the original sandbox. */
.ti-app-segments {display:flex;align-items:center;gap:2px;flex-wrap:wrap;margin:8px 0 10px;padding:3px;border:1px solid var(--line);border-radius:9px;background:var(--soft);width:fit-content;max-width:100%}
.ti-app-segments button{min-height:35px;padding:5px 12px;border-color:transparent;border-radius:6px;font-size:14px;background:transparent;color:var(--mut)}
.ti-app-segments button[aria-pressed=true]{background:var(--act)!important;color:var(--on-act)!important}
.ti-today-head{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:0 0 10px;font:700 14px/1 var(--sans)}
.ti-next{color:var(--act);font-weight:700}
.ti-task-chip{padding:3px 7px;border:1px solid var(--line);border-radius:99px;font-size:11px;color:var(--mut);background:var(--soft)}
.ti-today-calendar{margin:8px 0;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}
.ti-today-calendar h2{margin:0 0 8px}
.ti-today-calendar ol{list-style:none;padding:0;margin:0}
.ti-today-calendar li{display:grid;grid-template-columns:82px 1fr;gap:8px;align-items:start;padding:8px 0;border-top:1px solid var(--line)}
.ti-today-calendar time{color:var(--act);font-weight:700}
.ti-today-calendar p{margin:3px 0;color:var(--mut);font-size:14px}
:root[data-taskiap-demo-shell="today"] #action .plan-title-row{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
:root[data-taskiap-demo-shell="today"] #action .plan-title-row h1{margin:0;font-size:2rem}
:root[data-taskiap-demo-shell="today"] #action .plan-title-row .ti-date{color:var(--mut);font-size:13px}
:root[data-taskiap-demo-shell="today"] #action .grid>.card{border:1px solid var(--line);padding:13px;margin:0}
:root[data-taskiap-demo-shell="today"] #action .grid>.card:first-child{border-left:3px solid var(--risk)}
:root[data-taskiap-demo-shell="today"] #action .grid>.card:nth-child(2){border-left:3px solid var(--act)}
:root[data-taskiap-demo-shell="today"] #action .grid>.card .mark{font-size:11px}
:root[data-taskiap-demo-shell="today"] #action .grid>.card h2{font-size:1.6rem;margin:6px 0}
:root[data-taskiap-demo-shell="today"] #action:has(.draft:not([hidden])) .ti-app-segments,
:root[data-taskiap-demo-shell="today"] #action:has(.draft:not([hidden])) .ti-today-calendar{display:none!important}
:root[data-taskiap-demo-shell="today"] #action:has(.draft:not([hidden])) .plan-title-row{grid-column:1/-1}
:root[data-taskiap-demo-shell="fmc"] .ti-fmc-navigation{grid-column:1/-1}
:root[data-taskiap-demo-shell="fmc"] main:has(.ti-fmc-navigation) .ti-fmc-navigation{margin:0 0 4px}
:root[data-taskiap-demo-shell="fmc"] .ti-fmc-target:focus-visible{outline:2px solid var(--act);outline-offset:3px}
:root[data-taskiap-demo-shell="handoff"] .switcher{display:flex!important;gap:3px;margin:4px 0 10px}
:root[data-taskiap-demo-shell="handoff"] .switcher button{min-height:30px;padding:4px 9px;border-radius:6px}
:root[data-taskiap-demo-shell="handoff"] .lane{background:var(--bg);border:1px solid var(--line);border-radius:8px}
:root[data-taskiap-demo-shell="handoff"] .lane h3{display:flex;align-items:center;justify-content:space-between}
:root[data-taskiap-demo-shell="handoff"] .lane[data-lane="Done"] h3{color:var(--met)}
:root[data-taskiap-demo-shell="handoff"] .lane[data-lane="In progress"] h3{color:var(--act)}
:root[data-taskiap-demo-shell="handoff"] .ticket{border-left:2px solid var(--line)}
:root[data-taskiap-demo-shell="handoff"] .lane[data-lane="Done"] .ticket{border-left-color:var(--met)}
:root[data-taskiap-demo-shell="handoff"] .lane[data-lane="In progress"] .ticket{border-left-color:var(--act)}
:root[data-taskiap-demo-shell="hal"] .compose{display:flex!important;align-items:center;gap:5px;padding:6px 8px;background:var(--bar);border-top:1px solid var(--line)}
:root[data-taskiap-demo-shell="hal"] .compose .ti-hal-command-mark{display:block;width:35px;height:29px;border-radius:4px;flex:none}
:root[data-taskiap-demo-shell="hal"] .compose button{min-height:34px;min-width:43px;padding:4px 8px}
:root[data-taskiap-demo-shell="hal"] .compose input{min-height:34px}
:root[data-taskiap-demo-shell="hal"] .chat{height:clamp(180px,42vh,280px)!important}
:root[data-taskiap-demo-shell="pack"] .filters{display:flex!important;gap:3px;margin:5px 0 8px}
:root[data-taskiap-demo-shell="pack"] .filters button{min-height:29px;padding:4px 8px}
 `;
 window.themeOneShiftPrototype=(source,key)=>{
  const app=APP[String(key)];if(!app||typeof source!=='string')return source;
  const doc=new DOMParser().parseFromString(source,'text/html');
  if(doc.querySelector('.taskiap-demo-workbar'))return source;
  doc.documentElement.setAttribute('data-theme','dark');doc.documentElement.setAttribute('data-taskiap-demo-shell',app.key);
  const kit=doc.createElement('link');kit.rel='stylesheet';kit.href='/2/host/kit.css';doc.head.append(kit);
  const skin=doc.createElement('style');skin.id='taskiap-one-shift-kit';skin.textContent=style;doc.head.append(skin);
  const bar=doc.createElement('div');bar.className='taskiap-demo-workbar';bar.setAttribute('role','banner');
  bar.innerHTML='<span class="ti-site"><img src="/icons/taskiap-mark.svg" alt="" width="27" height="27"><span class="ti-wordmark">Task<b>IAP</b></span></span><span class="ti-divider" aria-hidden="true"></span><span class="ti-app"><img src="/icons/'+app.mark+'.svg" alt="" width="27" height="27"><strong class="ti-app-label">'+app.name+'</strong></span><span class="ti-context">Harbour Island · <strong>DEMO</strong></span>';
  // Maintain navigable app semantics in the isolated demo without linking away.
  if(app.key==='today'){
   const plan=doc.querySelector('#action'),heading=doc.querySelector('#action-title'),eye=plan?.querySelector(':scope > .eyebrow');
   if(plan&&heading){
    const row=doc.createElement('div');row.className='plan-title-row';
    heading.textContent='TODAY';heading.before(row);row.append(heading);
    const date=doc.createElement('span');date.className='ti-date';date.textContent='today 19APR2027 · Day shift';row.append(date);if(eye)eye.hidden=true;
    const tabs=doc.createElement('nav');tabs.className='ti-app-segments';tabs.setAttribute('aria-label','TODAY views');tabs.innerHTML='<button type="button" data-ti-today="needs" aria-pressed="true">Needs you</button><button type="button" data-ti-today="calendar" aria-pressed="false">Calendar</button>';row.after(tabs);
    const grid=plan.querySelector(':scope > .grid');
    if(grid){
     [...grid.querySelectorAll(':scope > .card')].forEach((card,i)=>{
      const head=doc.createElement('div');head.className='ti-today-head';head.innerHTML='<span class="ti-next">'+(i===0?'Next action':'Upcoming check')+'</span><span class="ti-task-chip">'+(i===0?'Field constraint':'ROUNDS')+'</span><span class="ti-task-chip">'+(i===0?'2 left':'1 left')+'</span>';card.prepend(head);
     });
     const cal=doc.createElement('section');cal.className='ti-today-calendar';cal.hidden=true;cal.innerHTML='<h2>Day plan · 19 April 2027</h2><ol><li><time>06:10</time><div><b>Review east-gate access hold</b><p>Keep deliveries off the held route. Confirm access before dispatch.</p></div></li><li><time>07:20</time><div><b>Walk the boundary</b><p>Meet at the designated safe viewing point.</p></div></li></ol>';grid.after(cal);
     const bind=doc.createElement('script');bind.textContent="document.querySelectorAll('[data-ti-today]').forEach(b=>b.addEventListener('click',()=>{const calendar=b.dataset.tiToday==='calendar';const g=document.querySelector('#action > .grid'),c=document.querySelector('.ti-today-calendar');g.hidden=calendar;c.hidden=!calendar;document.querySelectorAll('[data-ti-today]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));}));";doc.body.append(bind);
    }
   }
  }else if(app.key==='fmc'){
   const main=doc.querySelector('main');if(main){
    const tabs=doc.createElement('nav');tabs.className='ti-app-segments ti-fmc-navigation';tabs.setAttribute('aria-label','PATH forecast views');tabs.innerHTML='<button type="button" data-ti-fmc="plot" aria-pressed="true">Forecast details</button><button type="button" data-ti-fmc="lead" aria-pressed="false">Try a what-if</button>';main.prepend(tabs);
    const bind=doc.createElement('script');bind.textContent="document.querySelectorAll('[data-ti-fmc]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-ti-fmc]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));const target=document.getElementById(b.dataset.tiFmc);if(target){target.setAttribute('tabindex','0');target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',behavior:'instant'});}}));";doc.body.append(bind);
   }
  }else if(app.key==='hal'){
   const form=doc.querySelector('#hal-compose');if(form){const mark=doc.createElement('img');mark.className='ti-hal-command-mark';mark.src='/icons/hal.svg';mark.alt='HAL';mark.width=35;mark.height=29;form.prepend(mark);const submit=form.querySelector('button[type=submit],button');if(submit)submit.textContent='Ask';}
  }else if(app.key==='pack'){
   const h=doc.querySelector('.hero h1');if(h)h.textContent='PACK';
   const p=doc.querySelector('.hero p');if(p)p.textContent='Work package triage · Keep the east gate held and review alternate work.';
  }
  doc.body.prepend(bar);
  return '<!doctype html>\n'+doc.documentElement.outerHTML;
 };
 window.oneShiftTheme=Object.freeze({transform:window.themeOneShiftPrototype});
})();
