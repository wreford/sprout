// PACK's hold analysis uses the same canonical Sprout rules as PATH.
// The worker gets only scoped record data from the live 2.0 SQLite store.
import * as C from '../sprout/compile.js';
import {library,files} from '../sprout/rings.js';
import {fromRecord} from '../host/loop.js';
import {APPS} from '../demo/apps.js';
import {packageRows,withForecast} from './pack-model.js';
const FIELDS=Object.fromEntries(APPS.filter(a=>a.data&&a.fields).map(a=>[a.data,['id',...a.fields.map(f=>f.k)]]));
let runtime;
const readFile=async name=>{const r=await fetch(new URL('../sprout/'+name,import.meta.url));if(!r.ok)throw new Error('Rules unavailable: '+name);return r.text()};
export async function analyse(db, project, read=readFile){
 if(!runtime)runtime=(async()=>{
  const texts=Object.fromEntries(await Promise.all(files().map(async f=>[f,await read(f)])));
  const up=library(C,f=>texts[f]).up;
  const helpers=C.exec(C.load(`kinds : holding-kinds
items : [ks acts | open-items [ks, acts]]
review : [k r | if (holds-work [k, r]) [[id : r id, kind : k, date : needed-by [k, r], refs : (link-ids r) .. ((["wbs", "cwp", "pwp"] each [f | r get f else ""]) keep [i | i != ""])], none]]`,'pack'),up).cell;
  return {up,helpers,kinds:C.toJS(C.get(helpers,'kinds',up))};
 })().catch(e=>{runtime=null;throw e});
 const {up,helpers,kinds}=await runtime;
 const rows=k=>(db[k]||[]).filter(r=>!r.project||r.project===project), convert=(k,r)=>fromRecord(JSON.stringify(r),FIELDS[k]||[]);
 const fields=C.fields(Object.fromEntries([...kinds,'components'].map(k=>[k,C.list(rows(k).map(r=>convert(k,r)))])));
 const acts=C.list(rows('activities').map(r=>convert('activities',r)));
 const open=C.toJS(C.call(C.get(helpers,'items',up),C.list([fields,acts]),up));
 const check=C.get(helpers,'review',up), review=[];
 for(const k of kinds)for(const r of rows(k)){const v=C.toJS(C.call(check,C.list([k,convert(k,r)]),up));if(v&&typeof v.id==='string')review.push(v)}
 return packageRows(db,project,{open,review});
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=async({data})=>{try{let rows=await analyse(data.db,data.project);if(data.today&&rows.some(r=>r.packageActs.length)){try{const {calculate}=await import('./site-path-engine.js');const plan=await calculate(data.db,data.project,data.today);rows=withForecast(rows,plan)}catch(e){rows=withForecast(rows,null,e.message||'Schedule unavailable')}}self.postMessage({id:data.id,rows})}catch(e){self.postMessage({id:data.id,error:e.message})}};
