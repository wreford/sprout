import test from 'node:test';import assert from 'node:assert/strict';
import {playSaga,ROOMS} from './benchmark-saga.mjs';
test('the saga test crosses all six worlds, says which goals it had to write in, and finds every chapter as it was left',async()=>{
 const r=await playSaga({seed:824201,limit:2});assert(r.finished&&r.homeUnchanged);
 assert.deepEqual(r.chapters.map(c=>c.hexes),[285,1280,2880,1280,2880,6996]);assert(r.chapters.every(c=>c.turns<=2&&c.writtenIn.length));
 for(const c of r.chapters){assert.deepEqual(c.save.rooms.map(q=>q.room),ROOMS);assert(c.save.rooms.every(q=>q.fits&&q.presentKept&&q.chars<=c.save.wholeChars))}
 assert.deepEqual(r.visits.map(({chapter,nextTurn,...same})=>Object.values(same)),Array(6).fill([true,true,true,true]));
});
