// A single question with a reproducible starting point. The URL carries
// only a named example, never a project ID or a copy of project data.
customElements.define('shift-demo',class extends HTMLElement {
 connectedCallback(){
  if(this.shadowRoot||!window.shiftPlan)return;
  const ui=this.attachShadow({mode:'open'});
  const {schedule,scenario,hh,target,start,tasks}=window.shiftPlan;
  const labels=['Access check','Materials','Civil','Handoff'];
  const url=new URL(location.href);
  const addressable=this.hasAttribute('share');
  ui.innerHTML=`
  <style>
   :host{display:block;min-width:0;container-type:inline-size;color-scheme:dark;color:#f5f7f6;font:16px/1.4 'Atkinson Hyperlegible',system-ui,sans-serif}
   *{box-sizing:border-box}
   section{background:#102531;border:1px solid #3a5362;border-radius:16px;padding:clamp(14px,4cqw,28px);box-shadow:0 16px 50px #0002}
   header,footer,.line,.options{display:flex;align-items:center;justify-content:space-between;gap:12px}
   header{align-items:flex-start}small,.clock,.dur{font:500 .75rem/1.3 ui-monospace,monospace;letter-spacing:.03em;color:#b4c9d2}
   small{display:block;letter-spacing:.1em;font-size:12px;text-transform:uppercase}
   strong{font-size:clamp(41px,10cqw,61px);font-variant-numeric:tabular-nums;letter-spacing:-.055em;line-height:1.05}
   .delta{color:#b7e5ff;white-space:nowrap;font-size:17px;margin-top:4px;display:block;text-align:right}
   .late .delta{color:#ffba87}
   .plot{margin:12px 0 18px;--left:106px;--right:60px}
   .line,.axis{display:grid;grid-template-columns:var(--left) 1fr var(--right);gap:0;font-size:15px;height:33px}
   .axis{height:25px;align-items:start}.clock{display:flex;position:relative;justify-content:space-between}
   .clock span:nth-child(2){position:absolute;left:33.3333%;transform:translateX(-50%)}.target{position:absolute;left:83.3333%;transform:translateX(-50%);color:#ffc184}
   .track{position:relative;height:100%;background:repeating-linear-gradient(90deg,#ffffff14 0 1px,transparent 1px 16.66667%);border-right:1px solid #ffffff14}
   .track:after{content:'';position:absolute;left:83.33333%;height:100%;border-left:1px dashed #ffbd83}
   .bar{position:absolute;top:calc(50% - 7px);height:14px;left:var(--x);width:var(--w);border-radius:3px;background:#89c0e8;transition:width .33s ease,left .33s ease}
   .slack{position:absolute;top:calc(50% - 7px);height:14px;left:var(--x);width:var(--w);background:repeating-linear-gradient(-45deg,#89c0e858 0 2px,transparent 2px 5px)}
   .line[data-id=prep] .bar{background:#6ce1d3}.line[data-id=handoff] .bar{background:#ffbd83}
   .dur{justify-self:end;letter-spacing:0;font-size:13px;color:#dce8ee}
   .choice{font-size:17px;font-weight:700;margin:0 0 9px}
   .options{gap:5px}
   button,a{font:inherit;font-weight:700;text-decoration:none;color:inherit;cursor:pointer}
   button{background:none;border:1px solid #53707f;border-radius:7px;flex:1;padding:8px 3px;min-height:44px;white-space:nowrap}
   button:hover{border-color:#a6e7ee}button[aria-pressed=true]{color:#082431;background:#96ebe0;border-color:transparent}
   :focus-visible{outline:3px solid #ffc184;outline-offset:2px}
   .why{margin:14px 0;min-height:2.8em;color:#d7e6ed;text-wrap:pretty}
   footer{border-top:1px solid #3a5362;padding-top:12px;color:#c4d6de;font-size:14px}
   footer a{color:#92ece0;font-size:16px;padding:5px 0}a:hover{text-decoration:underline}
   @container(max-width:415px){
    .plot{--left:84px;--right:46px;margin:9px 0 12px}.line{font-size:13px;height:29px}
    .clock,.dur,small{font-size:11px}.delta{font-size:15px}button{font-size:14px}.choice{font-size:16px}.why{font-size:15px}
    footer{font-size:12px}footer a{font-size:14px}.options{gap:4px}
   }
   @container(max-width:320px){.options button{font-size:12px}.line{font-size:12px}.plot{--left:72px;--right:42px}.clock{font-size:10px}footer span{display:none}}
   @media(prefers-reduced-motion:reduce){.bar{transition:none}}
   @media print{section{print-color-adjust:exact;-webkit-print-color-adjust:exact;break-inside:avoid}.options button:not([aria-pressed=true]),footer{display:none}}
  </style>
  <section aria-label="Harbour Island handoff planner">
   <header aria-live="polite" aria-atomic="true">
    <div><small>Forecast handoff</small><strong></strong></div>
    <div><small>Target 08:30</small><b class="delta"></b></div>
   </header>
   <div class="plot">
    <div class="axis" aria-hidden="true"><div></div><div class="clock"><span>06:00</span><span>07:00</span><span class="target">08:30</span></div></div>
    ${tasks.map((id,i)=>`<div class="line" data-id="${id}"><span>${labels[i]}</span><div class="track"><i class="bar"></i><i class="slack"></i></div><span class="dur"></span></div>`).join('')}
   </div>
   <div class="choice">Who needs another 15 minutes?</div>
   <div class="options" role="group" aria-label="Who needs another 15 minutes?">
    <button data-choice="base">Original</button><button data-choice="walk">Access check</button><button data-choice="prep">Civil</button>
   </div>
   <div class="why" aria-live="polite"></div>
   <footer><span>Staging Area 5</span><a>Open planning board →</a></footer>
  </section>`;
  const get=selector=>ui.querySelector(selector);
  const percent=m=>m/180*100+'%';
  function draw(choice){
   const state=scenario(choice),plan=schedule(state),gap=plan.end-target;
   get('section').classList.toggle('late',gap>0);
   get('strong').textContent=hh(plan.end);
   get('.delta').textContent=Math.abs(gap)+' min '+(gap>0?'late':'early');
   for(const id of tasks){
    const row=get('[data-id='+id+']'),dur=state.d[id];
    const time=hh(plan.starts[id])+'–'+hh(plan.finish[id]);
    row.title=time;
    row.querySelector('.dur').textContent=dur+' min';
    const bar=row.querySelector('.bar'),slack=row.querySelector('.slack');
    bar.style.setProperty('--x',percent(plan.starts[id]-start));
    bar.style.setProperty('--w',percent(dur));
    slack.style.setProperty('--x',percent(plan.finish[id]-start));
    slack.style.setProperty('--w',percent(id==='walk'?plan.starts.prep-plan.finish.walk:0));
   }
   for(const button of ui.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.choice===choice));
   get('.why').textContent={
    base:'Civil needs both checks. Access is ready at 06:35, but materials take until 06:50. The stripes show 15 minutes of float.',
    walk:'Both checks now finish at 06:50. Civil starts at the same time. The access check has used all its float.',
    prep:'Civil still starts at 06:50. The extra 15 minutes use up the 10 minutes we had in hand and put us 5 minutes late.'
   }[choice];
   get('a').href='/2/lab/one-shift-one-plan.html?chapter=5&mode=try&plan='+choice;
   if(addressable&&[null,"base","walk","prep"].includes(url.searchParams.get("plan"))){
    url.hash=location.hash;
    if(choice==='base')url.searchParams.delete('plan');else url.searchParams.set('plan',choice);
    if(url.href!==location.href)history.replaceState(history.state,'',url);
   }
  }
  for(const b of ui.querySelectorAll('button'))b.onclick=()=>draw(b.dataset.choice);
  const initial=url.searchParams.get('plan');
  draw(addressable&&['walk','prep'].includes(initial)?initial:'base');
 }
});
