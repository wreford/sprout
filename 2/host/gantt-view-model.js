// View-only schedule projection. The caller's source rows, CPM dates and IDs
// are never modified; only the displayed order, filters and group headings change.
export const day = iso => typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? Date.parse(iso+'T00:00:00Z')/864e5 : NaN;
export const isoDate = d => new Date(d*864e5).toISOString().slice(0,10);
export function statusOf(r) {
  if (Number(r.pct) >= 100) return 'done';
  if (r.started||Number(r.pct)>0) return 'underway';
  return 'not-started';
}
export function matchStatus(r,s,today){
  if(s==='critical')return !!r.critical&&statusOf(r)!=='done';
  if(s==='late')return r.variance>0;
  if(s==='milestones')return !!r.milestone;
  if(s==='ahead')return statusOf(r)!=='done'&&day(r.start)<=day(today)+21&&day(r.finish)>=day(today);
  return !s||s==='all'||s===statusOf(r);
}
const crewName=r=>String(r.crew||'').trim()||'Unassigned crew / milestone';
// Walk exact copied WBS ancestor records, not text prefixes or fabricated groupings.
export function scopeOf(r,nodes){
  const seen=new Set(),path=[];let key=r.wbs;
  for(let depth=0;key&&depth<64;depth++){if(seen.has(key))break;seen.add(key);const n=nodes.get(key);if(!n)break;path.push(n);key=n.parent;if(n.type==='Project'||n.id===r.project)break}
  const root=path.at(-1),area=root&&(root.type==='Project'||root.id===r.project)?path.at(-2)||root:root;
  return area?{key:area.id,name:area.name||area.id,path:path.map(n=>n.name||n.id)}:{key:'__unassigned__',name:'Unassigned scope',path:[]};
}
export function projectRows(rows, view={}, today='', scopeNodes=[]){
  const source=rows.filter(r=>!r.group), query=String(view.query||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const crews=[...new Set(source.map(crewName))].sort((a,b)=>a.localeCompare(b)),nodes=new Map(scopeNodes.map(n=>[n.id,n]));
  const scope=new Map(source.map(r=>[r.id,scopeOf(r,nodes)])),areas=[...new Map([...scope.values()].map(a=>[a.key,a])).values()].sort((a,b)=>a.name.localeCompare(b.name));
  const chosen=source.filter(r=>matchStatus(r,view.status,today)&&(!view.crew||view.crew===crewName(r))&&(!view.area||view.area===scope.get(r.id)?.key)&&query.every(q=>[r.name,r.id,r.crew,r.wbs,r.constraint,...(scope.get(r.id)?.path||[])].some(x=>String(x||'').toLowerCase().includes(q))));
  const collapsed=new Set(view.collapsed||[]);let visible=chosen, groups=[];
  if(view.group==='crew'||view.group==='area'){
    const by=new Map();for(const r of chosen){const a=scope.get(r.id),name=view.group==='crew'?crewName(r):a.name,k=view.group==='crew'?'crew:'+name:'area:'+a.key;if(!by.has(k))by.set(k,{name,rs:[]});by.get(k).rs.push(r)}
    visible=[];for(const [key,{name,rs}] of [...by].sort(([,a],[,b])=>a.name.localeCompare(b.name))){const group={id:'__gantt_group__'+encodeURIComponent(key),group:true,name,groupKey:key,count:rs.length,collapsed:collapsed.has(key)};groups.push(group);visible.push(group);if(!group.collapsed)visible.push(...rs)}
  }
  return {source,chosen,rows:visible,groups,crews,areas};
}
export function dateBounds(rows,today){
  const d=day(today);let first=Number.isFinite(d)?d:0,last=first+21;
  for(const r of rows){if(r.group)continue;for(const x of [r.start,r.finish,r.bstart,r.bfinish,r['late-finish'],r.p80,...(r.marks||[]).map(m=>m[0])]){const n=day(x);if(Number.isFinite(n)){first=Math.min(first,n);last=Math.max(last,n)}}}
  return {first,last};
}
export function scaleTicks(ppd){
  if(ppd<.45)return {months:12,day:false,week:false};
  if(ppd<1.8)return {months:3,day:false,week:false};
  if(ppd<9)return {months:1,day:false,week:false};
  return {months:1,day:ppd>=25,week:ppd<25};
}
export const fitPpd=(width,days)=>Math.max(0.025,Math.min(34,Math.max(40,width)/Math.max(1,days)));
