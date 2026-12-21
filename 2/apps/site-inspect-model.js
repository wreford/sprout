import {fieldEntries,reportFix} from '../host/field-events.js';
// Local model bounds and stored WGS84 anchor only. No surveyed geometry or guessed links.
import {geoOf,localOf} from '../../engine/geo.js';
import {modelLinks} from '../host/project-graph.js';
import {elementReferences} from '../host/model-references.js';
import {csvRows} from '../host/csv.js';
export const validBox=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)&&b[0]<=b[1]&&b[2]<=b[3]&&b[4]<=b[5];
export const validAnchor=s=>Number.isFinite(s?.latitude)&&Number.isFinite(s?.longitude)&&Math.abs(s.latitude)<89.9&&Math.abs(s.longitude)<=180&&(!('turn' in s)||Number.isFinite(s.turn));
export const validPosition=p=>Number.isFinite(p?.latitude)&&Number.isFinite(p?.longitude)&&Math.abs(p.latitude)<=90&&Math.abs(p.longitude)<=180;
export function asGeo(s,x,y){if(!validAnchor(s)||![x,y].every(Number.isFinite))return null;const [lat,lon]=geoOf(s,x*1000,-y*1000);return validPosition({latitude:lat,longitude:lon})?[lon,lat]:null}
export function asLocal(s,lat,lon){if(!validAnchor(s)||!validPosition({latitude:lat,longitude:lon}))return null;const [x,z]=localOf(s,lat,lon);return [x/1000,-z/1000]}
export const dimensions=b=>[b[1]-b[0],b[3]-b[2],b[5]-b[4]];
export const center=b=>[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2];
export function envelope(rows){const bs=rows.map(r=>r.box).filter(validBox);return bs.length?[Math.min(...bs.map(b=>b[0])),Math.max(...bs.map(b=>b[1])),Math.min(...bs.map(b=>b[2])),Math.max(...bs.map(b=>b[3])),Math.min(...bs.map(b=>b[4])),Math.max(...bs.map(b=>b[5]))]:null}
export function measure(a,b){const p=center(a),q=center(b),delta=q.map((v,i)=>v-p[i]),gap=[0,2,4].map(i=>Math.max(a[i]-b[i+1],b[i]-a[i+1],0));return {delta,plan:Math.hypot(...delta.slice(0,2)),spatial:Math.hypot(...delta),clearance:Math.hypot(...gap),planClearance:Math.hypot(...gap.slice(0,2))}}
export function modelReports(db,s){return fieldEntries(db,s.project).observations.map(entry=>{const {r}=entry,p=reportFix(entry);return {...r,point:p?asLocal(s,+p.latitude,+p.longitude):null,accuracy:p&&p.accuracy!=null&&Number.isFinite(+p.accuracy)&&+p.accuracy>=0?+p.accuracy:null,position:p?(p===r.photo?'Photo position':'GPS fix'):null}});}
export function modelData(db,s){
 const comps=(db.components||[]).filter(c=>c.project===s.project),activities=new Map((db.activities||[]).filter(a=>a.project===s.project).map(a=>[a.id,a]));
 const raw=(db['model-elements']||[]).filter(e=>e.model===s.model&&(!e.project||e.project===s.project)),links=modelLinks(comps,raw),references=elementReferences(raw,s.model);
 const byComponent=new Map(),ambiguousComponents=new Set();for(const c of comps){if(byComponent.has(c.id))ambiguousComponents.add(c.id);else byComponent.set(c.id,c)}
 const rows=raw.filter(e=>validBox(e.box)).map(e=>{const {component:c,ambiguous}=e.component?{component:ambiguousComponents.has(e.component)?null:byComponent.get(e.component)||null,ambiguous:ambiguousComponents.has(e.component)}:links.lookup(e.element);return {...e,comp:c,ambiguous,activity:c?activities.get(c.activity):null,cls:c?.ifc||e.ifc||'Unclassified',title:c?.part||e.element||e.id}});
 // Normalize at read time, preserving the stored report unchanged. This
 // makes existing legacy captures filter and drill down by ID without a migration.
 const reports=modelReports(db,s).map(r=>({...r,about:(Array.isArray(r.about)?r.about:[]).map(a=>{const e=references.resolve(a);return e?{...a,element:e.id}:a})}));
 const laydown=(db.laydown||[]).filter(l=>l.project===s.project&&Array.isArray(l.box)&&l.box.length>=4&&l.box.slice(0,4).every(Number.isFinite)&&l.box[0]<=l.box[1]&&l.box[2]<=l.box[3]);
 const lot=(s.lot||[]).map(p=>Array.isArray(p)?asLocal(s,p[0],p[1]):null);
 return {rows,invalid:raw.length-rows.length,reports,laydown,lot:lot.length>=3&&lot.every(Boolean)?lot:[]};
}
// A selected decomposition is a different view, never added to its macro envelope.
export const overviewRows=rows=>rows.filter(r=>!r.detailOf);
export const detailRows=(rows,parent)=>parent?rows.filter(r=>r.detailOf===parent):overviewRows(rows);
export function matches(r,q,cls){return (!cls||r.cls===cls)&&(!q||[r.id,r.element,r.title,r.cls,r.comp?.id,r.comp?.tag,r.activity?.id,r.activity?.wbs,r.activity?.name].some(x=>String(x??'').toLowerCase().includes(q.toLowerCase().trim())))}
export function section(r,axis,at){const b=r.box;if(axis==='x')return at>=b[0]&&at<=b[1]?[b[2],b[3],b[4],b[5]]:null;if(axis==='y')return at>=b[2]&&at<=b[3]?[b[0],b[1],b[4],b[5]]:null;return null}
export function featureCollection(site,rows){if(!validAnchor(site))throw Error('Model has no valid WGS84 anchor.');const features=[];let skipped=0;for(const r of rows){const b=r.box,ring=[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]],[b[0],b[2]]].map(([x,y])=>asGeo(site,x,y));if(b[0]===b[1]||b[2]===b[3]||ring.some(p=>!p)||ring.some((p,i)=>i&&Math.abs(p[0]-ring[i-1][0])>180)){skipped++;continue}features.push({type:'Feature',id:r.id,geometry:{type:'Polygon',coordinates:[ring]},properties:{element:r.element,title:r.title,model:site.model,project:site.project,ifc:r.cls,component:r.comp?.id||null,activity:r.activity?.id||null,wbs:r.activity?.wbs||null,box_site_m:b,detail_of:r.detailOf||null,detail_group:r.detailGroup||null,macro_of:r.macroOf||null,level:r.level??null,zone:r.zone||null,representation:'bounding-box footprint (not exact geometry)',z_reference:'local model, not WGS84 elevation'}})}return {collection:{type:'FeatureCollection',features},skipped}}
export const csv=rows=>csvRows([['Element','Title','IFC class','CORE component','Activity','WBS','Min X m','Max X m','Min Y m','Max Y m','Min Z m','Max Z m'],...rows.map(r=>[r.id,r.title,r.cls,r.comp?.id,r.activity?.id,r.activity?.wbs,...r.box])],true);
