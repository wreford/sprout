import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visibleToolRows} from '../../2/host/workspace-navigation.js';
const dir=new URL('../../',import.meta.url);
const sqlite=(await import(new URL('engine/vendor/sqlite/sqlite3.js',dir))).default;
const sq=await sqlite({print(){},printErr(){},wasmBinary:readFileSync(new URL('engine/vendor/sqlite/sqlite3.wasm',dir))});
globalThis.onmessage??=null;let msgs=[];globalThis.postMessage=m=>msgs.push(m);
const W=await import(new URL('2/host/worker.js',dir));
await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new sq.oo1.DB(':memory:'));
const chosen=visibleToolRows('harbour-island',new Set(['home','pulse','pack','site','xtrud','lab']));
function getText(v,out=[]){if(v&&typeof v==='object'){if(v.text)out.push(v.text);for(const x of Object.values(v))getText(x,out)}return out}
async function find(q){msgs=[];await globalThis.onmessage({data:{find:q,workingTools:chosen}});const msg=msgs.find(m=>m.found!==undefined);assert.ok(msg?.found,JSON.stringify(msg));assert.equal(msg.findQuery,q);return {msg,text:getText(msg.found),json:JSON.stringify(msg.found)}}
let found=await find('Field execution');assert.match(found.msg.foundStatus,/2 of 2 tools/);assert.match(found.json,/Field log/);assert.match(found.json,/Work packages/);assert.doesNotMatch(found.json,/Gantt schedule/);
found=await find('Xtrůd');assert.match(found.msg.foundStatus,/1 of 1 tools/);assert.match(found.json,/CAD workspace/);
found=await find('/help');assert.equal(found.msg.foundStatus,'Command preview only');assert.match(found.json,/#project-commands/);
found=await find('zzzz-nothing');assert.match(found.msg.foundStatus,/0 of 0 tools/);assert.match(found.json,/Nothing found/);
console.log('Native Find worker: shared matching, visibility, exact counts, command draft distinct, and zero matches passed');
