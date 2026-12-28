import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {RELEASE_FOLIO} from './release-notes.js';
test('every current release card has real local art and concise factual copy',()=>{
 assert.match(RELEASE_FOLIO.version,/^\d+\.\d+$/);
 assert.ok(RELEASE_FOLIO.cards.length>=2);
 for(const card of RELEASE_FOLIO.cards){
  assert.ok(existsSync(new URL(card.art,import.meta.url)),card.art);
  assert.ok(card.title.length<40);
  assert.ok(card.detail.length<100);
 }
});
