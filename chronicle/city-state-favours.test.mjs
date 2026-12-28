// One favour after a city's first quest and one more after its second, in every specialty.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {planAutomation,DEFAULT_AUTO} from './automation.js';import {watchStart,watchStep} from './watch-model.js';import {endTurn} from './turn-flow.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),edit=(s,f)=>{const d=G.clone(s);f(d);return G.freeze(d)};
const go=(s,map,order)=>{const out=G.transition(E,s,map,order);assert.equal(out.error,'',JSON.stringify(order));return out.state},fail=(s,map,order)=>{const out=G.transition(E,s,map,order);assert(out.error,JSON.stringify(order));assert.equal(out.state,s);return out.error};
const worlds=[824201,501,77,502].map(seed=>{const l=G.newLanding(seed,{id:'sandbox',size:'huge',rivals:3,pace:'standard',cityStateDensity:'dense',cityStateStrength:1}),map=G.campaignMap(l),s=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});return {map,s:edit(s,d=>{d.explored=[...new Set([...d.explored,...d.cityStates.map(c=>c.tile),...d.rivals.map(r=>r.cities[0].tile)])].sort((a,b)=>a-b);d.rivals.forEach(r=>{r.units=[]})})}});
const done=n=>Array.from({length:n},(_,i)=>({type:'learn',key:['writing','masonry'][i],from:0,need:1,done:1}));
const find=kind=>{for(const {s,map} of worlds)for(const c of s.cityStates)if(G.cityStateSpecialty(s,map,c)===kind)return {map,c,at:(n,f=()=>{})=>edit(s,d=>{d.cityStatePacts=[c.id];d.cityStateQuests={[c.id]:done(n)};f(d)})};assert.fail('no '+kind)};
const ask=(c,choice)=>({type:'city-state-favour',id:c.id,...(choice?{choice}:{})}),offer=(s,map,c)=>G.cityStateFavour(E,s,map,c.id);

