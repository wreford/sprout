import {me,setMe} from '../../engine/trust.js';
import * as S from '../host/store.js';
import {seedRows,past,DEMO_VERSION} from '../demo/demo.js';
import {towerID,centre,family,preview,relocate} from '../host/site-placement-model.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),project='harbour-island',model='harbour-island';
let rows=[],laydown=[],components=[],activities=[],positions=new Map(),revision,selected=q.get('object'),current=null,stale=false,busy=true,drag=null;
const ns='http://www.w3.org/2000/svg';
const shape=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);return e};
const rect=(b,attrs)=>shape('rect',{x:b[0],y:-b[3],width:b[1]-b[0],height:b[3]-b[2],...attrs});
const url=(route,params)=>route+'?'+new URLSearchParams(params).toString();
function link(label,route,params){const a=document.createElement('a');a.textContent=label;a.href=url(route,params);return a}
const status=(message)=>$('status').textContent=message;
function note(container,msg,cls){const p=document.createElement('p');p.className=cls;p.textContent=msg;container.append(p)}
function targets(){return [$('east'),$('north')].map(e=>e.value.trim()?Number(e.value):NaN)}
function setTarget(c){$('east').value=c[0];$('north').value=c[1];update()}
function tower(){return rows.find(r=>r.id===selected&&towerID(r.id))}
function update(){
 const r=tower(),w=$('warnings');w.replaceChildren();current=null;
 if(!r)return;
 try{current=preview(macros,selected,targets(),laydown);const p=current;
  $('delta').textContent='Offset '+p.dx.toFixed(1)+' m east / '+p.dy.toFixed(1)+' m north';
  // Local proposal coordinates stay in the browser fragment, not a server query.
  $('design-impact').href=url('design-impact.html',{project,model,object:selected})+'#'+new URLSearchParams({target:JSON.stringify(p.target)}).toString();
  const g=$('ghost');for(const[k,v]of Object.entries({x:p.box[0],y:-p.box[3],width:p.box[1]-p.box[0],height:p.box[3]-p.box[2]}))g.setAttribute(k,v);g.toggleAttribute('hidden',!p.changed);
  for(const s of p.errors)note(w,s,'problem');for(const s of p.warnings)note(w,s,'caution');
 }catch(e){$('ghost').setAttribute('hidden','');note(w,e.message,'problem')}
 if(stale)note(w,'Project changed in another tab. Reload before saving.','problem');
 $('save').disabled=busy||stale||!current?.changed||!!current.errors.length;
 $('cancel').disabled=busy||!current?.changed;$('reset').disabled=busy||!r.sitePlacement;
 $('undo').disabled=busy||!r.sitePlacement?.previous;
}
let macros=[];
function select(id){if(!towerID(id)||!rows.some(r=>r.id===id))return;selected=id;const r=tower();$('assembly').value=id;
 const c=centre(r.box);$('saved').textContent='Saved centre · '+c.map(n=>n.toFixed(1)).join(', ')+' m';
 $('count').textContent=family(rows,id).length.toLocaleString('en-CA')+' geometry elements · stable IDs';
 const component=components.find(c=>c.name===r.element||c.modelElement===id),activity=activities.find(a=>a.id===component?.activity),depends=a=>[a.after,a.with,a.predecessors].flatMap(v=>Array.isArray(v)?v:String(v||'').split(/[,;]/)).map(x=>String(x).trim()).filter(Boolean);
 const interfaces=activity?activities.filter(a=>a.id!==activity.id&&(depends(activity).includes(a.id)||depends(a).includes(activity.id))):[];
 $('count').textContent+=' · '+interfaces.length+' linked activities to coordinate';
 $('links').replaceChildren(link('3D model','site.html',{project,show:id}),link('Activity & schedule','site-path.html',{project,object:id}),link('Inspect & GIS','site-inspect.html',{project,model,object:id}),link('Work packages','site-pack.html',{project,model,show:component?.wbs||id}));
 for(const a of interfaces.slice(0,6))$('links').append(link(a.name||a.id,'schedule.html',{project,activity:a.id}));
 $('back').href=url('site.html',{project,show:id});for(const g of $('tower-shapes').querySelectorAll('[data-tower]')){g.setAttribute('aria-pressed',String(g.dataset.tower===id));g.querySelector('rect').setAttribute('stroke',g.dataset.tower===id?'#f4d078':'#dce8eb')}
 setTarget(c);
}
function draw(){
 const bg=$('site-shapes'),fg=$('tower-shapes');bg.replaceChildren();fg.replaceChildren();
 for(const r of macros){if(towerID(r.id)||['hi-harbour','hi-shoreline'].includes(r.id))continue;for(const b of r.shapes||[])if(Array.isArray(b)&&b.length===6)bg.append(rect(b,{fill:r.id==='hi-island-fill'?'#b7af83':'#536776',stroke:'#32424e','stroke-width':1,opacity:r.id==='hi-island-fill'?1:.75}))}
 for(const r of laydown)if(r.box?.length>=4)bg.append(rect(r.box,{fill:'#775e48','fill-opacity':.55,stroke:'#654b39','stroke-dasharray':'4 3'}));
 for(const r of macros.filter(r=>towerID(r.id))){const g=shape('g',{'data-tower':r.id,role:'button',tabindex:0,'aria-label':r.element.replace('<1>',''),'aria-pressed':'false'}),c=centre(r.box);g.append(rect(r.box,{fill:'#48728b',stroke:'#dce8eb','stroke-width':3}));const t=shape('text',{x:c[0],y:-c[1]+6,'text-anchor':'middle','font-size':25,fill:'#fff','pointer-events':'none'});t.textContent=r.id.slice(-2).toUpperCase();g.append(t);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(r.id)}};fg.append(g)}
}
function svgPoint(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('plan').getScreenCTM().inverse());return[p.x,-p.y]}
$('plan').addEventListener('pointerdown',e=>{const g=e.target.closest('[data-tower]');if(!g||busy||stale)return;e.preventDefault();select(g.dataset.tower);const c=centre(tower().box),p=svgPoint(e);drag={id:e.pointerId,offset:[c[0]-p[0],c[1]-p[1]]};g.setPointerCapture(e.pointerId)});
$('plan').addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=svgPoint(e);setTarget(p.map((x,i)=>Math.round((x+drag.offset[i])*2)/2))});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('plan').addEventListener(type,()=>{drag=null});
async function read(){
 busy=true;try{
 if(q.get('model')&&q.get('model')!==model||q.get('project')&&q.get('project')!==project)throw Error('Placement study is available only for fictional Harbour Island.');
 await S.idle();if(!(await S.query('select count(*) n from records'))[0].n){const seed=seedRows({});await S.seed(seed,past(seed));await S.idle()}
 const version=await S.query("select json_extract(data,'$.version') version from records where kind='meta' and id='kinds'");
 if(Number(version[0]?.version)!==DEMO_VERSION)throw Error('Complete the Harbour Island model upgrade before moving towers.');
 const rs=await S.query("select kind,id,data,pos,(select coalesce(max(n),0) from changes) revision from records where (kind='model-elements' and json_extract(data,'$.model')=?) or (kind='laydown' and json_extract(data,'$.project')=?) or (kind='components' and id glob 'component-hi-tower-t[1-5]') or (kind='activities' and json_extract(data,'$.project')=?) order by kind,pos",[model,project,project]);
 if(!S.lasting)throw Error('Persistent project storage unavailable; placement editing disabled.');
 rows=rs.filter(r=>r.kind==='model-elements').map(r=>JSON.parse(r.data));laydown=rs.filter(r=>r.kind==='laydown').map(r=>JSON.parse(r.data));components=rs.filter(r=>r.kind==='components').map(r=>JSON.parse(r.data));activities=rs.filter(r=>r.kind==='activities').map(r=>JSON.parse(r.data));positions=new Map(rs.filter(r=>r.kind==='model-elements').map(r=>[r.id,r.pos]));revision=rs[0]?.revision;macros=rows.filter(r=>!r.detailOf);
 $('assembly').replaceChildren(...macros.filter(r=>towerID(r.id)).map(r=>new Option(r.element.replace('<1>',''),r.id)));
 if(!towerID(selected)){let r=rows.find(r=>r.id===selected);selected=r?.macroOf||r?.detailOf||'hi-tower-t1'}
 if(!towerID(selected)||!rows.some(r=>r.id===selected))selected=macros.find(r=>towerID(r.id))?.id;
 if(!selected)throw Error('No published towers available.');
 stale=false;busy=false;for(const id of ['assembly','east','north'])$(id).disabled=false;
 draw();select(selected);status('Shared project model · ready');
 }catch(e){status(e.message);busy=true;update()}
}
$('assembly').onchange=()=>select($('assembly').value);for(const id of ['east','north'])$(id).oninput=update;
$('cancel').onclick=()=>setTarget(centre(tower().box));
$('reset').onclick=()=>setTarget(tower().sitePlacement.origin);
$('undo').onclick=()=>setTarget(tower().sitePlacement.previous);
$('save').onclick=()=>{if(!current?.changed||current.errors.length)return;$('review-summary').textContent=tower().element.replace('<1>','')+' · '+family(rows,selected).length+' geometry elements · '+current.old.join(', ')+' → '+current.target.join(', ')+' m';$('review-warnings').replaceChildren();for(const w of current.warnings)note($('review-warnings'),w,'caution');$('reviewer').value=me();$('review-error').textContent='';$('review').showModal()};
$('apply').onclick=async e=>{e.preventDefault();if(stale||busy)return;const who=$('reviewer').value.trim();if(!who){$('review-error').textContent='Enter the name of the person applying this change.';$('reviewer').focus();return}busy=true;$('apply').disabled=true;update();try{
 const result=relocate(rows,selected,targets(),{laydown});const saved=await S.guardedWrite(result.rows.map(r=>['model-elements',r.id,r,positions.get(r.id)]),revision,who);
 if(saved!==result.rows.length)throw Error('Unexpected affected geometry count.');
 setMe(who);$('review').close();await read();status('Saved '+saved+' geometry elements · shared project updated');
 }catch(e){$('review-error').textContent=e.message;stale=true;busy=false;update()}finally{$('apply').disabled=false}};
S.heard(()=>{if(busy)return;stale=true;update();if($('review').open)$('review-error').textContent='Project changed. Close and reload before applying.';status('Another tab changed the project. Reload to review current placements.')});
read();
