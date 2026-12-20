// Read-only cinematic model: the same synthetic seed, published shapes, LOD records and Xtrůd footprint math as SITE.
import * as T from '../../parametricIDE/vendor/three.min.js';
import {fresh} from '../demo/demo.js';
import {parameters,footprint,area} from '../apps/xtrud-model.js';
const $=id=>document.getElementById(id),db=fresh(),all=db['model-elements'].filter(r=>r.project==='harbour-island'),byId=new Map(all.map(r=>[r.id,r])),macros=all.filter(r=>!r.detailOf),children=new Map(),comps=new Map(db.components.map(r=>[r.id,r])),names=new Map(db.components.map(r=>[r.name,r])),acts=new Map(db.activities.map(r=>[r.id,r])),lays=(db.laydown||[]).filter(r=>r.project==='harbour-island');
for(const r of all)if(r.detailOf){if(!children.has(r.detailOf))children.set(r.detailOf,[]);children.get(r.detailOf).push(r)}
const date0=Date.parse('2026-01-01'),DAY=86400000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),iso=n=>new Date(n).toISOString().slice(0,10),V=(x,y,z)=>new T.Vector3(x,z,-y),norm=b=>V((b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2),oldDate='2027-04-19';
const SHOTS={
 island:{title:'Harbour Island',eyebrow:'SITE / PROJECT MODEL',desc:'Published geometry and work breakdown, in 3D.',target:[20,10,55],eye:[465,-505,390],context:true},
 access:{title:'Access & utilities',eyebrow:'SITE + PULSE / FIELD CONTEXT',desc:'The north–south submerged alignment and island approach. Geometry is not a release.',target:[18,270,-3],eye:[370,50,245],context:true,focus:'hi-tunnel-portal',water:true},
 traffic:{title:'Site access corridor',eyebrow:'SITE / LOGISTICS CONCEPT',desc:'Illustrative south access corridor over the stored design grade. Not a traffic authorization.',target:[-80,-145,13],eye:[310,-570,350],lod:'hi-island-fill',context:true,terrain:true,design:true},
 laydown:{title:'Tower laydown',eyebrow:'SITE + PACK / STAGING CONTEXT',desc:'The active, dated material reservation shown against the towers and access context.',target:[55,-102,20],eye:[360,-420,335],context:true,lay:'laydown-hi-01'},
 development:{title:'Project development',eyebrow:'SITE + PATH / MODEL OVER TIME',desc:'Move the data date to see planned, progressing and built geometry.',target:[20,70,30],eye:[470,-410,345],context:true},
 tunnel:{title:'Immersed tunnel',eyebrow:'SITE / LOD 1 ASSEMBLY',desc:'18 north–south tube shells, joints and approach decks below the water plane.',target:[0,960,-20],eye:[1070,380,470],lod:'hi-tunnel-tube',context:true,water:true,design:true},
 'tube-section':{title:'Immersed tube · cross-section',eyebrow:'SITE / LOD 2 SUBASSEMBLY',desc:'Roof, base, side walls, deck zones and service envelopes from one actual nested tube detail.',lod:'hi-tunnel-tube--d-tube-01',design:true},
 tower:{title:'Tower T1 · structure',eyebrow:'XTRŮD / LOD 1 ASSEMBLY',desc:'Floor plates, columns and core zones from the actual detail model.',lod:'hi-tower-t1',design:true},
 concept:{title:'Proposed laydown footprint',eyebrow:'XTRŮD / PARAMETRIC CONCEPT',desc:'Derived from the stored tower laydown; scenario only.',target:[70,-102,13],eye:[275,-330,225],context:true,lay:'laydown-hi-01',concept:true},
 marine:{title:'Marine workface',eyebrow:'SITE + PACK / INSTALLATION CONTEXT',desc:'Pier deck bays, pile bents and fender locations. Parent costs remain unchanged.',target:[530,50,7],eye:[835,-200,210],lod:'hi-ferry-piers',context:true,water:true,design:true},
 handoff:{title:'Next shift',eyebrow:'SITE + TRACE / SHARED CONTEXT',desc:'Model, schedule and dated laydown reservations together; no operating status is changed.',target:[20,60,45],eye:[480,-480,345],context:true}
};
const aliases={project:'island',establishing:'island','east-gate':'access',utility:'tunnel','utility-detail':'tube-section',staging:'laydown','4d':'development',schedule:'development',xtrud:'concept',pack:'marine',report:'handoff'};
const opts=(e,rows)=>e.replaceChildren(...rows.map(([v,t])=>new Option(t,v)));
opts($('shot'),Object.entries(SHOTS).map(([k,s])=>[k,s.title]));
const query=new URL(location.href).searchParams;
let shot='island',date=oldDate,lod='',active=true,guided=query.get('guided')!=='false',selected=null,scene,renderer,camera,controls,group,raf=0,move=null,ready=false,conceptEast=10,rendered=new Map(),activeLays=[];
const viewport=$('viewport'),materialCache=new Map();
const compOf=r=>r?.component?comps.get(r.component):names.get(r?.element),activityOf=r=>acts.get(compOf(r)?.activity);
function state(r){const c=compOf(r),a=activityOf(r);if(c?.until&&date>c.until)return 'gone';if(!a)return 'there';if(date<a.start)return 'planned';if(date>a.finish)return 'built';return 'going'}
function mat(colour,state='there',extra={}){
 const opacity=extra.opacity??(state==='planned'?.23:state==='going'?.87:1),key=[colour,state,opacity,extra.flat].join('/');
 if(!materialCache.has(key)){const c=new T.Color(colour||'#82929d');if(state==='going')c.lerp(new T.Color('#efb267'),.35);if(state==='planned')c.lerp(new T.Color('#648ba6'),.32);
 materialCache.set(key,extra.flat?new T.MeshBasicMaterial({color:c,transparent:opacity<1,opacity,depthWrite:opacity>.7,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c,roughness:.83,metalness:.02,transparent:opacity<1,opacity,depthWrite:opacity>.7}));}
 return materialCache.get(key)
}
function boxMesh(b,m){const g=new T.BoxGeometry(Math.max(.025,b[1]-b[0]),Math.max(.025,b[5]-b[4]),Math.max(.025,b[3]-b[2])),mesh=new T.Mesh(g,m);mesh.position.copy(norm(b));return mesh}
function beamMesh(s,m){const p=V(...s.from),q=V(...s.to),g=new T.BoxGeometry(s.size,s.size,p.distanceTo(q)),mesh=new T.Mesh(g,m);mesh.position.copy(p.clone().add(q).multiplyScalar(.5));mesh.lookAt(q);return mesh}
function edges(mesh,color='#6a9da9',opacity=.4){const e=new T.LineSegments(new T.EdgesGeometry(mesh.geometry),new T.LineBasicMaterial({color,opacity,transparent:opacity<1}));e.position.copy(mesh.position);e.quaternion.copy(mesh.quaternion);group.add(e);e.userData.decor=true}
function clearGroup(){for(const x of [...group.children]){group.remove(x);x.geometry?.dispose();if(x.userData.decor)x.material?.dispose()}rendered.clear()}
function addRow(r,s){
 const st=(s.design&&r.detailOf)?'there':state(r);if(st==='gone')return;
 const water=r.id==='hi-harbour',m=mat(r.colour,st,{opacity:water?(s.water ? .22 : .93):undefined}),list=[];
 for(const sh of r.shapes||[]){const mesh=Array.isArray(sh)?boxMesh(sh,m):beamMesh(sh,m);mesh.userData.id=r.id;group.add(mesh);list.push(mesh);if((st==='going'&&r.id!=='hi-island-fill')||r.id===s.focus)edges(mesh,r.id===s.focus?'#37d1db':'#eeb66c',.66)}
 rendered.set(r.id,list)
}
function rectOverlay(b,colour,alt=3.35){const mesh=boxMesh([b[0],b[1],b[2],b[3],alt,alt+.08],mat(colour,'there',{opacity:.45,flat:true}));group.add(mesh);edges(mesh,colour,1);return mesh}
function addGrade(){
 const grid=(db.surfaces||[]).find(x=>x.id==='hi-grade');if(!grid)return;
 const vs=[],idx=[];for(let y=0;y<grid.ny;y++)for(let x=0;x<grid.nx;x++){const n=grid.z[y*grid.nx+x];const p=V(grid.origin[0]+x*grid.step,grid.origin[1]+y*grid.step,n==null?0:n/10);vs.push(p.x,p.y,p.z);}
 for(let y=0;y<grid.ny-1;y++)for(let x=0;x<grid.nx-1;x++){const a=y*grid.nx+x,b=a+1,c=a+grid.nx,d=c+1;if([a,b,c,d].some(i=>grid.z[i]==null))continue;idx.push(a,b,c,b,d,c);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(idx);geo.computeVertexNormals();const mesh=new T.Mesh(geo,mat('#b9ad90','there',{flat:true}));group.add(mesh);
 // Drape the mapped, illustrative access envelope on the grade in plan, without altering its published solids.
 const route=(children.get('hi-island-fill')||[]).filter(r=>r.id.includes('south-access')).sort((a,b)=>a.box[0]-b.box[0]);
 for(const r of route){const overlay=rectOverlay(r.box.slice(0,4),'#37e4db',3.84);overlay.userData.id=r.id}
 if(route.length){const path=route.flatMap((r,i)=>i===0?[V(r.box[0],(r.box[2]+r.box[3])/2,4.0),V(r.box[1],(r.box[2]+r.box[3])/2,4.0)]:[V(r.box[1],(r.box[2]+r.box[3])/2,4.0)]);
 const line=new T.Line(new T.BufferGeometry().setFromPoints(path),new T.LineDashedMaterial({color:'#f0fff7',dashSize:7,gapSize:5,opacity:.95,transparent:true}));line.computeLineDistances();line.userData.decor=true;group.add(line);}
}
function displayLays(s){
 activeLays=s.context?lays.filter(l=>l.from<=date&&date<=l.until):[];
 if(s.lay&&!activeLays.some(l=>l.id===s.lay)){const l=lays.find(l=>l.id===s.lay);if(l)activeLays=[...activeLays,l]}
 for(const l of activeLays){const active=l.from<=date&&date<=l.until;const mesh=rectOverlay(l.box,active?'#25d7d9':'#a28eb3',s.terrain?3.85:3.45);mesh.userData.id=l.id}
 if(s.concept){const base=lays.find(l=>l.id===s.lay),p=parameters(base);p.east=conceptEast;const b=footprint(base,p),mesh=rectOverlay(b,'#ff4fa8',4);mesh.userData.id='concept';$('scene-desc').textContent='Derived from stored laydown: '+area(b).toLocaleString('en-CA')+' m² · '+p.east+' m east offset. Scenario only.'}
}
function rowsFor(){
 const s=SHOTS[shot];if(!lod)return macros;if(lod.startsWith('one:'))return [byId.get(lod.slice(4))].filter(Boolean);
 const kids=children.get(lod)||[];if(!kids.length)return macros;
 if(s.context&&lod===s.lod){const parent=byId.get(lod),root=parent?.macroOf||parent?.detailOf||lod;return [...macros.filter(r=>r.id!==root),...kids]}return kids
}
function bbox(rows){const b=rows.map(r=>r.box).filter(x=>x?.length===6);if(!b.length)return [-100,100,-100,100,0,100];return [0,1,2,3,4,5].map(i=>(i%2?Math.max:Math.min)(...b.map(x=>x[i])))}
function setLODOptions(){
 const top=macros.filter(r=>children.has(r.id)),values=[['','LOD 0 · Project overview'],...top.map(r=>[r.id,'LOD 1 · '+r.element.replace(/<1>$/,'')])];
 const row=byId.get(lod),root=row?.macroOf||row?.detailOf||lod;if(root)for(const r of children.get(root)||[])if(children.has(r.id))values.push([r.id,'LOD 2 · '+r.element.replace(/<1>$/,'')]);
 if(lod.startsWith('one:'))values.push([lod,'LOD 3 · '+(byId.get(lod.slice(4))?.element||'Individual component').replace(/<1>$/,'')]);opts($('lod'),values);$('lod').value=lod
}
function dateUI(){$('day').value=Math.round((Date.parse(date)-date0)/DAY);$('date').textContent=new Date(date).toLocaleDateString('en-CA',{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'})}
function frameView(force=false){
 const s=SHOTS[shot],b=bbox(rowsFor()),c=norm(b),d=Math.hypot(b[1]-b[0],b[3]-b[2],b[5]-b[4]),vh=camera.fov*Math.PI/360,aspect=Math.max(.2,viewport.clientWidth/Math.max(1,viewport.clientHeight)),half=Math.min(vh,Math.atan(Math.tan(vh)*aspect)),dist=Math.max(10,d*.55/Math.sin(half));
 let target,pos;if((!lod||lod===s.lod)&&s.context&&s.target){target=V(...s.target);pos=V(...s.eye);if(aspect<1)pos=target.clone().add(pos.clone().sub(target).multiplyScalar(1.2/aspect))}else{target=c;pos=c.clone().add(new T.Vector3(1,.62,1).normalize().multiplyScalar(dist))}
 camera.near=Math.max(.05,dist/3500);camera.far=Math.max(5000,dist*7);camera.updateProjectionMatrix();
 if(force||matchMedia('(prefers-reduced-motion: reduce)').matches){move=null;camera.position.copy(pos);controls.target.copy(target);controls.update();requestDraw()}else{move={start:performance.now(),from:camera.position.clone(),aim:controls.target.clone(),to:pos,target,duration:650};requestDraw()}
}
function renderModel({fit=false}={}){
 if(!ready)return;clearGroup();const s=SHOTS[shot],rows=rowsFor();for(const r of rows)addRow(r,s);if(s.terrain&&lod===s.lod)addGrade();displayLays(s);
 $('count').textContent=rows.length+' model elements · '+activeLays.length+' reservations';$('legend').style.display=lod&&!s.context?'none':'flex';
 $('state').textContent=lod?(lod.startsWith('one:')?'LOD 3 · individual':byId.get(lod)?.detailOf?'LOD 2 · subassembly':'LOD 1 · assembly')+' · read only':'LOD 0 · schedule comparison';setLODOptions();dateUI();if(fit)frameView();else requestDraw()
}
let rebuiltAspect=0;function resize(){if(!ready)return;const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(!rebuiltAspect||Math.abs(rebuiltAspect-w/h)>.3){rebuiltAspect=w/h;if(guided)frameView(true)}requestDraw()}
function requestDraw(){if(!ready||!active||raf||document.hidden)return;raf=requestAnimationFrame(tick)}
function tick(t){raf=0;if(!ready||!active||document.hidden)return;if(move){const f=clamp((t-move.start)/move.duration,0,1),q=f*f*(3-2*f);camera.position.lerpVectors(move.from,move.to,q);controls.target.lerpVectors(move.aim,move.target,q);controls.update();if(f>=1)move=null}
 if(!move&&guided&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new T.Vector3(0,1,0),.0009);camera.position.copy(controls.target).add(offset);controls.update()}
 renderer.render(scene,camera);if(move||guided)requestDraw()}
function select(id){selected=id||null;$('isolate').hidden=!byId.has(id);if(!id){$('selected').hidden=true;return}const r=byId.get(id);let title,cls,activity;if(r){title=r.element.replace(/<1>$/,'');const c=compOf(r),a=activityOf(r);cls=(c?.ifc||r.ifc||'Published model element')+' · '+(r.detailOf?'detail':'macro');activity=a?(a.name||a.id)+' · '+a.start+' → '+a.finish:'Model context element'}else{const l=lays.find(x=>x.id===id);title=l?.title||'Derived footprint';cls=l?'Dated laydown reservation':'Xtrůd scenario';activity=l?l.from+' → '+l.until+' · illustrative reservation':'Not an approved location or engineering clearance'}$('selected').hidden=false;$('sel-title').textContent=title;$('sel-class').textContent=cls;$('sel-activity').textContent=activity}
function setGuided(flag){guided=!!flag;if(controls)controls.enabled=!guided;$('mode').textContent=guided?'GUIDED · MODEL':'MODEL · INTERACTIVE';if(guided)requestDraw();return guided}
function setDate(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d)))return false;date=d;renderModel();return true}
function go(id,options={}){const k=aliases[id]||id;if(!SHOTS[k])return false;shot=k;const s=SHOTS[k];date=options.date||oldDate;lod=options.lod??s.lod??'';selected=null;$('shot').value=k;$('eyebrow').textContent=s.eyebrow;$('scene-title').textContent=s.title;$('scene-desc').textContent=s.desc;$('selected').hidden=true;$('time-control').hidden=!!s.concept;$('concept-control').hidden=!s.concept;if(options.east!==undefined)setConceptEast(options.east,false);if(options.guided!==undefined)setGuided(options.guided);renderModel({fit:true});return true}
function setConceptEast(value,render=true){conceptEast=clamp(Number(value)||0,-50,50);$('concept-east').value=conceptEast;$('concept-offset').textContent=conceptEast+' m';if(render&&SHOTS[shot].concept)renderModel();return conceptEast}
function setup(){try{
 scene=new T.Scene();scene.background=new T.Color('#172735');scene.fog=new T.Fog('#243644',3500,11000);
 renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(1.5,devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;viewport.append(renderer.domElement);
 camera=new T.PerspectiveCamera(38,1,.1,7000);camera.position.set(1000,700,1000);controls=new T.OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.maxPolarAngle=Math.PI*.60;controls.minDistance=4;controls.maxDistance=5500;controls.enabled=!guided;controls.addEventListener('change',requestDraw);
 group=new T.Group();scene.add(group);scene.add(new T.HemisphereLight('#c7e8ff','#29434b',2.0));const sun=new T.DirectionalLight('#fff0cf',2.1);sun.position.set(-800,1400,500);scene.add(sun);const rim=new T.DirectionalLight('#9dcfff',.65);rim.position.set(800,300,-1200);scene.add(rim);
 ready=true;new ResizeObserver(resize).observe(viewport);resize();
 let down;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];if(!guided)move=null});renderer.domElement.addEventListener('pointerup',e=>{if(guided||!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>6)return;down=null;const b=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);const hit=ray.intersectObjects(group.children.filter(o=>o.userData.id),false)[0];select(hit?.object.userData.id)});
 go(query.get('shot')||'island',{guided});frameView(true)
 }catch(err){$('fallback').hidden=false;$('fallback').textContent='WebGL unavailable. Open SITE to inspect the same published geometry.';console.warn(err)}}
