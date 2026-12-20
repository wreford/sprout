import assert from 'node:assert/strict';
import {fresh,PROJECT} from '../demo/demo.js';
import {analyse,sources} from './missing-records-model.js';

const db=fresh(), t=performance.now(), a=analyse(db,PROJECT), ms=Math.round(performance.now()-t);
const root=a.serial.find(n=>n.id===a.root);
assert.equal(Object.values(db).reduce((n,xs)=>n+xs.length,0),27391);
assert.equal(root.measures.master.count,70);
assert.equal(root.measures.work.count,4533);
assert.equal(root.measures.model.count,2626);
assert.equal(root.measures.model.depth,2);
assert.equal(root.measures.gates.count,954);
assert.equal(root.measures.deliverables.count,55);
const base=sources(a,a.root,'links',{limit:100}).rows;
assert.deepEqual(base.map(r=>[r.kind,r.id,r.field]).sort(),[['requirements','requirement-hi-01','owner'],['requirements','requirement-hi-02','owner']]);
assert.equal(root.measures.owner.count-root.measures.owner.named,2);
assert.equal(sources(a,a.root,'owner',{limit:2}).rows.every(x=>x.missing),true);
assert.ok(a.serial.some(n=>n.kind==='work'&&n.measures.master.state==='na'));
assert.ok(a.serial.some(n=>n.measures.field.state==='unassessed'));
assert.ok(a.serial.some(n=>n.measures.req.state==='thin'&&n.measures.req.peer.median>0));
assert.ok(a.serial.every(n=>n.measures.req.state!=='broken'));
assert.equal(a.serial.find(n=>n.id==='wbs:harbour-island-towers').measures.model.depth,2);
assert.equal(a.map.filter(m=>m.anchor!=='unmapped:'+PROJECT).length,21);
console.log('Full fixture',a.totals,'cold ms',ms);

const bad=structuredClone(db), victim=bad['model-elements'].find(r=>r.detailOf&&r.component);
bad.components=bad.components.filter(r=>r.id!==victim.component);
delete bad.activities[0].wbs;
bad.wbs.find(r=>r.planningDetail).control='removed-master';
const b=analyse(bad,PROJECT), errors=sources(b,b.root,'links',{limit:10000}).rows;
assert.ok(errors.some(x=>x.kind==='model-elements'&&x.id===victim.id&&x.field==='component'&&x.target===victim.component));
assert.ok(errors.some(x=>x.kind==='activities'&&x.id===bad.activities[0].id&&x.field==='wbs'));
assert.ok(errors.some(x=>x.kind==='wbs'&&x.field==='control'&&x.target==='removed-master'));
assert.ok(errors.some(x=>x.target===victim.component));
console.log('Deleted-reference / structural-field cases located:',errors.length);

const p='p',r=(id,extra)=>({id,project:p,...extra});
const miniature={
 projects:[{id:p,name:'Peer fixture'}],
 wbs:[r(p,{type:'Project',name:'Root',owner:'A'}),r('scope',{parent:p,name:'Structure',type:'WBS',discipline:'Structural',owner:'A'}),r('w0',{parent:'scope',type:'Task',planningDetail:true,control:'a',discipline:'Structural',owner:'B'}),
  ...['w1','w2','w3'].map(id=>r(id,{parent:'w0',type:'Task',planningDetail:true,control:'a',discipline:'Structural',owner:'B'})),
  r('w4',{parent:'w0',type:'Task',planningDetail:true,control:'a',discipline:'Mechanical',owner:'B'})],
 activities:[r('a',{wbs:'scope',owner:'B'})],
 requirements:[r('r1',{title:'R1',owner:'C',links:'w1, w2'}),r('r2',{title:'R2',owner:'C',links:'w1'}),r('r3',{title:'R3',owner:'C',links:'w2'})],
 components:[],milestones:[], 'model-elements':[]
};
const c=analyse(miniature,p), get=id=>c.serial.find(n=>n.id==='wbs:'+id);
assert.equal(get('w3').measures.req.state,'thin');assert.equal(get('w3').measures.req.peer.median,2);
assert.equal(get('w3').measures.req.peer.peers,2);assert.equal(get('w4').measures.req.state,'unassessed');
assert.equal(get('w1').measures.req.count,2);assert.equal(get('w2').measures.req.count,2);
assert.equal(get('w0').measures.req.count,3);assert.equal(c.serial.find(n=>n.id===c.root).measures.req.count,3);
assert.equal(c.totals.issues,0); // no guessed universal obligation from zero counts
const t2=performance.now();analyse(db,PROJECT);console.log('Warm full analysis ms',Math.round(performance.now()-t2));
console.log('Missing records model: known stored gaps, missing exact links, deduplicated roll-ups, peer comparability and non-universal zero tests passed.');
