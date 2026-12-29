import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {companionPortrait,portraitPosition,companionPortraitStyle} from './companion-portraits.js';
import {COMPANIONS} from './dimensions.js';
import {unitArt} from './unit-browser.js';
import {sceneRecipe} from './watch-model.js';
import * as G from './game-model.js';
test('seven companions have distinct, existing portrait positions with old saves untouched',()=>{
 const keys=new Set();
 for(const [id,p] of Object.entries(COMPANIONS)){
  const a=companionPortrait(id,p.art),pos=portraitPosition(a);
  assert(existsSync(new URL('art/'+a.file,import.meta.url)));
  assert(!keys.has(a.file+pos.position));keys.add(a.file+pos.position);
  assert(companionPortraitStyle(id,p.art).includes(a.file));
  assert(unitArt({companion:id,art:p.art}).includes(a.file));
  const recipe=sceneRecipe({kind:'dimension',world:id,companion:id},G.newLanding(72));
  assert.deepEqual(recipe.companionPortrait,a);
 }
 assert.equal(keys.size,7);
 assert.equal(companionPortrait('sampo',1).index,0);
 assert.equal(portraitPosition(companionPortrait('vineta',2)).position,'50% 50%');
 assert.equal(portraitPosition(companionPortrait('redoubt',1)).position,'100% 50%');
 assert.equal(portraitPosition(companionPortrait('plateau',1)).position,'100% 0%');
});
