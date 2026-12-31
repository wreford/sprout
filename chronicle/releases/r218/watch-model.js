import {firstHourStatus} from './first-hour.js';
import {bestEquipmentUpgrade} from './atlas-pack.js';
import {UNION_ART} from './broken-union.js';
import {chooseRebuild,REBUILD_ART,REBUILD_ROUTES} from './rebuilding.js';
import {otherTravellerOffer} from './other-traveller.js';
import {companionPortrait} from './companion-portraits.js';
import {chooseRomanPolicy,ROMAN_CHOICES,ROME_ART} from './roman-crisis.js?v=104-rome';
import {chooseHarvest,HARVEST_ART,HARVEST_CHOICES} from './harvest-crisis.js?v=99-harvest';
import {TECH_ART} from './research-view.js?v=94-research';
import {CIVIC_BY_ID} from './civics.js?v=96-journeys';
// The spectator runs the actual immutable campaign, not a canned story.
// No storage, timers, DOM or rendering in this module.
import {ATLAS_SCENES,projectChapters,PROJECT_CHAPTERS} from './atlas-scenes.js?v=92-culture';
import * as G from './game-model.js?v=99-harvest';
import {planAutomation,DEFAULT_AUTO,knownReachable,settlementOpportunity} from './automation.js?v=99-harvest';
export const WATCH_FOCI=['balanced','growth','industry','science','expansion','commerce','wonders','military'];
const settings=focus=>({...DEFAULT_AUTO,focus,research:true,production:true,scouts:true,builders:true,settlers:true,allowTrade:true,train:true,military:true,attack:true,patrol:true,heal:true,trainMilitary:true,horizon:8});
export function watchStart(engine,seed,{story=false,scenario=null}={}){
 const initial=G.newLanding(seed,scenario),landing=story?G.freeze({...initial,campaign:{...initial.campaign,rivalGrace:Math.max(initial.campaign.rivalGrace||0,40*G.gamePace(initial).turnScale)}}):initial,map=G.campaignMap(landing),settler=landing.units.find(u=>u.type==='settler');
 const out=G.transition(engine,landing,map,{type:'settle',unit:settler.id});if(out.error)throw Error(out.error);
 return {state:out.state,map,events:collectWatchEvents(landing,out.state,map,[])}
}
export function watchHeroOrder(engine,s,map,focus,stable=true){
 const hero=s.units.find(u=>u.type==='traveler');if(!hero)return null;
 const trade=otherTravellerOffer(s,map);if(trade?.useful&&trade.affordable&&!trade.used&&s.science-trade.cost>=20&&(trade.target!==null||s.traveler.charge<=2))return {type:'other-traveller-trade'};
 if(!hero.mp)return null;
 if(s.frontierPressure===1&&hero.frontierWarned?.turn===s.turn){const risk=G.frontierPressureRisk(engine,s,map,hero);if(!risk)return null;const escape=G.frontierWithdrawal(engine,s,map,hero);if(escape)return escape}
 const encounter=s.frontierEncounters===1&&G.combatTargets(s,hero).filter(t=>t.kind==='hostile').map(t=>({t,v:G.attackPreview(s,map,hero,t,engine)})).filter(({v})=>v.remainingHP>=50&&v.damage>=v.counter*1.2).sort((a,b)=>b.v.damage-b.v.counter-a.v.damage+a.v.counter||a.t.id-b.t.id)[0];if(encounter)return {type:'attack',unit:hero.id,rival:-1,target:encounter.t.id,kind:'hostile'};
 const command=G.heroCommandOrder(engine,s,map,focus);if(command)return command;
 const charter=G.riverCharterOrder(engine,s,map);if(charter)return charter;
 const call=G.vowVisitPlan(engine,s,map,{commitRoute:stable});if(call&&(stable||call.order))return call.order;
 const routes=G.expeditionOptions(s,map);
 if(routes.length){
  let best=null,score=-Infinity;
  for(const g of routes)for(let i=0;i<g.world.choices.length;i++)for(const legendary of s.legendaryRoutesVersion===1?[false,true]:[false]){
   const p=G.expeditionChoice(engine,s,g.world,i,g.tile,legendary);if(!p||!p.affordable||p.requiresCity||G.health(hero)<=p.hp+20)continue;
   const value=engine.runPolicy('expedition-value',[p.science,p.gold,p.hp,p.legacy||'',focus])+engine.runPolicy('relic-family-value',[p.family.count,p.family.id,focus])+engine.runPolicy('expedition-boon-value',[p.food,p.production,p.heal,p.revealed,p.recruit?G.projectCost(engine,s,p.recruit):0,p.recruit?s.units.filter(u=>u.type===p.recruit).length:0,p.recruit||'',p.charge,focus])+(p.companion?engine.runPolicy('companion-value',[...G.companionStats({companion:p.companion},engine),focus]):0)+(p.errand?engine.runPolicy('errand-worth',[p.errand.pays,p.errand.amount,focus]):0);
   const net=value+(p.legendary?.gem?6:0)-(p.legendary?.item?5:0);if(net>score){score=net;best={type:'expedition',tile:g.tile,choice:i,unit:hero.id,...(legendary?{legendary:true}:{})}}
  }
  if(best)return best
 }
 const seek=G.heroJourneyPlan(engine,s,map,{commitRoute:stable});if(seek)return seek.order; // A waiting route is not a reason to wander.
 // Once known gateways are accounted for, explore the visible frontier.
 const shown=new Set(s.explored),reachable=knownReachable(engine,s,map,hero);
 const visited=new Set(s.sites||[]),sight=stable?G.sightRadius(hero,engine):2,geo=G.geometryOf(s),ranked=[...reachable].flatMap(([tile,cost])=>{
  const fresh=geo.around(tile,sight).filter(k=>!shown.has(k)).length,site=!!(map[tile].ruin||(!s.ruinSites&&map[tile].site))&&(!stable||!visited.has(tile));
  return !stable||fresh||site?[{tile,score:engine.runPolicy('scout-priority',[fresh,cost,site])}]:[];
 }).filter(q=>q.score>0).sort((a,b)=>b.score-a.score||a.tile-b.tile);
 return ranked.length?{type:'move',unit:hero.id,tile:ranked[0].tile,knownOnly:true}:null
}
// At most one discovery finishes each turn, however much science is stored. Once
// the store and this turn's income pay for the next one, more science buys
// nothing. The science route then makes every other choice (finds, buildings,
// land and gates) as Balanced does, until the store runs low. It goes on
// choosing what to discover, and what to trade, as the science style.
export function watchStyle(engine,s,map,focus){
 if(focus!=='science'||!s.cities.length||s.victory)return focus;
 const next=G.techCatalog(s).filter(t=>s.research?t.id===s.research:G.availableTech(s,t));if(!next.length)return 'balanced';
 const income=G.extraScience(s,engine)+s.cities.reduce((n,c)=>n+G.economy(engine,s,map,c).science,0);
 return s.science+income>=Math.min(...next.map(t=>G.researchQuote(engine,s,t).cost))?'balanced':focus
}
// Watch owns its own treasury. Spend on an occupied project only when it
// removes real turns from a settlement or reachable end-game milestone. No
// purchase in normal player automation, and no new game action or hidden data.
export function watchInvestment(engine,s,map,focus){
 if(!s.cities.length||s.victory||s.campaign?.freeplay)return null;
 const cities=s.cities.length,goal=s.campaign?.victory||'all',wonders=new Set(s.cities.flatMap(c=>c.buildings).filter(k=>G.PROJECTS[k]?.type==='megaproject'));
 const settlers=s.units.filter(u=>u.type==='settler').length,options=[];
 for(const c of s.cities){
  const key=c.project;if(!key||!G.availableProject(s,c,key,map))continue;
  const kind=key==='settler'&&cities+settlers<3?'expand':cities>=3&&((key==='celestial'&&['all','celestial'].includes(goal))||(G.PROJECTS[key].type==='megaproject'&&!wonders.has(key)&&wonders.size===3&&s.techs.length>=5&&['all','heritage'].includes(goal)))?'finish':null;
  if(!kind)continue;
  const cost=G.rushPrice(engine,s,c);if(cost<=0||cost>s.gold)continue;
  const eta=G.projectEstimate(engine,c.production,G.economy(engine,s,map,c).prod,G.projectCost(engine,s,key));
  if(eta.turns===null||eta.turns<=1)continue;
  const score=engine.runPolicy('watch-investment',[kind,eta.turns-1,cost,s.gold,focus]);
  if(score>0)options.push({city:c.id,score,cost});
 }
 const best=options.sort((a,b)=>b.score-a.score||a.cost-b.cost||a.city-b.city)[0];
 return best?{type:'buy',city:best.city}:null
}
// Before a declaration of war, match only the visible nearby army of one
// untreatied neighbor. Use a free production slot, never interrupt a project
// or spend gold. Two defenders per city is the ceiling, not a daily quota.
export function watchReadiness(engine,s,map){
 if(s.victory||!s.cities.length||s.rivals.some(r=>r.war&&!r.defeated))return null;
 const {distance}=G.geometryOf(s),seen=G.knownTiles(s),near=(u,radius)=>s.cities.some(c=>distance(c.tile,u.tile)<=radius);
 const strength=Math.max(0,...s.rivals.filter(r=>!r.defeated&&!r.unavailable&&!G.activeTreaty(r)&&s.turn>=(r.peaceUntil||0)).map(r=>r.units.filter(u=>G.isMilitary(u)&&G.health(u)>0&&seen.has(u.tile)&&near(u,7)).length));
 const troops=s.units.filter(u=>G.isMilitary(u)&&u.type!=='traveler'&&G.health(u)>0&&near(u,5)).length+s.cities.flatMap(c=>[c.project,...G.queuedProjects(c)]).filter(k=>G.MILITARY[k]).length;
 if(!engine.runPolicy('watch-readiness-need',[strength,troops,s.cities.length]))return null;
 const candidates=s.cities.filter(c=>![c.project,...G.queuedProjects(c),G.repeatingProject(c)].some(k=>k&&(G.availableProject(s,c,k,map)||G.urbanBlockedProject(s,c,k,map)))).flatMap(c=>{
  const rate=G.economy(engine,s,map,c).prod;
  return Object.entries(G.MILITARY).filter(([k])=>k!=='traveler'&&G.availableProject(s,c,k,map)).flatMap(([key,p])=>{
   const turns=G.projectEstimate(engine,c.production,rate,G.projectCost(engine,s,key)).turns;
   return turns===null?[]:[{city:c.id,key,score:engine.runPolicy('watch-defense-value',[p.attack,p.defense,p.range,turns,0])}]
  })
 }).sort((a,b)=>b.score-a.score||a.city-b.city||a.key.localeCompare(b.key));
 const best=candidates[0];return best?{type:'project',city:best.city,project:best.key}:null
}
// Adaptive Watch owns its decisions; ordinary player automation never calls
// this. Assign known hostile troops and healthy defenders to their nearest
// town, so one army is not counted as a separate siege of every town.
export function watchDefense(engine,initial,map){
 let s=initial;const actions=[];
 if(s.victory||!s.cities.length||!s.rivals.some(r=>r.war&&!r.defeated))return {state:s,actions};
 const seen=G.knownTiles(s),{distance}=G.geometryOf(s),nearest=tile=>s.cities.reduce((a,c)=>!a||distance(tile,c.tile)<distance(tile,a.tile)||distance(tile,c.tile)===distance(tile,a.tile)&&c.id<a.id?c:a,null);
 const enemies=s.rivals.flatMap(r=>r.war&&!r.defeated?r.units.filter(u=>G.isMilitary(u)&&G.health(u)>0&&seen.has(u.tile)):[]);
 const defenders=s.units.filter(u=>G.isMilitary(u)&&u.type!=='traveler'&&G.health(u)>0);
 const crises=s.cities.map(c=>{
  const hostile=enemies.filter(u=>nearest(u.tile)?.id===c.id&&distance(u.tile,c.tile)<=4);
  const friendly=defenders.filter(u=>nearest(u.tile)?.id===c.id&&distance(u.tile,c.tile)<=3);
  const strength=list=>list.reduce((n,u)=>n+G.health(u)/100,0);
  return {id:c.id,need:engine.runPolicy('watch-defense-need',[strength(hostile),strength(friendly),G.health(c),Math.min(5,...hostile.map(u=>distance(u.tile,c.tile)))])}
 }).filter(c=>c.need>0).sort((a,b)=>b.need-a.need||a.id-b.id);
 for(const crisis of crises){
  const c=s.cities.find(q=>q.id===crisis.id),old=c.project;
  const rate=G.economy(engine,s,map,c).prod;
  const army=Object.entries(G.MILITARY).filter(([key])=>key!=='traveler'&&G.availableProject(s,c,key,map));
  // The existing military commitment is not displaced. A peaceful project can
  // be interrupted only when its order can be kept at the front of the queue.
  if(old&&G.MILITARY[old])army.splice(0,army.length,...army.filter(([key])=>key===old));
  else if(old&&G.queuedProjects(c).length>=G.QUEUE_LIMIT&&!G.queuedProjects(c).includes(old))continue;
  const options=army.flatMap(([key,stats])=>{
   const cost=G.projectCost(engine,s,key),eta=G.projectEstimate(engine,c.production,rate,cost).turns;
   const price=G.rushPrice(engine,s,{...c,project:key}),rush=eta!==1&&price>0&&s.gold-price>=25;
   const turns=rush?1:eta;if(turns===null)return [];
   return [{key,rush,price:rush?price:0,score:engine.runPolicy('watch-defense-value',[stats.attack,stats.defense,stats.range,turns,rush?price:0])}]
  }).sort((a,b)=>b.score-a.score||a.price-b.price||a.key.localeCompare(b.key));
  const pick=options[0];if(!pick)continue;
  let draft=s,orders=[];
  const apply=order=>{const out=G.transition(engine,draft,map,order);if(out.error||out.state===draft)return false;draft=out.state;orders.push(order);return true};
  if(old!==pick.key){
   if(!apply({type:'project',city:c.id,project:pick.key}))continue;
   if(old&&!G.queuedProjects(draft.cities.find(q=>q.id===c.id)).includes(old)&&!apply({type:'queue-project',city:c.id,project:old}))continue;
   let queue=G.queuedProjects(draft.cities.find(q=>q.id===c.id)),at=queue.indexOf(old),ok=true;
   while(at>0){if(!apply({type:'queue-up',city:c.id,index:at--})){ok=false;break}}
   if(!ok)continue;
  }
  if(pick.rush&&!apply({type:'buy',city:c.id}))continue;
  s=draft;actions.push(...orders);
 }
 return {state:s,actions}
}
// An opt-in science spectator keeps its research directed at the actual
// Celestial Atlas route instead of accumulating discoveries without reaching
// the finishing project. Only idle cities are assigned; all actions are legal.
export function watchScienceOrders(engine,initial,map){
 let s=initial;const orders=[];
 if(s.victory||s.campaign?.version!==2||s.campaign?.freeplay||!['all','celestial'].includes(s.campaign?.victory||'all'))return {state:s,orders};
 const apply=order=>{const out=G.transition(engine,s,map,order);if(!out.error){s=out.state;orders.push(order)}};
 if(!s.research&&s.techs.includes('masonry')&&!s.techs.includes('astronomy')){
  const route=['irrigation','writing','architecture','astronomy'],next=route.find(id=>!s.techs.includes(id)),tech=G.techById(next);
  if(G.availableTech(s,tech)&&engine.runPolicy('watch-science-research',[s.science,G.researchQuote(engine,s,tech).cost]))apply({type:'research',tech:next});
 }
 const idle=c=>![c.project,...G.queuedProjects(c),G.repeatingProject(c)].some(k=>k&&(G.availableProject(s,c,k,map)||G.urbanBlockedProject(s,c,k,map)));
 const settler=s.units.some(u=>u.type==='settler')||s.cities.some(c=>c.project==='settler');
 if(s.cities.length<3&&!settler){
  const candidates=s.cities.filter(c=>idle(c)&&G.availableProject(s,c,'settler',map)).flatMap(c=>{
   const site=settlementOpportunity(engine,s,map,c,'science');if(!site)return [];
   const turns=G.projectEstimate(engine,c.production,G.economy(engine,s,map,c).prod,G.projectCost(engine,s,'settler')).turns;
   return turns===null?[]:[{city:c.id,score:engine.runPolicy('watch-science-project',['settler',s.cities.length,turns,site.value])}]
  }).filter(q=>q.score>0).sort((a,b)=>b.score-a.score||a.city-b.city);
  if(candidates.length)apply({type:'project',city:candidates[0].city,project:'settler'});
 }
 if(s.cities.length>=2&&(s.cities.length>=3||settler||s.cities.some(c=>c.project==='settler'))){
  const candidates=s.cities.filter(c=>idle(c)&&G.availableProject(s,c,'celestial',map)).flatMap(c=>{
   const turns=G.projectEstimate(engine,c.production,G.economy(engine,s,map,c).prod,G.projectCost(engine,s,'celestial')).turns;
   return turns===null?[]:[{city:c.id,score:engine.runPolicy('watch-science-project',['celestial',s.cities.length,turns,0])}]
  }).filter(q=>q.score>0).sort((a,b)=>b.score-a.score||a.city-b.city);
  if(candidates.length)apply({type:'project',city:candidates[0].city,project:'celestial'});
 }
 return {state:s,orders}
}
export function watchStep(engine,initial,map,focus='balanced',{encounters=false,adaptive=false,scienceRoute=false,defense=adaptive}={}){
 if(initial.victory)return {state:initial,events:[],motions:[],rivalMotions:[],battles:[]};
 const style=WATCH_FOCI.includes(focus)?focus:'balanced',motions=[],battles=[];let s=initial.culture?.auto?G.freeze({...initial,culture:{...initial.culture,focus:style}}):initial;
 const doing=adaptive&&scienceRoute?watchStyle(engine,s,map,style):style;
 {const order=chooseHarvest(engine,s);if(order){const out=G.transition(engine,s,map,order);if(!out.error)s=out.state}}
 {const order=chooseRomanPolicy(engine,s,style);if(order){const out=G.transition(engine,s,map,order);if(!out.error)s=out.state}}
 {const order=chooseRebuild(engine,s,style);if(order){const out=G.transition(engine,s,map,order);if(!out.error)s=out.state}}
 if(s.scenario?.pantheonStrength!==undefined&&!G.pantheonOf(s)&&s.cities.length){const chosen=G.transition(engine,s,map,{type:'pantheon',key:G.bestPantheon(s,map,doing,engine)});if(!chosen.error)s=chosen.state}
 // If the same optional find policy chooses a search, spend the hero’s moves before travel.
 let searched=false;
 if(G.pendingFinds(s).some(q=>{const r=G.ruinAdventure(s,q);return r?.canSearch||encounters&&r?.encounter?.canStart})){const order=G.findOrder(engine,s,doing,G.PROJECTS,{encounters});if(['ruin-search','ruin-encounter'].includes(order?.type)){const out=G.transition(engine,s,map,order);if(!out.error){s=out.state;searched=true}}}
 for(let n=0;n<3;n++){const order=watchHeroOrder(engine,s,map,doing,adaptive);if(!order)break;const r=G.transition(engine,s,map,order);if(r.error||r.state===s)break;s=r.state;if(r.motion)motions.push(r.motion);if(r.battle)battles.push(r.battle)}
 const found=searched?null:G.findOrder(engine,s,doing,G.PROJECTS,{encounters});if(found){const out=G.transition(engine,s,map,found);if(!out.error)s=out.state}
 if(adaptive&&scienceRoute&&style==='science')s=watchScienceOrders(engine,s,map).state
 if(adaptive&&defense){const order=watchReadiness(engine,s,map);if(order){const out=G.transition(engine,s,map,order);if(!out.error)s=out.state}}
 const plan=planAutomation(engine,s,map,doing===style?settings(style):{...settings(style),cityGovernors:Object.fromEntries(s.cities.map(c=>[c.id,{mode:'governor',focus:doing}]))},new Set(),{},96);
 s=plan.state;if(!found&&!searched){const next=G.findOrder(engine,s,doing,G.PROJECTS,{encounters});if(next){const out=G.transition(engine,s,map,next);if(!out.error)s=out.state}}motions.push(...plan.motions);battles.push(...plan.battles);
 // Watch swears and keeps vows through the same transition as the player.
 for(const pick of [()=>G.chooseVow(engine,s,map,style,{exclude:adaptive&&G.worldMilestonePending(s)?['lamp']:[]}),()=>{const now=G.activeVow(s);if(now?.kind!=='hand')return null;const to=G.vowPartners(s).sort((a,b)=>(s.rivals[a].gold||0)-(s.rivals[b].gold||0)||a-b)[0];return to===undefined?null:{type:'vow-give',rival:to,gold:Math.min(s.gold,now.need-now.done)}}]){
  const order=pick(),out=order&&G.transition(engine,s,map,order);if(out&&!out.error)s=out.state
 }
 // The spectator also makes diplomatic choices instead of fighting forever.
 // This is independent of the player's manual campaign and settings.
 if(style!=='military')for(let j=0;j<s.rivals.length;j++){
  const offer=G.armisticeOffer(engine,s,s.rivals[j]);
  if(offer?.ready&&offer.duration>=8&&(offer.cost===0||offer.cost<=20&&s.gold>=offer.cost+30)){
   const peace=G.transition(engine,s,map,{type:'peace',rival:j});if(!peace.error)s=peace.state;
  }
 }
 const defended=adaptive&&defense?watchDefense(engine,s,map):{state:s,actions:[]};s=defended.state;
 if(adaptive&&!defended.actions.length){const order=watchInvestment(engine,s,map,style);if(order){const out=G.transition(engine,s,map,order);if(!out.error)s=out.state}}
 {const order=bestEquipmentUpgrade(s);if(order){const out=G.transition(engine,s,map,order);if(!out.error)s=out.state}}
 const result=G.transition(engine,s,map,{type:'turn'});if(result.error)throw Error(result.error);if(result.battles)battles.push(...result.battles);
 return {state:result.state,events:collectWatchEvents(initial,result.state,map,battles),motions,rivalMotions:result.rivalMotions||[],battles,...(result.frontierPressureEvents?.length?{frontierPressureEvents:result.frontierPressureEvents}:{})}
}
// A city's identity survives conquest. Use every faction's previous roster,
// not just the new owner's, and prefer actual battle events for recaptures.
function cityRegistry(s){
 return new Map([{name:G.playerFactionName(s),cities:s.cities},...s.rivals].flatMap((r,owner)=>r.cities.map(c=>[c.id,{c,owner,name:r.name,leader:r.leaderId}])))
}
export function collectWatchEvents(before,after,map,battles=[]){
 const events=[],add=(kind,title,detail,tile,priority,extra={})=>events.push({kind,title,detail,tile,priority,turn:after.turn,...extra});
 const oldCities=cityRegistry(before),newCities=cityRegistry(after),capital=G.originTile(after);
 for(const q of G.courtReceipts(after))if(!G.courtReceipts(before).some(p=>p.partner===q.partner))add('court',G.COURT_EXCHANGES[q.kind]?.name||'Diplomatic exchange',q.name+' welcomes a diplomatic exchange.',capital,87);
 if(after.freedomNetwork?.receipt&&!before.freedomNetwork?.receipt)add('freedom','The Lantern Road opens','A lasting sanctuary network is established.',capital,97);
 if(after.rebuilding?.receipt&&!before.rebuilding?.receipt)add('rebuilding','A city rebuilt',REBUILD_ROUTES[after.rebuilding.receipt.key].name+' · the two actual works are complete.',capital,97);
 if(after.romanCrisis?.choice&&!before.romanCrisis?.choice)add('rome',ROMAN_CHOICES[after.romanCrisis.choice].name,'The towns decide what to preserve after the empire.',capital,97);
 if(after.harvestCrisis?.choice&&!before.harvestCrisis?.choice)add('harvest',HARVEST_CHOICES[after.harvestCrisis.choice].name,'A council chose how to confront the failed summer.',capital,97);
 if(after.harvestCrisis&&before.turn<=after.harvestCrisis.ends&&after.turn>after.harvestCrisis.ends)add('harvest','The summer returns','Harvests recover. The crisis leaves its mark on this history.',capital,96);
 if(firstHourStatus(after)?.mark&&!firstHourStatus(before)?.mark)add('first-hour','First expedition trail complete','A granary, a frontier victory and a gate crossing. One permanent travel mark earned.',capital,94);
 const knownBefore=new Set(G.knownCityStates(before).map(c=>c.id));
 for(const c of G.knownCityStates(after)){
  const specialty=G.cityStateSpecialty(after,map,c),extra={cityStateType:c.type,cityStateSpecialty:specialty},name=G.CITY_STATE_SPECIALTIES[specialty].name;
  if(G.hasCityStatePact(after,c.id)&&!G.hasCityStatePact(before,c.id))add('city-state',c.name+' signs a compact',name+' · '+G.CITY_STATE_TYPES[c.type].text,c.tile,(before.cityStatePacts||[]).length?89:96,extra);
  else if(!knownBefore.has(c.id))add('city-state',c.name+' discovered',name+' · '+G.CITY_STATE_TYPES[c.type].quest,c.tile,knownBefore.size?70:89,extra);
  const received=after.cityStateFavours?.[c.id]||[],old=before.cityStateFavours?.[c.id]||[],paid=(after.cityStateQuests?.[c.id]||[]).filter(q=>q.done&&!q.helped).length,prior=(before.cityStateQuests?.[c.id]||[]).filter(q=>q.done&&!q.helped).length;
  if(received.length>old.length)add('city-state',c.name+' grants a favour',received.at(-1).said||'A compact bears fruit.',c.tile,88,extra);
  else if(paid>prior)add('city-state',c.name+' honours a request','A request fulfilled; their gratitude brings resources and an earned favour.',c.tile,87,extra);
  else if(after.cityStateClosest?.includes(c.id)&&!before.cityStateClosest?.includes(c.id))add('city-state',c.name+' chooses its closest friend','Your friendship earns a larger resource gift each turn.',c.tile,86,extra)
 }
 const captured=new Set();
 function capture(event,leader){
  captured.add(event.id);add('capture',event.to+' captures '+event.city,event.city+' passes from '+event.from+' to '+event.to+'.',event.tile,93,{leader})
 }
 for(const b of battles)if(b.capture){const e=b.capture;capture(e,after.rivals.find(r=>r.name===e.to)?.leaderId||before.rivals.find(r=>r.name===e.from)?.leaderId)}
 for(const [id,next] of newCities){const old=oldCities.get(id);
  if(old&&old.owner!==next.owner&&!captured.has(id))capture({id,city:next.c.name,from:old.name,to:next.name,tile:next.c.tile},next.leader||old.leader);
 }
 for(const q of G.allFinds(after))if(q.resolved!==undefined&&!G.allFinds(before).some(v=>v.key===q.key&&v.resolved!==undefined)){const f=G.OPENING_FINDS[q.kind];if(f)add('opening-find',f.title,f.choices[q.choice].name+' · '+q.detail+'.',q.tile,q.kind==='council'?99:92,{turn:q.resolved,find:q.kind,...(Number.isInteger(q.searchTurn)&&q.resolved>q.searchTurn?{deepCache:true}:{}),...(G.ruinEncounterReceipt(q)?{encounter:q.kind}:{})})}
 const earned=Object.entries(after.researchInsights||{}).filter(([id])=>!before.researchInsights?.[id]);
 // Show the very first inspiration as a cinematic milestone. Later research
 // inspirations remain in the ordinary event flow, without dominating cutscenes.
 for(const [i,[id,q]] of earned.entries()){const t=G.techById(id);if(t)add('research-insight',t.name+' inspired',(G.INSIGHT_EVIDENCE[id]||'A remembered lesson helped')+' · '+(q.quotedSaving??q.saving)+' science saved on this discovery.',q.tile,!i&&!Object.keys(before.researchInsights||{}).length?(G.paceKey(after)==='marathon'?90:97):72,{turn:q.turn,tech:id})}
 const vowed=G.vowsOf(after).last;if(vowed&&vowed.turn!==G.vowsOf(before).last?.turn)add('vow',G.VOWS[vowed.kind].name+(vowed.kept?' · a vow kept':' · a vow broken'),vowed.text+'. '+(vowed.kept?G.vowGiftText(after,vowed.kind)+'.':'Every city hears of it.'),capital,vowed.kept?89:90,{turn:vowed.turn,vow:vowed.kind});
 for(const m of after.commandMoments||[])if(!(before.commandMoments||[]).some(q=>q.mode===m.mode))add('hero-command',m.title,m.detail+'.',m.tile,96,{turn:m.turn});
 for(const m of after.companionMoments||[])if(!(before.companionMoments||[]).some(q=>q.unit===m.unit))add('companion-mastery',m.title,m.detail+'.',m.tile,95,{companion:m.companion,turn:m.turn});
 if(after.victory&&!before.victory)add('legacy',after.victory,'The journey reaches a defining moment.',capital,100);
 for(let i=before.campaign?.stages?.length||0;i<(after.campaign?.stages?.length||0);i++){const key=G.GATE_STAGES[i].key,art=ATLAS_SCENES[key];add('chapter',art.title,'Gateway stage '+(i+1)+' of 3 · '+art.caption,capital,97,{chapter:key})}
 const oldAge=G.goldenAgeStatus(before),nextAge=G.goldenAgeStatus(after);
 if(!oldAge.remaining&&nextAge.remaining){const milestone=nextAge.earned.filter(q=>q.turn!==null&&!oldAge.known.includes(q.id)).map(q=>G.GOLDEN_MILESTONES[q.id]).join(' · ');add('golden-age','A golden age begins',milestone+' · '+nextAge.remaining+' turns of enhanced production and science.',capital,92)}
 for(const c of after.cities)if(!oldCities.has(c.id)&&!captured.has(c.id))add('foundation',c.name+' founded',after.cities.length+' cities in the civilization.',c.tile,90);
 for(const e of after.expeditions||[])if(!(before.expeditions||[]).some(p=>p.world===e.world)){
  const world=G.DIMENSIONS.find(w=>w.id===e.world),moment=(after.relicMoments||[]).find(m=>m.world===e.world&&m.turn===e.turn),family=G.RELIC_FAMILIES.find(f=>f.id===moment?.family);if(world)add('dimension',world.name,e.artifact+' recovered by Atlas.'+(e.boon&&G.expeditionBoonText(e.boon,true)?' '+G.expeditionBoonText(e.boon,true)+'.':'')+(family?' '+family.name+' resonance awakened. '+family.effect+'.':'')+(world.choices[e.choice]?.legacy?' '+G.LEGACY_LABELS[world.choices[e.choice].legacy]+' each turn in the capital.':''),e.tile,94,{world:e.world,...(family?{relicFamily:family.id}:{}),...(e.boon?{boonType:world.choices[e.choice]?.boon||null,companion:e.boon.companion||null}:{})})
 }
 for(const gate of after.attunedGates||[])if(!(before.attunedGates||[]).includes(gate))add('gate','An ancient gate awakens','Atlas has opened a doorway beyond history.',gate,87)
 for(const id of after.culture?.completed??[])if(!(before.culture?.completed??[]).includes(id)){const c=CIVIC_BY_ID[id];if(c)add('civic',c.name+' established',c.policy+' unlocked.',capital,G.paceKey(after)==='marathon'?89:76,{civicBranch:c.branch})}
 for(const t of after.techs)if(!before.techs.includes(t)){const tech=G.techById(t);if(tech)add('research',tech.name+' discovered',tech.desc,capital,G.paceKey(after)==='marathon'?95:74,{tech:t})}
 if(after.domesticTrade&&!before.domesticTrade&&after.domesticTrade.turn!==null){const q=after.domesticTrade,kind=q.kind==='rail'?'domestic-rail':'domestic-commerce';add(kind,ATLAS_SCENES[kind].title,q.from+' and '+q.to+' are connected. The first domestic link enriches both cities.',q.tile,93)}
 if(after.maritimeTrade&&!before.maritimeTrade&&after.maritimeTrade.turn!==null){const q=after.maritimeTrade;add('maritime-commerce',ATLAS_SCENES['maritime-commerce'].title,q.from+' and '+q.to+' open their first sea lane. Trade enriches both coastal cities.',q.tile,94)}
 const previousChapters=new Set(projectChapters(before).map(q=>q.key));
 for(const chapter of projectChapters(after))if(!previousChapters.has(chapter.key)&&chapter.turn===after.turn){
  const art=ATLAS_SCENES[chapter.key];add('chapter',art.title,chapter.city+' · '+art.caption,chapter.tile,['gardens','pyramid'].includes(chapter.key)?91:88,{chapter:chapter.key})
 }
 for(const c of after.cities){const old=oldCities.get(c.id)?.c;for(const b of c.buildings)if(!old?.buildings.includes(b)&&!captured.has(c.id)&&G.PROJECTS[b]?.type==='megaproject'&&!PROJECT_CHAPTERS[b])add('wonder',G.PROJECTS[b].name+' completed',c.name+' · '+G.PROJECTS[b].desc,c.tile,88,{wonder:b})}
 const oldWonders=new Set([...oldCities.values()].flatMap(({c})=>c.buildings||[]));
 for(let j=0;j<after.rivals.length;j++){
  const r=after.rivals[j],old=before.rivals[j];if(!old)continue;
  for(const c of r.cities)for(const k of c.buildings||[])if(G.PROJECTS[k]?.worldWonder&&!oldWonders.has(k))add('rival',r.name+' completes '+G.PROJECTS[k].name,'One world wonder · no other civilization can build it now.',c.tile,89,{leader:r.leaderId});
  if(r.treaty&&(!old.treaty||G.treatyKind(r)!==G.treatyKind(old))){
   const kind=G.treatyKind(r),title=G.TREATY_TYPES[kind].name+' with '+r.name;
   if(kind==='resources'){
    const q=G.supplyFacts(after,map,j),imports=[...(q?.imports||[]),...(q?.shared||[])],exports=q?.exports||[];
    add('resource-accord',title,[imports.length?'Imports: '+imports.join(', '):'No additional imports yet',exports.length?'Exports: '+exports.join(', '):'No exports yet'].join(' · ')+'. Connected supplies adjust with borders.',r.cities[0]?.tile??capital,91,{leader:r.leaderId})
   }else add('trade',title,G.TREATY_TYPES[kind].description,r.cities[0]?.tile??capital,81,{leader:r.leaderId})
  }
  if(!r.war&&old.war&&!r.defeated)add('peace','Armistice with '+r.name,'Both sides have agreed to 15 turns of peace.',r.cities[0]?.tile??capital,85,{leader:r.leaderId});
  if(r.war&&!old.war)add('rival',r.name+' declares war','The two civilizations are now at war.',r.cities[0]?.tile??capital,85,{leader:r.leaderId})
  for(const c of r.cities)if(!oldCities.has(c.id)&&!captured.has(c.id))add('rival',r.name+' founds '+c.name,r.cities.length+' cities.',c.tile,68,{leader:r.leaderId})
 }
 const visibleBattles=after.frontierEncounters===1?battles.filter(b=>b.presentation?.defenderKind!=='hostile'||after.explored.includes(b.to)&&after.explored.includes(b.from)):battles;
 if(visibleBattles.length&&!captured.size){const b=visibleBattles.at(-1);add('battle',b.attacker&&b.defender?b.attacker+' attacks '+b.defender:'Clash of civilizations',(b.attackerFaction&&b.defenderFaction?b.attackerFaction+' vs '+b.defenderFaction+' · ':'')+b.damage+' damage · '+b.counter+' counterattack.'+(b.command?.rally?' Rally +'+b.command.rally+'.':'')+(b.command?.ward?' Ward +'+b.command.ward+'.':'')+(b.command?.enemyWard?' Defender ward +'+b.command.enemyWard+'.':''),b.to,79)}
 if(!events.length&&after.turn%3===0)add('survey','The world at turn '+after.turn,after.cities.length+' cities · '+after.techs.length+' discoveries · '+after.score+' prestige.',capital,30)
 const marathon=G.paceKey(after)==='marathon';return events.filter(e=>!marathon||e.priority>=85).sort((a,b)=>b.priority-a.priority||a.tile-b.tile||a.title.localeCompare(b.title)).slice(0,marathon?1:2)
}
// Render-only composition data: these combinations are derived, never random claims.
export function sceneRecipe(event,state){
 const regional=G.ARRIVAL_STORIES[state.arrival?.region]?.art??0,variant=['peace','golden-age','resource-accord','domestic-commerce','domestic-rail','maritime-commerce','hero-command'].includes(event.kind)?3:event.kind==='chapter'&&['gardens','pyramid'].includes(event.chapter)?3:event.kind==='chapter'&&event.chapter==='library'?2:(state.seed+event.turn+event.tile)%3;
 const art=event.kind==='court'?{file:'envoy-exchange-v105.webp',index:0,cols:1,rows:1}:event.kind==='freedom'?{file:UNION_ART,index:0,cols:1,rows:1}:event.kind==='rebuilding'?{file:REBUILD_ART,index:0,cols:1,rows:1}:event.kind==='rome'?{file:ROME_ART,index:0,cols:1,rows:1}:event.kind==='harvest'?{file:HARVEST_ART,index:0,cols:1,rows:1}:event.kind==='civic'?{file:'civic-'+(event.civicBranch==='founding'?'governance':event.civicBranch)+'-v89.webp',index:0,cols:1,rows:1}:event.kind==='city-state'&&G.CITY_STATE_SPECIALTIES[event.cityStateSpecialty]?{file:'city-'+event.cityStateSpecialty+'-v93.webp',index:0,cols:1,rows:1}:event.kind==='city-state'&&G.CITY_STATE_TYPES[event.cityStateType]?{file:G.CITY_STATE_TYPES[event.cityStateType].art,index:0,cols:1,rows:1}:event.kind==='research'&&event.tech==='astronomy'?{file:'atlas-breakthrough-v72.webp',index:0,cols:1,rows:1}:event.kind==='research'&&Object.hasOwn(TECH_ART,event.tech)?{file:TECH_ART[event.tech],index:0,cols:1,rows:1}:event.kind==='research-insight'?{file:'atlas-insight-v68.webp',index:0,cols:1,rows:1}:event.kind==='opening-find'?(G.RUIN_ENCOUNTERS[event.encounter]?{...G.RUIN_ENCOUNTER_ART,index:G.RUIN_ENCOUNTERS[event.encounter].index}:{file:event.deepCache?'atlas-ruin-cache-v111.webp':G.OPENING_FINDS[event.find].art,index:0,cols:1,rows:1}):event.kind==='dimension'?G.dimensionImage(G.DIMENSIONS.find(w=>w.id===event.world)):
 ['rival','battle','capture','survey','first-hour'].includes(event.kind)?{file:'arrival-landscapes-v24.webp',index:regional,cols:2,rows:3}:null;
 return {art,variant:event.relicFamily||event.boonType||event.companion?3:variant,companion:G.COMPANIONS[event.companion]?.art??null,companionPortrait:companionPortrait(event.companion,G.COMPANIONS[event.companion]?.art),leader:event.leader||null,boon:event.boonType?['food','production','heal','survey'].indexOf(event.boonType):null,relic:event.relicFamily?G.RELIC_FAMILIES.findIndex(f=>f.id===event.relicFamily):null,atlas:event.kind==='chapter'?event.chapter:event.kind==='dimension'?'gate':['harvest','court','rome'].includes(event.kind)?null:(['rival','battle','capture','survey'].includes(event.kind)?null:event.kind),mapTile:event.tile}
}
