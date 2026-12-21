import test from 'node:test';
import assert from 'node:assert/strict';
import {indexXray,reveal} from './site-xray-model.js';
const rows=[
 {id:'e',kind:'model-elements',model:'m',element:'Beam',component:'c'},
 {id:'area',kind:'laydown',title:'Laydown'},
 {id:'c',kind:'components',name:'Beam',part:'West beam',activity:'a',cost:1500},
 {id:'a',kind:'activities',wbs:'iwp',owner:'person'},
 {id:'iwp',kind:'wbs',parent:'cwp'},
 {id:'cwp',kind:'wbs'},
 {id:'other-a',kind:'activities',wbs:'iwp'},
 {id:'person',kind:'contacts',name:'Named owner'},
 {id:'risk',kind:'risks',links:'a',owner:'Stored owner'},
 {id:'contract',kind:'commitments',links:'a'},
 {id:'req',kind:'requirements',links:'c'},
 {id:'area-req',kind:'requirements',from:'area'},
 {id:'photo',kind:'field-reports',photo:true},
 {id:'near',kind:'field-reports',location:'West beam',photo:true},
 {id:'not-linked',kind:'risks',title:'West beam'},
];
test('exact element and activity paths, actual contacts, and confirmed field evidence only',()=>{
 const g=indexXray(rows,'m',[{element:'Beam',report:'photo'}]);
 const r=reveal(g,{type:'element',id:'e'});
 assert.equal(r.title,'West beam');
 assert.equal(r.component.cost,1500);
 for(const id of ['a','req','risk','contract','person','photo','cwp']) assert.ok(r.rows.some(x=>x.record.id===id),id);
 for(const id of ['near','not-linked','other-a','area-req']) assert.ok(!r.rows.some(x=>x.record.id===id),id);
 assert.match(r.rows.find(x=>x.record.id==='contract').reasons[0],/Via activity a/);
 assert.ok(r.owners.some(x=>x.name==='Named owner'&&x.source==='a'));
 assert.ok(r.owners.some(x=>x.name==='Stored owner'&&x.source==='risk'));
});
test('area maps only its own links and wrong kind / nonexistent id fails closed',()=>{
 const g=indexXray(rows,'m');
 assert.deepEqual(reveal(g,{type:'area',id:'area'}).rows.map(x=>x.record.id),['area-req']);
 assert.equal(reveal(g,{type:'element',id:'near'}).missing,true);
 assert.equal(reveal(g,{type:'area',id:'none'}).missing,true);
});
test('unresolved explicit component never falls back; ambiguous legacy join never guesses',()=>{
 const legacyRows=[{id:'e',kind:'model-elements',model:'m',element:'Beam'},
  {id:'c1',kind:'components',name:'Beam'},{id:'c2',kind:'components',name:'Beam'}];
 const r=reveal(indexXray(legacyRows,'m'),{type:'element',id:'e'});
 assert.equal(r.component,null);assert.equal(r.ambiguity,true);
 legacyRows.pop();legacyRows[0].component='not-present';
 assert.equal(reveal(indexXray(legacyRows,'m'),{type:'element',id:'e'}).component,null);
});
