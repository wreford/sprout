import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newWorld,clone,TECHS} from './game-model.js'
import {compactPrimaryLabel,pendingOrders,unitNeedsOrder,newAlarms,nextOrder,canDirectMove,DEFAULT_REMINDERS} from './turn-review.js'
test('turn review respects movement, deliberate waits, idle production and research',()=>{
 const s=clone(newWorld())
 s.units[1].mp=0;s.cities[0].project=null;s.research=null
 const first=pendingOrders(s)
 assert.deepEqual(first.units.map(u=>u.id),[s.units[0].id,s.units[2].id])
 assert.equal(first.cities.length,1);assert(first.research);assert.equal(first.count,4)
 assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set([s.units[0].id])).count,3)
 assert.equal(pendingOrders(s,{units:false,cities:false,research:false}).count,0)
 s.techs=TECHS.map(t=>t.id);assert.equal(pendingOrders(s).research,false)
 s.victory='Civic victory';assert.equal(pendingOrders(s).count,0)
})

test('next action cycles unresolved units, city production and research then returns to first',()=>{
 const p={units:[{id:12},{id:13}],cities:[{id:8}],research:true}
 const first=nextOrder(p);assert.deepEqual(first,{kind:'unit',id:12})
 const second=nextOrder(p,first);assert.deepEqual(second,{kind:'unit',id:13})
 const third=nextOrder(p,second);assert.deepEqual(third,{kind:'city',id:8})
 const fourth=nextOrder(p,third);assert.deepEqual(fourth,{kind:'research'})
 assert.deepEqual(nextOrder(p,fourth),first)
 assert.deepEqual(nextOrder({units:[],cities:[{id:8}],research:false},second),third)
 assert.deepEqual(nextOrder({units:[],cities:[],research:false}),{kind:'turn'})
})

test('map-first movement commits only a highlighted destination',()=>{
 const u={id:4,mp:2,tile:10},dest=new Set([9,11,12])
 assert(canDirectMove(true,u,11,dest));assert(!canDirectMove(true,u,19,dest))
 assert(!canDirectMove(true,u,10,new Set([10])));assert(!canDirectMove(false,u,11,dest))
 assert(!canDirectMove(true,{...u,mp:0},11,dest));assert(!canDirectMove(true,null,11,dest))
})
test('visible threats come first and acknowledging does not move or mutate a unit',()=>{
 const s=clone(newWorld());s.rivals[0].war=true;s.rivals[0].units=[{id:999,tile:s.cities[0].tile,type:'warrior',mp:2,hp:100}];
 const p=pendingOrders(s);assert.equal(p.threats.length,1);assert.deepEqual(nextOrder(p),{kind:'threat',id:s.cities[0].id});assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set(['threat:'+s.cities[0].id])).threats.length,0);
})

test('the Next button never asks for a separate automatic step: one tap with clear orders is one turn',async()=>{
 const {readFileSync}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 const src=readFileSync(new URL('game.js',import.meta.url),'utf8');
 const start=src.indexOf('async function nextAction('),end=src.indexOf('document.addEventListener',start);
 assert(start>=0&&end>start);
 let advances=0,autoCalls=0,cleared=0,moving=true;const scope={openingAdventureAction:()=>null,activeRecovery:()=>null,closingGateDeparture:()=>false,citylessProgress:()=>null,focusedBattle:()=>null,switching:false,snapshotPreview:null,thinking:null,autoRunning:false,state:{},map:[],mapView:{isAnimating:()=>moving,clearMotion(){moving=false;cleared++}},pendingOrders:()=>({threats:[]}),reminders:{},reviewWaits:()=>new Set(),auto:{runOnNext:true},runAutomation:async()=>{autoCalls++},queuedAction:()=>({kind:'turn'}),act:a=>{assert.equal(a.type,'turn');advances++},render:()=>{}};
 const next=runInNewContext(src.slice(start,end)+';nextAction',scope);
 for(let i=1;i<=3;i++){await next();assert.equal(advances,i)}
 assert.equal(autoCalls,0);assert.equal(cleared,1);
 scope.thinking={};await next();assert.equal(advances,3,'a turn under way is not ended twice');scope.thinking=null;scope.switching=true;await next();assert.equal(advances,3,'a pending storage transaction is not interrupted by a turn');scope.switching=false;
 scope.pendingOrders=()=>({threats:[{id:7}]});let shown=0;scope.showThreat=id=>{assert.equal(id,7);shown++};await next();assert.equal(advances,3);assert.equal(shown,1);
})

