import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {endTurn} from './turn-flow.js';import {saveText,readSave} from './world-saves.js';import {atlasMoments} from './atlas-scenes.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
// A Marathon on turn 39 whose rival meets the Heritage goal as the turn ends.
function ended(size,seed){
 let s=G.newLanding(seed,{id:'random',size,pace:'marathon'});const map=G.campaignMap(s);s=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state;
 const c=G.clone(s);c.rivals[0].cities.push(...[41,42].map((id,i)=>({...G.clone(c.rivals[0].cities[0]),id:9000+id,name:'Town '+i,tile:c.rivals[1+i].cities[0].tile})));c.rivals.splice(1,2);
 c.rivals[0].cities[0].buildings=['gardens','canal','greatlibrary','aqueduct'];c.rivals[0].cities.forEach(q=>q.pop=9);c.rivals[0].techs=['irrigation','masonry','writing','sailing','pottery','currency'];c.turn=39;c.gold=157;
 // Before v0.74 this turn ended the game. That is the save an owner still has.
 const s40=G.clone(G.transition(E,G.freeze(c),map,{type:'turn'}).state);assert.equal(s40.victory,'');s40.rivals[0].victory=true;s40.victory='A rival claims the era';return {s:G.freeze(s40),map}
}
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error||'','');return r.state};
test('a turn-40 save ended by a rival plays on with everything kept, and the result stays on record',()=>{
 const {s,map}=ended('compact',3);assert.equal(s.turn,40);assert.equal(s.victory,'A rival claims the era');assert(s.cities.length);assert(G.canContinueCampaign(s));
 // Exactly what an older version stored: no extra fields are needed to go on.
 let book=readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[s]}]}));const old=G.current(book),t=go(old,map,{type:'continue-campaign'});
 const {victory,campaign,log,score,...kept}=t,{victory:v0,campaign:c0,log:l0,score:s0,...was}=old;assert.deepEqual(kept,was);assert.equal(victory,'');assert.deepEqual(log.slice(1),l0.slice(0,log.length-1));
 assert.equal(campaign.achieved,'A rival claims the era');assert.equal(campaign.turnLimit,c0.turnLimit);assert.deepEqual(campaign.result,{text:'A rival claims the era',turn:40,kind:'rival',rival:s.rivals[0].name,path:'Heritage'});
 book=G.commit(book,t);const out=endTurn(E,t,map,null);assert.equal(out.error,'');assert.equal(out.state.turn,41);assert.equal(out.state.victory,'');assert.equal(out.state.cities.length,s.cities.length);book=G.commit(book,out.state);
 let again=G.current(readSave(saveText(book)));assert.equal(again.turn,41);assert.deepEqual(again.campaign,campaign);for(let i=0;i<4;i++)again=endTurn(E,again,map,null).state;assert.equal(again.turn,45);assert.equal(again.victory,'','the rival’s goal does not end it twice');
 assert.equal(G.transition(E,again,map,{type:'continue-campaign'}).error,'A surviving civilization can continue; rewind after military defeat');
 const fork=G.current(G.fork(book,0,0));assert.equal(fork.turn,40);assert.deepEqual(fork.campaign,campaign,'a branch from that turn keeps the result too');assert(!atlasMoments(t).includes('legacy'));
});
test('the time limit can be played past; losing every city cannot',()=>{
 const {s,map}=ended('compact',3),late=G.clone(s);late.rivals.forEach(r=>{r.victory=false;r.score=90});late.turn=480;
 assert.equal(G.endingText(G.endingFacts(late)),'Time ran out on turn 480. '+late.rivals[0].name+' had the highest prestige, 90.');assert.equal(go(late,map,{type:'continue-campaign'}).victory,'');
 for(const over of [{victory:'Defeat · Mali captures the capital'},{cities:[]}]){const x=G.freeze({...G.clone(s),...over});assert(!G.canContinueCampaign(x));assert.match(G.transition(E,x,map,{type:'continue-campaign'}).error,/rewind after military defeat/)}
});
test('the ending names only what the save shows',()=>{
 const {s}=ended('compact',3),q=G.clone(s);assert.equal(G.endingText(G.endingFacts(q)),q.rivals[0].name+' reached the Heritage goal on turn 40.');
 q.rivals[0].cities[0].buildings=['celestial'];assert.equal(G.endingFacts(q).path,'Celestial');q.rivals[0].cities[0].buildings=[];assert.match(G.endingText(G.endingFacts(q)),/does not record which one/);
 q.rivals[0].victory=false;assert.match(G.endingText(G.endingFacts(q)),/does not record which rival/);assert.equal(G.endingText(G.endingFacts({...q,victory:'Heritage victory'})),'');
});
test('a version-one game played on stays in free play, with its result, after the extended campaign',()=>{
 const {s,map}=ended('compact',3),old=G.clone(s);old.campaign={version:1,turnLimit:100};let t=go(old,map,{type:'continue-campaign'});const {result,achieved,resultTurn}=t.campaign;assert(result);
 t=go(t,map,{type:'extend-campaign'});assert.deepEqual({...t.campaign},{version:2,turnLimit:120,freeplay:true,achieved,resultTurn,result});
 const q=G.clone(t);q.rivals[0].victory=true;q.turn=130;assert.equal(G.campaignOutcome(E,q,map),'');assert.equal(endTurn(E,t,map,null).state.victory,'');
 const plain=G.clone(s);plain.victory='';plain.campaign={version:1,turnLimit:100};assert.deepEqual(go(plain,map,{type:'extend-campaign'}).campaign,{version:2,turnLimit:120});
});
