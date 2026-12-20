// Local model bounds and stored WGS84 anchor only. No surveyed geometry or guessed links.
import {geoOf,localOf} from '../../engine/geo.js';
export const validBox=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)&&b[0]<=b[1]&&b[2]<=b[3]&&b[4]<=b[5];
export const validAnchor=s=>Number.isFinite(s?.latitude)&&Number.isFinite(s?.longitude)&&Math.abs(s.latitude)<89.9&&Math.abs(s.longitude)<=180&&(!('turn' in s)||Number.isFinite(s.turn));
export const validPosition=p=>Number.isFinite(p?.latitude)&&Number.isFinite(p?.longitude)&&Math.abs(p.latitude)<=90&&Math.abs(p.longitude)<=180;
export function asGeo(s,x,y){if(!validAnchor(s)||![x,y].every(Number.isFinite))return null;const [lat,lon]=geoOf(s,x*1000,-y*1000);return validPosition({latitude:lat,longitude:lon})?[lon,lat]:null}
export function asLocal(s,lat,lon){if(!validAnchor(s)||!validPosition({latitude:lat,longitude:lon}))return null;const [x,z]=localOf(s,lat,lon);return [x/1000,-z/1000]}
export const dimensions=b=>[b[1]-b[0],b[3]-b[2],b[5]-b[4]];
export const center=b=>[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2];
export function envelope(rows){const bs=rows.map(r=>r.box).filter(validBox);return bs.length?[Math.min(...bs.map(b=>b[0])),Math.max(...bs.map(b=>b[1])),Math.min(...bs.map(b=>b[2])),Math.max(...bs.map(b=>b[3])),Math.min(...bs.map(b=>b[4])),Math.max(...bs.map(b=>b[5]))]:null}
export function measure(a,b){const p=center(a),q=center(b),delta=q.map((v,i)=>v-p[i]),gap=[0,2,4].map(i=>Math.max(a[i]-b[i+1],b[i]-a[i+1],0));return {delta,plan:Math.hypot(...delta.slice(0,2)),spatial:Math.hypot(...delta),clearance:Math.hypot(...gap),planClearance:Math.hypot(...gap.slice(0,2))}}
export function modelData(db,s){
 const comps=(db.components||[]).filter(c=>c.project===s.project),activities=new Map((db.activities||[]).filter(a=>a.project===s.project).map(a=>[a.id,a])),byName=new Map();
 for(const c of comps){const a=byName.get(c.name)||[];a.push(c);byName.set(c.name,a)}
 const raw=(db['model-elements']||[]).filter(e=>e.model===s.model),rows=raw.filter(e=>validBox(e.box)).map(e=>{const linked=byName.get(e.element)||[],c=linked.length===1?linked[0]:null;return {...e,comp:c,ambiguous:linked.length>1,activity:c?activities.get(c.activity):null,cls:c?.ifc||e.ifc||'Unclassified',title:c?.part||e.element||e.id}});
 const reports=(db['field-reports']||[]).filter(r=>r.project===s.project).map(r=>{const p=validPosition(r.fix)?r.fix:validPosition(r.photo)?r.photo:null;return {...r,point:p?asLocal(s,p.latitude,p.longitude):null,accuracy:p&&Number.isFinite(p.accuracy)&&p.accuracy>=0?p.accuracy:null,position:p?(p===r.fix?'GPS fix':'Photo position'):null}});
 const laydown=(db.laydown||[]).filter(l=>l.project===s.project&&Array.isArray(l.box)&&l.box.length>=4&&l.box.slice(0,4).every(Number.isFinite)&&l.box[0]<=l.box[1]&&l.box[2]<=l.box[3]);
 const lot=(s.lot||[]).map(p=>Array.isArray(p)?asLocal(s,p[0],p[1]):null);
 return {rows,invalid:raw.length-rows.length,reports,laydown,lot:lot.length>=3&&lot.every(Boolean)?lot:[]};
}
export function matches(r,q,cls){return (!cls||r.cls===cls)&&(!q||[r.id,r.element,r.title,r.cls,r.comp?.id,r.comp?.tag,r.activity?.id,r.activity?.wbs,r.activity?.name].some(x=>String(x??'').toLowerCase().includes(q.toLowerCase().trim())))}
export function section(r,axis,at){const b=r.box;if(axis==='x')return at>=b[0]&&at<=b[1]?[b[2],b[3],b[4],b[5]]:null;if(axis==='y')return at>=b[2]&&at<=b[3]?[b[0],b[1],b[4],b[5]]:null;return null}
export function featureCollection(site,rows){if(!validAnchor(site))throw Error('Model has no valid WGS84 anchor.');const features=[];let skipped=0;for(const r of rows){const b=r.box,ring=[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]],[b[0],b[2]]].map(([x,y])=>asGeo(site,x,y));if(b[0]===b[1]||b[2]===b[3]||ring.some(p=>!p)||ring.some((p,i)=>i&&Math.abs(p[0]-ring[i-1][0])>180)){skipped++;continue}features.push({type:'Feature',id:r.id,geometry:{type:'Polygon',coordinates:[ring]},properties:{element:r.element,title:r.title,model:site.model,project:site.project,ifc:r.cls,component:r.comp?.id||null,activity:r.activity?.id||null,wbs:r.activity?.wbs||null,box_site_m:b,representation:'bounding-box footprint (not exact geometry)',z_reference:'local model, not WGS84 elevation'}})}return {collection:{type:'FeatureCollection',features},skipped}}
export function csv(rows){const cell=v=>{let s=String(v??'');if(typeof v==='string'&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [['Element','Title','IFC class','CORE component','Activity','WBS','Min X m','Max X m','Min Y m','Max Y m','Min Z m','Max Z m'],...rows.map(r=>[r.id,r.title,r.cls,r.comp?.id,r.activity?.id,r.activity?.wbs,...r.box])].map(r=>r.map(cell).join(',')).join('\r\n')}
