// One lazy dashboard tile. SVG reads native project geometry immediately;
// canonical SITE orbit is opt-in and disposed with the tile.
import {modelRows,envelope,focusRows,projectedScene,siteHref} from '../apps/home-site-model.js';
import {screenVisible} from './workspace-visibility.js';
const SVG='http://www.w3.org/2000/svg';
const elem=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn)=>{const b=elem('button',text);b.type='button';b.onclick=fn;return b};
const svgEl=(tag,attrs={})=>{const e=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e};
const lookup={ 'hi-island-fill':'fill','hi-airfield-fill':'fill','hi-seawall':'stone','hi-breakwater':'stone','hi-runway':'runway','hi-helipad':'helipad','hi-solar-field':'solar','hi-outfall':'pipe','hi-gas-main':'pipe','hi-marine-terminal':'building','hi-air-terminal':'building' };
export function mountHomeSite(el){
 if(!el.isConnected)return;
 if(el._homeSite){el._homeSite.sync(el._n);return}
 let rows=[],key='',selected='',turn=0,all=false,mode='axon',scene=null,generation=0,disposed=false;
 const header=elem('header',null,'home-site-head'),title=elem('span','SITE · Design model','v-label'),open=elem('a','Open SITE','home-site-open');open.href=siteHref();
 header.append(title,open);
 const stage=elem('div',null,'home-site-stage'),foot=elem('div',null,'home-site-controls'),select=elem('select');select.setAttribute('aria-label','Select model component');select.onchange=()=>choose(select.value);
 const rotate=button('Rotate',()=>{turn=(turn+1)%4;draw()}),extent=button('Fit all',()=>{all=!all;extent.textContent=all?'Fit island':'Fit all';if(scene)fitScene();else draw()}),plan=button('Plan',()=>{mode=mode==='plan'?'axon':'plan';stopScene();draw()}),orbit=button('Orbit 3D',()=>{mode=mode==='orbit'?'axon':'orbit';if(mode==='orbit')startScene();else{stopScene();draw()}});
 foot.append(select,rotate,extent,plan,orbit);el.replaceChildren(header,stage,foot);
 function choose(id){const r=rows.find(r=>r.id===id);selected=r?.id||'';select.value=selected;open.textContent=selected?'Open in SITE':'Open SITE';open.href=siteHref(selected);
  if(scene){for(const row of rows)if(scene.has(row.id))scene.set(row.id,{picked:row.id===selected});scene.draw()}else draw()}
 function options(){select.replaceChildren(new Option('Select component',''),...rows.map(r=>new Option(r.name,r.id)));select.value=selected}
 function stopScene(){generation++;if(scene){scene.dispose();scene=null}stage.replaceChildren()}
 function fitScene(){if(!scene)return;const fit=focusRows(rows,all),b=envelope(fit.length?fit:rows);if(b)scene.fit(b,{bearing:195,tilt:46,closer:1.04})}
 function controls(){rotate.hidden=mode==='orbit';plan.textContent=mode==='plan'?'Isometric':'Plan';plan.setAttribute('aria-pressed',String(mode==='plan'));orbit.textContent=mode==='orbit'?'Exit 3D':'Orbit 3D';orbit.setAttribute('aria-pressed',String(mode==='orbit'))}
 function draw(){
  if(mode==='orbit'&&scene)return;
  controls();stage.replaceChildren();
  if(!rows.length){stage.append(elem('p','No published model geometry available.'));foot.hidden=true;return}foot.hidden=false;
  const data=projectedScene(rows,{turn,all,plan:mode==='plan'}),svg=svgEl('svg',{viewBox:data.view.join(' '),role:'img','aria-label':mode==='plan'?'Published project plan':'Published design model, isometric view',preserveAspectRatio:'xMidYMid meet'});
  for(const f of data.faces){const active=f.id===selected,q=svgEl(f.beam?'polyline':'polygon',{points:f.points.map(p=>p.join(',')).join(' '),fill:f.beam?'none':f.colour,stroke:active?'#ffdf73':f.beam?f.colour:'#444749','stroke-width':f.beam?Math.max(f.width,1):active?3:1,'vector-effect':f.beam?'none':'non-scaling-stroke',class:'home-site-face'});const tip=svgEl('title');tip.textContent=f.name;q.append(tip);q.onclick=()=>choose(f.id);svg.append(q)}
  stage.append(svg);
 }
 async function startScene(){
  stopScene();mode='orbit';controls();const g=++generation;stage.append(elem('p','Opening interactive 3D…'));
  try{const {scene:make}=await import('./scene.js');if(disposed||g!==generation||!el.isConnected)return;stage.replaceChildren();scene=make(stage,{onPick:id=>choose(id)});
   if(!scene)throw Error('WebGL unavailable');
   for(const row of rows){if(row.id==='hi-harbour'||row.id==='hi-shoreline')continue;const kind=/^hi-tower-t[1-5]$/.test(row.id)?'glass':lookup[row.id]||'concrete';scene.add(row.id,row.shapes,{kind,kinds:kind==='glass'?row.shapes.map((_,i)=>i===0?'podium':'glass'):null,colour:row.colour});scene.set(row.id,{picked:row.id===selected,show:'built'})}
   scene.speed({detail:'low',shadows:false});fitScene();scene.draw();
  }catch{if(g!==generation)return;stopScene();mode='axon';draw();orbit.textContent='3D unavailable';orbit.disabled=true;orbit.title='Interactive isometric and plan remain available'}
 }
 function sync(node){
  if(!screenVisible('site')){stopScene();key='';mode='axon';el.replaceChildren(elem('p','SITE is hidden in your screen settings.'));return}
  if(el.firstElementChild!==header&&el.children[0]!==header)el.replaceChildren(header,stage,foot);
  const next=modelRows(node?.items),sig=JSON.stringify(next);if(sig===key)return;key=sig;rows=next;if(!rows.some(r=>r.id===selected))selected='';options();open.href=siteHref(selected);open.textContent=selected?'Open in SITE':'Open SITE';
  if(mode==='orbit')startScene();else draw();
 }
 const observer=new MutationObserver(()=>{if(!el.isConnected){disposed=true;stopScene();observer.disconnect();delete el._homeSite}});
 observer.observe(document.documentElement,{childList:true,subtree:true});
 el._homeSite={sync};sync(el._n);
}
