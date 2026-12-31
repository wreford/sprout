import {closingGateStatus} from './closing-gate.js';
// Presentation/read model for Atlas, sharing the authoritative movement and
// expedition rules. A selected gate is stable; no hidden map tiles, implicit
// purchases, or completed expeditions are ever revealed/repeated.
import * as G from './game-model.js?v=99-harvest';

const cache=new WeakMap();
function routeData(engine,s,map){
 const old=cache.get(s);if(old?.engine===engine&&old.map===map)return old;
 const hero=s.units.find(u=>u.type==='traveler'),geo=G.geometryOf(s),charge=G.travelerStatus(s).charge,known=G.knownGates(s,map);
 const claimed=new Set((s.expeditions||[]).map(e=>e.world));
 const plan=hero&&known.some(g=>geo.distance(hero.tile,g.tile)>1)?G.travelPlan(engine,s,map,hero.tile,{knownOnly:true}):null;
 const gates=known.map(g=>{
  const [x,y]=geo.xy(g.tile),world=g.attuned?G.dimensionFor(s,g.tile):null,restore=!!world&&G.canRestoreGate(s,g.tile),visited=!!world&&claimed.has(world.id)&&!restore,distance=hero?geo.distance(hero.tile,g.tile):Infinity;
  const adjacent=distance<=1;
  let cost=adjacent?0:Infinity,path=[];
  if(!adjacent&&plan&&!visited){
   const ends=geo.around(g.tile,1).flatMap(k=>plan.dist.has(k)?[{k,cost:plan.dist.get(k)}]:[]).sort((a,b)=>a.cost-b.cost||a.k-b.k);
   if(ends.length){cost=ends[0].cost;path=plan.route(ends[0].k)||[]}
  }
  const ready=adjacent&&!!hero?.mp&&!G.resting(hero)&&!s.victory;
  const cooldown=g.attuned&&!restore?G.expeditionCooldown(s):G.gateCooldown(s),price=restore?G.restoreCost(engine,s):0;
  const step=path.filter(k=>plan.dist.get(k)<=hero.mp).at(-1);
  let status,action=null,planOrder=null;
  if(!hero||s.victory)status='Unavailable';
  else if(visited)status=G.restoredGates(s).includes(g.tile)?'Restored':'Explored';
  else if(G.resting(hero))status='Atlas is resting';
  else if(adjacent){
   if(cooldown)status=(restore?'Restoring':g.attuned?'Expedition':'Awakening')+' ready in '+cooldown+' turn'+(cooldown===1?'':'s');
   else if(restore&&s.science<price)status='Restoring takes '+price+' science';
   else if(g.attuned&&!restore&&charge<1)status='Needs 1 relic charge';
   else if(!hero.mp)status='Next turn: '+(restore?'restore':g.attuned?'enter':'awaken');
   else if(restore){status='Ready to restore · '+price+' science';action={type:'restore-gate',unit:hero.id,tile:g.tile}}
   else if(g.attuned&&G.expeditionOptions(s,map).some(q=>q.tile===g.tile)){
    status='Ready to enter';action={type:'expedition-open',tile:g.tile};
   }else if(!g.attuned&&G.nearbyGates(s,map).includes(g.tile)){
    status='Ready to awaken';action={type:'attune-gate',unit:hero.id,tile:g.tile};
   }else status='Gate not ready';
  }else if(!Number.isFinite(cost))status='No known passable route';
  else if(g.attuned&&!restore&&charge<1)status='Needs 1 relic charge';
  else if(step===undefined)status=hero.mp?'Not enough movement for next step':'Continue next turn';
  else {status='Travel · '+cost+' movement to gate';action={type:'move',unit:hero.id,tile:step,knownOnly:true,gate:g.tile,attuned:g.attuned}}
  // A standing order can be given after using today's movement, or while
  // waiting for an adjacent gate to settle. No action is taken or resources
  // spent until ordinary turns refresh Atlas's movement or the gate.
  if(hero&&!s.victory&&!visited&&!G.resting(hero)&&!action){
   const affordable=restore?s.science>=price:!g.attuned||charge>0;
   if(affordable&&(adjacent&&(cooldown>0||!hero.mp)||!adjacent&&Number.isFinite(cost)&&path.length&&step===undefined&&plan.dist.get(path[0])<=G.movement(hero))){
    planOrder={type:'journey',unit:hero.id,tile:g.tile,wait:adjacent};
   }
  }
  return {...g,x:x+1,y:y+1,name:world?.name||(s.ruinSites?'Dormant gate':'Ancient ruins'),visited,restore,restored:G.restoredGates(s).includes(g.tile),adjacent,cost,distance,path,status,action,planOrder,cooldown,ready};
 }).sort((a,b)=>Number(a.visited)-Number(b.visited)||Number(!!(b.action||b.planOrder))-Number(!!(a.action||a.planOrder))||a.cost-b.cost||a.distance-b.distance||a.tile-b.tile);
 const data={engine,map,hero,charge,gates};cache.set(s,data);return data
}
// `on` says she is on her way by herself; `danger` that an enemy holds her up.
export function atlasJourneyStatus(engine,s,map,target=null){
 const {hero,charge,gates}=routeData(engine,s,map);const trial=closingGateStatus(s);target??=(trial&&!trial.artifact?trial.gate:null)??hero?.journey?.gate??null;const on=G.journeying(hero)&&target===hero.journey.gate,danger=on&&G.enemyNear(s,hero);
 const specific=gates.find(g=>g.tile===target),guardedUnknown=trial?.gate===target&&!specific&&!trial.complete;
 const gate=specific||(!guardedUnknown?gates.find(g=>!g.visited):null)||null;
 const title=gate?(trial?.gate===gate.tile&&!trial.complete?'Closing Gate':gate.attuned?gate.name:s.ruinSites?'Dormant gate':'Ancient ruins'):'Find an ancient gate';
 if(!hero)return {title:'Atlas unavailable',detail:'The relic satchel is at your capital.',gate:null,action:null,gates,charge};
 if(s.victory)return {title:'Journey complete',detail:'Continue in a new timeline.',gate,action:null,gates,charge};
 if(G.resting(hero))return {title:'Atlas is resting',detail:'Wake her to resume the journey.',gate,action:null,gates,charge};
 if(guardedUnknown)return {title:'Closing Gate',detail:'Explore the nearby frontier to find the guarded gate.',gate:null,action:null,gates,charge};
 if(!gates.length)return {title,detail:charge?'Explore with a scout or use the Wayfinder to reveal ruins.':'Explore with a scout to reveal ruins.',gate:null,action:null,gates,charge};
 if(!gate)return {title:'Known worlds explored',detail:'Explore new land to discover another gate.',gate:null,action:null,gates,charge};
 const detail=gate.visited?'This world has already been explored. Select another gate.':gate.status+(gate.cooldown&&!gate.adjacent?' · '+gate.cooldown+' turn'+(gate.cooldown===1?'':'s')+' until ready':'');
 return {title,detail:!on||gate.visited?detail:danger?'Journey held · enemy near':gate.adjacent?detail+(gate.cooldown?' · Atlas waits here':''):Number.isFinite(gate.cost)?'On her way · '+gate.cost+' movement to go':detail,gate,action:gate.action,planOrder:gate.planOrder,gates,charge,on,danger};
}
export function atlasJourneyAction(engine,s,map,target){
 // Explicit destination only; a changed world never silently chooses another
 // gate or spends relics. Entry remains a UI choice, not a reducer command.
 const g=routeData(engine,s,map).gates.find(g=>g.tile===target);
 return g?.action||g?.planOrder||null;
}
const counted=(n,one)=>n+' '+one+(n===1?'':'s');
export const gatesLabel=q=>'Gates'+(q.gates.some(g=>!g.visited)?' '+q.gates.filter(g=>!g.visited).length:'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function atlasJourneyCard(engine,s,map,target=null){
 const q=atlasJourneyStatus(engine,s,map,target),g=q.gate;
 const label=q.action?.type==='restore-gate'?'Restore gate':q.action?.type==='attune-gate'?'Awaken gate':q.action?.type==='expedition-open'?'Enter gate':q.action?.type==='move'?'Travel toward gate':q.planOrder?.wait?'Wait for gate':q.planOrder?'Travel next turn':'';
 return '<section class="atlas-mission" aria-label="Atlas journey"><div><strong>'+esc(q.title)+'</strong><small>'+esc(q.detail)+(g?' · '+g.x+', '+g.y:'')+'</small></div><button type="button" data-do="atlas-gates" aria-label="Open Atlas gates and journey">'+gatesLabel(q)+'</button>'+(q.on&&(!q.action||q.action.type==='move')?'<button type="button" class="journey-stop" data-do="atlas-journey-stop">Stop</button>':(q.action||q.planOrder)?'<button class="primary" type="button" data-do="atlas-gate-step" data-id="'+g.tile+'">'+label+'</button>':'')+'</section>'
}
export function atlasGatesMenu(engine,s,map,target=null){
 const q=atlasJourneyStatus(engine,s,map,target);
 return '<h2>Atlas · Gate journey</h2><p>'+esc(q.detail)+'</p><p class="small-note">'+counted(q.charge,'relic charge')+' · '+counted(q.gates.filter(g=>g.visited).length,'world')+' explored · '+counted(q.gates.length,'known gate')+'</p>'+q.gates.map(g=>'<div class="illustrated atlas-gate-card"><strong>'+esc(g.name)+' · '+g.x+', '+g.y+'</strong><small>'+esc(g.status)+'</small><div class="button-row"><button data-do="locate-gate" data-id="'+g.tile+'">Show on map</button>'+(q.on&&q.gate===g&&(!g.action||g.action.type==='move')?'<button class="journey-stop" data-do="atlas-journey-stop">Stop</button>':(g.action||g.planOrder)?'<button class="primary" data-do="atlas-gate-step" data-id="'+g.tile+'">'+(g.action?.type==='restore-gate'?'Restore':g.action?.type==='attune-gate'?'Awaken':g.action?.type==='expedition-open'?'Enter':g.action?.type==='move'?'Travel':g.planOrder?.wait?'Wait for gate':'Travel next turn')+'</button>':'')+'</div></div>').join('')+(q.gates.length?'':'<button class="choice" data-do="traveler-kit"><span>Open relic satchel</span><span>›</span></button>')
}

