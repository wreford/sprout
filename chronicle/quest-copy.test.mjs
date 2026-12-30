import test from 'node:test'
import assert from 'node:assert/strict'
import {errandText,questLogText} from './expedition-errands.js'
const q={kind:'build',need:2,done:1,pays:'gold',amount:18}
test('gateway quest text preserves objective and reward, including progress and completion',()=>{
 assert.match(errandText(q),/^Quest: .*\+18 gold$/);
 assert.match(errandText(q,true),/^Quest 1\/2: .*\+18 gold$/);
 assert.equal(errandText({...q,done:2,turn:17},true),'Quest completed on turn 17: +18 gold')
})
test('show the new name for old saved completion lines without rewriting or altering other text',()=>{
 const old='Errand done · Ravenna · +18 gold.';
 assert.equal(questLogText(old),'Quest completed · Ravenna · +18 gold.');
 assert.equal(questLogText('Errand City grew to 2 population.'),'Errand City grew to 2 population.');
 assert.equal(old,'Errand done · Ravenna · +18 gold.')
})
