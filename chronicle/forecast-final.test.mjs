// The score of a completed forecast must equal a fresh read at the actual
// requested economic turn, even across the expiry of a time-dependent gift.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createEngine} from './engine.js';import * as G from './game-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
test('forecast final yields match uncached economy at and after expiry, including reused memory',()=>{
 const l=G.newLanding(824201,{id:'sandbox',region:'aegean',victory:'sandbox',rivals:1}),map=G.campaignMap(l);
 const s=G.clone(G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state);
 const c=s.cities[0];c.pop=4;c.buildings=['granary','library'];s.turn=12;s.goldenAge={until:13,earned:[]};s.vows={gift:{kind:'kin',until:13}};
 s.harvestCrisis={version:1,choice:'trade',ends:13};s.romanCrisis={version:1,choice:'records',ends:13};
 const cache=new Map(),fresh=(state,turn)=>state.cities.map(c=>G.economy(E,state,map,c,G.owners(state),turn));
 for(const turn of [12,13,14,13,15])assert.deepEqual(G.forecastEconomies(E,s,map,cache,turn),fresh(s,turn));
 // Full projection prepopulates memory with actual turn economies; the
 // final scored row remains equivalent even with new production and growth.
 const project=G.forecastDevelopment(E,s,map,[{type:'project',city:c.id,project:'workshop'}],3,cache).state;
 assert.deepEqual(G.forecastEconomies(E,project,map,cache),fresh(project,project.turn+1));
})
