import * as S from '../host/store.js';
import {whoOrAsk} from '../../engine/trust.js';
import {choices,createIwp} from './pack-create-model.js';
import {LABELS} from './pack-model.js';
const kinds=[...new Set(['wbs','activities','components','model-elements',...Object.keys(LABELS)])];
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function openCreator(project,options={},done){
 const d=document.querySelector('#pack-create-dialog'), $=s=>d.querySelector(s);
 d.innerHTML='<form><header><h2>Create installation work package</h2><button type="button" class="pack-button" id="pc-close">Close</button></header><p role="status" id="pc-status">Opening project scope…</p><div id="pc-body"></div></form>';
 $('#pc-close').onclick=()=>d.close();d.showModal();
 try{
  await S.idle();
  const rows=await S.query('select kind,id,data,pos,(select coalesce(max(n),0) from changes) revision from records where kind in ('+kinds.map(()=>'?').join(',')+") and json_extract(data,'$.project')=? order by kind,pos",[...kinds,project]);
  if(!d.open)return;
  const db={},positions=new Map();for(const r of rows){(db[r.kind]??=[]).push(JSON.parse(r.data));positions.set(r.kind+'|'+r.id,r.pos)}
  const rev=rows[0]?.revision,{cwa,cwp,elements}=choices(db,project), eligible=new Set(elements.map(e=>e.cwp));
  const selected=new Set(), constraints=new Set(), initial=options.elements||[], inferred=elements.find(e=>initial.includes(e.element.id));
  let area=options.cwa??cwp.find(c=>c.id===(options.cwp||inferred?.cwp))?.cwa??cwa.find(a=>cwp.some(w=>w.cwa===a.id&&eligible.has(w.id)))?.id??'';
  let parent=options.cwp||inferred?.cwp||'';
  $('#pc-body').innerHTML='<div class="pc-fields"><label>Construction work area<select id="pc-area"></select></label><label>Construction work package<select id="pc-parent"></select></label><label>Package name<input id="pc-name" required maxlength="140"></label><label>Responsible owner<input id="pc-owner" required maxlength="100"></label><label>Discipline<input id="pc-discipline" required maxlength="100"></label><label class="pc-full">Scope and boundaries<textarea id="pc-notes" rows="3" required maxlength="2000" placeholder="Describe work, limits, crew handoff and exclusions"></textarea></label></div><h3>Model scope</h3><p>Select unassigned detail from this CWP. Existing IWP scope cannot be moved here; master schedule activities remain unchanged.</p><input id="pc-search" type="search" placeholder="Find model element" aria-label="Find model element"><p id="pc-count"></p><div id="pc-elements" class="pc-elements"></div><p id="pc-activities"></p><details class="pc-constraints"><summary id="pc-constraint-count">Attach existing known holds</summary><p>Mark holds that apply specifically to this package. Source ownership and clearance remain unchanged.</p><div class="pc-elements" id="pc-constraints"></div></details><p>Creation saves a planned package and its exact component ownership, not a release. Confirm constraints, drawings, permits and readiness with responsible owners before execution.</p><label class="pc-check"><input required type="checkbox" id="pc-check"> I reviewed the scope and understand this does not release work.</label><p role="alert" id="pc-error"></p><button id="pc-submit" type="submit" class="pack-button pc-primary">Create planned IWP</button>';
  const opts=(rs,first='')=>first+rs.map(r=>'<option value="'+h(r.id)+'">'+h(r.name||r.id)+'</option>').join('');
  $('#pc-area').innerHTML=opts(cwa,'<option value="">No CWA assigned to CWP</option>');
  $('#pc-area').value=area;
  function draw(){
   const term=$('#pc-search').value.trim().toLowerCase(), matches=elements.filter(e=>e.cwp===parent&&(!term||[e.element.element,e.component.part,e.element.id].join(' ').toLowerCase().includes(term)));
   const shown=matches.slice(0,80), chosen=elements.filter(e=>selected.has(e.element.id));
   $('#pc-count').textContent=selected.size+' selected · '+matches.length+' available'+(matches.length>80?' · first 80 shown; refine search':'');
   $('#pc-elements').innerHTML=shown.map(e=>'<label class="pc-item"><input type="checkbox" value="'+h(e.element.id)+'" '+(selected.has(e.element.id)?'checked':'')+'><span>'+h(e.component.part||e.element.element)+'<small>'+h(e.activity?.name||'No activity link')+'</small></span></label>').join('')||'<p>No available model elements for this CWP.</p>';
   $('#pc-activities').textContent='Schedule context: '+[...new Set(chosen.map(e=>e.activity?.name).filter(Boolean))].join('; ');
  }
  function drawConstraints(){const available=(options.holds?.[parent]||[]).filter(x=>db[x.kind]?.some(r=>r.id===x.id&&r.project===project));$('#pc-constraint-count').textContent='Existing CWP holds · '+constraints.size+' attached / '+available.length;$('#pc-constraints').innerHTML=available.map(x=>'<label class="pc-item"><input type="checkbox" value="'+h(x.kind+'|'+x.id)+'" '+(constraints.has(x.kind+'|'+x.id)?'checked':'')+'><span>'+h(x.title)+'<small>'+h(x.status)+' · '+h(x.owner||'Owner not set')+'</small></span></label>').join('')||'<p>No mapped CWP holds. This does not imply readiness.</p>'}
  function changeParent(clear=true){
   const list=cwp.filter(w=>w.cwa===area&&eligible.has(w.id));$('#pc-parent').innerHTML=opts(list,'<option value="">Select CWP</option>');
   if(!list.some(w=>w.id===parent))parent=list[0]?.id||'';
   $('#pc-parent').value=parent;
   if(clear){selected.clear();constraints.clear()}const p=list.find(w=>w.id===parent);
   $('#pc-owner').value=p?.owner||'';$('#pc-discipline').value=p?.discipline||'';
   draw();drawConstraints();
  }
  changeParent(false);for(const id of initial)if(elements.some(e=>e.cwp===parent&&e.element.id===id))selected.add(id);draw();
  $('#pc-area').onchange=e=>{area=e.target.value;parent='';changeParent()};
  $('#pc-parent').onchange=e=>{parent=e.target.value;changeParent()};
  $('#pc-search').oninput=draw;
  $('#pc-constraints').onchange=e=>{if(e.target.type!=='checkbox')return;e.target.checked?constraints.add(e.target.value):constraints.delete(e.target.value);drawConstraints()};
  $('#pc-elements').onchange=e=>{if(e.target.type!=='checkbox')return;e.target.checked?selected.add(e.target.value):selected.delete(e.target.value);draw()};
  $('#pc-status').textContent='';
  $('form').onsubmit=async e=>{
   e.preventDefault();const b=$('#pc-submit');if(b.disabled)return;
   try{
    const result=createIwp(db,project,{id:'iwp-'+crypto.randomUUID(),name:$('#pc-name').value,owner:$('#pc-owner').value,discipline:$('#pc-discipline').value,notes:$('#pc-notes').value,cwp:parent,cwa:area,elements:[...selected],constraints:[...constraints]});
    const who=whoOrAsk('to save this installation work package');if(!who)return;
    b.disabled=true;$('#pc-error').textContent='';
    const pos=Math.max(-1,...rows.filter(r=>r.kind==='wbs').map(r=>r.pos))+1;
    await S.guardedWrite([['wbs',result.row.id,result.row,pos],...result.components.map(c=>['components',c.id,c,positions.get('components|'+c.id)])],rev,who);
    const check=await S.query("select data from records where kind='wbs' and id=?",[result.row.id]);
    if(!check.length)throw Error('Package was not stored.');
    d.close();done(result.row.id);
   }catch(err){$('#pc-error').textContent=err.message;b.disabled=false}
  };
 }catch(err){$('#pc-status').textContent=err.message}
}
