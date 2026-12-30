// Culture advances independently of science. Completed civics open policies;
// only a limited selection changes an economy. No mandatory end-turn prompts.
const node=(id,name,branch,tier,cost,req,policy,effect,inspiration)=>Object.freeze({id,name,branch,tier,cost,req,policy,effect,inspiration})
export const CIVICS=Object.freeze([
 node('oral','Oral traditions','founding',0,4,[],'Keepers of memory',[['capital',3,1]],null),
 node('commons','Village assemblies','governance',1,8,['oral'],'Shared commons',[['all',0,1]],'twoCities'),
 node('charters','City charters','governance',2,12,['commons'],'Municipal wards',[['pop3',1,2]],'pop3'),
 node('law','Public law','governance',3,20,['charters'],'Civic records',[['monument',2,2]],'monument'),
 node('federal','Federated councils','governance',4,28,['law','routes'],'Common interests',[['peacePact',3,2]],'pact'),
 node('service','Civil service','governance',5,40,['federal'],'Public works',[['workshop',1,3]],'threeCities'),
 node('constitution','Constitutional order','governance',6,56,['service','education'],'Social contract',[['pop6',0,2],['pop6',1,2]],'pop6'),
 node('barter','Exchange customs','commerce',1,8,['oral'],'Market day',[['all',2,1]],'market'),
 node('guilds','Professional guilds','commerce',2,12,['barter'],'Master craftsmen',[['workshop',1,2]],'workshop'),
 node('routes','Trading leagues','commerce',3,20,['guilds'],'Merchant networks',[['market',2,3]],'pact'),
 node('maritime-law','Maritime law','commerce',4,28,['routes','charters'],'Port authorities',[['harbor',2,3],['harbor',0,1]],'harbor'),
 node('cooperatives','Industrial cooperatives','commerce',5,40,['maritime-law'],'Industrial syndicates',[['foundry',1,4]],'foundry'),
 node('public-credit','Public credit','commerce',6,56,['cooperatives','law'],'National banks',[['market',2,4],['market',3,1]],'banking'),
 node('apprentices','Apprenticeships','knowledge',1,8,['oral'],'Mentor halls',[['capital',1,2]],'builder'),
 node('scribes','Written traditions','knowledge',2,12,['apprentices'],'Public scribes',[['library',3,2]],'writing'),
 node('education','Public education','knowledge',3,20,['scribes'],'Common schools',[['pop3',3,2]],'library'),
 node('printing-societies','Printing societies','knowledge',4,28,['education','guilds'],'Free presses',[['press',3,4]],'printing'),
 node('colleges','Universities','knowledge',5,40,['printing-societies'],'Research colleges',[['academy',3,3],['academy',1,1]],'academy'),
 node('open-knowledge','Open knowledge','knowledge',6,56,['colleges','federal'],'Public scholarship',[['all',3,2],['all',2,1]],'twoWorlds')
])
export const CIVIC_BY_ID=Object.freeze(Object.fromEntries(CIVICS.map(q=>[q.id,q])))
// Institutions combine discoveries from different branches. Each is a policy,
// not another required technology: adopting one spends a regular slot and
// excludes its source policies, so no one can double-count their benefits.
const institution=(id,policy,branch,tier,requires,effect,detail)=>Object.freeze({
 id,policy,branch,tier,requires:Object.freeze(requires),effect:Object.freeze(effect.map(Object.freeze)),detail,institution:true
})
export const INSTITUTIONS=Object.freeze([
 institution('institution-freeholds','Freehold councils','governance',1,['commons','barter'],[['all',0,2],['all',2,-1]],'Feed growing towns by shifting revenue to households. Works even without buildings.'),
 institution('institution-craft','Chartered workshops','commerce',2,['charters','guilds'],[['pop3',1,1],['workshop',1,3],['workshop',2,-1]],'Organize skilled labor in developed towns; workshops exchange gold for production.'),
 institution('institution-granary','Public granaries','governance',3,['commons','education'],[['pop3',0,3],['pop3',1,-1]],'Prioritize food security over construction in towns of population 3+.'),
 institution('institution-republic','Merchant republic','commerce',3,['law','routes'],[['market',2,4],['market',1,-1],['peacePact',2,1]],'Tax active markets and benefit from peace, at the cost of some market-city production.'),
 institution('institution-admiralty','Admiralty boards','commerce',4,['maritime-law','law'],[['harbor',1,3],['harbor',2,3],['harbor',0,-1]],'Direct coastal provisions to shipping, construction and commercial activity.'),
 institution('institution-scholarship','Scholarly estates','knowledge',4,['education','guilds'],[['library',3,4],['library',2,-1],['academy',3,2],['academy',1,-1]],'Fund established schools with treasury income and workshop time.'),
 institution('institution-industry','Industrial guild compact','governance',5,['service','cooperatives'],[['foundry',1,5],['foundry',2,-2],['workshop',1,1]],'Give industrial cities an intensive production focus, with a higher treasury cost.'),
 institution('institution-federation','Research federation','knowledge',6,['constitution','open-knowledge'],[['all',3,2],['all',2,-1],['pop6',3,2],['pop6',0,1]],'Share scientific institutions everywhere; the largest cities gain more knowledge and food.')
])
export const POLICY_BY_ID=Object.freeze({...CIVIC_BY_ID,...Object.fromEntries(INSTITUTIONS.map(q=>[q.id,q]))})
export function policyUnlocked(s,id){
 const q=POLICY_BY_ID[id],learned=s.culture?.completed??[];
 return !!q&&(q.institution?q.requires.every(k=>learned.includes(k)):learned.includes(id))
}
export const availablePolicies=s=>[...(s.culture?.completed??[]).filter(id=>POLICY_BY_ID[id]&&!POLICY_BY_ID[id].institution),...INSTITUTIONS.filter(q=>policyUnlocked(s,q.id)).map(q=>q.id)]
const policySources=id=>POLICY_BY_ID[id]?.requires??[id]
export const policiesConflict=(a,b)=>a!==b&&policySources(a).some(id=>policySources(b).includes(id))

