import {citylessProgress} from './cityless-expedition.js';
import {singleCityRecruitType} from './single-city.js';
import {closingGateFailed,closingGateEnabled,closingGateReturnReceipt} from './closing-gate.js';
import {lifetimeMarks,ledgerOf,runKey} from './legacy-profile.js?v=99-harvest'
import {jumpBonusMarks} from './chrono-jumps.js?v=99-harvest'
// Atlas remembers the journey; each civilization starts over.
// Points are derived solely from the immutable completed-chapter marks.
import {parallelMarks,parallelLegacy} from './parallel-histories.js?v=99-harvest'
export const MARKS_PER_MASTERY_POINT=4
const path=(id,name,art,focus,nodes)=>Object.freeze({id,name,art,focus,nodes:Object.freeze(nodes)})
const node=(id,name,tier,cost,requires,description,buff,options={})=>Object.freeze({
 id,name,tier,cost,requires:Object.freeze(requires),description,buff:Object.freeze(buff),
 anyOf:Object.freeze(options.anyOf??[]),choice:options.choice??null
})
export const MASTERY_PATHS=Object.freeze([
 path('explorer','Explorer','mastery-explorer-v97.webp','See the new world and recover more relics.',[
  node('marked-maps','Marked maps',1,1,[],'Reveal four hex-rings around the next landing instead of three.',{radius:4}),
  node('relic-harness','Relic harness',2,2,['marked-maps'],'Carry one extra relic charge and one extra capacity at every future landing.',{relic:1},{choice:'explorer-specialization'}),
  node('pathfinders','Pathfinders',2,2,['marked-maps'],'A Scout joins Atlas at every future landing.',{units:[{type:'scout'}]},{choice:'explorer-specialization'}),
  node('far-horizon','The far horizon',3,3,['marked-maps'],'Reveal five hex-rings and add one extra relic charge and capacity.',{radius:5,relic:1},{anyOf:['relic-harness','pathfinders']})
 ]),
 path('scholar','Scholar','mastery-scholar-v97.webp','Turn the knowledge of previous worlds into a research head start.',[
  node('field-notebook','Field notebook',1,1,[],'Start each future world with +8 science.',{science:8}),
  node('memory-palace','Memory palace',2,2,['field-notebook'],'Start with +14 additional science.',{science:14},{choice:'scholar-specialization'}),
  node('echo-synthesis','Echo synthesis',2,2,['field-notebook'],'Inspire two currently researchable discoveries (up to 4 science saved each). Unused echoes yield 4 science each.',{inspirations:2},{choice:'scholar-specialization'}),
  node('living-archive','The living archive',3,3,['field-notebook'],'Start with +12 additional science and inspire one discovery (or +4 science).',{science:12,inspirations:1},{anyOf:['memory-palace','echo-synthesis']})
 ]),
 path('diplomat','Diplomat','mastery-diplomat-v97.webp','Build new alliances with a treasury and contacts.',[
  node('trade-tongue','Trade tongue',1,1,[],'Start each future world with +10 gold.',{gold:10}),
  node('merchant-papers','Merchant papers',2,2,['trade-tongue'],'Start with +18 additional gold.',{gold:18},{choice:'diplomat-specialization'}),
  node('embassy-kit','Embassy kit',2,2,['trade-tongue'],'A Scout joins Atlas at every future landing; contact opens negotiations before Currency.',{units:[{type:'scout'}]},{choice:'diplomat-specialization'}),
  node('ambassador-chest','Ambassador’s chest',3,3,['trade-tongue'],'Start with +12 additional gold and +8 culture.',{gold:12,culture:8},{anyOf:['merchant-papers','embassy-kit']})
 ]),
 path('builder','Builder','mastery-builder-v97.webp','Shape the new land faster and found an extra settlement.',[
  node('surveyors-kit','Surveyor’s kit',1,1,[],'Start each future world with +6 gold and +4 science.',{gold:6,science:4}),
  node('master-builders','Master builders',2,2,['surveyors-kit'],'A Builder joins Atlas at every future landing.',{units:[{type:'builder'}]},{choice:'builder-specialization'}),
  node('fabrication-stock','Fabrication stock',2,2,['surveyors-kit'],'Start with +16 additional gold and +4 culture.',{gold:16,culture:4},{choice:'builder-specialization'}),
  node('founders-kit','Founders’ kit',3,3,['surveyors-kit'],'A second Settler joins Atlas. Find a legal site and found another city normally.',{units:[{type:'settler'}]},{anyOf:['master-builders','fabrication-stock']})
 ]),
 path('protector','Protector','mastery-protector-v97.webp','Atlas carries combat experience and reliable companions.',[
  node('hard-lessons','Hard lessons',1,1,[],'Atlas starts every future world with at least 3 XP (Seasoned rank).',{heroXP:3}),
  node('trusted-infantry','Trusted infantry',2,2,['hard-lessons'],'An Infantry unit joins Atlas at every future landing.',{units:[{type:'warrior'}]},{choice:'protector-specialization'}),
  node('battlecraft','Battlecraft',2,2,['hard-lessons'],'Atlas starts with at least 6 XP (Veteran rank, eligible for a specialty).',{heroXP:6},{choice:'protector-specialization'}),
  node('shield-at-the-gate','Shield at the gate',3,3,['hard-lessons'],'A Seasoned Archer (3 XP) joins Atlas at every future landing.',{units:[{type:'archer',xp:3}]},{anyOf:['trusted-infantry','battlecraft']})
 ])
])
export const MASTERY_NODES=Object.freeze(MASTERY_PATHS.flatMap(p=>p.nodes))
export const MASTERY_BY_ID=Object.freeze(Object.fromEntries(MASTERY_NODES.map(q=>[q.id,q])))
const getNode=id=>Object.hasOwn(MASTERY_BY_ID,id)?MASTERY_BY_ID[id]:null
const hasRequirements=(q,held)=>q.requires.every(id=>held.has(id))&&(!q.anyOf.length||q.anyOf.some(id=>held.has(id)))
const conflict=(q,held)=>q.choice&&[...held].find(id=>getNode(id)?.choice===q.choice&&id!==q.id)
const clean=(raw,points=Infinity)=>{
 // Acquisition order is chronological. Ignore unknown/duplicate, blocked and
 // over-budget entries in imported or malformed data; never invent ancestors.
 const held=new Set();let spent=0
 for(const id of Array.isArray(raw?.unlocked)?raw.unlocked:[]){
  const q=getNode(id)
  if(!q||held.has(id)||!hasRequirements(q,held)||conflict(q,held)||spent+q.cost>points)continue
  held.add(id);spent+=q.cost
 }
 return {held,spent,mastery:{version:1,unlocked:[...held]}}
}
function statusOf(q,held,available,enabled){
 if(held.has(q.id))return {owned:true,eligible:false,reason:'Learned'}
 if(!enabled)return {owned:false,eligible:false,reason:'Parallel journey only'}
 const other=conflict(q,held)
 if(other)return {owned:false,eligible:false,reason:'Specialization chosen: '+getNode(other).name}
 const required=q.requires.filter(id=>!held.has(id))
 if(required.length)return {owned:false,eligible:false,reason:'Requires '+required.map(id=>getNode(id).name).join(' + ')}
 if(q.anyOf.length&&!q.anyOf.some(id=>held.has(id)))return {owned:false,eligible:false,reason:'Requires '+q.anyOf.map(id=>getNode(id).name).join(' or ')}
 if(q.cost>available)return {owned:false,eligible:false,reason:'Need '+(q.cost-available)+' more point'+(q.cost-available===1?'':'s')}
 return {owned:false,eligible:true,reason:'Ready to learn'}
}
export function masteryStatus(archive){
 const enabled=archive?.saga?.parallel===true,completed=archive?.saga?.completed??{},legacy=parallelLegacy(completed)
 const lifetime=lifetimeMarks(archive),earned=enabled?Math.floor(lifetime/MARKS_PER_MASTERY_POINT):0,{held,spent,mastery}=clean(enabled?archive.saga.mastery??archive.legacyProfile?.mastery:null,earned)
 const available=earned-spent,id=archive?.saga?.active,current=archive?.branches?.[archive.active]?.history?.at(-1)
 // Show a preview of present achievements, not spendable marks. Reopened
 // chapters cannot preview or receive their award a second time.
 const emergency=!!current&&(current.victory?.startsWith('Defeat')||!current.units?.some(u=>u.type==='traveler')||closingGateFailed(current));
 const field=citylessProgress(current),unfinishedTrial=closingGateEnabled(current)&&!closingGateReturnReceipt(current)||!!field&&!field.complete;
 const pendingMarks=enabled&&current&&id&&!Object.hasOwn(completed,id)&&!Object.hasOwn(ledgerOf(archive),runKey(archive.saga)+'|'+id)?parallelMarks(current,id).filter(m=>!(emergency||unfinishedTrial)||!m.startsWith('crossing:')).length+(emergency||unfinishedTrial?0:jumpBonusMarks(current,id).length):0
 return {enabled,legacy,lifetime,earned,spent,available,mastery,preparation:enabled&&(current?.landing||current?.cityless?.version===2)&&current.turn===1&&current.gearTreeMode===1&&!current.gearTreeLocked&&!completed[id],
  pendingMarks,pendingPoints:enabled?Math.floor((lifetime+pendingMarks)/MARKS_PER_MASTERY_POINT)-earned:0,
  nextAt:enabled?(earned+1)*MARKS_PER_MASTERY_POINT:null,
  nodes:MASTERY_NODES.map(q=>({...q,...statusOf(q,held,available,enabled)}))
 }
}
export function buyMastery(archive,id){
 const status=masteryStatus(archive),q=status.nodes.find(x=>x.id===id),reject=error=>({archive,error})
 if(!status.enabled)return reject('Begin a parallel journey first.')
 if(!q)return reject('Unknown mastery.')
 if(!q.eligible)return reject(q.reason)
 return {archive:{...archive,saga:{...archive.saga,mastery:{version:1,unlocked:[...status.mastery.unlocked,id]}}},error:''}
}
// A purchase in the safe arrival window applies the newly learned difference
// now; once a real move or founding occurs, ordinary future-jump semantics apply.
export function buyMasteryForLanding(G,archive,id){
 const result=buyMastery(archive,id);if(result.error||!masteryStatus(archive).preparation)return result;
 const n=G.clone(G.current(result.archive));applyMasteryLanding(G,n,masteryStatus(result.archive).mastery,true);
 return {...result,archive:G.commit(result.archive,G.freeze(n)),applied:true}
}
export function masteryBuffs(mastery){
 const {held}=clean(mastery),out={radius:3,relic:0,gold:0,science:0,culture:0,inspirations:0,heroXP:0,units:[]}
 for(const id of held){
  const b=getNode(id).buff
  for(const k of ['relic','gold','science','culture','inspirations'])out[k]+=b[k]??0
  if(b.radius)out.radius=Math.max(out.radius,b.radius)
  if(b.heroXP)out.heroXP=Math.max(out.heroXP,b.heroXP)
  if(b.units)out.units.push(...b.units.map(u=>({...u})))
 }
 out.relic=Math.min(2,out.relic);out.heroXP=Math.min(6,out.heroXP)
 return out
}
const UNIT_NAMES=Object.freeze({scout:'Scout',builder:'Builder',settler:'Settler',warrior:'Infantry',archer:'Archer'})
export function masteryBenefitText(mastery){
 const b=masteryBuffs(mastery)
 return [b.radius>3?'Reveal radius '+b.radius:null,b.relic?'+'+b.relic+' relic charges and capacity':null,b.gold?'+'+b.gold+' gold':null,b.science?'+'+b.science+' science':null,b.culture?'+'+b.culture+' culture':null,b.inspirations?b.inspirations+' research inspiration'+(b.inspirations===1?'':'s'):null,b.heroXP?'Atlas '+b.heroXP+' starting XP':null,...b.units.map(u=>UNIT_NAMES[u.type]+(u.xp?' ('+u.xp+' XP)':''))].filter(Boolean)
}
// Mutates precisely the freshly cloned next-world landing, matching normal
// saga carryover. Store a receipt on the snapshot; a second call, a historical
// load, or a reopened world can never grant these assets again. Caller passes
// masteryStatus(archive).mastery so marks-budget checks precede this reducer.
export function applyMasteryLanding(G,n,mastery,incremental=false){
 if(!n||!n.landing&&![1,2].includes(n.cityless?.version)||n.turn!==1||n.sagaMasteryArrival&&!incremental||incremental&&n.gearTreeLocked)return n
 const {mastery:safe}=clean(mastery),hero=n.units?.find(u=>u.type==='traveler')
 if(!hero||!safe.unlocked.length)return n
 if(safe.unlocked.includes('embassy-kit'))n.diplomaticLicense=true;
 const prior=incremental?n.sagaMasteryArrival:null,previous=masteryBuffs({unlocked:prior?.unlocked||[]}),b=masteryBuffs(safe),tile=hero.tile;
 if(prior){for(const k of ['gold','science','culture','relic','inspirations'])b[k]=Math.max(0,b[k]-previous[k]);b.units=b.units.slice(previous.units.length)}
 const receipt={version:1,unlocked:safe.unlocked,gold:(prior?.gold||0)+b.gold,science:(prior?.science||0)+b.science,culture:prior?.culture||0,relic:prior?.relic||0,revealed:prior?.revealed||0,heroXP:prior?.heroXP||0,units:[...(prior?.units||[])],inspired:[...(prior?.inspired||[])]}
 n.gold=(n.gold||0)+b.gold;n.science=(n.science||0)+b.science
 if(b.culture&&n.culture){n.culture={...n.culture,points:(n.culture.points||0)+b.culture};receipt.culture+=b.culture}
 if(b.radius>3){
  const before=new Set(n.explored??[]),geo=G.geometryOf(n),seen=new Set([...before,...geo.around(tile,b.radius)])
  n.explored=[...seen].sort((a,c)=>a-c);receipt.revealed+=seen.size-before.size
 }
 if(b.relic){
  const t=n.traveler??{anchor:hero.id,charge:6,max:6,used:0},max=Math.max(t.max,Math.min(8,t.max+b.relic)),extra=max-t.max
  n.traveler={...t,max,charge:Math.min(max,t.charge+extra)};receipt.relic+=extra
 }
 if(b.heroXP){const xp=Math.max(hero.xp||0,b.heroXP);n.units=n.units.map(u=>u.id===hero.id?{...u,xp}:u);receipt.heroXP=xp}
 for(const spec of b.units){
  // Actual normal game units, no permanent movement/combat hacks.
  const type=[1,2].includes(n.cityless?.version)?(spec.type==='settler'?'warrior':spec.type==='builder'?'scout':spec.type):singleCityRecruitType(n,spec.type);
  const u={id:n.nextId++,type,tile,mp:G.movement({type})}
  if(G.isMilitary(u))u.hp=100
  if(spec.xp)u.xp=spec.xp
  n.units=[...n.units,u];receipt.units.push({id:u.id,type:u.type,xp:u.xp??0,...(type!==spec.type?{insteadOf:spec.type}:{})})
 }
 if(b.inspirations){
  const eligible=G.techCatalog(n).filter(t=>G.availableTech(n,t)&&!n.researchInsights?.[t.id]).sort((a,c)=>a.tier-c.tier||a.id.localeCompare(c.id))
  const picks=eligible.slice(0,b.inspirations),insights={...n.researchInsights}
  for(const tech of picks){insights[tech.id]={turn:n.turn,tile,saving:4,source:'mastery'};receipt.inspired.push(tech.id)}
  n.researchInsights=insights
  const unspent=(b.inspirations-picks.length)*4;n.science+=unspent;receipt.science+=unspent
 }
 n.sagaMasteryArrival=receipt
 return n
}
