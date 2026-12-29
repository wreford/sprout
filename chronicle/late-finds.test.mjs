// Gear found by going back to a world Atlas has already crossed from.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {packItems,packLoot,stashItems,chronoGems,packTravelPlan,GEAR} from './atlas-pack.js';
import {lateFinds} from './pack-carry.js';
import {beginSaga,advanceSaga,openSagaChapter,restartParallelSaga} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
import {makeCampaignBackup,prepareCampaignBackup} from './campaign-backup.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const book=seed=>G.newArchive(seed,true,{id:'random',victory:'sandbox'});
const go=(a,...orders)=>{for(const o of orders){const s=G.current(a),r=G.transition(E,s,G.campaignMap(s),typeof o==='function'?o(s):o);assert.equal(r.error,'');a=G.commit(a,r.state)}return a};
const jump=(a,choice)=>{const r=advanceSaga(G,E,a,choice);assert.equal(r.error,'');return r.archive};
const open=(a,id)=>{const r=openSagaChapter(G,a,id);assert.equal(r.error,'');return r.archive};
const restart=a=>{const r=restartParallelSaga(G,a,book(77),{duration:'short'});assert.equal(r.error,'');return r.archive};
const owned=s=>[...packItems(s),...stashItems(s)],ids=s=>owned(s).map(x=>x.id),edit=(a,f)=>{const s=G.clone(G.current(a));f(s);return G.commit(a,G.freeze(s))};
const KINDS=['caravan','archive','workshop','observatory'];
function won(a,gates=2){return edit(a,s=>{
 const tile=G.originTile(s),sites=G.campaignMap(s).filter(t=>t.site).slice(0,4).map(t=>t.i);s.landing=false;
 s.cities=['One','Two','Three','Four'].map((name,i)=>({id:9001+i,name,tile:tile+i,buildings:i?[]:['archive','celestial'],pop:1,food:0,production:0,project:'scout'}));
 s.nextId=9100;s.techs=G.TECHS.map(t=>t.id);s.expeditions=G.DIMENSIONS.slice(0,gates).map((d,j)=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:20+j}));
 for(const r of s.rivals){r.treaty=true;r.war=false}s.domesticTrade={from:'One',to:'Two'};s.maritimeTrade={from:'One',to:'Two'};s.turn=60;
 // Four ruins seen, none decided yet.
 s.sites=sites;s.fieldFinds=sites.map((t,i)=>({key:'ruin:'+t,kind:KINDS[i],tile:t,turn:50+i}));assert.equal(sites.length,4)
})}
const decide=i=>s=>({type:'opening-find',key:s.fieldFinds[i].key,choice:0,loot:'keep'}),idOf=(s,i)=>'loot:'+s.seed+':field:'+s.fieldFinds[i].key;
const crossed=()=>{const a=jump(won(beginSaga(G,book(41),{parallel:true,duration:'short'}).archive));return {a,later:G.current(a)}};
test('a find decided after the crossing reaches the sanctuary with the next journey, by every road',()=>{
 const {a,later}=crossed(),back=go(open(a,'stranded'),decide(3)),id=idOf(G.current(back),3),find=packLoot(G.current(back)).find(x=>x.id===id);assert(find);
 for(const from of [back,open(back,'first-gate'),readSave(saveText(back)),prepareCampaignBackup(makeCampaignBackup(back)).archive]){
  const n=G.current(restart(from)),{gemAward,...item}=find;
  assert.deepEqual(stashItems(n).find(x=>x.id===id),item);assert.deepEqual(ids(n).filter(x=>x!==id),ids(later));
  assert.equal(chronoGems(n),chronoGems(later)+Number(!!gemAward));assert.deepEqual(packItems(n),packItems(later))
 }
});
test('it also comes with the next real jump, once, with the charges it has left',()=>{
 let {a}=crossed();a=go(open(a,'stranded'),decide(3),s=>({type:'gear-take',key:idOf(s,3)}));
 a=edit(a,s=>{const h=s.units.find(u=>u.type==='traveler');h.mp=3;s.explored=[h.tile]});
 const id=idOf(G.current(a),3),full=packItems(G.current(a)).find(x=>x.id===id);assert.equal(full.type,'lens');
 a=go(a,{type:'gear-use',key:id});assert.equal(packItems(G.current(a)).find(x=>x.id===id).charges,full.charges-1);
 a=jump(won(open(a,'first-gate'),6));let s=G.current(a);assert.equal(a.saga.active,'roads');
 assert.equal(owned(s).filter(x=>x.id===id).length,1);assert.equal(owned(s).find(x=>x.id===id).charges,full.charges-1);assert.match(s.log[0].text,/1 later find from an earlier world/);
 // Handed on: not again, not after a save, and not when it is played again from a fork.
 const count=ids(s).length,gems=chronoGems(s);
 for(const from of [a,readSave(saveText(a)),open(a,'stranded'),G.fork(open(a,'stranded'),0,0)]){assert.deepEqual(lateFinds(G,from).items,[]);const n=G.current(restart(from));assert.equal(new Set(ids(n)).size,count);assert.equal(ids(n).length,count);assert.equal(chronoGems(n),gems)}
 // A second find there is still a new one.
 const more=go(open(a,'stranded'),decide(0));assert.equal(lateFinds(G,more).items.length,1)
});
test('gear handed on at the crossing never returns full from the old world',()=>{
 let {a}=crossed();const first=packItems(G.current(a)).map(x=>x.id);
 a=edit(a,s=>{s.backpack={...s.backpack,items:[],stash:[],layout:{}}});
 a=open(a,'stranded');assert(first.every(id=>ids(G.current(a)).includes(id)));assert.deepEqual(lateFinds(G,a).items,[]);assert.equal(ids(G.current(restart(a))).length,0)
});
test('a fork from before the crossing is another history and adds nothing',()=>{
 let a=beginSaga(G,book(41),{parallel:true,duration:'short'}).archive;a=won(a);a=G.commit(a,G.current(a),true);
 a=go(a,decide(0));a=open(jump(a),'stranded');
 const fork=go(G.fork(a,0,1),decide(3));assert(packLoot(G.current(fork)).some(x=>x.id===idOf(G.current(fork),3)));assert.deepEqual(lateFinds(G,fork).items,[]);
 assert.equal(lateFinds(G,go(a,decide(3))).items.length,1)
});
test('gems: only new ones come along, and one already handed on cannot pay for a second enhancement',()=>{
 let {a,later}=crossed();const had=chronoGems(later);assert(had>0);
 a=go(open(a,'stranded'),decide(3),s=>({type:'gear-take',key:idOf(s,3)}));const s=G.current(a),id=idOf(s,3),gained=chronoGems(s)+packLoot(s).filter(x=>x.gemAward).length-had;assert([0,1].includes(gained));
 assert.equal(lateFinds(G,a).gems,gained);
 // The old world still shows the gems it handed on. Spend them on the new find.
 a=go(a,q=>({type:'gear-discard',key:packItems(q).find(x=>x.type==='pulse').id}),q=>({type:'gear-take',key:packLoot(q).find(x=>x.gemAward).id}));
 assert.equal(lateFinds(G,a).gems,gained);let b=go(a,q=>({type:'gear-socket',key:id,socket:'charged'}));
 if(!gained){const [item]=lateFinds(G,b).items;assert.equal(item.socket,undefined);assert.equal(item.charges,packItems(G.current(a)).find(x=>x.id===id).charges);assert.equal(lateFinds(G,b).gems,0)}
 else{const [item]=lateFinds(G,b).items;assert.equal(item.socket,'charged');assert.equal(lateFinds(G,b).gems,0)}
 b=edit(b,q=>{q.backpack={...q.backpack,gems:0}});const [last]=lateFinds(G,b).items;assert.equal(last.socket,undefined);assert(last.charges<=GEAR.lens.max+Number(last.affix==='charged'));
});
test('a crossing from an older save has no receipt, so nothing is guessed',()=>{
 let {a,later}=crossed();const {packReceipt,...old}=a.saga.completed.stranded;assert(packReceipt.ids.length);a={...a,saga:{...a.saga,completed:{stranded:old}}};
 a=go(open(a,'stranded'),decide(3));assert.deepEqual(ids(G.current(restart(a))),ids(later));
});
