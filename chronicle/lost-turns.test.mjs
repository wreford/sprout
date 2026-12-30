// The browser threw the full history away and the short copy was opened: the
// player is told, and the first good save does not take the message back.
// These are the lines of game.js as they stand, run without a page.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const game=readFileSync(new URL('./game.js',import.meta.url),'utf8');
const piece=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert(a>=0&&b>a,from);return game.slice(a,b)};
const notice=piece("function storageNotice(warning='')",'\n'),write=piece('async function writeSave(){','\n}\n')+'\n}',opening=piece('if(loaded.trimmed','const hadSave=');
const page=new Function('shelf','button',`let switching=false,storageWarning='',lostTurns='',saveRevision=0,saveTimer=0,archive={},state=null;const $=()=>button,updateHome=()=>{};${notice}\n${write}\nreturn {open(loaded){${opening}},writeSave,warning:()=>storageWarning}`);
const saving={save:async()=>({ok:true,warning:''})},button=()=>({hidden:true,textContent:'',title:''});
test('older turns that are gone are mentioned, also after the first good save',async()=>{
 const b=button(),p=page(saving,b);p.open({archive:{},trimmed:true,blocked:false,warning:'The browser lost the full history.'});
 assert.equal(p.warning(),'The browser lost the full history.');assert.equal(b.hidden,false);
 await p.writeSave();assert.equal(p.warning(),'The browser lost the full history.');assert.equal(b.hidden,false);
});
test('a save that recovers from a blocked start says nothing more, and a whole save says nothing at all',async()=>{
 const p=page(saving,button());p.open({archive:{},trimmed:true,blocked:true,warning:'Full history is unavailable.'});assert.equal(p.warning(),'Full history is unavailable.');await p.writeSave();assert.equal(p.warning(),'');
 const b=button(),q=page(saving,b);q.open({archive:{},trimmed:false,blocked:false,warning:'IndexedDB unavailable; loaded the local save.'});assert.equal(q.warning(),'');await q.writeSave();assert.equal(b.hidden,true);
});
test('a save that fails still says why',async()=>{
 const p=page({save:async()=>({ok:false,warning:'Storage is full.'})},button());p.open({archive:{},trimmed:true,blocked:false,warning:'Lost.'});await p.writeSave();assert.equal(p.warning(),'Storage is full.');
});

test('a rejected same-turn or fork checkpoint is not silently forgotten after a good save',async()=>{
 const b=button(),p=page(saving,b);
 p.open({archive:{},trimmed:false,blocked:false,checkpointConflict:true,warning:'An interrupted action could not be safely recovered.'});
 assert.equal(p.warning(),'An interrupted action could not be safely recovered.');
 assert.equal(b.hidden,false);
 await p.writeSave();assert.equal(p.warning(),'An interrupted action could not be safely recovered.');
});
