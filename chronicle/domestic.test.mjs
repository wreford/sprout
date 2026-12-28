import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {collectWatchEvents,sceneRecipe} from './watch-model.js'
import {atlasMoments,ATLAS_SCENES} from './atlas-scenes.js'
import {districtOrder,DEFAULT_AUTO} from './automation.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const loc=(x,y)=>G.id(x,y)
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass',site:false,resource:''}));
 s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.units=[];s.techs=['irrigation','masonry','currency','steam'];s.research=null;
 for(const r of s.rivals){r.defeated=true;r.cities=[];r.units=[];r.war=false;r.treaty=false}
 const a={...s.cities[0],tile:loc(4,9),pop:4,project:null,buildings:[],food:0,production:0},b={...a,id:s.nextId++,name:'Meridian',tile:loc(7,9)};
 s.cities=[a,b];s.improvements={};
 return {s,map,a,b}
}
test('markets connect actual owned known land, no water or rival border or speculative hidden path',()=>{
 const {s,map,a,b}=fixture();assert.equal(G.domesticNetwork(s,map).routes.length,0);a.buildings=['market'];
 const own=G.owners(s),n=G.domesticNetwork(s,map,own),r=n.routes[0];
 assert.equal(n.routes.length,1);assert.deepEqual(n.counts,{[a.id]:1,[b.id]:1});assert.equal(r.tiles[0],a.tile);assert.equal(r.tiles.at(-1),b.tile);assert.equal(r.length,3);
 for(let i=0;i<r.tiles.length;i++){const k=r.tiles[i];assert.equal(own[k],0);assert(s.explored.includes(k));if(i)assert(G.adjacent(r.tiles[i-1]).includes(k))}
 const barrier=map.map(t=>G.xy(t.i)[0]===5?{...t,terrain:'water'}:t);assert.equal(G.domesticNetwork(s,barrier).routes.length,0);
 const rival=own.slice();for(const t of map)if(G.xy(t.i)[0]===5)rival[t.i]=1;assert.equal(G.domesticNetwork(s,map,rival).routes.length,0);
 const unseen={...s,explored:s.explored.filter(k=>G.xy(k)[0]!==5)};assert.equal(G.domesticNetwork(unseen,map,own).routes.length,0)
});
test('minimum forest prevents redundant routes, with deterministic ties, and completed railway genuinely extends reach',()=>{
 const {s,map,a,b}=fixture(),c={...a,id:s.nextId++,name:'Solstice',tile:loc(6,12),buildings:['market']};
 a.buildings=['market'];b.buildings=['market'];s.cities.push(c);
 const own=Array(G.N).fill(0),n=G.domesticNetwork(s,map,own);
 assert.equal(n.routes.length,2);assert.deepEqual(G.domesticNetwork({...s,cities:[c,b,a]},map,own),n);
 const distant={...s,cities:[a,{...b,tile:loc(11,9)}]};assert.equal(G.domesticNetwork(distant,map,own).routes.length,0);
 a.buildings.push('railway');const rail=G.domesticNetwork(distant,map,own);assert.equal(rail.routes[0].length,7);assert.equal(rail.routes[0].kind,'rail');assert.deepEqual(G.domesticBonus(E,rail,a),[0,1,1,0]);
 assert.equal(G.domesticNetwork({...distant,cities:[a,{...b,tile:loc(14,9)}]},map,own).routes.length,0)
});
test('market preview includes both cities; actual turn, forecasts, source edits and legacy sources agree',async()=>{
 const {s,map,a,b}=fixture(),base=G.economy(E,s,map,b),preview=G.projectBenefit(E,s,map,a,'market');
 assert.equal(preview.scope,2);assert.deepEqual(preview.delta,[0,0,5,0]);a.project='market';a.production=G.PROJECTS.market.cost;
 const turn=G.transition(E,s,map,{type:'turn'});assert.equal(turn.error,'');assert(turn.state.cities[0].buildings.includes('market'));
 assert.deepEqual(G.domesticNetwork(turn.state,map).counts,{[a.id]:1,[b.id]:1});
 const first=turn.state.domesticTrade;assert.equal(first.turn,turn.state.turn);assert.deepEqual([first.from,first.to],[a.name,b.name]);
 const before=G.economy(E,turn.state,map,turn.state.cities[1]);assert.equal(before.gold,base.gold+1);
 const future=G.forecastDevelopment(E,turn.state,map,[],1).state,actual=G.transition(E,turn.state,map,{type:'turn'}).state;assert.equal(future.gold,actual.gold);assert.deepEqual(actual.domesticTrade,first);
 const old=await createEngine(src);old.replaceSource(src.split('-- Markets create roads')[0]);assert.deepEqual(G.economy(old,turn.state,map,turn.state.cities[1]),before);
 const mod=await createEngine(src);mod.replaceSource(src.replace('links min 3, 0','(links min 3) * 4, 0'));assert.equal(G.economy(mod,turn.state,map,turn.state.cities[1]).gold,before.gold+3);
 const viewed=G.economyView(mod,turn.state,map);assert.equal(viewed.get(turn.state.cities[1]).gold,before.gold+3);mod.replaceSource(src);assert.equal(viewed.get(turn.state.cities[1]).gold,before.gold);
 assert.equal(s.domesticTrade,undefined)
});
test('first real route earns original chronicle art exactly once; legacy existing routes are undated',()=>{
 const {s,map,a}=fixture();a.project='market';a.production=G.PROJECTS.market.cost;
 const next=G.transition(E,s,map,{type:'turn'}).state,events=collectWatchEvents(s,next,map,[]),scene=events.find(q=>q.kind==='domestic-commerce');
 assert(scene);assert.equal(sceneRecipe(scene,next).atlas,'domestic-commerce');assert(existsSync(new URL('art/'+ATLAS_SCENES['domestic-commerce'].file,import.meta.url)));assert(atlasMoments(next).includes('domestic-commerce'));
 const lost=G.clone(next);lost.cities[0].buildings=[];const later=G.transition(E,lost,map,{type:'turn'}).state;assert(!G.domesticNetwork(later,map).routes.length);assert(atlasMoments(later).includes('domestic-commerce'));assert(!collectWatchEvents(next,later,map,[]).some(q=>q.kind==='domestic-commerce'));
 const legacy=G.clone(next);delete legacy.domesticTrade;const updated=G.transition(E,legacy,map,{type:'turn'}).state;assert.equal(updated.domesticTrade.turn,null);assert(!collectWatchEvents(legacy,updated,map,[]).some(q=>q.kind==='domestic-commerce'));
});
test('optional cities panel reports exact route incomes and actual endpoints',()=>{
 const {s,map,a}=fixture();a.buildings=['market'];const state=G.freeze(s),network=G.domesticNetwork(state,map),source=readFileSync(new URL('game.js',import.meta.url),'utf8');
 const fn=runInNewContext(source.slice(source.indexOf('function domesticNetworkCard'),source.indexOf('function cityPriorityControls'))+';domesticNetworkCard',{G,engine:E,state,safe:String,deltaLine:v=>v.join(',')});
 const html=fn(network);assert.match(html,/Domestic trade · 1 route · 0,0,2,0/);assert.match(html,/Northstar ↔ Meridian/);assert.match(html,/3 hexes · Road/);assert.match(html,/data-do="choose-city"/);
});

