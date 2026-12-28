import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {createEngine} from './engine.js';
import {watchStart,watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js';import * as G from './game-model.js';import {ATLAS_SCENES} from './atlas-scenes.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8');
test('watch is an actual autonomous full campaign and derives scenes from state changes',async()=>{
 const e=await createEngine(src),a=watchStart(e,824199);assert.equal(a.state.cities.length,1);assert.equal(a.events[0].kind,'foundation');assert.equal(a.state.campaign.version,2);const startHash=e.hash(a.state);
 let s=a.state;const seen=new Set(a.events.map(x=>x.kind));for(let i=0;i<5;i++){const q=watchStep(e,s,a.map,'science');assert(q.state.turn===s.turn+1||q.state.victory);for(const event of q.events){seen.add(event.kind);assert(event.tile>=0&&event.tile<G.N);const recipe=sceneRecipe(event,q.state);assert(recipe.variant>=0&&recipe.variant<4);if(recipe.art)assert(recipe.art.index>=0);else assert(ATLAS_SCENES[recipe.atlas])}s=q.state;if(s.victory)break}
 assert.equal(e.hash(a.state),startHash);assert(s.techs.length>0||s.science>0);assert(s.turn>1);assert(seen.size>=2);assert(e.stats.policyCalls>0);
 const e2=await createEngine(src),b=watchStart(e2,824199);let t=b.state;for(let i=0;i<5&&!t.victory;i++)t=watchStep(e2,t,b.map,'science').state;assert.deepEqual(s,t)
})
test('scene recipes describe only real world changes and can be composed without a new asset',()=>{
 const seed=824200,old=G.newLanding(seed),s=G.clone(old);s.turn=3;s.techs=['masonry'];const m=G.makeMap(seed,old.arrival.region);
 const events=collectWatchEvents(old,s,m);assert.equal(events[0].kind,'research');assert.equal(events[0].title,'Masonry discovered');assert.equal(sceneRecipe(events[0],s).atlas,'research')
})

test('watch events distinguish negotiated trade and actual pact revisions',()=>{
 const old=G.newWorld(),s=G.clone(old);const m=G.makeMap(old.seed);s.rivals[0].treaty=true;s.rivals[0].tradeType='knowledge';const first=collectWatchEvents(old,s,m).find(e=>e.kind==='trade');assert.match(first.title,/Scholarly exchange/);assert.equal(sceneRecipe(first,s).atlas,'trade');
 const t=G.clone(s);t.rivals[0].tradeType='provision';const changed=collectWatchEvents(s,t,m).find(e=>e.kind==='trade');assert.match(changed.title,/Grain compact/);assert(!collectWatchEvents(t,t,m).some(e=>e.kind==='trade'));
});

test('story chapters are tied to completed projects, persist and do not repeat',async()=>{
 const e=await createEngine(src),old=G.clone(G.newWorld()),map=G.makeMap(old.seed),c=old.cities[0];
 old.techs=['masonry','metallurgy'];c.project='foundry';c.production=G.PROJECTS.foundry.cost;
 const t=G.transition(e,old,map,{type:'turn'});assert.equal(t.error,'');
 assert.deepEqual(t.state.chapters,[{key:'forge',turn:t.state.turn,city:c.name,tile:c.tile}]);assert.equal(old.chapters,undefined);
 const ev=collectWatchEvents(old,t.state,map).find(q=>q.kind==='chapter');assert.equal(ev.chapter,'forge');assert.equal(sceneRecipe(ev,t.state).atlas,'forge');assert.equal(ev.tile,c.tile);
 assert(!collectWatchEvents(t.state,t.state,map).some(q=>q.kind==='chapter'));
 const save=JSON.parse(JSON.stringify(t.state));assert.deepEqual(save.chapters,t.state.chapters);
});

test('watch story pacing delays only non-military rival victories, preserving deterministic seed',async()=>{
 const e=await createEngine(src),a=watchStart(e,824201,{story:true}),b=watchStart(e,824201,{story:true});
 assert.deepEqual(a.state,b.state);assert.deepEqual(a.map,b.map);assert.equal(a.state.campaign.rivalGrace,40);
 const s=G.clone(a.state);s.rivals[0].victory=true;s.turn=19;
 assert.equal(G.campaignOutcome(e,s,a.map),'');
 const normal=G.clone(s);delete normal.campaign.rivalGrace;assert.equal(G.campaignOutcome(e,normal,a.map),'A rival claims the era');
 s.turn=40;assert.equal(G.campaignOutcome(e,s,a.map),'A rival claims the era');
});

test('all twelve expedition scene recipes use existing original assets and real relic choices',()=>{
 for(const w of G.DIMENSIONS){const e={kind:'dimension',world:w.id,turn:3,tile:5};const recipe=sceneRecipe(e,G.newLanding(72));
  assert(recipe.art);assert(existsSync(new URL('art/'+recipe.art.file,import.meta.url)));
  if(w.choices[0].legacy){assert.equal(recipe.art.cols,1);assert.equal(recipe.art.rows,1)}
 }
});

test('completed Great Library has its own original illustrated chapter, not generic construction',async()=>{
 const e=await createEngine(src),s=G.clone(G.newWorld()),map=G.makeMap(s.seed),c=s.cities[0];
 s.techs=G.TECHS.map(t=>t.id);c.project='greatlibrary';c.production=G.PROJECTS.greatlibrary.cost;
 const q=G.transition(e,s,map,{type:'turn'});assert.equal(q.error,'');assert(q.state.cities[0].buildings.includes('greatlibrary'));
 const ev=collectWatchEvents(s,q.state,map).find(x=>x.chapter==='library');assert(ev);assert.equal(sceneRecipe(ev,q.state).atlas,'library');assert.equal(sceneRecipe(ev,q.state).variant,2);assert(existsSync(new URL('art/'+ATLAS_SCENES.library.file,import.meta.url)));
 assert(!collectWatchEvents(q.state,q.state,map).some(x=>x.chapter==='library'));
});
