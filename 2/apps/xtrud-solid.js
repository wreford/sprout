import {defaults,deriveSolid,toSTL,validRevision} from './xtrud-solid-model.js';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const fmt=n=>n.toLocaleString('en-CA',{maximumFractionDigits:2});
const node=(tag,attrs={},text='')=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);e.textContent=text;return e};
function download(name,body,type){const href=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000)}
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
function draw(solid,angle,view){
  const svg=$('xd-solid-map'),[x0,x1,y0,y1]=solid.box,cx=(x0+x1)/2,cy=(y0+y1)/2,H=solid.height||0;
  const a=angle*Math.PI/180,elev=view==='top'?Math.PI/2:view==='front'?0:Math.PI/5;
  const right=[Math.cos(a),Math.sin(a),0],up=[-Math.sin(a)*Math.sin(elev),Math.cos(a)*Math.sin(elev),Math.cos(elev)],eye=[Math.sin(a)*Math.cos(elev),-Math.cos(a)*Math.cos(elev),Math.sin(elev)];
  const project=p=>{const v=[p[0]-cx,p[1]-cy,p[2]-H/2];return [dot(v,right),dot(v,up),dot(v,eye)]};
  const corners=[x0,x1].flatMap(x=>[y0,y1].flatMap(y=>[0,H].map(z=>project([x,y,z]))));
  const w=Math.max(...corners.map(v=>v[0]))-Math.min(...corners.map(v=>v[0])),h=Math.max(...corners.map(v=>v[1]))-Math.min(...corners.map(v=>v[1]));
  const scale=Math.min(510/Math.max(w,.01),320/Math.max(h,.01)),screen=p=>{const v=project(p);return [300+v[0]*scale,210-v[1]*scale]};
  const polygon=(p,color,stroke='#9be2dd')=>node('polygon',{points:p.map(v=>screen(v).join(',')).join(' '),fill:color,stroke,'stroke-width':.8,'stroke-linejoin':'round'});
  const items=[node('title',{},'Derived solid with exact orthogonal boss and pocket geometry'),node('desc',{},solid.sketch?'Fully dimensioned rectangle sketch':fmt(solid.volume)+' cubic metres net volume')];
  // Orthogonal exposed faces are projected with backface removal and depth sorting.
  // Edge-on faces have negligible area and are skipped.
  const faces=solid.faces.filter(f=>dot(f.normal,eye)>1e-8).sort((a,b)=>a.points.reduce((n,p)=>n+project(p)[2],0)-b.points.reduce((n,p)=>n+project(p)[2],0));
  if(solid.sketch){
    items.push(polygon([[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0]],'#2a777488'));
  }else for(const f of faces){
    const light=.4+.6*Math.max(0,dot(f.normal,[-.3,-.45,.84]));const base=f.kind==='pocket'?[164,126,76]:[43,160,153];const color='rgb('+base.map(v=>Math.round(v*light+18)).join(',')+')';
    items.push(polygon(f.points,color,f.kind==='pocket'?'#ffc07d':'#8de6de'));
  }
  // Overall plan dimensions stay visible across all views; geometry remains true scale.
  const title=view==='top'?'TOP':view==='front'?'FRONT':'ISOMETRIC';
  items.push(node('text',{x:18,y:25,fill:'#b7cdd6','font-size':14,'font-weight':700},title+' · CONCEPT SOLID'),node('text',{x:18,y:406,fill:'#b7cdd6','font-size':13},fmt(x1-x0)+' × '+fmt(y1-y0)+' × '+fmt(H)+' m'),node('text',{x:580,y:406,fill:'#b7cdd6','font-size':12,'text-anchor':'end'},'Local E · N · height'));
  svg.replaceChildren(...items);
}
export function solidStudio(get,redraw,setDimensions){
  let features=defaults(),geometry=null,angle=35,view='iso',mode='solid',lastBox=null;
  const fields=['height','cut','wall','depth','square','rollback'];
  const sync=()=>{for(const k of fields){const el=$('xd-'+k);if(k==='square')el.checked=features[k];else el.value=features[k]}};
  const key=()=>{const {site,base}=get();return 'taskiap.xtrud.study.v1:'+JSON.stringify([site.project,site.model||site.id,base?.id||null])};
  const message=t=>$('xd-revision-status').textContent=t;
  function show(which){
    mode=which;const isSolid=mode==='solid';
    $('xd-solid-pane').hidden=!isSolid;$('xd-features').hidden=!isSolid;
    for(const el of document.querySelectorAll('[data-xd-plan]'))el.toggleAttribute('hidden',isSolid);
    $('xd-solid-mode').setAttribute('aria-pressed',String(isSolid));$('xd-plan-mode').setAttribute('aria-pressed',String(!isSolid));
  }
  function refresh(a){
    lastBox=a.box;
    $('xd-width-lock').hidden=!features.square;
    $('width').disabled=features.square;
    const range=$('width').parentElement.nextElementSibling;if(range)range.disabled=features.square;
    $('xd-wall').disabled=features.cut==='none';$('xd-depth').disabled=features.cut!=='blind';
    $('xd-sketch-status').textContent=features.square?'Square · width = length':'Rectangle · length and width';
    $('xd-boss-status').textContent=features.rollback==='sketch'?'Rolled back':fmt(features.height)+' m';
    $('xd-cut-status').textContent=features.rollback!=='cut'?'Rolled back':features.cut==='none'?'Suppressed':features.cut==='through'?'Through all · equal inset':'Blind · equal inset';
    try{
      geometry=deriveSolid(a.box,features);
      $('xd-solid-error').hidden=true;$('xd-solid-map').hidden=false;
      $('xd-volume').textContent=fmt(geometry.volume)+' m³';$('xd-surface').textContent=fmt(geometry.surface)+' m²';$('xd-removed').textContent=fmt(geometry.removed)+' m³';
      $('xd-stl').disabled=!geometry.triangles.length;$('xd-save').disabled=false;
      draw(geometry,angle,features.rollback==='sketch'?'top':view);
    }catch(e){
      geometry=null;$('xd-solid-map').hidden=true;$('xd-solid-error').hidden=false;$('xd-solid-error').textContent=e.message;
      for(const id of ['xd-volume','xd-surface','xd-removed'])$(id).textContent='—';
      $('xd-stl').disabled=true;$('xd-save').disabled=true;
    }
  }
  for(const k of fields){const el=$('xd-'+k);const change=()=>{
    if(k==='square'){features.square=el.checked;if(features.square)setDimensions({width:get().p.length})}
    else if(['cut','rollback'].includes(k))features[k]=el.value;
    else {if(el.value==='')return;features[k]=Number(el.value)}
    redraw();
  };el.addEventListener(k==='square'||k==='cut'||k==='rollback'?'change':'input',change)}
  $('xd-solid-mode').onclick=()=>show('solid');$('xd-plan-mode').onclick=()=>show('plan');
  for(const button of document.querySelectorAll('[data-xd-view]'))button.onclick=()=>{
    const n=button.dataset.xdView;if(n==='turn'){angle=(angle+90)%360;view='iso'}else {view=n;angle=n==='front'?0:35}
    for(const b of document.querySelectorAll('[data-xd-view]'))b.setAttribute('aria-pressed',String(b.dataset.xdView===view));if(geometry)draw(geometry,angle,features.rollback==='sketch'?'top':view);
  };
  $('xd-stl').onclick=()=>{if(geometry)download('xtrud-concept-mm.stl',toSTL(geometry),'model/stl')};
  $('xd-save').onclick=()=>{
    const {p}=get(),revision={version:1,parameters:{...p},features:{...features}};
    if(!validRevision(revision)){message('Rebuild valid geometry before saving.');return}
    try{localStorage.setItem(key(),JSON.stringify(revision));message('Study saved locally. Shared project unchanged.')}catch{message('Browser storage unavailable. Export the concept instead.')}
  };
  $('xd-restore').onclick=()=>{
    try{const raw=localStorage.getItem(key());if(!raw){message('No saved study for this model and base.');return}
      const revision=JSON.parse(raw);if(!validRevision(revision))throw Error('Saved study is invalid.');
      features={...revision.features};setDimensions(revision.parameters);sync();redraw();message('Local study restored.')
    }catch(e){message(e.message)}
  };
  sync();show('solid');
  return {refresh,reset(){features=defaults();sync();message('')},square:()=>features.square,export(){return {features:{...features},solid:geometry?{volume:geometry.volume,surfaceArea:geometry.surface,removedVolume:geometry.removed,cut:geometry.cut,triangleCount:geometry.triangles.length,coordinateSystem:'local E/N metres; height above assumed zero',stlUnits:'mm, part-local'}:null}}};
}
