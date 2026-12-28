import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PANTHEONS} from './pantheons.js';
import {pantheonArt,pantheonChoiceData,pantheonGroups,pantheonMenuHtml,pantheonReviewHtml,pantheonSummaryHtml} from './pantheon-view.js';
import {RELEASE_FOLIO} from './release-notes.js';

const preview=key=>key==='harvest'?[40,0,0,0]:key==='smith'?[0,20,0,0]:[0,0,0,0];
test('ten unique original WebP paintings are mounted by key, including actual folio artwork',()=>{
 const images=Object.keys(PANTHEONS).map(pantheonArt);
 assert.equal(new Set(images).size,10);
 for(const path of images){const im=readFileSync(new URL(path,import.meta.url));assert.equal(im.subarray(8,12).toString(),'WEBP');assert(im.length<90000)}
 assert(RELEASE_FOLIO.cards.some(c=>images.includes(c.art)));
});
test('choices clearly distinguish current empire reward from per-terrain rule, no bogus zero-per-turn text',()=>{
 assert.deepEqual(pantheonChoiceData('harvest',10,preview('harvest')).rule,'+20 food per owned grain deposit near a city');
 assert.equal(pantheonChoiceData('harvest',10,preview('harvest')).total,'+40 food / turn');
 const zero=pantheonChoiceData('winter',10,preview('winter'));assert.equal(zero.total,'No bonus yet');
 const groups=pantheonGroups(10,preview);assert.deepEqual(groups.productive.map(c=>c.key),['harvest','smith']);assert.equal(groups.future.length,8);
 const html=pantheonMenuHtml(10,preview,null);assert.equal((html.match(/data-do="pantheon-review"/g)||[]).length,10);assert(html.indexOf('Golden Fields')<html.indexOf('Requires more territory'));assert(!html.includes('disabled'));
});
test('review never offers a second confirmation once a tradition is established; illustration and summary stay accessible',()=>{
 const active=pantheonMenuHtml(10,preview,'harvest');assert(active.includes('Your tradition'));assert(active.includes('selected'));assert.equal((active.match(/data-do="pantheon-review"/g)||[]).length,10);
 const before=pantheonReviewHtml('harvest',10,preview('harvest'));assert(before.includes('pantheon-confirm'));assert(before.includes('pantheon-harvest-v82.webp'));
 const after=pantheonReviewHtml('smith',10,preview('smith'),'harvest');assert(!after.includes('pantheon-confirm'));assert(after.includes('comparison only'));
 const summary=pantheonSummaryHtml('harvest',10,preview('harvest'));assert(summary.includes('+40 food / turn'));assert(summary.includes('pantheon-harvest-v82.webp'));
 assert.equal(pantheonReviewHtml('__proto__',10,[]),null);
});
