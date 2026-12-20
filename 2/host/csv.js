// Spreadsheet-safe output, shared by CORE, PATH, SCOPE and SITE.
export function csvCell(v,quoteAll=false) {
  let s=v==null?'':typeof v==='object'?JSON.stringify(v):String(v);
  if(typeof v!=='number'&&/^(?:[\t\r\n]|[\x00-\x20]*[=+\-@])/.test(s))s="'"+s;
  return quoteAll||/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
}
export const csvRows=(rows,quoteAll=false)=>rows.map(r=>r.map(v=>csvCell(v,quoteAll)).join(',')).join('\r\n');
