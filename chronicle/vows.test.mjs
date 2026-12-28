import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {DEFAULT_AUTO,AUTO_TOGGLE_KEYS,unitOrder} from './automation.js'
import {endTurn} from './turn-flow.js'
import {turnHeadline} from './headline.js'
import {vowLabel,vowPane} from './vow-view.js'
import {productionChoices} from './automation-policy.js'
import {ATLAS_SCENES,atlasMoments} from './atlas-scenes.js'
import {collectWatchEvents,sceneRecipe,watchStart,watchStep} from './watch-model.js'
import {packValue,readSave} from './world-saves.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const start=(seed=824201,rivals=2)=>watchStart(E,seed,{scenario:{id:'random',region:'aegean',era:'foundations',rivals,victory:'sandbox',difficulty:'easy'}})
function apply(s,map,a,engine=E){const r=G.transition(engine,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
const edit=(s,f)=>{const c=G.clone(s);f(c);return G.freeze(c)}
const offer=(s,map,kind,engine=E)=>G.vowChoices(engine,s,map).find(q=>q.kind===kind)
// The player's own work without rivals or luck: turns with a rival-free copy.
const alone=s=>edit(s,c=>{c.rivals=[]})
test('a vow is optional, sworn once at a time, and leaves the original snapshot alone',()=>{
 const {state:s,map}=start(),size=offer(s,map,'soil').sizes[0];assert.equal(G.activeVow(s),null);
 const a=apply(s,map,{type:'vow',kind:'soil',size:0}),v=G.activeVow(a);
 assert.deepEqual([v.kind,v.need,v.done,v.from,v.by],['soil',size.need,0,s.turn,s.turn+12]);assert.equal(s.vows?.now,undefined);
 assert.match(a.log[0].text,/^Northstar vows: Improve \d+ hexes by turn \d+\.$/);
 for(const bad of [{kind:'edge',size:0},{kind:'soil',size:1}])assert(G.transition(E,a,map,{type:'vow',...bad}).error);
 for(const bad of [{kind:'none',size:0},{kind:'__proto__',size:0},{kind:'soil',size:3},{kind:'soil',size:.5},{kind:'soil'}])assert(G.transition(E,s,map,{type:'vow',...bad}).error);
 assert.equal(apply(s,map,{type:'turn'}).turn,s.turn+1);
 assert.deepEqual(G.activeVow(JSON.parse(JSON.stringify(a))),v);
})
test('real work keeps a vow, and the gift reaches the real economy, its preview and its forecast',()=>{
 const {state,map}=start();let s=edit(alone(state),c=>{c.cities[0].pop=4});s=apply(s,map,{type:'vow',kind:'soil',size:0});const need=G.activeVow(s).need,home=s.cities[0];
 const own=G.owners(s),land=G.around(home.tile,1).filter(k=>own[k]===0&&!['water','mountain'].includes(map[k].terrain)&&!s.improvements[k]);
 const worker=s.units.find(u=>u.type==='builder')||{id:900,type:'builder',home:home.id};
 for(let i=0;i<need;i++){
  s=edit(s,c=>{c.units=[...c.units.filter(u=>u.id!==worker.id),{...worker,tile:land[i],mp:2}]});
  assert.equal(G.activeVow(s).done,i);s=apply(s,map,{type:'improve',unit:worker.id});
 }
 assert.equal(G.activeVow(s),null);assert.equal(s.vows.kept,1);assert.equal(s.vows.last.kept,true);assert.equal(s.vows.gift.kind,'soil');
 const t=G.vowTerms(E,alone(state),'soil',0);assert.equal(G.vowRenown(s),t.prestige);assert.equal(G.society(s).cohesion,60+t.kept);assert.equal(s.vows.gift.until,s.turn+t.gift);
 const without=edit(s,c=>{c.vows.gift=null}),a=G.economy(E,s,map,s.cities[0]),b=G.economy(E,without,map,without.cities[0]);
 const worked=a.worked.filter(k=>s.improvements[k]).length;assert(worked>=2);assert.equal(a.food-b.food,Math.min(3,Math.floor(worked/2)));
 assert.equal(G.score(E,s)-G.score(E,edit(without,c=>{c.vows.renown=0})),t.prestige);
 // Forecast and actual turns agree while the gift lasts and after it ends.
 const horizon=t.gift+2,f=G.forecastDevelopment(E,s,map,[],horizon).state;let real=s;for(let i=0;i<horizon;i++)real=apply(real,map,{type:'turn'});
 assert.deepEqual(f.cities.map(c=>[c.pop,c.food,c.production]),real.cities.map(c=>[c.pop,c.food,c.production]));assert.equal(real.vows.gift,null);
})
test('a vow is broken only after its last turn, and every city hears of it',()=>{
 const {state,map}=start();let s=apply(alone(state),map,{type:'vow',kind:'drill',size:2});const by=G.activeVow(s).by;
 s=edit(s,c=>{for(const q of c.cities)q.project=null});while(s.turn<by){s=apply(s,map,{type:'turn'});assert(G.activeVow(s),'turn '+s.turn)}
 const before=G.society(s).cohesion;s=apply(s,map,{type:'turn'});assert.equal(G.activeVow(s),null);assert.equal(s.vows.broken,1);assert.equal(s.vows.last.kept,false);assert.equal(s.vows.gift??null,null);assert.equal(G.vowRenown(s),0);
 assert.equal(before-G.society(s).cohesion,G.vowTerms(E,s,'edge',2).broken,'nothing done costs the most');
 assert.match(s.log.find(l=>l.text.startsWith('A vow broken')).text,/Ready hands/);
})
test('a broken vow costs only the share undone, and every point heals within one term',()=>{
 const {state,map}=start(),broke=(done,size,cohesion=60)=>{const base=edit(alone(state),c=>{c.society={...G.society(c),cohesion};c.turn=20;c.vows={now:{kind:'drill',size,need:4,done,from:8,by:20}};for(const q of c.cities)q.project=null});return [base,apply(base,map,{type:'turn'})]};
 const drop=(...a)=>{const [x,y]=broke(...a);return G.society(x).cohesion-G.society(y).cohesion};
 assert.deepEqual([drop(0,2),drop(2,2),drop(3,2),drop(3,0)],[12,6,3,1]);assert.equal(drop(0,2,5),5,'never below nothing');
 for(const cohesion of [60,5]){
  let s=broke(0,2,cohesion)[1];const end=s.vows.mend.by,lost=s.vows.mend.total;assert.equal(end,s.turn+12);assert.equal(G.vowWord(E,s),-2);let low=G.society(s).cohesion;
  while(s.turn<end){s=apply(s,map,{type:'turn'});assert(G.society(s).cohesion>=low);low=G.society(s).cohesion}
  assert.equal(low,cohesion);assert.equal(s.vows.mend,undefined);assert.equal(G.vowWord(E,s),0);assert.equal(s.vows.broken,1);assert(lost<=12)
 }
 // A second broken vow before the first has healed still gives everything back.
 let s=broke(0,2)[1];for(let i=0;i<5;i++)s=apply(s,map,{type:'turn'});s=edit(s,c=>{c.vows.now={kind:'drill',size:1,need:4,done:0,from:c.turn-12,by:c.turn}});s=apply(s,map,{type:'turn'});assert.equal(s.vows.broken,2);
 for(let i=0;i<12;i++)s=apply(s,map,{type:'turn'});assert.equal(G.society(s).cohesion,60);assert.equal(s.vows.mend,undefined);
})
test('advice never swears: governors and automatic orders leave the choice to the player',()=>{
 let {state:s,map}=start(19681,3);const auto={settings:{...DEFAULT_AUTO,...Object.fromEntries(AUTO_TOGGLE_KEYS.map(k=>[k,true]))},overrides:{}};let advised=0;
 while(s.turn<30){const out=endTurn(E,s,map,auto);assert.equal(out.error,'');s=out.state;assert.equal(G.activeVow(s),null);assert(!s.vows?.recent);advised+=G.vowAdvice(E,s,map).length>0}
 assert(advised>5);assert(s.rivals.some(r=>r.vows?.recent));
 const picks=G.vowAdvice(E,s,map);assert(picks.length<=3&&picks.filter(q=>['drill','watch'].includes(q.kind)).length<=1);
 for(const q of picks)assert(offer(s,map,q.kind).sizes.some(z=>z.size===q.size&&z.need===q.need));
 // A term of quiet between mentions, one line on the map, and none while a vow runs.
 const says=t=>vowLabel(G,E,edit(s,c=>{c.turn=t}),map);assert.equal(says(36),'Society · a vow within reach');assert.equal(says(38),'');assert.equal(says(47),'');
 const sworn=apply(s,map,{type:'vow',kind:picks[0].kind,size:picks[0].size});assert.match(vowLabel(G,E,sworn,map),new RegExp('^Vow 0/'+picks[0].need+' · by turn '+(s.turn+12)+'$'));assert.deepEqual(G.vowAdvice(E,sworn,map),[]);
 const page=vowPane({G,engine:E,state:s,map,safe:x=>String(x),progress:()=>''});assert.match(page,/Within reach/);assert.match(page,/at your pace/);assert.match(page,new RegExp('by turn '+(s.turn+12)));
 assert.match(vowPane({G,engine:E,state:sworn,map,safe:x=>String(x),progress:()=>''}),new RegExp('By turn '+(s.turn+12)+'[^]*Keep it: \\+\\d+ prestige'));
})
test('a vow kept or broken is the headline of its turn, after danger and discoveries',()=>{
 const {state,map}=start(),old=edit(state,c=>{c.vows={now:{kind:'drill',size:0,need:3,done:0,from:c.turn-12,by:c.turn}};c.log=[]}),now=apply(old,map,{type:'turn'});assert.equal(now.vows.last.kept,false);
 const busy=edit(now,c=>{c.log=[{turn:c.turn,text:'Aster founds Lyra.'},...c.log]}),line=turnHeadline(old,busy);assert.equal(line.kind,'vow');assert.match(line.text,/^A vow broken · Ready hands/);
 assert.equal(turnHeadline(old,edit(busy,c=>{c.techs.push('writing')})).kind,'discovery');assert.equal(turnHeadline(old,edit(busy,c=>{c.rivals[0].war=true})).kind,'threat');
 assert.notEqual(turnHeadline(now,edit(now,c=>{c.turn++})).kind,'vow','told once');
})
test('discoveries and new trade keep their own vows, and their gifts follow the city',()=>{
 const {state,map}=start();let s=edit(state,c=>{c.gold=300;c.techs=[...new Set([...c.techs,'currency','writing'])];c.explored=map.map(t=>t.i);c.cities[0].buildings.push('library','academy','market')});
 let a=apply(s,map,{type:'vow',kind:'learn',size:0});const open=G.TECHS.find(t=>!a.techs.includes(t.id)&&(!t.req||[t.req].flat().every(q=>a.techs.includes(q))));
 a=edit(a,c=>{c.research=open.id;c.science=9999});a=apply(a,map,{type:'turn'});assert(a.techs.length>s.techs.length);assert.equal(a.vows.last.kind,'learn');assert.equal(a.vows.last.kept,true);
 const bare=edit(a,c=>{c.vows.gift=null});assert.equal(G.economy(E,a,map,a.cities[0]).science-G.economy(E,bare,map,bare.cities[0]).science,2);
 let b=apply(s,map,{type:'vow',kind:'roads',size:0});const to=b.rivals[0].cities[0].tile;b=edit(b,c=>{c.units.push({id:950,type:'envoy',tile:to,home:c.cities[0].id,mp:2})});
 b=apply(b,map,{type:'trade',unit:950,rival:0});assert.equal(b.vows.last.kind,'roads');assert.equal(b.vows.gift.kind,'roads');
 const none=edit(b,c=>{c.vows.gift=null});assert.equal(G.economy(E,b,map,b.cities[0]).gold-G.economy(E,none,map,none.cities[0]).gold,2);
 assert.equal(offer(edit(state,c=>{c.techs=[];c.units=c.units.filter(u=>u.type!=='envoy')}),map,'roads'),undefined,'no promise of trade before anyone can trade');
})
test('the same vow waits for two others, and earns less prestige each time',()=>{
 const {state,map}=start(),s=edit(state,c=>{c.vows={recent:['soil','edge'],times:{kin:2}}});
 assert.equal(offer(s,map,'soil'),undefined);assert.equal(offer(s,map,'edge'),undefined);assert(offer(s,map,'kin'));
 // With little else left to promise, a whole quiet term opens them again.
 const rested=n=>edit(s,c=>{c.turn=40;c.vows.last={kind:'soil',size:0,turn:40-n,kept:true,text:''}});assert.equal(offer(rested(11),map,'soil'),undefined);assert(offer(rested(12),map,'soil'));
 const next=apply(s,map,{type:'vow',kind:'kin',size:0});assert.deepEqual(next.vows.recent,['kin','soil']);
 assert.deepEqual([0,1,2,20].map(n=>G.vowTerms(E,{...s,vows:{times:{kin:n}}},'kin',2).prestige),[9,4,3,1]);
})
test('no impossible vow is offered: finished land, full maps, grown cities and missing heroes',()=>{
 const {state:s,map}=start();
 const full=edit(s,c=>{c.explored=map.map(t=>t.i);for(const t of map)if(!['water','mountain'].includes(t.terrain))c.improvements[t.i]='farm';for(const q of c.cities)q.pop=12;c.units=c.units.filter(u=>u.type!=='traveler')});
 for(const k of ['edge','soil','kin','stones','lamp'])assert.equal(offer(full,map,k),undefined,k);
 for(const {kind,sizes} of G.vowChoices(E,s,map)){assert(sizes.every(q=>q.need>=1&&q.need<=G.vowRoom(s,map)[kind]),kind);assert(sizes.every((q,i)=>!i||q.need>sizes[i-1].need),kind)}
 assert.deepEqual(G.vowChoices(E,edit(s,c=>{c.victory='Heritage victory'}),map),[]);
})
test('Atlas calls on each city once, by known roads',()=>{
 const {state,map}=start();let s=state;const home=s.cities[0],own=G.owners(s);
 const spots=map.filter(t=>!['water','mountain'].includes(t.terrain)&&own[t.i]<=0&&G.distance(t.i,home.tile)===3&&G.path(E,s,map,home.tile,t.i)?.length&&s.rivals.every(r=>r.cities.every(c=>G.distance(c.tile,t.i)>=3)));
 s=edit(s,c=>{c.explored=map.map(t=>t.i);c.cities.push({...G.clone(home),id:901,tile:spots[0].i,name:'Second'});const h=c.units.find(u=>u.type==='traveler');h.tile=home.tile;h.mp=3});
 s=apply(s,map,{type:'vow',kind:'lamp',size:0});assert.equal(G.activeVow(s).done,1,'she is already in the capital');
 const same=apply(s,map,{type:'work-policy',city:home.id,key:'growth'});assert.equal(G.activeVow(same).done,1,'one city counts once');
 for(let i=0;i<8&&G.activeVow(s);i++){const order=G.vowVisitOrder(E,s,map);s=order?apply(s,map,order):edit(s,c=>{c.units.find(u=>u.type==='traveler').mp=3})}
 assert.equal(s.vows.last.kept,true);assert.equal(s.vows.last.kind,'lamp');
})
test('an open hand moves real gold to a met civilization at peace, never more than promised',()=>{
 const {state,map}=start(),rival=0;let s=edit(state,c=>{c.gold=400;c.arrivalQuestRewarded=true;c.explored=map.map(t=>t.i)});
 assert(G.transition(E,s,map,{type:'vow-give',rival,gold:10}).error);
 s=apply(s,map,{type:'vow',kind:'hand',size:1});const need=G.activeVow(s).need;assert.equal(need,200);
 for(const gold of [0,-5,1.5,need+1])assert(G.transition(E,s,map,{type:'vow-give',rival,gold}).error);
 assert(G.transition(E,edit(s,c=>{c.rivals[0].war=true}),map,{type:'vow-give',rival,gold:10}).error);
 const part=apply(s,map,{type:'vow-give',rival,gold:50}),done=apply(part,map,{type:'vow-give',rival:1,gold:150});
 assert.equal(done.gold,200);assert.equal(done.rivals[0].gold,s.rivals[0].gold+50);assert.equal(done.rivals[1].gold,s.rivals[1].gold+150);assert.equal(done.vows.last.kept,true);
})
test('a kept word makes peace cheaper and a broken one dearer',()=>{
 const {state:s}=start(),war=edit(s,c=>{const r=c.rivals[0];r.war=true;r.warSince=c.turn;r.units=[1,2,3].map(i=>({id:950+i,type:'warrior',tile:r.cities[0].tile,mp:2,hp:100}))});
 const cost=vows=>G.armisticeOffer(E,edit(war,c=>{if(vows)c.vows=vows}),{...war.rivals[0]}).cost,plain=cost();assert(plain>12);
 assert.equal(cost({kept:2}),plain-8);assert.equal(cost({mend:{total:9,given:0,from:1,by:99}}),plain+8);assert.equal(cost({broken:4}),plain,'a healed vow is forgiven');assert.equal(cost({kept:9}),plain-12);
})
test('older saves keep their numbers until a ruler acts, and gain vows without migration',()=>{
 const {state,map}=start(),old=edit(state,c=>{delete c.vows;for(const r of c.rivals)delete r.vows});
 assert.equal(G.score(E,old),G.score(E,edit(old,c=>{c.vows={pace:{soil:1}}})));
 assert.deepEqual(G.economy(E,old,map,old.cities[0]),G.economy(E,edit(old,c=>{c.vows={pace:{},gift:{kind:'soil',size:0,until:c.turn}}}),map,old.cities[0]));
 assert(G.vowChoices(E,old,map).length);assert.equal(apply(old,map,{type:'turn'}).turn,old.turn+1);
})
test('rivals and Watch swear and keep vows through the shared rules, and break few',()=>{
 let s=start(19681,3).state;const map=start(19681,3).map,kept=[];let broken=0;
 while(s.turn<30){const out=watchStep(E,s,map,'balanced');for(const [i,p] of [out.state,...out.state.rivals].entries()){const q=[s,...s.rivals][i];if(p.vows?.last&&p.vows.last.turn!==q.vows?.last?.turn){if(p.vows.last.kept)kept.push(i);else broken++}}assert(!out.state.log.some(l=>s.rivals.some(r=>l.text.startsWith(r.name+' vows'))),'rivals swear quietly');s=out.state}
 assert(kept.includes(0));assert(kept.filter(i=>i>0).length>=3,JSON.stringify(kept));assert(broken<=kept.length/3,broken+' broken');
 assert(s.rivals.every(r=>!r.vows||!['lamp','stones','hand','roads'].includes(r.vows.now?.kind)));
 assert(JSON.stringify(s.vows).length<600);
})
test('Watch shows a kept vow once with real art, and the chooser is editable Sprout',async()=>{
 const {state:s,map}=start(),kept=edit(s,c=>{c.vows={kept:1,last:{kind:'soil',size:0,turn:c.turn,kept:true,text:'Improve 3 hexes'}}});
 const event=collectWatchEvents(s,kept,map).find(e=>e.kind==='vow');assert.match(event.title,/a vow kept/);assert(!collectWatchEvents(kept,kept,map).some(e=>e.kind==='vow'));
 assert(existsSync(new URL('art/'+ATLAS_SCENES[sceneRecipe(event,kept).atlas].file,import.meta.url)));assert(!atlasMoments(kept).includes('vow'));assert(atlasMoments(apply(s,map,{type:'vow',kind:'edge',size:0})).includes('vow'),'the painting waits for a real vow');assert(!atlasMoments(s).includes('vow'));
 const never=await createEngine(source.replace('if (pace * term < (need * margin))','if (need > 0)'));const eager=edit(s,c=>{c.turn=9;c.vows={pace:{soil:3,edge:9}}});
 assert(G.chooseVow(E,eager,map,'growth'));assert.equal(G.chooseVow(never,eager,map,'growth'),null);
 const generous=await createEngine(source.replace('"lamp", [1, 0, 0, 1]','"lamp", [4, 0, 0, 1]')),gift=edit(s,c=>{c.vows={gift:{kind:'lamp',size:0,until:c.turn+5}}});
 assert.equal(G.economy(generous,gift,map,gift.cities[0]).food-G.economy(E,gift,map,gift.cities[0]).food,3);
})
test('Marathon keeps the same promise over a longer stretch, and rulers let the opening pass',()=>{
 const {state:s,map}=start(),slow=edit(s,c=>{c.pace='marathon'}),a=G.vowTerms(E,s,'soil',1),b=G.vowTerms(E,slow,'soil',1);
 assert.deepEqual([b.term,b.gift],[a.term*3,a.gift*3]);assert.deepEqual([b.prestige,b.kept,b.broken],[a.prestige,a.kept,a.broken]);
 assert.equal(G.activeVow(apply(slow,map,{type:'vow',kind:'soil',size:1})).by,slow.turn+b.term);
 assert.match(G.vowGiftText(s,'doors'),/than 20 turns/);assert.match(G.vowGiftText(slow,'doors'),/than 60 turns/);
 const busy=c=>{c.vows={pace:{edge:9,soil:9}}};
 for(const [base,first] of [[s,6],[slow,18]]){assert.equal(G.chooseVow(E,edit(base,c=>{busy(c);c.turn=first-1}),map,'growth'),null);assert(G.chooseVow(E,edit(base,c=>{busy(c);c.turn=first}),map,'growth'))}
})
test('a promise to train or guard never swells an army without limit, and guards take their posts',()=>{
 const {state,map}=start(),many=(c,n)=>{for(const q of c.cities){q.project=null;q.pop=5}c.units=[...c.units.filter(u=>u.type!=='warrior'),...Array.from({length:n},(_,i)=>({id:800+i,type:'warrior',tile:c.cities[0].tile,home:c.cities[0].id,mp:2,hp:100}))]};
 const trains=(kind,n)=>productionChoices(E,edit(state,c=>{many(c,n);c.vows={now:{kind,size:2,need:7,done:0,from:c.turn,by:c.turn+12}}}),state.cities[0],Object.entries(G.PROJECTS).filter(([k])=>k!=='traveler'),{train:true,trainMilitary:true}).some(q=>G.MILITARY[q.key]);
 assert.deepEqual([trains('drill',4),trains('drill',5),trains('watch',1),trains('watch',2),trains('soil',1)],[true,false,true,false,false]);
 const spot=G.adjacent(state.cities[0].tile).find(k=>!['water','mountain'].includes(map[k].terrain));
 const post=kind=>{const s=edit(state,c=>{many(c,1);c.units.at(-1).tile=spot;c.vows={now:{kind,size:0,need:3,done:0,from:c.turn,by:c.turn+12}}});return unitOrder(E,s,map,s.units.at(-1),'balanced',null,{...DEFAULT_AUTO,patrol:true})};
 assert.deepEqual([post('watch').type,post('watch').tile],['move',state.cities[0].tile]);assert.equal(post('soil').type,'fortify');
})

test('larger worlds: their own geometry, a longer chart, twelve rivals who vow, and forecasts that agree',()=>{
 for(const [size,rivals,span] of [['large',6,2],['grand',12,3]]){
  const w=watchStart(E,824201,{scenario:{id:'random',size,rivals,pace:'marathon',victory:'sandbox'}}),map=w.map,g=G.geometryOf(w.state);let s=w.state;assert.equal(s.rivals.length,rivals);
  assert.equal(offer(s,map,'edge').sizes[0].need,12*span);
  // New cities still possible, counted here the plain way on this world's own hexes.
  const own=G.owners(s),towns=[...s.cities,...s.rivals.flatMap(r=>r.cities)].map(c=>c.tile);let doors=0;
  for(const t of map)if(!['water','mountain'].includes(t.terrain)&&own[t.i]<=0&&towns.every(k=>g.distance(k,t.i)>=3)){doors++;towns.push(t.i)}
  assert.equal(G.vowRoom(s,map).doors,doors);
  // The gift reads this world's neighbours, not Compact's.
  const c=s.cities[0],gift=edit(s,q=>{q.vows={gift:{kind:'edge',size:2,until:q.turn+30}}}),kinds=new Set(g.adjacent(c.tile).map(k=>map[k].terrain)).size;
  assert.equal(G.economy(E,gift,map,c).science-G.economy(E,s,map,c).science,Math.min(3,Math.floor(kinds/2)));
  const soil=alone(edit(s,q=>{q.vows={gift:{kind:'drill',size:0,until:q.turn+3}}})),f=G.forecastDevelopment(E,soil,map,[],6).state;let real=soil;for(let i=0;i<6;i++)real=apply(real,map,{type:'turn'});
  assert.deepEqual(f.cities.map(c=>[c.pop,c.food,c.production]),real.cities.map(c=>[c.pop,c.food,c.production]));
  const ready=edit(s,q=>{q.turn=22;for(const r of q.rivals)r.vows={pace:{edge:20,soil:9,kin:9}}}),next=apply(ready,map,{type:'turn'}),later=[1,2,3].reduce(q=>apply(q,map,{type:'turn'}),next);
  assert(later.rivals.every(r=>r.defeated||r.vows?.now||r.vows?.last),size);assert.deepEqual(readSave(packValue(later)),later);
 }
})
test('a deed done on the turn that ends the game still keeps the vow, for a player who plays on',()=>{
 let {state:s,map}=start(5);s=apply(alone(s),map,{type:'vow',kind:'learn',size:0});
 // The last discovery the vow needs is finished as the era runs out.
 s=edit(s,c=>{c.campaign={version:2,turnLimit:c.turn+1,victory:'all'};c.score=0;c.rivals=[{name:'Egypt',cities:[],units:[],explored:[],techs:[],score:99999,gold:0,tier:0,treaty:false,peaceUntil:999}];c.vows.now.done=c.vows.now.need-1;c.research=c.research||'pottery';c.science=99999});
 const end=G.transition(E,s,map,{type:'turn'}).state;assert.equal(end.victory,'A rival claims the era');assert(end.techs.length>s.techs.length);assert.equal(G.activeVow(end),null);assert.equal(end.vows.last.kept,true);
 const on=apply(end,map,{type:'continue-campaign'});assert.equal(on.vows.kept,1);assert.equal(on.vows.broken||0,0);
})
