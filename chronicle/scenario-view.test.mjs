import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {SCENARIOS,scenarioSettings} from './scenarios.js';
import {scenarioArt,scenarioSetupHtml,scenarioReviewHtml,scenarioSummary,scenarioSummaryLine,SCENARIO_FIELDS} from './scenario-view.js';
const regions=[{key:'aegean',name:'Aegean coast'}];
const config=scenarioSettings({id:'sandbox',size:'huge',rivals:12,region:'aegean',pace:'marathon',pantheonStrength:3,cityStateDensity:'dense',cityStateStrength:10},regions.map(r=>r.key));
test('all eight presets have distinct optimized local artwork; no large originals load',()=>{
 assert.equal(new Set(SCENARIOS.map(p=>scenarioArt(p.id))).size,8);
 for(const p of SCENARIOS){const f=new URL(scenarioArt(p.id),import.meta.url);assert.ok(existsSync(f));assert.ok(statSync(f).size<20000)}
 assert.equal(scenarioArt('bogus'),null);
});
test('compact setup retains all world inputs and separate sticky action region',()=>{
 const html=scenarioSetupHtml(config,824201,regions,false);
 assert.equal((html.match(/data-do="scenario-preset"/g)||[]).length,8);
 assert.equal((html.match(/data-do="scenario-size"/g)||[]).length,4);
 for(const key of SCENARIO_FIELDS)assert.ok(html.includes('id="scenario-'+key+'"'),key);
 assert.doesNotMatch(html,/scenario-pace|Campaign pace/);
 assert.match(html,/scenario-settings" >/);assert.match(scenarioSetupHtml(config,824201,regions,true),/scenario-settings" open>/);
 assert.match(html,/value="10" selected/);assert.match(html,/value="dense" selected/);assert.match(html,/scenario-footer[\s\S]*data-do="scenario-review"/);
});
test('review truthfully summarizes sandbox, region, distinct benefits, practice isolation and normal victory',()=>{
 const row=Object.fromEntries(scenarioSummary(config,regions));
 assert.equal(row['Region'],'Aegean coast');assert.equal(row['Turn limit'],'No deadline');assert.equal(row['City-state benefits'],'10× benefits');assert.equal(row['Founding traditions'],'3× benefits');
 assert.match(scenarioSummaryLine(config),/12 rivals.*No deadline.*3× traditions.*10× city-state/);
 assert.match(scenarioReviewHtml(config,824201,true,regions),/This replaces only your practice save/);
 assert.match(scenarioReviewHtml(config,824201,true,regions),/scenario-footer[\s\S]*data-do="confirm-new"/);
 const regular=scenarioSettings({id:'random',cityStateDensity:'off',cityStateStrength:10,pace:'marathon'});
 assert.equal(Object.fromEntries(scenarioSummary(regular))['City-state benefits'],'Disabled');
 assert.notEqual(Object.fromEntries(scenarioSummary(regular))['Turn limit'],'No deadline');
});

test('new journey exposes a direct opt-in parallel mode and preview describes the actual selected divergence',()=>{
 const html=scenarioSetupHtml(config,824201,regions,false);
 assert.match(html,/id="scenario-parallel"/);assert.match(html,/value="off" selected/);assert.match(html,/Random divergence/);
 const h=scenarioSettings({...config,parallel:'quiet-atom'});
 const review=scenarioReviewHtml(h,824201,true,regions);
 assert.match(review,/The Quiet Atomic Age/);assert.match(review,/1945/);assert.match(review,/Academy/);assert.match(review,/This replaces only your practice save/);
 const r=scenarioSettings({...config,parallel:'random'});
 assert.match(scenarioReviewHtml(r,824201,false,regions),/All capitals inherit/);
});

test('difficulty is hidden only for parallel worlds; ordinary setup retains its input and label',()=>{
 const ordinary=scenarioSetupHtml(config,824201,regions,false),parallel=scenarioSettings({...config,parallel:'random'});
 assert.match(ordinary,/data-ordinary-difficulty>Difficulty/);assert.match(scenarioSetupHtml(parallel,824201,regions,false),/data-ordinary-difficulty hidden>Difficulty/);
 assert(Object.fromEntries(scenarioSummary(config)).Difficulty);
 assert(!Object.hasOwn(Object.fromEntries(scenarioSummary(parallel)),'Difficulty'));
});
