// Optional strategic investment comparisons. No governor is changed, no gold
// spent, and no action happens unless the player explicitly chooses a plan.
import * as G from './game-model.js?v=99-settlers-arrive-20261229';
import {settlementOpportunity,diplomaticOpportunity} from './automation.js?v=99-settlers-arrive-20261229';

export const CITY_PLAN_HORIZONS=Object.freeze([12,24]);
export const CITY_PLAN_FOCUS=Object.freeze({balanced:'Balanced',growth:'Growth',industry:'Industry',science:'Science',commerce:'Trade',military:'Defense',expansion:'Expansion'});
const yieldKeys=['food','prod','gold','science'];
const yieldNames=['food','production','gold','science'];
const policyTitles={growth:'Feed the city',industry:'Industrialize',science:'Scholars and schools',commerce:'Trading centre',balanced:'Balanced economy'};
const orderCity=(s,id)=>s.cities.find(c=>c.id===id);
const currentPolicy=c=>c.workPolicy||'balanced';
const existsInPlan=(c,key)=>c.project===key||G.queuedProjects(c).includes(key);
const prepOrder=(s,c,key,map)=>existsInPlan(c,key)?null:
 c.project?G.canQueueProject(s,c,key,map)?{type:'queue-project',city:c.id,project:key}:null:
 G.availableProject(s,c,key,map)?{type:'project',city:c.id,project:key}:null;

