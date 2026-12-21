// Reproduce the stale initial OPFS probe and Web Lock timeout with an isolated
// fake browser API. The real-browser held-lock fixture was tested separately.
import assert from 'node:assert/strict';
import '../../lab/lab.js';
import * as E from '../store-worker.js';
let created=false,attempts=0,memOpened=false;
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{
 storage:{async getDirectory(){return {async getDirectoryHandle(){if(!created)throw new DOMException('Not present','NotFoundError');return {}}}}},
 locks:{async request(){attempts++;created=true;throw new DOMException('Held by another tab','TimeoutError')}}
}});
Object.defineProperty(globalThis,'indexedDB',{configurable:true,get(){memOpened=true;throw Error('Unexpected fallback to temporary storage')}});
await assert.rejects(()=>E.open(true),/local project store is busy in another tab/i);
assert.equal(attempts,1);assert.equal(created,true);assert.equal(memOpened,false);
navigator.locks.request=async()=>{throw new DOMException('Aborted','AbortError')};
await assert.rejects(()=>E.open(true),/local project store is busy in another tab/i);
assert.equal(memOpened,false);
console.log('A lock timeout or abort cannot silently select temporary storage, even if the initial probe found no pool.');
