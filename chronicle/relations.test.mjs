import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {moveRelations,relation,rivalTies,pairKey,WAR_REACH} from './relations.js';import {knownRelations,relationLine,relationsPanel} from './relations-view.js';import {watchStart,watchStep} from './watch-model.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const stance=(...a)=>E.runPolicy('rival-stance',a);
test('Sprout policy: temper, crowding, shared enemies and old wars decide the mood; the stance follows it',()=>{
 const mood=(...a)=>E.runPolicy('rival-mood',a);
 assert(mood('military','expansion',14,0,0,0)<mood('commerce','science',14,0,0,0));assert(mood('science','growth',4,0,0,0)<mood('science','growth',12,0,0,0));
 assert(mood('science','growth',12,1,0,0)>mood('science','growth',12,0,0,0));assert(mood('science','growth',12,0,2,0)<mood('science','growth',12,0,0,0));
 assert.equal(stance('peace',-40,1.4,0,0),1);assert.equal(stance('peace',-40,1.1,0,0),0,'an even match is no invitation');assert.equal(stance('peace',30,1,0,0),2);assert.equal(stance('peace',0,3,0,0),0);
 assert.equal(stance('war',-40,1.4,3,0),0);assert.equal(stance('war',-40,1.4,1,2),3);assert.equal(stance('war',-40,1.4,24,0),3);assert.equal(stance('pact',0,1,9,0),3);
});
// A small hand-made world of rivals, so each rule of the calendar shows by itself.
function table(n,over={}){return {turn:40,rivals:Array.from({length:n},(_,i)=>({name:'R'+i,focus:'science',cities:[{id:i,tile:i}],units:[],gold:0,science:0,...over})),relations:{pairs:{}}}}
const tools=(x={})=>({distance:()=>12,season:1,seen:()=>new Set([0,1,2,3,4,5,6,7,8,9,10,11]),might:()=>100,armed:()=>3,nature:()=>0,news(){},...x});
test('nothing happens between strangers, and first contact is not an event',()=>{
 const s=table(3);moveRelations(E,s,tools({seen:()=>new Set()}));assert.deepEqual(s.relations.pairs,{});
 const said=[];moveRelations(E,s,tools({news:(...a)=>said.push(a)}));assert.equal(Object.keys(s.relations.pairs).length,3);assert(!said.length);
});
test('twelve rivals ready for anything still make one change a turn, with room between wars',()=>{
 const s=table(12);for(let a=0;a<12;a++)for(let b=a+1;b<12;b++)s.relations.pairs[pairKey(a,b)]={met:1,mood:(a+b)%2?-60:60};
 let news=[];const t=tools({might:r=>r.name==='R0'?50:100+Number(r.name.slice(1))*40,news:(a,b,x)=>news.push([s.turn,x])});
 for(;s.turn<100;s.turn++)moveRelations(E,s,t);
 const turns=news.map(n=>n[0]);assert.equal(new Set(turns).size,turns.length);const wars=news.filter(n=>n[1].includes('declares war')).map(n=>n[0]);assert(wars.length>1);for(let i=1;i<wars.length;i++)assert(wars[i]-wars[i-1]>=5);
 for(let j=0;j<12;j++){const q=rivalTies(s,j);assert(q.wars.length<=3);assert(q.pacts.length<=3)}
});
test('no war out of reach, against an equal, unarmed, early, or during a truce',()=>{
 const start=(x={},q={},turn=40)=>{const s=table(2);s.turn=turn;s.relations.pairs['0-1']={met:1,mood:-70,...q};moveRelations(E,s,tools({might:r=>r.name==='R0'?200:100,...x}));return relation(s,0,1)};
 assert.equal(start().war,40);assert.equal(start().by,0);assert(!start({distance:()=>WAR_REACH+1}).war);assert(!start({might:()=>100}).war);assert(!start({armed:()=>1}).war);assert(!start({}, {},10).war);assert(!start({}, {truce:41}).war);
});
test('a war ends in a truce that holds; partners resent the attacker; pact partners gain a little',()=>{
 const s=table(3);s.relations.pairs={'0-1':{met:1,mood:-50,war:38,by:0,lost:2,wars:1},'0-2':{met:1,mood:0},'1-2':{met:1,mood:40,pact:30}};moveRelations(E,s,tools());
 const q=relation(s,0,1);assert(!q.war&&!('by' in q));assert.equal(q.truce,55);assert(q.mood>=-12);assert(s.rivals[1].gold>0&&s.rivals[2].science>0);assert.equal(s.rivals[0].gold,0);
 const t=table(3);t.relations.pairs={'0-1':{met:1,mood:-70},'0-2':{met:1,mood:10},'1-2':{met:1,mood:40,pact:30}};moveRelations(E,t,tools({might:r=>r.name==='R0'?200:100}));assert(relation(t,0,1).war);assert(relation(t,0,2).mood<0);
});
function battlefield(){
 let s=G.clone(G.newLanding(824201,{id:'random',size:'large',pace:'marathon'}));const map=G.campaignMap(s),u=s.units.find(q=>q.type==='settler');s=G.transition(E,G.freeze(s),map,{type:'settle',unit:u.id}).state;
 s=G.clone(G.transition(E,s,map,{type:'turn'}).state);const geo=G.geometryOf(s),[A,B]=s.rivals,target=B.cities[0],tile=geo.adjacent(target.tile).find(k=>!['water','mountain'].includes(map[k].terrain));
 B.units=[];target.hp=1;target.pop=2;A.units=[{id:s.nextId++,type:'knight',tile,mp:3,hp:100,home:A.cities[0].id}];A.explored=[...new Set([...A.explored,...geo.around(tile,3)])];A.techs=[...new Set([...A.techs,'bronze','iron','chivalry'])];
 return {s,map,A,B,target,tile}
}
test('rivals at war really fight: a city changes hands, and nobody is wiped out by another rival',()=>{
 const {s,map,B,target}=battlefield();B.cities.push({...G.clone(target),id:s.nextId++,name:'Second',tile:s.world.starts[3],hp:100});s.rivals[2].cities=s.rivals[2].cities.slice();
 const peace=G.transition(E,G.freeze(G.clone(s)),map,{type:'turn'}).state;assert(peace.rivals[1].cities.some(c=>c.id===target.id),'at peace the army passes by');
 s.relations={pairs:{'0-1':{met:1,mood:-60,war:1,by:0,wars:1}}};const out=G.transition(E,G.freeze(G.clone(s)),map,{type:'turn'});assert.equal(out.error,'');
 assert(out.state.rivals[0].cities.some(c=>c.id===target.id));assert(!out.state.rivals[1].cities.some(c=>c.id===target.id));assert(relation(out.state,0,1).lost>=1);assert(out.battles.some(b=>b.capture?.id===target.id));
 assert(!out.state.victory);const ids=out.state.rivals.flatMap(r=>r.cities.map(c=>c.id));assert.equal(new Set(ids).size,ids.length);
 const last=battlefield();last.s.relations={pairs:{'0-1':{met:1,mood:-60,war:1,by:0,wars:1}}};const end=G.transition(E,G.freeze(last.s),last.map,{type:'turn'}).state;assert.equal(end.rivals[1].cities.length,1);assert(!end.rivals[1].defeated);assert(!relation(end,0,1).war,'an overrun last city gets peace');
});
test('Compact has no record of this at all; Large plays it, repeats exactly and saves it whole',()=>{
 const run=(size,n)=>{let {state,map}=watchStart(E,23151,{scenario:{id:'random',size,pace:'standard',victory:'sandbox'}});for(let i=0;i<n;i++)state=watchStep(E,state,map,'science').state;return state};
 assert.equal(run('compact',6).relations,undefined);const a=run('large',12),b=run('large',12);assert(Object.keys(a.relations.pairs).length);assert.equal(E.hash(a),E.hash(b));
 const back=G.current(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[a]}]})));assert.deepEqual(back.relations,JSON.parse(JSON.stringify(a.relations)));
});
test('the overview tells only what the player could know, and every name is made safe',()=>{
 const s=table(4);s.rivals[1].name='<b>';s.relations.pairs={'0-1':{war:12,by:1},'0-2':{pact:20},'2-3':{war:30,by:2}};const safe=x=>String(x).replace(/</g,'&lt;');
 const known=knownRelations(s,j=>j===0);assert.deepEqual(known,{wars:[{a:1,b:0,since:12}],pacts:[{a:0,b:2,since:20}]});assert.equal(relationLine(s,0,known),'At war with <b> · Pact with R2');assert.equal(relationLine(s,3,known),'');
 const html=relationsPanel(s,known,safe);assert(html.startsWith('<details'));assert(html.includes('1 war · 1 pact'));assert(!html.includes('<b>'));assert(!html.includes('R3'));assert.equal(relationsPanel(s,knownRelations(s,()=>false),safe),'');assert.equal(relationsPanel({rivals:[]},knownRelations({rivals:[]},()=>true),safe),'');
});
