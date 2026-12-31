import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as G from './game-model.js';import {createEngine} from './engine.js';import {worldLawComboFor,worldLawYield} from './world-laws.js';import {pantheonMenuHtml,pantheonReviewHtml,pantheonSummaryHtml} from './pantheon-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const start=(id,scenario='random',region='random',seed=824201)=>G.newLanding(seed,{id:scenario,region,size:'compact',rivals:3,pace:'marathon',victory:'sandbox',culture:true,parallel:id,worldLaws:1,pantheonStrength:1});
const order=(s,action,map=G.campaignMap(s))=>{const r=G.transition(E,s,map,action);assert.equal(r.error,'');return r.state};
const settle=s=>order(s,{type:'settle',unit:s.units.find(x=>x.type==='settler').id});
const yieldKeys=['food','prod','gold','science'],diff=(a,b)=>yieldKeys.map(k=>a[k]-b[k]);
const economy=(s,c=s.cities[0],map=G.campaignMap(s))=>G.economy(E,s,map,c);
const compare=s=>{const r={...s,worldLaw:undefined};return diff(economy(s),economy(r))};
function pinFarms(s){const c=s.cities[0],m=G.campaignMap(s),own=G.owners(s),tiles=G.geometryOf(s).adjacent(c.tile).filter(k=>m[k].terrain==='grass'&&own[k]===0);assert(tiles.length>=2);c.pop=3;c.pinnedTiles=tiles.slice(0,2);for(const k of c.pinnedTiles)s.improvements[k]='farm';return c.pinnedTiles}
test('one fixed city payoff, matching tradition and actual condition; never multiplies by number of assets',()=>{
 const raw=(law,tradition,rest)=>E.runPolicy('world-law-combo',[4,5,6,7,law,tradition,...rest]);
 assert.deepEqual(raw('continuity','stars',[1,0,0,0,9,0,0]),[4,5,9,7]);
 assert.deepEqual(raw('continuity','hearth',[1,0,0,0,9,0,0]),[4,5,6,7]);
 assert.deepEqual(raw('continuity','stars',[0,0,0,0,9,0,0]),[4,5,6,7]);
 assert.deepEqual(raw('sea-league','sea',[0,1,0,1,0,20,0]),[4,8,6,7]);
 assert.deepEqual(raw('sea-league','sea',[0,1,0,1,0,0,0]),[4,5,6,7]);
 assert.deepEqual(raw('sea-league','sea',[0,1,0,0,0,20,0]),[4,5,6,7]);
 assert.deepEqual(raw('green-covenant','harvest',[0,0,1,0,0,0,20]),[4,8,6,7]);
 assert.deepEqual(raw('green-covenant','harvest',[0,0,1,0,0,0,1]),[4,5,6,7]);
 assert.deepEqual(raw('green-covenant','harvest',[0,0,0,0,0,0,20]),[4,5,6,7]);
 assert.deepEqual(raw('no-law','harvest',[1,1,1,1,1,1,20]),[4,5,6,7]);
});
test('Rainkeepers activate through real pantheon order, two worked farms and a Granary; player and rival use same economy/forecast',()=>{
 let s=G.clone(settle(start('green-covenant')));const tiles=pinFarms(s);
 s=order(s,{type:'pantheon',key:'harvest'});const q=economy(s);assert(tiles.every(k=>q.worked.includes(k)));assert.deepEqual(compare(s),[2,3,0,0]);
 const m=G.campaignMap(s),cache=new Map();assert.deepEqual(G.forecastEconomies(E,s,m,cache)[0],q);
 const noLaw={...s,worldLaw:undefined};assert.deepEqual(G.forecastEconomies(E,noLaw,m,cache)[0],economy(noLaw));assert.deepEqual(diff(q,G.forecastEconomies(E,noLaw,m,cache)[0]),[2,3,0,0]);
 const one=G.clone(s);delete one.improvements[tiles[1]];assert.deepEqual(compare(one),[1,0,0,0]);assert.deepEqual(G.forecastEconomies(E,one,m,cache)[0],economy(one));
 const wrong=G.clone(s);wrong.society.pantheon='hearth';assert.deepEqual(compare(wrong),[2,0,0,0]);assert.deepEqual(G.forecastEconomies(E,wrong,m,cache)[0],economy(wrong));
 const triple=G.clone(s);triple.scenario.pantheonStrength=10;assert.deepEqual(compare(triple),[2,3,0,0]);
 const noGranary=G.clone(s);noGranary.cities[0].buildings=[];assert.deepEqual(compare(noGranary),[2,0,0,0]);
 const rival=G.clone(G.rivalPerspective(s,0));rival.society={...G.society(rival),pantheon:'harvest'};pinFarms(rival);assert.deepEqual(compare(rival),[2,3,0,0]);assert.deepEqual(G.forecastEconomies(E,rival,m,new Map())[0],economy(rival));
 // Actual turn reducer spends the added production exactly once, with no windfall on choosing tradition.
 const before=G.clone(s);before.cities[0].project=null;before.cities[0].production=0;const without=G.clone(before);delete without.worldLaw;
 const actual=order(before,{type:'turn'}),base=order(without,{type:'turn'});assert.equal(actual.cities[0].production-base.cities[0].production,3);
});
test('Ocean Republics activate only real worked fish in a coastal Harbor, not nearby fish alone',()=>{
 let s=G.clone(settle(start('sea-league','maritime'))),c=s.cities[0],m=G.campaignMap(s),near=G.geometryOf(s).adjacent(c.tile),fish=near.find(k=>m[k].terrain==='water'&&m[k].resource==='fish');assert.notEqual(fish,undefined);
 c.buildings.push('harbor');c.pinnedTiles=[fish];c.pop=1;s=order(s,{type:'pantheon',key:'sea'});assert(economy(s).worked.includes(fish));assert.deepEqual(compare(s),[0,4,2,0]);
 const barren=G.clone(s);barren.cities[0].pinnedTiles=[near.find(k=>m[k].terrain==='water'&&!m[k].resource)];assert(!economy(barren).worked.includes(fish));assert.deepEqual(compare(barren),[0,1,2,0]);
 const noHarbor=G.clone(s);noHarbor.cities[0].buildings=['market'];assert.deepEqual(compare(noHarbor),[0,1,2,0]);
 const p=G.clone(G.rivalPerspective(s,0));p.cities[0].buildings.push('harbor');p.society={...G.society(p),pantheon:'sea'};assert.deepEqual(compare(p),[0,0,0,0]);
 const home=G.owners(p),geo=G.geometryOf(p),coast=m.find(t=>t.terrain!=='water'&&t.terrain!=='mountain'&&home[t.i]===-1&&geo.adjacent(t.i).some(k=>m[k].terrain==='water'&&m[k].resource==='fish'&&home[k]===-1));assert(coast);
 const rc=p.cities[0];rc.tile=coast.i;rc.pop=1;const f=geo.adjacent(rc.tile).find(k=>m[k].terrain==='water'&&m[k].resource==='fish'&&G.owners(p)[k]===0);assert.notEqual(f,undefined);rc.pinnedTiles=[f];assert(economy(p).worked.includes(f));assert.deepEqual(compare(p),[0,4,2,0]);assert.deepEqual(G.forecastEconomies(E,p,m,new Map())[0],economy(p));
});
test('Knowledge Exports never add science, and an actual mountain neighbor is needed',()=>{
 let s=G.clone(settle(start('continuity')));let map=G.campaignMap(s),geo=G.geometryOf(s);const mountainCity=map.find(t=>t.terrain==='grass'&&geo.adjacent(t.i).some(k=>map[k].terrain==='mountain')&&G.owners(s)[t.i]===-1);assert(mountainCity);
 s.cities[0].tile=mountainCity.i;s=order(s,{type:'pantheon',key:'stars'});assert.deepEqual(compare(s),[0,0,3,2]);
 const plain=G.clone(s);plain.cities[0].tile=142;assert.deepEqual(compare(plain),[0,0,0,2]);
 const noLibrary=G.clone(s);noLibrary.cities[0].buildings=[];assert.deepEqual(compare(noLibrary),[0,0,0,0]);
 const rival=G.clone(G.rivalPerspective(s,0));rival.cities[0].tile=mountainCity.i;rival.society={...G.society(rival),pantheon:'stars'};assert.deepEqual(compare(rival),[0,0,3,2]);
});
test('existing matching tradition card, review and summary advertise the combo; no unrelated or missing-law option',()=>{
 const law={version:1,id:'green-covenant'},bonus=[2,0,0,0],preview=()=>bonus;
 const menu=pantheonMenuHtml(1,preview,null,law);assert.match(menu,/Irrigated Mills/);assert.match(menu,/Granary \+ 2 worked farms/);assert.doesNotMatch(menu,/undefined/);assert(menu.indexOf('This world’s combination')<menu.indexOf('Golden Fields'));
 assert.match(pantheonReviewHtml('harvest',1,bonus,null,law),/Granary working at least two farms earns \+3 production\/turn/);
 assert.match(pantheonSummaryHtml('harvest',1,bonus,law),/Irrigated Mills/);
 assert.doesNotMatch(pantheonReviewHtml('hearth',1,bonus,null,law),/Irrigated Mills/);
 assert.doesNotMatch(pantheonMenuHtml(1,preview,null),/Irrigated Mills/);assert.equal(worldLawComboFor({version:99,id:'green-covenant'},'harvest'),null);
});
