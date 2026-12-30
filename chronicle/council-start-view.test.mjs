import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {foundingBonusHtml,foundingBonusPrompt} from './council-start-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const cfg={id:'random',region:'nile',size:'compact',rivals:2,pace:'marathon',openingAdventure:1,openingArtisans:2,regionalNames:1};
test('new founding: explicit single-step choice shows exact benefit and real default',()=>{
 const s=G.newLanding(824201,{...cfg,foundingCouncil:1}),map=G.campaignMap(s),unitId=s.units.find(u=>u.type==='settler').id;
 const before=JSON.stringify(s),prompt=foundingBonusPrompt(G,unitId),html=foundingBonusHtml(G,s,map,{unitId});
 assert.match(prompt,/Found city includes/);assert.match(prompt,/Free Builder · \+8 production/);assert.match(prompt,/Change bonus/);assert.match(prompt,/data-do="founding-options"/);
 assert.match(html,/Pick one to found your city/);assert.equal((html.match(/data-do="settle-council"/g)||[]).length,3);
 assert.match(html,/Build faster<small>Default<\/small>/);assert.match(html,/Free Builder · \+8 production/);assert.match(html,/Defend your city/);assert.match(html,/Free Infantry · \+6 gold/);assert.match(html,/Guards your capital until you wake it/);
 assert.match(html,/Research sooner/);assert.match(html,/\+14 science · \+16 gold/);assert.match(html,/No extra unit/);assert(!html.includes('Founding council'));assert.equal(JSON.stringify(s),before);
 for(const [i,choice] of G.OPENING_FINDS.council.choices.entries()){
  const plain=G.transition(E,s,map,{type:'settle',unit:unitId,councilChoice:i});assert.equal(plain.error,'');const r=plain.state,q=r.fieldFinds.find(x=>x.key==='council');
  assert.equal(q.choice,i);assert.equal(q.resolved,s.turn);assert.equal(r.fieldFinds.filter(x=>x.key==='council').length,1);
  assert.equal(r.gold-s.gold,choice.gold||0);assert.equal(r.science-s.science,choice.science||0);
  assert.equal(r.cities[0].production,choice.production||0);
  if(choice.recruit){const unit=r.units.find(u=>u.type===choice.recruit);assert(unit);if(i===1)assert(unit.standingFortify&&unit.mp===0)}
  else assert(!r.units.some(u=>u.type==='builder'||u.type==='warrior'));
 }
});
test('legacy unresolved council offers exactly three real claims, no duplicate default or city founding',()=>{
 const land=G.newLanding(824201,cfg),map=G.campaignMap(land),s=G.transition(E,land,map,{type:'settle',unit:land.units.find(u=>u.type==='settler').id}).state;
 const q=G.pendingFinds(s).find(x=>x.kind==='council'),html=foundingBonusHtml(G,s,map,{pending:q});assert(q);
 assert.equal((html.match(/data-do="opening-choose"/g)||[]).length,3);assert(!html.includes('data-do="settle-council"')&&!html.includes('<small>Default</small>'));
 assert.match(html,/capital starts Granary/);assert.match(html,/Tap to claim it/);
 for(const i of [0,1,2]){
  const r=G.transition(E,s,map,{type:'opening-find',key:q.key,choice:i});assert.equal(r.error,'');assert.equal(r.state.cities.length,s.cities.length);assert(!G.pendingFinds(r.state).some(x=>x.key===q.key));
 }
});
