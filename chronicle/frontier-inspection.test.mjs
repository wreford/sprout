import test from 'node:test';
import assert from 'node:assert/strict';
import {frontierInspectionTarget,nearestFrontierUnit} from './frontier-inspection.js';
const q={id:8,tile:10,hp:20,type:'frontier-wolves'},s={seed:1,turn:2,frontierEncounters:1,frontierSites:[q],explored:[10]},f={id:8,tile:10,seed:1,turn:2,branch:0},context={branch:0,screen:'orders',selected:10,unit:null,snapshot:false};
test('only the exact living charted hostile on the current map is inspected',()=>{
 assert.equal(frontierInspectionTarget(s,f,context),q);
 for(const changed of [{...s,explored:[]},{...s,frontierSites:[{...q,hp:0}]},{...s,turn:3},{...s,seed:2},{...s,victory:'Victory'}])assert.equal(frontierInspectionTarget(changed,f,context),null);
 for(const changed of [{...context,branch:1},{...context,snapshot:true},{...context,selected:11},{...context,unit:7},{...context,screen:'cities'}])assert.equal(frontierInspectionTarget(s,f,changed),null);
});
test('shortcut prefers ready in-range unit, otherwise nearest eligible and never wakes a unit',()=>{
 const units=[{id:1,tile:9,range:1,ready:false},{id:2,tile:8,range:2,ready:true},{id:3,tile:7,range:1,ready:true},{id:4,tile:9,range:1,ready:true}],opts={distance:(a,b)=>Math.abs(a-b),range:u=>u.range,ready:u=>u.ready};
 assert.equal(nearestFrontierUnit(units,q,opts).id,4);
 assert.equal(nearestFrontierUnit(units.slice(0,3),q,opts).id,2);
 assert.equal(nearestFrontierUnit(units.slice(0,1),q,opts),null);
 assert.equal(nearestFrontierUnit(units.slice(2,3),q,opts).id,3);
 assert.equal(units[0].ready,false);
});
