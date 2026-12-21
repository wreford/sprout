// Dedicated disposable worker, no store/host imports or project access. Only projected input cells.
import * as C from '../sprout/compile.js';
import {library,files} from '../sprout/rings.js';
import {MAX_RECORDS,MAX_CODE} from './app-creator-model.js';
const texts=Promise.all(files().map(async f=>[f,await fetch(new URL('../sprout/'+f,import.meta.url)).then(r=>{if(!r.ok)throw Error('Sprout ring unavailable: '+f);return r.text()})])).then(Object.fromEntries);
C.hooks.effect=()=>{throw Error('Project effects are not available in App Creator.')};
C.hooks.log=()=>{};
self.onmessage=async({data})=>{
 try{
  if(typeof data.source!=='string'||data.source.length>MAX_CODE||!Array.isArray(data.records)||data.records.length>MAX_RECORDS)throw Error('App exceeds the local preview limit.');
  const t=performance.now(),rings=await texts,{up}=library(C,f=>rings[f]);
  const page=C.exec(C.load(data.source,'app-creator.sp'),up);
  if(page.errors?.length)throw Error(page.errors.map(e=>e.message||String(e)).join('; '));
  const fn=C.get(page.cell,'app',up);if(!fn)throw Error('Define app : [records | ...] to return the view.');
  const result=C.toJS(C.call(fn,C.fromJS(data.records),up));
  if(!result||Array.isArray(result)||typeof result!=='object')throw Error('App must return a view cell.');
  if(JSON.stringify(result).length>1000000)throw Error('Preview output is too large. Limit your rows.');
  self.postMessage({result,ms:Math.round(performance.now()-t)});
 }catch(e){self.postMessage({error:e.message||String(e)})}
};
