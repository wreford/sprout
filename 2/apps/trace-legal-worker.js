import {loadLaw,matchSection,sectionKey,sectionNumber,previewText} from './trace-legal-model.js';
let token=0;
self.onmessage=async({data})=>{
 const {docs,query,request}=data||{};const mine=++token,results=[];let checked=0,failed=0;
 if(!Array.isArray(docs))return;
 for(let i=0;i<docs.length;i+=4){
  const batch=docs.slice(i,i+4);
  await Promise.all(batch.map(async meta=>{
   try{const law=await loadLaw(meta);if(law)for(const s of law.sections)if(matchSection(law,s,query))results.push({law:meta.id,id:String(s.id),number:sectionNumber(law,s),heading:s.heading||'Section '+sectionNumber(law,s),preview:previewText(s.text,query),key:sectionKey(law,s)});}
   catch{failed++}checked++;
  }));
  if(mine!==token)return;
  self.postMessage({request,checked,total:docs.length,failed,done:i+4>=docs.length,results:i+4>=docs.length?results.sort((a,b)=>a.law.localeCompare(b.law)||a.id.localeCompare(b.id,'en',{numeric:true})):[]});
 }
 if(!docs.length)self.postMessage({request,checked:0,total:0,failed:0,done:true,results:[]});
};
