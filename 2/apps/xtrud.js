import * as St from '../host/store.js';
import {seedRows,past} from '../demo/demo.js';
import {boxOf,parameters,analyze,contextElement,envelopes} from './xtrud-model.js';
import {solidStudio} from './xtrud-solid.js';
const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('en-CA',{maximumFractionDigits:1}), ns='http://www.w3.org/2000/svg';
const svg=(tag,attrs={},content='')=>{const n=document.createElementNS(ns,tag); for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);n.textContent=content;return n};
const element=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
const label=r=>r.title||r.element||r.id;
const query=new URL(location.href).searchParams;
let sites=[],allPads=[],allElements=[],site,pads=[],models=[],base,p,zoom='study',controls={},studio;
const fields=[['length','Length · local E/W',1,1000],['width','Width · local N/S',1,1000],['east','Offset · local E',-1000,1000],['north','Offset · local N',-1000,1000]];
for(const [key,name,min,max] of fields){
  const wrap=document.createElement('div'),lab=element('label',name+' (m)'),num=document.createElement('input'),range=document.createElement('input');
  num.type='number';num.min=min;num.max=max;num.step='any';num.id=key;num.setAttribute('aria-label',name+' in metres');
  range.type='range';range.min=min;range.max=max;range.step='1';range.setAttribute('aria-label',name+' slider');
  lab.htmlFor=key;lab.append(num);wrap.append(lab,range);$('parameters').append(wrap);controls[key]={num,range};
  const change=source=>{if(!p||source.value==='')return;const value=Number(source.value);if(!Number.isFinite(value))return;if(key==='width'&&studio?.square())return;p[key]=Math.max(min,Math.min(max,value));if(key==='length'&&studio?.square()){p.width=p.length;controls.width.num.value=p.width;controls.width.range.value=p.width}if(source!==num)num.value=p[key];range.value=p[key];render()};
  num.addEventListener('input',()=>change(num));num.addEventListener('change',()=>{if(p)num.value=p[key]});range.addEventListener('input',()=>change(range));
}
studio=solidStudio(()=>({site,base,p}),()=>render(),values=>{Object.assign(p,values);resetInputs()});
function options(select,rows){select.replaceChildren(...rows.map(([value,text])=>{const opt=element('option',text);opt.value=value;return opt}))}
function chooseSite(id,keep){site=sites.find(s=>s.id===id)||sites[0];if(!site)return;
  const model=site.model||site.id;pads=allPads.filter(r=>r.project===site.project&&(!r.model||r.model===model)&&boxOf(r));models=allElements.filter(r=>r.model===model&&(!r.project||r.project===site.project)&&boxOf(r));
  options($('base-select'),[['','Blank concept at anchor'],...pads.map(r=>[r.id,label(r)])]);
  const previous=keep&&base?.id;$('base-select').value=pads.some(r=>r.id===previous)?previous:(pads[0]?.id||'');
  $('project-title').textContent=site.title||site.id;const u=new URL(location.href);u.searchParams.set('project',site.project);u.searchParams.set('model',model);history.replaceState(null,'',u);chooseBase($('base-select').value);
}
function chooseBase(id){base=pads.find(r=>r.id===id)||null;p=parameters(base);studio.reset();$('base-dates').textContent=base?[base.from,base.until].filter(Boolean).join(' → '):'Offsets are measured from the model anchor.';resetInputs();render()}
function resetInputs(){for(const [key,{num,range}] of Object.entries(controls)){num.value=p[key];range.value=p[key]}}
function setZoom(v){zoom=v;$('sitefit').setAttribute('aria-pressed',v==='site');$('focus').setAttribute('aria-pressed',v==='study');render()}
function draw(a){
  const origin=boxOf(base)||[-30,30,-20,20], distance=b=>Math.hypot(Math.max(0,b[0]-origin[1],origin[0]-b[1]),Math.max(0,b[2]-origin[3],origin[2]-b[3]));
  // Keep the camera anchored on the chosen base, include the two nearest small
  // model envelopes for context, and pan/fit only when a concept moves beyond it.
  const nearby=models.filter(r=>!contextElement(r)).flatMap(r=>{const b=envelopes(r).filter(b=>b[1]-b[0]<250&&b[3]-b[2]<250).sort((x,y)=>distance(x)-distance(y))[0];return b?[{b,r,d:distance(b)}]:[]}).sort((a,b)=>a.d-b.d).filter(v=>v.d<160).slice(0,2);
  const study=[a.box,origin,...nearby.map(v=>v.b)];
  const bounds=zoom==='site'&&a.lot.length?[Math.min(...a.lot.map(v=>v[0]),a.box[0]),Math.max(...a.lot.map(v=>v[0]),a.box[1]),Math.min(...a.lot.map(v=>v[1]),a.box[2]),Math.max(...a.lot.map(v=>v[1]),a.box[3])]:[Math.min(...study.map(b=>b[0]))-15,Math.max(...study.map(b=>b[1]))+15,Math.min(...study.map(b=>b[2]))-15,Math.max(...study.map(b=>b[3]))+15];
  const map=$('plan'),W=600,H=440,pad=zoom==='site'?40:35,scale=Math.min((W-2*pad)/(bounds[1]-bounds[0]),(H-2*pad)/(bounds[3]-bounds[2]));
  const cx=(bounds[0]+bounds[1])/2,cy=(bounds[2]+bounds[3])/2,X=x=>W/2+(x-cx)*scale,Y=y=>H/2-(y-cy)*scale;
  const rect=(b,style)=>svg('rect',{x:X(b[0]),y:Y(b[3]),width:(b[1]-b[0])*scale,height:(b[3]-b[2])*scale,...style});
  const line=(x1,y1,x2,y2,style)=>svg('line',{x1,y1,x2,y2,...style});
  const tx=(x,y,t,style={})=>svg('text',{x,y,fill:'#c1d8e4','font-size':15,'text-anchor':'middle',...style},t);
  const title=svg('title',{},'Concept footprint on the shared project model, north up');
  const desc=svg('desc',{},fmt(a.area)+' square metres; '+a.overlaps.length+' overlapping recorded envelopes or other laydowns');
  const nodes=[title,desc];if(a.lot.length>=3)nodes.push(svg('polygon',{points:a.lot.map(([x,y])=>X(x)+','+Y(y)).join(' '),fill:'#253b43','fill-opacity':.82,stroke:'#b2d8d1','stroke-width':1.5,'stroke-dasharray':'7 4'}));const step=[5,10,20,50,100,200,500,1000].find(s=>s*scale>=35)||2000;
  const xStart=cx-W/2/scale,yStart=cy-H/2/scale;
  for(let x=Math.floor(xStart/step)*step;X(x)<W;x+=step)nodes.push(line(X(x),0,X(x),H,{stroke:'#304754','stroke-width':.6}));
  for(let y=Math.floor(yStart/step)*step;Y(y)>0;y+=step)nodes.push(line(0,Y(y),W,Y(y),{stroke:'#304754','stroke-width':.6}));

  for(const r of models.filter(r=>!contextElement(r))){for(const b of envelopes(r)){const n=rect(b,{fill:r.colour||'#52798c','fill-opacity':.26,stroke:'#8aa6b9','stroke-opacity':.6,'stroke-width':.8});n.append(svg('title',{},label(r)));nodes.push(n)}}
  if(zoom==='study')for(const {b,r} of nearby){const x=(X(b[0])+X(b[1]))/2,y=(Y(b[2])+Y(b[3]))/2;if(x>0&&x<W&&y>12&&y<H)nodes.push(tx(x,y,label(r).replace(/<.*>$/,''),{fill:'#b9d5e3','font-weight':'600'}))}
  for(const r of pads){const n=rect(boxOf(r),{fill:'#69aab6','fill-opacity':.13,stroke:'#b7d7df','stroke-width':1.4,'stroke-dasharray':'4 4'});n.append(svg('title',{},label(r)));nodes.push(n)}
  nodes.push(rect(a.box,{fill:'#68dfd5','fill-opacity':.19,stroke:'#68dfd5','stroke-width':2}));
  for(const r of a.overlaps){for(const b of r.boxes){const n=rect(b,{fill:'#ffb778','fill-opacity':.65,stroke:'#ffb778','stroke-width':.5});n.append(svg('title',{},label(r.record)+' · '+fmt(r.area)+' m² plan overlap'));nodes.push(n)}}
  const [x0,x1,y0,y1]=a.box,mx=(X(x0)+X(x1))/2,my=(Y(y0)+Y(y1))/2, ds={stroke:'#96f7ec','stroke-width':1.25};
  const dy=Y(y1)-17,dx=X(x1)+14;
  nodes.push(line(X(x0),dy,X(x1),dy,ds),line(X(x0),dy-5,X(x0),dy+5,ds),line(X(x1),dy-5,X(x1),dy+5,ds),
  line(dx,Y(y1),dx,Y(y0),ds),line(dx-5,Y(y1),dx+5,Y(y1),ds),line(dx-5,Y(y0),dx+5,Y(y0),ds),
  tx(mx,dy-7,fmt(p.length)+' m',{fill:'#96f7ec','font-weight':'700'}),tx(dx+7,my,fmt(p.width)+' m',{fill:'#96f7ec','font-weight':'700','text-anchor':'start','dominant-baseline':'middle'}),
  tx(18,24,'N',{fill:'#c5d8e0','font-weight':'800'}),line(18,32,18,49,{stroke:'#c5d8e0','stroke-width':2}),svg('path',{d:'M13 38 L18 29 L23 38',fill:'#c5d8e0'}));
  const seg=step*scale;nodes.push(line(16,H-20,16+seg,H-20,{stroke:'#c5d8e0','stroke-width':2}),tx(16+seg/2,H-27,fmt(step)+' m'));
  map.replaceChildren(...nodes);
}
function row(o,concept){const li=document.createElement('li'),name=element('span',label(o.record)),meta=element('small',o.type==='laydown'?[o.record.from,o.record.until].filter(Boolean).join(' → '):'Solid/beam plan envelopes');name.append(meta);li.append(name,element('b',fmt(o.area)+' m²'));
 if(concept&&Array.isArray(concept.box)&&o.type==='model'&&site.model==='harbour-island'&&!contextElement(o.record)){
 const a=element('a','Impact');a.href='design-impact.html?'+new URLSearchParams({project:site.project,model:site.model,object:o.record.macroOf||o.record.detailOf||o.record.id})+'#'+new URLSearchParams({concept:JSON.stringify({box:concept.box,area:concept.area})});name.append(document.createTextNode(' '),a)}
 return li}
