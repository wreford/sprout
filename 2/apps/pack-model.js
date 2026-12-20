// PACK works on the shared project record graph, not a fixture. This pure module
// is also usable by future combined views (SITE/PACK and ROUNDS/PACK).
export const LABELS = {rfis:'RFI',submittals:'Submittal',permits:'Permit',inventory:'Materials',packages:'Design package',requirements:'Requirement',issues:'Issue',commitments:'Commitment',wbs:'Work package'};
const ROUTES = {rfis:'rfi',submittals:'submittals',permits:'permits',inventory:'inventory',packages:'packages',requirements:'requirements',issues:'issues',commitments:'commitments',wbs:'wbs',activities:'schedule'};
export const sourceURL=(kind,id)=>ROUTES[kind] ? `${ROUTES[kind]}.html?show=${encodeURIComponent(id)}` : `atlas.html#rec=${encodeURIComponent(kind)}/${encodeURIComponent(id)}`;
const titleOf=r=>r.title||r.name||r.id;
const array=x=>Array.isArray(x)?x:[];
const dated=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x);
const min=xs=>xs.filter(dated).sort()[0]||'';
const max=xs=>xs.filter(dated).sort().at(-1)||'';
const unfinished=a=>a.pct===''||a.pct==null||Number(a.pct)<100;
const normalized=s=>String(s||'').toLowerCase();
export function packageRows(db, project, analysis) {
 const scoped=kind=>array(db[kind]).filter(r=>!r.project||r.project===project);
 const wbs=scoped('wbs'), acts=scoped('activities'), idx=new Map(wbs.map(r=>[r.id,r])), children=new Map();
 for(const r of wbs){if(!children.has(r.parent))children.set(r.parent,[]);children.get(r.parent).push(r.id)}
 const tree=id=>{const found=new Set(), stack=[id]; while(stack.length){const k=stack.pop();if(found.has(k))continue;found.add(k);stack.push(...(children.get(k)||[]))}return found};
 const ancestry=id=>{const a=[],seen=new Set([id]);let p=idx.get(id);while(p?.parent&&!seen.has(p.parent)){seen.add(p.parent);p=idx.get(p.parent);if(p)a.unshift(titleOf(p))}return a};
 const lookup=new Map(); for(const k of Object.keys(LABELS))for(const r of scoped(k))lookup.set(k+'|'+r.id,r);
 const touches=new Map(); for(const item of array(analysis?.open))touches.set(item.kind+'|'+item.id,item);
 const allOpen=array(analysis?.review);
 return wbs.filter(r=>(r.type==='IWP'||r.type==='CWP')&&r.project===project).map(r=>{
  const branch=tree(r.id), packageActs=acts.filter(a=>branch.has(a.wbs)), activityIds=new Set(packageActs.map(a=>a.id)), unfinishedActs=packageActs.filter(unfinished);
  const holds=[];
  for(const item of allOpen){
   const key=item.kind+'|'+item.id, linked=touches.get(key), hit=array(linked?.holds).filter(a=>activityIds.has(a));
   // Direct package references remain visible even with no activity assignment.
   // A reference to an activity already complete is not an open-work mapping.
   const direct=item.kind==='wbs'&&branch.has(item.id)||array(item.refs).some(id=>branch.has(id));
   if(!hit.length&&!direct)continue;
   const record=lookup.get(key)||{};
   const paths=hit.map(id=>({id,via:array(linked.by?.[linked.holds.indexOf(id)])}));
   holds.push({...item,title:titleOf(record)||item.id,status:record.status||'Not stated',
    owner:record.owner||record.to||record.raised||record.from||record.firm||record.vendor||'',
    activity:paths,direct,href:sourceURL(item.kind,item.id)});
  }
  holds.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.id.localeCompare(b.id));
  const stored=String(r.status||'Not stated'), complete=/^complete[d]?$/i.test(stored), ownHold=/^constrained$|^on hold$|^held$/i.test(stored);
  const known=holds.length>0||ownHold;
  const state=known?'hold':complete?'complete':!packageActs.length?'unmapped':'review';
  return {...r,stored,complete,state,holds,packageActs,unfinishedActs,start:min(packageActs.map(a=>a.start)),finish:max(packageActs.map(a=>a.finish)),ancestry:ancestry(r.id)};
 }).sort((a,b)=>Number(b.state==='hold')-Number(a.state==='hold')||(a.start||'9999').localeCompare(b.start||'9999')||String(a.name||a.id).localeCompare(String(b.name||b.id)));
}
export function filterRows(rows,{type='IWP',filter='all',q=''}={}) {
 const terms=normalized(q).trim().split(/\s+/).filter(Boolean);
 return rows.filter(r=>(type==='all'||r.type===type)&&(filter==='all'||r.state===filter)&&terms.every(t=>normalized([r.name,r.id,r.owner,r.discipline,r.stored,...r.ancestry,...r.holds.map(x=>x.title)].join(' ')).includes(t)));
}
export function stateLabel(r) {
 return r.state==='hold'?(r.complete?'Completed · hold flagged':'Known hold'):r.state==='complete'?'Stored complete':r.state==='unmapped'?'No activity link':'No mapped open holds';
}