export const CIVIC_BRANCHES=Object.freeze({founding:'Foundations',governance:'Governance',commerce:'Commerce',knowledge:'Knowledge'})
export const CIVIC_YIELDS=['food','production','gold','science']
const inspirationLabels={twoCities:'Found two cities',threeCities:'Found three cities',pop3:'Grow a city to population 3',pop6:'Grow a city to population 6',pact:'Sign a peaceful treaty',monument:'Build a Monument',market:'Build a Market',workshop:'Build a Workshop',harbor:'Build a Harbor',foundry:'Build a Foundry',banking:'Discover Banking',builder:'Have a Builder',writing:'Discover Writing',library:'Build a Library',printing:'Discover Printing',academy:'Build an Academy',twoWorlds:'Explore two other worlds'}
export const inspirationText=q=>inspirationLabels[q.inspiration]??''
export const initialCulture=(auto=true)=>({points:0,study:null,completed:[],policies:[],inspired:[],auto})
export const civicSlots=s=>1+(s.culture?.completed.some(id=>CIVIC_BY_ID[id]?.tier>=2)?1:0)+(s.culture?.completed.some(id=>CIVIC_BY_ID[id]?.tier>=4)?1:0)
export const civicAvailable=(s,q)=>!!q&&!!s.culture&&!s.culture.completed.includes(q.id)&&q.req.every(id=>s.culture.completed.includes(id))
const factSet=s=>{const f=new Set(),cs=s.cities??[],buildings=new Set(cs.flatMap(c=>c.buildings??[]));for(const k of buildings)f.add(k);for(const k of s.techs??[])f.add(k)
 if(cs.length>=2)f.add('twoCities');if(cs.length>=3)f.add('threeCities');if(cs.some(c=>c.pop>=3))f.add('pop3');if(cs.some(c=>c.pop>=6))f.add('pop6')
 if((s.rivals??[]).some(r=>r.treaty&&!r.war&&!r.defeated))f.add('pact')
 if((s.units??[]).some(u=>u.type==='builder'))f.add('builder');if(new Set((s.expeditions??[]).map(q=>q.world)).size>=2)f.add('twoWorlds');return f
}
// When a worker begins with a saved pre-civics ruleset, the exact reference is
// used only for an unknown word. Existing new and customized rules still execute.
function run(engine,word,args,reference){if(!engine)return reference(...args);try{return engine.runPolicy(word,args)}catch(e){if(String(e.message).includes('effectful or unknown word '+word))return reference(...args);throw e}}
export function culturePerTurn(engine,s,programCulture=0){
 if(!s.cities?.length)return 0
 return s.cities.reduce((n,c)=>n+run(engine,'culture-yield',[c.pop,Number(c.buildings.includes('monument')),Number(c.buildings.includes('library')),Number(c.buildings.includes('academy'))],(pop,mon,lib,acad)=>1+Number(pop>=3)+Number(pop>=6)+2*mon+lib+acad),0)+Number((s.rivals??[]).some(r=>r.treaty&&!r.war&&!r.defeated))+(s.unityRules===1?run(engine,'unity-culture-bonus',[s.society?.cohesion??60,s.cities.length],(unity,cities)=>unity>=85?cities:0):0)+programCulture
}
export function civicQuote(engine,s,q){
 const scale=s.pace==='marathon'||s.scenario?.pace==='marathon'?3:1,inspired=!!q.inspiration&&(!!s.culture?.inspired.includes(q.id)||factSet(s).has(q.inspiration)),base=q.cost*scale
 const cost=run(engine,'civic-cost',[q.cost,scale,Number(inspired)],(cost,scale,flag)=>cost*scale-(cost*scale/4)*flag)
 return {base,cost,inspired,remaining:Math.max(0,cost-(s.culture?.points||0))}
}
function matches(s,c,condition){
 if(condition==='all')return true
 if(condition==='capital')return c.id===s.cities[0]?.id
 if(condition==='pop3')return c.pop>=3
 if(condition==='pop6')return c.pop>=6
 if(condition==='peacePact')return(s.rivals??[]).some(r=>r.treaty&&!r.war&&!r.defeated)
 return c.buildings.includes(condition)
}
const bonusFor=(s,c,q)=>{const v=[0,0,0,0];if(q)for(const [condition,kind,value] of q.effect)if(matches(s,c,condition))v[kind]+=value;return v}
export function policyPreview(s,id){const q=POLICY_BY_ID[id];return s.cities.reduce((sum,c)=>bonusFor(s,c,q).map((n,i)=>n+sum[i]),[0,0,0,0])}
// Rank many policies against one set of cities. Their integer bonuses are
// sums of independent conditions, so count each condition once per ranking.
// Keep the normal preview for tiny portfolios and any non-integer custom rule.
export function policyPortfolioPreview(s,ids){
 if(s.cities.length<3||ids.length<6)return ids.map(id=>policyPreview(s,id));
 const counts=new Map(),count=condition=>{
  let n=counts.get(condition);
  if(n===undefined){n=s.cities.reduce((total,c)=>total+Number(matches(s,c,condition)),0);counts.set(condition,n)}
  return n
 };
 return ids.map(id=>{
  const q=POLICY_BY_ID[id];if(!q||q.effect.some(([, ,n])=>!Number.isSafeInteger(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER/(s.cities.length*q.effect.length)))return policyPreview(s,id);
  const out=[0,0,0,0];for(const [condition,kind,n] of q.effect)out[kind]+=count(condition)*n;
  return out
 })
}
export function applyCivicBonuses(engine,s,c,base){
 const ids=s.culture?.policies;if(!ids?.length)return base
 const bonus=ids.reduce((sum,id)=>bonusFor(s,c,POLICY_BY_ID[id]).map((n,i)=>n+sum[i]),[0,0,0,0]);if(!bonus.some(Boolean))return base
 const adjusted=run(engine,'civic-bonus',[...base,...bonus],(food,prod,gold,sci,a,b,c,d)=>[food+a,prod+b,gold+c,sci+d])
 // The new exchange policies cannot deplete a yield below zero. Leave
 // pre-institution saved rule behavior unchanged for ordinary policies.
 return ids.some(id=>POLICY_BY_ID[id]?.institution)?adjusted.map(n=>Math.max(0,n)):adjusted
}
const focusBranch={growth:'governance',industry:'commerce',commerce:'commerce',science:'knowledge',military:'governance',wonders:'commerce',expansion:'governance'}
const weights={growth:[5,2,1,1],industry:[1,5,1,2],commerce:[1,2,5,1],science:[1,1,1,5],military:[1,5,2,1],wonders:[1,5,1,2],expansion:[4,3,1,1]}
const value=(s,id,focus)=>policyPreview(s,id).reduce((n,v,i)=>n+v*(weights[focus]??[2,2,2,2])[i],0)
function chosenStudy(engine,s,focus){
 const wanted=focusBranch[focus]??'governance'
 return CIVICS.filter(q=>civicAvailable(s,q)).map(q=>({id:q.id,score:run(engine,'civic-priority',[q.branch===wanted?1:0,q.tier,value(s,q.id,focus),civicQuote(engine,s,q).cost],(preferred,tier,benefit,cost)=>preferred*10+benefit*2+tier*2-cost/20)})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))[0]?.id??null
}
export function policyChoice(s,id){
 const old=s.culture?.policies??[],active=old.includes(id),unlocked=policyUnlocked(s,id)
 if(!unlocked&&!active)return {ok:false,active:false,reason:'Complete the required civics first.',replace:[],delta:[0,0,0,0],next:old}
 const replace=active?[id]:old.filter(k=>policiesConflict(id,k))
 const next=old.filter(k=>!replace.includes(k))
 if(!active&&next.length>=civicSlots(s))return {ok:false,active,reason:'Remove a policy before filling this slot.',replace:[],delta:[0,0,0,0],next:old}
 if(!active)next.push(id)
 const delta=(active?[0,0,0,0]:policyPreview(s,id)).slice()
 for(const replaced of replace)policyPreview(s,replaced).forEach((n,i)=>delta[i]-=n)
 return {ok:true,active,reason:'',replace,delta,next}
}
// At most three slots. Greedy is exact before institutions unlock; after
// that, compare compatible portfolios, because a strong institution may
// block two even stronger ordinary policies. Sorted upper bounds prune
// almost every branch once the best attainable score is known.
export function chosenPolicies(s,focus){
 const ids=availablePolicies(s),previews=policyPortfolioPreview(s,ids),w=weights[focus]??[2,2,2,2];
 const ranked=ids.map((id,j)=>({id,score:previews[j].reduce((n,v,i)=>n+v*w[i],0)}))
   .filter(q=>!POLICY_BY_ID[q.id].institution||q.score>0)
   .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)),slots=civicSlots(s),greedy=[]
 let greedyScore=0
 for(const q of ranked)if(greedy.length<slots&&!greedy.some(id=>policiesConflict(id,q.id))){greedy.push(q.id);greedyScore+=q.score}
 if(!ranked.some(q=>POLICY_BY_ID[q.id].institution))return greedy
 let best=greedy,bestScore=greedyScore
 function search(index,chosen,score){
  if(score>bestScore){bestScore=score;best=chosen}
  const remaining=slots-chosen.length
  if(!remaining)return
  let upper=score
  for(let i=index;i<Math.min(index+remaining,ranked.length);i++)upper+=ranked[i].score
  if(upper<=bestScore)return
  for(let i=index;i<ranked.length;i++){
   const q=ranked[i]
   if(!chosen.some(id=>policiesConflict(id,q.id)))search(i+1,[...chosen,q.id],score+q.score)
  }
 }
 search(0,[],0)
 // Retain useful zero-yield ordinary choices in the unused slots, as before.
 for(const q of ranked)if(best.length<slots&&!best.includes(q.id)&&!best.some(id=>policiesConflict(id,q.id)))best=[...best,q.id]
 return best
}
// One civic at most per turn, even after a large culture stockpile.
export function advanceCulture(engine,s,log=()=>{},programCulture=0){
 if(!s.culture||!s.cities.length)return
 const c=s.culture={...s.culture,completed:[...s.culture.completed],policies:[...s.culture.policies],inspired:[...s.culture.inspired]}
 const facts=factSet(s),focus=c.focus??s.focus??'balanced'
 for(const q of CIVICS)if(q.inspiration&&facts.has(q.inspiration)&&!c.completed.includes(q.id)&&!c.inspired.includes(q.id))c.inspired.push(q.id)
 if(c.study&&!civicAvailable(s,CIVIC_BY_ID[c.study]))c.study=null
 if(c.auto&&!c.study)c.study=chosenStudy(engine,s,focus)
 c.points+=culturePerTurn(engine,s,programCulture)
 if(c.study){const q=CIVIC_BY_ID[c.study],cost=civicQuote(engine,s,q).cost;if(c.points>=cost){c.points-=cost;c.completed.push(q.id);c.study=null;log(s,'Civic completed: '+q.name+' · '+q.policy+' unlocked.');if(c.auto)c.study=chosenStudy(engine,s,focus)}}
 if(c.auto)c.policies=chosenPolicies(s,focus)
}
export function civicAction(s,action){
 if(!s.cities.length)return 'Found your first city.'
 if(action.type==='culture-start'){if(s.culture)return 'Culture already active.';s.culture=initialCulture(true);return ''}
 if(!s.culture)return 'Begin civic development first.'
 const c=s.culture
 if(action.type==='civic-study'){
  if(!civicAvailable(s,CIVIC_BY_ID[action.key]))return 'Complete the prerequisites first.'
  s.culture={...c,study:action.key,auto:false};return ''
 }
 if(action.type==='civic-focus'){if(!['balanced','growth','industry','commerce','science','military','wonders','expansion'].includes(action.key))return 'Choose a valid civic focus.';s.culture={...c,focus:action.key,auto:true};return ''}
 if(action.type==='civic-auto'){s.culture={...c,auto:!c.auto};return ''}
 if(action.type==='civic-policy'){
  const pick=policyChoice(s,action.key)
  if(!pick.ok)return pick.reason
  s.culture={...c,auto:false,policies:pick.next};return ''
 }
 return 'Unknown civic order.'
}
