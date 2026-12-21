const app=document.getElementById('app');
let frame=0,last=0,active;
function size(){
  frame=0;
  const toggle=app?.querySelector('.site-primary > button:last-child');
  if(toggle)toggle.setAttribute('aria-expanded',String(!!app.querySelector('.site-tools-drawer')));
  const stage=app?.querySelector('.site-both,.v-four-d,.v-map,.v-scene');
  if(!stage)return;
  if(active!==stage){active=stage;last=0}
  // Document position, not current scroll: poking the model must not resize it.
  const y=stage.getBoundingClientRect().top+scrollY;
  const landscape=innerHeight<500&&innerWidth>innerHeight;
  const fit=Math.round(Math.max(180,Math.min(755,innerHeight-y-(landscape?18:116))));
  if(fit!==last){stage.style.setProperty('--site-fit-stage',fit+'px');last=fit}
  for(const iframe of stage.querySelectorAll('iframe')){
    const root=iframe.contentDocument?.documentElement;
    if(root?.style.getPropertyValue('--site-fit-stage')!==fit+'px')root?.style.setProperty('--site-fit-stage',fit+'px');
    if(root)root.toggleAttribute('data-site-landscape',landscape);
    if(!iframe._siteFitBound){iframe._siteFitBound=true;iframe.addEventListener('load',schedule)}
  }
}
function schedule(){if(!frame)frame=requestAnimationFrame(size)}
if(app){new MutationObserver(schedule).observe(app,{childList:true,subtree:true});addEventListener('resize',schedule,{passive:true});schedule()}
