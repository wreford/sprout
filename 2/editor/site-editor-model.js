// All operations are on local strings. No project-store, write APIs or runtime execution.
const enc=new TextEncoder();
export async function blobSHA(s){const bytes=enc.encode(s),head=enc.encode('blob '+bytes.length+'\0'),joined=new Uint8Array(head.length+bytes.length);joined.set(head);joined.set(bytes,head.length);return [...new Uint8Array(await crypto.subtle.digest('SHA-1',joined))].map(x=>x.toString(16).padStart(2,'0')).join('')}
export function sourceURL(path){return '/'+path.split('/').map(encodeURIComponent).join('/')}
export const editablePath=p=>typeof p==='string'&&p.length>0&&!p.startsWith('/')&&!p.split('/').some(x=>!x||x==='.'||x==='..'||x.startsWith('.'))&&!/[\x00-\x1f\\]/.test(p);
export function validateManifest(m){if(m?.version!==1||!/^[a-f0-9]{40}$/.test(m.base)||!Array.isArray(m.files))throw Error('Invalid source index.');const by=new Map();for(const f of m.files){if(!editablePath(f.path)||!/^[a-f0-9]{40}$/.test(f.sha)||!['100644','100755'].includes(f.mode)||by.has(f.path))throw Error('Invalid source index entry.');by.set(f.path,f)}return by}
export function normalizeText(s){return s.replace(/\r\n/g,'\n')}
export function lineEnding(s){if(!s.includes('\r'))return 'lf';if(s.replace(/\r\n/g,'').includes('\r')||s.replace(/\r\n/g,'').includes('\n'))return 'mixed';return 'crlf'}
export function restoreText(s,eol){return eol==='crlf'?normalizeText(s).replace(/\n/g,'\r\n'):s}
const lines=s=>s.match(/[^\n]*\n|[^\n]+$/g)||[];
// Compact diff using common boundaries plus patience anchors (unique unchanged
// lines in increasing order). Huge ambiguous blocks become a valid replacement,
// not an unbounded quadratic operation. No newline terminators are invented.
export function lineDiff(before,after){const a=lines(before),b=lines(after),out=[];const put=(k,v)=>out.push({k,v});
 function range(al,ar,bl,br,depth=0){while(al<ar&&bl<br&&a[al]===b[bl]){put(' ',a[al++]);bl++}let tail=0;while(al<ar-tail&&bl<br-tail&&a[ar-tail-1]===b[br-tail-1])tail++;ar-=tail;br-=tail;
 const na=ar-al,nb=br-bl;let anchors=[];
 if(na&&nb&&depth<30){const am=new Map(),bm=new Map();for(let i=al;i<ar;i++)am.set(a[i],am.has(a[i])?-1:i);for(let j=bl;j<br;j++)bm.set(b[j],bm.has(b[j])?-1:j);const pairs=[];for(let i=al;i<ar;i++){const j=bm.get(a[i]);if(am.get(a[i])===i&&j>=0)pairs.push([i,j])}const ends=[],prev=[];for(let i=0;i<pairs.length;i++){let lo=0,hi=ends.length;while(lo<hi){const m=(lo+hi)>>1;if(pairs[ends[m]][1]<pairs[i][1])lo=m+1;else hi=m}prev[i]=lo?ends[lo-1]:-1;ends[lo]=i}for(let i=ends.at(-1);i!==undefined&&i>=0;i=prev[i])anchors.push(pairs[i]);anchors.reverse();}
 if(anchors.length){for(const [i,j] of anchors){range(al,i,bl,j,depth+1);put(' ',a[i]);al=i+1;bl=j+1}range(al,ar,bl,br,depth+1)}else{for(let i=al;i<ar;i++)put('-',a[i]);for(let j=bl;j<br;j++)put('+',b[j])}
 for(let i=ar;i<ar+tail;i++)put(' ',a[i]);}
 range(0,a.length,0,b.length);return out}
function gitPath(prefix,path){const p=prefix+path;if(/^[\x21-\x7e]+$/.test(p)&&!/["\\]/.test(p))return p;return '"'+[...enc.encode(p)].map(c=>c===34?'\\"':c===92?'\\\\':c>=32&&c<127?String.fromCharCode(c):'\\'+c.toString(8).padStart(3,'0')).join('')+'"'}
const emit=row=>row.k+row.v+(row.v.endsWith('\n')?'':'\n\\ No newline at end of file\n');
export function hunks(before,after,context=3){const diff=lineDiff(before,after),groups=[];let last=-1;for(let i=0;i<diff.length;i++){if(diff[i].k===' ')continue;const start=Math.max(0,i-context),end=Math.min(diff.length,i+context+1);if(last>=0&&start<=groups[last][1])groups[last][1]=end;else{groups.push([start,end]);last++}}const positions=[[1,1]];for(const x of diff){const [a,b]=positions.at(-1);positions.push([a+(x.k!=='+'?1:0),b+(x.k!=='-'?1:0)])}return groups.map(([l,r])=>{const [a,b]=positions[l],[c,d]=positions[r],na=c-a,nb=d-b;return '@@ -'+(na?a:a-1)+','+na+' +'+(nb?b:b-1)+','+nb+' @@\n'+diff.slice(l,r).map(emit).join('')}).join('')}
export async function patchFor(drafts){const changed=drafts.filter(d=>d.before!==d.after).sort((a,b)=>a.file.path.localeCompare(b.file.path));if(!changed.length)return '';const base=new Set(changed.map(d=>d.base));if(base.size!==1)throw Error('Different source revisions: export each base separately.');let patch='# TaskIAP source patch\n# Base commit: '+changed[0].base+'\n# Local draft only; review before integrating.\n';for(const d of changed){const old=await blobSHA(d.before);if(old!==d.file.sha)throw Error('Stored source does not match blob: '+d.file.path);const next=await blobSHA(d.after),a=gitPath('a/',d.file.path),b=gitPath('b/',d.file.path);patch+='diff --git '+a+' '+b+'\nindex '+old+'..'+next+' '+d.file.mode+'\n--- '+a+'\n+++ '+b+'\n'+hunks(d.before,d.after)}return patch}
