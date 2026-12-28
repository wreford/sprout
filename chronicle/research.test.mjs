import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,statSync} from 'node:fs';
import * as G from './game-model.js?v=90-plan-memory-20261228';
import {TECH_ART,techPicture,atCurrentRate,rateNote,unlockLine} from './research-view.js?v=90-plan-memory-20261228';
test('the four opening discoveries have paintings and every other one keeps its symbol',()=>{
 assert.deepEqual(Object.keys(TECH_ART).sort(),G.TECHS.filter(t=>!t.req&&t.era==='foundations'&&t.id!=='bronze').map(t=>t.id).sort());
 for(const [id,file] of Object.entries(TECH_ART)){const at=new URL('./art/'+file,import.meta.url);assert(existsSync(at),file);assert(statSync(at).size<40000);const html=techPicture(id,'<svg/>');assert(html.includes(file));assert(html.indexOf('<svg/>')<html.indexOf(file),'the symbol stays beneath')}
 for(const t of G.TECHS)if(!TECH_ART[t.id])assert.equal(techPicture(t.id,'<svg/>'),'<span class="tech-icon"><svg/></span>');
 assert(!techPicture('constructor','<svg/>').includes('art/'));
});
test('a forecast names the current rate and never promises more than the next turn',()=>{
 assert.equal(atCurrentRate(G.researchEstimate(14,1,80),'~66 turns'),'~66 turns at the current rate');
 assert.equal(atCurrentRate(G.researchEstimate(80,1,80),'Next turn'),'Next turn');
 assert.equal(atCurrentRate(G.researchEstimate(0,0,80),'Stalled'),'Stalled');
 assert.equal(rateNote(1),'Turns at the current rate, +1 science');assert.equal(rateNote(0),'No science income yet');
});
test('short unlock lists stay on the card and long ones fold with nothing left out',()=>{
 assert.equal(unlockLine([]),null);assert.deepEqual(unlockLine(['Harbor','Navigation']),{text:'Opens Harbor · Navigation',more:null});
 for(const t of G.TECHS){const names=[...Object.values(G.PROJECTS).filter(p=>p.req===t.id).map(p=>p.name),...G.TECHS.filter(x=>x.req===t.id).map(x=>x.name)],line=unlockLine(names);if(names.length<=3)assert(!line?.more);else{assert.deepEqual(line.more,names);assert(line.text.endsWith('and '+(names.length-2)+' more'))}}
});
