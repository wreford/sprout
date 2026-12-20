// Ontario legislation is reference material, not a project compliance finding.
// Stable source IDs and snapshot dates stay on each tracked project requirement.
export const CACHE=new Map();
export const MANIFEST_URL=new URL('../demo/ontario-law/manifest.json',import.meta.url).href;
export const sectionKey=(law,section)=>String(law.id)+':'+String(section.id);
export const sourceLink=(law,section)=>'trace-legal.html?'+new URLSearchParams({law:law.id,section:section.id});
export const sectionNumber=(law,s)=>String(s.number??String(s.id).replace(new RegExp('^'+law.id+'[-:]'),'')).trim();
export const sourceCitation=(law,section)=>law.citation+' · '+(/^(?:schedule|table|part)/i.test(sectionNumber(law,section))?sectionNumber(law,section):'s. '+sectionNumber(law,section));
export const recordId=(law,section,project)=>'requirement-law-'+[project,law.id,section.id].map(v=>encodeURIComponent(String(v)).replace(/%/g,'_')).join('-');
export function requirementFor(law,section,project){
 const title=section.heading&&section.heading!==section.id?section.heading:'Review provision '+section.id;
 return {id:recordId(law,section,project),project,title:law.title+' · '+sectionNumber(law,section)+' · '+title,
 source:sourceCitation(law,section),need:"Assess whether the cited provision applies to this project; identify the accountable person and verification basis.",
 have:"Applicability and verification not assessed. Consult the linked official current law before relying on this reference.",
 status:"Open",owner:"",verify:"",links:"",from:"",
 legalLaw:law.id,legalSection:String(section.id),legalSnapshot:law.consolidation||law.asOf||"Edition not verified",
 legalSourceKind:law.sourceKind||"Dated unofficial extract",legalOfficialUrl:law.url,legalReference:sourceLink(law,section)+'&project='+encodeURIComponent(project),
 legalApplicability:"Unassessed",legalBasis:"",legalTextHash:section.sha256||section.hash||law.sourceTextSha256||law.hash||""};
}
export function sectionText(s){return String(s?.text||'')}
export function matchSection(law,s,query){
 const q=String(query||'').trim().toLocaleLowerCase('en-CA');if(!q)return true;
 const hay=([law.title,law.citation,s.id,s.heading,s.text].join(' ')).toLocaleLowerCase('en-CA');
 return q.split(/\s+/).every(word=>hay.includes(word))
}
export function previewText(text,query='',n=140){
 text=String(text||'').replace(/\s+/g,' ').trim();const q=String(query).trim().split(/\s+/)[0]?.toLowerCase()||'';
 const i=q?text.toLowerCase().indexOf(q):0,start=i>n*.65?Math.max(0,i-45):0;
 return (start?'…':'')+text.slice(start,start+n)+(text.length>start+n?'…':'')
}
export async function loadManifest(fetcher=fetch){const r=await fetcher(MANIFEST_URL);if(!r.ok)throw Error('Legislation inventory unavailable');return r.json()}
export async function loadLaw(meta,fetcher=fetch){
 if(!meta?.file)return null;
 if(CACHE.has(meta.id))return CACHE.get(meta.id);
 const load=(async()=>{const path=new URL(meta.file,MANIFEST_URL);if(path.origin!==new URL(MANIFEST_URL).origin)throw Error('External law content is not bundled');const r=await fetcher(path.href);if(!r.ok)throw Error('Law snapshot unavailable');let bytes=new Uint8Array(await r.arrayBuffer());
 // Law documents are independent compressed assets. No legal corpus is loaded
 // on ordinary project startup; this also works when the host has decoded HTTP gzip.
 if(bytes[0]===31&&bytes[1]===139){if(typeof DecompressionStream!=='function')throw Error('This browser cannot unpack the local snapshot; open official e-Laws.');bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
 if(meta.contentSha256&&globalThis.crypto?.subtle){const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==meta.contentSha256)throw Error('Law snapshot integrity check failed')}
 const law=JSON.parse(new TextDecoder().decode(bytes));if(law.id!==meta.id||!Array.isArray(law.sections)||law.sections.length!==meta.sectionCount)throw Error('Invalid law snapshot');return {...meta,...law};})();
 CACHE.set(meta.id,load);try{return await load}catch(e){CACHE.delete(meta.id);throw e}
}
