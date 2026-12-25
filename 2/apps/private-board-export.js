// Offline export helpers. Files are snapshots of private records selected by
// the owner. No service calls, no remote resources, no formulas in XLSX.
import {boardOf,swimOf,isComplete} from './personal-todo-model.js';
const utf8=s=>new TextEncoder().encode(s);
export const escapeXML=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const tabValue=x=>{let s=String(x??'').replace(/[\r\n\t]/g,' ');return /^[=+@-]/.test(s)?"'"+s:s};
export function boardRows(settings,tasks,boardId){
 const b=settings.boards.find(b=>b.id===boardId),rows=tasks.filter(t=>boardOf(t)===boardId&&!t.archived),extras=b.fields||[];
 return [['Card','Notes','List','Swimlane','Start','Due','End','Complete','Priority','Assignees','Labels','Parent card','Dependencies','Estimate hours','Minutes',...extras.map(f=>f.name)],...rows.map(t=>[t.title,t.notes,b.lists.find(x=>x.id===t.status)?.label, b.swimlanes.find(x=>x.id===swimOf(t))?.label,t.start,t.due,t.end,isComplete(t)?'Yes':'No',t.priority||'normal',(t.assignees||[]).join('; '),b.labels.filter(x=>t.labels?.includes(x.id)).map(x=>x.name).join('; '),tasks.find(x=>x.id===t.parent)?.title||'',(t.dependencies||[]).map(id=>tasks.find(x=>x.id===id)?.title||id).join('; '),t.estimate||0,t.minutes||0,...extras.map(f=>t.values?.[f.id]??'')])];
}
export function tsv(rows){return rows.map(r=>r.map(tabValue).join('\t')).join('\r\n')}
export function htmlReport(boardName,rows){
 return '<!doctype html><html lang="en"><meta charset="utf-8"><title>'+escapeXML(boardName)+'</title><style>body{font:14px system-ui,sans-serif;margin:24px;color:#222}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:5px;text-align:left;vertical-align:top;white-space:pre-wrap}th{background:#eee}@media print{body{margin:0}thead{display:table-header-group}}</style><h1>'+escapeXML(boardName)+'</h1><p>Private snapshot. No external content.</p><table><thead><tr>'+rows[0].map(x=>'<th>'+escapeXML(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+escapeXML(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></html>';
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0});
function crc32(a){let c=0xffffffff;for(const b of a)c=(c>>>8)^crcTable[(c^b)&255];return (c^0xffffffff)>>>0}
function buffer(n){const u=new Uint8Array(n),d=new DataView(u.buffer);return {u,u16:(o,v)=>d.setUint16(o,v,true),u32:(o,v)=>d.setUint32(o,v,true)}}
// ZIP STORE (no compression, no dependency), standard UTF-8 file paths, CRC32.
// Contents are generated only from app data. Avoid path traversal names.
export function zipStore(entries){
 if(entries.length>65535)throw Error('Too many export entries.');
 const parts=[],central=[];let offset=0,csize=0;
 for(const [path,bytes] of entries){
  if(!path||path.startsWith('/')||path.includes('\\')||path.split('/').some(p=>p==='..'||p==='.')||path.includes('\0'))throw Error('Invalid export path.');
  const name=utf8(path),data=typeof bytes==='string'?utf8(bytes):bytes;if(name.length>65535||data.length>0xffffffff||offset+data.length>0xffffffff)throw Error('Export exceeds ZIP32 limits.');const crc=crc32(data);
  const h=buffer(30);h.u32(0,0x04034b50);h.u16(4,20);h.u16(6,0x800);h.u32(14,crc);h.u32(18,data.length);h.u32(22,data.length);h.u16(26,name.length);
  parts.push(h.u,name,data);const c=buffer(46);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u32(16,crc);c.u32(20,data.length);c.u32(24,data.length);c.u16(28,name.length);c.u32(42,offset);central.push(c.u,name);csize+=46+name.length;offset+=30+name.length+data.length;
 }
 const end=buffer(22);end.u32(0,0x06054b50);end.u16(8,entries.length);end.u16(10,entries.length);end.u32(12,csize);end.u32(16,offset);return new Blob([...parts,...central,end.u],{type:'application/zip'})
}
const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
function col(n){let s='';for(let i=n+1;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s}
// Minimal standards-compatible spreadsheet using inline strings.
export function xlsx(rows){
 const sheet=xml+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>{const a=col(j)+(i+1);return typeof v==='number'&&Number.isFinite(v)?'<c r="'+a+'"><v>'+v+'</v></c>':'<c r="'+a+'" t="inlineStr"><is><t xml:space="preserve">'+escapeXML(v)+'</t></is></c>'}).join('')+'</row>').join('')+'</sheetData></worksheet>';
 return zipStore([
 ['[Content_Types].xml',xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
 ['_rels/.rels',xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
 ['xl/workbook.xml',xml+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="My tasks" sheetId="1" r:id="rId1"/></sheets></workbook>'],
 ['xl/_rels/workbook.xml.rels',xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
 ['xl/worksheets/sheet1.xml',sheet]])
}
export function opml(boardName,tasks){
 const children=new Map();const ids=new Set(tasks.map(t=>t.id));for(const t of tasks){const p=ids.has(t.parent)?t.parent:'';if(!children.has(p))children.set(p,[]);children.get(p).push(t)}
 const seen=new Set();function branch(t,level=0){if(level>1000||seen.has(t.id))throw Error('Invalid or too-deep task tree.');seen.add(t.id);return '<outline text="'+escapeXML(t.title)+'" _note="'+escapeXML(t.notes)+'" _status="'+(isComplete(t)?'complete':'open')+'">'+(children.get(t.id)||[]).map(x=>branch(x,level+1)).join('')+'</outline>'}
 return xml+'<opml version="2.0"><head><title>'+escapeXML(boardName)+'</title></head><body>'+(children.get('')||[]).map(x=>branch(x)).join('')+'</body></opml>'
}
const portableName=s=>String(s).replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').replace(/^\.+/,'').slice(0,120)||'file';
export function attachmentZip(backup){
 const entries=[['my-tasks.json',JSON.stringify(backup)]];
 for(const [i,t] of backup.tasks.entries())for(const [j,a] of (t.attachments||[]).entries()){
  const b64=a.data.slice(a.data.indexOf(',')+1),raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));entries.push(['attachments/card-'+(i+1)+'/file-'+(j+1)+'-'+portableName(a.name),raw]);
 }
 return zipStore(entries)
}
