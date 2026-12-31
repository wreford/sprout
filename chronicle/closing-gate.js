// One short, dangerous location contract. No new game pace, currencies or
// combat formula: real frontier/site/expedition/city receipts decide it.
export const CLOSING_GATE='closing-gate-v1',CLOSING_DEADLINE=16;
export const CLOSING_GATE_LONG='closing-gate-v2';
export const closingGateEnabled=s=>[CLOSING_GATE,CLOSING_GATE_LONG].includes(s?.chronoJump?.trial);
const long=s=>s?.chronoJump?.trial===CLOSING_GATE_LONG;
const deadline=s=>long(s)?48:CLOSING_DEADLINE;
const worlds=(s,q)=>new Set((s.expeditions||[]).filter(e=>Number.isInteger(e.tile)&&e.turn>=q?.founded&&e.turn<=deadline(s)).map(e=>e.world)).size;
const supplied=(s,q)=>!!s.cities.find(c=>c.id===q?.home&&c.tile===q?.homeTile&&c.buildings?.includes('granary'));
const extraReady=(s,q)=>!long(s)||(worlds(s,q)>=3&&supplied(s,q));
export const closingGateRoute=route=>({...route,trial:CLOSING_GATE,goals:{cities:1,guard:1,artifact:1,return:1}});
export const extendedClosingGateRoute=route=>({...route,trial:CLOSING_GATE_LONG,goals:{cities:1,guard:1,artifact:1,worlds:3,supplies:1,return:1}});
export const CLOSING_GATE_LONG_BRIEF='Closing Gate: found a base, build its Granary, clear the raiders, recover the guarded relic and explore two further gates. Return by Turn 48.';
export const CLOSING_GATE_BRIEF='Closing Gate: found a city, clear gate raiders, recover their gate relic, return by Turn 16. +1 mark each for guard and return.';
const dry=t=>t&&!['water','mountain'].includes(t.terrain);
const validTurn=(n,low=1,high=CLOSING_DEADLINE)=>Number.isSafeInteger(n)&&n>=low&&n<=high;
// Pick actual accessible geography at founding. The ordinary seeded raider
// is relocated, never duplicated. Known first-ring candidates win; a longer
// but dry walk is possible if the player moved the initial settler.
export function closingGatePlan(s,map,geo,home,eligible,rnd){
 if(!closingGateEnabled(s)||s.factionName||s.closingGate)return null;
 const reach=new Set([home]),queue=[home],dist=new Map([[home,0]]);
 for(let i=0;i<queue.length;i++)for(const k of geo.adjacent(queue[i])){
  const d=dist.get(queue[i])+1;if(d>9||reach.has(k)||!dry(map[k]))continue;reach.add(k);dist.set(k,d);queue.push(k)
 }
 const gates=map.filter(t=>t.site&&reach.has(t.i)&&dist.get(t.i)>=2&&dist.get(t.i)<=8);
 const choices=[];
 for(const g of gates)for(const camp of eligible){
  if(!reach.has(camp)||geo.distance(camp,g.i)>2||geo.distance(camp,g.i)<1)continue;
  // At least one dry attack/entry approach not occupied by the camp. A
  // narrow mountain/river banks are allowed; the route cannot be a lake.
  const approaches=geo.adjacent(camp).filter(k=>reach.has(k)&&dry(map[k])&&k!==home);
  if(!approaches.length)continue;
  const entry=geo.adjacent(g.i).filter(k=>reach.has(k)&&dry(map[k])&&k!==camp);
  if(!entry.length)continue;
  choices.push({gate:g.i,camp,d:dist.get(g.i),gateRing:geo.distance(home,g.i),campRing:geo.distance(home,camp),campD:dist.get(camp),adj:geo.distance(camp,g.i),rank:rnd(s.seed+g.i*187+camp*73)});
 }
 choices.sort((a,b)=>Number(a.gateRing>3)-Number(b.gateRing>3)||Number(a.campRing>3)-Number(b.campRing>3)||Math.abs(a.d-3)-Math.abs(b.d-3)||a.adj-b.adj||a.campD-b.campD||a.rank-b.rank||a.gate-b.gate||a.camp-b.camp);
 return choices[0]||null
}
export function initializeClosingGate(s,plan,guard,home){
 if(!closingGateEnabled(s)||s.factionName||s.closingGate)return false;
 if(!plan||!guard){s.closingGate={version:1,stage:'active',reason:'No reachable guarded gate from this settlement.',home:home.id,homeTile:home.tile,founded:s.turn};return false}
 s.closingGate={version:1,stage:'active',home:home.id,homeTile:home.tile,gate:plan.gate,guard:guard.id,guardTile:guard.tile,founded:s.turn};
 return true
}
function trial(s){const q=s?.closingGate;return closingGateEnabled(s)&&q?.version===1?q:null}
function guardedSite(s,q){return q&&Number.isSafeInteger(q.guard)&&Number.isSafeInteger(q.guardTile)?(s.frontierSites||[]).find(t=>t.id===q.guard&&t.tile===q.guardTile&&t.type==='frontier-raider'&&t.closingGateGuardian===1):null}
export function closingGateGuardReceipt(s){
 const q=trial(s),site=guardedSite(s,q),r=site?.cleared;
 return q&&site?.hp===0&&r?.by==='player'&&validTurn(q.founded,1,deadline(s))&&validTurn(r.turn,q.founded,Math.min(deadline(s),s.turn))&&Number.isSafeInteger(r.unit)?r:null
}
export function closingGateArtifactReceipt(s){
 const q=trial(s);if(!q||!Number.isSafeInteger(q.gate)||!validTurn(q.founded,1,deadline(s)))return null;
 return (s.expeditions||[]).find(e=>e.tile===q.gate&&typeof e.world==='string'&&typeof e.artifact==='string'&&validTurn(e.turn,q.founded,Math.min(deadline(s),s.turn)))||null
}
export function closingGateReturnReceipt(s){
 const q=trial(s),guard=closingGateGuardReceipt(s),artifact=closingGateArtifactReceipt(s),r=q?.returned;
 return q?.stage==='complete'&&guard&&artifact&&(!long(s)||q?.supplied===true&&worlds(s,q)>=3)&&r?.home===q.home&&r?.tile===q.homeTile&&Number.isSafeInteger(r.atlas)&&validTurn(r.turn,Math.max(guard.turn,artifact.turn),Math.min(deadline(s),s.turn))?r:null
}
export function closingGateFailed(s){
 if(!closingGateEnabled(s)||closingGateReturnReceipt(s))return false;
 const q=trial(s);return s.turn>deadline(s)||q?.stage==='failed'
}
export function updateClosingGate(s,log){
 if(!closingGateEnabled(s)||s.factionName||closingGateReturnReceipt(s))return;
 const q=trial(s);if(!q||q.stage!=='active')return;
 const camp=guardedSite(s,q),hero=s.units.find(u=>u.type==='traveler'&&(u.hp??100)>0),home=s.cities.find(c=>c.id===q.home&&c.tile===q.homeTile);
 const guard=closingGateGuardReceipt(s),artifact=closingGateArtifactReceipt(s);
 let reason='';
 if(s.turn>deadline(s))reason='The passage closed after Turn '+deadline(s)+'.';
 else if(!hero||s.victory?.startsWith('Defeat'))reason='Atlas fell before reaching safety.';
 else if(!home)reason='The return settlement was lost.';
 else if(Number.isSafeInteger(q.guard)&&(!camp||camp.cleared&&!guard))reason='The gate raiders were lost to a rival.';
 if(reason){q.stage='failed';q.reason=reason;q.finished=s.turn;log('Closing Gate failed · '+reason+' Earned memories can still be banked.');return}
 // The present actual traveler returns to the actual first city after both
 // committed receipts. Being at home earlier never qualifies.
 if(guard&&artifact&&extraReady(s,q)&&hero.tile===home.tile){
  if(long(s))q.supplied=true;
  q.stage='complete';q.returned={turn:s.turn,atlas:hero.id,home:home.id,tile:home.tile};log('Closing Gate complete · Atlas returned alive · +2 challenge marks earned. Travel onward to bank them.')
 }
}
export function closingGateMarks(s){
 return [...(closingGateGuardReceipt(s)?['project:closing-gate-guard']:[]),...(closingGateReturnReceipt(s)?['project:closing-gate-return']:[])]
}
export function closingGateStatus(s){
 if(!closingGateEnabled(s))return null;
 const q=trial(s),guard=closingGateGuardReceipt(s),artifact=closingGateArtifactReceipt(s),returned=closingGateReturnReceipt(s),failed=closingGateFailed(s),home=s.cities.find(c=>c.id===q?.home);
 const goals=[{key:'cities',label:'Found the return settlement',value:Number(!!home||!!q?.home),target:1,done:!!home||!!q?.home},
  {key:'guard',label:'Clear the gate raiders',value:Number(!!guard),target:1,done:!!guard,note:guard?'One travel mark earned.':'Defeat or force the wounded camp to stand down.'},
  {key:'artifact',label:'Recover the guarded gate relic',value:Number(!!artifact),target:1,done:!!artifact,note:'Awaken the guarded gate and complete a real expedition.'},
  {key:'return',label:'Return Atlas to the first city',value:Number(!!returned),target:1,done:!!returned,note:returned?'One more travel mark earned.':failed?(q?.reason||'The passage closed.'):'Deadline: Turn '+deadline(s)+'.'}];
 if(long(s))goals.splice(3,0,{key:'supplies',label:'Build a Granary in the return settlement',value:Number(supplied(s,q)||!!returned),target:1,done:supplied(s,q)||!!returned},{key:'worlds',label:'Explore three distinct gate worlds',value:Math.min(3,worlds(s,q)),target:3,done:worlds(s,q)>=3});
 const readyToReturn=!!(guard&&artifact&&extraReady(s,q));
 let hint=failed?'Passage closed':returned?'Closing Gate complete':!q?'Found a city':!Number.isSafeInteger(q.guard)?'No reachable gate':!guard?'Clear gate raiders':!artifact?'Recover gate relic':long(s)&&!supplied(s,q)?'Build Granary':long(s)&&worlds(s,q)<3?'Explore another gate':'Return to '+(home?.name||'first city');
 return {goals,complete:!!returned,failed,guard:!!guard,artifact:!!artifact,returned:!!returned,hint,readyToReturn,deadline:deadline(s),remaining:Math.max(0,deadline(s)-s.turn+1),marks:closingGateMarks(s).length,gate:q?.gate,guardId:q?.guard,homeTile:q?.homeTile};
}
