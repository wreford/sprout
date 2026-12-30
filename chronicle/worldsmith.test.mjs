import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import * as P from './atlas-pack.js';
import {backpackHtml,socketMenuHtml,sanctuaryHtml} from './atlas-pack-view.js';
import {createEngine} from './engine.js';
import {beginSaga,advanceSaga,openSagaChapter,restartParallelSaga,sagaProgress,worldsmithProgress} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const make=(options={})=>G.newArchive(824201,true,{id:'random',size:'compact',rivals:2,victory:'sandbox',...options});
const advance=(a,choice={})=>{const r=advanceSaga(G,E,a,choice);assert.equal(r.error,'');return r.archive};
const go=(s,a)=>{const r=G.transition(E,G.freeze(s),G.campaignMap(s),a);assert.equal(r.error,'');return G.clone(r.state)};
const fail=(s,a)=>{const before=JSON.stringify(s),r=G.transition(E,G.freeze(s),G.campaignMap(s),a);assert(r.error);assert.equal(r.state,s);assert.equal(JSON.stringify(s),before);return r.error};
function solved(a){
 const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;s.cities=Array.from({length:4},(_,i)=>({id:1200+i,name:'City '+i,tile,buildings:i===0?['archive','celestial']:[]}));
 s.techs=G.ALL_TECHS.map(t=>t.id);s.expeditions=G.DIMENSIONS.slice(0,6).map((w,i)=>({world:w.id,choice:0,artifact:w.choices[0].artifact,turn:20+i}));s.turn=30;s.domesticTrade={from:'City 0',to:'City 1'};s.maritimeTrade={from:'City 0',to:'City 1'};s.rivals.forEach(r=>{r.treaty=true;r.war=false;r.defeated=false});
 const out=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,out).complete);return out;
}
function earned(){
 const a=beginSaga(G,make({worldsmith:1})).archive,b=advance(solved(a)),c=advance(solved(b));
 return {a,b,c};
}
test('two separate successful chapter crossings earn one permanent trophy, reopening cannot repeat',()=>{
 const {a,b,c}=earned();assert.equal(worldsmithProgress(b.saga.completed),1);assert(!P.canReforge(G.current(b)));assert.equal(worldsmithProgress(c.saga.completed),2);assert(P.canReforge(G.current(c)));
 assert.equal(b.saga.completed.stranded.worldsmithCompletion,1);assert.equal(c.saga.completed['first-gate'].worldsmithCompletion,1);
 assert.match(sanctuaryHtml(G.current(b),{worldsmithProgress:1}),/Worldsmith.*?1\/2/);assert.match(sanctuaryHtml(G.current(c)),/trophy-worldsmith-v183.webp/);
 const old=openSagaChapter(G,c,'stranded').archive,repeat=advance(old);assert.equal(worldsmithProgress(repeat.saga.completed),2);assert(!P.canReforge(G.current(old)));assert.deepEqual(G.current(repeat),G.current(openSagaChapter(G,c,'first-gate').archive));
 const restored=readSave(saveText(c,10000));assert.deepEqual(G.current(restored),G.current(c));assert.deepEqual(restored.saga.completed,c.saga.completed);const restarted=restartParallelSaga(G,{...c,saga:{...c.saga,parallel:true}},make({worldsmith:1}));assert.equal(restarted.error,'');assert(P.canReforge(G.current(restarted.archive)));assert.equal(P.sanctuaryOf(G.current(restarted.archive)).trophies.filter(k=>k==='worldsmith').length,1);
 assert(!P.canReforge(G.current(a)));
});
test('untagged old completion and voluntary/emergency retreat do not earn new successful receipts',()=>{
 const a=beginSaga(G,make()).archive,b=advance(solved(a),{worldsmith:1});assert.equal(worldsmithProgress(b.saga.completed),0);assert.equal(G.current(b).worldsmith,1);
 const c=advance(solved(b));assert.equal(worldsmithProgress(c.saga.completed),1);assert(!P.canReforge(G.current(c)));
 let d=beginSaga(G,make({worldsmith:1}),{parallel:true}).archive,s=G.clone(G.current(d));s.landing=false;s.turn=6;s.cities=[{id:1,tile:G.originTile(s),name:'First',buildings:[]}];d=G.commit(d,G.freeze(s));const e=advance(d,{evacuate:true});assert(e.saga.completed.stranded.lost);assert.equal(worldsmithProgress(e.saga.completed),0);
 const dead=G.clone(G.current(d));dead.units=dead.units.filter(u=>u.type!=='traveler');dead.victory='Defeat';const escaped=advance(G.commit(d,G.freeze(dead)),{evacuate:true});assert(escaped.saga.completed.stranded.lost);assert.equal(worldsmithProgress(escaped.saga.completed),0);
 assert.equal(worldsmithProgress({stranded:{worldsmithCompletion:1,lost:true},fake:{worldsmithCompletion:1},'first-gate':{worldsmithCompletion:1}}),1);
});
const item={id:'main',type:'forge',charges:1,rarity:'Rare',source:'Workshop',socket:'compact'};
function packFixture(x=item,extras=[],gems=5,unlock=true){
 const s=G.clone(G.current(make({worldsmith:1})));s.backpack={version:1,items:[x,...extras],stash:[],claimed:[],gems,...(unlock?{sanctuary:{facilities:[],trophies:['worldsmith']}}:{})};return s;
}
test('charge, fit and native affix changes are exact and no Time swap refills',()=>{
 let s=packFixture({...item,affix:'potent'});assert.deepEqual(P.socketOptions(s,item.id).map(x=>x.key),['charged']);
 const o=P.socketPreviewOptions(s,item.id)[0];assert.deepEqual(o.facts.charges,[1,1]);assert.deepEqual(o.facts.max,[2,3]);assert.deepEqual(o.facts.spaces,[1,2]);assert.equal(o.item.affix,'potent');
 const html=socketMenuHtml(s,item.id);assert.match(html,/Reforge Artificer/);assert.match(html,/Charges 1\/2 → 1\/3/);assert.match(html,/Item spaces 1 → 2/);assert.match(html,/no refund or charge refill/);
 const n=go(s,{type:'gear-socket',key:item.id,socket:'charged'});assert.deepEqual(P.packItems(n)[0],o.item);assert.deepEqual(P.packLayout(n),o.layout);assert.equal(P.chronoGems(n),4);
 const m=go(n,{type:'gear-socket',key:item.id,socket:'compact'});assert.equal(P.packItems(m)[0].charges,1);assert.equal(P.chronoGems(m),3);
 const full=packFixture({...item,affix:'potent',socket:'charged',charges:3});const small=go(full,{type:'gear-socket',key:item.id,socket:'compact'});assert.equal(P.packItems(small)[0].charges,2);
 const again=go(small,{type:'gear-socket',key:item.id,socket:'charged'});assert.equal(P.packItems(again)[0].charges,2);assert.equal(P.chronoGems(again),3);
 assert(!socketMenuHtml(n,item.id,{craftAllowed:false}));assert.match(backpackHtml(G,n,{selected:item.id,craftAllowed:false}),/Reforge in your latest jump/);
});
test('full board denies Fold→larger, no gem/identity loss; locked or poor cannot reforge; first enhancement keeps normal refill',()=>{
 const a={id:'ward',type:'ward',charges:1},b={id:'pulse',type:'pulse',charges:2},s=packFixture(item,[a,b]);assert.equal(P.slotsUsed(P.packItems(s)),6);assert.equal(P.socketPreviewOptions(s,item.id).length,0);assert.match(fail(s,{type:'gear-socket',key:item.id,socket:'charged'}),/No room/);
 assert.match(backpackHtml(G,s,{selected:item.id}),/Store another item first/);
 for(const n of [packFixture(item,[],0),packFixture(item,[],5,false)])fail(n,{type:'gear-socket',key:item.id,socket:'charged'});
 const unlocked=packFixture({...item,socket:undefined});assert.match(socketMenuHtml(unlocked,item.id),/One socket; replace it later for one gem/);assert.doesNotMatch(socketMenuHtml(unlocked,item.id),/permanent socket/);
 const old=packFixture({...item,socket:undefined},[],5,false);delete old.worldsmith;assert.match(socketMenuHtml(old,item.id),/one permanent socket/);const initial=go(old,{type:'gear-socket',key:item.id,socket:'charged'});assert.equal(P.packItems(initial)[0].charges,2);assert.equal(P.gearStats(P.packItems(initial)[0]).max,3);fail(initial,{type:'gear-socket',key:item.id,socket:'compact'});
});