import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {automationReadiness,DEFAULT_AUTO,automationEnabled} from './automation.js'
import {goldReminder,goldMilestone,goldOptions} from './turn-review.js'
import {rosterStatus} from './map-options.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source),map=G.makeMap(824199);
function quietFixture(){
 const s=G.clone(G.newLanding(824199));s.landing=false;s.cities=G.clone(G.newWorld().cities);s.campaign={version:2,freeplay:true};
 s.rivals.forEach(r=>{r.war=false;r.units=[];r.cities=[];r.defeated=true});s.explored=map.map(t=>t.i);
 s.research=null;s.techs=G.TECHS.map(t=>t.id);s.cities[0].project='builder';s.units=[];return s
}
test('fully explored scout never offers an empty auto action; known frontier offers a real order',()=>{
 const s=quietFixture(),u={id:991,type:'scout',tile:s.cities[0].tile,mp:3,hp:100};s.units=[u];
 const before=JSON.stringify(s),settings={...DEFAULT_AUTO,builders:false,horizon:0};
 const idle=automationReadiness(E,s,map,settings);assert.equal(idle.canRun,false);assert.deepEqual(idle.idle,[991]);assert.equal(idle.first,null);
 assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set(idle.idle)).count,0);assert.equal(JSON.stringify(s),before);
 const frontier=G.clone(s);frontier.explored=G.around(u.tile,1);
 const ready=automationReadiness(E,frontier,map,settings);assert.equal(ready.canRun,true);assert.equal(ready.first.type,'move');
});
test('manual fortify persists through turns and saves, heals, and stays silent while danger is announced separately',()=>{
 let s=quietFixture();const u={id:992,type:'warrior',tile:s.cities[0].tile,mp:2,hp:50};s.units=[u];
 const apply=a=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');s=G.clone(out.state)};
 apply({type:'fortify',unit:u.id});assert(G.standingFortified(s.units[0]));assert.equal(s.units[0].mp,0);
 for(let i=0;i<2;i++)apply({type:'turn'});
 const v=s.units.find(q=>q.id===u.id);assert(G.standingFortified(v));assert(v.hp>=90);assert(v.mp>0);
 assert.equal(pendingOrders(s).units.some(q=>q.id===u.id),false);assert.equal(rosterStatus(v,new Set(),()=>false),'fortified');
 assert(!automationEnabled({...DEFAULT_AUTO,military:true},v,{},s));assert(G.standingFortified(JSON.parse(JSON.stringify(v))));
 const before=G.clone(s);s.rivals[0].war=true;s.rivals[0].defeated=false;s.rivals[0].units=[{id:994,type:'warrior',tile:G.adjacent(v.tile)[0],mp:2,hp:100}];
 assert(!unitNeedsOrder(s,v));assert(!pendingOrders(s).units.some(q=>q.id===u.id));assert.deepEqual(newAlarms(before,s).map(q=>q.id),[u.id]);assert.deepEqual(newAlarms(s,s),[]);const warning=pendingOrders(s).threats[0];assert(warning);assert.deepEqual(nextOrder(pendingOrders(s)),{kind:'threat',id:warning.id});assert.deepEqual(nextOrder(pendingOrders(s,DEFAULT_REMINDERS,new Set(['threat:'+warning.id]))),{kind:'turn'});assert(G.standingFortified(v));const mp=v.mp;apply({type:'wake',unit:u.id});assert(!G.standingFortified(s.units.find(q=>q.id===u.id)));assert.equal(s.units.find(q=>q.id===u.id).mp,mp);assert(unitNeedsOrder(s,s.units.find(q=>q.id===u.id)));
});
test('automatic resting remains one-turn fortification and restores readiness',()=>{
 let s=quietFixture();s.units=[{id:995,type:'warrior',tile:s.cities[0].tile,mp:2,hp:50}];
 let out=G.transition(E,s,map,{type:'fortify',unit:995,standing:false});assert.equal(out.error,'');assert(out.state.units[0].fortified);assert(!G.standingFortified(out.state.units[0]));
 out=G.transition(E,out.state,map,{type:'turn'});assert.equal(out.error,'');assert(!out.state.units[0].fortified);assert(pendingOrders(out.state).units.some(u=>u.id===995));
});
test('Sprout treasury milestones double, respect legacy source, and need an actual affordable purchase',async()=>{
 for(const [n,want] of [[0,0],[49,0],[50,50],[99,50],[100,100],[199,100],[200,200],[399,200],[400,400],[1000000,819200]])assert.equal(goldMilestone(E,n),want);
 const legacy=await createEngine(source);legacy.replaceSource(source.split('-- Gold reminders')[0]);assert.equal(goldMilestone(legacy,250),200);
 const s=quietFixture();s.gold=100;s.cities[0].production=0;const before=JSON.stringify(s);
 const advice=goldReminder(E,s,map);assert.equal(advice.level,100);assert(advice.options.some(x=>x.kind==='rush'));assert.equal(JSON.stringify(s),before);
 assert.equal(goldReminder(E,s,map,100),null);s.gold=199;assert.equal(goldReminder(E,s,map,100),null);s.gold=200;assert.equal(goldReminder(E,s,map,100).level,200);
 assert.equal(goldReminder(E,s,map,0,false),null);s.cities[0].project=null;assert.deepEqual(goldOptions(E,s,map),[]);assert.equal(goldReminder(E,s,map),null);
});

