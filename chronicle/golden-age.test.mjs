import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart,collectWatchEvents,sceneRecipe} from './watch-model.js';
import {ATLAS_SCENES,atlasMoments} from './atlas-scenes.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const fixture=()=>{const s=G.clone(G.newWorld()),map=G.makeMap(s.seed);s.turn=10;s.campaign={version:2,victory:'sandbox'};s.rivals=[];s.research=null;s.cities.forEach(c=>{c.project=null;c.queue=[]});return {s,map}};
function go(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state}
test('a genuine second settlement earns exactly five upcoming turns of extra production/science, once per immutable history',()=>{
 const {s,map}=fixture(),u=s.units.find(q=>q.type==='settler');
 u.tile=map.find(t=>!['water','mountain'].includes(t.terrain)&&G.distance(t.i,s.cities[0].tile)>=3).i;
 const initial=G.clone(s),start=go(s,map,{type:'settle',unit:u.id});
 assert.deepEqual(s,initial);assert.equal(G.goldenAgeStatus(start).remaining,5);
 assert.deepEqual(start.goldenAge.earned,[{id:'expansion',turn:10}]);
 assert.equal(start.goldenAge.until,15);
 for(const c of start.cities){
  const no=G.clone(start);no.goldenAge.until=0;const base=G.economy(E,no,map,no.cities.find(q=>q.id===c.id)),actual=G.economy(E,start,map,c);
  assert.equal(actual.prod-base.prod,1);assert.equal(actual.science-base.science,1);
  assert.equal(actual.food,base.food);assert.equal(actual.gold,base.gold);
 }
 let n=start;
 for(let i=1;i<=6;i++){
  const expected=n.cities.reduce((v,c)=>v+G.economy(E,n,map,c).science,0);
  const prev=n;n=go(n,map,{type:'turn'});
  assert.equal(n.science-prev.science,expected+G.gateScience(prev));assert.equal(G.goldenAgeStatus(n).remaining,Math.max(0,5-i));
  assert.equal(n.goldenAge.earned.length,1);
 }
 const events=collectWatchEvents(s,start,map),ev=events.find(q=>q.kind==='golden-age');assert(ev);assert.equal(sceneRecipe(ev,start).atlas,'golden-age');assert.equal(sceneRecipe(ev,start).variant,3);
 assert(existsSync(new URL('art/'+ATLAS_SCENES['golden-age'].file,import.meta.url)));assert(atlasMoments(start).includes('golden-age'));assert(!collectWatchEvents(start,start,map).some(q=>q.kind==='golden-age'));
});
test('simultaneous engineering and research milestones extend an existing age, capped at ten future turns; forecasts match live economics',()=>{
 const {s,map}=fixture(),c=s.cities[0];s.techs=['masonry','irrigation'];s.research='writing';s.science=100;c.project='pyramid';c.production=100;
 s.goldenAge={until:18,earned:[{id:'exchange',turn:5}]};
 const actual=go(s,map,{type:'turn'});assert(actual.cities[0].buildings.includes('pyramid'));assert(actual.techs.includes('writing'));
 assert.equal(actual.goldenAge.until,21);assert.equal(G.goldenAgeStatus(actual).remaining,10);
 assert.deepEqual(actual.goldenAge.earned.map(q=>q.id),['exchange','builders','classical']);
 const forecast=G.forecastDevelopment(E,s,map,[],5),direct=G.forecastDevelopment(E,s,map,[],5,{get:()=>undefined,set:()=>{}});
 assert.deepEqual(forecast,direct);
 assert.equal(forecast.state.goldenAge.until,21);assert.equal(forecast.state.goldenAge.earned.length,3);
 assert.equal(s.goldenAge.until,18);
});
test('existing industrial knowledge is grandfathered rather than awarded retroactively; old Sprout sources get additive rules',async()=>{
 const initial=watchStart(E,824199,{scenario:{id:'industry',region:'andes',rivals:1,victory:'sandbox'}}),s=initial.state;
 assert.equal(G.goldenAgeStatus(s).remaining,0);
 assert(s.goldenAge.earned.some(q=>q.id==='classical'&&q.turn===null));assert.deepEqual(s.goldenAge.earned.map(q=>q.id),G.goldenFacts(s));assert(s.goldenAge.earned.every(q=>q.turn===null));
 assert(!atlasMoments(s).includes('golden-age'));
 const legacy=await createEngine(src);legacy.replaceSource(src.split('-- Five productive turns')[0]);assert.deepEqual(legacy.runPolicy('golden-age-yield',[3,2,1,4]),[3,3,1,5]);
 assert.equal(legacy.runPolicy('golden-age-end',[10,13,2]),20);
});

test('immutable presentation economy reuses exact rows and invalidates on a rule edit or a new snapshot',async()=>{
 const {s,map}=fixture(),c=s.cities[0];s.goldenAge={until:15,earned:[{id:'exchange',turn:10}]};s.techs=['masonry','pottery'];
 const frozen=G.freeze(s),engine=await createEngine(src),view=G.economyView(engine,frozen,map);
 const base=G.economy(engine,frozen,map,c),row=view.get(c);assert.deepEqual(row,base);assert(Object.isFrozen(row));assert(Object.isFrozen(row.worked));assert(Object.isFrozen(view.owner));
 const calls=engine.stats.calls;assert.equal(view.get(c),row);assert.equal(engine.stats.calls,calls);
 assert.deepEqual(G.projectBenefit(engine,frozen,map,c,'pyramid',view),G.projectBenefit(engine,frozen,map,c,'pyramid'));
 const nextRules=src.replace('golden-age-yield : [food prod gold science | [food, prod + 1, gold, science + 1]]','golden-age-yield : [food prod gold science | [food, prod + 2, gold, science + 3]]');
 engine.replaceSource(nextRules);const changed=view.get(c);assert.equal(changed.prod,row.prod+1);assert.equal(changed.science,row.science+2);assert.notEqual(changed,row);
 const newer=G.clone(frozen);newer.turn=15;const next=G.freeze(newer);assert.notEqual(G.economyView(engine,next,map).get(next.cities[0]),changed);
 assert.throws(()=>G.economyView(engine,newer===next?G.clone(next):newer,map),/immutable/);
});
