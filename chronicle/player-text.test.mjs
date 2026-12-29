// Diplomacy happens at contacted courts. No screen may still speak of envoys.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
import * as G from './game-model.js';
import {LEADERS} from './leaders.js';import {PARALLEL_HISTORIES} from './parallel-histories.js';import {COURT_EXCHANGES} from './court-exchanges.js';
const dir=new URL('.',import.meta.url),read=f=>readFileSync(new URL(f,dir),'utf8');
test('no text a player can read mentions an envoy; only the conversion of old saves and one picture file do',()=>{
 // release-notes.js keeps its history. game-aot.js holds compiled rules, without text.
 for(const f of readdirSync(dir).filter(f=>/\.(js|html)$/.test(f)&&!['release-notes.js','game-aot.js'].includes(f)))
  for(const [,text] of read(f).matchAll(/'((?:[^'\\\n]|\\.)*envoy(?:[^'\\\n]|\\.)*)'/gi))assert(text==='envoy'||text==='envoy-exchange-v105.webp',f+': '+text);
 for(const f of ['index.html','watch.html','simulation.html'])assert.doesNotMatch(read(f),/envoy/i,f);
 for(const table of [LEADERS,PARALLEL_HISTORIES,COURT_EXCHANGES,G.PROJECTS,G.TREATY_TYPES,G.TECHS])assert.doesNotMatch(JSON.stringify(table),/envoy/i)
});
test('the diplomacy page asks for Currency only when it is missing',()=>{
 const game=read('game.js'),line=game.slice(game.indexOf('function diplomacyMenu'),game.indexOf('let unitCodexFilter'));
 for(const ask of ["'Requires Currency and contact'","'Research Currency to negotiate a trade treaty with a contacted court.'"]){
  const at=line.indexOf(ask);assert(at>0,ask);assert.match(line.slice(at-260,at),/directTreatyReady\(state,j\)\?.*techs\.includes\('currency'\)\|\|state\.diplomaticLicense\?/)
 }
});
