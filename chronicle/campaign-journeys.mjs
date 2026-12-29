// Whole journeys through all six worlds, played by the real rules.
//
// Nothing here writes game state. Every order goes through G.transition, every
// crossing through advanceSaga, and a chapter counts as finished only when
// sagaProgress says so. A world that cannot be finished is reported with the
// goal that is missing, what that goal still needs, and orders the game would
// accept at that moment. Atlas then leaves by the game's own retreat, so later
// worlds are tried too; a retreat is never counted as a finished world.
//
// node campaign-journeys.mjs --seeds 824201,7 --lengths micro,session,marathon
//      --players goals,watch --passages steady --jobs 4 --out journeys.jsonl
// Runs already in the --out file are skipped, so a stopped batch can go on.
import {readFileSync,existsSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fork} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';

// The game asks for each file at one stamped address. Asking for the same one
// keeps a single copy of the rules and its caches, whatever the stamp is today.
const text=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const pages=['game.js','watch-model.js','saga-engine.js'].map(text).join('\n');
const load=f=>import('./'+f+(pages.match(new RegExp(f.replace('.','\\.')+'(\\?v=[\\w.-]+)'))?.[1]||''));
const G=await load('game-model.js'),{createEngine}=await load('engine.js'),SAGA=await load('saga-engine.js'),{watchStep}=await load('watch-model.js');
const {chronoDuration,CHRONO_DURATIONS}=await load('chrono-jumps.js'),{parallelForChapter}=await load('parallel-histories.js'),{carryoverOffer}=await load('atlas-saga.js');
const {readSave,packValue}=await load('world-saves.js'),{packItems,stashItems,chronoGems}=await load('atlas-pack.js');
export {G};
export const PASSAGES={steady:['steady'],shelter:['shelter'],peril:['peril'],mixed:['shelter','steady','peril','shelter','steady']};
export const PLAYERS={
 goals:'Reads the chapter goals and gives the orders they need, then lets Watch finish the turn.',
 watch:'The game\'s own Watch, balanced, with adaptive spending. It is not told the chapter goals.',
 science:'Watch with the science focus. It is not told the chapter goals.',
 expansion:'Watch with the expansion focus. It is not told the chapter goals.'
};
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,16);
const pendingGoals=p=>new Set(p.goals.filter(q=>!q.done).map(q=>q.key));