// The compact map inspector must fit without scrolling on an in-app phone
// viewport. Full destination details remain one tap away in the gates menu.
export function closingReturnOrder(engine,s,map,u=s.units.find(x=>x.type==='traveler')){
 const q=closingGateStatus(s);if(!q?.readyToReturn||q.complete||q.failed||u?.type!=='traveler'||!u.mp||G.resting(u)||u.tile===q.homeTile)return null;
 const plan=G.travelPlan(engine,s,map,u.tile,{knownOnly:true,maxEdge:G.movement(u)}),route=plan.route(q.homeTile),tile=route?.filter(k=>k!==u.tile&&plan.dist.get(k)<=u.mp).at(-1);
 return tile===undefined?null:{type:'move',unit:u.id,tile,knownOnly:true}
}
export function atlasCompactJourney(engine,s,map,target=null,{suppressStep=false}={}){
 const trial=closingGateStatus(s);
 if(trial?.readyToReturn&&!trial.complete&&!trial.failed&&target===null){const order=closingReturnOrder(engine,s,map);return '<div class="atlas-compact" aria-label="Closing Gate return"><button class="atlas-status" type="button" data-do="saga-show"><strong>Return to the first city</strong><small>'+esc(trial.remaining+' turns left · relic recovered')+'</small><span aria-hidden="true">›</span></button>'+(!suppressStep&&order?'<button class="atlas-step primary" data-do="closing-return">Return</button>':'')+'</div>'}
 const q=atlasJourneyStatus(engine,s,map,target),g=q.gate,remaining=q.gates.filter(x=>!x.visited).length,hero=routeData(engine,s,map).hero;
 const label=q.action?.type==='restore-gate'?'Restore':q.action?.type==='attune-gate'?'Awaken':q.action?.type==='expedition-open'?'Enter':q.action?.type==='move'?'Travel':q.planOrder?.wait?'Wait here':q.planOrder?'Auto travel':''
 const going=q.on&&(!q.action||q.action.type==='move'),auto=atlasExploring(hero),manualDecision=['restore-gate','expedition-open'].includes(q.action?.type);
 // The turn after a crossing has no chosen destination yet. Do not present
 // an unrelated prospective gate as her standing route, or offer Auto twice.
 const seeking=auto&&target==null&&hero.journey.gate==null&&!G.resting(hero)&&!s.victory&&!manualDecision;
 const countdown=g?.adjacent&&!g.visited&&g.cooldown&&!G.resting(hero)&&!s.victory
  ?(g.restore?'Restore':g.attuned?'Opens':'Awaken')+' in '+counted(g.cooldown,'turn'):null;
 const short=seeking?(G.enemyNear(s,hero)?'Paused · enemy nearby':hero.mp?'Seeking a gate':'Continues next turn')
  :going&&q.danger?'Paused · enemy nearby':countdown||(
  going?q.gate.adjacent?q.detail:Number.isFinite(g.cost)?counted(g.cost,'move')+' to go · auto':q.detail:
  q.action?.type==='move'?counted(g.cost,'move')+' to gate':q.action?.type==='restore-gate'?q.detail:q.action?.type==='attune-gate'?'Ready to awaken':q.action?.type==='expedition-open'?'Ready to enter':
  !q.gates.length?(s.ruinSites?'Explore for gates':'Explore for ruins'):g?.visited?'World explored':q.detail.replace('Atlas is resting','Resting').replace('Wake her to resume the journey.','Resting · wake to travel').replace('Explore new land to discover another gate.','Explore for another gate'));
 const heading=seeking?'Auto exploration':g?(trial?.gate===g.tile&&!trial.complete?'Closing Gate':g.attuned?g.name:s.ruinSites?'Dormant gate':'Ancient ruins'):'Gates'+(remaining?' '+remaining:'');
 const full=seeking?heading+' · '+short:q.title+' · '+q.detail+(g?' · '+g.x+', '+g.y:'');
 return '<div class="atlas-compact" aria-label="Atlas journey"><button class="atlas-status" type="button" data-do="atlas-gates" aria-label="Gates: '+esc(full)+'" title="'+esc(full)+'"><strong>'+esc(heading)+'</strong><small>'+esc(short)+'</small><span aria-hidden="true">›</span></button>'+(suppressStep||seeking?'':going&&auto?'':going?'<button class="atlas-step" type="button" data-do="atlas-journey-stop" aria-label="Stop the journey">Stop</button>':label?'<button class="atlas-step primary" type="button" data-do="atlas-gate-step" data-id="'+g.tile+'" title="'+esc(full)+'" aria-label="'+(q.planOrder?(q.planOrder.wait?'Wait for gate':'Travel automatically to gate'):label+' gate')+'">'+label+'</button>':'')+'</div>'
}