function render(){if(!site||!p)return;
  const a=analyze(site,pads,models,base,p);$('area').textContent=fmt(a.area)+' m²';$('perimeter').textContent=fmt(a.perimeter)+' m';
  $('fit').textContent=a.fit?(a.fit.within?'Inside lot':'Outside lot'):'Unavailable';$('fit').style.color=a.fit&&!a.fit.within?'#ffb778':'';
  $('outside').textContent=a.fit&&!a.fit.within?fmt(a.fit.outside)+' m² outside':a.fit?'Lot polygon checked':'No valid lot polygon';
  $('overlap-title').textContent=a.overlaps.length+' plan overlap'+(a.overlaps.length===1?'':'s');
  $('overlap-list').replaceChildren(...(a.overlaps.length?a.overlaps.map(o=>row(o,a)):[element('li','No positive area overlaps in these envelopes')]));
  $('context-title').textContent=a.context.length+' context envelope'+(a.context.length===1?'':'s')+' · ground/water';$('context-list').replaceChildren(...a.context.map(row));$('contexts').hidden=!a.context.length;draw(a);studio.refresh(a)
}
$('site-select').addEventListener('change',e=>chooseSite(e.target.value));$('base-select').addEventListener('change',e=>chooseBase(e.target.value));
$('focus').onclick=()=>setZoom('study');$('sitefit').onclick=()=>setZoom('site');$('reset').onclick=()=>chooseBase(base?.id||'');
$('export').onclick=()=>{const a=analyze(site,pads,models,base,p),data={kind:'xtrud-footprint-concept',model:site.model||site.id,project:site.project,base:base?.id||null,parameters:{...p},parametric:studio.export(),box:a.box,area:a.area,lotFit:a.fit,overlap:a.overlaps.map(o=>({id:o.record.id,type:o.type,area:o.area})),context:a.context.map(o=>({id:o.record.id,area:o.area})),note:'Concept plan and orthogonal solid only; shared geometry unchanged. Envelope overlaps are not clashes or approvals.'};const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const el=element('a','');el.href=u;el.download='xtrud-concept.json';el.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
async function load(){
  try{
    if(!(await St.query("select 1 from records limit 1")).length){const rows=seedRows({});await St.seed(rows,past(rows));await St.idle()}
    [sites,allPads,allElements]=(await Promise.all(['model-sites','laydown','model-elements'].map(k=>St.list(k)))).map(rows=>rows||[]);
    sites=sites.filter(r=>r.project==='harbour-island');
    if(!sites.length){$('source').textContent='No model sites in this project store.';$('work').hidden=true;return}
    const prev=site?.id||sites.find(s=>s.model===query.get('model')&&(!query.get('project')||s.project===query.get('project')))?.id||sites.find(s=>s.project===query.get('project'))?.id;options($('site-select'),sites.map(s=>[s.id,label(s)]));$('site-select').hidden=sites.length===1;document.querySelector('label[for=site-select]').hidden=sites.length===1;$('site-select').value=sites.some(s=>s.id===prev)?prev:sites[0].id;
    chooseSite($('site-select').value,true);$('source').textContent=(site.title||site.id)+' · '+pads.length+' recorded laydowns · '+models.length+' model elements';$('work').hidden=false;
  }catch(e){$('source').textContent='Shared project geometry unavailable: '+e.message;$('work').hidden=true}
}
load();
