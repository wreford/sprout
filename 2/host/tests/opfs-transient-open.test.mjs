// Exercise the actual store-worker.open path with iPhone's reported OPFS
// UnknownError before VFS init. No IndexedDB fallback, no file creation, no
// automatic data reset. An unrelated metadata error stops retries immediately.
import assert from 'node:assert/strict';
import '../../lab/lab.js';
import * as E from '../store-worker.js?workspace=cedar-creek-trail';
import {ORIGIN_POOL_LOCK} from '../pool-lease.js';
let attempts=0,openedMemory=false,names=[],requests=[];
const unknown='The operation failed for an unknown transient reason (e.g. out of memory).';let mode='eventual-corruption';
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{storage:{async getDirectory(){return {async getDirectoryHandle(name,opt){assert.equal(opt,undefined,'read-only directory probe');names.push(name);return {async getDirectoryHandle(opaque,opt){assert.equal(opaque,'.opaque');assert.equal(opt,undefined);attempts++;if(mode==='eventual-corruption'&&attempts===3)return {async *values(){yield {kind:'file',async getFile(){return new File([new Uint8Array(4097).fill(9)],'bad')}}}};throw new DOMException(unknown,'UnknownError')}}}}}},locks:{async request(name,o,fn){requests.push(name);return fn()}}}});
Object.defineProperty(globalThis,'indexedDB',{configurable:true,get(){openedMemory=true;throw Error('Unexpected fallback to writable memory')}});
await assert.rejects(()=>E.open(true),/Existing project store could not be opened:.*metadata/i);assert.equal(attempts,3,'retry two transient acquisitions, then stop at integrity error');assert.equal(openedMemory,false);assert.deepEqual(requests,['taskiap2-cedar-creek-trail.store',ORIGIN_POOL_LOCK]);assert(names.every(n=>n==='.taskiap2-cedar-creek-trail'));
mode='exhaust';attempts=0;requests=[];await assert.rejects(()=>E.open(true),/Existing project store could not be opened:.*unknown transient reason.*No records were reset/i);assert.equal(attempts,6,'bounded retry on exact transient');assert.equal(openedMemory,false);assert.deepEqual(requests,['taskiap2-cedar-creek-trail.store',ORIGIN_POOL_LOCK]);console.log('Actual Cedar store-worker open: exact iPhone failure retries safely; integrity error stops; exhausted transient fails closed, no file creation or memory fallback.');