import {guardRecommendation} from './turn-review.js'
test('the last already selected ordinary infantry can be explicitly stationed, and remains quiet after save/restore',()=>{
 let s=quietFixture(),u={id:996,type:'warrior',tile:s.cities[0].tile,mp:2,hp:100,home:s.cities[0].id};s.units=[u];
 const selected={kind:'unit',id:u.id},pending=pendingOrders(s,DEFAULT_REMINDERS,new Set(),map),before=JSON.stringify(s);
 assert.deepEqual(nextOrder(pending,selected),selected);
 assert.deepEqual(guardRecommendation(s,map,pending,selected,selected),{kind:'guard',id:u.id,city:s.cities[0].id});
 assert.equal(JSON.stringify(s),before,'preview is read-only; selecting infantry never guards it');
 assert.equal(guardRecommendation(s,map,pending,null,selected),null,'first tap selects');
 const committed=G.transition(E,s,map,{type:'fortify',unit:u.id});assert.equal(committed.error,'');assert.equal(committed.state.units[0].tile,u.tile);
 assert(G.standingFortified(committed.state.units[0]));assert.equal(committed.state.units[0].mp,0);
 s=JSON.parse(JSON.stringify(committed.state));
 for(let i=0;i<2;i++){const out=G.transition(E,s,map,{type:'turn'});assert.equal(out.error,'');s=out.state;assert(G.standingFortified(s.units[0]));assert(!pendingOrders(s).units.some(v=>v.id===u.id))}
 const wake=G.transition(E,s,map,{type:'wake',unit:u.id});assert.equal(wake.error,'');assert(unitNeedsOrder(wake.state,wake.state.units[0]));
});
test('guard shortcut never takes priority over tactical choices, veteran/companion orders or actual movement',()=>{
 const s=quietFixture(),city=s.cities[0],u={id:997,type:'warrior',tile:city.tile,mp:2,hp:100,home:city.id};s.units=[u];
 const current={kind:'unit',id:u.id},quote=(v,edit=()=>{},pEdit=()=>{})=>{const t=G.clone(s);t.units=[{...u,...v}];edit(t);const p=pendingOrders(t,DEFAULT_REMINDERS,new Set(),map);pEdit(p);return guardRecommendation(t,map,p,current,nextOrder(p,current))};
 assert(quote({}));for(const v of [{type:'archer'},{type:'traveler'},{companion:'roc'},{variant:'qin'},{hp:99},{mp:1},{xp:3},{autoOrder:true},{held:true},{fortified:true,standingFortify:true},{journey:{on:true}},{settlementTarget:10}])assert.equal(quote(v),null,JSON.stringify(v));
 const far=map.find(t=>G.geometryOf(s).distance(t.i,city.tile)>2&&G.owners(s)[t.i]!==0).i;
 assert.equal(quote({tile:far}),null);
 assert.equal(quote({},t=>{t.rivals[0].war=true;t.rivals[0].defeated=false}),null,'no recommendation during war');
 assert.equal(quote({},t=>{t.units.push({id:999,type:'archer',tile:city.tile,mp:2,hp:100})}),null,'cycles to another ready unit');
 assert.equal(quote({},()=>{},p=>p.threats=[{id:city.id}]),null);
});

