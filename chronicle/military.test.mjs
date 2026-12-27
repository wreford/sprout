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
 s.units.push(u);s.rivals[0].war=true;s.rivals[0].defeated=false;s.rivals[0].cities=[city];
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
 const s=fixture(),c=s.cities[0],u={id:916,type:'warrior',tile:c.tile,home:c.id,mp:2,hp:78,xp:6};
 s.units.push(u);s.gold=100;s.techs=['masonry','bronze'];const offer=G.upgradeOffer(E,s,u);assert.equal(offer.cost,12);assert(offer.ready);
 const order=unitOrder(E,s,map,u,'military',null,{trainMilitary:true});assert.equal(order.type,'upgrade-unit');
 const n=G.transition(E,s,map,order);assert.equal(n.error,'');const v=n.state.units.find(x=>x.id===u.id);
 assert.equal(v.type,'spearman');assert.equal(v.home,u.home);assert.equal(v.hp,78);assert.equal(v.xp,6);assert.equal(v.mp,0);assert.equal(n.state.gold,88);assert.equal(u.type,'warrior');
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
