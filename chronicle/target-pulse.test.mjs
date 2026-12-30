import test from 'node:test';
import assert from 'node:assert/strict';
import {combatTargetMarks} from './map-view.js';
const targets=[{rival:0,kind:'unit',id:1,tile:42},{rival:1,kind:'unit',id:1,tile:42},{rival:0,kind:'city',id:1,tile:42},{rival:0,kind:'unit',id:2,tile:99}],seen=new Set([42]);
test('target visuals correspond to exact known faction, kind and ID, never unrelated pieces on a common tile',()=>{
 const normal=combatTargetMarks(targets,null,seen);assert.deepEqual([...normal.keys],['1:unit:1','2:unit:1','1:city:1']);
 const one=combatTargetMarks(targets,targets[1],seen);assert.deepEqual([...one.keys],['2:unit:1']);assert.deepEqual(one.targets,[targets[1]]);
 assert.equal(combatTargetMarks(targets,targets[3],seen).keys.size,0);
 const approach={rival:0,kind:'unit',id:7,tile:42};assert.deepEqual([...combatTargetMarks([],approach,seen).keys],['1:unit:7']);
});
