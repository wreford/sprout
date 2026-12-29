import test from 'node:test';import assert from 'node:assert/strict';import * as G from './game-model.js';import {practiceLink,practiceInitial} from './game-storage.js';
const norm=x=>G.scenarioSettings(x,G.REGIONS.map(r=>r.key)),link=(s,q)=>practiceLink(s,norm,'?practice=1'+q);
const made=q=>{const p=practiceInitial('?practice=1'+q);return G.newLanding(p.seed,{id:'random',pace:'marathon',...p.settings})};
test('a link for the world already saved resumes it, and one without settings always does',()=>{
 for(const q of ['&seed=824201','&seed=824201&size=grand&rivals=12&pace=marathon','&seed=5&size=large','&seed=7&scenario=gateway','&seed=9&region=aegean&victory=sandbox&turnLimit=200&era=classical&difficulty=hard']){const s=made(q);assert.equal(link(s,q),null,q);assert.equal(link({...s,turn:90,pace:'standard'},q),null,'a pace changed in play is still that world')}
 const old=made('&seed=824201');assert.equal(link(old,''),null);assert.equal(link(old,'&seed=abc'),null);assert.equal(practiceLink(old,norm,'?seed=5'),null,'main journey');assert.equal(link(null,'&seed=5'),null);
});
test('a link for another world says so, with the seed, size and rivals it asked for',()=>{
 const compact=made('&seed=824201'),a=link(compact,'&seed=824201&size=grand&rivals=12');assert.deepEqual(a.differs,['size','rivals']);assert.equal(a.seed,824201);assert.equal(a.settings.size,'grand');assert.equal(a.settings.pace,'marathon');
 const grand=G.newLanding(a.seed,a.settings);assert.equal(grand.rivals.length,12);assert.equal(grand.world.size??grand.scenario.size,'grand');assert.equal(link(grand,'&seed=824201&size=grand&rivals=12'),null);
 const b=link(grand,'&seed=77&size=large&rivals=8');assert.deepEqual(b.differs.sort(),['rivals','seed','size']);const large=G.newLanding(b.seed,b.settings);assert.equal(large.seed,77);assert.equal(large.rivals.length,8);
 assert.deepEqual(link(grand,'&size=compact').differs,['size']);assert.deepEqual(link(compact,'&scenario=gateway').differs,['id']);
 const plain=G.clone(compact);delete plain.scenario;assert.deepEqual(link(plain,'&size=grand').differs,['size'],'a save from before scenarios');
});

test('a linked world starts with normal pantheon benefits, like any new world',async()=>{
 const {practiceLink}=await import('./game-storage.js?v=99-settlers-arrive-20261229'),{scenarioSettings}=await import('./scenarios.js?v=99-settlers-arrive-20261229');
 const link=practiceLink({seed:1,scenario:{size:'compact'}},x=>scenarioSettings(x,[]),'?practice=1&seed=77&size=grand');
 assert.equal(link.settings.pantheonStrength,1);assert.equal(link.settings.cityStateDensity,'normal');assert.equal(link.settings.cityStateStrength,1);assert.ok(!link.differs.includes('pantheonStrength'));
});
