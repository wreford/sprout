import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {contextCue,markContextCue,dismissContextCue} from './contextual-cues.js';
import {packItems} from './atlas-pack.js';
import {mapNotice} from './atlas-journey.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),hero=s=>s.units.find(u=>u.type==='traveler');
function fixture(){const l=G.newLanding(824201,{id:'gateway',size:'compact',rivals:2,victory:'sandbox'}),map=G.campaignMap(l),r=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');const s=G.clone(r.state);s.turn=10;s.society={...G.society(s),pantheon:'hearth'};return {s,map}}
const cue=(s,map,memory={},latest=true)=>contextCue(G,E,s,map,{memory,latest});
const apply=(s,map,a)=>{const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'');return G.clone(r.state)};
test('only actionable serious gear; exact HP and charged packed item, no exhausted/stashed or absent Atlas',()=>{
 const {s,map}=fixture();hero(s).hp=50;hero(s).mp=3;const before=JSON.stringify(s),q=cue(s,map);assert.equal(q.kind,'gear');assert.equal(q.label,'Heal Atlas · 50 HP');assert.match(q.title,/restore 40 HP/);assert.equal(JSON.stringify(s),before);
 const n=apply(s,map,{type:'gear-use',key:q.item});assert.equal(hero(n).hp,90);assert.notEqual(cue(n,map)?.kind,'gear');
 const exhausted=G.clone(s);hero(exhausted).mp=0;assert.notEqual(cue(exhausted,map)?.kind,'gear');
 const empty=G.clone(s);empty.backpack={items:[],stash:packItems(s),claimed:[],gems:0};assert.notEqual(cue(empty,map)?.kind,'gear');
 const absent=G.clone(s);absent.units=absent.units.filter(u=>u.type!=='traveler');assert.notEqual(cue(absent,map)?.kind,'gear');
 const normal=G.clone(s);hero(normal).hp=61;assert.notEqual(cue(normal,map)?.kind,'gear');
});
test('pantheon first ready is real, one time; opens no more reminders after dismissal until new milestone',()=>{
 const {s,map}=fixture();delete s.society.pantheon;assert.equal(cue(s,map).kind,'pantheon');const q=cue(s,map),marked=markContextCue({},q,s.turn);
 assert.equal(cue(s,map,marked).key,q.key);assert.equal(markContextCue(marked,q,s.turn),marked);const dismissed=dismissContextCue(marked);assert.equal(cue(s,map,dismissed),null);
 const later=G.clone(s);later.turn++;assert.notEqual(cue(later,map,dismissed)?.kind,'pantheon');
 const n=apply(s,map,{type:'pantheon',key:'hearth'});assert.equal(G.pantheonOf(n),'hearth');assert.notEqual(cue(n,map)?.kind,'pantheon');
});
test('earned throne levels and exact affordable unbuilt sanctuary, later milestones, quiet cooldown',()=>{
 const {s,map}=fixture();s.cities[0].pop=3;s.backpack={items:packItems(s),stash:[],gems:2,claimed:[]};const q=cue(s,map);assert.equal(q.kind,'throne');assert.equal(q.key,'throne:1');
 const marked=markContextCue({},q,s.turn),n=apply(s,map,{type:'upgrade-throne'});assert.equal(G.society(n).throne,1);assert.equal(cue(n,map,marked),null);
 n.turn=15;assert.equal(cue(n,map,marked),null);n.turn=16;const upgrade=cue(n,map,marked);assert.equal(upgrade.kind,'sanctuary');assert.equal(upgrade.facility,'observatory');assert.match(upgrade.label,/2 gems/);
 const poor=G.clone(n);poor.backpack.gems=1;assert.notEqual(cue(poor,map,marked)?.kind,'sanctuary');assert.notEqual(cue(n,map,marked,false)?.kind,'sanctuary');
 const built=apply(n,map,{type:'sanctuary-build',key:upgrade.facility});assert.equal(built.backpack.gems,0);assert.notEqual(cue(built,map,marked)?.kind,'sanctuary');
});
test('actual small available vow only, no active vow or repeated cue after turn',()=>{
 const {s,map}=fixture(),q=cue(s,map);assert.equal(q.kind,'vow');const actual=G.vowChoices(E,s,map).find(q=>q.kind!=='hand'&&q.sizes.some(x=>x.size===0));assert(actual);
 const n=apply(G.clone(s),map,{type:'vow',kind:actual.kind,size:0});assert(G.activeVow(n));assert.notEqual(cue(n,map)?.kind,'vow');
 const marked=dismissContextCue(markContextCue({},q,s.turn));s.turn+=9;assert.equal(cue(s,map,marked),null);
 s.vows={last:{turn:16,kind:'learn',kept:true}};s.turn=22;assert.equal(cue(s,map,marked)?.key,'vow:16:learn');
});
test('cue uses only spare map slot; original priorities unchanged; no landing/victory cue',()=>{
 for(const x of [{moving:true},{threats:1},{council:'Council'},{finds:1},{tactical:true}])assert.notEqual(mapNotice(x).kind,'none');
 assert.equal(mapNotice().kind,'none');const {s,map}=fixture();s.landing=true;assert.equal(cue(s,map),null);s.landing=false;s.victory='Victorious';assert.equal(cue(s,map),null);
});
