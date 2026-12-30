import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('the Watch page gives playback controls but there is only one campaign pace for all new watched worlds',()=>{
 const html=read('watch.html'),entry=read('watch.js');
 assert.match(html,/id="watch-speed" aria-label="Playback speed"/);
 assert.match(html,/Playback speed changes how quickly you watch, not the campaign rules/);
 assert.doesNotMatch(html,/id="watch-(pace|story)"|Campaign pace \(next world\)/);
 assert.doesNotMatch(entry,/watch-pace|watch-story|params\.get\('pace'\)|params\.get\('story'\)/);
 assert.match(entry,/pace:'marathon'/);
 assert.match(entry,/type:'start',seed,story:false,scenario/);
});
