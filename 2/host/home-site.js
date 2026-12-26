// One lazy dashboard tile. SVG reads native project geometry immediately;
// canonical SITE orbit is opt-in and disposed with the tile.
import {modelRows,envelope,focusRows,projectedScene,siteHref,workLinks,heldWorkface} from '../apps/home-site-model.js';
import {screenVisible} from './workspace-visibility.js';
const SVG='http://www.w3.org/2000/svg';
const elem=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn)=>{const b=elem('button',text);b.type='button';b.onclick=fn;return b};
const svgEl=(tag,attrs={})=>{const e=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e};
const lookup={ 'hi-island-fill':'fill','hi-airfield-fill':'fill','hi-seawall':'stone','hi-breakwater':'stone','hi-runway':'runway','hi-helipad':'helipad','hi-solar-field':'solar','hi-outfall':'pipe','hi-gas-main':'pipe','hi-marine-terminal':'building','hi-air-terminal':'building' };
export function mountHomeSite(el){
 if(!el.isConnected)return;
 if(el._homeSite){el._homeSite.sync(el._n);return}
 let rows=[],key='',selected='',facts=new Map(),factsKey='',turn=0,all=false,mode='axon',scene=null,generation=0,disposed=false,touched=false,autoFocused=false;
 const header=elem('header',null,'home-site-head'),title=elem('span','Site design','v-label'),open=elem('a','Open SITE','home-site-open');open.href=siteHref();
 header.append(title,open);
 const stage=elem('div',null,'home-site-stage'),foot=elem('div',null,'home-site-controls'),select=elem('select');select.setAttribute('aria-label','Select model component');select.onchange=()=>choose(select.value);
 const rotate=button('Rotate',()=>{turn=(turn+1)%4;draw()}),extent=button('Fit all',()=>{all=!all;extent.textContent=all?'Fit island':'Fit all';if(scene)fitScene();else draw()}),plan=button('Plan',()=>{mode=mode==='plan'?'axon':'plan';stopScene();draw()}),orbit=button('Orbit 3D',()=>{mode=mode==='orbit'?'axon':'orbit';if(mode==='orbit')startScene();else{stopScene();draw()}});
 const optionsBox=elem('details',null,'home-site-options'),optionList=elem('div',null,'home-site-option-list');optionsBox.append(elem('summary','View options'),optionList);optionList.append(rotate,extent,plan,orbit);
 const context=elem('div',null,'home-site-context');context.hidden=true;context.setAttribute('aria-live','polite');
 foot.append(select,optionsBox);el.replaceChildren(header,stage,foot,context);
 function drill(){
  context.replaceChildren();context.hidden=!rows.length;if(!rows.length)return;
  if(!selected){context.append(elem('p','Select a component to see its linked work.','home-site-hint'));return}
  const row=rows.find(r=>r.id===selected),fact=facts.get(selected),a=fact?.activity,w=fact?.package;
  const info=elem('div',null,'home-site-info');
  if(a?.id){const pct=typeof a.pct==='number'?a.pct+'% reported':'Progress not recorded';info.append(elem('strong',a.name||'Linked activity','home-site-activity'),elem('span',pct,'home-site-progress'));if(fact.forecast&&fact.holds>0)info.append(elem('span',fact.holds+' linked '+(fact.holds===1?'hold':'holds'),'home-site-holds'))}
  else info.append(elem('strong',row?.name||'Selected component','home-site-selection'),elem('span',fact?'No linked schedule activity':'Loading work links…'));
  if(w?.id)info.append(elem('span',w.name+(w.status?' · '+w.status:''),'home-site-package'));
  const buttons=elem('div',null,'home-site-drill');
  const inspect=elem('a','Inspect');inspect.href='/2/apps/site-inspect.html?'+new URLSearchParams({project:'harbour-island',model:'harbour-island',object:row?.id||selected});if(screenVisible('site-inspect'))buttons.append(inspect);
  for(const l of workLinks(fact)){if(!screenVisible(l.screen))continue;const b=elem('a',l.name);b.href=l.href;buttons.append(b)}
  context.append(info,buttons);
 }

 function choose(id,user=true){if(user)touched=true;const r=rows.find(r=>r.id===id);selected=r?.id||'';select.value=selected;open.textContent=selected?'Open in SITE':'Open SITE';open.href=siteHref(selected);drill();
  if(scene){for(const row of rows)if(scene.has(row.id))scene.set(row.id,{picked:row.id===selected});scene.draw()}else draw()}
 function options(){select.replaceChildren(new Option('Select site component',''),...rows.map(r=>new Option(r.name,r.id)));select.value=selected}
 function stopScene(){generation++;if(scene){scene.dispose();scene=null}stage.replaceChildren()}
 function fitScene(){if(!scene)return;const fit=focusRows(rows,all),b=envelope(fit.length?fit:rows);if(b)scene.fit(b,{bearing:195,tilt:46,closer:1.04})}
 function controls(){rotate.hidden=mode==='orbit';plan.textContent=mode==='plan'?'Isometric':'Plan';plan.setAttribute('aria-pressed',String(mode==='plan'));orbit.textContent=mode==='orbit'?'Exit 3D':'Orbit 3D';orbit.setAttribute('aria-pressed',String(mode==='orbit'))}
 function draw(){
  if(mode==='orbit'&&scene)return;
  controls();stage.replaceChildren();
  if(!rows.length){stage.append(elem('p','No published model geometry available.'));foot.hidden=true;return}foot.hidden=false;
  const data=projectedScene(rows,{turn,all,plan:mode==='plan'}),svg=svgEl('svg',{viewBox:data.view.join(' '),role:'img','aria-label':mode==='plan'?'Published project plan':'Published design model, isometric view',preserveAspectRatio:'xMidYMid meet'});
  for(const f of data.contextFaces){const q=svgEl('polygon',{points:f.points.map(p=>p.join(',')).join(' '),fill:f.colour,'pointer-events':'none'});const tip=svgEl('title');tip.textContent=f.name;q.append(tip);svg.append(q)}
  for(const f of data.faces){const active=f.id===selected,q=svgEl(f.beam?'polyline':'polygon',{points:f.points.map(p=>p.join(',')).join(' '),fill:f.beam?'none':f.colour,stroke:active?'#ffdf73':f.beam?f.colour:'#444749','stroke-width':f.beam?Math.max(f.width,1):active?3:1,'vector-effect':f.beam?'none':'non-scaling-stroke',class:'home-site-face'});const tip=svgEl('title');tip.textContent=f.name;q.append(tip);q.onclick=()=>choose(f.id);svg.append(q);if(f.bands.length){const band=svgEl('path',{d:f.bands.map(p=>'M'+p[0].join(',')+' L'+p[1].join(',')).join(' '),fill:'none',stroke:'#354b53','stroke-opacity':.65,'stroke-width':.65,'vector-effect':'non-scaling-stroke','pointer-events':'none'});const tip=svgEl('title');tip.textContent='Representative slab levels from model';band.append(tip);svg.append(band)}}
  stage.append(svg);
 }
 async function startScene(){
  stopScene();mode='orbit';controls();const g=++generation;stage.append(elem('p','Opening interactive 3D…'));
  try{const {scene:make}=await import('./scene.js');if(disposed||g!==generation||!el.isConnected)return;stage.replaceChildren();scene=make(stage,{onPick:id=>choose(id)});
   if(!scene)throw Error('WebGL unavailable');
   for(const row of rows){if(row.id==='hi-harbour'||row.id==='hi-shoreline')continue;const kind=/^hi-tower-t[1-5]$/.test(row.id)?'glass':lookup[row.id]||'concrete';scene.add(row.id,row.shapes,{kind,kinds:kind==='glass'?row.shapes.map((_,i)=>i===0?'podium':'glass'):null,colour:row.colour});scene.set(row.id,{picked:row.id===selected,show:'built'})}
   scene.speed({detail:'auto',shadows:false});fitScene();scene.draw();
  }catch{if(g!==generation)return;stopScene();mode='axon';draw();orbit.textContent='3D unavailable';orbit.disabled=true;orbit.title='Interactive isometric and plan remain available'}
 }
 function sync(node){
  if(!screenVisible('site')){stopScene();key='';mode='axon';el.replaceChildren(elem('p','SITE is hidden in your screen settings.'));return}
  if(el.firstElementChild!==header&&el.children[0]!==header)el.replaceChildren(header,stage,foot,context);
  const nextFacts=Array.isArray(node?.context)?node.context:[],fs=JSON.stringify(nextFacts);
  const changedFacts=fs!==factsKey;if(changedFacts){factsKey=fs;facts=new Map(nextFacts.map(f=>[f.element,f]))}
  const next=modelRows(node?.items),sig=JSON.stringify(next),changedRows=sig!==key;
  if(changedRows){key=sig;rows=next;if(!rows.some(r=>r.id===selected))selected='';options()}
  if(!autoFocused&&!touched&&rows.length&&nextFacts.length){const candidate=heldWorkface(rows,nextFacts);if(candidate){autoFocused=true;choose(candidate,false);return}}
  if(changedRows){open.href=siteHref(selected);open.textContent=selected?'Open in SITE':'Open SITE';drill();if(mode==='orbit')startScene();else draw()}
  else if(changedFacts)drill();
 }
 const observer=new MutationObserver(()=>{if(!el.isConnected){disposed=true;stopScene();observer.disconnect();delete el._homeSite}});
 observer.observe(document.documentElement,{childList:true,subtree:true});
 el._homeSite={sync};sync(el._n);
}
