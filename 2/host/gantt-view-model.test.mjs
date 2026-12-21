import assert from 'node:assert/strict';
import {projectRows,dateBounds,statusOf,matchStatus,fitPpd,scaleTicks} from './gantt-view-model.js';
const rows=[
{id:'a',name:'Deck pour',crew:'Concrete',wbs:'tower-1',start:'2027-04-01',finish:'2027-04-17',pct:100,variance:1},
{id:'b',name:'Tunnel joint',crew:'Marine',wbs:'tube-01',start:'2027-04-20',finish:'2027-04-25',pct:20,critical:true,variance:2,after:[['a','fs']]},
{id:'c',name:'Landing',crew:'Marine',start:'2027-06-01',finish:'2027-06-01',pct:0,milestone:true,after:[['b','ss']]},
{id:'d',name:'Inspection',crew:'',start:'2027-04-22',finish:'2027-04-22',pct:0,milestone:true}
];
const before=JSON.stringify(rows),today='2027-04-19', proj=v=>projectRows(rows,v,today);
assert.deepEqual(proj({status:'ahead'}).chosen.map(r=>r.id),['b','d']);
assert.deepEqual(proj({status:'underway'}).chosen.map(r=>r.id),['b']);
assert.deepEqual(proj({status:'critical'}).chosen.map(r=>r.id),['b']);
assert.deepEqual(proj({status:'late'}).chosen.map(r=>r.id),['a','b']);
assert.deepEqual(proj({query:'marine tube-01'}).chosen.map(r=>r.id),['b']);
assert.deepEqual(proj({query:'landing',crew:'Marine'}).chosen.map(r=>r.id),['c']);
assert.deepEqual(proj({status:'milestones'}).chosen.map(r=>r.id),['c','d']);
const grp=proj({group:'crew',collapsed:['crew:Marine']});assert.equal(grp.chosen.length,4);
assert.equal(grp.groups.find(r=>r.groupKey==='crew:Marine').count,2);
assert.deepEqual(grp.rows.filter(r=>!r.group).map(r=>r.id),['a','d']);
assert.equal(JSON.stringify(rows),before,'source rows never mutated');assert.equal(statusOf(rows[1]),'underway');
assert.equal(matchStatus(rows[0],'critical',today),false);assert.equal(dateBounds(rows,today).last,Date.parse('2027-06-01')/864e5);
assert(fitPpd(200,1000)*1000<=200);assert.equal(scaleTicks(.3).months,12);assert.equal(scaleTicks(13).week,true);
console.log('Gantt projection: search/status/crew/groups, source IDs/dates/logic unchanged, fit and scale ticks passed');
const nodes=[{id:'p',name:'Project',type:'Project'},{id:'marine',name:'Marine works',parent:'p'},{id:'tube-01',name:'Immersed tube',parent:'marine'},{id:'tower',name:'Tower',parent:'p'},{id:'tower-1',name:'Tower one',parent:'tower'}];
assert.deepEqual(projectRows(rows,{area:'marine'},today,nodes).chosen.map(r=>r.id),['b']);
assert.deepEqual(projectRows(rows,{query:'immersed marine'},today,nodes).chosen.map(r=>r.id),['b']);
const groupAreas=projectRows(rows,{group:'area'},today,nodes).groups;assert.equal(groupAreas.find(r=>r.groupKey==='area:marine').name,'Marine works');
