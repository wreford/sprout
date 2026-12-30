import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createEngine} from './engine.js';
import * as G from './game-model.js?v=99-harvest';import {goldOptions,goldReminder} from './turn-review.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(modern=false){
 const l=G.newLanding(824199,{id:'sandbox',rivals:1,...(modern?{relicRecharge:1}:{})}),map=G.campaignMap(l),out=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(out.error,'');
 const s=G.clone(out.state);s.techs.push('electricity');s.gold=500;s.campaign={version:2,freeplay:true};s.rivals.forEach(r=>{r.defeated=true;r.cities=[];r.units=[]});s.cities[0].project=null;
 return {state:G.freeze({...s,traveler:{...s.traveler,charge:0}}),map}
}
const go=(s,map,a)=>{const x=G.transition(E,s,map,a);assert.equal(x.error,'');return x.state};
test('fresh battery cannot be bought and turned into science repeatedly, exact five-turn re-use',()=>{
 const {state,map}=fixture(true);assert.equal(state.relicRecharge,1);
 const q=G.relicRechargeQuote(state),treasury=goldOptions(E,state,map).find(x=>x.kind==='recharge');assert(q.ready);assert.equal(q.cost,30);assert.equal(q.gain,2);assert.equal(treasury.cost,q.cost);assert.equal(treasury.gain,q.gain);
 const paid=go(state,map,{type:'recharge'});assert.equal(paid.gold,state.gold-30);assert.equal(paid.lastPaidRechargeTurn,state.turn);assert.equal(paid.traveler.charge,2);
 const used=go(paid,map,{type:'gadget',gadget:'archive'});assert.equal(used.traveler.charge,0);assert.equal(used.science,paid.science+G.relicGadgetEffects(E,paid).archive);
 const denied=G.transition(E,used,map,{type:'recharge',policy:1});assert.match(denied.error,new RegExp('turn '+(state.turn+5)));assert.equal(denied.state,used);
 assert(!goldOptions(E,used,map).some(x=>x.kind==='recharge'));assert(!goldReminder(E,used,map)?.options.some(x=>x.kind==='recharge'));
 let s=used;for(let i=1;i<=5;i++){s=go(s,map,{type:'turn'});assert.equal(s.turn,state.turn+i);assert.equal(s.lastPaidRechargeTurn,state.turn);const qr=G.relicRechargeQuote(s);assert.equal(qr.ready,i===5);if(i<5){const x=G.transition(E,s,map,{type:'recharge'});assert.equal(x.state,s);assert(x.error)}}
 const second=go(s,map,{type:'recharge'});assert.equal(second.gold,s.gold-30);assert.equal(second.lastPaidRechargeTurn,s.turn);assert.equal(second.traveler.charge,2)
});
test('first current paid action activates protection on old save while old unmarked history and fork remain intact',()=>{
 const {state,map}=fixture(false),raw=JSON.stringify(state),old=go(state,map,{type:'recharge'});assert.equal(old.gold,state.gold-20);assert.equal(old.relicRecharge,undefined);assert.equal(old.lastPaidRechargeTurn,undefined);assert.equal(old.log[0].text,'Electricity recharges the traveler relics.');
 const again=go(old,map,{type:'recharge'});assert.equal(again.gold,state.gold-40);assert.equal(again.traveler.charge,4);assert.equal(JSON.stringify(state),raw);
 const archive={version:1,active:0,branches:[{name:'Origin',history:[state,old]}]},fork=G.fork(archive,0,0),current=G.current(fork),modern=go(current,map,{type:'recharge',policy:1});
 assert.equal(modern.relicRecharge,1);assert.equal(modern.gold,state.gold-30);assert.equal(G.transition(E,modern,map,{type:'recharge'}).state,modern);assert.equal(JSON.stringify(G.current(archive)),JSON.stringify(old));
 const noFunds=G.freeze({...state,gold:29});const denied=G.transition(E,noFunds,map,{type:'recharge',policy:1});assert.equal(denied.state,noFunds);assert.equal(noFunds.relicRecharge,undefined);
});
test('earned gates restore charge during paid cooldown without resetting its date',()=>{
 const {state,map}=fixture(true),paid=go(state,map,{type:'recharge'}),used=go(paid,map,{type:'gadget',gadget:'archive'}),draft=G.clone(used),site=map.find(t=>t.site),hero=draft.units.find(u=>u.type==='traveler');
 hero.tile=site.i;hero.mp=1;draft.explored=[...new Set([...draft.explored,site.i])];const s=G.freeze(draft),q=go(s,map,{type:'attune-gate',tile:site.i,unit:hero.id});
 assert(q.traveler.charge>0);assert.equal(q.lastPaidRechargeTurn,paid.lastPaidRechargeTurn);assert.equal(q.gold,s.gold);assert.equal(G.relicRechargeQuote(q).waiting,true)
})