$('concept-east').oninput=e=>setConceptEast(e.target.value);$('isolate').onclick=()=>{if(selected&&byId.has(selected))api.isolate(selected)};
$('shot').onchange=()=>go($('shot').value,{guided:false});$('lod').onchange=()=>{lod=$('lod').value;select(null);setGuided(false);renderModel({fit:true})};$('day').oninput=e=>setDate(iso(date0+Number(e.target.value)*DAY));$('fit').onclick=()=>frameView();$('clear').onclick=()=>select(null);
for(const [id,f] of [['zoomin',.82],['zoomout',1.22]])$(id).onclick=()=>{if(!ready)return;move=null;camera.position.copy(controls.target.clone().add(camera.position.clone().sub(controls.target).multiplyScalar(f)));controls.update();requestDraw()};
viewport.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='-'){e.preventDefault();$(e.key==='+'?'zoomin':'zoomout').click()}if(e.key==='Escape')select(null)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestDraw()});
const api={go,setShot:go,setGuided,setDate,setConceptEast,setActive(flag){active=!!flag;if(active)requestDraw();else if(raf){cancelAnimationFrame(raf);raf=0;}},fit:()=>frameView(),get shot(){return shot},get lod(){return lod},get date(){return date},get count(){return rendered.size},get ready(){return ready},select,isolate(id){if(byId.has(id)){lod='one:'+id;renderModel({fit:true})}}};
window.oneShiftModel=window.TaskIAPScene=api;
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='taskiap-scene')return;const d=e.data;if(d.active!==undefined)api.setActive(d.active);if(d.shot)go(d.shot,d);else{if(d.date)setDate(d.date);if(d.guided!==undefined)setGuided(d.guided)}});
setup();