test('repeat infantry orders are explicit: guard commits only by tap; tactical and review paths merely open choices',async()=>{
 const {runInNewContext}=await import('node:vm');
 const src=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=src.indexOf('async function nextAction('),end=src.indexOf('document.addEventListener',start);
 const unit={id:12,type:'warrior',mp:2},actions=[],dialogs=[];
 let q={kind:'guard',id:unit.id};
 const scope={openingAdventureAction:()=>null,activeRecovery:()=>null,closingGateDeparture:()=>false,citylessProgress:()=>null,focusedBattle:()=>null,switching:false,snapshotPreview:null,thinking:null,autoRunning:false,state:{},map:[],mapView:{isAnimating:()=>false},pendingOrders:()=>({threats:[]}),reminders:{},reviewWaits:()=>new Set(),queuedAction:()=>q,act:a=>actions.push([a.type,a.unit]),getUnit:()=>unit,openBattleOrDialog:u=>dialogs.push(['attack',u.id]),reviewTurn:flag=>dialogs.push(['review',flag]),render:()=>{}};
 const next=runInNewContext(src.slice(start,end)+';nextAction',scope);
 await next(false);assert.deepEqual(actions,[]);await next();assert.deepEqual(actions,[['fortify',12]]);
 q={kind:'attack-preview',id:12};await next();q={kind:'review-orders',id:12};await next();
 assert.deepEqual(dialogs,[['attack',12],['review',true]]);assert.equal(actions.length,1);
});

test('a failed expedition reserves Next for deliberate recovery, not normal orders or a battle',async()=>{
 const {runInNewContext}=await import('node:vm');
 const src=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=src.indexOf('async function nextAction('),end=src.indexOf('document.addEventListener',start);
 const receipt={fallen:true,ready:true,marks:2},calls=[];
 const scope={openingAdventureAction:()=>null,activeRecovery:()=>receipt,recoverExpedition:async q=>calls.push(q),focusedBattle:()=>{throw Error('A fallen expedition cannot fight')},switching:false,snapshotPreview:null,thinking:null,autoRunning:false,state:{}};
 const next=runInNewContext(src.slice(start,end)+';nextAction',scope);
 await next(false);assert.equal(calls.length,0);await next();assert.equal(calls.length,1);assert.equal(calls[0],receipt);
 scope.switching=true;await next();assert.equal(calls.length,1);scope.switching=false;scope.thinking={};await next();assert.equal(calls.length,1);
});

