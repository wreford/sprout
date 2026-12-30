import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeAudio,contextAmbience} from './sound-policy.js';
test('optional ambience has a shared quiet interval and respects the main sound controls',()=>{
 const off=normalizeAudio(),on=normalizeAudio({ambience:true});
 assert.equal(off.ambience,false);assert.equal(contextAmbience(off,'city',0,-Infinity),null);
 assert.equal(contextAmbience(on,'city',0,-Infinity),'ambience-city');
 assert.equal(contextAmbience(on,'field',14.999,0),null);
 assert.equal(contextAmbience(on,'field',15,0),'ambience-field');
 for(const kind of ['turn','auto','render','bad'])assert.equal(contextAmbience(on,kind,100,0),null);
 assert.equal(contextAmbience(normalizeAudio({...on,muted:true}),'city',100,0),null);
 assert.equal(contextAmbience(normalizeAudio({...on,sfx:false}),'city',100,0),null);
});
test('only explicit map inspection, not turn or render, requests context audio',()=>{
 const source=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const calls=source.match(/playContextAmbience\(/g)||[];
 assert.equal(calls.length,3);
 for(const name of ['selectTile','chooseUnit','chooseCity']){const start=source.indexOf('function '+name+'('),end=source.indexOf('\nfunction ',start+1);assert(start>=0&&end>start);assert.match(source.slice(start,end),/playContextAmbience\(/)}
 assert.match(source,/data-audio="ambience"/);
});