// Choose a single overlay: ordinary work is already in Next Action. A
// movement instruction takes precedence over nonurgent side discoveries.
export function mapNotice({threats=0,council='',finds=0,moving=false,tactical=false}={}){
 if(threats)return {kind:'attention',label:counted(threats,'threat'),danger:true};
 if(moving)return {kind:'label',label:'Tap a highlighted hex'};
 if(council)return {kind:'attention',label:council,danger:false};
 if(finds)return {kind:'finds',label:''};
 if(tactical)return {kind:'label',label:'Tactical map'};
 return {kind:'none',label:''};
}
export function atlasMapGate(engine,s,map){
 const journey=atlasJourneyStatus(engine,s,map);
 return {showRow:!!(journey.action||journey.planOrder||journey.on),status:journey.gate?.status||(!journey.gates.length?'Explore for gates':'Explore another gate')};
}

// A nearby discovery is an optional map action, not an outstanding order.
// Choose one stable receipt, preferring completed caches then new choices,
// without exposing unvisited sites or adding another row to the inspector.
export function nearbyRuinAction(s){
 const hero=s.units?.find(u=>u.type==='traveler');
 if(!hero||s.landing||s.victory)return null;
 const options=G.pendingFinds(s).filter(q=>s.explored?.includes(q.tile)&&s.sites?.includes(q.tile)&&G.geometryOf(s).distance(hero.tile,q.tile)<=1)
  .map(q=>({q,info:G.ruinAdventure(s,q)})).filter(x=>x.info);
 options.sort((a,b)=>Number((b.info.searched||b.info.encounter?.started)&&!b.info.waiting)-Number((a.info.searched||a.info.encounter?.started)&&!a.info.waiting)||Number(a.info.waiting)-Number(b.info.waiting)||a.q.turn-b.q.turn||a.q.tile-b.q.tile);
 const item=options[0];if(!item)return null;
 const {q,info}=item;
 return {key:q.key,title:G.OPENING_FINDS[q.kind].title,label:info.waiting?(info.encounter?.waiting?info.waitLabel:'Searching · next turn'):(info.searched||info.encounter?.started)?'Cache ready':'Explore ruin',waiting:info.waiting,count:options.length};
}
export function atlasRuinRow(r){
 if(!r)return '';
 return '<div class="atlas-compact" aria-label="Nearby ruin"><button class="atlas-status atlas-ruin-action" type="button" data-do="opening-detail" data-key="'+esc(r.key)+'" aria-label="'+esc(r.label+': '+r.title)+'"><strong>'+esc(r.label)+'</strong><small>'+esc(r.title)+'</small><span aria-hidden="true">›</span></button></div>';
}

