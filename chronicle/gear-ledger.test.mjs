// Random legal play with a ledger. After every order, save, backup, fork, visit,
// crossing and new journey, each item, charge, gem and facility is accounted for.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import * as P from './atlas-pack.js';
import * as S from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
import {makeCampaignBackup,prepareCampaignBackup} from './campaign-backup.js';
import {makeUndoRecord} from './order-undo.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const CHAPTERS=['stranded','first-gate','roads','archive','far-shore','home'],KINDS=['caravan','archive','workshop','observatory'];
const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hero=s=>s.units.find(u=>u.type==='traveler');
function own(s){const m=new Map();for(const x of [...P.packItems(s),...P.stashItems(s),...P.packLoot(s)]){assert(!m.has(x.id),'held twice: '+x.id);m.set(x.id,x)}return m}
const gems=s=>P.chronoGems(s)+P.packLoot(s).filter(x=>x.gemAward).length;
const all=s=>JSON.stringify([P.packItems(s),P.stashItems(s),P.packLoot(s),P.chronoGems(s),P.sanctuaryOf(s),P.packLayout(s),P.autoSellDuplicates(s)]);
// What changed between two states must be exactly what the order says.
function check(a,b,{type,key,socket}={},{toll=0,gift=null,bonus=null}={}){
 const x=own(a),y=own(b),finds=['opening-find','expedition'].includes(type);
 for(const [id,i] of x){const j=y.get(id),plus=type==='gear-socket'&&key===id&&socket==='charged'?1:0,minus=type==='gear-use'&&key===id?1:0;
  if(!j){assert(minus&&i.charges===1,'lost: '+id);continue}
  assert.equal(j.charges,i.charges+plus-minus,'charges of '+id);assert.equal(j.type,i.type);assert.equal(j.rarity,i.rarity);assert.equal(j.affix,i.affix);if(type!=='gear-socket')assert.equal(j.socket,i.socket)}
 const fresh=[...y.keys()].filter(id=>!x.has(id));assert(fresh.length<=(finds?1:0)||gift,'from nowhere: '+fresh);for(const id of fresh)gift?.(id);
 const spent=type==='gear-socket'?1:type==='sanctuary-build'?P.FACILITIES[key].cost:0,change=gems(b)-gems(a)+spent+toll;
 if(finds)assert(change===0||change===1,'gems from a find: '+change);else if(bonus)bonus(change);else assert.equal(change,0,'gems');
 for(const k of ['facilities','trophies'])for(const v of P.sanctuaryOf(a)[k])assert(P.sanctuaryOf(b)[k].includes(v),k+' lost: '+v);
}
function journey(seed,steps,count){
 const r=random(seed),pick=l=>l[Math.floor(r()*l.length)],tally=k=>{count[k]=(count[k]||0)+1};
 const book=()=>G.newArchive(Math.floor(r()*2147483647),true,{id:'random',size:'compact',rivals:1,pace:'standard',culture:true,tacticalRules:2,openingPace:1});
 let a=S.beginSaga(G,book(),{parallel:true,duration:'short'}).archive;a={...a,saga:{...a.saga,jumpProfileVersion:3}};
 let line=new Set(),told=new Set(),late=new Set(),paid=0; // What the newest world was ever given, and gems from finds made after leaving.
 const finds=s=>P.packLoot({...s,backpack:{items:[],stash:[],claimed:[]}}),leaving=s=>{for(const k of own(s).keys())line.add(k);for(const x of finds(s))told.add(x.id)};
 const bonus=old=>n=>{for(const x of old.flatMap(finds))if(x.gemAward&&!told.has(x.id))late.add(x.id);paid+=n;assert(n>=0&&paid<=late.size,'gems on arrival: '+n)};
 const newest=()=>CHAPTERS.filter(id=>id===a.saga.active||a.saga.worlds[id]).at(-1);
 // Only a find made in an earlier world may still arrive later, and only once.
 const gift=old=>id=>{assert(old.some(s=>own(s).has(id)),'from nowhere: '+id);assert(!line.has(id),'handed on twice: '+id);line.add(id)};
 const earlier=not=>[a,...Object.values(a.saga.worlds)].map(G.current).filter(s=>s!==not);
 const act=o=>{const s=G.current(a),q=G.transition(E,s,G.campaignMap(s),o);if(q.error){assert.equal(JSON.stringify(q.state),JSON.stringify(s),'a refused order changes nothing');return false}
  if(o.type!=='opening-find'||o.loot)check(s,q.state,o);tally(o.type);const undo=makeUndoRecord(s,q.state,o,{});
  if(undo&&r()<.2){tally('undo');a=G.commit(a,undo.before)}else a=G.commit(a,q.state,o.type==='turn');return true};
 const stage=f=>{const s=G.clone(G.current(a));f(s);a=G.commit(a,G.freeze(s))};
 const orders={
  settle(){const u=G.current(a).units.find(u=>u.type==='settler');if(u&&!G.current(a).cities.length)act({type:'settle',unit:u.id})},
  turn(){act({type:'turn'})},
  ruin(){const s=G.current(a),h=hero(s);if(!h||!s.cities.length)return;const tile=pick(G.campaignMap(s).filter(t=>t.site)).i,free=KINDS.filter(k=>!(s.fieldFinds||[]).some(q=>q.kind===k));
   if(!free.length||(s.fieldFinds||[]).some(q=>q.key==='ruin:'+tile))return;
   stage(q=>{Object.assign(hero(q),{tile,mp:3,hp:80});q.gold+=20;q.explored=[...new Set([...q.explored,...G.geometryOf(q).around(tile,2)])].sort((x,y)=>x-y);q.sites=[...new Set([...q.sites,tile])];q.fieldFinds=[...(q.fieldFinds||[]),{key:'ruin:'+tile,kind:pick(free),tile,turn:q.turn}]});
   if(r()<.6)act({type:r()<.5?'ruin-search':'ruin-encounter',key:'ruin:'+tile})},
  find(){const f=G.pendingFinds(G.current(a));if(f.length)act({type:'opening-find',key:pick(f).key,choice:0,...pick([{},{loot:'pack'},{loot:'keep'}])})},
  gate(){const s=G.current(a),h=hero(s),tile=pick(s.gateSites||[]);if(!h||tile===undefined||!s.cities.length||s.attunedGates?.includes(tile))return;
   stage(q=>{Object.assign(hero(q),{tile,mp:3,hp:100});q.traveler={...q.traveler,charge:6};delete q.lastGateTurn;q.explored=[...new Set([...q.explored,...G.geometryOf(q).around(tile,2)])].sort((x,y)=>x-y)});
   if(!act({type:'attune-gate',tile,unit:h.id}))return;stage(q=>{hero(q).mp=3});act({type:'expedition',tile,choice:Math.floor(r()*3),...(r()<.5?{loot:'pack'}:{})})},
  use(){const s=G.current(a),x=pick(P.packItems(s));if(!x)return;const t=P.gearOffer(G,s,x).targets?.[0];act({type:'gear-use',key:x.id,rival:t?.rival,target:t?.id})},
  store(){const x=pick(P.packItems(G.current(a)));if(x)act({type:'gear-discard',key:x.id})},
  take(){const x=pick(P.packLoot(G.current(a)));if(x)act({type:'gear-take',key:x.id})},
  swap(){const s=G.current(a),x=pick(P.packLoot(s)),old=x&&pick(P.gearComparisons(s,x.id));if(old)act({type:'gear-replace',key:x.id,old:old.old.id})},
  socket(){const s=G.current(a),x=pick(P.packItems(s)),o=x&&pick(P.socketOptions(s,x.id));if(o)act({type:'gear-socket',key:x.id,socket:o.key})},
  move(){const x=pick(P.packItems(G.current(a)));if(x)act({type:r()<.5?'gear-rotate':'gear-autopack',key:x.id})},
  build(){act({type:'sanctuary-build',key:pick(Object.keys(P.FACILITIES))})},
  sell(){act({type:'gear-auto-sell',on:r()<.5})},
  save(){const b=readSave(saveText(a,r()<.5?undefined:20000));for(const [id,w] of Object.entries(a.saga.worlds))assert.equal(all(G.current(b.saga.worlds[id])),all(G.current(w)));assert.equal(all(G.current(b)),all(G.current(a)));a=b;tally('save')},
  backup(){const b=S.unifyRogueCampaign(G,prepareCampaignBackup(makeCampaignBackup(a)).archive);assert.equal(all(G.current(b)),all(G.current(a)));a=b;tally('backup')},
  fork(){const h=a.branches[a.active].history,i=Math.floor(r()*h.length);if(a.branches.length>7)return;const b=S.keepSagaOpen(G,G.fork(a,a.active,i));assert.equal(all(G.current(b)),all(h[i]));a=b;tally('fork')},
  branch(){const i=Math.floor(r()*a.branches.length),was=a.branches[i].history.at(-1);a=S.keepSagaOpen(G,{...a,active:i});assert.equal(all(G.current(a)),all(was))},
  visit(){const id=pick(Object.keys(a.saga.worlds));if(!id)return;const left=G.current(a),from=a.saga.active,there=G.current(a.saga.worlds[id]),b=S.openSagaChapter(G,a,id);assert.equal(b.error,'');assert.equal(all(G.current(b.archive)),all(there));assert.equal(all(G.current(b.archive.saga.worlds[from])),all(left));a=b.archive;tally('visit')},
  leave(){const id=a.saga.active;if(a.saga.completed[id]||id==='home')return;
   if(r()<.5)stage(q=>{q.units=q.units.filter(u=>u.type!=='traveler');q.victory=r()<.5?'Defeat · lost':''});
   else stage(q=>{const tile=G.originTile(q);q.landing=false;q.turn=Math.max(q.turn,6);if(!q.cities.length)q.cities=[{id:q.nextId++,name:'One',tile,buildings:[],pop:1,food:0,production:0,project:'scout'}]});
   const s=G.current(a),status=S.sagaRetreatStatus(G,a),old=earlier(s),options=P.packTravelOptions(s),chosen=[];if(!status.allowed)return;
   for(const x of options.slice().sort(()=>r()-.5))if(P.fitPack([...options.filter(o=>chosen.includes(o.id)),x]))chosen.push(x.id);
   leaving(s);
   const b=S.advanceSaga(G,E,a,{evacuate:true,gear:chosen,jump:'steady'});assert.equal(b.error,'');const n=G.current(b.archive);
   assert.deepEqual(P.packItems(n).map(x=>x.id).sort(),chosen.sort());check(s,n,{},{toll:status.gemCost,gift:gift(old),bonus:bonus(old)});a=b.archive;tally('leave')},
  restart(){const last=newest(),s=last===a.saga.active?G.current(a):G.current(a.saga.worlds[last]),old=earlier(s);leaving(s);
   const b=S.restartParallelSaga(G,a,book(),{duration:'short'});assert.equal(b.error,'');check(s,G.current(b.archive),{},{gift:gift(old),bonus:bonus(old)});a=b.archive;line=new Set(own(G.current(a)).keys());told=new Set();late=new Set();paid=0;tally('restart')},
 };
 const deck=[...Object.keys(orders),'settle','settle','turn','ruin','find','find','find','gate','use','use','take','swap','visit','build','build'].filter(k=>k!=='restart');
 for(let i=0;i<steps;i++)orders[r()<.02?'restart':pick(deck)]();
}
// More journeys by hand: GEAR_FROM=1000 GEAR_JOURNEYS=500 node --test gear-ledger.test.mjs
const FROM=Number(process.env.GEAR_FROM||1),MANY=Number(process.env.GEAR_JOURNEYS||24);
test('no item, charge or gem is lost, doubled or refilled in '+MANY+' random journeys',()=>{
 const count={};for(let seed=FROM;seed<FROM+MANY;seed++)try{journey(seed*7919,300,count)}catch(e){e.message='journey '+seed+': '+e.message;throw e}
 if(MANY>=24)for(const k of ['save','backup','fork','visit','leave','restart','undo','turn','opening-find','expedition','ruin-search','ruin-encounter','gear-use','gear-take','gear-replace','gear-socket','sanctuary-build'])assert(count[k]>0,'never tried: '+k);
 if(process.env.GEAR_JOURNEYS)console.log(JSON.stringify(count));
});