// All advice is validated against the real reducer, even multi-order plans.
// If any component becomes unavailable, discard the complete transaction.
export function applyCityPlan(engine,s,map,orders){
 let next=s;
 for(const order of orders){
  if(!['project','queue-project','work-policy'].includes(order.type))return {state:s,error:'This is not a city investment order.'};
  const r=G.transition(engine,next,map,order);
  if(r.error)return {state:s,error:r.error};
  next=r.state;
 }
 return {state:next,error:''};
}
function cityMetrics(engine,s,map,cid){
 const c=orderCity(s,cid),economy=G.economy(engine,s,map,c),district=G.cityDistrict(c);
 return {population:c.pop,foodStock:c.food,productionStock:c.production,
  rates:yieldKeys.map(k=>economy[k]),district:district?.district||null,project:c.project,
  queue:G.queuedProjects(c).slice(),buildings:c.buildings.slice(),worked:economy.worked.slice(),
  units:s.units.filter(u=>u.home===cid).map(u=>({id:u.id,type:u.type})),
  empireGold:s.gold,empireScience:s.science,empireTechs:s.techs.length};
}
function districtSpec(engine,s,map,c,key){
 const policy=G.WORK_POLICIES[key],orders=[];
 if(key!==currentPolicy(c))orders.push({type:'work-policy',city:c.id,key});
 const base=policy.building,missing=!!base&&!c.buildings.includes(base);
 let project=null,note='';
 if(missing){
  if(existsInPlan(c,base)){project=base;note=G.projectTitle(s,base)+' already scheduled.'}
  else{
   const order=prepOrder(s,c,base,map);
   if(order){orders.push(order);project=base}
   else {
    const item=G.PROJECTS[base];
    const tech=G.TECHS.find(t=>t.id===item.req);
    note=item.req&&!s.techs.includes(item.req)?'Quarter locked until '+(tech?.name||item.req)+'.':
      'This quarter needs '+G.projectTitle(s,base)+'; no free legal queue slot.';
   }
  }
 }
 return {id:key,focus:key,title:policyTitles[key],orders,project,note,quarter:policy.district||null};
}
function extraSpecs(engine,s,map,c,focus){
 const extras=[],known=G.knownTiles(s),geo=G.geometryOf(s),localThreats=s.rivals.flatMap(r=>r.war&&!r.defeated?(r.units||[]).filter(u=>G.isMilitary(u)&&known.has(u.tile)&&geo.distance(c.tile,u.tile)<=2):[]).length;
 // Select a defending unit by its real defensive strength per construction
 // cost, not by a fabricated enemy army or hypothetical combat outcome.
 const defenders=Object.entries(G.MILITARY).filter(([key])=>G.PROJECTS[key]?.type==='unit'&&G.availableProject(s,c,key,map)&&!existsInPlan(c,key)).
  map(([key,u])=>({key,u,order:prepOrder(s,c,key,map),cost:G.projectCost(engine,s,key)})).
  filter(x=>x.order).sort((a,b)=>b.u.defense/b.cost-a.u.defense/a.cost||b.u.defense-a.u.defense||a.key.localeCompare(b.key));
 const d=defenders[0];
 if(d)extras.push({id:'guard',focus:'military',title:'Reinforce the city',orders:[d.order],project:d.key,quarter:null,note:(localThreats?localThreats+' visible hostile unit'+(localThreats===1?'':'s')+' nearby. ':'No visible immediate threat. ')+G.projectTitle(s,d.key)+' · base defense '+d.u.defense+'; military movement and battles are not simulated.',threats:localThreats});
 const settler=prepOrder(s,c,'settler',map),site=settler&&settlementOpportunity(engine,s,map,c,'expansion');
 if(site){const [x,y]=geo.xy(site.tile);
  extras.push({id:'settle',focus:'expansion',title:'Prepare another settlement',orders:[settler],project:'settler',quarter:null,
   note:'Known reachable site · hex '+(x+1)+', '+(y+1)+' · '+site.cost+' route movement'+(site.resources.length?' · prospect: '+site.resources.join(', '):'')+'. Founding and travel are not simulated.'});
 }
 const envoy=prepOrder(s,c,'envoy',map),treaty=envoy&&diplomaticOpportunity(engine,s,map,c,'commerce');
 if(treaty)extras.push({id:'envoy',focus:'commerce',title:'Open another trade relationship',orders:[envoy],project:'envoy',quarter:null,
   note:'Known partner: '+s.rivals[treaty.rival].name+' · '+G.TREATY_TYPES[treaty.kind].name+' · '+treaty.cost+' route movement. Agreement and 12 gold cost are not assumed in this forecast.'});
 return extras;
}
const value=(engine,focus,metrics,weights)=>engine.runPolicy('development-value',[
 metrics.population,metrics.rates[0],metrics.rates[1],metrics.rates[3],metrics.rates[2],
 0,0,metrics.productionStock,0,0,metrics.units.reduce((total,u)=>total+(G.ARMS[u.type]?
  engine.runPolicy('military-stock-value',[focus,G.ARMS[u.type].attack,G.ARMS[u.type].defense,G.ARMS[u.type].range]):
  engine.runPolicy('unit-strategic-value',[focus,u.type])),0),
 weights[1],weights[2],weights[3],weights[5],weights[6]
]);
export function cityPlanner(engine,s,map,city,{focus='balanced',horizon=12}={}){
 const id=typeof city==='number'?city:city?.id,c=orderCity(s,id);
 focus=Object.hasOwn(CITY_PLAN_FOCUS,focus)?focus:'balanced';
 horizon=CITY_PLAN_HORIZONS.includes(horizon)?horizon:12;
 if(!c||s.victory||s.landing)return null;
 const before=cityMetrics(engine,s,map,id),baseline=G.forecastDevelopment(engine,s,map,[],horizon),base=cityMetrics(engine,baseline.state,map,id),weights=engine.runPolicy('strategy-weights',focus);
 const baseValue=value(engine,focus,base,weights);
 const plans=[...Object.keys(policyTitles).map(k=>districtSpec(engine,s,map,c,k)),...extraSpecs(engine,s,map,c,focus)];
 const options=plans.map(p=>{
  const result=applyCityPlan(engine,s,map,p.orders);
  if(result.error)return null;
  const forecast=p.orders.length?G.forecastDevelopment(engine,result.state,map,[],horizon):baseline;
  const after=cityMetrics(engine,forecast.state,map,id),now=cityMetrics(engine,result.state,map,id),deadline=p.project?(forecast.deadlines[id+':'+p.project]??null):null;
  const cost=p.project?G.projectCost(engine,s,p.project):0;
  const changes=after.rates.map((r,i)=>r-base.rates[i]),immediate=now.rates.map((r,i)=>r-before.rates[i]);
  const gainedUnits=after.units.filter(u=>!base.units.some(x=>x.id===u.id&&x.type===u.type));
  const score=value(engine,focus,after,weights)-baseValue;
  return {...p,cost,deadline,after,immediate,changes,populationChange:after.population-base.population,
   goldChange:after.empireGold-base.empireGold,scienceChange:after.empireScience-base.empireScience,
   technologyChange:after.empireTechs-base.empireTechs,gainedUnits,
   score,readyQuarter:p.quarter&&after.district===p.quarter,
   keepsCurrent:!p.orders.some(o=>o.type==='project'&&c.project&&o.project!==c.project)};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 // Never label a no-op or lower-scoring path the recommendation just because
 // an empire has no useful expansion. Doing nothing is a real option.
 const recommended=options.find(p=>p.orders.length&&p.score>0)?.id||null;
 return {city:id,name:c.name,focus,horizon,before,base,recommended,options};
}
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const signed=x=>(x>0?'+':'')+Number(x.toFixed(2));
const deltaLine=a=>a.flatMap((v,i)=>v?[signed(v)+' '+yieldNames[i]]:[]).join(' · ')||'No rate change';
const rates=m=>m.rates.map((v,i)=>v+' '+yieldNames[i]).join(' · ');
export function cityPlannerHtml(G,engine,s,map,id,{focus='balanced',horizon=12}={}){
 const p=cityPlanner(engine,s,map,id,{focus,horizon});if(!p)return '<h2>City strategy</h2><p>No active city to plan.</p>';
 const title=escape(p.name),ctl=(kind,value,label,pressed)=>'<button class="outline" data-do="city-planner" data-id="'+id+'" data-focus="'+escape(kind==='focus'?value:p.focus)+'" data-horizon="'+escape(kind==='horizon'?value:p.horizon)+'" aria-pressed="'+pressed+'">'+escape(label)+'</button>';
 const option=o=>{
  const ops=o.orders.map(a=>a.type==='work-policy'?'Set '+G.WORK_POLICIES[a.key].name+' priority':(a.type==='queue-project'?'Queue ':'Build ')+G.projectTitle(s,a.project));
  const future=[signed(o.populationChange)+' population',signed(o.goldChange)+' accumulated empire gold',signed(o.technologyChange)+' completed discoveries'].filter((x,i)=>[o.populationChange,o.goldChange,o.technologyChange][i]).join(' · ');
  const date=o.project?' · '+o.cost+' production · '+(o.deadline!==null?'Completes in '+o.deadline+' turns':'Not completed within '+p.horizon+' turns'):'';
  const district=o.quarter?(o.readyQuarter?'Projected '+o.quarter+' active.':'Quarter not active by turn '+(s.turn+p.horizon)+'.'):'';
  return '<section class="city-plan-card" style="border:1px solid var(--line,#414447);border-radius:10px;padding:12px;margin:8px 0"><div class="title-row"><h3>'+escape(o.title)+'</h3>'+(p.recommended===o.id?'<span class="badge gold">Recommended</span>':'')+'</div><p class="small-note">'+escape((ops.join(' → ')||'Keep existing orders')+date)+'</p><b>'+escape(deltaLine(o.changes))+'</b><small style="display:block">City rates after '+p.horizon+' turns vs current plan'+(future?' · '+escape(future):'')+'</small>'+(o.immediate.some(Boolean)?'<p class="small-note">Immediate priority change: '+escape(deltaLine(o.immediate))+'</p>':'')+(district||o.note?'<p class="small-note">'+escape([district,o.note].filter(Boolean).join(' '))+'</p>':'')+
   (o.orders.length?'<button class="choice" data-do="city-planner-apply" data-id="'+id+'" data-key="'+escape(o.id)+'" data-focus="'+escape(p.focus)+'" data-horizon="'+p.horizon+'"><span>Apply '+(o.orders.length===1?'order':'both orders')+'</span><span>Choose ›</span></button>':'')+'</section>';
 };
 return '<h2>'+title+' · City strategy</h2><p>Compare specialization plans before changing orders. These are real growth, research and construction projections; no wars, new exploration, future diplomacy or governor actions are assumed.</p><div class="actions" aria-label="Forecast horizon">'+CITY_PLAN_HORIZONS.map(h=>ctl('horizon',h,h+' turns',h===p.horizon)).join('')+'</div><div class="actions" aria-label="Strategy focus">'+Object.entries(CITY_PLAN_FOCUS).map(([k,n])=>ctl('focus',k,n,k===p.focus)).join('')+'</div><section class="row"><div class="copy"><strong>Keep current orders</strong><small>After '+p.horizon+' turns: '+p.base.population+' population · '+escape(rates(p.base))+'</small><small>All comparisons start here. Existing construction and queued orders are preserved.</small></div></section>'+p.options.map(option).join('')+'<p class="small-note">City output, accumulated empire gold and dates use the same Sprout rules as actual turns; the horizon is a projection, not a promise. No action is taken unless you choose it.</p>';
}
