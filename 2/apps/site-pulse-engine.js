// SITE + PULSE: join the shared stored register and actual image attachments.
// Coordinates are only allowed from the captured GPS or explicit photo metadata.
import {localOf} from '../../engine/geo.js';
import {datePart as day} from '../../engine/time.js';
import {fieldEntries,imageSource,validFix,numeric as num,reportFix} from '../host/field-events.js';
export {day,imageSource};
export {num,validFix};
export function geo(anchor,f) {
 if(!validFix(anchor)||!validFix(f))return null;
 const [x,z]=localOf(anchor,+f.latitude,+f.longitude),a=num(f.accuracy);
 if(!Number.isFinite(x+z))return null;
 return {x:x/1000,y:-z/1000,accuracy:a!==null&&a>=0?a:null,latitude:+f.latitude,longitude:+f.longitude};
}
export const types = {'as-found':'Observation','near-miss':'Near miss',hazard:'Hazard',deficiency:'Deficiency',progress:'Progress',delivery:'Delivery','message-photo':'Message photo'};
export function reports(db,project,anchor) {
 const events=fieldEntries(db,project);
 const orgs=new Map((db.orgs||[]).filter(o=>o.type==='Subcontractor').map(o=>[o.id,o.name||o.id]));
 const trade=(r,m)=>{
   const t=r.fields?.trade||r.trade;
   return typeof t==='string'&&t?orgs.get(t)||t:orgs.get(m?.thread)||'';
 };
 const rows=[];
 for(const {r,message,attachment,messageId,hasPhoto} of events.observations){
   const m=attachment||message, f=reportFix({r,message,attachment});
   rows.push({key:'report:'+r.id,id:r.id,messageId,project,type:r.type||'observation',title:r.title||m?.text||r.id,at:r.at||m?.at,location:r.location||m?.place||'',level:r.level||'',trade:trade(r,m),by:r.by||m?.who||'',notes:r.notes||'',hasPhoto,photoName:r.photo?.name||'',gps:geo(anchor,f),rawFix:f});
 }
 for(const m of events.conversationPhotos){
   const f=validFix(m.fix)?m.fix:null;
   rows.push({key:'message:'+m.id,id:m.id,messageId:m.id,thread:m.thread,project,type:'message-photo',title:m.text||'Message photo',at:m.at,location:m.place||'',trade:trade(m,m),by:m.who||'',hasPhoto:true,photoName:'',gps:geo(anchor,f),rawFix:f});
 }
 return rows.sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))||a.key.localeCompare(b.key));
}
export function filter(rows,{from='',to='',type='',trade='',location='',photos=false,scope='all'}={}) {
 const needle=location.trim().toLocaleLowerCase();
 return rows.filter(r=>{const d=from||to?day(r.at):'';return (!from||d&&d>=from)&&(!to||d&&d<=to)&&(!type||r.type===type)&&(!trade||(trade==='unknown'?!r.trade:r.trade===trade))&&(!needle||[r.location,r.level].some(s=>s.toLocaleLowerCase().includes(needle)))&&(!photos||r.hasPhoto||r.photoName)&&(scope==='all'||scope==='located'&&!!r.gps||scope==='unlocated'&&!r.gps)});
}
