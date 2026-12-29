import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {journalVoices} from './journal-voices.js';
import {adventureJournal} from './journal-view.js';
import {DIALOGUE, lineHolds} from './dialogue-lines.js';
import {COMPANION_LINES} from './companion-dialogue.js';
import {momentsBetween} from './dialogue-moments.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8');
test('a real rescued companion speaks in their branch only, with exact provenance; other expedition routes stay silent',async()=>{
 const e=await createEngine(src);
 for(const [id,meta] of Object.entries(G.COMPANIONS))for(const choice of [0,2]){
  let a=G.newArchive(7191,true,{id:'random'}),s=G.clone(G.current(a)),map=G.campaignMap(s);if(s.landing){const settled=G.transition(e,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(settled.error,'');s=G.clone(settled.state);a=G.commit(a,G.freeze(s));s=G.clone(G.current(a));}const dry=k=>!['water','mountain'].includes(map[k].terrain),site=map.find(t=>t.site&&G.geometryOf(s).adjacent(t.i).some(dry)).i;
  s.scenario={...s.scenario,expandedWorlds:true};s.gold=99;s.explored=map.map(t=>t.i);s.attunedGates=[site];s.gatewayLinks={[site]:id};s.units=[{id:9001,type:'traveler',tile:G.geometryOf(s).adjacent(site).find(dry),mp:3,hp:100}];s.traveler={anchor:9001,charge:3,max:3,used:0};
  s.turn=5;a=G.commit(a,G.freeze(s),true);const before=G.current(a),r=G.transition(e,before,map,{type:'expedition',tile:site,choice,unit:9001});assert.equal(r.error,'',id);const after=G.freeze({...G.clone(r.state),turn:6});a=G.commit(a,after,true);
  const snapshot=JSON.stringify(a),entries=journalVoices(a,G);assert.deepEqual(entries,journalVoices(a,G));assert.equal(JSON.stringify(a),snapshot);
  const voice=entries.find(q=>q.speaker===meta.name);assert.equal(!!voice,choice===2,id);
  if(voice){const line=[...DIALOGUE,...COMPANION_LINES].find(q=>q.id===voice.id);assert(momentsBetween(before,after).some(m=>lineHolds(line,after,m)));assert.equal(voice.turn,6);assert(voice.title);assert.match(adventureJournal({turn:6,voices:entries}),/Voices of the journey/);assert(!journalVoices(G.fork(a,0,0),G).some(q=>q.speaker===meta.name));}
 }
});
test('optional collapsed voices escape text and do not add a tab or interrupt the game',()=>{
 const h=adventureJournal({turn:4,voices:[{turn:4,speaker:'<Friend>',text:'A & B',title:'Old <book>'}]});assert.match(h,/<details class="journal-fold journal-voices"><summary>Voices of the journey · 1/);assert.match(h,/&lt;Friend&gt;/);assert.match(h,/A &amp; B/);assert.match(h,/Old &lt;book&gt;/);assert.doesNotMatch(adventureJournal({turn:1}),/Voices of the journey/);
});
