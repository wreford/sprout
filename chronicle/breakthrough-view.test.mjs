import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,statSync} from 'node:fs';
import {completedDiscoveries,researchHeadline,BREAKTHROUGH_ART,VOW_ART} from './breakthrough-view.js';
test('a new player discovery takes priority over a later rival event',()=>{
 const old={techs:['masonry']},next={techs:['masonry','sailing'],log:[{text:'Rival completes a wonder'}]};
 const q=researchHeadline(old,next,{fallback:'Rival completes a wonder'});
 assert.equal(q.kind,'research');assert.match(q.text,/Seafaring discovered/);assert.match(q.text,/cross open water/);assert.equal(q.discoveries[0].id,'sailing');
 assert.equal(researchHeadline(next,next,{fallback:'Rival completes a wonder'}).text,'Rival completes a wonder');
});
test('urgent and terminal events win without deleting the real discovery details',()=>{
 const old={techs:[]},next={techs:['astronomy']};
 assert.equal(researchHeadline(old,next,{urgent:'City threatened'}).kind,'urgent');
 assert.equal(researchHeadline(old,{...next,victory:'defeat'},{urgent:'City threatened',terminal:'Defeat'}).text,'Defeat');
 assert.equal(researchHeadline(old,{...next,victory:'defeat'},{terminal:'Defeat'}).discoveries[0].id,'astronomy');
});
test('multiple discoveries are counted once; unknown ids are not invented',()=>{
 const old={techs:['masonry']},next={techs:['masonry','writing','pottery','pottery','bogus']};
 assert.equal(completedDiscoveries(old,next).length,2);
 assert.match(researchHeadline(old,next).text,/\+1 more$/);
});
test('new coherent artwork is direct compressed, under 220KB each',()=>{
 for(const f of [BREAKTHROUGH_ART,VOW_ART]){const p=new URL('./art/'+f,import.meta.url);assert(existsSync(p));assert(statSync(p).size<220000)}
 assert.equal(completedDiscoveries({techs:[]},{techs:['astronomy']})[0].art,BREAKTHROUGH_ART);
 assert.equal(completedDiscoveries({techs:[]},{techs:['sailing']})[0].art,'tech-seafaring-v69.webp');
});

import {atlasMoments,ATLAS_SCENES} from './atlas-scenes.js';
import {sceneRecipe} from './watch-model.js';
test('Astronomy unlocks a real optional Atlas chronicle painting; not before discovery',()=>{
 const s={cities:[],techs:[],rivals:[],turn:1,seed:42};
 assert(!atlasMoments(s).includes('astronomy-breakthrough'));
 const next={...s,techs:['astronomy']};
 assert(atlasMoments(next).includes('astronomy-breakthrough'));
 assert.equal(ATLAS_SCENES['astronomy-breakthrough'].file,BREAKTHROUGH_ART);
 const event={kind:'research',tech:'astronomy',turn:1,tile:0};
 assert.equal(sceneRecipe(event,next).art.file,BREAKTHROUGH_ART);
 assert.equal(sceneRecipe({...event,tech:'pottery'},next).art.file,'tech-pottery-v69.webp');
});

test('new discovery art is reused in completed research and Watch scenes',()=>{
 const after={techs:['writing','steam','radio'],turn:3,seed:42};
 const ds=completedDiscoveries({techs:[]},after);assert.equal(ds.length,3);
 for(const d of ds){assert.equal(d.art,'tech-'+d.id+'-v94.webp');assert.equal(sceneRecipe({kind:'research',tech:d.id,tile:1,turn:3},after).art.file,d.art)}
});
