// An immutable, read-only projection of existing Harbour Island records. Crew labels are
// schedule categories, not invented people, trade certifications or actual crew availability.
export const KINDS=['activities','fleet','inventory','positions','contacts','orgs','sops'];
export const SNAPSHOT_SQL="select kind,id,data from records where kind in ('activities','fleet','inventory','positions') and json_extract(data,'$.project')=? union all select kind,id,data from records where kind in ('orgs','contacts','sops') and json_extract(data,'$.project') is null union all select w.kind,w.id,w.data from records w where w.kind='wbs' and w.id in (select json_extract(data,'$.wbs') from records where kind='activities' and json_extract(data,'$.project')=?)";
// Do not infer that unscoped legacy records belong to Harbour Island. A local
// snapshot with any explicit resource rows stays local; absent project data can
// be explored in a separately labelled fixture without modifying the database.
export function fixtureRows(seed,projectId){
 const scoped=new Set(['activities','fleet','inventory','positions']);
 const wbs=new Set(seed.filter(([k,,r])=>k==='activities'&&r.project===projectId).map(([, ,r])=>r.wbs));
 return seed.filter(([k,id,r])=>scoped.has(k)&&r.project===projectId||['contacts','orgs','sops'].includes(k)&&r.project==null||k==='wbs'&&wbs.has(id)).map(([kind,id,data])=>({kind,id,data}));
}
export function hasLocalResources(snapshot){
 return !!(snapshot.activities.length||snapshot.fleet.length||snapshot.inventory.length||snapshot.roles.length);
}
export function initialSource(snapshot){return hasLocalResources(snapshot)?'local':'fixture'}
export const groups = [
 ['Site orientation & emergency arrangements',()=>true,[]],
 ['Working at heights / fall protection',c=>/concrete|glaziers|finishing|building|riggers|solar/.test(c),[]],
 ['Lifting & rigging awareness',c=>/marine|concrete|riggers|piling|mechanical/.test(c),['procedure-03']],
 ['Confined space entry awareness',c=>/tunnel|pipefitters|mechanical|commissioning/.test(c),[]],
 ['Electrical hazard awareness',c=>/electricians|solar|commissioning/.test(c),['procedure-04']],
 ['Waterfront / marine site orientation',c=>/marine|dredging/.test(c),[]],
 ['Ground disturbance / excavation awareness',c=>/earthworks|piling|civil|survey/.test(c),[]],
 ['Inspection and test plan briefing',c=>/survey|concrete|commissioning|mechanical/.test(c),['procedure-08']]
];
const lower=s=>String(s??'').trim().toLowerCase(),num=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
export function project(rows){
 const data=new Map();
 for(const r of rows){const d=typeof r.data==='string'?JSON.parse(r.data):r.data;const bucket=data.get(r.kind)||new Map();bucket.set(r.id,Object.freeze({...d,id:r.id}));data.set(r.kind,bucket)}
 const read=k=>data.get(k)||new Map(), all=k=>[...read(k).values()];
 const crews=new Map();
 const activities=all('activities').map(a=>{
  const key=lower(a.crew),w=read('wbs').get(a.wbs),row=Object.freeze({...a,crewKey:key,area:w?.name||a.wbs||'Unassigned',size:num(a.size)});
  if(key){const old=crews.get(key)||{key,label:String(a.crew),activities:[]};old.activities.push(row);crews.set(key,old)}return row
 });
 const trades=[...crews.values()].sort((a,b)=>a.label.localeCompare(b.label)).map(x=>Object.freeze({...x,activities:Object.freeze(x.activities)}));
 const fleet=all('fleet').map(r=>Object.freeze({...r,organization:read('orgs').get(r.owner)?.name||r.owner||'Unassigned'}));
 const roles=all('positions').map(r=>Object.freeze({...r,person:read('contacts').get(r['held-by'])?.name||'',organization:read('orgs').get(read('contacts').get(r['held-by'])?.org)?.name||''}));
 const topics=groups.map(([title,matches,refs],index)=>Object.freeze({id:index,title,tradeKeys:Object.freeze(trades.filter(t=>matches(t.key)).map(t=>t.key)),sources:Object.freeze(refs.map(id=>read('sops').get(id)).filter(Boolean))}));
 return Object.freeze({activities:Object.freeze(activities),trades:Object.freeze(trades),fleet:Object.freeze(fleet),inventory:Object.freeze(all('inventory')),roles:Object.freeze(roles),topics:Object.freeze(topics)})
}
export const inWindow=(a,day,end=day)=>typeof a.start==='string'&&typeof a.finish==='string'&&a.start<=end&&a.finish>=day;
export function addDays(day,n){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function demand(activities,day,end=day){const a=activities.filter(x=>inWindow(x,day,end));return {count:a.length,people:a.reduce((s,x)=>s+(x.size??0),0),unknown:a.filter(x=>x.size===null||!x.crewKey).length}}
export function weeks(day,n=8){return Array.from({length:n},(_,i)=>[addDays(day,i*7),addDays(day,i*7+6)])}
export function weeklyPeak(activities,week){let peak=0;for(let i=0;i<7;i++)peak=Math.max(peak,demand(activities,addDays(week[0],i)).people);return peak}
