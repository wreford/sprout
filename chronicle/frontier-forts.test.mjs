import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';import {watchStart} from './watch-model.js';import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';import {readSave,saveText} from './world-saves.js';import {DEFAULT_AUTO,planAutomation} from './automation.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source),step=(s,map,action,e=E)=>G.transition(e,G.freeze(s),map,action),go=(s,map,action,e=E)=>{const q=step(s,map,action,e);assert.equal(q.error,'');return q.state};
const cfg={id:'random',size:'compact',region:'nile',rivals:2,victory:'sandbox',fieldworks:1,tacticalRules:2};
function fixture(){
 const a=G.newArchive(824201,true,cfg),l=G.current(a),map=G.campaignMap(l),s=G.clone(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}));s.techs=['masonry','bronze','field-engineering'];
 const k=G.geometryOf(s).adjacent(s.cities[0].tile).find(k=>G.owners(s)[k]===0&&!map[k].resource&&!map[k].site&&!['water','mountain'].includes(map[k].terrain));
 assert.notEqual(k,undefined);const id=s.nextId++;s.units.push({id,type:'builder',tile:k,mp:2,home:s.cities[0].id});
 return {a,s,map,k,id}
}
test('field engineering technology is only exposed and researchable in marked fresh worlds, explicitly next jumps and Watch; old archived world unchanged',()=>{
 const old=G.newArchive(824201,true,{...cfg,fieldworks:undefined}),s=G.current(old),modern=G.newLanding(824201,cfg);assert.equal(s.fieldworks,undefined);assert.equal(modern.fieldworks,1);assert.equal(G.techCatalog(modern).length,G.techCatalog(s).length+1);
 assert(!G.techCatalog(s).some(t=>t.id==='field-engineering'));assert.equal(G.researchPath(s,'field-engineering'),null);assert(G.researchPath(modern,'field-engineering').includes('bronze'));
 const {map,s:built}=fixture();let marked=G.clone(built);marked.techs=['bronze','masonry'];assert(!G.improvementKinds(E,marked,map[built.units.at(-1).tile]).includes('fort'));
 marked=G.clone(go(marked,map,{type:'research',tech:'field-engineering'}));marked.science=G.researchQuote(E,marked,G.FIELD_ENGINEERING).cost;marked=go(marked,map,{type:'turn'});assert(marked.techs.includes('field-engineering'));
 assert.equal(watchStart(E,824201,{scenario:cfg}).state.fieldworks,1);assert.equal(G.rivalPerspective(marked,0).fieldworks,1);
 const a=beginSaga(G,old,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(a));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';const result=advanceSaga(G,E,G.commit(a,G.freeze(q)),{evacuate:true,fieldworks:1});assert.equal(result.error,'');assert.equal(G.current(result.archive).fieldworks,1);assert.equal(G.current(openSagaChapter(G,result.archive,'stranded').archive).fieldworks,undefined);
});
test('real builder order spends remaining movement and one land use slot with no extra yield or resource sacrifice; automatic builders exclude forts',()=>{
 const {a,s,map,k,id}=fixture(),before=G.yields(E,s,map,k),quote=G.improvementPreviews(E,s,map,k).find(v=>v.kind==='fort');assert.deepEqual(quote.delta,[0,0,0]);assert.equal(quote.cover,8);assert.equal(quote.connects,false);assert(!G.improvementProspectReader(E,s,map)(k).some(v=>v.kind==='fort'));
 const fort=go(s,map,{type:'improve',unit:id,kind:'fort'});assert.equal(fort.improvements[k],'fort');assert.equal(fort.units.find(u=>u.id===id).mp,0);assert.deepEqual(G.yields(E,fort,map,k),before);assert.equal(s.improvements[k],undefined);assert(step(fort,map,{type:'improve',unit:id,kind:'fort'}).error);
 for(const changes of [{resource:'grain'},{resource:'ore'},{site:true},{terrain:'water'},{terrain:'mountain'}]){
  const blocked=map.map(t=>t.i===k?{...t,...changes}:t);assert(!G.improvementKinds(E,s,blocked[k]).includes('fort'));assert(step(s,blocked,{type:'improve',unit:id,kind:'fort'}).error)
 }
 const city=G.clone(s);city.units.find(u=>u.id===id).tile=city.cities[0].tile;assert(step(city,map,{type:'improve',unit:id,kind:'fort'}).error);
 const old=G.clone(s);delete old.fieldworks;assert(step(old,map,{type:'improve',unit:id,kind:'fort'}).error);
 const oldTech=G.clone(s);oldTech.techs=['bronze'];assert(step(oldTech,map,{type:'improve',unit:id,kind:'fort'}).error);
 const loaded=G.current(readSave(saveText(G.commit(a,fort))));assert.deepEqual(loaded.improvements,fort.improvements);assert.equal(loaded.fieldworks,1);
});
test('fort defensive cover applies once to either occupier, exact combat quote/reducer, not civilian/city/neighbor and old states unaffected',()=>{
 const {s,map,k,id}=fixture(),built=G.clone(go(s,map,{type:'improve',unit:id,kind:'fort'})),geo=G.geometryOf(s),from=geo.adjacent(k).find(k=>!['water','mountain'].includes(map[k].terrain)&&k!==s.cities[0].tile),r=built.rivals[0];
 const attacker={id:built.nextId++,type:'swordsman',tile:from,mp:2,hp:100},defender={id:built.nextId++,type:'warrior',tile:k,mp:2,hp:100};
 built.units.push(attacker);r.units=[defender];r.war=true;r.defeated=false;built.explored=[...new Set([...built.explored,from,k])];
 const target={...defender,kind:'unit',rival:0},q=G.attackPreview(built,map,attacker,target,E),plain=G.clone(built);delete plain.improvements[k];const p=G.attackPreview(plain,map,attacker,target,E);
 assert.equal(q.fortDefense,8);assert.equal(q.terrainDefense,p.terrainDefense+8);assert.equal(p.damage-q.damage,8);
 const attack=go(built,map,{type:'attack',unit:attacker.id,rival:0,target:defender.id,kind:'unit'});assert.equal(attack.rivals[0].units.find(u=>u.id===defender.id).hp,q.targetHP);
 assert.equal(G.fieldworkCover(built,{...defender,type:'builder'},E),0);assert.equal(G.fieldworkCover(built,{...defender,kind:'city'},E),0);assert.equal(G.fieldworkCover(built,attacker,E),0);
 const occupied=G.clone(built);occupied.units.find(u=>u.id===attacker.id).tile=k;occupied.rivals[0].units[0].tile=from;const reverse=G.attackPreview(occupied,map,occupied.units.find(u=>u.id===attacker.id),{...occupied.rivals[0].units[0],kind:'unit',rival:0},E);assert.equal(reverse.counterFortDefense,8);
 assert.equal(G.tileCover(occupied,map,occupied.units.find(u=>u.id===attacker.id),E),G.terrainCover(map[k].terrain,attacker,E)+8);
 const old=G.clone(built);delete old.fieldworks;assert.deepEqual(G.attackPreview(old,map,attacker,target,E),p);
 const mirrored=G.rivalPerspective(built,0);assert.equal(G.fieldworkCover(mirrored,defender,E),8);
 const original=readFileSync(new URL('game.sp',import.meta.url),'utf8').split('\n-- A frontier fort grants')[0];const previous=G.fortCoverValue({source:original});assert.equal(previous,8);
});
test('actual shared military planner chooses a safer fort instead of the otherwise preferred plain retreat',()=>{
 const landing=G.newLanding(824199,{id:'sandbox',fieldworks:1,tacticalRules:2}),map=G.campaignMap(landing).map(t=>({...t,terrain:'grass',resource:'',site:false})),geo=G.geometryOf(landing),s=G.clone(go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id})),home=s.cities[0].tile,foe=geo.adjacent(home)[0],second=geo.adjacent(home)[1];
 s.campaign={version:2,freeplay:true};s.rivals.forEach(r=>{r.war=false;r.units=[];r.cities=[];r.defeated=true});
 s.units=[{id:801,type:'warrior',tile:home,mp:2,hp:35}];s.rivals[0].war=true;s.rivals[0].defeated=false;s.rivals[0].units=[{id:901,type:'knight',tile:foe,mp:3,hp:100},{id:902,type:'archer',tile:second,mp:2,hp:100}];s.explored=map.map(t=>t.i);
 const settings={...DEFAULT_AUTO,military:true,attack:true,heal:true,patrol:true,scouts:false,builders:false};
 const base=planAutomation(E,G.freeze(G.clone(s)),map,settings);assert.equal(base.steps[0].tile,128);
 s.improvements[158]='fort';assert.equal(G.owners(s)[158],0);const plan=planAutomation(E,G.freeze(s),map,settings);assert.equal(plan.steps[0].tile,158);assert.equal(plan.steps[1].type,'fortify');assert.equal(plan.state.units[0].tile,158);
});
test('a later valid settlement incorporates an existing fort without leaving a stacked city improvement',()=>{
 const {s,map}=fixture(),k=map.find(t=>!t.resource&&!t.site&&!G.settlementReason(s,map,t.i))?.i;assert.notEqual(k,undefined);
 s.improvements[k]='fort';const settler=s.nextId++;s.units.push({id:settler,type:'settler',tile:k,mp:2});const next=go(s,map,{type:'settle',unit:settler});assert(next.cities.some(c=>c.tile===k));assert.equal(next.improvements[k],undefined);assert.equal(s.improvements[k],'fort');
});
