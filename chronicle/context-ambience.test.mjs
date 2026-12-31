import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeAudio,contextAmbience,terrainAmbience} from './sound-policy.js';
test('optional ambience has a shared quiet interval and respects the main sound controls',()=>{
 const off=normalizeAudio(),on=normalizeAudio({ambience:true});
 assert.equal(off.ambience,false);assert.equal(contextAmbience(off,'city',0,-Infinity),null);
 assert.equal(contextAmbience(on,'city',0,-Infinity),'ambience-city');
 assert.equal(contextAmbience(on,'field',14.999,0),null);
 assert.equal(contextAmbience(on,'field',15,0),'ambience-field');assert.equal(contextAmbience(on,'woodland',15,0),'ambience-woodland');assert.equal(contextAmbience(on,'water',15,0),'ambience-water');
 for(const kind of ['turn','auto','render','bad'])assert.equal(contextAmbience(on,kind,100,0),null);
 assert.equal(contextAmbience(normalizeAudio({...on,muted:true}),'city',100,0),null);
 assert.equal(contextAmbience(normalizeAudio({...on,sfx:false}),'city',100,0),null);
});
test('only explicit map inspection, not turn or render, requests context audio',()=>{
 const source=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 const calls=source.match(/playContextAmbience\(/g)||[];
 assert.equal(calls.length,4);
 for(const name of ['selectTile','chooseUnit','chooseCity','inspectYieldTile']){const start=source.indexOf('function '+name+'('),end=source.indexOf('\nfunction ',start+1);assert(start>=0&&end>start);assert.match(source.slice(start,end),/playContextAmbience\(/)}
 assert.match(source,/data-audio="ambience"/);
});

test('only actual charted river channels, banks or water and woodland classify as environmental audio',()=>{
 assert.equal(terrainAmbience({terrain:'forest'},true),'woodland');
 assert.equal(terrainAmbience({terrain:'forest'},false),null);
 assert.equal(terrainAmbience({terrain:'water'},true),'water');
 assert.equal(terrainAmbience({terrain:'grass',riverTo:0},true),'water');
 assert.equal(terrainAmbience({terrain:'grass',riverBank:true},true),'water');
 assert.equal(terrainAmbience({terrain:'forest',riverTo:2},true,true),'city');
 assert.equal(terrainAmbience({terrain:'hill'},true),'field');
 assert.equal(terrainAmbience(null,true),null);
});
test('opening menus, leaving map and home fade only the ambience bus',()=>{
 const game=readFileSync(new URL('./game.js',import.meta.url),'utf8'),audio=readFileSync(new URL('./audio.js',import.meta.url),'utf8');
 assert.match(game,/function dialog\(html\)\{stopContextAmbience\(/);assert.match(game,/if\(t!=='orders'\)\{stopContextAmbience\(/);assert.match(game,/function openHome\(\)\{stopContextAmbience\(/);
 assert.match(audio,/ambienceBus=context.createGain\(\);ambienceBus.connect\(master\)/);assert.match(audio,/linearRampToValueAtTime\(0,now\+\.06\)/);
});
