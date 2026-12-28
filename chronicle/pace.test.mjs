import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep} from './watch-model.js'
import {makeMod} from './mods.js';
import {goldOptions} from './turn-review.js'
import {practiceMode,gameStorageKey,practiceInitial} from './game-storage.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src),tech=id=>G.TECHS.find(q=>q.id===id)
const options={id:'random',region:'aegean',era:'foundations',rivals:1,difficulty:'easy',victory:'sandbox',turnLimit:80}
const start=pace=>watchStart(E,824201,{scenario:{...options,pace}})
function go(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
test('marathon is a real campaign setting, substantially extends research, length, buildings and growth thresholds, leaves map and movement alone',()=>{
 const a=start('standard'),b=start('marathon'),s=b.state;
 assert.deepEqual(a.map,b.map);assert.deepEqual(a.state.units,b.state.units);
 assert.equal(G.paceKey(s),'marathon');assert.equal(s.campaign.turnLimit,320);
 assert.equal(G.researchQuote(E,s,tech('irrigation')).cost,80);assert.equal(G.researchQuote(E,a.state,tech('irrigation')).cost,16);
 assert.equal(G.projectCost(E,s,'builder'),45);assert.equal(G.projectCost(E,a.state,'builder'),15);
 assert.equal(G.campaignYear({...s,turn:5}),-3975);assert.equal(G.campaignYear({...a.state,turn:4}),-3925);
 const c={pop:1,food:12};assert.deepEqual(G.nextGrowth(E,c,3,a.state),[2,0]);assert.deepEqual(G.nextGrowth(E,c,3,s),[1,13]);assert.deepEqual(G.nextGrowth(E,{pop:1,food:38},3,s),[2,0]);
 assert.equal(G.growthEstimate(E,c,3,32,a.state).turns,1);assert.equal(G.growthEstimate(E,c,3,32,s).turns,27);
 assert.equal(G.paceKey(G.rivalPerspective(s,0)),'marathon');
});
test('research inspiration remains modest in marathon rather than multiplying the reward',()=>{
 const {state:s,map}=start('marathon');const a=G.clone(go(s,map,{type:'opening-find',key:'council',choice:0})),b=a.units.find(u=>u.type==='builder');b.tile=a.cities[0].tile;
 const n=go(a,map,{type:'improve',unit:b.id,kind:'farm'}),quote=G.researchQuote(E,n,tech('irrigation'));
 assert.equal(quote.base,80);assert.equal(quote.saving,4);assert.equal(quote.cost,76);
 const d=G.clone(n);d.research='irrigation';d.science=75;d.rivals=[];d.cities[0].project=null;
 assert.equal(G.researchPlanForecast(E,d,1)[0].turns,1);assert(go(d,map,{type:'turn'}).techs.includes('irrigation'));
});
test('marathon construction forecast and rush cost match actual completion, including queued projects',()=>{
 const {state:s,map}=start('marathon'),a=G.clone(s),c=a.cities[0];a.gold=200;a.rivals=[];c.project='builder';c.production=10;c.queue=['warrior'];
 const target=G.projectCost(E,a,'builder'),rate=G.economy(E,a,map,c).prod,plan=G.queueForecast(E,c,rate,120,a);
 assert.equal(target,45);assert.equal(plan[0].turns,G.projectEstimate(E,c.production,rate,target).turns);
 const q=goldOptions(E,a,map).find(x=>x.kind==='rush'&&x.id===c.id);assert(q);assert.equal(q.cost,70);
 const bought=go(a,map,{type:'buy',city:c.id});assert.equal(bought.gold,130);assert.equal(bought.cities[0].production,target);
 const n=go(bought,map,{type:'turn'});assert(n.units.some(u=>u.type==='builder'));assert.equal(n.cities[0].project,'warrior');assert.equal(a.cities[0].production,10)
});
test('changing pace preserves the actual current year, map, progress and immutable original state',()=>{
 const {state:s,map}=start('standard'),a=G.clone(s);a.turn=11;a.science=7;a.cities[0].production=9;const year=G.campaignYear(a);
 const b=go(a,map,{type:'set-pace',pace:'marathon'});assert.equal(G.campaignYear(b),year);assert.equal(G.campaignYear({...b,turn:15}),year+25);
 assert.equal(b.campaign.turnLimit,11+(80-11)*4);assert.equal(b.science,a.science);assert.deepEqual(b.cities,a.cities);assert.deepEqual(b.units,a.units);assert.deepEqual(G.campaignMap(b),map);
 assert.equal(G.paceKey(a),'standard');assert.equal(a.campaign.turnLimit,80);assert(G.transition(E,b,map,{type:'set-pace',pace:'marathon'}).error)
 const c=go(b,map,{type:'set-pace',pace:'standard'});assert.equal(G.campaignYear(c),year);assert.equal(c.campaign.turnLimit,80);assert.equal(G.paceKey(c),'standard');
});
test('marathon gates and expeditions recover at real turn boundaries rather than chaining endlessly',()=>{
 const {state:s,map}=watchStart(E,824201,{scenario:{...options,id:'gateway',pace:'marathon'}}),a=G.clone(s),h=a.units.find(u=>u.type==='traveler'),first=a.gateSites[0];h.tile=first;a.explored=map.map(t=>t.i);h.mp=3;
 const b=go(a,map,{type:'attune-gate',tile:first,unit:h.id});assert.equal(G.gateCooldown(b),5);assert.equal(G.nearbyGates(b,map).length,0);
 const other=G.clone(b),second=s.gateSites[1];other.units.find(u=>u.id===h.id).tile=second;assert(G.transition(E,other,map,{type:'attune-gate',tile:second,unit:h.id}).error);
 const route=G.expeditionOptions(b,map).find(q=>q.tile===first);assert(route);
 const idx=route.world.choices.findIndex((p,i)=>{const q=G.expeditionChoice(E,b,route.world,i,first);return q.affordable&&!q.requiresCity&&q.hp<100});assert(idx>=0);
 const c=go(b,map,{type:'expedition',tile:first,choice:idx});assert.equal(G.expeditionCooldown(c),8);assert.deepEqual(G.expeditionOptions(c,map),[]);
 assert.equal(G.expeditionCooldown({...c,turn:c.turn+7}),1);assert.equal(G.expeditionCooldown({...c,turn:c.turn+8}),0);
 assert.equal(G.gateCooldown({...b,turn:b.turn+5}),0);
});
test('marathon does not stack early finds and shows at most a single meaningful scene per turn',()=>{
 let {state:s,map}=start('marathon'),events=0;
 for(let i=0;i<15;i++){const out=watchStep(E,s,map,'industry');s=out.state;assert(out.events.length<=1);events+=out.events.length}
 assert(events>0);const finds=G.allFinds(s);for(let i=1;i<finds.length;i++)assert(finds[i].turn-finds[i-1].turn>=10);assert(finds.length<=3);
 const expeditions=s.expeditions||[];for(let i=1;i<expeditions.length;i++)assert(expeditions[i].turn-expeditions[i-1].turn>=8)
});
test('practice mode isolates campaign, preferences, and IDE drafts; seeded parameters never alter the normal game',()=>{
 const keys=['chronicle-v1-save','chronicle-reminders-v1','chronicle-waits-v1','chronicle-automation-v1','chrono-gold-reminders-v1','chrono-map-style','chronicle-audio-v1','sprout-draft:test'];
 const m=new Map(keys.map(k=>[gameStorageKey(k,''),'main-'+k]));
 for(const k of keys)m.set(gameStorageKey(k,'?practice=1'),'practice-'+k);
 for(const k of keys){assert.equal(m.get(gameStorageKey(k,'')),'main-'+k);assert.equal(m.get(gameStorageKey(k,'?practice=1')),'practice-'+k)}
 assert(practiceMode('?practice=1'));assert(!practiceMode('?practice=0'));assert.equal(practiceInitial('?seed=99'),null);
 assert.deepEqual(practiceInitial('?practice=1&seed=824201&region=aegean&pace=marathon'),{seed:824201,settings:{id:'random',region:'aegean',pace:'marathon'}});
 assert.equal(practiceInitial('?practice=1&seed=abc').seed,null);
});

test('existing growth rule packs also change the shared Marathon growth threshold',async()=>{
 const {state:s}=start('marathon'),expanded=await createEngine(makeMod(src,'expansion')),winter=await createEngine(makeMod(src,'survival')),c={pop:1,food:30};
 assert.deepEqual(G.nextGrowth(expanded,c,3,s),[2,4]);
 assert.deepEqual(G.nextGrowth(E,c,3,s),[1,31]);
 assert.deepEqual(G.nextGrowth(winter,c,3,s),[1,30]);
});
