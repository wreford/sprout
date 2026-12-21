// Exact record editing; no second schema or persistence layer.
import {activeWorkspace} from "../host/project-workspace.js";
export const protectedFields=new Set(['id','log']);
const unsafe=new Set(['__proto__','prototype','constructor']);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export const fieldType=v=>v===null?'null':Array.isArray(v)?'array':typeof v;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function assertValue(value,depth=0){
 if(depth>80)throw Error('Field nesting exceeds 80 levels.');
 if(typeof value==='number'&&!Number.isFinite(value))throw Error('Use a finite number.');
 if(typeof value==='object'&&value!==null)for(const [k,v] of Object.entries(value)){
  if(!Array.isArray(value)&&unsafe.has(k))throw Error('Reserved object key: '+k);
  assertValue(v,depth+1);
 }
 if(!['null','array','object','string','boolean','number'].includes(fieldType(value)))throw Error('Use a JSON value.');
 return value;
}
export const readValue=(type,text)=>{
 if(type==='string')return String(text);
 if(type==='null')return null;
 if(type==='boolean'){if(text==='true'||text===true)return true;if(text==='false'||text===false)return false;throw Error('Choose true or false.')}
 const value=JSON.parse(text);
 if(fieldType(value)!==type)throw Error('Expected a '+type+' value.');
 return assertValue(value);
};
export function equal(a,b){
 if(a===b)return true;
 if(fieldType(a)!==fieldType(b)||a===null||b===null||typeof a!=='object')return false;
 const ks=Object.keys(a);return ks.length===Object.keys(b).length&&ks.every(k=>own(b,k)&&equal(a[k],b[k]));
}
export function changes(base,draft){
 return [...new Set([...Object.keys(base),...Object.keys(draft)])].filter(k=>!own(base,k)||!own(draft,k)||!equal(base[k],draft[k]))
 .map(field=>({field,before:base[field],after:draft[field],op:!own(base,field)?'add':!own(draft,field)?'remove':'change'}));
}
export function checkedDraft(base,draft){
 if(!plain(draft)||!plain(base))throw Error('A record must be a JSON object.');
 if(typeof base.id!=='string'||!base.id||draft.id!==base.id)throw Error('Record identity cannot change.');
 if(own(base,'log')!==own(draft,'log')||!equal(base.log,draft.log))throw Error('History cannot be rewritten.');
 for(const c of changes(base,draft)){
  if(protectedFields.has(c.field)||unsafe.has(c.field)||!c.field.trim()||/[\u0000-\u001f]/.test(c.field))throw Error('Reserved field name: '+c.field);
  if(c.op!=='remove')assertValue(c.after);
 }
 return draft;
}
export function editField(record,key,value,remove=false){
 if(protectedFields.has(key)||unsafe.has(key)||!key.trim()||/[\u0000-\u001f]/.test(key))throw Error('Protected or invalid field name.');
 const next={...record};if(remove)delete next[key];else next[key]=assertValue(value);return next;
}
export const splitLinks=v=>Array.isArray(v)?v.filter(x=>typeof x==='string').map(x=>x.trim()).filter(Boolean):typeof v==='string'?v.split(',').map(x=>x.trim()).filter(Boolean):[];
export function externalURL(v){
 if(typeof v!=='string'||/\s/.test(v))return '';
 try{const u=new URL(v);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function appendLink(record,id){
 id=String(id).trim();if(!id||id===record.id)throw Error('Choose another record or an HTTPS URL.');
 if(!externalURL(id)&&/[:/\s,]/.test(id))throw Error('Use a record ID or HTTPS URL.');
 if(splitLinks(record.links).includes(id))throw Error('This link is already present.');
 if(!Array.isArray(record.links)&&id.includes(','))throw Error('This text link contains a comma. Use a URL without a literal comma.');
 if(record.links!=null&&typeof record.links!=='string'&&!Array.isArray(record.links))throw Error('Links use a nonstandard type; edit it explicitly first.');
 const links=Array.isArray(record.links)?[...record.links,id]:[...splitLinks(record.links),id].join(', ');
 return editField(record,'links',links);
}
export function removeLink(record,id){
 const links=Array.isArray(record.links)?record.links.filter(v=>typeof v!=='string'||v.trim()!==id):splitLinks(record.links).filter(x=>x!==id).join(', ');
 return editField(record,'links',links);
}
// Explicit context survives opening a new tab, including shared records.
export const recordHref=(kind,id,workspace=activeWorkspace())=>'core-record.html?'+new URLSearchParams({kind,id,workspace});
// Bound parameter batches avoid SQLite limits without truncating real links.
export async function resolveLinkTargets(query,links){
 const ids=[...new Set(links.filter(x=>!externalURL(x)))],map=new Map();
 for(let i=0;i<ids.length;i+=250){
  const batch=ids.slice(i,i+250);
  const result=await query("select kind,id,coalesce(json_extract(data,'$.title'),json_extract(data,'$.name'),json_extract(data,'$.summary'),id) title from records where kind<>'meta' and id in ("+batch.map(()=>'?').join(',')+")",batch);
  for(const r of result){if(map.has(r.id))map.set(r.id,null);else map.set(r.id,r)}
 }
 return map;
}
