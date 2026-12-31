import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {OPENING_FINDS} from './opening.js';
import {RELEASE_FOLIO} from './release-notes.js';
test('River Charter quest, Watch discovery and folio use the same real compact original portrait',()=>{
 const art=OPENING_FINDS['river-charter'].art;
 assert.equal(art,'atlas-river-charter-v199.webp');
 const folio=RELEASE_FOLIO.cards.filter(q=>q.title==='The River Charter');
 assert.equal(folio.length,1);assert.equal(folio[0].art,'art/'+art);assert.equal(folio[0].layout,'portrait');
 const path=new URL('art/'+art,import.meta.url),bytes=readFileSync(path);
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(statSync(path).size<180000);
 const ui=readFileSync(new URL('game.js',import.meta.url),'utf8');assert.match(ui,/OPENING_FINDS\['river-charter'\]\.art\)\+'" width="76" height="76"/);
});
