import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';
import {ARM_KEYS,ARMS,tacticalReference} from './military.js';import {productionChoices} from './automation-policy.js';import {automationEnabled,unitOrder} from './automation.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src),map=G.makeMap(824199);
function fixture(){const s=G.clone(G.newLanding(824199));s.landing=false;s.cities=G.clone(G.newWorld().cities);s.campaign={version:2,freeplay:true};s.rivals.forEach(r=>{r.war=false;r.units=[];r.cities=[];r.defeated=true});s.explored=map.map(t=>t.i);return s}
test('eight unit technologies and production paths are real, with distinct movement and cost',()=>{
 const s=fixture(),c=s.cities[0];assert.equal(ARM_KEYS.length,8);assert(existsSync(new URL('art/military-minis-v46.webp',import.meta.url)));
 for(const key of ARM_KEYS){const p=G.PROJECTS[key],a=ARMS[key];assert(!G.availableProject(s,c,key));s.techs.push(...G.researchPath(s,p.req).filter(t=>!s.techs.includes(t)));assert(G.availableProject(s,c,key));assert.equal(G.combatStats({type:key}).range,a.range);assert.equal(G.movement({type:key}),a.mp)}
 for(const key of ARM_KEYS){const q=G.clone(s);q.cities[0].project=key;q.cities[0].production=G.PROJECTS[key].cost;const n=G.transition(E,q,map,{type:'turn'});assert.equal(n.error,'');assert(n.state.units.some(u=>u.type===key&&u.mp===ARMS[key].mp&&u.hp===100));assert(!q.units.some(u=>u.type===key))}
});
test('tactical rules agree with pure reference for all troop matchups, including old rule source',async()=>{
 const keys=['warrior','archer','cavalry','traveler',...ARM_KEYS];const old=await createEngine(src);old.replaceSource(src.split('-- Tactical matchup')[0]);
 for(const a of keys)for(const b of keys){assert.equal(E.run('tactical-bonus',[a,b,false]),tacticalReference(a,b));assert.equal(old.runPolicy('tactical-bonus',[a,b,false]),tacticalReference(a,b))}
 assert.equal(E.run('tactical-bonus',['cannon','',true]),25);assert.equal(E.run('tactical-bonus',['trebuchet','',true]),22);
});
test('three-hex cannon attack cannot capture cities; preview equals actual transition',()=>{
 const s=fixture(),from=s.cities[0].tile,to=G.around(from,3).find(k=>G.distance(from,k)===3&&map[k].terrain==='grass');
 const u={id:912,type:'cannon',tile:from,mp:2,hp:100},city={id:913,tile:to,name:'Enemy city',pop:1,buildings:[],hp:18};
 s.units=[u];s.rivals[0].war=true;s.rivals[0].defeated=false;s.rivals[0].cities=[city];
 const t=G.combatTargets(s,u).find(t=>t.id===city.id);assert(t);const p=G.attackPreview(s,map,u,t,E);assert.equal(p.bonus,25);assert.equal(p.counter,0);assert.equal(p.targetHP,1);
 const n=G.transition(E,s,map,{type:'attack',unit:u.id,target:city.id,rival:0,kind:'city'});assert.equal(n.error,'');assert.equal(n.state.rivals[0].cities[0].hp,1);assert.equal(s.rivals[0].cities[0].hp,18);
});
test('new units respect automation toggle and military training limits',()=>{
 const s=fixture(),c=s.cities[0];s.techs=G.TECHS.map(t=>t.id);
 const projects=Object.entries(G.PROJECTS).filter(([k])=>ARM_KEYS.includes(k));
 assert.equal(productionChoices(E,s,c,projects,{train:true,trainMilitary:false}).length,0);
 const choices=productionChoices(E,s,c,projects,{train:true,trainMilitary:true});assert.equal(choices.length,8);assert(choices.every(c=>c.category==='military'));
 assert(automationEnabled({military:true},{type:'knight'}));assert(!automationEnabled({military:false},{type:'knight'}));
 s.units.push({id:999,type:'knight',tile:c.tile,mp:3});assert.equal(productionChoices(E,s,c,projects,{train:true,trainMilitary:true}).length,0)
});
test('upgrading keeps identity, health, veteran rank and home; costs quoted gold and movement',()=>{
 const s=fixture(),c=s.cities[0],u={id:916,type:'warrior',tile:c.tile,home:c.id,mp:2,hp:78,xp:6,specialty:'guardian'};
 s.units.push(u);s.gold=100;s.techs=['masonry','bronze'];const offer=G.upgradeOffer(E,s,u);assert.equal(offer.cost,12);assert(offer.ready);
 const order=unitOrder(E,s,map,u,'military',null,{trainMilitary:true});assert.equal(order.type,'upgrade-unit');
 const n=G.transition(E,s,map,order);assert.equal(n.error,'');const v=n.state.units.find(x=>x.id===u.id);
 assert.equal(v.type,'spearman');assert.equal(v.home,u.home);assert.equal(v.hp,78);assert.equal(v.xp,6);assert.equal(v.specialty,'guardian');assert.equal(v.mp,0);assert.equal(n.state.gold,88);assert.equal(u.type,'warrior');
 const far=G.clone(s);far.units.find(x=>x.id===u.id).tile=G.adjacent(c.tile)[0];assert(G.transition(E,far,map,order).error);
});

