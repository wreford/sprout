// Strict round-trip planning inputs. This CSV is a TaskIAP exchange format,
// not an XER or an assertion of Primavera interoperability.
import {csvRows} from '../host/csv.js';
import {editable,changed,validate,relationFields,parseIds} from './schedule-studio-model.js';
const HEAD=['id','project','name','start','finish','pct','actualStart','actualFinish','remainingDays','progressMode','crew','size','owner','wbs','budgetCost','actualCost','notBefore','finishBy',...Object.values(relationFields),'lag'];
const keys=HEAD.slice(2),legacyHead=HEAD.filter(k=>!['remainingDays','progressMode'].includes(k));
export function exportSchedule(records,drafts=new Map()){
 return csvRows([HEAD,...records.map(a=>{const d=drafts.get(a.id)||editable(a);return [a.id,a.project,...keys.map(k=>k==='lag'?JSON.stringify(d.lag||{}):Object.values(relationFields).includes(k)?(d[k]||[]).join(', '):d[k])];})],true)+'\r\n';
}
export function parseCSV(raw){
 raw=String(raw).replace(/^\uFEFF/,'');if(raw.length>5_000_000)throw Error('CSV exceeds the 5 MB planning input limit.');
 const rows=[];let row=[],field='',quoted=false,closed=false;
 const push=()=>{row.push(field);field='';closed=false},line=()=>{push();rows.push(row);row=[]};
 for(let i=0;i<raw.length;i++){
  const c=raw[i];if(quoted){if(c==='"'){if(raw[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
  if(c==='"'&&!field&&!closed){quoted=true;continue}
  if(c===','){push();continue}
  if(c==='\r'||c==='\n'){if(c==='\r'&&raw[i+1]==='\n')i++;line();continue}
  if(closed||c==='"')throw Error('Malformed CSV quoting at character '+i);
  field+=c;
 }
 if(quoted)throw Error('Unclosed CSV quote.');if(field||row.length||closed)line();
 return rows.filter(r=>r.length!==1||r[0]!=='');
}
const unprotect=s=>/^'(?:[\t\r\n]|[\x00-\x20]*[=+\-@])/.test(s)?s.slice(1):s;
export function importSchedule(text,records,project,date){
 const rows=parseCSV(text);const header=rows.shift();
 if(!header||![HEAD,legacyHead].some(v=>header.length===v.length&&v.every((k,i)=>header[i]===k)))throw Error('Use the TaskIAP schedule editing CSV header from Export inputs.');
 const by=new Map(records.map(a=>[a.id,a])),drafts=new Map(),seen=new Set();
 for(const cols of rows){
  if(cols.length!==header.length)throw Error('Wrong column count in row '+(seen.size+2)+'.');
  const v=Object.fromEntries(header.map((k,i)=>[k,unprotect(cols[i])])),a=by.get(v.id);
  if(!a||v.project!==project||seen.has(v.id))throw Error('Unknown, duplicate or different-project activity: '+v.id);seen.add(v.id);
  const d=editable(a);for(const key of header.slice(2)){
   const x=v[key];
   if(key==='lag'){let l;try{l=JSON.parse(x||'{}')}catch{throw Error(v.id+': invalid lag JSON.')}if(!l||typeof l!=='object'||Array.isArray(l))throw Error(v.id+': lag must map predecessor IDs to working days.');d.lag=l}
   else if(Object.values(relationFields).includes(key))d[key]=parseIds(x);
   else if(['pct','size','budgetCost','actualCost','remainingDays'].includes(key)){if(x!==''&&!Number.isFinite(Number(x)))throw Error(v.id+': invalid '+key);d[key]=x===''?'':Number(x);}
   else d[key]=x;
  }
  if(changed(a,d))drafts.set(a.id,d);
 }
 const check=validate(records,drafts,date);if(check.errors.length)throw Error(check.errors.join('\n'));
 return drafts;
}
