import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {EXPEDITION_WORLDS as LEGACY_WORLDS,ALL_EXPEDITION_WORLDS as WORLDS} from './expedition-worlds.js'
import {ERRANDS,errandText,errandReward} from './expedition-errands.js'
import {nextGatewayWorld,gatewayWorldCount} from './dimensions.js'
import {scenarioSettings} from './scenarios.js'
import {watchStart,watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js'
import {packValue,readSave} from './world-saves.js'
import {catalogEntries,unitArt} from './unit-browser.js'
import {visitedNotes} from './field-notes.js'
import {turnHeadline} from './headline.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src)
const world=id=>G.DIMENSIONS.find(w=>w.id===id),COMPANION=w=>G.COMPANIONS[w.id]
const go=(s,map,action,engine=E)=>{const r=G.transition(engine,s,map,action);assert.equal(r.error,'',action.type+': '+r.error);return r.state}
const edit=(s,change)=>{const q=G.clone(s);change(q);return G.freeze(q)}
const atlas=s=>s.units.find(u=>u.type==='traveler')
const wet=t=>t.terrain==='water'||t.terrain==='mountain'
// A settled civilization with Atlas beside an awakened gate to the given world.
function fixture(id,{pace,size}={}){
 const start=G.newLanding(824201,{id:'gateway',region:'aegean',victory:'sandbox',...(pace?{pace}:{}),...(size?{size}:{})}),map=G.campaignMap(start),site=start.gateSites[0];
 const settled=go(start,map,{type:'settle',unit:start.units.find(u=>u.type==='settler').id});
 return {map,site,s:edit(settled,s=>{const a=atlas(s);a.tile=site;a.hp=80;a.mp=3;s.gold=60;s.traveler.charge=4;s.attunedGates=[site];s.gatewayLinks={[site]:id};s.explored=G.geometryOf(s).around(site,3).slice();s.arrivalQuestRewarded=true})}
}
const enter=(f,choice,engine=E)=>go(f.s,f.map,{type:'expedition',tile:f.site,choice},engine)
const errand=s=>s.expeditions[0].boon.errand
// Do one more piece of an errand through the real rules, and return the next state.
// A peaceful court Atlas has found, ready for a treaty.
const meet=(v,j)=>{v.rivals[j].war=false;v.techs=[...new Set([...v.techs,'currency'])];v.explored=[...new Set([...v.explored,v.rivals[j].cities[0].tile])].sort((a,b)=>a-b)}
const DO={
 spot(s,map,kind){
  const facts={adjacent:G.geometryOf(s).adjacent,distance:G.geometryOf(s).distance},seen=errand(s).seen||[],own=new Set(G.owners(s).keys?.()||[]);
  const spots=map.filter(t=>!wet(t)&&!seen.includes(t.i)&&ERRANDS[kind].spot(facts,s,map,t.i)&&!s.units.some(u=>u.tile===t.i));
  for(const t of spots)for(const k of G.geometryOf(s).adjacent(t.i))if(!wet(map[k])&&map[k].terrain==='grass'||map[k].terrain==='desert'){
   const q=edit(s,v=>{const a=atlas(v);a.tile=k;a.mp=3;v.explored=[...new Set([...v.explored,k,t.i])].sort((x,y)=>x-y)}),r=G.transition(E,q,map,{type:'move',unit:atlas(q).id,tile:t.i});
   if(!r.error&&atlas(r.state).tile===t.i)return r.state
  }
  throw Error('No spot for '+kind)
 },
 heights:(s,map)=>DO.spot(s,map,'heights'),shores:(s,map)=>DO.spot(s,map,'shores'),
 chart:(s,map)=>{for(const far of map.filter(t=>t.terrain==='grass'&&!s.explored.includes(t.i)))for(const k of G.geometryOf(s).adjacent(far.i))if(map[k].terrain==='grass'){
   const q=edit(s,v=>{const a=atlas(v);a.tile=far.i;a.mp=3;v.explored=[...new Set([...v.explored,far.i,k])].sort((x,y)=>x-y)}),r=G.transition(E,q,map,{type:'move',unit:atlas(s).id,tile:k});if(!r.error&&r.state.explored.length>q.explored.length)return r.state}
  throw Error('Nothing left to chart')},
 farm:(s,map)=>{const own=G.owners(s),k=map.find(t=>own[t.i]===0&&!s.improvements[t.i]&&t.terrain==='grass'&&t.i!==s.cities[0].tile).i;let id;
  const q=edit(s,v=>{id=v.nextId++;v.units.push({id,type:'builder',home:v.cities[0].id,tile:k,mp:2})});return go(q,map,{type:'improve',unit:id,kind:'farm'})},
 build:(s,map)=>go(edit(s,v=>{const c=v.cities[0];c.queue=[];v.techs=[...new Set([...v.techs,'masonry','writing','pottery'])];c.project=Object.keys(G.PROJECTS).find(k=>G.PROJECTS[k].type==='building'&&G.availableProject(v,c,k,map));c.production=999}),map,{type:'turn'}),
 sign:(s,map)=>{const j=s.rivals.findIndex(r=>!r.treaty&&!r.defeated),q=edit(s,v=>{v.gold+=12;meet(v,j)});return go(q,map,{type:'trade',rival:j})},
 vigil:(s,map)=>go(s,map,{type:'turn'}),
 roam:(s,map)=>{const {distance,adjacent}=G.geometryOf(s),at=s.expeditions[0].tile,t=map.find(t=>t.terrain==='grass'&&distance(t.i,at)===errand(s).done+2&&adjacent(t.i).some(k=>map[k].terrain==='grass'&&distance(k,at)===errand(s).done+1))||map.find(t=>t.terrain==='grass'&&distance(t.i,at)>=errand(s).need&&adjacent(t.i).some(k=>map[k].terrain==='grass')),k=adjacent(t.i).find(k=>map[k].terrain==='grass');
  return go(edit(s,v=>{const a=atlas(v);a.tile=k;a.mp=3;v.explored=[...new Set([...v.explored,k,t.i])].sort((x,y)=>x-y)}),map,{type:'move',unit:atlas(s).id,tile:t.i})}
}
const has=(s,q)=>q==='gold'||q==='science'?s[q]:q==='charge'?s.traveler.charge:s.cities[0][q]

test('the new worlds are complete, come after the first nineteen, and share no name, place or artifact',()=>{
 assert.deepEqual(G.DIMENSIONS.slice(0,19).map(w=>w.id),['eloi','hollow','plateau','wonderland','barsoom','atlantis','laputa','selenite','roc','emerald','erewhon','circe','flatland','blazing','borderland','purple','porcelain','morlock','farther']);
 assert.deepEqual(G.DIMENSIONS.slice(19),[...WORLDS]);
 const unique=list=>assert.equal(new Set(list).size,list.length);
 unique(G.DIMENSIONS.map(w=>w.id));unique(G.DIMENSIONS.map(w=>w.name));unique(G.DIMENSIONS.map(w=>w.source));unique(G.DIMENSIONS.flatMap(w=>w.choices.map(q=>q.artifact)));unique(G.DIMENSIONS.flatMap(w=>w.choices.map(q=>q.name)));
 unique(Object.values(G.COMPANIONS).map(c=>c.name));unique(Object.values(G.COMPANIONS).map(c=>c.mastery));
 for(const w of WORLDS){
  if(w.id==='ravenna')assert.equal(w.url,'https://www.cambridge.org/core/books/abs/cambridge-encyclopaedia-of-late-antique-art-and-archaeology/ravenna/F10A0A702AE00A944D823AFF3081D413');else assert.match(w.url,/^https:\/\/(www\.gutenberg\.org\/ebooks\/\d+|digital\.library\.upenn\.edu\/)/);assert.match(w.source,/ · .*(\d{3,4}|century|BCE)/);
  assert(w.text.length<=134&&w.note.note.length<=300,w.id);assert(existsSync(new URL('art/'+w.art.file,import.meta.url)));
  assert.equal(w.choices.length,3);for(const [i,q] of w.choices.entries()){assert(q.detail.length<=75,q.detail);assert(G.RELIC_FAMILIES.some(f=>f.id===q.family));assert.equal(q.charge,i===2?2:undefined);assert.equal(!!q.errand,i<2);assert.equal(!!q.recruit,i===2)}
  assert.notEqual(w.choices[0].errand[0],w.choices[1].errand[0]);assert.equal(w.choices[2].recruit,COMPANION(w).unit);
  assert(!JSON.stringify([w,COMPANION(w)]).includes('—'));
 }
 // No two worlds play the same: the pair of errands, gifts and companions all differ.
 unique(WORLDS.map(w=>w.choices.slice(0,2).map(q=>[q.errand[0],q.legacy||'',q.boon||'']).join('|')));
 unique(Object.values(G.COMPANIONS).map(c=>JSON.stringify([c.unit,c.journey,c.stats,c.gift||null])));
})
for(const w of WORLDS)for(const choice of [0,1])test(w.name+', '+w.choices[choice].name+': the preview is exact and the errand can be finished once by ordinary play',()=>{
 const f=fixture(w.id),pick=w.choices[choice],p=G.expeditionChoice(E,f.s,w,choice,f.site),[kind,need,pays,amount]=pick.errand;
 assert(p.affordable&&!p.requiresCity);assert.equal(p.charge,1);assert.deepEqual(p.errand,{kind,need,done:0,pays,amount});assert(G.expeditionBoonText(p).includes('Quest: '+ERRANDS[kind].text(need)+' for '+errandReward(p.errand)));
 const n=enter(f,choice),c=f.s.cities[0];
 assert.equal(n.gold,f.s.gold+p.gold-(pick.price||0));assert.equal(n.science,f.s.science+p.science);assert.equal(atlas(n).hp,80-p.hp+p.heal);assert.equal(n.traveler.charge,3);
 assert.equal(n.cities[0].food-c.food,p.food);assert.equal(n.cities[0].production-c.production,p.production);assert.equal(n.explored.length-f.s.explored.length,p.revealed);assert.equal(n.units.length,f.s.units.length);
 assert.deepEqual(G.expeditionLegacy(n),['food','production','gold','science'].map(k=>+(k===pick.legacy)));
 assert.equal(errand(n).done,0);assert(collectWatchEvents(f.s,n,f.map).find(q=>q.kind==='dimension').detail.includes('Quest 0/'+need));
 let s=n,steps=0;
 while(errand(s).turn===undefined){
  const before=s,was=errand(s).done;s=DO[kind](s,f.map);assert(errand(s).done>was,kind);assert(++steps<=need);
  if(errand(s).turn!==undefined){
   assert.equal(errand(s).turn,s.turn);assert.equal(errand(s).seen,undefined);assert(s.log.some(l=>l.text==='Errand done · '+w.name+' · '+errandReward(errand(s))+'.'));
   assert.match(G.expeditionBoonText(s.expeditions[0].boon,true),/Quest completed on turn \d+/);
   if(pays==='charge')assert.equal(s.traveler.charge,Math.min(s.traveler.max,before.traveler.charge+amount));else assert(has(s,pays)>=(pays==='gold'||pays==='science'?has(before,pays)-13:0)+(pays==='gold'||pays==='science'?amount:0));
   const again=DO[kind==='build'||kind==='vigil'?'vigil':kind](edit(s,v=>{v.expeditions[0].boon.errand.seen=[]}),f.map);assert.equal(errand(again).turn,errand(s).turn);assert(!again.log.slice(0,again.log.length-s.log.length).some(l=>l.text.startsWith('Errand done')))
  }
 }
 // The other road stays closed, and nothing that was frozen moved.
 assert(G.transition(E,edit(s,v=>{atlas(v).tile=f.site;atlas(v).mp=3}),f.map,{type:'expedition',tile:f.site,choice:1-choice}).error);assert.equal(f.s.expeditions,undefined)
})
test('no row or introduction runs longer than the longest of the first nineteen worlds, at the slow pace where numbers are biggest',()=>{
 const row=(w,i)=>{const f=fixture(w.id,{pace:'marathon'}),p=G.expeditionChoice(E,f.s,w,i,f.site);return (p.name+p.detail+G.expeditionBoonText(p,false,E)+(p.legacy?G.LEGACY_LABELS[p.legacy]+'/turn in capital':'')).length};
 const longest=Math.max(...G.DIMENSIONS.slice(0,19).flatMap(w=>[0,1,2].map(i=>row(w,i))));for(const w of WORLDS)for(const i of [0,1,2])assert(row(w,i)<=longest,w.id+' '+i+': '+row(w,i)+' > '+longest)
})
test('both ordinary choices of a world lead to different lasting results',()=>{
 for(const w of WORLDS){const a=enter(fixture(w.id),0),b=enter(fixture(w.id),1);assert.notDeepEqual([G.expeditionLegacy(a),a.gold,a.science,atlas(a).hp,errand(a).kind],[G.expeditionLegacy(b),b.gold,b.science,atlas(b).hp,errand(b).kind]);assert.notEqual(a.expeditions[0].artifact,b.expeditions[0].artifact)}
})
test('a choice with a price says so, refuses an empty purse, and spends exactly that',()=>{
 for(const w of WORLDS)for(const [i,q] of w.choices.entries())if(q.price){
  const f=fixture(w.id),p=G.expeditionChoice(E,f.s,w,i,f.site);assert(p.detail.endsWith('Costs '+q.price+' gold.'));
  const poor={...f,s:edit(f.s,s=>{s.gold=q.price-1})},t=G.expeditionChoice(E,poor.s,w,i,f.site);assert.equal(t.affordable,false);assert(t.detail.includes('you have '+(q.price-1)));
  const r=G.transition(E,poor.s,f.map,{type:'expedition',tile:f.site,choice:i});assert.equal(r.error,'This costs '+q.price+' gold');assert.equal(r.state,poor.s)
 }
})
test('Marathon pays more for the same errand; relic charges stay as they are',()=>{
 for(const w of WORLDS)for(const i of [0,1]){const f=fixture(w.id,{pace:'marathon'}),p=G.expeditionChoice(E,f.s,w,i,f.site),[,need,pays,amount]=w.choices[i].errand;assert.equal(p.errand.need,need);assert.equal(p.errand.amount,pays==='charge'?amount:amount*2)}
})
test('an errand never asks for more than the world still holds',()=>{
 const f=fixture('vineta'),none=edit(f.s,s=>{for(const r of s.rivals)r.treaty=true}),p0=G.expeditionChoice(E,none,world('vineta'),0,f.site);assert.equal(p0.errand.kind,'build');assert.equal(p0.errand.amount,30);assert(G.expeditionBoonText(p0).includes('Quest: finish 1 building for +30 gold'));
 const last=enter({...f,s:f.s},0),gone=edit(last,s=>{for(const r of s.rivals){r.defeated=true;r.units=[];r.cities=[]}}),done=go(gone,f.map,{type:'turn'});assert.notEqual(errand(done).turn,undefined,'nobody left to sign with');
})
test('a road stays worth taking when the world has run out of its errand',()=>{
 // Every errand that can run out has a spare that cannot.
 for(const w of WORLDS)for(const q of w.choices)if(q.errand){assert.equal(!!q.spare,!!ERRANDS[q.errand[0]].room,w.id+' '+q.name);if(q.spare)assert(!ERRANDS[q.spare[0]].room&&q.spare[0]!==q.errand[0])}
 // Every treaty is signed already: the silk still leaves something to do.
 const f=fixture('vineta',{pace:'marathon'}),whole={...f,s:edit(f.s,s=>{for(const r of s.rivals)r.treaty=true})},p=G.expeditionChoice(E,whole.s,world('vineta'),0,f.site);
 assert.deepEqual([p.errand.kind,p.errand.need,p.errand.pays,p.errand.amount],['build',1,'gold',60]);const s=enter(whole,0);assert.equal(errand(s).kind,'build');assert.notEqual(errand(DO.build(s,f.map)).turn,undefined)
})
test('Atlas must stop on a new place each time; standing still or walking the same hex counts once',()=>{
 const f=fixture('vineta');let s=DO.shores(enter(f,1),f.map);assert.equal(errand(s).done,1);const at=atlas(s).tile;
 s=go(s,f.map,{type:'turn'});assert.equal(errand(s).done,1);
 const near=G.adjacent(at).find(k=>!wet(f.map[k]));s=go(edit(s,v=>{atlas(v).tile=near;atlas(v).mp=3}),f.map,{type:'move',unit:atlas(s).id,tile:at});assert.equal(errand(s).seen.filter(k=>k===at).length,1)
})

test('Kaisa earns gold for each improvement and doubles it once the mill turns',()=>{
 const f=fixture('sampo');let s=enter(f,2);const id=s.units.find(u=>u.companion==='sampo').id,spots=G.adjacent(s.cities[0].tile).filter(k=>G.owners(s)[k]===0&&!wet(f.map[k]));assert(spots.length>=4);
 for(let i=0;i<4;i++){const q=edit(s,v=>{Object.assign(v.units.find(u=>u.id===id),{tile:spots[i],mp:2})}),r=go(q,f.map,{type:'improve',unit:id});assert.equal(r.gold-q.gold,i<3?6:12);assert.equal(!!r.units.find(u=>u.id===id).mastered,i>=2);s=r}
})
test('Marika answers the first treaty with each court from anywhere, and a renewed one pays nothing',()=>{
 const f=fixture('vineta');let s=enter(f,2);const id=s.units.find(u=>u.companion==='vineta').id,her=()=>s.units.find(u=>u.id===id),at=her().tile;
 const sign=j=>{s=go(edit(s,v=>{v.gold=50;v.rivals[j].treaty=false;meet(v,j)}),f.map,{type:'trade',rival:j})};
 assert.equal(her().type,'scout');sign(0);assert.equal(s.gold,50-12+20);assert.equal(her().journeyProgress,1);assert.equal(her().tile,at);assert(s.rivals[0].treaty);
 sign(0);assert.equal(s.gold,50-12);assert.equal(her().journeyProgress,1);
 assert(s.rivals.length>1);sign(1);assert(her().mastered);assert.equal(G.companionPerk(her(),E),'+40 gold per first treaty with a court');
 const plain=edit(f.s,v=>{v.gold=50;meet(v,0)});assert.equal(go(plain,f.map,{type:'trade',rival:0}).gold,38)
})
test('Hesper earns her morning by ending turns in a city, sees further and holds harder',()=>{
 const f=fixture('redoubt');let s=enter(f,2);const id=s.units.find(u=>u.companion==='redoubt').id,her=()=>s.units.find(u=>u.id===id);
 assert.equal(G.combatStats(her(),E).defense,G.combatStats({...her(),companion:null},E).defense+8);assert.equal(G.sightRadius(her(),E),2);
 const away=go(edit(s,v=>{v.units.find(u=>u.id===id).tile=G.adjacent(v.cities[0].tile).find(k=>!wet(f.map[k]))}),f.map,{type:'turn'});assert.equal(away.units.find(u=>u.id===id).journeyProgress,undefined);
 for(let i=0;i<10;i++)s=go(s,f.map,{type:'turn'});assert(her().mastered);assert.equal(G.sightRadius(her(),E),3);assert.equal(G.companionStats(her(),E)[3],14);assert(turnHeadline(s,s))
})
test('a companion’s numbers can be edited in Sprout, and rule books from before these worlds still give them their own',async()=>{
 const old=await createEngine(src),before=src.split('-- Some companions send something home')[0].replace(/,\n  "sampo"[^\n]*, any/g,', any');assert(!before.includes('"redoubt"'));old.replaceSource(before);
 for(const w of WORLDS){const u={companion:w.id,type:COMPANION(w).unit},m={...u,mastered:true};for(const q of [u,m]){assert.deepEqual(G.companionStats(q,old),G.companionStats(q,E));assert.equal(G.companionPerk(q,old),G.companionPerk(q,E))}assert.equal(G.companionJourney(u,old).goal,COMPANION(w).goal);assert.equal(G.companionJourney(u,E).goal,COMPANION(w).goal);
  const f=fixture(w.id);for(let i=0;i<3;i++)assert.deepEqual(G.expeditionChoice(old,f.s,w,i,f.site),G.expeditionChoice(E,f.s,w,i,f.site))}
 const mod=await createEngine(src);mod.replaceSource(src.replace('errand-pay : [amount scale | amount * scale]','errand-pay : [amount scale | amount * 5]').replace('"redoubt", [1, 0, 0, 8]','"redoubt", [1, 0, 0, 20]'));
 const f=fixture('sampo');assert.equal(G.expeditionChoice(mod,f.s,world('sampo'),1,f.site).errand.amount,90);assert.equal(G.companionStats({companion:'redoubt'},mod)[3],20)
})

test('saves keep an errand half done, copies stay equal, and a campaign from before opens and plays on',()=>{
 for(const w of WORLDS){
  const f=fixture(w.id),kind=w.choices[0].errand[0],s=w.choices[0].errand[1]>1?DO[kind](enter(f,0),f.map):enter(f,0),book={...G.newArchive(824201,true),branches:[{name:'Origin',history:[f.s,s]}]};
  const back=readSave(packValue(book)),q=back.branches[0].history.at(-1);assert.deepEqual(q,s);assert.deepEqual(go(G.freeze(q),f.map,{type:'turn'}),go(s,f.map,{type:'turn'}));assert.doesNotThrow(()=>E.intern(s))
 }
 // An older save: gates already linked, a finished journey without an errand, a companion from the first four.
 const f=fixture('eloi'),old=enter(f,0);assert.equal(old.expeditions[0].boon,undefined);const next=go(old,f.map,{type:'turn'});assert.deepEqual(next.expeditions,old.expeditions);assert.equal(G.dimensionFor(next,f.site).id,'eloi')
})
// Awaken twelve gates one after another, as the game links them.
const chain=(seed,scenario)=>{const s={seed,attunedGates:[],gatewayLinks:{},scenario},ids=[];for(let i=0;i<30;i++){const w=nextGatewayWorld(s);if(!w)break;s.attunedGates.push(i);s.gatewayLinks[i]=w.id;ids.push(w.id)}return ids};
test('a new journey meets these worlds beside all of the others; a campaign under way keeps the worlds it began with',()=>{
 const ours=new Set(WORLDS.map(w=>w.id)),older=['flatland','blazing','borderland','purple'],wells=['porcelain','morlock','farther'],all=19+WORLDS.length;
 const fresh=scenarioSettings({id:'gateway',culture:true,moreWorlds:WORLDS.length}),before={...fresh};delete before.moreWorlds;const first={...before};delete first.wellsWorlds;
 assert.equal(fresh.moreWorlds,WORLDS.length);assert.deepEqual([fresh,before,first,{}].map(scenario=>gatewayWorldCount({scenario})),[all,19,16,12]);
 const at=(ids,list)=>ids.slice(0,12).flatMap((id,i)=>list.includes(id)?[i]:[]),firsts=new Set();
 for(const seed of [0,5,824199,824201,102312]){
  const ids=chain(seed,fresh);assert.equal(new Set(ids).size,all);assert.equal(ids.length,all);firsts.add(ids[3]);
  assert.deepEqual(at(ids,wells),[1,4,7]);assert.deepEqual(at(ids,older),[2,5,8,10]);assert.deepEqual(at(ids,[...ours]).slice(0,3),[3,6,9]);assert(!ours.has(ids[0]));
  // Without the note in its scenario nothing of ours appears, and the order is the one it had.
  for(const [scenario,n] of [[before,19],[first,16],[{},12]]){const old=chain(seed,scenario);assert.equal(old.length,n);assert(old.every(id=>!ours.has(id)))}
  // A campaign that knew fewer of them never meets a later one.
  assert.deepEqual(new Set(chain(seed,{...before,moreWorlds:1}).filter(id=>ours.has(id))),new Set([WORLDS[0].id]));assert.equal(chain(seed,{...before,moreWorlds:999}).length,19+LEGACY_WORLDS.length)
 }
 assert(firsts.size>=2);
 // Settings read again keep their answer, whichever kind of campaign they came from.
 for(const c of [fresh,before,first,{id:'gateway'}])assert.equal(scenarioSettings({...c}).moreWorlds,c.moreWorlds);for(const c of [before,first])assert.equal(scenarioSettings({...c,culture:true}).moreWorlds,undefined);assert.equal(scenarioSettings({...fresh,culture:true}).moreWorlds,WORLDS.length);
 assert.equal(G.newLanding(5,{id:'gateway',culture:true}).scenario.moreWorlds,LEGACY_WORLDS.length);assert.equal(G.newLanding(5,{id:'gateway',culture:true,moreWorlds:WORLDS.length}).scenario.moreWorlds,WORLDS.length)
})
test('rivals take no part: an open errand changes nothing for them or for the player until it is done',()=>{
 for(const w of WORLDS){const f=fixture(w.id,{size:'large'}),bare=s=>edit(s,v=>{delete v.expeditions[0].boon.errand});let b=enter(f,0),a=bare(b);
  for(let i=0;i<3;i++){a=go(a,f.map,{type:'turn'});b=go(b,f.map,{type:'turn'})}
  assert.equal(errand(b).turn,undefined);assert.deepEqual(bare(b),a);assert(b.rivals.length>=3&&b.rivals.every(r=>!r.expeditions&&!r.units.some(u=>u.companion)))}
})
test('Watch picks among all three roads by its own focus, and its scenes use pictures that exist',()=>{
 for(const w of WORLDS){
  const chosen=new Set();
  for(const focus of ['science','commerce','growth','industry','expansion','military','balanced'])for(const hurt of [45,100]){const f=fixture(w.id),s=edit(f.s,v=>{atlas(v).hp=hurt}),r=watchStep(E,s,f.map,focus),e=r.state.expeditions?.[0];assert(e,w.id+' '+focus);assert.equal(e.world,w.id);chosen.add(e.choice)}
  assert(chosen.size>=2,w.id+' '+[...chosen]);
  const f=fixture(w.id),n=enter(f,2),event=collectWatchEvents(f.s,n,f.map).find(q=>q.kind==='dimension'),scene=sceneRecipe(event,n);assert.equal(scene.companion,COMPANION(w).art);assert(scene.companion>=0&&scene.companion<4);assert.equal(scene.art.file,w.art.file)
 }
})
test('Watch plays whole campaigns through the new worlds and finishes errands on the way, the same each time',()=>{
 const play=seed=>{const start=watchStart(E,seed,{story:true,scenario:{id:'gateway',region:'aegean',rivals:2,victory:'sandbox',difficulty:'easy',expandedWorlds:true,wellsWorlds:true,moreWorlds:WORLDS.length}});let s=start.state;while(s.turn<34&&!s.victory)s=watchStep(E,s,start.map,'balanced').state;return s};
 let visited=0,done=0;for(const seed of [824201,824205,824210]){const s=play(seed);for(const e of s.expeditions||[])if(WORLDS.some(w=>w.id===e.world)){visited++;if(e.boon.errand?.turn!==undefined)done++}}
 assert(visited>=2,'visited '+visited);assert(done>=1,'done '+done);assert.deepEqual(play(824201),play(824201))
})
test('the encyclopedia shows every new companion with a portrait that exists',()=>{
 const rows=catalogEntries(G,E,G.newLanding(824201,{id:'sandbox'}));for(const w of WORLDS){const r=rows.find(r=>r.id==='companion-'+w.id);assert.equal(r.name,COMPANION(w).name);assert(r.description.includes(G.companionPerk({companion:w.id},E)));const latest=['ravenna','twain-court'].includes(w.id),fresh=['ladyland','lucian'].includes(w.id);assert(unitArt(r).includes(latest?'companions-v173.webp':fresh?'companions-v126.webp':'companions-v123.webp'));assert(unitArt(r).includes(latest||fresh?'--size:200% 100%':'--size:300% 100%'));assert.equal(r.mastery.goal,COMPANION(w).goal)}
})

test('Ladyland and Lucian leave the original 22-world save pool and all its gate links unchanged',()=>{
 const old=chain(824201,{wellsWorlds:true,moreWorlds:3});
 assert.equal(old.length,22);assert(!old.includes('ladyland')&&!old.includes('lucian'));
 const fresh=chain(824201,{wellsWorlds:true,moreWorlds:5});
 assert.equal(fresh.length,24);assert(fresh.includes('ladyland')&&fresh.includes('lucian'));
})
test('Nabila earns science on her own improvements and masters the solar workshop',()=>{
 const f=fixture('ladyland');let s=enter(f,2);const id=s.units.find(u=>u.companion==='ladyland').id;
 const spots=G.adjacent(s.cities[0].tile).filter(k=>G.owners(s)[k]===0&&!wet(f.map[k]));
 assert(spots.length>=4);
 for(let i=0;i<4;i++){const q=edit(s,v=>{Object.assign(v.units.find(u=>u.id===id),{tile:spots[i],mp:2})});
  s=go(q,f.map,{type:'improve',unit:id});assert.equal(s.science,q.science+4);
 }
 const n=s.units.find(u=>u.id===id);assert(n.mastered);assert.equal(G.companionStats(n,E)[2],4);assert.equal(G.companionGift(n,E).science,8)
})
test('Thales earns science only for hexes his own exploration reveals',()=>{
 const f=fixture('lucian');let s=enter(f,2),id=s.units.find(u=>u.companion==='lucian').id;
 const u=()=>s.units.find(u=>u.id===id);
 assert.equal(G.sightRadius(u(),E),3);
 for(let i=0;i<6&&!u().mastered;i++){
  let moved=false;search:for(const tile of f.map.filter(t=>t.terrain==='grass'&&!s.explored.includes(t.i)))for(const k of G.geometryOf(s).adjacent(tile.i)){
   if(f.map[k].terrain!=='grass')continue;
   const q=edit(s,v=>{Object.assign(v.units.find(x=>x.id===id),{tile:k,mp:3});v.explored=[...new Set([...v.explored,k,tile.i])].sort((a,b)=>a-b)});
   const r=G.transition(E,q,f.map,{type:'move',unit:id,tile:tile.i});
   if(r.error||r.state.explored.length<=q.explored.length)continue;
   const gained=r.state.explored.length-q.explored.length,before=q.units.find(x=>x.id===id);
   assert.equal(r.state.science,q.science+Math.floor(((before.work||0)+gained)/5)*3);
   s=r.state;moved=true;break search
  }
  if(!moved)throw Error('No frontier for navigator')
 }
 assert(u().mastered);assert.equal(G.companionGift(u(),E).science,6)
})

test('new gate batch requires explicit count seven; old unversioned default and previous prefixes remain frozen',()=>{
 assert.deepEqual(LEGACY_WORLDS.map(w=>w.id),['sampo','vineta','redoubt','ladyland','lucian']);assert.equal(WORLDS.length,7);const old=G.newLanding(824192,{id:'gateway',culture:true}),modern=G.newLanding(824192,{id:'gateway',culture:true,moreWorlds:7});assert.equal(old.scenario.moreWorlds,5);assert.equal(modern.scenario.moreWorlds,7);
 assert.equal(gatewayWorldCount(old),24);assert.equal(gatewayWorldCount(modern),26);assert(!chain(824192,old.scenario).includes('ravenna'));assert.equal(chain(824192,modern.scenario)[3],'ravenna');assert.equal(chain(824193,modern.scenario)[3],'twain-court');assert.equal(gatewayWorldCount({scenario:{wellsWorlds:true,moreWorlds:999}}),24);
});
test('Lucius and Beatrice earn genuine distinctive gifts by their own work, and Journal retains both original notes',()=>{
 const a=fixture('ravenna'),b=fixture('twain-court');let s=enter(a,2),id=s.units.find(u=>u.companion==='ravenna').id;
 for(const j of [0,1]){const q=edit(s,v=>{v.gold=99;v.rivals[j].treaty=false;meet(v,j)});s=go(q,a.map,{type:'trade',rival:j});assert.equal(s.science-q.science,8)}
 assert(s.units.find(u=>u.id===id).mastered);assert.match(G.companionPerk(s.units.find(u=>u.id===id),E),/\+16 science per first treaty/);const copy=edit(s,v=>{v.gold=99;v.rivals[1].treaty=false;meet(v,1)});assert.equal(go(copy,a.map,{type:'trade',rival:1}).science,copy.science);
 assert(visitedNotes(G.DIMENSIONS,s.expeditions).some(q=>q.entry.title==='The ledgers survive the crown'));
 s=enter(b,2);id=s.units.find(u=>u.companion==='twain-court').id;const spots=G.adjacent(s.cities[0].tile).filter(k=>G.owners(s)[k]===0&&!wet(b.map[k]));assert(spots.length>=4);
 for(let i=0;i<4;i++){const q=edit(s,v=>{v.society={...G.society(v),cohesion:30};Object.assign(v.units.find(u=>u.id===id),{tile:spots[i],mp:2})});s=go(q,b.map,{type:'improve',unit:id});assert.equal(G.society(s).cohesion,32)}
 assert(s.units.find(u=>u.id===id).mastered);assert.match(G.companionPerk(s.units.find(u=>u.id===id),E),/\+4 cohesion per improvement/);assert(visitedNotes(G.DIMENSIONS,s.expeditions).some(q=>q.entry.title==='Whose progress?'));
});