test('fast game-state copy preserves JSON data semantics and does not mutate snapshots',()=>{
 const input=JSON.parse('{"__proto__":{"owned":true},"array":[1,null,{"nested":4}],"neg":0}');
 input.array.push(undefined,NaN,-0);input.extra=undefined;input.date=new Date(0);
 const expected=JSON.parse(JSON.stringify(input)),actual=G.clone(input);
 assert.deepEqual(actual,expected);assert(Object.hasOwn(actual,'__proto__'));assert.equal(Object.getPrototypeOf(actual),Object.prototype);
 actual.array[2].nested=5;assert.equal(input.array[2].nested,4);
 const serial=G.newLanding(824199);assert.deepEqual(G.clone(serial),JSON.parse(JSON.stringify(serial)));assert(Object.isFrozen(serial));
 const custom=[1,2];custom.toJSON=()=>['custom'];assert.deepEqual(G.clone(custom),['custom'])
});

test('terrain varies by troop type, fortification and terrain; legacy Sprout source agrees',async()=>{
 const old=await createEngine(src);old.replaceSource(src.split('-- Terrain and comrades')[0]);
 for(const terrain of Object.keys(G.TERRAIN))for(const type of ['warrior','knight'])for(const fortified of [true,false]){
  const u={type,fortified};const expected=G.terrainCover(terrain,u);assert.equal(G.terrainCover(terrain,u,E),expected);assert.equal(G.terrainCover(terrain,u,old),expected)
 }
 assert.equal(G.terrainCover('forest',{type:'warrior',fortified:true},E),20);
 assert.equal(G.terrainCover('forest',{type:'knight'},E),5);
 assert.equal(G.terrainCover('grass',{type:'warrior'},E),0)
});

test('nearby military support affects actual combat, bounded and visible on both sides',()=>{
 const s=fixture(),from=s.cities[0].tile,to=G.adjacent(from)[0],u={id:951,type:'warrior',tile:from,mp:2,hp:100},enemy={id:952,type:'warrior',tile:to,mp:2,hp:100};
 s.units=[u];s.rivals[0].war=true;s.rivals[0].units=[enemy];s.rivals[0].defeated=false;
 const target=()=>G.combatTargets(s,u).find(t=>t.id===enemy.id),base=G.attackPreview(s,map,u,target(),E);
 s.units.push({id:953,type:'archer',tile:from,mp:0,hp:100},{id:954,type:'builder',tile:from,mp:2,hp:100});
 const withAlly=G.attackPreview(s,map,u,target(),E);assert.equal(withAlly.support,3);assert.equal(withAlly.damage,base.damage+3);assert(withAlly.counter<base.counter);
 s.rivals[0].units.push({id:955,type:'spearman',tile:to,mp:0,hp:100});
 const both=G.attackPreview(s,map,u,target(),E);assert.equal(both.enemySupport,3);assert.equal(both.damage,base.damage);
 assert.deepEqual(both,G.attackPreview(s,map,u,target()));
 const result=G.transition(E,s,map,{type:'attack',unit:u.id,target:enemy.id,rival:0,kind:'unit'});
 assert.equal(result.error,'');assert.equal(result.state.units.find(v=>v.id===u.id).hp,both.remainingHP);assert.equal(result.state.rivals[0].units.find(v=>v.id===enemy.id).hp,both.targetHP);
 assert.equal(s.units[0].hp,100)
});