// Expeditions are explicit standing orders, not an AI replacement for the player.
// The only automatic gate action is free awakening. Entry, restoration, combat
// and gear use are never chosen for the player. Unknown terrain is never read.
export const atlasExploring=u=>u?.journey?.mode==='expedition'&&!!u.journey.on;
export function atlasDecision(engine,s,map,u=s.units.find(x=>x.type==='traveler')){
 if(u?.type!=='traveler'||G.resting(u)||!u.mp||G.enemyNear(s,u))return null;
 const g=atlasJourneyStatus(engine,s,map,u.journey?.gate).gate;
 return g?.action?.type==='expedition-open'&&g.adjacent?g:null;
}
// The main action answers what pressing it actually does. A named auto
// order is explicit, and paid restoration or combat remain manual decisions.
export function atlasNextAction(engine,s,map,u){
 const home=closingReturnOrder(engine,s,map,u);if(home)return {kind:'return',label:'Return home',tile:home.tile};
 if(u?.type!=='traveler'||s.landing||s.victory||G.resting(u)||!u.mp||G.enemyNear(s,u))return {kind:'manual',label:'Order Atlas'};
 const decision=atlasDecision(engine,s,map,u);
 if(decision)return {kind:'enter',label:'Enter gate',tile:decision.tile};
 const q=atlasJourneyStatus(engine,s,map,u.journey?.gate);
 if(q.action?.type==='attune-gate')return {kind:'awaken',label:'Awaken gate',tile:q.gate.tile};
 if(atlasExploring(u)||G.journeying(u)||(u.journey&&!u.journey.on&&!u.journey.why)||q.action?.type==='restore-gate')return {kind:'manual',label:'Order Atlas'};
 return {kind:'explore',label:'Auto explore'};
}
// The next-order button is global, even with another unit selected. Name the
// actor on direct commands rather than making a Scout appear to awaken a gate.
export const atlasPriorityLabel=action=>action.kind==='manual'?action.label:'Atlas: '+action.label;
export function atlasExpeditionOrder(engine,s,map,u){
 if(!atlasExploring(u)||s.landing||s.victory||G.resting(u)||G.enemyNear(s,u))return null;
 const known=G.knownTiles(s),geo=G.geometryOf(s),gates=atlasJourneyStatus(engine,s,map,u.journey.gate).gates,charge=G.travelerStatus(s).charge;
 // Known hostile threat radius, computed once per decision and checked along
 // the entire prospective route, not just its destination.
 const danger=new Set(s.rivals.flatMap(r=>!r.war||r.defeated?[]:(r.units||[]).filter(v=>G.isMilitary(v)&&known.has(v.tile)).flatMap(v=>geo.around(v.tile,2))));
 const viable=g=>!g.visited&&!g.restore&&(!g.attuned||charge>0&&!!G.dimensionFor(s,g.tile))&&Number.isFinite(g.cost)&&g.path.every(k=>!danger.has(k));
 let target=gates.find(g=>g.tile===u.journey.gate);
 if(target&&!viable(target))return {type:'journey',unit:u.id,tile:null,mode:'expedition'};
 if(!target){
  target=gates.find(viable);
  if(target)return {type:'journey',unit:u.id,tile:target.tile,mode:'expedition'};
 }else{
  if(!u.mp)return null;
  // Before the first crossing, walk onto a real, safely reachable cache
  // instead of merely awakening from beside it. Never delay a legal gate
  // action if the site cannot be reached this turn.
  if(s.openingAdventure===1&&!(s.expeditions||[]).length&&!target.attuned&&target.adjacent&&u.tile!==target.tile&&!s.sites.includes(target.tile)&&!danger.has(target.tile)){
   const plan=G.travelPlan(engine,s,map,u.tile,{to:target.tile,knownOnly:true}),path=plan.route(target.tile);
   if(path?.length&&plan.dist.get(target.tile)<=u.mp&&path.every(k=>!danger.has(k)))return {type:'move',unit:u.id,tile:target.tile,knownOnly:true,gate:target.tile,expeditionMode:true};
  }
  if(target.action?.type==='attune-gate')return {...target.action,expeditionMode:true};
  if(target.action?.type==='expedition-open')return {type:'journey-stop',unit:u.id,why:'enter'};
  if(target.action?.type==='move')return target.action;
  return null; // Gate cooling or not enough movement: no nag and no spending.
 }
 if(!u.mp||known.size>=geo.n)return null;
 // No reachable gate: follow actual revealed frontiers. Rank fresh area using
 // the same editable Sprout scout policy and travel costs as ordinary scouts.
 const sight=G.sightRadius(u,engine),frontier=G.frontier(s,sight),plan=G.travelPlan(engine,s,map,u.tile,{knownOnly:true});
 const candidates=[];
 for(const [k,cost] of plan.dist){
  if(k===u.tile||danger.has(k)||!known.has(k)||!frontier(k)||['water','mountain'].includes(map[k].terrain))continue;
  const fresh=geo.around(k,sight).filter(n=>!known.has(n)).length;
  candidates.push({tile:k,cost,priority:engine.runPolicy('scout-priority',[fresh,cost,false])});
 }
 candidates.sort((a,b)=>Number(b.cost<=u.mp)-Number(a.cost<=u.mp)||b.priority-a.priority||a.cost-b.cost||a.tile-b.tile);
 for(const c of candidates){const path=plan.route(c.tile);if(!path?.length||path.some(k=>danger.has(k)))continue;
  const step=path.filter(k=>plan.dist.get(k)<=u.mp).at(-1);if(step!==undefined)return {type:'move',unit:u.id,tile:step,knownOnly:true,gate:null,expeditionMode:true};
 }
 return null; // Fully explored/trapped: remain quietly on standby.
}
export function atlasAdventureText(engine,s,map,u){
 if(!atlasExploring(u))return '';
 if(G.resting(u))return 'Adventure paused · resting';
 if(G.enemyNear(s,u))return 'Adventure held · enemy near';
 if(u.journey.gate!=null){const g=atlasJourneyStatus(engine,s,map,u.journey.gate).gate;return g?'Adventure · '+g.status:'Adventure · finding another gate'}
 return 'Adventure · seeking ruins or new land';
}


// A city or another miniature can cover Atlas on the same hex. The normal
// "next unit" reminder intentionally excludes spent/standing units, so expose
// her only in that local selection. This never wakes, moves or spends for her.
export function atlasStackShortcut(s,tile,selectedUnit=null){
 if(!s||s.landing||s.victory||!Number.isInteger(tile)||!s.explored?.includes(tile))return '';
 const hero=s.units.find(u=>u.type==='traveler'&&u.tile===tile&&u.id!==selectedUnit);
 if(!hero)return '';
 const status=G.resting(hero)?' · Resting':hero.mp===0?' · No moves left':' · '+hero.mp+' moves left';
 return '<button type="button" class="atlas-stack-shortcut" data-do="unit" data-id="'+hero.id+'" aria-label="'+esc('Select Atlas Jackson'+status)+'" title="Select Atlas Jackson">Atlas</button>';
}
