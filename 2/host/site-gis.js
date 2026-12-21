import { heightAt } from '../../engine/terrain.js';
import { screenings, parseGeoJSON, exportGeoJSON, mapGeometry, metresFromLonLat, modelEnvelopeLayers } from './site-gis-model.js';

const KIND='site-gis-layers';
const colours=['#1868ab','#b35420','#7a42a0','#238770','#b43c61'];
const node = (tag, text, className) => { const el=document.createElement(tag); if (text) el.textContent=text; if(className) el.className=className; return el };
const action = (text,fn) => { const el=node('button',text,'v-button'); el.type='button'; el.onclick=fn; return el };
const note = (g,text) => { g.message.textContent=text };

export function installGis(el,u,repaint) {
  const tools = el.querySelector('.site-tools'), layers=el.querySelector('.site-layer-list');
  const list=node('div',null,'gis-layer-rows'), controls=node('div',null,'gis-actions');
  const message=node('p',null,'gis-note'); message.setAttribute('role','status');
  const read=node('section',null,'gis-inspect'); read.hidden=true; read.setAttribute('aria-label','Map inspection');
  const desc=node('p','Fictional demo screening, not survey or regulatory data.','gis-note');
  const form=node('details',null,'gis-import'); form.append(node('summary','Import or export GeoJSON'));
  const inner=node('div',null,'gis-import-body');
  const input=(label,type,placeholder) => { const row=node('label',label), f=node('input'); f.type=type; if(placeholder)f.placeholder=placeholder; row.append(f); inner.append(row); return f };
  const source=input('Source / custodian (optional)','text','Source not supplied'); source.maxLength=120;
  const date=input('Source date (optional)','date');
  const file=input('GeoJSON file','file'); file.accept='.geojson,.json,application/geo+json,application/json';
  const save=action('Import into this model',()=>importFile(u)); save.disabled=true;
  const exportButton=action('Export visible screening layers',()=>download(u)); exportButton.disabled=true;
  const inspect=action('Inspect map',()=>{ const g=u.gis;g.inspect=!g.inspect;
    inspect.setAttribute('aria-pressed',String(g.inspect));inspect.textContent=g.inspect?'Stop inspecting':'Inspect map';
    read.hidden=!g.inspect; if(g.inspect)read.replaceChildren(node('p','Tap a visible area, road, utility or point to see its source and location.')); else g.selected=null;
    repaint();
  }); inspect.setAttribute('aria-pressed','false');
  controls.append(inspect);
  const legend=node('h3','Screening layers');
  inner.append(node('p','WGS 84 [longitude, latitude], 2 MB max. Only geometry and feature names are kept in the project store; other attributes are not imported. Do not upload sensitive locations. Export includes imported geometry if visible. Native contour/work layers are separate.','gis-note'),save,exportButton);
  form.append(inner);
  const topo=node('div',null,'gis-opacity');
  const topoAlpha=node('input');topoAlpha.type='range';topoAlpha.min='10';topoAlpha.max='100';topoAlpha.value='100';topoAlpha.setAttribute('aria-label','Topo contour opacity');
  const topoLabel=node('label','Topo opacity');topoLabel.append(topoAlpha);topoLabel.style.flex='1';
  const topoPercent=node('output','100%');
  topoAlpha.oninput=()=>{u.gis.topoAlpha=+topoAlpha.value/100;topoPercent.textContent=topoAlpha.value+'%';repaint()};
  topo.append(topoLabel,topoPercent);
  const native=node('details',null,'gis-native'); native.append(node('summary','Model layers & topography'));
  for(const label of [...layers.querySelectorAll('label')]) {native.append(label);if(label.querySelector('[data-layer=ground]'))native.append(topo)}
  layers.append(legend,desc,controls,native,list,form,message);
  tools.append(read);
  el.querySelector('.site-layers').setAttribute('aria-label','Map layers');
  u.gis={list,message,read,source,date,file,save,exportButton,inspect:false,selected:null,settings:new Map(),projected:[],data:[],modelLayers:[],importedRows:[],pickModel:id=>el._send?.({...u.n?.on,is:id}),repaint};
}
function checked(g,id){ return g.settings.get(id)?.enabled===true }
function listRows(u) {
  const g=u.gis;
  g.list.replaceChildren();
  for (const layer of g.data) {
    if(!g.settings.has(layer.id))g.settings.set(layer.id,{enabled:layer.imported===true,alpha:0.68});
    const state=g.settings.get(layer.id);
    const row=node('div',null,'gis-row'), label=node('label'), check=node('input');check.type='checkbox';check.checked=state.enabled;
    const swatch=node('span',null,'gis-swatch');swatch.style.backgroundColor=layer.colour;swatch.setAttribute('aria-hidden','true');
    label.append(check,swatch,node('span',layer.name));
    const alpha=node('input');alpha.type='range';alpha.min='10';alpha.max='100';alpha.value=Math.round(state.alpha*100);alpha.setAttribute('aria-label',`${layer.name} opacity`);
    const percentage=node('output',`${alpha.value}%`);
    const provenance=node('small',`${layer.imported?'User import · unverified':layer.source} · ${layer.dateLabel?layer.dateLabel+' ':''}${layer.date||'Source date unknown'}`,'gis-provenance'); provenance.title=layer.imported?layer.source:layer.description;
    check.onchange=()=>{state.enabled=check.checked;slider.hidden=!state.enabled;row.classList.toggle('gis-on',state.enabled);g.exportButton.disabled=!g.data.some(l=>checked(g,l.id));if(!state.enabled && g.selected?.layer===layer.id) { g.selected=null; if(g.inspect)g.read.replaceChildren(node('p','Layer hidden. Tap another map feature to inspect.')) } g.repaint() };
    alpha.oninput=()=>{state.alpha=+alpha.value/100;percentage.textContent=`${alpha.value}%`;g.repaint()};
    const slider=node('div',null,'gis-opacity');slider.append(alpha,percentage);slider.hidden=!state.enabled;row.classList.toggle('gis-on',state.enabled);
    row.append(label,slider,provenance);g.list.append(row);
  }
  if(!g.data.length)g.list.append(node('p','No screening layers saved for this model. Import GeoJSON to add one.','gis-note'));
  g.exportButton.disabled=!g.data.some(l=>checked(g,l.id));
}
async function fetchLayers(u,g,model) {
  const S=g.store??=await import('./store.js');
  const result=await S.query("select data from records where kind=? and data->>'model'=? order by pos, id",[KIND,model]);
  return result.map(r=>JSON.parse(r.data)).filter(r=>r.schema===1&&Array.isArray(r.features));
}
function refreshModelLayers(u,g,model){
  const items=u.n?.items||[], date=u.n?.date||'', key=model==='harbour-island'?JSON.stringify([date,...items.map(i=>[i.id,i.box,i.state])]):'';
  if(g.modelKey===key)return false;
  g.modelKey=key;
  g.modelLayers=model==='harbour-island'?modelEnvelopeLayers(items,date):[];
  return true;
}
const composeLayers=g=>[...(g.model==='harbour-island'?screenings:[]),...g.modelLayers,...g.importedRows];
export function loadGis(u,model) {
  const g=u.gis;
  if(g.model===model&&g.loaded){
    if(refreshModelLayers(u,g,model)){g.selected=null;g.data=composeLayers(g);listRows(u);if(g.inspect)g.read.replaceChildren(node('p','Model view changed. Tap a visible feature to inspect its linked record.'))}
    return;
  }
  g.model=model;g.loaded=true;g.settings.clear();g.selected=null;g.modelKey=null;g.importedRows=[];refreshModelLayers(u,g,model);
  if(g.inspect)g.read.replaceChildren(node('p','Tap a visible map feature to inspect.'));
  g.data=composeLayers(g);listRows(u);g.save.disabled=true;
  if(!model){note(g,'A stored model anchor is required for import.');return}
  if(![u.a.latitude,u.a.longitude,u.a.turn].every(Number.isFinite)||Math.abs(u.a.latitude)>=85.05112878||Math.abs(u.a.longitude)>180){note(g,'This model has no valid map anchor.');return}
  const refresh=async () => {
    try { const rows=await fetchLayers(u,g,model); if(u.disposed||g.model!==model)return; g.importedRows=rows;g.data=composeLayers(g); listRows(u);g.save.disabled=false;g.repaint() }
    catch { if(g.model===model)note(g,'Shared store unavailable. Demo layers are still available; imported layers could not open.') }
  };
  g.refreshModel=refresh;
  refresh().then(()=>{
    if(!g.store||g.watching||u.disposed)return;g.watching=true;
    g.unwatch=g.store.heard(kinds=>{ if(kinds.includes(KIND)&&elConnected(u))g.refreshModel?.() });
  });

}
const elConnected=u=>u.c.isConnected;
async function importFile(u) {
  const g=u.gis,file=g.file.files?.[0],model=g.model;
  if(!file){note(g,'Choose a GeoJSON file first.');return}
  if(file.size>2_000_000){note(g,'This file exceeds the 2 MB import limit.');return}
  g.save.disabled=true;note(g,'Checking geometry…');
  try {
    let input;try{input=JSON.parse(await file.text())}catch{throw new Error('The file is not valid JSON.')}
    if(g.model!==model)throw new Error('The model changed before the file finished reading.');
    const features=parseGeoJSON(input,u.a);
    const id='gis-'+crypto.randomUUID(), name=file.name.replace(/\.(geo)?json$/i,'').slice(0,80)||'Imported GeoJSON';
    const record={id,schema:1,model,name,colour:colours[g.data.length%colours.length],description:'User-supplied geometry. Source and accuracy have not been verified.',
      source:g.source.value.trim().slice(0,120)||'Source not supplied',date:g.date.value||null,imported:true,importedAt:new Date().toISOString().slice(0,10),features};
    await g.store.write([[KIND,id,record,Date.now()]]);
    const saved=await fetchLayers(u,g,model);
    if(!saved.some(l=>l.id===id))throw new Error('The shared store did not keep the layer.');
    if(g.model!==model)return;
    g.file.value='';g.importedRows=saved;g.data=composeLayers(g);listRows(u);
    note(g,`Saved ${features.length} ${features.length===1?'feature':'features'} in “${name}” for this model.`);g.repaint();
  } catch(e) {note(g,e.message||'Import could not be saved.')}
  finally {g.save.disabled=false}
}
function download(u) {
  const g=u.gis, layers=g.data.filter(l=>checked(g,l.id));
  if(!layers.length)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(exportGeoJSON(layers,u.a),null,2)],{type:'application/geo+json'}));
  const a=node('a');a.href=url;a.download='taskiap-visible-screening.geojson';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function parts(g) {
  const c=g.coordinates;
  switch(g.type) {
    case 'Point': return [['point',c]];
    case 'MultiPoint': return c.map(p=>['point',p]);
    case 'LineString': return [['line',c]];
    case 'MultiLineString': return c.map(p=>['line',p]);
    case 'Polygon': return [['poly',c]];
    case 'MultiPolygon': return c.map(p=>['poly',p]);
    default: return [];
  }
}
export function paintGis(u,ctx,P) {
  const g=u.gis;if(!g)return;
  g.projected=[];
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  for (const l of g.data) if(checked(g,l.id)) {
    const a=g.settings.get(l.id).alpha;
    for(const [i,f] of l.features.entries()) {
      const map = p => P(...(l.imported?metresFromLonLat(u.a,p):p));
      const geo=mapGeometry(f.geometry,map);
      for(const [type,data] of parts(geo)) {
        const on=g.selected?.layer===l.id && g.selected?.feature===i;
        ctx.beginPath(); ctx.strokeStyle=on?'#171524':l.colour; ctx.fillStyle=l.colour;
        ctx.lineWidth=on?4:type==='line'?3:1.8;ctx.setLineDash(type==='line'&&l.id==='utilities'?[5,3]:[]);
        const trace=points=>points.forEach((p,j)=>j?ctx.lineTo(...p):ctx.moveTo(...p));
        if(type==='point'){ctx.arc(...data,on?7:4.5,0,Math.PI*2);ctx.globalAlpha=a;ctx.fill()}
        if(type==='line') trace(data);
        if(type==='poly') {for(const ring of data){trace(ring);ctx.closePath()}ctx.globalAlpha=.37*a;ctx.fill('evenodd')}
        ctx.globalAlpha=a;ctx.stroke();
        if(g.inspect)g.projected.push({l,i,f,type,data});
      }
    }
  }
  ctx.restore();
}
const ringContains=([x,y],ring)=>{
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [ax,ay]=ring[i],[bx,by]=ring[j];
   if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
};
const near=([x,y],line)=>line.some(([bx,by],i)=>{ if(!i)return false; const [ax,ay]=line[i-1],dx=bx-ax,dy=by-ay;
 const r=Math.min(1,Math.max(0,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-ax-r*dx,y-ay-r*dy)<9 });
export function inspectGis(u,event,coords) {
  const g=u.gis;if(!g?.inspect)return false;
  const r=u.c.getBoundingClientRect(), p=[event.clientX-r.left,event.clientY-r.top];
  const seen=new Set(), hits=[...g.projected].reverse().filter(({l,i,type,data})=>{
    if(seen.has(l.id+'#'+i))return false;
    const hit=type==='poly'?data.reduce((a,q)=>a!==ringContains(p,q),false):type==='line'?near(p,data):Math.hypot(data[0]-p[0],data[1]-p[1])<10;
    if(hit)seen.add(l.id+'#'+i);return hit;
  });
  const show=(chosen=hits[0])=>{
    g.read.replaceChildren(node('strong','Map inspection'));
    if(coords)g.read.append(node('small',`Local site: ${coords[0].toFixed(1)} m east · ${coords[1].toFixed(1)} m north`,'gis-provenance'));
    if(coords && !u.off.has('ground')) for(const {s:surface} of u.ground||[]) {
      const elevation=heightAt(surface,...coords);
      if(elevation!==null)g.read.append(node('small',`${surface.name}: ${elevation.toFixed(1)} m on local datum · ${surface.date||'Source date unknown'}${u.n.model==='harbour-island'?' · synthetic terrain':''}`,'gis-provenance'));
    }
    if(chosen){
      const {l,i,f}=chosen;
      g.selected={layer:l.id,feature:i};
      g.read.append(node('strong',f.name),node('small',`${l.name} · ${l.source} · ${l.dateLabel?l.dateLabel+' ':''}${l.date||'Source date unknown'}`,'gis-provenance'),node('p',l.description,'gis-note'));
      if(l.derived&&f.modelElement)g.read.append(node('small',`Model item · ${f.modelElement} · ${f.modelState}`,'gis-provenance'),action('Select model item',()=>g.pickModel(f.modelElement)));
      if(hits.length>1){const select=node('select');select.setAttribute('aria-label','Overlapping features');
        hits.slice(0,40).forEach((h,j)=>{const opt=node('option',`${h.l.name}: ${h.f.name}`);opt.value=String(j);opt.selected=h===chosen;select.append(opt)});
        select.onchange=()=>show(hits[+select.value]);g.read.append(select);
      }
    }else{g.selected=null;g.read.append(node('p','No visible screening feature at this point.','gis-note'))}
    g.repaint();
  };
  show();
  return true;
}