test('unit bonds grow at most once per turn, persist, require proximity, and do not add chores',()=>{
 let s=fixture();const from=s.cities[0].tile,to=G.adjacent(from)[0],u={id:961,type:'warrior',tile:from,mp:2,hp:100},ally={id:962,type:'archer',tile:from,mp:2,hp:100};
 s.units=[u,ally];s.rivals[0].war=true;s.rivals[0].defeated=false;
 const fight=(id,turn)=>{s.turn=turn;for(const v of s.units){v.hp=100;v.mp=2}const enemy={id:963,type:'warrior',tile:to,mp:2,hp:100};s.rivals[0].units=[enemy];const r=G.transition(E,s,map,{type:'attack',unit:id,target:enemy.id,rival:0,kind:'unit'});assert.equal(r.error,'');s=G.clone(r.state)};
 fight(u.id,1);assert.deepEqual(s.units[0].bond,{id:ally.id,level:1,turn:1});assert.equal(G.formation(s.units,s.units[0],E).strength,5);
 fight(ally.id,1);assert.equal(s.units[0].bond.level,1);
 fight(u.id,2);fight(u.id,3);assert.equal(s.units[0].bond.level,3);assert.equal(s.units[1].bond.level,3);assert.equal(G.formation(s.units,s.units[0],E).strength,9);
 const saved=JSON.parse(JSON.stringify(s));assert.deepEqual(saved.units[0].bond,s.units[0].bond);
 saved.units[1].tile=G.around(from,3).find(k=>G.distance(k,from)===3);assert.equal(G.formation(saved.units,saved.units[0],E).strength,0);
 assert.equal(G.formation([saved.units[0]],saved.units[0],E).level,0)
});

test('veteran specialties are permanent, optional and affect actual stats and recovery',async()=>{
 const s=fixture(),c=s.cities[0],u={id:971,type:'warrior',tile:c.tile,home:c.id,mp:2,hp:40,xp:6};
 s.units=[u];assert(G.canSpecialize(u));const order={type:'specialize',unit:u.id,key:'survivor'};
 const promoted=G.transition(E,s,map,order);assert.equal(promoted.error,'');assert.equal(promoted.state.units[0].specialty,'survivor');assert.equal(promoted.state.units[0].mp,2);assert.equal(s.units[0].specialty,undefined);
 assert(G.transition(E,promoted.state,map,{...order,key:'guardian'}).error);assert(!G.canSpecialize({...u,xp:5}));
 const fort=G.transition(E,promoted.state,map,{type:'fortify',unit:u.id});assert.equal(fort.error,'');const t=G.transition(E,fort.state,map,{type:'turn'});assert.equal(t.error,'');assert.equal(t.state.units[0].hp,75);
 const old=await createEngine(src);old.replaceSource(src.split('-- At Veteran rank')[0]);
 for(const key of Object.keys(G.SPECIALTIES)){const v={...u,specialty:key};assert.deepEqual(G.combatStats(v,E),G.combatStats(v));assert.deepEqual(G.specialtyStats(v,old),G.specialtyStats(v))}
 assert.equal(G.combatStats({...u,specialty:'vanguard'},E).attack,G.combatStats(u,E).attack+6);
 assert.equal(G.combatStats({...u,specialty:'guardian'},E).defense,G.combatStats(u,E).defense+16);
 const cpu=unitOrder(E,s,map,u,'military',null,{trainMilitary:true});assert.deepEqual(cpu,{type:'specialize',unit:u.id,key:'survivor'});
 assert.notEqual(unitOrder(E,s,map,u,'military',null,{trainMilitary:false})?.type,'specialize');
});
