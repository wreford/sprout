import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadCurrent,currentSource,referenceSource,evaluateCurrent,inspectCurrent} from './current-sprout.js';
import {projectLinks} from './harbour-parts-model.js';
import {fresh,PROJECT} from '../2/demo/demo.js';
await loadCurrent(file=>readFileSync(new URL('../2/sprout/'+file,import.meta.url),'utf8'));
test('native reference uses canonical compiler for actual Harbour portfolio rows',()=>{
 const model=fresh()['model-elements'].filter(r=>r.project===PROJECT);
 assert(model.length>50);
 for(const e of model){const name=e.id+'.obj',source=referenceSource(name);assert(currentSource(source));assert.deepEqual(evaluateCurrent(source).get('recorded-shapes'),{reference:name})}
 assert(!currentSource('model : reference "old.obj"'));
});
test('canonical expressions and immutable versions produce CAD feature data',()=>{
 const s=`-- sprout-2
width : 12
before : width
width := 24
body : part ["Part", [boss : extrude [(rect [width,4]),2]]]
`;
 const x=evaluateCurrent(s);
 assert.equal(x.get('before'),12);assert.equal(x.get('width'),24);
 assert.equal(x.get('body').features.boss.shape.pieces[0].width,24);
 assert.equal(inspectCurrent(s,'before').text,'12');
 assert.throws(()=>evaluateCurrent('-- sprout-2\nx : 1\nx : 2'),/already|name/);
 assert.throws(()=>evaluateCurrent('-- sprout-2\nx : (1 / 0)'),/zero|divide|division/);
});
test('paired record links only target real IDs and drawing detail',()=>{
 const e={kind:'model-elements',id:'e-1',model:'m',detailOf:'parent'},c={kind:'components',id:'c-1',wbs:'iwp-1',wbsType:'IWP',activity:'act-1'};
 const links=projectLinks(e,c);assert.equal(links.length,6);
 for(const [label,expected] of [['Inspect in SITE','object=e-1'],['2D drawing','object=e-1'],['CORE component','components/c-1'],['SCOPE · WBS','show=iwp-1'],['PACK · work package','show=iwp-1'],['PATH · activity','show=act-1']]){
   assert(links.find(r=>r.label===label)?.href.includes(expected),label)
 }
 assert.equal(projectLinks(e,null).length,2);
});