import {treasuryQuote,treasuryAction,treasuryPurchaseMode} from './turn-review.js'
import {makeUndoRecord,canUndoOrder} from './order-undo.js'
test('treasury quotes exact affordable rushes, prioritizes turns saved per gold, and respects saved reserve without blocking manual purchases',()=>{
 const s=quietFixture();s.gold=100;s.techs=G.TECHS.map(t=>t.id);const c=s.cities[0];c.project='builder';c.production=0;
 const before=JSON.stringify(s),[q]=goldOptions(E,s,map,0);assert.equal(q.kind,'rush');assert.equal(q.cost,G.rushPrice(E,s,c));assert.equal(q.remaining,s.gold-q.cost);assert(q.turnsSaved>0||q.stalled);assert.equal(JSON.stringify(s),before);
 const reserve=q.remaining+1;const [manual]=goldOptions(E,s,map,reserve);assert(!manual.keepsReserve);assert.equal(manual.cost,q.cost);assert.equal(goldReminder(E,s,map,0,true,reserve),null,'never nudges above reserve');
 assert(goldReminder(E,s,map,0,true,Math.max(0,q.remaining)));assert.notEqual(treasuryQuote(manual),treasuryQuote(q));
 const buy=G.transition(E,s,map,{type:'buy',city:c.id});assert.equal(buy.error,'');assert.equal(buy.state.gold,q.remaining);assert.equal(buy.state.cities[0].production,G.projectCost(E,s,c.project));
 c.production=G.projectCost(E,s,c.project)-1;assert(!goldOptions(E,s,map).some(x=>x.kind==='rush'));
});
test('treasury names actual upgrade differences, warns on guard/signature replacement, and restores only missing relic charges',()=>{
 const s=quietFixture();s.gold=500;const c=s.cities[0];c.project=null;s.techs=[...new Set([...G.TECHS.map(t=>t.id),'electricity',G.PROJECTS.spearman.req])];const u={id:998,type:'warrior',tile:c.tile,mp:2,hp:83,xp:2};s.units=[u];s.traveler={anchor:null,charge:5,max:6,used:1};
 const options=goldOptions(E,s,map,25),up=options.find(q=>q.kind==='upgrade'),charge=options.find(q=>q.kind==='recharge');assert(up&&charge);assert.equal(charge.gain,1);assert.match(charge.detail,/Restore 1 charge · 5 → 6/);assert.equal(charge.cost,30);
 const r=G.transition(E,s,map,{type:'upgrade-unit',unit:u.id});assert.equal(r.error,'');assert.equal(r.state.gold,up.remaining);assert.equal(r.state.units[0].hp,u.hp);assert.equal(r.state.units[0].xp,u.xp);
 const stats=G.combatStats(r.state.units[0],E);assert.equal(up.changes[0][2],stats.attack);assert.equal(up.changes[1][2],stats.defense);assert.equal(up.changes[2][2],stats.range);
 const charged=G.transition(E,s,map,{type:'recharge',policy:1});assert.equal(charged.error,'');assert.equal(charged.state.traveler.charge,6);assert.equal(charged.state.gold,charge.remaining);
 u.fortified=true;u.standingFortify=true;const guard=goldOptions(E,s,map,0).find(q=>q.kind==='upgrade');assert(!guard.recommendable);assert.match(guard.detail,/Ends standing guard/);
 u.variant='qin';const signature=goldOptions(E,s,map,0).find(q=>q.kind==='upgrade');assert(!signature.recommendable);assert.match(signature.detail,/Signature unit replaced/);
 s.traveler.charge=6;assert(!goldOptions(E,s,map).some(q=>q.kind==='recharge'));assert.equal(goldReminder(E,s,map,0,true,0),null);
 u.mp=0;assert(!goldOptions(E,s,map).some(q=>q.kind==='upgrade'));
});
test('stale single treasury quotes never confirm changed costs, funds, project or reserve',()=>{
 const s=quietFixture();s.gold=100;s.cities[0].project='builder';s.cities[0].production=0;const q=goldOptions(E,s,map,25)[0],base=treasuryQuote(q);assert(base);
 for(const change of [t=>{t.gold++},t=>{t.cities[0].production++},t=>{t.cities[0].project='scout'}]){const t=G.clone(s);change(t);assert.notEqual(treasuryQuote(goldOptions(E,t,map,25)[0]),base)}
 assert.notEqual(treasuryQuote(goldOptions(E,s,map,26)[0]),base);assert.equal(treasuryQuote(undefined),null);
});
test('comparable rushes are ordered by actual saved turns per gold, not cheapest first',()=>{
 const s=quietFixture(),c=s.cities[0];s.gold=1000;c.project='builder';c.production=0;
 const tile=G.geometryOf(s).adjacent(c.tile).find(i=>map[i].terrain!=='water'&&map[i].terrain!=='mountain');
 s.cities.push({...c,id:177,name:'East bank',tile,project:'scout',production:0});
 const picks=goldOptions(E,s,map,25).filter(q=>q.kind==='rush');assert.equal(picks.length,2);
 assert(picks.every(q=>q.keepsReserve&&q.recommendable));
 assert(picks[0].turnsSaved/picks[0].cost>=picks[1].turnsSaved/picks[1].cost);
});

