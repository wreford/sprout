import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createEngine} from './engine.js';
import {watchStart,watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js';import * as G from './game-model.js';import {ATLAS_SCENES} from './atlas-scenes.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8');
test('watch is an actual autonomous full campaign and derives scenes from state changes',async()=>{
 const e=await createEngine(src),a=watchStart(e,824199);assert.equal(a.state.cities.length,1);assert.equal(a.events[0].kind,'foundation');assert.equal(a.state.campaign.version,2);const startHash=e.hash(a.state);
 let s=a.state;const seen=new Set(a.events.map(x=>x.kind));for(let i=0;i<5;i++){const q=watchStep(e,s,a.map,'science');assert(q.state.turn===s.turn+1||q.state.victory);for(const event of q.events){seen.add(event.kind);assert(event.tile>=0&&event.tile<G.N);const recipe=sceneRecipe(event,q.state);assert(recipe.variant>=0&&recipe.variant<3);if(recipe.art)assert(recipe.art.index>=0);else assert(ATLAS_SCENES[recipe.atlas])}s=q.state;if(s.victory)break}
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
