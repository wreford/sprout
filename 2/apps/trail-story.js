// The diary is a projection of canonical records, not a separate scripted
// timeline. Stable chronological ordering keeps same-day notes in entry order.
import {dateISO,linked} from './trail-workflow.js';
export function diaryEntries(db){
 return (db['field-reports']||[]).map((r,position)=>({r,position,day:String(r.at||'').slice(0,10)})).sort((a,b)=>(dateISO(a.day)?a.day:'9999-99-99').localeCompare(dateISO(b.day)?b.day:'9999-99-99')||a.position-b.position).map(x=>x.r);
}
const LABELS={activities:'Task',requirements:'Check',actions:'Action',inventory:'Material','field-reports':'Diary',wbs:'Package'};
// Only explicit IDs or exact selected model relationships. An old diary row
// may reference just a model element; that component still points to its task.
export function storyLinks(db,kind,id){
 const source=(db[kind]||[]).find(r=>r.id===id);if(!source)return [];
 const refs=new Set(linked(source)),found=[],seen=new Set([id]);
 if(kind==='field-reports')for(const a of source.about||[]){const e=(db['model-elements']||[]).find(e=>e.id===a.element&&e.model===a.model);const c=(db.components||[]).find(c=>c.id===e?.component);if(c?.activity){refs.add(c.activity);for(const check of db.requirements||[])if(linked(check).includes(c.activity))refs.add(check.id)}}
 for(const [k,label] of Object.entries(LABELS))for(const r of db[k]||[]){if(seen.has(r.id))continue;if(refs.has(r.id)||linked(r).includes(id)){seen.add(r.id);found.push({kind:k,id:r.id,label,title:r.title||r.name||r.id})}}
 return found;
}
