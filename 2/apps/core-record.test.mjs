import test from 'node:test';
import assert from 'node:assert/strict';
import {appendLink,removeLink,splitLinks,externalURL,fieldType,readValue,changes,checkedDraft,editField} from './core-record-model.js';
test('full-field draft preserves value types, identity, and original history',()=>{
 const r={id:'one',log:[{who:'a'}],title:'Old',n:5,nested:{q:[1,true,null]},unknown:false};
 let d=editField(r,'title','New');d=editField(d,'new-array',[1,2]);d=editField(d,'unknown',undefined,true);
 assert.deepEqual(changes(r,d).map(c=>[c.field,c.op]),[['title','change'],['unknown','remove'],['new-array','add']]);
 assert.equal(checkedDraft(r,d),d);assert.equal(r.title,'Old');
 assert.throws(()=>checkedDraft(r,{...d,id:'two'}),/identity/);assert.throws(()=>checkedDraft(r,{...d,log:[]}),/History/);
 assert.throws(()=>editField(r,'__proto__',{}),/Protected/);assert.throws(()=>readValue('object','{"__proto__":4}'),/Reserved/);
 assert.equal(fieldType(readValue('number','0')),'number');assert.equal(readValue('boolean','false'),false);assert.throws(()=>readValue('array','{}'));
});
test('links preserve legacy shape and never allow active schemes',()=>{
 const r={id:'a',links:'b, other'};const x=appendLink(r,'https://example.com/doc?q=123');assert.equal(x.links,'b, other, https://example.com/doc?q=123');assert.deepEqual(splitLinks(x.links),['b','other','https://example.com/doc?q=123']);
 assert.equal(removeLink(x,'b').links,'other, https://example.com/doc?q=123');
 assert.deepEqual(appendLink({id:'a',links:['b']},'c').links,['b','c']);
 for(const s of ['javascript:alert(1)','data:text/html,foo','http://example.com','https://user:pass@example.com','https://example.com/a b'])assert.equal(externalURL(s),'');
 assert.throws(()=>appendLink(r,'a'));assert.throws(()=>appendLink(r,'b'));assert.throws(()=>appendLink(r,'https://example.com/a,b'));assert.throws(()=>appendLink({id:'a'},'https://example.com/a,b'));
});
