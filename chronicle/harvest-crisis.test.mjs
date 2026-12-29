import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {harvestStatus,chooseHarvest,harvestFood,HARVEST_ART,HARVEST_SOURCES} from './harvest-crisis.js';
import {harvestDialog,harvestCard} from './harvest-view.js';
import {watchStart,watchStep,sceneRecipe,collectWatchEvents} from './watch-model.js';
import {parallelMarks,parallelForChapter} from './parallel-histories.js';
import {readSave,saveText} from './world-saves.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const scenario={id:'sandbox',parallel:'failed-summer',era:'industrial',region:'baltic',rivals:3,culture:true,pace:'standard',difficulty:'normal'};
const fresh=seed=>G.newLanding(seed,scenario);
const settle=s=>{const r=G.transition(E,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');return r.state};
const go=(s,a)=>{const r=G.transition(E,s,G.campaignMap(s),a);assert.equal(r.error,'');return r.state};
const food=s=>G.economy(E,s,G.campaignMap(s),s.cities[0]).food;
const unseasoned=s=>{const c=G.clone(s);delete c.harvestCrisis;return c};

test('fictional 1816 is dated, starts with a shared physical challenge, and can occur at the far-shore gate',()=>{
 const s=fresh(1299);assert.equal(s.arrival.year,1816);assert.equal(s.scenario.era,'industrial');assert.equal(s.harvestCrisis.ends,13);assert(s.rivals.every(r=>r.harvestCrisis?.ends===13));assert.equal(G.campaignYear({...s,turn:13}),1816);assert.equal(G.campaignYear({...s,turn:14}),1817);
 assert(existsSync(new URL('art/'+HARVEST_ART,import.meta.url)));assert(HARVEST_SOURCES.every(([,url])=>url.startsWith('https://')));assert(Array.from({length:30},(_,i)=>parallelForChapter(i,'far-shore')).includes('failed-summer'));
 assert(!G.newLanding(1299,{...scenario,parallel:'off'}).harvestCrisis);const r=G.transition(E,s,G.campaignMap(s),{type:'harvest-choice',key:'reserve'});assert(r.error);assert.equal(r.state,s)
});
test('actual city economy loses three food and the one-time reserve purchase restores it',()=>{
 const s=settle(fresh(1299)),normal=food(unseasoned(s)),before=JSON.stringify(s);assert.equal(food(s),normal-3);assert.equal(harvestStatus(E,s).left,12);assert.equal(chooseHarvest(E,s).key,'reserve');assert.match(harvestCard(E,s),/Council decision/);assert.match(harvestDialog(E,s),/One-time investment/);
 const b=go(s,{type:'harvest-choice',key:'reserve'});assert.equal(b.gold,s.gold-12);assert.equal(food(b),normal);assert.equal(JSON.stringify(s),before);assert(b.harvestCrisis.choice==='reserve');const duplicate=G.transition(E,b,G.campaignMap(b),{type:'harvest-choice',key:'trade'});assert(duplicate.error);assert.equal(duplicate.state,b);
 const broke=G.clone(s);broke.gold=0;assert.equal(chooseHarvest(E,broke),null);assert(harvestStatus(E,broke).options.every(o=>!o.ready));assert.equal(harvestFood(E,b,b.cities[0],1,2,'none'),0);
});
test('a cheaper exchange choice obtains real additional relief only when a legal grain compact or market exists',()=>{
 const base=settle(fresh(1299)),s=G.clone(base);s.gold=50;let b=go(G.freeze(s),{type:'harvest-choice',key:'trade'});assert.equal(b.gold,44);assert.equal(food(b),food(unseasoned(b))-3);
 let near=G.clone(b);near.units.find(u=>u.type==='envoy').tile=near.rivals[0].cities[0].tile;let envoy=near.units.find(u=>u.type==='envoy');b=go(G.freeze(near),{type:'trade',unit:envoy.id,rival:0,kind:'provision'});
 assert.equal(food(b),food(unseasoned(b)));const market=G.clone(b);market.cities[0].buildings.push('market');assert.equal(food(market),food(unseasoned(market))+1);const war=G.clone(market);war.rivals[0].war=true;assert.equal(food(war),food(unseasoned(war))-2);
 assert.match(harvestDialog(E,b),/Active Grain compact/);assert(!harvestStatus(E,b).canChoose)
});
test('shared CPU and Watch make a real one-time choice; forecasts, save and final recovery retain it',()=>{
 const a=settle(fresh(1299)),map=G.campaignMap(a);const w=watchStep(E,a,map,'growth');assert.equal(w.state.harvestCrisis.choice,'reserve');assert(w.state.rivals.every(r=>r.harvestCrisis.choice==='reserve'||r.defeated));
 const crossingEvents=collectWatchEvents(a,w.state,map);const scene={kind:'harvest',turn:2,tile:G.originTile(a)};assert.equal(sceneRecipe(scene,w.state).art.file,HARVEST_ART);assert(crossingEvents.some(q=>q.kind==='harvest')||crossingEvents.some(q=>q.priority>=97));
 const saved=G.newArchive(a.seed,true,scenario),book=G.commit(saved,w.state,true);assert.deepEqual(readSave(saveText(book)),book);
 const s=G.clone(w.state);s.turn=13;s.cities[0].buildings=[];assert.equal(food(s),food(unseasoned(s)));assert.equal(harvestStatus(E,s).left,0);assert(!harvestCard(E,s));assert(!parallelMarks(s,'far-shore').includes('project:summer-reserve'));
 s.turn=14;assert(parallelMarks(s,'far-shore').includes('project:summer-reserve'));assert.equal(G.campaignYear(s),1817);
 const old=G.clone(w.state);old.turn=12;old.cities[0].buildings=[];const one=G.forecastDevelopment(E,G.freeze(old),map,[],2).state;assert.equal(one.turn,14);assert.equal(one.harvestCrisis.choice,'reserve');assert.equal(harvestFood(E,one,one.cities[0],9,14),9);
});

import {harvestFrost} from './terrain-style.js';
test('frost decoration is deterministic, confined to land and disappears at the recovery without changing map data',()=>{
 const s=fresh(1299),m=G.campaignMap(s),before=JSON.stringify(m),land=m.find(t=>t.terrain==='grass'),water=m.find(t=>t.terrain==='water');
 assert(harvestFrost(s,land)>=.15);assert.equal(harvestFrost(s,water),0);assert.equal(harvestFrost(s,land),harvestFrost(fresh(1299),land));assert.equal(harvestFrost({...s,turn:14},land),0);assert.equal(JSON.stringify(m),before)
});
