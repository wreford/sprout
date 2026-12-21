// Pure, geometry-preserving scene projection for Boreal Ridge. At overview,
// detailed leaf geometry is selectable as its visible macro. A focused LOD
// replaces that macro by its children (never sums parent and child solids).
import {validBox} from './site-inspect-model.js';
export const CAMP_MODEL='longlac-camp', REPORT_DATE='2027-04-19';
const usable=b=>validBox(b)&&[0,2,4].every(i=>b[i+1]>b[i]);
export function areaFor(row,wbs){
 const root=row?.activity?.wbs||row?.comp?.wbs;
 let id=root,seen=new Set();
 while(id&&!seen.has(id)){seen.add(id);const n=wbs.get(id);if(!n)return '';if(n.type==='CWA')return id;id=n.parent}return '';
}
export function campScene(rows,visible,{stage='design',date=REPORT_DATE,selected='',wbs=[]}={}){
 const by=new Map(rows.map(r=>[r.id,r])),ch=new Map(),hier=new Map(wbs.map(r=>[r.id,r]));
 for(const r of rows){if(!r.detailOf)continue;const a=ch.get(r.detailOf)||[];a.push(r);ch.set(r.detailOf,a)}
 const leaves=r=>{const kids=ch.get(r.id);return kids?.length?kids.flatMap(leaves):[r]};
 const macro=r=>by.get(r.macroOf)||by.get(r.detailOf)||r;
 const rects=[],seen=new Set(),selectedRows=new Map();
 const add=(box,id,colour,state,source,area)=>{if(!usable(box))return;const k=id+'|'+state+'|'+source+'|'+box.join(',');if(seen.has(k))return;seen.add(k);rects.push({box,id,colour,state,source,area})};
 for(const row of visible){const m=macro(row),child=leaves(row),area=areaFor(row,hier),baseColour=row.colour||'#8eacb9';
  selectedRows.set(row.id,row.box);
  if(stage==='reported'){
   let count=0;
   for(const c of child)for(const b of c.asOfShapes||[]){add(b,row.id,c.colour||baseColour,'solid',c.id,area);count++}
   // Actual reported stage is only known for these six macros. Other
   // planned design envelopes remain contextual and visibly ghosted.
   if(!count)add(row.box,row.id,baseColour,'ghost',row.id,area);
   if(row.id===m.id)for(const extra of m.asOfStaging||[])add(extra.box,row.id,extra.colour||baseColour,'staged',extra.source,area);
   else for(const extra of m.asOfStaging||[])if(extra.source===row.id||child.some(c=>c.id===extra.source))add(extra.box,row.id,extra.colour||baseColour,'staged',extra.source,area);
  }else if(stage==='planned'&&(!m.activity?.finish||m.activity.finish>date)){
   // Activity dates do not prescribe each leaf's erection sequence. Render
   // the schedule envelope, not invented partially-completed geometry.
   add(row.box,row.id,m.activity?.start&&m.activity.start<=date?'#c5a567':baseColour,m.activity?.start&&m.activity.start<=date?'scheduled':'ghost',row.id,area);
  }else for(const c of child)for(const b of (c.shapes?.length?c.shapes:[c.box]))add(b,row.id,c.colour||baseColour,'solid',c.id,area);
 }
 return {rects,selectedBox:selectedRows.get(selected)||null,visibleCount:visible.length,rootCount:new Set(rects.map(r=>r.id)).size};
}

// The GPU already retains immutable instance geometry by build key. Avoid
// rebuilding the same CPU projection as well when only selection changes.
export function createCampProjection(){
 let oldRows,oldWbs,oldKey,oldStage,oldDate,oldVisible,projection,boxes;
 return function project(rows,visible,{key,stage='design',date=REPORT_DATE,selected='',wbs=[]}={}){
  // A caller must provide the exact geometry revision and LOD key. Without
  // it, compare the visible IDs; no hidden state changes projection semantics.
  const signature=key??visible.map(r=>r.id).join('|');
  if(rows!==oldRows||wbs!==oldWbs||signature!==oldKey||stage!==oldStage||date!==oldDate||!projection){
   oldRows=rows;oldWbs=wbs;oldKey=signature;oldStage=stage;oldDate=date;oldVisible=visible;
   projection=campScene(rows,visible,{stage,date,wbs});boxes=new Map(oldVisible.map(r=>[r.id,r.box]));
  }
  return {...projection,selectedBox:boxes.get(selected)||null};
 }
}
