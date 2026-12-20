import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadManifest,loadLaw,requirementFor,recordId,matchSection,sourceCitation} from './trace-legal-model.js';
const fetcher=async url=>new Response(await fs.readFile(new URL(url)),{status:200});
const manifest=await loadManifest(fetcher);
assert.equal(manifest.docs.length,51);
assert.equal(manifest.docs.reduce((n,x)=>n+x.sectionCount,0),2085);
assert.equal(manifest.docs.filter(x=>x.file).length,50);
const ids=new Set();
for(const m of manifest.docs){
 assert.match(m.url,/^https:\/\/www\.ontario\.ca\/laws\/(statute|regulation)\//);
 assert(!m.verifiedCurrent,'no independently verified current full text claim');
 if(!m.file){assert(m.future);continue}
 const law=await loadLaw(m,fetcher);assert.equal(law.sections.length,m.sectionCount);
 assert.equal(createHash('sha256').update(law.sourceText).digest('hex'),law.sourceTextSha256||law.source.sourceTextSha256);
 for(const s of law.sections){const k=law.id+':'+s.id;assert(!ids.has(k));ids.add(k);assert(s.text.trim());if(s.sha256)assert.equal(createHash('sha256').update(s.text).digest('hex'),s.sha256);const r=requirementFor(law,s,'harbour-island');assert.equal(r.status,'Open');assert.equal(r.legalApplicability,'Unassessed');assert.equal(r.id,recordId(law,s,'harbour-island'));assert(r.legalReference.includes('law='));assert.equal(r.owner,'');}
}
const ohsa=manifest.docs.find(x=>x.id==='90o01'),esa=manifest.docs.find(x=>x.id==='00e41');assert(ohsa.outdated&&ohsa.currentConsolidation==='2026-12-10');
const a=await loadLaw(esa,fetcher);assert.match(sourceCitation(a,a.sections[0]),/s\. 1$/);assert(a.sections.some(s=>matchSection(a,s,'overtime')));
console.log('51 source instruments, 50 downloaded unofficial snapshots, 2,085 provisions, full captured-source integrity and unassessed requirement creation passed.');
