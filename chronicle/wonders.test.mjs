import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {collectWatchEvents,sceneRecipe} from './watch-model.js';
import {ATLAS_SCENES,projectChapters} from './atlas-scenes.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const fixture=()=>{const s=G.clone(G.newWorld()),map=G.makeMap(s.seed);s.campaign={version:2,victory:'sandbox'};s.techs=['pottery','masonry'];s.research=null;s.units=[];for(const r of s.rivals){r.techs=['pottery','masonry'];r.units=[];r.war=false;r.treaty=false;r.research=null;}return {s,map}};
test('two unique world wonders compete for actual completion, not mere reservation; national infrastructure remains repeatable',()=>{
 const {s,map}=fixture(),c=s.cities[0],r=s.rivals[0].cities[0],r2=s.rivals[1].cities[0];
 c.project='gardens';c.production=10;c.queue=['builder'];r.project='gardens';r.production=100;r2.project='gardens';r2.production=90;
 assert(G.availableProject(s,c,'gardens'));assert.equal(G.worldWonderHolder(s,'gardens'),null);
 assert.deepEqual(G.observedWonderRivals(s,'gardens'),[]);
 s.explored.push(r.tile);assert.deepEqual(G.observedWonderRivals(s,'gardens'),[s.rivals[0].name]);
 const rate=G.economy(E,s,map,c).prod,n=G.transition(E,s,map,{type:'turn'});assert.equal(n.error,'');
 assert.equal(G.worldWonderHolder(n.state,'gardens').rival,0);assert(n.state.rivals[0].cities.some(q=>q.buildings.includes('gardens')));
 assert(!n.state.rivals[1].cities.some(q=>q.buildings.includes('gardens')));assert.equal(n.state.cities[0].project,'builder');assert.equal(n.state.cities[0].production,10+rate);
 assert(n.state.log.some(x=>x.text.includes('Production retained')));assert(!G.availableProject(n.state,n.state.cities[0],'gardens'));
 assert(!G.canQueueProject(n.state,n.state.cities[0],'gardens'));assert.equal(G.projectBenefit(E,n.state,map,n.state.cities[0],'gardens'),null);
 assert(G.availableProject(n.state,n.state.cities[0],'pyramid'));
 const legacy=G.clone(n.state);legacy.techs.push('sailing');legacy.rivals[0].cities[0].buildings.push('canal');assert(G.availableProject(legacy,legacy.cities[0],'canal'));
 assert.equal(c.project,'gardens');assert.equal(c.production,10);assert.deepEqual(c.queue,['builder']);assert.equal(r.production,100);
 const events=collectWatchEvents(s,n.state,map);assert(events.some(e=>e.title.includes('completes Hanging Gardens')));
});
test('wonder yields are real, exact and preserved for older Sprout rule sources',async()=>{
 const {s,map}=fixture(),c=s.cities[0],own=G.owners(s),near=G.around(c.tile,1).filter(k=>own[k]===0&&map[k].terrain!=='mountain').slice(0,2);
 for(const k of near)s.improvements[k]='farm';c.pinnedTiles=near.filter(k=>k!==c.tile).slice(0,G.workerSlots(c));c.buildings.push('monument');
 const base=G.economy(E,s,map,c),b=G.projectBenefit(E,s,map,c,'gardens');assert.equal(b.delta[0],1+base.worked.filter(k=>s.improvements[k]==='farm').length);
 assert.deepEqual(G.projectBenefit(E,s,map,c,'pyramid').delta,[0,2,0,0]);
 c.buildings.push('gardens','pyramid');const actual=G.economy(E,s,map,c);assert.equal(actual.food-base.food,b.delta[0]);assert.equal(actual.prod-base.prod,2);
 assert.deepEqual(E.runPolicy('world-wonder-yield',[3,2,1,4,1,1,9,1]),[7,4,1,4]);
 const old=await createEngine(src);old.replaceSource(src.split('-- Two world wonders')[0]);assert.deepEqual(G.economy(old,s,map,c),actual);
});
test('completed world wonders generate distinct persistent illustrated history, and no false completion on conquest',()=>{
 for(const k of ['gardens','pyramid']){
  const {s,map}=fixture(),c=s.cities[0];c.project=k;c.production=100;
  const n=G.transition(E,s,map,{type:'turn'}).state;assert(n.cities[0].buildings.includes(k));assert.equal(G.worldWonderHolder(n,k).rival,null);
  assert(projectChapters(n).some(x=>x.key===k&&x.turn===n.turn));const event=collectWatchEvents(s,n,map).find(x=>x.chapter===k);assert(event);assert.equal(sceneRecipe(event,n).atlas,k);assert.equal(sceneRecipe(event,n).variant,3);
  assert(existsSync(new URL('art/'+ATLAS_SCENES[k].file,import.meta.url)));assert(existsSync(new URL('art/card-'+k+'-v51.webp',import.meta.url)));
  const capture=G.clone(n),city=capture.cities.shift();capture.rivals[0].cities.push(city);assert(!collectWatchEvents(n,capture,map).some(e=>e.title.includes('completes '+G.PROJECTS[k].name)));
 }
});

test('shared advisor values only discovered competitors in a world wonder race',async()=>{
 const {chooseDevelopment}=await import('./automation.js');
 const {s,map}=fixture(),c=s.cities[0],r=s.rivals[0].cities[0];r.project='gardens';r.production=50;c.production=5;
 const order={key:'gardens',category:'growth',priority:20,order:{type:'project',city:c.id,project:'gardens'}};
 const hidden=chooseDevelopment(E,s,map,[order],{focus:'growth',horizon:0});assert.equal(hidden.choice.priority,20);assert.equal(hidden.choice.race,undefined);
 s.explored.push(r.tile);assert.deepEqual(G.observedWonderContenders(s,'gardens'),[{name:s.rivals[0].name,city:r.name,production:50}]);
 const seen=chooseDevelopment(E,s,map,[order],{focus:'growth',horizon:0});assert.equal(seen.choice.race,-27);assert.equal(seen.choice.priority,-7);
 c.production=58;r.production=1;assert.equal(chooseDevelopment(E,s,map,[order],{focus:'growth',horizon:0}).choice.race,24);
});

test('unique world wonder chapter precedes a generic project finished on the same turn',()=>{
 const {s,map}=fixture(),n=G.clone(s);n.turn++;
 n.cities[0].buildings.push('canal','gardens');n.chapters=[{key:'gardens',turn:n.turn,tile:n.cities[0].tile,city:n.cities[0].name}];
 const events=collectWatchEvents(s,n,map);assert.equal(events[0].chapter,'gardens');assert(events.some(q=>q.wonder==='canal'));
});
