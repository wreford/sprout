import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {collectWatchEvents,sceneRecipe} from './watch-model.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const fixture=()=>{const s=G.clone(G.newWorld()),map=G.makeMap(s.seed);s.turn=20;s.gold=50;s.units=[];const r=s.rivals[0];s.explored.push(r.cities[0].tile);r.gold=10;r.units=Array.from({length:3},(_,i)=>({id:901+i,type:'warrior',tile:r.cities[0].tile,hp:100,mp:2}));return {s,map}};
test('armistice quote is real shared Sprout policy, paid tribute transfers exactly, and signed truce binds both sides',()=>{
 const {s,map}=fixture();const started=G.transition(E,s,map,{type:'war',rival:0}).state;assert.equal(started.rivals[0].warSince,20);
 const offer=G.armisticeOffer(E,started,started.rivals[0]);assert.deepEqual(offer,{cost:24,duration:0,ready:true,expires:35});
 const result=G.transition(E,started,map,{type:'peace',rival:0});assert.equal(result.error,'');const n=result.state;
 assert.equal(n.gold,26);assert.equal(n.rivals[0].gold,34);assert.equal(n.rivals[0].peaceUntil,35);assert(!n.rivals[0].war);assert.equal(n.rivals[0].warSince,undefined);
 assert.equal(G.truceRemaining(n,n.rivals[0]),15);assert.match(G.transition(E,n,map,{type:'war',rival:0}).error,/15 turns/);
 const expired=G.clone(n);expired.turn=35;assert(G.warReady(expired,expired.rivals[0]));assert.equal(G.transition(E,expired,map,{type:'war',rival:0}).error,'');
 assert.equal(started.gold,50);assert(started.rivals[0].war);
 const events=collectWatchEvents(started,n,map),event=events.find(e=>e.title==='Armistice with '+n.rivals[0].name);assert(event);assert.equal(event.kind,'peace');assert.equal(sceneRecipe(event,n).atlas,'peace');assert.equal(sceneRecipe(event,n).variant,2);
});
test('weak or weary rival accepts cheaper peace, unaffordable quotes cannot mutate the campaign, legacy rule source works',async()=>{
 const {s,map}=fixture();s.rivals[0].war=true;s.rivals[0].warSince=20;s.gold=1;
 const rejected=G.transition(E,s,map,{type:'peace',rival:0});assert.match(rejected.error,/24 gold/);assert.equal(rejected.state,s);
 s.turn=30;assert.equal(G.armisticeOffer(E,s,s.rivals[0]).cost,4);
 s.rivals[0].units.forEach(u=>u.hp=50);assert.equal(G.armisticeOffer(E,s,s.rivals[0]).cost,0);
 delete s.rivals[0].warSince;const old=await createEngine(src);old.replaceSource(src.split('-- A stronger negotiating side')[0]);
 assert.deepEqual(G.armisticeOffer(old,s,s.rivals[0]),G.armisticeOffer(E,s,s.rivals[0]));
 assert.equal(G.transition(old,s,map,{type:'peace',rival:0}).error,'');
});
test('rival cannot declare during a signed armistice even with an overwhelming army',()=>{
 const {s,map}=fixture(),r=s.rivals[0];r.focus='military';r.leaderId='qin';r.explored=[s.cities[0].tile,...r.explored];r.peaceUntil=35;s.campaign={version:2,victory:'sandbox'};
 const n=G.transition(E,s,map,{type:'turn'}).state;assert.equal(n.turn,21);assert(!n.rivals[0].war);
});
