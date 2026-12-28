import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {pantheonBonus,normalizePantheonStrength} from './pantheons.js';
import {watchStart,watchStep} from './watch-model.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
test('ten traditions have materially different regional yields; owned geography and strength matter',()=>{
 const map=['grass','forest','hill','desert','water','mountain','tundra'].map((terrain,i)=>({terrain,resource:['grain','','ore','gems','fish','',''][i]}));
 const near=map.map((_,i)=>i),own=[0,0,0,0,0,0,0];
 const expected={hearth:[2,0,0,0],harvest:[2,0,0,0],wild:[1,0,0,0],stone:[0,1,0,0],smith:[0,2,0,0],caravan:[0,0,1,0],jewel:[0,0,2,0],sea:[0,0,2,0],stars:[0,0,0,1],winter:[0,0,0,1]};
 for(const [key,base] of Object.entries(expected))for(const m of [1,3,10]){
  assert.deepEqual(pantheonBonus(key,m,map,near,own,E),base.map(v=>v*m));assert.deepEqual(pantheonBonus(key,m,map,near,own),base.map(v=>v*m));
 }
 assert.deepEqual(pantheonBonus('sea',10,map,near,[0,0,0,0,1,0,0],E),[0,0,0,0]);
 assert.equal(normalizePantheonStrength(-99),1);assert.equal(normalizePantheonStrength('10'),10)
});
function start(strength){
 const s=G.newLanding(824201,{id:'sandbox',pantheonStrength:strength,rivals:1}),map=G.campaignMap(s);
 const founded=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(founded.error,'');return {state:founded.state,map};
}
test('adoption is a real economy bonus, preview matches turn income, independent of worldview and permanent',()=>{
 for(const m of [1,3,10]){
  const {state,map}=start(m),c=state.cities[0],base=G.economy(E,state,map,c);
  const out=G.transition(E,state,map,{type:'pantheon',key:'hearth'});assert.equal(out.error,'');assert.equal(G.pantheonOf(out.state),'hearth');
  assert.equal(G.economy(E,out.state,map,out.state.cities[0]).food-base.food,2*m);
  assert.deepEqual(G.pantheonPreview(out.state,map,'hearth',G.owners(out.state),E),[2*m,0,0,0]);
  assert.ok(G.transition(E,out.state,map,{type:'pantheon',key:'stars'}).error);
  const atheism=G.transition(E,out.state,map,{type:'worldview',key:'atheist'});assert.equal(atheism.error,'');assert.equal(G.pantheonOf(atheism.state),'hearth');
  const archive={version:1,active:0,branches:[{name:'Origin',history:[state,atheism.state]}]};
  assert.deepEqual(G.current(readSave(saveText(archive,3600000))),atheism.state);
 }
});
test('an existing campaign retains 1x manual choice without changing its old scenario shape',()=>{
 const s=G.newLanding(42,{id:'sandbox'});assert.equal(s.scenario.pantheonStrength,undefined);assert.equal(G.pantheonStrength(s),1);
 const m=G.scenarioSettings({pantheonStrength:'3'});assert.equal(m.pantheonStrength,3);
 const landing=G.transition(E,s,G.campaignMap(s),{type:'pantheon',key:'hearth'});assert.ok(landing.error);
});
test('rivals and Watch actually use the same choice and scaled economy and deterministic history',()=>{
 const scenario={id:'sandbox',rivals:1,pantheonStrength:10},a=watchStart(E,824201,{scenario});
 const x=watchStep(E,a.state,a.map,'science'),y=watchStep(E,a.state,a.map,'science');
 assert.deepEqual(x.state,y.state);assert.ok(G.pantheonOf(x.state));assert.ok(x.state.rivals[0].society?.pantheon);
 const rival=G.rivalPerspective(x.state,0);assert.equal(G.pantheonStrength(rival),10);
 const bonus=G.pantheonPreview(rival,a.map,G.pantheonOf(rival),G.owners(rival),E);assert.ok(bonus.some(v=>v>0));assert.ok(bonus.every(v=>v%10===0));
});
