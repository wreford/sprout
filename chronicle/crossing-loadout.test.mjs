import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';
import {createEngine} from './engine.js';import {beginSaga,advanceSaga,sagaProgress} from './saga-engine.js';import {crossingGearSelection,packTravelHtml} from './atlas-pack-view.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(){
 let a=beginSaga(G,G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),{parallel:true,duration:'short'}).archive,s=G.clone(G.current(a)),tile=G.originTile(s);
 s.landing=false;s.cities=[{id:123,name:'One',tile,buildings:[]},{id:124,name:'Two',tile:tile+1,buildings:[]}];s.techs=G.TECHS.map(t=>t.id);s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi find',turn:20},{world:'roc',choice:0,artifact:'Roc find',turn:24}];s.turn=27;
 const starter=P.packItems(s),salve=starter.find(x=>x.type==='salve'),pulse=starter.find(x=>x.type==='pulse');P.packSpend(s,salve.id);
 P.packDiscard(s,pulse.id);s.backpack.stash.push({id:'crafted:ward',type:'ward',charges:1,source:'A gift'});s.backpack.items.push({id:'crafted:forge',type:'forge',charges:1,affix:'compact',socket:'potent',source:'Found'});
 a=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,a).complete);return {a,s:G.current(a),salve,pulse};
}
test('crossing rows expose provenance, exact current maximum and enhanced gear effect, not base stats',()=>{
 const {s}=fixture(),source=JSON.stringify(s),options=P.packTravelOptions(s),html=packTravelHtml(s),forge=options.find(x=>x.id==='crafted:forge'),g=P.gearStats(forge);
 assert.match(html,/Packed now · <b data-gear-status>Travels/);assert.match(html,/Sanctuary · <b data-gear-status>Stays/);assert.match(html,/New find · <b data-gear-status>/);
 assert.match(html,/1\/2 charges/);assert(html.includes(g.detail));assert(html.includes('Fold crystal'));assert(html.includes('Echo gem'));assert(!html.includes('24 production to the capital.')||options.some(x=>x.type==='forge'&&x.id!==forge.id));
 assert.equal(JSON.stringify(s),source);
});
test('manifest enables exactly the legal selection including held, stash and new finds; crossing and reload agree',()=>{
 const {s,a,salve,pulse}=fixture(),options=P.packTravelOptions(s),newFind=options.find(x=>x.gemAward),want=[salve.id,pulse.id,newFind.id];
 const p=crossingGearSelection(s,want),plan=P.packTravelPlan(s,want);assert(p.valid);assert.equal(p.used,P.slotsUsed(plan.items));assert.equal(p.carrying,3);assert.equal(p.stored,options.length-3);
 for(const x of options)assert.equal(p.fits.has(x.id),want.includes(x.id)||!P.packTravelPlan(s,[...want,x.id]).error);
 const all=options.map(x=>x.id);assert.equal(crossingGearSelection(s,all).error,'Only six backpack spaces can cross the gate.');assert.equal(crossingGearSelection(s,['missing']).error,'A chosen item is no longer available.');assert.equal(p.error,'');
 const out=advanceSaga(G,E,a,{gear:want,jump:'steady'});assert.equal(out.error,'');const n=G.current(out.archive);assert.deepEqual(P.packItems(n),plan.items);assert.deepEqual(P.stashItems(n),plan.stash);assert.deepEqual(n.backpack.layout,plan.layout);assert.equal(P.packItems(n).find(x=>x.id===salve.id).charges,1);
 assert.deepEqual(G.current(readSave(saveText(out.archive))).backpack,n.backpack);
 const old=G.clone(s);delete old.backpack;assert.equal(crossingGearSelection(old).used,3);
});
