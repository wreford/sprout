import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {beginSaga,advanceSaga,openSagaChapter,sagaProgress} from './saga-engine.js'
import {parallelMarks,parallelLegacy} from './parallel-histories.js'
import {saveText,readSave} from './world-saves.js'
import {MASTERY_PATHS,MASTERY_NODES,MASTERY_BY_ID,masteryStatus,buyMastery,buyMasteryForLanding,masteryBuffs,masteryBenefitText,applyMasteryLanding} from './atlas-mastery.js'
import {masteryHtml,masterySummaryHtml} from './atlas-mastery-view.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),opts={id:'random',era:'foundations',rivals:3,pace:'marathon',culture:true}
const newSaga=(parallel=true)=>beginSaga(G,G.newArchive(824201,true,opts),{parallel}).archive
const aLanding=(options={})=>G.clone(G.newLanding(824201,{...opts,parallel:'fractured',...options}))
function earnChapter(){
 const a=newSaga(),s=G.clone(G.current(a)),tile=G.originTile(s)
 // A completed-chapter boundary fixture: advanceSaga enforces the real goals
 // and creates its own immutable awarded-mark record (not an injected balance).
 s.landing=false;s.cities=[{id:9991,tile,name:'One',buildings:[]},{id:9992,tile:tile+1,name:'Two',buildings:[]}];s.techs=['irrigation','writing','masonry','pottery'];s.openingTechBase=0;s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi',turn:12},{world:'roc',choice:1,artifact:'Roc',turn:22}];s.turn=42;s.ruleKey='test'
 const ready=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,ready).complete)
 const c=advanceSaga(G,E,ready,{artifacts:['eloi']});assert.equal(c.error,'');return c.archive
}
function rich(){
 // Late-saga achievement fixture, every ledger entry derived from completed
 // state facts rather than adding arbitrary currency or mastery rank.
 let a=newSaga()
 const completed={}
 for(const [i,ch] of ['stranded','first-gate','roads','archive','far-shore'].entries()){
  const s=aLanding();s.landing=false;s.openingTechBase=0;s.techs=G.TECHS.map(t=>t.id);s.cities=Array.from({length:4},(_,j)=>({id:900+j,tile:j,name:'City '+j,buildings:[]}));s.expeditions=G.DIMENSIONS.slice(0,6).map(d=>({world:d.id,choice:0}));s.rivals.forEach(r=>r.treaty=true);s.turn=80+i
  completed[ch]={turn:s.turn,memory:{},carried:{},parallelMarks:parallelMarks(s,ch)}
 }
 return {...a,saga:{...a.saga,active:'home',completed}}
}
function buy(a,ids){
 for(const id of ids){const q=buyMastery(a,id);assert.equal(q.error,'',id);a=q.archive}
 return a
}
test('twenty real skills form five illustrated root/choice/capstone paths',()=>{
 assert.equal(MASTERY_PATHS.length,5);assert.equal(MASTERY_NODES.length,20);assert.equal(new Set(MASTERY_NODES.map(n=>n.id)).size,20)
 for(const p of MASTERY_PATHS){
  assert(existsSync(new URL('art/'+p.art,import.meta.url)));assert.equal(p.nodes.length,4)
  const [root,x,y,cap]=p.nodes;assert.equal(root.cost,1);assert.equal(x.cost,2);assert.equal(y.cost,2);assert.equal(cap.cost,3)
  assert.equal(x.choice,y.choice);assert.deepEqual(cap.anyOf,[x.id,y.id]);for(const id of [...x.requires,...y.requires,...cap.requires])assert(MASTERY_BY_ID[id])
 }
})
test('normal worlds and old sagas never acquire mastery or change their existing archive',()=>{
 const plain=G.newArchive(824201,true,opts),ordinary=newSaga(false)
 for(const a of [plain,ordinary]){
  assert.equal(masteryStatus(a).enabled,false);assert.equal(masteryStatus(a).available,0)
  const q=buyMastery(a,'marked-maps');assert(q.error);assert.equal(q.archive,a)
  assert.equal(masterySummaryHtml(a),'')
 }
 const n=G.clone(G.current(plain)),before=JSON.stringify(n);applyMasteryLanding(G,n,masteryStatus(ordinary).mastery);assert.equal(JSON.stringify(n),before)
})
test('earns actual chapter marks, spends derived points once, retains old parallel legacy rank on replay',()=>{
 const a=earnChapter(),before=JSON.stringify(a),legacy=parallelLegacy(a.saga.completed)
 const old=masteryStatus(a);assert.equal(legacy.marks,9);assert.equal(old.earned,2);assert.equal(old.available,2);assert.equal(old.legacy.rank,1);assert.deepEqual(old.mastery.unlocked,[])
 const locked=buyMastery(a,'relic-harness');assert.match(locked.error,/Requires Marked maps/);assert.equal(locked.archive,a)
 const b=buy(a,['marked-maps','field-notebook']);assert.equal(masteryStatus(b).available,0)
 assert.equal(JSON.stringify(a),before);assert.equal(G.current(a),G.current(b))
 assert.deepEqual(parallelLegacy(b.saga.completed),legacy)
 assert.match(buyMastery(b,'marked-maps').error,/Learned/)
 assert.match(buyMastery(b,'relic-harness').error,/Need 2 more points/)
 const reopened=openSagaChapter(G,b,'stranded').archive;assert.equal(masteryStatus(reopened).pendingMarks,0)
 const q=advanceSaga(G,E,reopened);assert.equal(q.error,'')
 assert.deepEqual(q.archive.saga.mastery,b.saga.mastery)
 assert.deepEqual(parallelLegacy(q.archive.saga.completed),legacy);assert.equal(masteryStatus(q.archive).available,0)
})
test('permanent specializations exclude their siblings and capstones need the chosen path',()=>{
 const a=rich()
 const blocked=buyMastery(a,'far-horizon');assert.match(blocked.error,/Requires Marked maps/)
 const root=buy(a,['marked-maps']);assert.match(buyMastery(root,'far-horizon').error,/Requires Relic harness or Pathfinders/)
 const b=buy(root,['pathfinders','far-horizon'])
 assert.match(buyMastery(b,'relic-harness').error,/Specialization chosen: Pathfinders/)
 assert.deepEqual(masteryStatus(b).mastery.unlocked,['marked-maps','pathfinders','far-horizon'])
 assert.equal(masteryStatus(b).spent,6)
 assert.equal(masteryBuffs(b.saga.mastery).radius,5);assert.equal(masteryBuffs(b.saga.mastery).relic,1)
})
test('malformed purchases cannot bypass mark budget, prerequisites or exclusive choices',()=>{
 const a=earnChapter(),raw={version:1,unlocked:['not-real','far-horizon','marked-maps','marked-maps','pathfinders','relic-harness','field-notebook','hard-lessons']}
 const b={...a,saga:{...a.saga,mastery:raw}},s=masteryStatus(b)
 assert.deepEqual(s.mastery.unlocked,['marked-maps','field-notebook']);assert.equal(s.available,0);assert.equal(s.spent,2)
 const q=rich(),bad={...q,saga:{...q.saga,mastery:{version:1,unlocked:['marked-maps','relic-harness','pathfinders','far-horizon']}}}
 assert.deepEqual(masteryStatus(bad).mastery.unlocked,['marked-maps','relic-harness','far-horizon'])
 assert.match(buyMastery(q,'__proto__').error,/Unknown mastery/)
})
test('each unlocked buff is applied to actual new landing once, with real units, culture, XP and study insights',()=>{
 const a=buy(rich(),['marked-maps','pathfinders','far-horizon','field-notebook','echo-synthesis','living-archive','trade-tongue','embassy-kit','ambassador-chest','surveyors-kit','master-builders','founders-kit','hard-lessons','battlecraft','shield-at-the-gate'])
 const n=aLanding(),base=G.clone(n),mastery=masteryStatus(a).mastery,b=masteryBuffs(mastery)
 assert.deepEqual(b,{radius:5,relic:1,gold:28,science:24,culture:8,inspirations:3,heroXP:6,units:[{type:'scout'},{type:'scout'},{type:'builder'},{type:'settler'},{type:'archer',xp:3}]})
 const applied=applyMasteryLanding(G,n,mastery);assert.equal(applied,n)
 assert.equal(n.gold,base.gold+28);assert.equal(n.culture.points,base.culture.points+8);assert(n.science>=base.science+24)
 assert.equal(n.traveler.max,7);assert.equal(n.traveler.charge,7)
 assert.equal(n.units.length,base.units.length+5);assert.equal(new Set(n.units.map(u=>u.id)).size,n.units.length)
 assert.equal(n.units.filter(u=>u.type==='settler').length,base.units.filter(u=>u.type==='settler').length+1)
 const hero=n.units.find(u=>u.type==='traveler');assert.equal(G.veteranRank(hero,E),2);assert(G.canSpecialize(hero))
 const archer=n.units.find(u=>u.type==='archer');assert.equal(archer.xp,3);assert.equal(archer.hp,100);assert.equal(archer.mp,G.movement(archer))
 assert(n.explored.length>base.explored.length);assert(n.explored.every((x,i)=>i===0||x>n.explored[i-1]));assert(n.explored.every(k=>G.geometryOf(n).distance(k,hero.tile)<=5))
 for(const id of n.sagaMasteryArrival.inspired){const q=G.TECHS.find(t=>t.id===id);assert(G.availableTech(n,q));assert(!n.techs.includes(id));assert.equal(n.researchInsights[id].source,'mastery');assert(G.researchQuote(E,n,q).saving>0)}
 assert.equal(n.sagaMasteryArrival.inspired.length,3)
 const once=JSON.stringify(n);applyMasteryLanding(G,n,mastery);assert.equal(JSON.stringify(n),once)
 // Play the actual reducer: a mastery-granted settler remains a legal unit
 // and the arrival record persists after the first city's foundation.
 const settle=G.transition(E,G.freeze(n),G.campaignMap(n),{type:'settle',unit:n.units.find(u=>u.type==='settler').id})
 assert.equal(settle.error,'');assert.equal(settle.state.cities.length,1);assert.equal(settle.state.units.filter(u=>u.type==='settler').length,1)
 assert.deepEqual(settle.state.sagaMasteryArrival,n.sagaMasteryArrival)
 const archive={...a,branches:[{name:'Origin',history:[settle.state]}],active:0};assert.deepEqual(readSave(saveText(archive)),archive)
})
test('alternate branches grant bounded capacity and resource stock, not extra units or XP',()=>{
 const a=buy(rich(),['marked-maps','relic-harness','far-horizon','field-notebook','memory-palace','living-archive','trade-tongue','merchant-papers','ambassador-chest','surveyors-kit','fabrication-stock','founders-kit','hard-lessons','trusted-infantry','shield-at-the-gate'])
 const b=masteryBuffs(masteryStatus(a).mastery)
 assert.equal(b.relic,2);assert.equal(b.gold,62);assert.equal(b.science,38);assert.equal(b.heroXP,3);assert.equal(b.culture,12)
 const n=aLanding(),base=G.clone(n);applyMasteryLanding(G,n,masteryStatus(a).mastery)
 assert.equal(n.traveler.max,8);assert.equal(n.traveler.charge,8);assert.equal(n.gold,base.gold+62);assert.equal(n.units.length,base.units.length+3)
 assert.equal(n.units.find(u=>u.type==='traveler').xp,3);assert(n.units.some(u=>u.type==='warrior'&&u.id>=base.nextId))
})
test('inspirations never overwrite carried research or invent discoveries; exhausted research becomes science',()=>{
 const a=buy(rich(),['field-notebook','echo-synthesis','living-archive']),mastery=masteryStatus(a).mastery
 const n=aLanding(),known=G.TECHS.find(t=>G.availableTech(n,t)).id;n.researchInsights[known]={turn:1,tile:0,saving:1,source:'saga'}
 applyMasteryLanding(G,n,mastery);assert.equal(n.researchInsights[known].saving,1);assert.equal(n.researchInsights[known].source,'saga')
 assert(!n.sagaMasteryArrival.inspired.includes(known));assert(n.sagaMasteryArrival.inspired.every(id=>!n.techs.includes(id)))
 const exhausted=aLanding();exhausted.techs=G.TECHS.map(t=>t.id);const science=exhausted.science;applyMasteryLanding(G,exhausted,mastery)
 assert.equal(exhausted.science,science+8+12+12);assert.equal(exhausted.sagaMasteryArrival.inspired.length,0);assert.deepEqual(exhausted.researchInsights,{})
})
test('old landings and current settled worlds are not retroactively modified',()=>{
 const a=buy(rich(),['hard-lessons','trusted-infantry','shield-at-the-gate']),mastery=masteryStatus(a).mastery
 for(const modified of [{turn:2},{landing:false}]){
  const n=Object.assign(aLanding(),modified),before=JSON.stringify(n);applyMasteryLanding(G,n,mastery);assert.equal(JSON.stringify(n),before)
 }
})
test('mastery tree and CTA reveal earned points, provisional marks, real effects, choices and legacy rank separately',()=>{
 const a=earnChapter(),b=buy(a,['marked-maps']),html=masteryHtml(b)
 assert.match(masterySummaryHtml(b),/1 point available/)
 assert.match(html,/Atlas’s mastery tree/);assert.match(html,/Every 4 unique marks/)
 assert.match(html,/provisional marks/);assert.match(html,/Existing legacy rank 1 remains: \+2 gold and \+2 science separately/)
 assert.match(html,/Reveal radius 4/);assert.match(html,/requires|Requires Marked maps|Learned/i)
 assert.match(html,/Need 1 more point/);assert.match(html,/data-do="saga-mastery-buy" data-key="hard-lessons"/)
 assert.match(html,/Specialization|specialization/);assert.equal((html.match(/class="mastery-path mastery-/g)||[]).length,5)
 assert.deepEqual(masteryBenefitText(b.saga.mastery),['Reveal radius 4'])
})
test('the mastery page always has a way back, also before the first parallel journey',()=>{
 for(const a of [G.newArchive(824201,true,opts),newSaga(false),newSaga()])assert.match(masteryHtml(a),/data-do="codex-close"/)
})

test('newly banked mastery can help the pristine next landing exactly once, then waits after founding',()=>{
 let a=beginSaga(G,G.newArchive(824201,true,{...opts,gearTreeMode:1,equipmentMode:1}),{parallel:true,profile:5}).archive;
 a={...a,legacyProfile:{version:1,receipts:{'earth:42|stranded':Array.from({length:28},(_,i)=>'discovery:earned-'+i)},mastery:{version:1,unlocked:[]}}};
 const prior=G.current(a),science=prior.science;
 for(const id of ['field-notebook','hard-lessons','memory-palace','marked-maps']){const r=buyMasteryForLanding(G,a,id);assert.equal(r.error,'');assert.equal(r.applied,true);a=r.archive}
 const n=G.current(a);assert.equal(n.science,science+22);assert.equal(n.sagaMasteryArrival.science,22);assert.equal(n.units.find(u=>u.type==='traveler').xp,3);assert(n.explored.length>prior.explored.length);
 const reject=buyMasteryForLanding(G,a,'field-notebook');assert(reject.error);assert.equal(reject.archive,a);
 const found=G.transition(E,n,G.campaignMap(n),{type:'settle',unit:n.units.find(u=>u.type==='settler').id});assert.equal(found.error,'');a=G.commit(a,found.state);const priorWorld=G.current(a);
 const r=buyMasteryForLanding(G,a,'pathfinders');assert.equal(r.error,'');assert(!r.applied);assert.equal(G.current(r.archive),priorWorld);assert(masteryStatus(r.archive).mastery.unlocked.includes('pathfinders'));
 const restored=readSave(saveText(r.archive));assert.equal(G.current(restored).sagaMasteryArrival.science,22);
});