test('quoted routine Treasury purchases are one step, while reserve use, cautioned upgrades and changed quotes still get review',()=>{
 const s=quietFixture();s.gold=500;s.cities[0].project='builder';s.cities[0].production=0;s.traveler={anchor:null,charge:5,max:6,used:1};const q=goldOptions(E,s,map,25).find(x=>x.kind==='rush'),quote=treasuryQuote(q);assert.equal(treasuryPurchaseMode(q,quote),'direct');assert.equal(treasuryPurchaseMode(q,undefined),'changed');assert.equal(treasuryPurchaseMode(q,'tampered'),'changed');assert.equal(treasuryPurchaseMode(null,quote),'unavailable');
 const reserve=goldOptions(E,s,map,q.remaining+1).find(x=>x.kind==='rush');assert.equal(treasuryPurchaseMode(reserve,treasuryQuote(reserve)),'review');assert.equal(treasuryPurchaseMode(reserve,quote),'changed');const charge=goldOptions(E,s,map,25).find(x=>x.kind==='recharge');assert.equal(treasuryPurchaseMode(charge,treasuryQuote(charge)),'direct');assert.deepEqual(treasuryAction(charge),{type:'recharge',policy:1});
 const u={id:998,type:'warrior',tile:s.cities[0].tile,mp:2,hp:83,xp:2,variant:'qin',fortified:true,standingFortify:true};s.units=[u];s.techs=[...new Set([...G.TECHS.map(t=>t.id),G.PROJECTS.spearman.req])];const caution=goldOptions(E,s,map,0).find(x=>x.kind==='upgrade');assert(caution);assert(!caution.recommendable);assert.equal(treasuryPurchaseMode(caution,treasuryQuote(caution)),'review');
 const action=treasuryAction(q),before=G.freeze(s),actual=G.transition(E,before,map,action);assert.equal(actual.error,'');assert.equal(actual.state.gold,q.remaining);const book=G.commit(G.newArchive(s.seed),actual.state),entry=makeUndoRecord(before,actual.state,action,{book,source:'same',selection:{},waiting:[],autoDone:null});assert(canUndoOrder(entry,actual.state,book,'same'));assert.equal(entry.before,before);assert.equal(entry.before.gold,500);assert.equal(entry.before.cities[0].production,0);
})

test('map seal compacts only long captions without losing the action or changing queue semantics',()=>{
 assert.equal(compactPrimaryLabel('unit','Atlas: Auto explore'),'Atlas auto explore');
 assert.equal(compactPrimaryLabel('unit','Atlas: Enter gate'),'Enter gate');
 assert.equal(compactPrimaryLabel('unit','Atlas: Awaken gate'),'Awaken gate');
 assert.equal(compactPrimaryLabel('unit','Order Atlas'),'Order Atlas');
 assert.equal(compactPrimaryLabel('unit','Order Field physician'),'Unit orders');
 assert.equal(compactPrimaryLabel('unit','Order Scout'),'Order Scout');
 assert.equal(compactPrimaryLabel('city','Choose production'),'City build');
 assert.equal(compactPrimaryLabel('research','Choose research'),'Research');
 for(const [kind,label] of [['turn','Next turn'],['battle-move','Move'],['battle-attack','Attack'],['guard','Guard here']])assert.equal(compactPrimaryLabel(kind,label),label);
});

test('a completed Closing Gate reserves Next for deliberate departure, never ordinary orders',async()=>{
 const {runInNewContext}=await import('node:vm');
 const src=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=src.indexOf('async function nextAction('),end=src.indexOf('document.addEventListener',start);
 let travel=0;const scope={openingAdventureAction:()=>null,activeRecovery:()=>null,closingGateDeparture:()=>true,focusedBattle:()=>{throw Error('Cannot fight after a completed closing gate')},sagaTravelMenu:()=>travel++,switching:false,snapshotPreview:null,thinking:null,autoRunning:false,state:{}};
 const next=runInNewContext(src.slice(start,end)+';nextAction',scope);
 await next(false);assert.equal(travel,0);await next();assert.equal(travel,1);
});

test('a completed cityless field mission reserves Next for departure',async()=>{
 const {runInNewContext}=await import('node:vm'),src=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=src.indexOf('async function nextAction('),end=src.indexOf('document.addEventListener',start);
 let travel=0;const scope={openingAdventureAction:()=>null,activeRecovery:()=>null,closingGateDeparture:()=>false,citylessProgress:()=>({complete:true}),archive:{saga:{}},focusedBattle:()=>{throw Error('Field mission already complete')},sagaTravelMenu:()=>travel++,switching:false,snapshotPreview:null,thinking:null,autoRunning:false,state:{}};
 const next=runInNewContext(src.slice(start,end)+';nextAction',scope);await next(false);assert.equal(travel,0);await next();assert.equal(travel,1);
});
