// Local scenario definitions only. No official project records are written.
export const LIMIT=12, MAX_CHANGES=30;
import {started,milestone} from './schedule-studio-model.js';
const DAY=/^\d{4}-\d{2}-\d{2}$/;
export function validDate(v){if(typeof v!=='string'||!DAY.test(v))return false;const d=new Date(v+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v}
export function weekday(v){if(!validDate(v))throw Error('Choose a valid date.');const d=new Date(v+'T00:00:00Z');if(d.getUTCDay()===6)d.setUTCDate(d.getUTCDate()+2);if(d.getUTCDay()===0)d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
export const TYPES=['days','start','crews','risk','hold'];
const whole=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const clean=(v,max)=>String(v??'').trim().replace(/\s+/g,' ').slice(0,max);
export function change(raw,activities,project,context={}){
 if(!raw||!TYPES.includes(raw.what))throw Error('Unsupported native PATH change.');
 if(raw.what==='crews'){
  const crew=typeof raw.crew==='string'?raw.crew:'';
  if(!crew||!activities.some(a=>a.project===project&&a.crew===crew&&Number(a.pct)<100&&!milestone(a)))throw Error('Choose an existing crew with unfinished work in this project.');
  if(!whole(raw.n,2,50))throw Error('Use 2–50 whole parallel crews.');
  return {what:'crews',crew,n:raw.n};
 }
 if(raw.what==='hold'){
  const held=(context.holds||[]).find(h=>h.id===raw.item&&validDate(h.date)&&h.holds?.length);
  if(!held)throw Error('Choose a dated open item currently holding work in this project.');
  if(!whole(raw.n,1,3650))throw Error('Hold extension must be 1–3650 whole working days.');
  return {what:'hold',item:held.id,n:raw.n};
 }
 const a=activities.find(x=>x.id===raw.act&&x.project===project);if(!a)throw Error('Activity is missing from this project: '+raw.act);
 const pct=Number(a.pct)||0;
 if(raw.what==='days'){
  if(pct>=100||milestone(a))throw Error('Completed activities and milestones cannot have their duration changed.');
  if(!whole(raw.n,1,3650))throw Error('Working days must be a whole number from 1 to 3650.');
  return {what:'days',act:a.id,n:raw.n};
 }
 if(raw.what==='start'){
  if(started(a))throw Error('Started activities retain their actual start.');
  return {what:'start',act:a.id,date:weekday(raw.date)};
 }
 const r=raw.risk||{};
 if(pct>=100)throw Error('Choose an unfinished activity for a hypothetical risk.');
 if(!/^risk-whatif-[a-zA-Z0-9-]{1,100}$/.test(r.id||''))throw Error('Risk needs a unique scenario identifier.');
 if(r.project!==project||r.links!==a.id)throw Error('Risk project and activity link must match the selected source.');
 if(!whole(r.p,1,5)||!whole(r.days,0,3650)||!whole(r.cost,0,100000000000)||r.days+r.cost===0)throw Error('Risk needs likelihood 1–5 and positive whole delay days or whole dollar cost.');
 const title=clean(r.title,120),cause=clean(r.cause,240);
 if(!title||!cause)throw Error('Name the hypothetical risk and state its assumption.');
 return {what:'risk',act:a.id,risk:{id:r.id,project,title,cause,effect:'',owner:'',p:r.p,i:3,cost:r.cost,days:r.days,response:'',status:'Open',trend:'',links:a.id}};
}
export function changes(raw,activities,project,context={}){
 if(!Array.isArray(raw)||raw.length>MAX_CHANGES)throw Error('Use at most '+MAX_CHANGES+' changes.');
 const seen=new Set((context.risks||[]).map(r=>r.id));
 return raw.map(c=>{const n=change(c,activities,project,context);if(n.what==='risk'){if(seen.has(n.risk.id))throw Error('Duplicate risk identifier in scenario: '+n.risk.id);seen.add(n.risk.id)}return n})
}
export function decodePlay(hash,activities,project){if(!hash.startsWith('#play='))return null;if(hash.length>16000)throw Error('Imported play is too large.');let x;try{x=JSON.parse(decodeURIComponent(hash.slice(6)))}catch{throw Error('Invalid HAIL MARY play link.')}if(!Array.isArray(x)||x.some(c=>!['days','start'].includes(c?.what)))throw Error('HAIL MARY plays must contain duration or start changes.');const list=changes(x,activities,project);if(!list.length)throw Error('Imported play contains no changes.');return list}
export function branchName(value,others,id=''){const n=String(value??'').trim().replace(/\s+/g,' ').slice(0,80);if(!n)throw Error('Give the branch a name.');if(others.some(b=>b.id!==id&&b.name.toLowerCase()===n.toLowerCase()))throw Error('That branch name is already in use.');return n}
export function newBranch(name,others,id,steps=[]){if(others.length>=LIMIT)throw Error('Keep at most '+LIMIT+' named branches per project and date.');return {id,name:branchName(name,others),changes:steps,created:new Date().toISOString()}}
export function scopeKey(project,date){return 'taskiap.path.multiverse.v1:'+encodeURIComponent(project)+':'+date}
export function readBranches(storage,project,date){const raw=storage.getItem(scopeKey(project,date));if(!raw)return [];const x=JSON.parse(raw);if(!Array.isArray(x))throw Error('Saved branches cannot be read.');return x.filter(b=>typeof b.id==='string'&&typeof b.name==='string'&&Array.isArray(b.changes)).slice(0,LIMIT)}
export function writeBranches(storage,project,date,branches){storage.setItem(scopeKey(project,date),JSON.stringify(branches))}
export const dayDelta=(a,b)=>validDate(a)&&validDate(b)?Math.round((Date.parse(a)-Date.parse(b))/864e5):null;
export function delta(r,b){return {finish:dayDelta(r.finish,b.finish),p50:dayDelta(r.p50,b.p50),p80:dayDelta(r.p80,b.p80),cost80:r.cost80-b.cost80,criticalOn:r.critical.filter(x=>!b.critical.includes(x)),criticalOff:b.critical.filter(x=>!r.critical.includes(x))}}
export function movedRows(r,b){const by=new Map(b.rows.map(x=>[x.id,x]));return r.rows.flatMap(a=>{const old=by.get(a.id);if(!old)return [];return a.start!==old.start||a.finish!==old.finish||a.days!==old.days||a.critical!==old.critical?[{...a,before:old,delta:dayDelta(a.finish,old.finish)}]:[]}).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))}
