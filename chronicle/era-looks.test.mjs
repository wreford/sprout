import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {ERA_TECHS,ERA_WORKS} from './era-content.js';import {WORK_LOOKS,ERA_GLYPHS} from './era-looks.js';import {PROJECTS} from './game-model.js';
const game=readFileSync(new URL('game.js',import.meta.url),'utf8');
test('every new discovery has a drawing of its own, and every new work a picture',()=>{
 assert.deepEqual(Object.keys(ERA_GLYPHS).sort(),ERA_TECHS.map(t=>t.id).sort());assert.equal(new Set(Object.values(ERA_GLYPHS)).size,ERA_TECHS.length);
 for(const g of Object.values(ERA_GLYPHS))assert.match(g,/^(<(path|circle|ellipse) [^<>]*\/>)+$/);
 assert.deepEqual(Object.keys(WORK_LOOKS).sort(),Object.keys(ERA_WORKS).sort());assert.equal(new Set(Object.values(WORK_LOOKS)).size,Object.keys(ERA_WORKS).length,'no two works look the same');
 for(const k of Object.values(WORK_LOOKS))assert(Object.hasOwn(PROJECTS,k)&&!Object.hasOwn(ERA_WORKS,k),k)
});
test('the game shows them',()=>{assert.match(game,/WORK_LOOKS\[key\]\|\|key/);assert.match(game,/ERA_GLYPHS\[id\]\|\|/)});
test('a work that one city or one nation holds says so, instead of being called built',()=>assert.match(game,/eraWorkBlock\(state,c,k\)\)\|\|'Already built or committed'/));