// The same first world as New expedition on the home screen.
export function newExpedition(seed,length){
 const d=chronoDuration(length);
 const book=G.newArchive(seed,true,{id:'random',parallel:parallelForChapter(seed,'stranded',3),culture:true,openingPace:1,pace:d.pace,size:d.size||'compact',rivals:d.rivals??3,difficulty:'normal',turnLimit:d.turnLimit,tacticalRules:2});
 const out=SAGA.beginSaga(G,book,{parallel:true,duration:d.id,profile:3});
 if(out.error)throw Error(out.error);return out.archive
}
const FOCUS=[['cities','expansion'],['worlds','balanced'],['pacts','commerce'],['domestic','commerce'],['maritime','commerce'],['archive','wonders'],['celestial','wonders'],['discoveries','science']];
// What each goal's building or link needs to be known first.
const RESEARCH={archive:'printing',celestial:'astronomy',maritime:'sailing',domestic:'currency',pacts:'currency'};
// Orders a player who reads the goals would give. All are paid for as usual.
export function goalOrders(engine,s,map,p,give){
 const want=pendingGoals(p);
 for(const [key,tech] of Object.entries(RESEARCH)){
  if(!want.has(key)||s.techs.includes(tech)||key==='pacts'&&s.diplomaticLicense)continue;
  const step=G.researchPath(s,tech,false)?.[0];if(step&&s.research!==step)s=give(s,{type:'research',tech:step});break
 }
 if(want.has('pacts'))for(let j=0;j<s.rivals.length;j++){
  if(s.rivals[j].war){const o=G.armisticeOffer(engine,s,s.rivals[j]);if(o?.ready)s=give(s,{type:'peace',rival:j})}
  if(G.directTreatyReady(s,j)&&s.gold>=12)s=give(s,{type:'trade',rival:j})
 }
 const {distance}=G.geometryOf(s),spare=c=>G.PROJECTS[c.project]?.type!=='megaproject'&&c.project!=='settler';
 const build=(key,cities)=>{const c=cities.find(c=>G.availableProject(s,c,key,map));if(c&&c.project!==key)s=give(s,{type:'project',city:c.id,project:key})};
 const strong=()=>[...s.cities].sort((a,b)=>G.economy(engine,s,map,b).prod-G.economy(engine,s,map,a).prod||a.id-b.id);
 if(want.has('cities')&&s.cities.length+s.units.filter(u=>u.type==='settler').length+s.cities.filter(c=>c.project==='settler').length<p.goals.find(q=>q.key==='cities').target)build('settler',strong().filter(c=>c.pop>1&&spare(c)));
 for(const key of ['archive','celestial'])if(want.has(key)&&!s.cities.some(c=>c.project===key))build(key,strong());
 if(want.has('domestic')&&s.cities.length>1&&!s.cities.some(c=>c.buildings.includes('market')||c.project==='market')){
  const near=c=>Math.min(...s.cities.filter(q=>q!==c).map(q=>distance(q.tile,c.tile)));build('market',[...s.cities].sort((a,b)=>near(a)-near(b)||a.id-b.id).filter(spare))}
 if(want.has('maritime'))for(const c of s.cities)if(spare(c)&&c.project!=='harbor'&&G.availableProject(s,c,'harbor',map))s=give(s,{type:'project',city:c.id,project:'harbor'});
 if(want.has('maritime')&&!want.has('cities'))s=settleCoast(engine,s,map,give);
 for(const c of [...s.cities])if(['archive','celestial','harbor','market','settler'].includes(c.project)&&(want.has(c.project)||c.project==='harbor'&&want.has('maritime')||c.project==='market'&&want.has('domestic')||c.project==='settler'&&(want.has('cities')||want.has('maritime')))){
  const price=G.rushPrice(engine,s,c);if(price>0&&s.gold>=price+(want.has('pacts')?12:0))s=give(s,{type:'buy',city:c.id})}
 return s
}
// Why a goal is not met yet, from the state itself.
export function missing(engine,s,map,goal){
 const cities=s.cities,known=G.knownTiles(s),facts={goal:goal.key,have:goal.value,need:goal.target};
 const project=(key,tech)=>({...facts,tech,known:s.techs.includes(tech),techsBefore:G.researchPath(s,tech,false)||[],building:cities.find(c=>c.project===key)?.name||null,cost:G.projectCost(engine,s,key),bestProduction:Math.max(0,...cities.map(c=>G.economy(engine,s,map,c).prod))});
 if(goal.key==='archive')return project('archive','printing');
 if(goal.key==='celestial')return project('celestial','astronomy');
 if(goal.key==='discoveries'){const rate=cities.reduce((n,c)=>n+G.economy(engine,s,map,c).science,0),t=G.TECHS.find(t=>t.id===s.research);return {...facts,sciencePerTurn:rate,researching:s.research,cost:t?engine.runPolicy?G.researchPlanForecast(engine,s,rate).at(0)?.cost:null:null,remaining:G.TECHS.filter(t=>!s.techs.includes(t.id)).map(t=>t.id)}}
 if(goal.key==='cities')return {...facts,settlers:s.units.filter(u=>u.type==='settler').length,building:cities.filter(c=>c.project==='settler').length,knownSites:sites(s,map,known).length};
 if(goal.key==='worlds'){const gates=G.knownGates(s,map);return {...facts,sitesOnMap:map.filter(t=>t.site).length,gatesFound:gates.length,gatesAwake:gates.filter(g=>g.attuned).length,batteryCharge:s.traveler?.charge??0,atlasHealth:s.units.filter(u=>u.type==='traveler').map(G.health)[0]??0}}
 if(goal.key==='pacts')return {...facts,currency:s.techs.includes('currency')||!!s.diplomaticLicense,met:s.rivals.filter(r=>!r.defeated&&r.cities.some(c=>known.has(c.tile))).length,atWar:s.rivals.filter(r=>r.war).map(r=>r.name),ready:s.rivals.filter((_,j)=>G.directTreatyReady(s,j)).length,gold:s.gold};
 if(goal.key==='domestic'||goal.key==='maritime'){const {distance}=G.geometryOf(s),kind=goal.key==='domestic'?'market':'harbor',have=cities.filter(c=>c.buildings.includes(kind));
  return {...facts,tech:goal.key==='domestic'?'currency':'sailing',known:s.techs.includes(goal.key==='domestic'?'currency':'sailing'),[kind+'s']:have.length,coastalCities:cities.filter(c=>G.coastalCity(s,c,map)).length,...(goal.key==='maritime'?{knownPortSites:portSites(s,map).size}:{}),distances:cities.flatMap((a,i)=>cities.slice(i+1).map(b=>distance(a.tile,b.tile)))}}
 return facts
}
const land=t=>!['water','mountain'].includes(t.terrain);
function sites(s,map,known){
 const geo=G.geometryOf(s),own=G.owners(s),towns=[...s.cities,...s.rivals.flatMap(r=>r.cities)];
 return [...known].filter(k=>land(map[k])&&!(own[k]>0)&&G.cityStateSettlementClear(s,k,geo)&&towns.every(c=>geo.distance(c.tile,k)>=3))
}
// Where a second port could stand: known coast that known, open water joins to
// a coastal city within the ten hexes a harbor can reach. The game's own lane rule.
export function portSites(s,map){
 const geo=G.geometryOf(s),known=G.knownTiles(s),own=G.owners(s),found=new Map(),open=new Set(sites(s,map,known));
 const sea=k=>map[k].terrain==='water'&&known.has(k)&&own[k]<=0;
 for(const c of s.cities){
  const d=new Map(),queue=[];for(const k of geo.adjacent(c.tile))if(sea(k)){d.set(k,1);queue.push(k)}
  for(let i=0;i<queue.length;i++)for(const k of geo.adjacent(queue[i])){
   if(sea(k)&&!d.has(k)&&d.get(queue[i])<9){d.set(k,d.get(queue[i])+1);queue.push(k)}
   else if(open.has(k)&&d.get(queue[i])+1<=10&&!(found.get(k)<=d.get(queue[i])+1))found.set(k,d.get(queue[i])+1)
  }
 }
 return found
}
const joined=(s,map)=>{const {distance}=G.geometryOf(s),coast=s.cities.filter(c=>G.coastalCity(s,c,map));return coast.some((a,i)=>coast.slice(i+1).some(b=>distance(a.tile,b.tile)<=10))};
// A settler for the second port. She walks known ground only, like any other unit.
function settleCoast(engine,s,map,give){
 if(joined(s,map))return s;
 const coastal=s.cities.some(c=>G.coastalCity(s,c,map)),ports=coastal?[...portSites(s,map).keys()]:sites(s,map,G.knownTiles(s)).filter(k=>G.geometryOf(s).adjacent(k).some(n=>map[n].terrain==='water'));
 const settler=s.units.find(u=>u.type==='settler');
 if(!settler){
  if(!ports.length||s.cities.some(c=>c.project==='settler'))return s;
  const c=[...s.cities].filter(c=>c.pop>1).sort((a,b)=>G.economy(engine,s,map,b).prod-G.economy(engine,s,map,a).prod||a.id-b.id)[0];
  return c?give(s,{type:'project',city:c.id,project:'settler'}):s
 }
 if(ports.includes(settler.tile))return give(s,{type:'settle',unit:settler.id});
 if(!settler.mp)return s;
 const plan=G.travelPlan(engine,s,map,settler.tile,{knownOnly:true}),target=ports.filter(k=>plan.dist.has(k)).sort((a,b)=>plan.dist.get(a)-plan.dist.get(b)||a-b)[0];
 if(target===undefined)return s;
 s=give(s,{type:'move',unit:settler.id,tile:target,knownOnly:true});
 const now=s.units.find(u=>u.id===settler.id);
 return now.tile===target?give(s,{type:'settle',unit:now.id}):now.mp?give(s,{type:'hold',unit:now.id}):s
}
// Orders the game accepts right now that bear on a missing goal.
export function legalOrders(engine,s,map,goals){
 const list=[],keys=new Set(goals),add=o=>{if(!G.transition(engine,s,map,o).error)list.push(o)};
 for(const c of s.cities)for(const [goal,projects] of [['archive',['archive']],['celestial',['celestial']],['maritime',['harbor']],['domestic',['market']],['cities',['settler']],['discoveries',['library','academy','press']]])if(keys.has(goal)||goal==='cities'&&keys.has('maritime')&&!joined(s,map))for(const project of projects)if(G.availableProject(s,c,project,map))add({type:'project',city:c.id,project});
 if(keys.has('cities')||keys.has('maritime'))for(const u of s.units.filter(u=>u.type==='settler'))add({type:'settle',unit:u.id});
 if(['discoveries','archive','celestial','maritime','domestic','pacts'].some(k=>keys.has(k)))for(const t of G.TECHS)if(G.availableTech(s,t))add({type:'research',tech:t.id});
 if(keys.has('pacts'))s.rivals.forEach((_,j)=>{add({type:'trade',rival:j});add({type:'peace',rival:j})});
 if(keys.has('worlds')){const o=G.heroJourneyOrder(engine,s,map);if(o)add(o);for(const g of G.expeditionOptions(s,map))g.world.choices.forEach((_,choice)=>add({type:'expedition',tile:g.tile,choice,unit:s.units.find(u=>u.type==='traveler').id}))}
 for(const c of s.cities)if(c.project)add({type:'buy',city:c.id});
 return list
}
function luggage(s){
 const offer=carryoverOffer(s),best=offer.companions[0];
 return {artifacts:offer.artifacts.slice(-2).map(a=>a.id),companions:best?[best.id]:[],knowledge:offer.knowledge.slice(-1)}
}
export async function playJourney({seed=824201,length='marathon',player='goals',passage='steady',capFactor=2,cap=null,rules=null,onChapter=()=>{}}={}){
 if(!PLAYERS[player]||!PASSAGES[passage])throw Error('Unknown player or passage');
 const engine=await createEngine(rules??text('game.sp')),d=chronoDuration(length),limit=cap??Math.round(d.turns*capFactor),routes=PASSAGES[passage],chapters=[];
 let a=newExpedition(seed,length),jumps=0;
 while(!SAGA.sagaFinished(a)){
  let s=G.current(a),turns=0,given=0,refused=0,quiet=0,longest=0;const map=G.campaignMap(s),startTechs=s.techs.length,reached={},began=performance.now();
  const give=(s,order)=>{const r=G.transition(engine,s,map,order);if(r.error){refused++;return s}given++;return r.state};
  if(s.landing){const settler=s.units.find(u=>u.type==='settler'),first=G.transition(engine,s,map,{type:'settle',unit:settler.id});if(first.error)throw Error('No first city: '+first.error);s=first.state;a=G.commit(a,s)}
  let p=SAGA.sagaProgress(G,a,map);const id=p.chapter.id,mark=()=>{for(const q of p.goals)if(q.done)reached[q.key]??=turns};mark();
  while(!p.complete&&!s.victory&&p.atlasAlive&&turns<limit){
   let q=s;const want=pendingGoals(p);
   if(player==='goals')q=goalOrders(engine,s,map,p,give);
   const focus=player==='goals'?FOCUS.find(([k])=>want.has(k))?.[1]||'balanced':player==='watch'?'balanced':player;
   const next=watchStep(engine,q,map,focus,{encounters:true,adaptive:player!=='goals'}).state;
   if(next.turn!==s.turn+1)throw Error('The turn did not advance in '+id);
   quiet=next.techs.length===s.techs.length&&next.cities.length===s.cities.length&&(next.expeditions||[]).length===(s.expeditions||[]).length?quiet+1:0;longest=Math.max(longest,quiet);
   s=next;a=G.commit(a,s,true);turns++;p=SAGA.sagaProgress(G,a,map);mark()
  }
  const lost=s.victory.startsWith('Defeat')||!p.atlasAlive,open=p.goals.filter(q=>!q.done),won=p.complete&&!lost;
  const row={chapter:id,passage:s.chronoJump?.id||'landing',history:s.scenario?.parallel||null,worldSeed:s.seed,size:s.scenario?.size||'compact',rivals:s.rivals.length,pace:G.paceKey(s),planned:d.turns,turns,result:won?'finished':lost?'lost':'stalled',...(lost?{how:p.atlasAlive?s.victory:'Atlas fell'}:{}),
   goals:p.goals.map(q=>({key:q.key,value:q.value,target:q.target,turn:reached[q.key]??null})),startTechs,cities:s.cities.length,longestQuiet:longest,orders:{given,refused},ms:Math.round(performance.now()-began),state:digest(s),
   ...(won?{}:{missing:open.map(q=>missing(engine,s,map,q)),legal:lost?[]:legalOrders(engine,s,map,open.map(q=>q.key)).slice(0,24)})};
  const retreat=SAGA.sagaRetreatStatus(G,a,p);
  if(!won&&!retreat.allowed){chapters.push(row);onChapter(row);return summary({seed,length,player,passage,limit},chapters,false)}
  const out=SAGA.advanceSaga(G,engine,a,{...luggage(s),jump:routes[jumps++%routes.length],duration:d.id,openingPace:1,tacticalRules:2,evacuate:!won});
  if(out.error)throw Error(out.error+' in '+id);
  if(!!out.archive.saga.completed[id].lost!==!won)throw Error('A lost world was counted as finished');
  const saved=readSave(packValue(out.archive));if(digest(saved)!==digest(out.archive))throw Error('The save differs after '+id);
  const landing=G.current(saved);row.pack=[packItems(landing).length,stashItems(landing).length,chronoGems(landing)];
  chapters.push(row);onChapter(row);a=saved
 }
 return summary({seed,length,player,passage,limit},chapters,true)
}
function summary(run,chapters,reachedEnd){
 return {...run,reachedEnd,earned:reachedEnd&&chapters.every(q=>q.result==='finished'),finished:chapters.filter(q=>q.result==='finished').length,lost:chapters.filter(q=>q.result==='lost').length,stalled:chapters.filter(q=>q.result==='stalled').length,turns:chapters.reduce((n,q)=>n+q.turns,0),chapters}
}
const keyOf=q=>[q.seed,q.length,q.player,q.passage].join('/');
if(process.argv[2]==='--child'){
 process.on('message',async job=>{try{process.send({row:await playJourney(job)})}catch(err){process.send({row:{...job,error:err.stack}})}});
}else if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const arg=(k,v)=>{const i=process.argv.indexOf('--'+k);return i<0?v:process.argv[i+1]},list=(k,v)=>arg(k,v).split(',');
 const out=arg('out',null),done=new Set(out&&existsSync(out)?readFileSync(out,'utf8').split('\n').filter(Boolean).map(x=>keyOf(JSON.parse(x))):[]),jobs=[];
 for(const length of list('lengths','marathon'))for(const seed of list('seeds','824201').map(Number))for(const player of list('players','goals'))for(const passage of list('passages','steady')){
  if(!CHRONO_DURATIONS.some(d=>d.id===length))throw Error('Unknown length '+length);
  const job={seed,length,player,passage,capFactor:Number(arg('cap-factor','2'))};if(!done.has(keyOf(job)))jobs.push(job)}
 let bad=0;const report=row=>{if(!row.earned)bad++;if(out)appendFileSync(out,JSON.stringify(row)+'\n');console.log(keyOf(row)+' '+(row.error?'ERROR '+row.error.split('\n')[0]:row.chapters.map(q=>q.chapter+' '+q.result+' '+q.turns+(q.missing?.length?' ['+q.missing.map(m=>m.goal+' '+m.have+'/'+m.need).join(', ')+']':'')+(q.how?' ('+q.how+')':'')).join(' · ')))};
 await Promise.all(Array.from({length:Math.min(jobs.length,Number(arg('jobs','1')))},()=>new Promise(resolve=>{
  const child=fork(fileURLToPath(import.meta.url),['--child']),next=()=>{const job=jobs.shift();if(!job){child.disconnect();resolve();return}child.send(job)};
  child.on('message',m=>{report(m.row);next()});child.on('error',err=>{console.error(err);resolve()});next()})));
 if(bad)process.exitCode=1
}
