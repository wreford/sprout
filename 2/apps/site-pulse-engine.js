// SITE + PULSE: join the shared stored register and actual image attachments.
// Coordinates are only allowed from the captured GPS or explicit photo metadata.
import {localOf} from '../../engine/geo.js';
export const day = x => /^\d{4}-\d{2}-\d{2}/.test(x||'') ? String(x).slice(0,10) : '';
export const num = v => (v!==null && v!==undefined && String(v).trim()!=='' && Number.isFinite(+v))?+v:null;
export const validFix = f => !!f && num(f.latitude)!==null && num(f.longitude)!==null && Math.abs(+f.latitude)<=90 && Math.abs(+f.longitude)<=180;
export function geo(anchor,f) {
 if(!validFix(anchor)||!validFix(f))return null;
 const [x,z]=localOf(anchor,+f.latitude,+f.longitude),a=num(f.accuracy);
 if(!Number.isFinite(x+z))return null;
 return {x:x/1000,y:-z/1000,accuracy:a!==null&&a>=0?a:null,latitude:+f.latitude,longitude:+f.longitude};
}
export const imageSource = value => typeof value==='string' && /^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=\r\n]+$/i.test(value)?value:null;
export const types = {'as-found':'Observation','near-miss':'Near miss',hazard:'Hazard',deficiency:'Deficiency',progress:'Progress',delivery:'Delivery','message-photo':'Message photo'};
export function reports(db,project,anchor) {
 const messages=(db.messages||[]).filter(m=>m.project===project);
 const register=(db['field-reports']||[]).filter(r=>r.project===project);
 const byId=new Map(register.map(r=>[r.id,r]));
 const linked=new Map();
 for(const m of messages)if(m.capture?.id && m.hasPhoto)linked.set(m.capture.id,m);
 // A field report may arrive as a capture without its register row; retain it once.
 for(const m of messages)if(m.capture?.id && !byId.has(m.capture.id)&&m.capture.project===project)byId.set(m.capture.id,m.capture);
 const orgs=new Map((db.orgs||[]).filter(o=>o.type==='Subcontractor').map(o=>[o.id,o.name||o.id]));
 const trade=(r,m)=>{
   const t=r.fields?.trade||r.trade;
   return typeof t==='string'&&t?orgs.get(t)||t:orgs.get(m?.thread)||'';
 };
 const rows=[];
 for(const r of byId.values()){
   const m=linked.get(r.id), f=validFix(r.fix)?r.fix:validFix(r.photo)?r.photo:validFix(m?.capture?.fix)?m.capture.fix:null;
   rows.push({key:'report:'+r.id,id:r.id,messageId:m?.id,project,type:r.type||'observation',title:r.title||m?.text||r.id,at:r.at||m?.at,location:r.location||m?.place||'',level:r.level||'',trade:trade(r,m),by:r.by||m?.who||'',notes:r.notes||'',hasPhoto:!!m?.hasPhoto,photoName:r.photo?.name||'',gps:geo(anchor,f),rawFix:f});
 }
 for(const m of messages)if(m.hasPhoto&&!m.capture?.id){
   const f=validFix(m.fix)?m.fix:null;
   rows.push({key:'message:'+m.id,id:m.id,messageId:m.id,thread:m.thread,project,type:'message-photo',title:m.text||'Message photo',at:m.at,location:m.place||'',trade:trade(m,m),by:m.who||'',hasPhoto:true,photoName:'',gps:geo(anchor,f),rawFix:f});
 }
 return rows.sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))||a.key.localeCompare(b.key));
}
export function filter(rows,{from='',to='',type='',trade='',location='',photos=false,scope='all'}={}) {
 const needle=location.trim().toLocaleLowerCase();
 return rows.filter(r=>(!from||day(r.at)&&day(r.at)>=from)&&(!to||day(r.at)&&day(r.at)<=to)&&(!type||r.type===type)&&(!trade||(trade==='unknown'?!r.trade:r.trade===trade))&&(!needle||[r.location,r.level].some(s=>s.toLocaleLowerCase().includes(needle)))&&(!photos||r.hasPhoto||r.photoName)&&(scope==='all'||scope==='located'&&!!r.gps||scope==='unlocated'&&!r.gps));
}
