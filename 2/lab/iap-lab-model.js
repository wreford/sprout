// Single-user fictional plan. All edits are immutable local activity drafts.
// Existing Schedule Studio validation and Schedule/PATH forecast own the semantics.
import {dateMS as ms,DAY_MS as DAY} from '../../engine/time.js';
import {editable,changed,validate,edges,relationFields,started,milestone} from '../apps/schedule-studio-model.js';
export {edges,started,milestone,DAY,ms};
export const PROJECT='harbour-island', DATE='2027-04-19';
export const iso=n=>new Date(n).toISOString().slice(0,10);
const weekday=n=>![0,6].includes(new Date(n).getUTCDay());
export function workdays(a,b){let lo=ms(a),hi=ms(b),n=0;if(!Number.isFinite(lo+hi)||hi<lo)return 0;for(;lo<=hi;lo+=DAY)if(weekday(lo))n++;return n}
export function shift(d,n){if(!Number.isInteger(n)||Math.abs(n)>3650||!Number.isFinite(ms(d)))throw Error('Use whole workdays (up to 3,650).');let x=ms(d),rest=Math.abs(n),step=Math.sign(n);while(rest){x+=step*DAY;if(weekday(x))rest--}return iso(x)}
export function snappedDelta(date,calendarDays){if(!Number.isFinite(ms(date)))return 0;const dir=Math.sign(calendarDays),n=Math.abs(calendarDays);let x=ms(date),count=0;for(let i=0;i<n;i++){x+=dir*DAY;if(weekday(x))count++}return dir*count}
export const duration=a=>milestone(a)?0:Math.max(1,workdays(a.start,a.finish));
export const movable=a=>!started(a)&&Number(a.pct||0)<100;
function editRelation(d,id,type,lag=0){for(const field of Object.values(relationFields))d[field]=d[field].filter(x=>x!==id);delete d.lag[id];if(type){if(!relationFields[type])throw Error('Invalid relationship type.');d[relationFields[type]].push(id);if(lag)d.lag[id]=lag}}
export function change(records,ops){
 const by=new Map(records.map(a=>[a.id,a])),drafts=new Map();
 const get=id=>{const a=by.get(id);if(!a)throw Error('Task not found.');if(!movable(a))throw Error(a.name+': actual work is locked.');if(!drafts.has(id))drafts.set(id,editable(a));return [a,drafts.get(id)]};
 for(const op of ops){const [a,d]=get(op.id);switch(op.kind){
  case 'move': {if(!op.days)break;const n=milestone(a)?0:Math.max(1,workdays(d.start,d.finish));d.start=shift(d.start,op.days);d.finish=shift(d.start,Math.max(0,n-1));break}
  case 'duration':{if(milestone(a))throw Error('Milestones have one date.');const n=op.days;if(!Number.isInteger(n)||n<1||n>3650)throw Error('Duration must be 1–3,650 workdays.');d.finish=shift(d.start,n-1);break}
  case 'start':{if(!Number.isFinite(ms(op.date)))throw Error('Enter a valid start date.');const n=milestone(a)?0:Math.max(1,workdays(d.start,d.finish));d.start=op.date;d.finish=shift(d.start,Math.max(0,n-1));break}
  case 'name':d.name=String(op.name||'').trim();break;
  case 'link':editRelation(d,op.pred,op.type,Number(op.lag||0));break;
  default:throw Error('Unknown planning edit.');
 }}
 for(const [id,d] of drafts)if(!changed(by.get(id),d))drafts.delete(id);
 if(!drafts.size)return records;
 const result=validate(records,drafts,DATE);if(result.errors.length)throw Error(result.errors.join(' '));
 // Keep unchanged rows byte-for-byte unchanged. Existing validator normalizes
 // edited rows only; sandbox must not accidentally modify unrelated fields.
 return result.records.map(a=>drafts.has(a.id)?a:by.get(a.id));
}
export function history(initial,limit=80){let versions=[initial],labels=['Original plan'],at=0;return {
 get records(){return versions[at]},get canUndo(){return at>0},get canRedo(){return at<versions.length-1},get label(){return labels[at]},
 perform(ops,label){const next=change(versions[at],ops);if(JSON.stringify(next)===JSON.stringify(versions[at]))return false;versions=versions.slice(0,at+1);labels=labels.slice(0,at+1);versions.push(next);labels.push(label);if(versions.length>limit){versions.shift();labels.shift()}at=versions.length-1;return true},
 undo(){if(at>0)at--;return versions[at]},redo(){if(at<versions.length-1)at++;return versions[at]},reset(){versions=[initial];labels=['Original plan'];at=0;return initial}
}}
export function selectIds(ids,previous,anchor,id,{range=false,toggle=false}={}){if(!ids.includes(id))return {ids:new Set(previous),anchor};if(range&&ids.includes(anchor)){const a=ids.indexOf(anchor),b=ids.indexOf(id),picked=ids.slice(Math.min(a,b),Math.max(a,b)+1);return {ids:new Set(toggle?[...previous,...picked]:picked),anchor}}const selected=toggle?new Set(previous):new Set();if(toggle&&selected.has(id))selected.delete(id);else selected.add(id);return {ids:selected,anchor:id}}
export const delta=(a,b)=>Math.round((ms(b)-ms(a))/DAY);
export function impacts(base,plan){const old=new Map(base.rows.map(r=>[r.id,r]));return {finish:delta(base.finish,plan.finish),moved:plan.rows.filter(r=>old.get(r.id)?.start!==r.start||old.get(r.id)?.finish!==r.finish).length,critical:plan.rows.filter(r=>r.critical).length}}
