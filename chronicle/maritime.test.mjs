import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {collectWatchEvents,sceneRecipe} from './watch-model.js'
import {atlasMoments,ATLAS_SCENES} from './atlas-scenes.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:G.xy(t.i)[0]>=3&&G.xy(t.i)[0]<=5?'water':'grass',site:false,resource:''}));
 s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.units=[];s.techs=['sailing','navigation','masonry','currency','steam'];s.research=null;
 for(const r of s.rivals){r.defeated=true;r.cities=[];r.units=[];r.war=false;r.treaty=false}
 const a={...s.cities[0],tile:G.id(2,9),pop:4,project:null,buildings:[],food:0,production:0},b={...a,id:s.nextId++,name:'Meridian',tile:G.id(6,9)};
 s.cities=[a,b];s.improvements={};
 return {s,map,a,b}
}
test('ports must actually be coastal; lighthouses require a harbor and navigation, including real orders and queue',()=>{
 const {s,map,a,b}=fixture(),inland={...a,tile:G.id(1,9)};
 assert(G.availableProject(s,a,'harbor',map));assert(!G.availableProject(s,inland,'harbor',map));assert(!G.availableProject(s,a,'lighthouse',map));
 assert(!G.availableProject({...s,techs:[]},a,'harbor',map));assert(!G.canQueueProject(s,inland,'harbor',map));
 assert(G.transition(E,{...s,cities:[inland,b]},map,{type:'project',city:a.id,project:'harbor'}).error);
 a.buildings=['harbor'];assert(G.availableProject(s,a,'lighthouse',map));assert(!G.availableProject({...s,techs:['sailing']},a,'lighthouse',map))
});
test('two actual harbors cross contiguous explored neutral water, not foreign water, land or unexplored tiles',()=>{
 const {s,map,a,b}=fixture();a.buildings=['harbor'];assert.equal(G.domesticNetwork(s,map).routes.length,0);
 b.buildings=['harbor'];const own=G.owners(s),n=G.domesticNetwork(s,map,own),r=n.routes[0];
 assert.equal(r.kind,'sea');assert.equal(r.length,4);assert.equal(r.tiles[0],a.tile);assert.equal(r.tiles.at(-1),b.tile);assert(n.seaCounts[a.id]===1&&n.seaCounts[b.id]===1);
 for(const k of r.tiles.slice(1,-1)){assert.equal(map[k].terrain,'water');assert(own[k]<=0);assert(s.explored.includes(k))}
 const all=map.filter(t=>G.xy(t.i)[0]===4).map(t=>t.i),foreign=own.slice();for(const k of all)foreign[k]=1;
 assert.equal(G.domesticNetwork(s,map,foreign).routes.length,0);
 assert.equal(G.domesticNetwork({...s,explored:s.explored.filter(k=>!all.includes(k))},map,own).routes.length,0);
 const blocked=map.map(t=>all.includes(t.i)?{...t,terrain:'grass'}:t);assert.equal(G.domesticNetwork(s,blocked,own).routes.length,0);
 a.buildings.push('railway');const rail=G.domesticNetwork(s,map);assert.equal(rail.routes[0].kind,'sea');assert.deepEqual(G.domesticBonus(E,rail,a),[0,0,2,0]);
});
test('a built lighthouse genuinely extends shipping range and adds income without duplicate land/sea loops',()=>{
 const {s,map,a,b}=fixture(),world=map.map(t=>({...t,terrain:G.xy(t.i)[0]>=2&&G.xy(t.i)[0]<=12?'water':'grass'}));a.tile=G.id(1,9);b.tile=G.id(13,9);a.buildings=['harbor'];b.buildings=['harbor'];
 assert(!G.domesticNetwork(s,world).routes.length);a.buildings.push('lighthouse');
 const n=G.domesticNetwork(s,world);assert.equal(n.routes[0].length,12);assert.equal(n.routes[0].kind,'sea');assert.deepEqual(G.domesticBonus(E,n,a),[0,0,3,0]);assert.deepEqual(G.domesticBonus(E,n,b),[0,0,2,0]);
 assert.deepEqual(G.domesticBonus(E,n,a),[0,0,3,0]); // cached Sprout vector is not mutated
});
test('harbor income and citywide connection previews are real; same actual reducer forecast, legacy source and mod',async()=>{
 const {s,map,a,b}=fixture();a.buildings=['harbor'];const fish=G.adjacent(b.tile).find(k=>map[k].terrain==='water');map[fish].resource='fish';
 const prior=G.economy(E,s,map,b),preview=G.projectBenefit(E,s,map,b,'harbor');assert.deepEqual(preview,{delta:[2,0,5,0],scope:2});
 b.project='harbor';b.production=G.PROJECTS.harbor.cost;
 const next=G.transition(E,s,map,{type:'turn'}).state,port=next.cities.find(c=>c.id===b.id);assert(port.buildings.includes('harbor'));
 const actual=G.economy(E,next,map,port);assert.equal(actual.food,prior.food+2);assert.equal(actual.gold,prior.gold+3);
 const forecast=G.forecastDevelopment(E,next,map,[],1).state,turn=G.transition(E,next,map,{type:'turn'}).state;assert.equal(forecast.gold,turn.gold);
 const old=await createEngine(src);old.replaceSource(src.split('-- Ports and lighthouses')[0]);assert.deepEqual(G.economy(old,next,map,port),actual);
 const mod=await createEngine(src);mod.replaceSource(src.replace('(2 + lighthouse)','(5 + lighthouse)'));assert.equal(G.economy(mod,next,map,port).gold,actual.gold+3);
 const chapter=collectWatchEvents(s,next,map,[]).find(q=>q.kind==='maritime-commerce');assert(chapter);assert.equal(sceneRecipe(chapter,next).atlas,'maritime-commerce');assert(atlasMoments(next).includes('maritime-commerce'));assert(existsSync(new URL('art/'+ATLAS_SCENES['maritime-commerce'].file,import.meta.url)));assert.equal(next.maritimeTrade.turn,next.turn);
 const noPort=G.clone(turn);noPort.cities[1].buildings=[];const later=G.transition(E,noPort,map,{type:'turn'}).state;assert(!G.domesticNetwork(later,map).routes.length);assert(atlasMoments(later).includes('maritime-commerce'));assert(!collectWatchEvents(turn,later,map,[]).some(q=>q.kind==='maritime-commerce'))
});
test('The Sea Roads scenario actually relocates Atlas and settler to a legal previously unexplored coast',()=>{
 for(const seed of [824201,825190,23151,43611,98101]){
  const s=G.newLanding(seed,{id:'maritime'}),map=G.makeMap(seed,s.arrival.region),u=s.units.find(u=>u.type==='settler');
  assert(G.coastalCity(s,{tile:u.tile},map));assert(!['water','mountain'].includes(map[u.tile].terrain));assert.equal(s.units.find(u=>u.type==='traveler').tile,u.tile);assert.deepEqual(s.explored,G.around(u.tile,3).slice().sort((a,b)=>a-b));
  const after=G.transition(E,s,map,{type:'settle',unit:u.id});assert.equal(after.error,'');assert(G.availableProject(after.state,after.state.cities[0],'harbor',map));
 }
});
