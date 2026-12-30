import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {companionPortrait,portraitPosition,companionPortraitStyle,companionFigureCard} from './companion-portraits.js';
import {COMPANIONS} from './dimensions.js';
import {unitArt} from './unit-browser.js';
import {sceneRecipe} from './watch-model.js';
import * as G from './game-model.js';
test('eleven companions have distinct, existing portrait positions with old saves untouched',()=>{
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
 assert.equal(keys.size,11);
 assert.equal(companionPortrait('sampo',1).index,0);
 assert.equal(portraitPosition(companionPortrait('vineta',2)).position,'50% 50%');
 assert.equal(portraitPosition(companionPortrait('redoubt',1)).position,'100% 50%');
 assert.equal(portraitPosition(companionPortrait('plateau',1)).position,'100% 0%');
});

test('named companion encyclopedia detail uses full figure art; established portrait identities remain',()=>{
 for(const [id,file] of [['plateau','mara-card-v169.webp'],['roc','idris-card-v169.webp']]){
  const c=COMPANIONS[id];assert.equal(companionFigureCard(id),file);assert(existsSync(new URL('art/'+file,import.meta.url)));
  assert(unitArt({type:c.unit,companion:id,art:c.art},true).includes(file));
  assert(unitArt({type:c.unit,companion:id,art:c.art}).includes(companionPortrait(id,c.art).file));
 }
 assert.equal(companionFigureCard('eloi'),null);
});
