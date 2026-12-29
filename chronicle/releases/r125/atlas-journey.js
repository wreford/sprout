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
  return {...g,x:x+1,y:y+1,name:world?.name||'Ancient ruins',visited,restore,restored:G.restoredGates(s).includes(g.tile),adjacent,cost,distance,path,status,action,planOrder,cooldown,ready};
 }).sort((a,b)=>Number(a.visited)-Number(b.visited)||Number(!!(b.action||b.planOrder))-Number(!!(a.action||a.planOrder))||a.cost-b.cost||a.distance-b.distance||a.tile-b.tile);
 const data={engine,map,hero,charge,gates};cache.set(s,data);return data
}
// `on` says she is on her way by herself; `danger` that an enemy holds her up.
export function atlasJourneyStatus(engine,s,map,target=null){
 const {hero,charge,gates}=routeData(engine,s,map);target??=hero?.journey?.gate??null;const on=G.journeying(hero)&&target===hero.journey.gate,danger=on&&G.enemyNear(s,hero);
 const gate=gates.find(g=>g.tile===target)||gates.find(g=>!g.visited)||null;
 const title=gate?(gate.attuned?gate.name:'Ancient ruins'):'Find an ancient gate';
 if(!hero)return {title:'Atlas unavailable',detail:'The relic satchel is at your capital.',gate:null,action:null,gates,charge};
 if(s.victory)return {title:'Journey complete',detail:'Continue in a new timeline.',gate,action:null,gates,charge};
 if(G.resting(hero))return {title:'Atlas is resting',detail:'Wake her to resume the journey.',gate,action:null,gates,charge};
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
export function atlasCompactJourney(engine,s,map,target=null){
 const q=atlasJourneyStatus(engine,s,map,target),g=q.gate,remaining=q.gates.filter(x=>!x.visited).length
 const label=q.action?.type==='restore-gate'?'Restore':q.action?.type==='attune-gate'?'Awaken':q.action?.type==='expedition-open'?'Enter':q.action?.type==='move'?'Travel':q.planOrder?.wait?'Wait here':q.planOrder?'Plan travel':''
 const going=q.on&&(!q.action||q.action.type==='move')
 const short=going?q.danger?'Held · enemy near':q.gate.adjacent?q.detail:Number.isFinite(g.cost)?'On her way · '+g.cost+' move'+(g.cost===1?'':'s')+' to go':q.detail:q.action?.type==='move'?g.cost+' move'+(g.cost===1?'':'s')+' to gate':q.action?.type==='restore-gate'?q.detail:q.action?.type==='attune-gate'?'Ready to awaken':q.action?.type==='expedition-open'?'Ready to enter':
  !q.gates.length?'Explore for ruins':g?.visited?'World explored':q.detail.replace('Atlas is resting','Resting').replace('Wake her to resume the journey.','Resting · wake to travel').replace('Explore new land to discover another gate.','Explore for another gate')
 const full=q.title+' · '+q.detail+(g?' · '+g.x+', '+g.y:'')
 return '<div class="atlas-compact" aria-label="Atlas journey"><button class="atlas-status" type="button" data-do="atlas-gates" aria-label="Gates: '+esc(full)+'" title="'+esc(full)+'"><strong>Gates'+(remaining?' '+remaining:'')+'</strong><small>'+esc(short)+'</small><span aria-hidden="true">›</span></button>'+(going?'<button class="atlas-step" type="button" data-do="atlas-journey-stop" aria-label="Stop the journey">Stop</button>':label?'<button class="atlas-step primary" type="button" data-do="atlas-gate-step" data-id="'+g.tile+'" title="'+esc(full)+'" aria-label="'+(q.planOrder?(q.planOrder.wait?'Wait for gate':'Plan travel to gate'):label+' gate')+'">'+label+'</button>':'')+'</div>'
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
