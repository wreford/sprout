import {programRateText} from './city-programs.js';
import {unityText} from './cohesion-view.js';
// Read-only chooser. Use the same legality and benefit rules as the reducer;
// distinguish today's yields from the long-term promise of a building.
import * as G from './game-model.js?v=99-harvest';
import {EXPANDED_ARM_KEYS,UPGRADES} from './military.js?v=92-culture';
import {productionChoices,rankOrders,FOCUS_LABELS} from './automation-policy.js?v=92-culture';
import {freedomProject} from './broken-union.js';
import {rebuildProject} from './rebuilding.js';
import {openErrands,errandReward} from './expedition-errands.js?v=99-harvest';
const calling=k=>G.PROJECTS[k]?.group==='specialty';
export const projectCategory=k=>G.PROJECTS[k]?.type;
const normalizeCategory=k=>k==='calling'?'building':k;
export function productionGroups(s,c){
 return [['Units','unit'],['Buildings','building'],['Wonders','megaproject'],...(Object.keys(G.CITY_PROGRAMS).some(key=>G.programAvailable(s,c,key))||G.programOf(c.project)?[['Programs','program']]:[])];
}
// Opening a city chooser is a read-only decision, never an automation run.
// Current or planned work wins, and the chosen tab is always authoritative.
export const committedProduction=(s,c,map)=>[c.project,...G.queuedProjects(c),G.repeatingProject(c)].find(k=>k&&(G.availableProject(s,c,k,map)||G.urbanBlockedProject(s,c,k,map)))||null;
export function productionCategorySelection(s,c,map,category,advice=null){
 category=normalizeCategory(category);
 const groups=productionGroups(s,c),valid=k=>groups.some(([,id])=>id===k),advised=normalizeCategory(advice?.category);
 const committed=projectCategory(committedProduction(s,c,map));
 return valid(category)?category:valid(committed)?committed:valid(advised)?advised:valid(projectCategory(c.project))?projectCategory(c.project):'unit';
}
const knownDefense=(s,c)=>{
 const {distance}=G.geometryOf(s),known=new Set(s.explored||[]);
 const defenders=s.units.filter(u=>u.type!=='traveler'&&G.isMilitary(u)&&G.health(u)>0&&distance(u.tile,c.tile)<=2).length;
 const enemies=s.rivals.flatMap(r=>r.war&&!r.defeated?(r.units||[]).filter(u=>G.isMilitary(u)&&G.health(u)>0&&known.has(u.tile)&&distance(u.tile,c.tile)<=2):[]).length;
 return {defenders,enemies};
};
// The same Sprout project and strategy scoring used by the shared advisor,
// without a forecast of every city or a speculative turn. Legal candidates
// are filtered once, with the already-computed local economy links. A true
// defense gap gets first consideration; a peaceful garrison does not get
// another unsolicited infantry recommendation. Military focus is explicit.
export function cityProductionAdvice(engine,s,map,c,{focus='balanced',view=null}={}){
 if(!c||s.landing||s.victory||committedProduction(s,c,map))return null;
 focus=Object.hasOwn(FOCUS_LABELS,focus)?focus:'balanced';
 const {defenders,enemies}=knownDefense(s,c),guard=defenders===0,reinforce=enemies>0&&enemies>=defenders;
 const militaryAdvice=guard||reinforce||focus==='military'&&defenders<2;
 const links=view||G.economyView(engine,s,map),assigned=freedomProject(G,s,map,c)||rebuildProject(G,s,map,c);
 const legal=Object.entries(G.PROJECTS).filter(([k])=>
  (s.expandedArms===1||!EXPANDED_ARM_KEYS.includes(k))&&
  !productionBlock(s,c,k,map,false)&&
  (!G.ALL_ERA_WORKS[k]||G.workPays(s,map,c,k,{own:links.owner,network:links.network}))
 );
 const choices=productionChoices(engine,s,c,legal,{train:true,trainMilitary:militaryAdvice,militaryAdvice,careNeed:G.fieldPhysicianDemand(s,map,c,links.owner),passNeed:legal.some(([k])=>k==='mountain-pass')?G.mountainPassPlan(s,map,c,links.owner,links.network):null});
 const defense=choices.filter(q=>q.category==='military'),priorityDefense=(guard||reinforce)&&defense.length;
 const rebuild=assigned&&choices.filter(q=>q.key===assigned);
 const eligible=priorityDefense?defense:rebuild?.length?rebuild:choices;
 const ranked=rankOrders(engine,eligible,focus);
 let best=ranked[0];
 if(!best)return null;
 // On an exact balanced-score tie, a useful local building is a better
 // default than another unit. Expansion and other explicit foci stay ranked
 // solely by their actual policy. No new cost or gameplay rule is added.
 if(focus==='balanced'&&!priorityDefense&&G.PROJECTS[best.key].type==='unit'){
  const score=q=>engine.runPolicy('strategy-priority',[focus,q.category,q.priority]),top=score(best);
  const tied=ranked.find(q=>G.PROJECTS[q.key].type==='building'&&score(q)===top);
  if(tied)best=tied;
 }
 const reason=best.category==='military'?(reinforce?'Enemies nearby':guard?'City needs a defender':'Defense focus'):best.key===assigned?'Rebuilding plan':({growth:'Growth',industry:'Industry',science:'Science',expansion:'Expansion',commerce:'Trade',wonders:'Great works'}[best.category]||'City development');
 return {key:best.key,category:projectCategory(best.key),reason};
}
// An earned non-ruin milestone can offer the very unit the existing advisor
// recommends. The card only points to the original illustrated choice; neither
// claiming a reward nor selecting/changing production is implicit.
export function expansionMilestoneOffer(s,c,advice,{planning=false,option=null}={}){
 if(G.singleCityEnabled(s)||!c||s.landing||s.victory||planning||c.id!==s.cities[0]?.id||advice?.key!=='settler'||option?.k!=='settler'||!option.enabled)return null;
 for(const q of G.pendingFinds(s)){
  if(!['crossroads','horizon','exchange'].includes(q.kind))continue;
  const f=G.OPENING_FINDS[q.kind],reward=f.choices.find(p=>p.recruit==='settler');
  if(reward)return {key:q.key,title:f.title,reward:G.findRewardText(reward,G.PROJECTS)}
 }
 return null
}
// A one-tap ordinary project for an explicitly idle city. Never replace work
// the player ordered, a standing program, permanent calling/wonder, or an
// earned free Settler. The actual adviser and legal-project rules stay shared.
export function idleProjectShortcut(engine,s,map,c,{focus='balanced',view=null,waiting=false}={}){
 if(waiting||!c||s.landing||s.victory||c.project||G.queuedProjects(c).length||G.repeatingProject(c))return null;
 const advice=cityProductionAdvice(engine,s,map,c,{focus,view}),p=G.PROJECTS[advice?.key];
 if(!p||!['unit','building'].includes(p.type)||p.group||productionBlock(s,c,advice.key,map))return null;
 if(expansionMilestoneOffer(s,c,advice,{option:{k:advice.key,enabled:true}}))return null;
 const cost=G.projectCost(engine,s,advice.key),rate=(view||G.economyView(engine,s,map)).get(c).prod,eta=G.projectEstimate(engine,c.production,rate,cost);
 return {...advice,title:(p.type==='unit'?'Train ':'Build ')+G.projectTitle(s,advice.key),cost,eta}
}
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function expansionMilestoneHtml(offer){
 if(!offer)return '';
 return '<button class="choice expansion-milestone" type="button" data-do="opening-detail" data-key="'+esc(offer.key)+'" aria-label="Review earned milestone: '+esc(offer.title)+' · '+esc(offer.reward)+'"><span><strong>Earned milestone</strong><small>'+esc(offer.reward)+'</small></span><span aria-hidden="true">›</span></button>';
}
export function productionBlock(s,c,k,map,planning=false){
 if(G.singleCityEnabled(s)&&k==='settler')return 'One city only';
 const p=G.PROJECTS[k];if(G.programOf(k)){if(planning)return 'Choose program now, not in a queue';if(c.project===k)return 'Running now';if(p.resource==='culture'&&!s.culture)return 'Begin civic development';return G.programAvailable(s,c,k)?'':'Requires '+(G.techById(p.req)?.name||p.req)}
 if(!p||p.fieldCare&&s.fieldCare!==1||p.mountainPass&&s.mountainPass!==1)return 'Unavailable';
 if(p.type!=='unit'&&c.buildings.includes(k))return 'Already built';
 if(p.req&&!s.techs.includes(p.req))return 'Requires '+(G.techById(p.req)?.name||p.req);
 const era=G.eraWorkBlock(s,c,k,planning);if(era)return era;
 if(p.buildingReq&&!c.buildings.includes(p.buildingReq))return 'Requires '+G.PROJECTS[p.buildingReq].name;
 if(p.coastal&&!G.coastalCity(s,c,map))return 'Requires a coastal city';
 if(p.mountainPass&&!G.mountainPassTargets(s,map,c).length)return 'Requires an owned, explored mountain with a road exit';
 const urbanBlock=G.urbanProjectBlock(s,c,k,map,planning);if(urbanBlock)return urbanBlock;
 if(!G.availableProject(s,c,k,map,planning?'queue':'now'))return G.worldWonderHolder(s,k)?'Completed elsewhere':'Committed elsewhere';
 if(planning&&!G.canQueueProject(s,c,k,map))return p.type!=='unit'&&c.project===k?'Building now':p.type!=='unit'&&G.queuedProjects(c).includes(k)?'Already queued':G.queuedProjects(c).length>=G.QUEUE_LIMIT?'Queue full':'Already planned';
 if(!planning&&c.project===k)return 'Building now';
 return '';
}
// The actual build errand counts new entries in a city's completed buildings
// on a turn. Units never count, and neither does selecting a production job.
// Several active building errands all advance together; name that fact once.
export function projectErrandLabel(s,key){
 if(s.victory||!['building','megaproject'].includes(G.PROJECTS[key]?.type))return '';
 const errands=openErrands(s).map(e=>e.boon.errand).filter(q=>q.kind==='build'&&q.done<q.need);
 if(errands.length>1)return 'Counts toward '+errands.length+' gate quests';
 const q=errands[0];return q?'Gate quest '+q.done+'/'+q.need+' · '+unityText(errandReward(q))+' when done':'';
}
export function productionOptions(engine,s,map,c,category,planning,view){
 category=normalizeCategory(category);
 const entries=Object.keys(G.PROJECTS).filter(k=>!(G.singleCityEnabled(s)&&k==='settler')&&projectCategory(k)===category&&(s.expandedArms===1||!EXPANDED_ARM_KEYS.includes(k))&&(s.expandedWorks===1||!G.PROJECTS[k].expandedWorks)&&(s.fieldCare===1||!G.PROJECTS[k].fieldCare)&&(s.mountainPass===1||!G.PROJECTS[k].mountainPass)),rate=view.get(c).prod;
 return entries.map(k=>{
  const p=G.PROJECTS[k],reason=productionBlock(s,c,k,map,planning),enabled=!reason;
  if(p.type==='program'){const output=G.programOutput(engine,s,c,k,rate);return {k,p,reason,enabled,benefit:null,cost:0,eta:null,current:c.project===k,program:output,programText:programRateText(output),replaces:'',errand:''}}
  const benefit=enabled&&p.type!=='unit'?G.projectBenefit(engine,s,map,c,k,view):null;
  const cost=G.projectCost(engine,s,k),eta=enabled?(planning?G.queueForecast(engine,{...c,queue:[...G.queuedProjects(c),k]},rate,120,s).at(-1):G.projectEstimate(engine,c.production,rate,cost)):null;
  const displacement=enabled&&!planning?G.projectDisplacements(c,k):[];
  const replaces=displacement.length?'Replaces '+displacement.map(q=>G.PROJECTS[q.key].name+' '+q.status).join(' · '):enabled&&!planning&&p.type!=='unit'&&G.queuedProjects(c).includes(k)?'Starts queued '+G.PROJECTS[k].name+' now':'';
  return {k,p,reason,enabled,benefit,cost,eta,current:c.project===k,replaces,errand:enabled?projectErrandLabel(s,k):''};
 }).sort((a,b)=>Number(b.enabled)-Number(a.enabled)||Number(b.current)-Number(a.current));
}
// Older trainable roles remain useful when supplies are tight. Keep them
// one tap away instead of making the growing roster fill the first screen.
export function productionDefaults(s,options,category,recommended=null){
 category=normalizeCategory(category);
 const ready=options.filter(q=>q.enabled||category==='program'&&q.current),locked=options.filter(q=>!q.enabled&&!(category==='program'&&q.current)&&!calling(q.k)),shown=new Set(options.filter(q=>q.enabled||q.current).map(q=>q.k));
 const earlier=category==='unit'&&s.expandedArms===1?ready.filter(q=>!q.current&&q.k!==recommended&&shown.has(UPGRADES[q.k])):[];
 // New economy works can be valid future investments even if their
 // local conditions generate nothing today. Keep them one tap away.
 const situational=category==='building'?ready.filter(q=>!q.current&&q.k!==recommended&&(calling(q.k)||s.expandedWorks===1&&q.p?.expandedWorks||q.p?.mountainPass)&&!q.replaces&&q.benefit?.delta.every(n=>n===0)):[];
 const tucked=new Set([...earlier,...situational].map(q=>q.k));return {available:ready.filter(q=>!tucked.has(q.k)).sort((a,b)=>Number(b.k===recommended)-Number(a.k===recommended)||Number(calling(b.k))-Number(calling(a.k))||(calling(a.k)&&calling(b.k)?Number(!!b.benefit?.delta.some(n=>n>0))-Number(!!a.benefit?.delta.some(n=>n>0)):0)),earlier,situational,locked};
}
export function callingSummary(c){
 const completed=c.buildings.find(calling),building=calling(c.project)?c.project:null,queued=G.queuedProjects(c).find(calling);
 return completed?{key:completed,status:'Established'}:building?{key:building,status:'Building'}:queued?{key:queued,status:'Queued'}:null;
}

export function projectYieldLabel(benefit){
 if(!benefit)return '';
 const names=['food','production','gold','science'];
 const delta=benefit.delta.map((v,i)=>v?(v>0?'+':'')+v+' '+names[i]:'').filter(Boolean);
 const yields=delta.length?delta.join(' · ')+' / turn'+(benefit.scope>1?' across empire':' today'):'No yield today';
 return benefit.pass?(benefit.pass.links?benefit.pass.links+' new '+(benefit.pass.links===1?'route':'routes')+' · ':benefit.pass.shorter?'Shorter road · ':'No new route today · ')+yields:yields;
}
