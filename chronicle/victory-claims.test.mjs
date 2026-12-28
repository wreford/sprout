import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {settleClaims,claimedVictory} from './victory-claims.js';import {turnHeadline} from './headline.js';import {watchStart,watchStep} from './watch-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const made=(o={})=>G.clone(G.newLanding(824201,{id:'random',size:'compact',pace:'marathon',...o}));
test('the guard is for a full Marathon; scenarios, Standard, Sandbox and free play keep their own endings',()=>{
 assert.deepEqual(G.victoryRule(E,made()),{opens:120,hold:30,tech:{id:'electricity',name:'Electricity'},grace:0});assert.equal(G.victoryRule(E,made({turnLimit:80})).opens,80);assert.equal(G.victoryRule(E,made({size:'grand'})).opens,120);for(const o of [{},{turnLimit:80},{pace:'standard'},{victory:'heritage'},{id:'river'}])assert.equal(G.victoryRule(E,made(o))?.opens||0,G.campaignVictoryEarliest(made(o)),'one date in both places');
 for(const o of [{pace:'standard'},{victory:'sandbox'},{victory:'conquest'},{victory:'heritage'},{id:'gateway'},{id:'river'},{id:'industry'}])assert.equal(G.victoryRule(E,made(o)),null,JSON.stringify(o));
 const s=made();s.campaign.freeplay=true;assert.equal(G.victoryRule(E,s),null);const old=made();delete old.scenario;assert(G.victoryRule(E,old),'a Marathon saved before scenarios');delete old.campaign;assert.equal(G.victoryRule(E,old),null);
});
const F={heritage:[false,false,false,false,true],both:[false,true,false,false,true],gate:[false,false,false,true,false],none:[false,false,false,false,false]};
const table=(...rows)=>rows.map(([by,flags,prestige,ready=true])=>({by,flags,prestige,ready}));
function at(turn,rows,claims){const s=made();s.turn=turn;if(claims)s.campaign.claims=claims;const news=settleClaims(E,s,table(...rows));return {s,news,claims:s.campaign.claims}}
test('no claim before the opening turn or without Electricity, for a rival and for the player alike',()=>{
 for(const by of [0,1]){
  assert.equal(at(119,[[by,F.heritage,500]]).claims,undefined);assert.equal(at(300,[[by,F.heritage,500,false]]).claims,undefined);assert.equal(at(300,[[by,F.none,500]]).claims,undefined);
  const q=at(120,[[by,F.heritage,500]]);assert.deepEqual(q.claims,{heritage:{by,since:120}});assert.equal(claimedVictory(E,q.s),null);q.s.turn=149;assert.equal(claimedVictory(E,q.s),null);q.s.turn=150;assert.deepEqual(claimedVictory(E,q.s),{path:'heritage',index:4,by});
 }
});
test('the most prestigious holds the claim; passing them restarts the count; a tie moves nothing',()=>{
 const held={heritage:{by:1,since:120}},name=made().rivals[0].name;
 assert.deepEqual(at(140,[[0,F.heritage,500],[1,F.heritage,500]],held).claims,held);
 const over=at(140,[[0,F.heritage,501],[1,F.heritage,500]],held);assert.deepEqual(over.claims,{heritage:{by:0,since:140}});assert.deepEqual(over.news,['You claim Heritage. Hold it until turn 170 to win.']);
 const lost=at(150,[[0,F.heritage,501],[1,F.both,520]],{heritage:{by:0,since:140}});assert.deepEqual(lost.news,['Your Heritage claim is lost: '+name+' passed your prestige.','Victory claim · '+name+': Celestial and Heritage. It wins on turn 180 unless overtaken.']);
 const gone=at(141,[[1,F.none,500]],held);assert.equal(gone.claims,undefined);assert.match(gone.news[0],/Heritage claim has lapsed/);
 assert.match(at(145,[[1,F.heritage,500]],held).news[0],/^5 turns left · /);assert.deepEqual(at(146,[[1,F.heritage,500]],held).news,[]);
 assert.deepEqual(at(150,[[0,F.gate,10],[1,F.heritage,900]],{gateway:{by:0,since:120},heritage:{by:1,since:120}}).s.campaign.claims.gateway,{by:0,since:120});const tie=at(150,[[0,F.gate,10],[1,F.heritage,900]],{gateway:{by:0,since:120},heritage:{by:1,since:120}});assert.equal(claimedVictory(E,tie.s).by,0);
});
test('goals met early are explained once, and the opening is announced ahead of time',()=>{
 const a=at(60,[[0,F.both,300]]);assert.deepEqual(a.news,['Your Celestial and Heritage goals are met. Peaceful victories open on turn 120.']);a.s.turn=61;assert.deepEqual(settleClaims(E,a.s,table([0,F.both,300])),[]);
 assert.match(at(90,[[1,F.heritage,300],[2,F.heritage,310]]).news[0],/open in 30 turns\. Closest rival: /);assert.deepEqual(at(90,[[1,F.none,300]]).news,[]);
});
test('a claim is news worth stopping for, above a discovery',()=>{
 const s=made();s.turn=119;const q=G.clone(s);q.turn=120;q.techs.push('sailing');q.log=[{turn:120,text:'Victory claim · Egypt: Heritage. It wins on turn 150 unless overtaken.'},...q.log];assert.equal(turnHeadline(s,q).kind,'threat');
});
test('a whole Compact Marathon runs past turn 120 for a player who does little, then a rival has to hold its claim',()=>{
 let s=G.newLanding(5,{id:'random',size:'compact',pace:'marathon'});const map=G.campaignMap(s);s=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state;let claimed=null;
 while(!s.victory&&s.turn<200){if(!s.cities[0].project){const q=G.transition(E,s,map,{type:'project',city:s.cities[0].id,project:'warrior'});if(!q.error)s=q.state}s=G.transition(E,s,map,{type:'turn'}).state;if(!claimed&&s.campaign.claims)claimed=s;if(s.turn<120)assert(!s.campaign.claims&&!s.rivals.some(r=>r.victory))}
 assert(claimed);assert(claimed.turn>=120);assert(s.turn>=claimed.turn+30);assert.equal(s.victory,'A rival claims the era');const end=G.endingFacts(s);assert.equal(end.rival,s.rivals.find(r=>r.victory).name);assert(['Celestial','Heritage'].includes(end.path));
 const card=G.campaignProgress(E,claimed,map).find(p=>p.claim);assert.equal(card.claim.wins,claimed.turn+30);assert(card.goals.some(g=>g.label==='Campaign turn'&&g.done));assert(!card.complete);
 const on=G.transition(E,s,map,{type:'continue-campaign'}).state;assert.equal(on.campaign.claims,undefined);assert.equal(G.transition(E,on,map,{type:'turn'}).state.victory,'');
});
test('conquest is never held back, and an old running Marathon is guarded without losing anything',()=>{
 const s=made(),map=G.campaignMap(s);s.turn=20;s.rivals.forEach(r=>r.defeated=true);assert.equal(G.campaignOutcome(E,s,map),'Conquest victory');
 const {state,map:m}=watchStart(E,824201,{scenario:{id:'random',size:'compact',pace:'marathon'}}),old=G.clone(state);old.turn=38;const r=old.rivals[0];r.victory=true;r.techs=['irrigation','masonry','writing','sailing','pottery'];
 const next=G.transition(E,G.freeze(old),m,{type:'turn'}).state;assert.equal(next.victory,'');assert.equal(next.rivals[0].victory,false);assert.equal(next.turn,39);assert.equal(next.gold>=0,true);
});
test('a rival’s claim also waits out the promised grace; the player’s does not',()=>{
 const s=made({difficulty:'easy',turnLimit:80});assert.equal(s.campaign.turnLimit,320);assert.equal(s.campaign.rivalGrace,120);s.turn=80;
 for(const by of [0,1]){const q=G.clone(s),news=settleClaims(E,q,table([by,F.heritage,500])),wins=by?120:100;assert.match(news[0],new RegExp('turn '+wins+'\\b'));q.turn=wins-1;assert.equal(claimedVictory(E,q),null);assert.deepEqual(by?settleClaims(E,Object.assign(G.clone(q),{turn:115}),table([by,F.heritage,500])).map(t=>t.slice(0,14)):[],by?['5 turns left ·']:[]);q.turn=wins;assert.equal(claimedVictory(E,q).by,by)}
 const story=watchStart(E,5,{scenario:{id:'random',size:'compact',pace:'marathon'},story:true}).state;assert.equal(G.victoryRule(E,story).grace,story.campaign.rivalGrace);
});