test('a first rail connection uses railway artwork rather than a fictional market road',()=>{
 const {s,map,a}=fixture();a.project='railway';a.production=G.PROJECTS.railway.cost;
 const after=G.transition(E,s,map,{type:'turn'}).state,scene=collectWatchEvents(s,after,map,[]).find(q=>q.kind==='domestic-rail');
 assert.equal(after.domesticTrade.kind,'rail');assert(scene);assert.equal(sceneRecipe(scene,after).atlas,'domestic-rail');assert(atlasMoments(after).includes('domestic-rail'));
});

test('chronicle gallery dates the actual linked cities, but leaves migrated routes undated',()=>{
 const source=readFileSync(new URL('game.js',import.meta.url),'utf8'),fnSource=source.slice(source.indexOf('function atlasGallery()'),source.indexOf('function fieldJournal()'))+';atlasGallery';
 for(const turn of [15,null]){
  const state={...G.newWorld(),domesticTrade:{from:'Northstar',to:'Meridian',tile:142,kind:'road',turn}};
  const fn=runInNewContext(fnSource,{state,atlasMoments:()=>['domestic-commerce'],projectChapters:()=>[],ATLAS_SCENES,safe:String});
  const html=fn();assert.match(html,/Northstar ↔ Meridian/);assert.equal(html.includes('Turn 15'),turn===15);
 }
});
