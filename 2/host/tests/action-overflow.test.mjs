import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {actionSpecs,actionAvailable} from '../action-overflow.js';
import {CORE_REGISTER_ROUTES} from '../core-directory.js';
import {routeOf} from '../workspace-views.js';
const selectors=k=>actionSpecs(k).map(x=>x.selector);
for(const key of [...CORE_REGISTER_ROUTES,'schedule','wbs','rfi','minutes','requirements'])assert.ok(selectors(key).includes('.v-csv')||['../lab/contract-blackout','stock','document-workspace','commitments'].includes(key),key);
assert.ok(selectors('wbs').includes('.secondary-prepare-csv'));
assert.deepEqual(selectors('home'),[]);assert.deepEqual(selectors('today'),[]);assert.deepEqual(selectors('pulse'),[]);
assert.ok(selectors('atlas').includes('[data-cw-csv]')&&selectors('atlas').includes('[data-cw-sprout]'));
for(const [path,id] of [['requirements-workspace','#tw-export'],['path-controls','#export'],['site-inspect','#csv'],['model-federation','#export'],['scope-path','#export'],['estimate-control','#ec-export'],['turnover-systems','#to-export'],['design-impact','#di-export'],['commitment-workspace','#comm-export'],['document-workspace','#comm-export'],['risk-workspace','#rw-export']]){
 const file=readFileSync(new URL('../../apps/'+path+'.html',import.meta.url),'utf8');assert.ok(file.includes('id="'+id.slice(1)+'"'),path);
 assert.ok(selectors(routeOf('/2/apps/'+path+'.html')).includes(id),path);
}
for(const key of ['pack','stock','quantity-progress','schedule-studio','requirements','design-impact']){
 assert.ok(selectors(key).every(s=>!/(?:commit|save|print|authorize|capture|approve|reject|claim-dialog)/i.test(s)),key);
}
const createNode=(parentElement,opts={})=>({isConnected:true,disabled:false,hidden:false,inert:false,tagName:'DIV',open:true,parentElement,getAttribute:()=>null,...opts});
const body=createNode(null);globalThis.document={body};globalThis.getComputedStyle=n=>({display:n.none?'none':'block'});
assert.equal(actionAvailable(createNode(body)),true);
assert.equal(actionAvailable(createNode(body,{disabled:true})),false);
assert.equal(actionAvailable(createNode(createNode(body,{hidden:true}))),false);
assert.equal(actionAvailable(createNode(createNode(body,{tagName:'DETAILS',open:false}))),false);
assert.equal(actionAvailable(createNode(createNode(body,{tagName:'DIALOG',open:false}))),false);
assert.equal(actionAvailable(createNode(createNode(body,{none:true}))),false);
console.log('Shared secondary action policy covers native exports and specialist CSV. Primary capture, save, approval, print and execution actions are excluded; inactive controls are not offered.');