test('one favour per quest met, two at most, in every specialty, and only after a compact',()=>{
 for(const kind of Object.keys(G.CITY_STATE_SPECIALTIES)){const {map,c,at}=find(kind),[one,two]=kind==='gate'?['open','keep']:[],work=d=>{d.cities[0].project='monument'};
  assert.match(fail(at(0,work),map,ask(c,one)),/request of theirs first/);const early=offer(at(0,work),map,c);assert.equal(early.owed,0);assert(early.options.length&&early.options.every(o=>!o.ready&&o.detail),kind);
  const s=at(1,work),a=go(s,map,ask(c,one));assert.equal(offer(s,map,c).owed,1);assert.equal(a.cityStateFavours[c.id].length,1);assert(a.log.some(l=>l.text.startsWith(c.name+' ')),kind);assert.match(fail(a,map,ask(c,two)),/second request first/);
  const again=edit(a,d=>{d.cityStateQuests={[c.id]:done(2)};d.cities[0].project='library';d.techs.push('writing');d.explored=s.explored;d.rivals[1].war=false}),b=go(again,map,ask(c,two));assert.equal(b.cityStateFavours[c.id].length,2);assert.match(fail(b,map,ask(c,one)),/all it can/);const end=offer(b,map,c);assert.deepEqual([end.owed,end.used,end.options.length,end.given.length],[0,2,0,2]);for(const g of end.given)assert(b.log.some(l=>l.text===c.name+' '+g.said+'.'),kind);
  assert.deepEqual(b.cityStates,s.cityStates);assert.doesNotMatch(JSON.stringify([offer(s,map,c),b.log]),/undefined|NaN/)
 }
 const {map,c,at}=find('field');assert.equal(offer(at(1,d=>{d.cityStatePacts=[]}),map,c),null);assert.match(fail(at(1,d=>{d.cityStatePacts=[]}),map,ask(c)),/compact/);assert.equal(offer(at(1,d=>{d.explored=d.explored.filter(k=>k!==c.tile)}),map,c),null)
});
test('what is said is what happens: teaching, treaty, masters, families, festival and defender',()=>{
 {const {map,c,at}=find('scholar'),s=at(1,d=>{d.research='masonry'}),a=go(s,map,ask(c)),got=a.researchInsights[s.research];assert.equal(got.from,c.name);assert(offer(s,map,c).options[0].detail.includes('('+got.saving+' science saved)'));assert.equal(Object.keys(go(at(2,d=>{d.cityStateFavours={[c.id]:[{turn:1}]}}),map,ask(c)).researchInsights).length,Object.keys(s.researchInsights).length+2)}
 {const {map,c,at}=find('merchant'),s=at(1),a=go(s,map,ask(c));assert.equal(a.rivals.filter(G.activeTreaty).length,1);assert.equal(a.gold,s.gold);assert.equal(a.units.length,s.units.length);const busy=at(1,d=>{d.rivals.forEach(r=>{r.war=true})});assert.match(fail(busy,map,ask(c)),/free to sign/);assert.equal(G.cityStateFavourOrder(E,busy,map),null)}
 {const {map,c,at}=find('artisan'),s=at(1,d=>{d.cities[0].project='monument'}),a=go(s,map,ask(c)),left=G.projectCost(E,s,'monument')-s.cities[0].production;assert.equal(a.cities[0].production-s.cities[0].production,Math.ceil(left*.35));assert.match(fail(at(1,d=>{d.cities[0].project=null}),map,ask(c)),/no work/)}
 {const {map,c,at}=find('field'),s=at(1);assert.equal(go(s,map,ask(c)).cities[0].pop,s.cities[0].pop+2)}
 {const {map,c,at}=find('stage');assert.equal(G.society(go(at(1),map,ask(c))).cohesion,80);assert.match(fail(at(1,d=>{d.society={...G.society(d),cohesion:100}}),map,ask(c)),/closer/)}
 {const {map,c,at}=find('guard'),s=at(1),a=go(s,map,ask(c)),u=a.units.at(-1);assert.equal(a.units.length,s.units.length+1);assert(G.isMilitary(u));assert.equal(G.veteranName(u),'Veteran');assert.equal(u.tile,s.cities[0].tile);assert(a.log.some(l=>/sends a veteran /.test(l.text)));assert(go(at(2,d=>{d.cityStateFavours={[c.id]:[{turn:1}]}}),map,ask(c)).log.some(l=>/sends an elite /.test(l.text)))}
});
test('guides chart the land and harbours the coast; where little is left they send stores instead',()=>{
 for(const [kind,size,part] of [['wild',10,'science'],['harbour',12,'gold']]){const {map,c,at}=find(kind),s=at(1),a=go(s,map,ask(c)),news=a.explored.filter(k=>!s.explored.includes(k));assert(offer(s,map,c).options[0].detail.includes(' '+news.length+' new hexes'),kind);assert(a.explored.every((k,i)=>!i||k>a.explored[i-1]));
  if(kind==='harbour')assert(news.every(k=>map[k].terrain==='water'||G.geometryOf(s).adjacent(k).some(n=>map[n].terrain==='water')));else assert(G.geometryOf(s).around(c.tile,size).every(k=>a.explored.includes(k)));
  const known=at(1,d=>{d.explored=map.map(t=>t.i)}),b=go(known,map,ask(c));assert.equal(b.cities[0].food-known.cities[0].food,size*2);assert.equal(b[part]-known[part],size);assert.deepEqual(b.explored,known.explored)}
});
test('gatekeepers give a choice the saga can read, spend no relic charge, and wait for a person',()=>{
 const {map,c,at}=find('gate'),s=at(2,d=>{d.traveler.charge=2}),open=go(s,map,ask(c,'open')),keep=go(s,map,ask(c,'keep'));assert.match(fail(s,map,ask(c)),/Choose what to ask/);assert.equal(G.gatekeepersWord(s),null);
 assert.equal(open.attunedGates.length,1);assert(map[open.attunedGates[0]].site);assert.equal(open.traveler.charge,2);assert(open.gatewayLinks[open.attunedGates[0]]);assert.equal(G.gatekeepersWord(open),'open');
 assert(!keep.attunedGates?.length);assert.equal(keep.traveler.charge,keep.traveler.max);assert.equal(G.gatekeepersWord(keep),'keep');assert.equal(G.gatekeepersWord(go(open,map,ask(c,'keep'))),'both');assert.match(fail(open,map,ask(c,'open')),/have opened it/);
 assert.equal(G.loreNotes(open).length,G.loreNotes(edit(open,d=>{delete d.cityStateFavours})).length+1);assert.equal(G.cityStateFavourOrder(E,s,map),null)
});
test('a favour never earns the same city’s thanks, and leaves no request that can’t be met',()=>{
 const open=(at,c,q,f=()=>{})=>at(1,d=>{d.cityStateQuests={[c.id]:[done(1)[0],q]};f(d)}),second=(s,c)=>s.cityStateQuests[c.id][1];
 {const {map,c,at}=find('merchant'),s=open(at,c,{type:'pact',from:0,need:1}),a=go(s,map,ask(c));assert(!second(a,c).done);assert.equal(second(a,c).from,1);assert.equal(a.gold,s.gold);assert(!a.log.some(l=>/thanks you/.test(l.text)));
  const last=open(at,c,{type:'pact',from:0,need:1},d=>{d.rivals.slice(1).forEach(r=>{r.defeated=true})}),b=go(last,map,ask(c));assert(second(b,c).helped);assert.equal(b.gold,last.gold);assert(G.cityStateQuests(E,b,map,c.id).quests[1].helped)}
 {const {map,c,at}=find('wild'),s=open(at,c,{type:'explore',from:1,need:15}),a=go(s,map,ask(c));assert(second(a,c).helped);assert.equal(a.science,s.science)}
 {const {map,c,at}=find('guard'),s=open(at,c,{type:'train',from:0,need:2}),a=go(s,map,ask(c)),v=x=>G.cityStateQuests(E,x,map,c.id).quests[1].value;assert.equal(v(a),v(s))}
});
test('standing trade delegation asks for what is owed; without it nothing is asked',()=>{
 const {map,c,at}=find('field'),s=at(1),run=on=>planAutomation(E,s,map,{...DEFAULT_AUTO,allowTrade:on,envoys:on});assert(run(true).steps.some(o=>o.type==='city-state-favour'&&o.id===c.id));assert(!run(false).steps.some(o=>o.type==='city-state-favour'))
});
test('favours survive saving, branches and the turn worker, Watch asks for them the same way every time, and rivals ask for none yet',()=>{
 for(const kind of ['harbour','scholar','guard']){const {map,c,at}=find(kind),s=at(1),a=go(s,map,ask(c)),file={version:1,active:0,branches:[{name:'Origin',history:[s,a]}]};assert.deepEqual(readSave(saveText(file)),file);assert.deepEqual(G.current(G.fork(readSave(saveText(file)),0,1)),a);assert.deepEqual(endTurn(E,G.freeze(structuredClone(a)),map,null).state,endTurn(E,a,map,null).state)}
 const play=()=>{const w=watchStart(E,77,{scenario:{id:'random',size:'large',pace:'standard',victory:'sandbox',cityStateDensity:'normal',cityStateStrength:1}});let s=w.state;for(let i=0;i<45&&!s.victory;i++)s=watchStep(E,s,w.map,'balanced').state;return s},s=play();assert(Object.values(s.cityStateFavours||{}).flat().length>0);assert(s.rivals.every(r=>!r.cityStateFavours));assert.deepEqual(play(),s);
 assert(!('cityStateFavours' in G.newLanding(1,{id:'sandbox'})))
});
