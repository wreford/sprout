import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {beginSaga,sagaProgress,sagaRetreatStatus,advanceSaga,openSagaChapter,restartParallelSaga} from './saga-engine.js';
import {atlasJourneyAction} from './atlas-journey.js';
import {mysteryHtml,mysteryProgress} from './gate-mystery.js';
import {impossibleAtlasModel,impossibleAtlasHtml} from './impossible-atlas.js';
import {readSave,saveText} from './world-saves.js';
const engine=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const start=seed=>G.newArchive(seed,true,{id:'gateway',size:'compact',rivals:1,pace:'standard',victory:'sandbox',culture:true,parallel:'continuity'});
function order(a,action){
 const s=G.current(a),r=G.transition(engine,s,G.campaignMap(s),action);
 assert.equal(r.error,'');return G.commit(a,r.state,action.type==='turn')
}
function settle(a){const s=G.current(a);return order(a,{type:'settle',unit:s.units.find(u=>u.type==='settler').id})}
function awaken(a,tile){
 for(let n=0;n<9&&!G.current(a).attunedGates?.includes(tile);n++){
  const s=G.current(a),step=atlasJourneyAction(engine,s,G.campaignMap(s),tile);
  a=order(a,['move','attune-gate'].includes(step?.type)?step:{type:'turn'})
 }
 assert(G.current(a).attunedGates.includes(tile));return a
}
const inspect=a=>impossibleAtlasModel(a);

test('actual sight, awakening, expedition, retreat, save and revisit are the only route and world records',()=>{
 let a=settle(beginSaga(G,start(824201),{parallel:true,duration:'micro',profile:3}).archive),s=G.current(a),map=G.campaignMap(s),first=inspect(a);
 assert.equal(first.earths.length,1);
 assert.equal(first.portals.length,0);
 assert.equal(first.dormant.length,G.knownGates(s,map).length);
 assert(first.dormant.length>0&&map.filter(t=>t.site).length>first.dormant.length);
 let html=impossibleAtlasHtml(a);
 assert(!G.DIMENSIONS.some(w=>html.includes(w.name)));
 for(const t of map.filter(t=>t.site&&!s.explored.includes(t.i)))assert(!html.includes('data-id="'+t.i+'"'));
 assert.doesNotMatch(html,/data-do="saga-open"/);assert.doesNotMatch(html,/data-do="saga-travel"/);
 const tile=first.dormant[0].tile;
 a=awaken(a,tile);s=G.current(a);const actual=G.dimensionFor(s,tile),second=inspect(a);
 assert.equal(second.portals.length,1);assert.equal(second.portals[0].world.id,actual.id);assert.equal(second.portals[0].status,'Awakened');
 assert.equal(second.explored,0);assert(!second.dormant.some(g=>g.tile===tile));
 assert(existsSync(new URL('art/'+G.dimensionImage(actual).file,import.meta.url)));
 for(let n=0;n<5&&!G.expeditionOptions(s,G.campaignMap(s)).some(g=>g.tile===tile);n++){a=order(a,{type:'turn'});s=G.current(a)}
 assert(G.expeditionOptions(s,G.campaignMap(s)).some(g=>g.tile===tile));
 assert.match(impossibleAtlasHtml(a),new RegExp('data-do="expedition-open" data-id="'+tile+'"'));
 const quote=G.expeditionChoice(engine,s,actual,0,tile);assert(quote.affordable&&!quote.requiresCity);
 a=order(a,{type:'expedition',tile,choice:0});s=G.current(a);
 const explored=inspect(a),before=JSON.stringify(a);
 assert.equal(explored.explored,1);assert.equal(explored.portals[0].status,'Explored');
 assert.equal(explored.portals[0].refs[0].record.artifact,quote.artifact);
 html=mysteryHtml(a);assert(html.includes(quote.artifact));assert(!html.includes('data-do="expedition-open" data-id="'+tile+'"'));
 assert.equal(JSON.stringify(a),before);assert.equal(mysteryProgress(a).count,0,'clue must wait for actual banked achievement');
 for(let n=0;n<8&&!sagaRetreatStatus(G,a).voluntary&&!sagaProgress(G,a).complete;n++)a=order(a,{type:'turn'});
 assert(sagaRetreatStatus(G,a).allowed||sagaProgress(G,a).complete);
 const old=G.current(a),cross=advanceSaga(G,engine,a,{jump:'shelter',duration:'micro',evacuate:!sagaProgress(G,a).complete});
 assert.equal(cross.error,'');a=readSave(saveText(cross.archive));const next=inspect(a);
 assert.equal(next.earths.length,2);assert.equal(next.earths.find(x=>x.current).chapter,'first-gate');
 assert.equal(next.portals.find(q=>q.world.id===actual.id).refs[0].chapter,'stranded');
 assert.equal(next.portals.find(q=>q.world.id===actual.id).status,'Explored');
 assert(mysteryProgress(a).found.some(q=>q.chapter==='stranded'&&q.kind==='world'));
 html=mysteryHtml(a);assert.match(html,/data-do="saga-open" data-key="stranded"/);assert(html.includes(quote.artifact));
 const opened=openSagaChapter(G,a,'stranded');assert.equal(opened.error,'');assert.deepEqual(G.current(opened.archive),old);
 assert.equal(inspect(opened.archive).earths.find(x=>x.current).chapter,'stranded');
 assert.match(mysteryHtml(opened.archive),/data-do="saga-open" data-key="first-gate"/);
 const fresh=restartParallelSaga(G,a,start(824202),{duration:'micro'});assert.equal(fresh.error,'');
 const past=inspect(readSave(saveText(fresh.archive))),memory=past.portals.find(q=>q.world.id===actual.id);
 assert(memory?.banked);assert.equal(memory.status,'Remembered');assert.equal(memory.refs.length,0);
 assert.equal(past.earths.length,1);assert.match(impossibleAtlasHtml(fresh.archive),/do not open a playable map/);
 assert.doesNotMatch(impossibleAtlasHtml(fresh.archive),/data-do="saga-open"/);
});
test('legacy memory-only archives show only real recorded world IDs, no fabricated destinations or clickable maps',()=>{
 const a={legacyProfile:{version:1,receipts:{'earth:7|stranded':['world:eloi','world:eloi','world:made-up','city:42']},mastery:{version:1,unlocked:[]}}};
 const q=inspect(a);assert.equal(q.earths.length,0);assert.equal(q.portals.length,1);assert.equal(q.explored,1);assert.equal(q.dormant.length,0);
 const html=mysteryHtml(a);assert.match(html,/Gardens of 802,701/);assert.doesNotMatch(html,/made-up|data-do="saga-open"|data-do="expedition-open"|data-do="locate-gate"/);
});
