// Local scenario definitions only. No official project records are written.
export const LIMIT=12, MAX_CHANGES=30;
const DAY=/^\d{4}-\d{2}-\d{2}$/;
export function validDate(v){if(typeof v!=='string'||!DAY.test(v))return false;const d=new Date(v+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v}
export function weekday(v){if(!validDate(v))throw Error('Choose a valid date.');const d=new Date(v+'T00:00:00Z');if(d.getUTCDay()===6)d.setUTCDate(d.getUTCDate()+2);if(d.getUTCDay()===0)d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
export function change(raw,activities,project){
 if(!raw||!['days','start'].includes(raw.what)||typeof raw.act!=='string')throw Error('Only native PATH duration and start changes are supported.');
 const a=activities.find(x=>x.id===raw.act&&x.project===project);if(!a)throw Error('Activity is missing from this project: '+raw.act);
 const pct=Number(a.pct)||0;
 if(raw.what==='days'){
  if(pct>=100||(a.start===a.finish&&!a.crew))throw Error('Completed activities and milestones cannot have their duration changed.');
  if(!Number.isInteger(raw.n)||raw.n<1||raw.n>3650)throw Error('Working days must be a whole number from 1 to 3650.');
  return {what:'days',act:a.id,n:raw.n};
 }
 if(pct>0)throw Error('Started activities retain their actual start.');
 return {what:'start',act:a.id,date:weekday(raw.date)};
}
export function changes(raw,activities,project){if(!Array.isArray(raw)||raw.length>MAX_CHANGES)throw Error('Use at most '+MAX_CHANGES+' changes.');return raw.map(c=>change(c,activities,project))}
export function decodePlay(hash,activities,project){if(!hash.startsWith('#play='))return null;if(hash.length>16000)throw Error('Imported play is too large.');let x;try{x=JSON.parse(decodeURIComponent(hash.slice(6)))}catch{throw Error('Invalid HAIL MARY play link.')}const list=changes(x,activities,project);if(!list.length)throw Error('Imported play contains no changes.');return list}
export function branchName(value,others,id=''){const n=String(value??'').trim().replace(/\s+/g,' ').slice(0,80);if(!n)throw Error('Give the branch a name.');if(others.some(b=>b.id!==id&&b.name.toLowerCase()===n.toLowerCase()))throw Error('That branch name is already in use.');return n}
export function newBranch(name,others,id,steps=[]){if(others.length>=LIMIT)throw Error('Keep at most '+LIMIT+' named branches per project and date.');return {id,name:branchName(name,others),changes:steps,created:new Date().toISOString()}}
export function scopeKey(project,date){return 'taskiap.path.multiverse.v1:'+encodeURIComponent(project)+':'+date}
export function readBranches(storage,project,date){const raw=storage.getItem(scopeKey(project,date));if(!raw)return [];const x=JSON.parse(raw);if(!Array.isArray(x))throw Error('Saved branches cannot be read.');return x.filter(b=>typeof b.id==='string'&&typeof b.name==='string'&&Array.isArray(b.changes)).slice(0,LIMIT)}
export function writeBranches(storage,project,date,branches){storage.setItem(scopeKey(project,date),JSON.stringify(branches))}
export const dayDelta=(a,b)=>validDate(a)&&validDate(b)?Math.round((Date.parse(a)-Date.parse(b))/864e5):null;
export function delta(r,b){return {finish:dayDelta(r.finish,b.finish),p50:dayDelta(r.p50,b.p50),p80:dayDelta(r.p80,b.p80),cost80:r.cost80-b.cost80,criticalOn:r.critical.filter(x=>!b.critical.includes(x)),criticalOff:b.critical.filter(x=>!r.critical.includes(x))}}
export function movedRows(r,b){const by=new Map(b.rows.map(x=>[x.id,x]));return r.rows.flatMap(a=>{const old=by.get(a.id);if(!old)return [];return a.start!==old.start||a.finish!==old.finish||a.days!==old.days||a.critical!==old.critical?[{...a,before:old,delta:dayDelta(a.finish,old.finish)}]:[]}).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))}
