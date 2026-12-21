import test from 'node:test';
import assert from 'node:assert/strict';
import {appendLink,removeLink,splitLinks,externalURL,fieldType,readValue,changes,checkedDraft,editField,recordHref,resolveLinkTargets} from './core-record-model.js';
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

test('links retain explicit portfolio even when opened with unrelated tab defaults',()=>{
 for(const workspace of ['harbour-island','longlac-camp','cedar-creek-trail']){
  const u=new URL(recordHref('documents','a/b # two',workspace),'https://example.test/2/apps/');
  assert.equal(u.pathname,'/2/apps/core-record.html');
  assert.equal(u.searchParams.get('workspace'),workspace);
  assert.equal(u.searchParams.get('kind'),'documents');
  assert.equal(u.searchParams.get('id'),'a/b # two');
 }
});
test('lookup resolves links beyond 250, batches once, detects ambiguous and missing IDs',async()=>{
 let calls=0;
 const links=[...Array.from({length:510},(_,i)=>'doc-'+i),'doc-501','missing','https://example.test'];
 const map=await resolveLinkTargets(async(sql,bind)=>{
  calls++;assert.equal((sql.match(/\?/g)||[]).length,bind.length);
  assert.ok(bind.length<=250);assert.ok(!bind.includes('https://example.test'));
  return bind.filter(id=>id!=='missing').flatMap(id=>[{id,kind:'documents',title:id},...(id==='doc-250'?[{id,kind:'risks',title:'ambiguous'}]:[])]);
 },links);
 assert.equal(calls,3);
 assert.equal(map.size,510);assert.equal(map.get('doc-509').title,'doc-509');
 assert.equal(map.get('doc-250'),null);assert.equal(map.has('missing'),false);
 assert.equal((await resolveLinkTargets(()=>{throw Error('No query needed')},['https://example.test'])).size,0);
});
test('existing noncanonical field names preserve exact identity',()=>{
 const source={id:'a',' name ':'old',name:'canonical'};
 const changed=editField(source,' name ','new');
 assert.equal(checkedDraft(source,changed)[' name '],'new');
 assert.equal(changed.name,'canonical');
 assert.deepEqual(changes(source,changed).map(({field})=>field),[' name ']);
});
