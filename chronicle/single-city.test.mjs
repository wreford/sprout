import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {chapterSettings,chapterProgress} from './atlas-saga.js';
import {singleCityMarks,singleCityRoute,singleCityFindChoice,SINGLE_CITY_RULE,updateSingleCity} from './single-city.js';
import {productionOptions,productionBlock} from './production-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const options=chapterSettings('roads',{singleCity:1,size:'compact',rivals:2,region:'aegean',openingAdventure:1,openingPace:1,foundingCouncil:1,urbanSites:1,culture:true});
function start(extra={}){return G.newLanding(824201,{...options,...extra})}
function apply(s,a){const r=G.transition(E,s,G.campaignMap(s),a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
function found(s){return apply(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id,councilChoice:0})}
test('explicit one-city landing retains founder, blocks every later normal recruitment route, hides Settler in UI',()=>{
 const s0=start();assert.equal(s0.units.filter(u=>u.type==='settler').length,1);
 const s=found(s0),c=s.cities[0],map=G.campaignMap(s);
 assert.equal(s.cities.length,1);assert(!s.units.some(u=>u.type==='settler'));assert.equal(s.singleCityTrial.home,c.id);assert.deepEqual(singleCityMarks(s),[]);
 assert(!G.availableProject(s,c,'settler',map));assert(!G.canQueueProject(s,c,'settler',map));
 for(const type of ['project','queue-project','repeat-project'])assert(G.transition(E,s,map,{type,city:c.id,project:'settler'}).error,type);
 const imported=structuredClone(s);imported.units.push({...s0.units.find(u=>u.type==='settler'),id:999,tile:c.tile});assert.match(G.transition(E,imported,map,{type:'settle',unit:999}).error,/only the first/);
 imported.cities[0].project='settler';assert(G.transition(E,imported,map,{type:'buy',city:c.id}).error);
 assert.equal(productionBlock(s,c,'settler',map),'One city only');
 assert(!productionOptions(E,s,map,c,'unit',false,G.economyView(E,s,map)).some(q=>q.k==='settler'));
 const normal=found(start({singleCity:0}));assert(G.availableProject(normal,normal.cities[0],'settler',G.campaignMap(normal)));assert.equal(G.singleCityStatus(normal),null);
});
test('one-city contract changes extra settlers into Builder rewards and preview blocks city attacks only for player',()=>{
 const s=found(start()),p={name:'New settlement',text:'A Settler joins',recruit:'settler',gold:12};
 const q=singleCityFindChoice(s,p);assert.equal(q.recruit,'builder');assert.equal(q.gold,12);assert.match(q.text,/instead of a Settler/);
 assert.equal(singleCityFindChoice(found(start({singleCity:0})),p),p);
 assert.equal(singleCityRoute({},1).special,SINGLE_CITY_RULE);
 assert.equal(singleCityRoute({},1).goals.pacts,1);assert.equal(singleCityRoute({},12).goals.pacts,2);
 const map=G.campaignMap(s),u=s.units.find(u=>u.type==='traveler'),r=s.rivals[0];assert.equal(G.attackPreview(s,map,u,{...r.cities[0],kind:'city',rival:0},E),null);
});
test('earned civic core banks once, completed republic requires actual treaties and a living original capital',()=>{
 let s=structuredClone(found(start()));const c=s.cities[0];c.pop=5;c.buildings=['granary','market','library'];const logs=[];
 updateSingleCity(s,m=>logs.push(m));assert.deepEqual(singleCityMarks(s),['project:single-city-core']);assert(!G.singleCityStatus(s).complete);
 assert.equal(chapterProgress(s,'roads').complete,false);
 s.rivals.forEach(r=>{r.treaty=true;r.war=false});updateSingleCity(s,m=>logs.push(m));assert.equal(logs.length,2);
 assert(G.singleCityStatus(s).complete);assert(chapterProgress(s,'roads').complete);
 updateSingleCity(s,m=>logs.push(m));assert.equal(logs.length,2);
 s.rivals[0].war=true;assert(!G.singleCityStatus(s).complete);assert.equal(singleCityMarks(s).length,2);
 s.cities=[];assert(!G.singleCityStatus(s).complete);assert.equal(singleCityMarks(s).length,2);
});
