import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {productionOptions,cityProductionAdvice} from './production-view.js';
import {developmentAgenda,DEFAULT_AUTO} from './automation.js';
import {unitNeedsOrder} from './turn-review.js';
import {rosterUnits} from './map-options.js';
import {catalogEntries,unitArt} from './unit-browser.js';
import {unitMapArtIndex} from './map-view.js';
import {watchStart} from './watch-model.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source),key='field-physician';
const config={id:'sandbox',size:'compact',rivals:2,pace:'standard',fieldCare:1,culture:true};
const go=(s,a,e=E)=>{const r=G.transition(e,s,G.campaignMap(s),a);assert.equal(r.error,'');return r.state};
function fresh(enabled=true){let s=G.newLanding(824201,{...config,fieldCare:enabled?1:0});s=G.clone(go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));s.techs=['medicine','mathematics','writing','masonry'];s.cities[0].project=null;return s}
function add(s,type,tile,extra={}){const u={id:s.nextId++,type,tile,mp:G.movement({type}),home:s.cities[0].id,...extra};s.units.push(u);return u}
test('fresh marker enables Medicine physician real training, old save remains unchanged and no manual order requests',()=>{
 let s=fresh(false),c=s.cities[0];assert(!G.availableProject(s,c,key));assert(!catalogEntries(G,E,s).some(r=>r.type===key));assert(G.transition(E,s,G.campaignMap(s),{type:'project',city:c.id,project:key}).error);
 s=fresh();c=s.cities[0];assert(G.availableProject(s,c,key));assert.equal(G.projectCost(E,s,key),32);s=G.clone(go(s,{type:'project',city:c.id,project:key}));s.cities[0].production=G.projectCost(E,s,key);s=go(s,{type:'turn'});const p=s.units.find(u=>u.type===key);assert(p);assert(!G.isMilitary(p));assert.equal(G.movement(p),2);assert(!unitNeedsOrder(s,p));assert.equal(rosterUnits(s.units,new Set(),()=>false,'all').find(u=>u.unit.id===p.id).status,'support');assert(!rosterUnits(s.units,new Set(),()=>false,'ready').some(u=>u.unit.id===p.id));assert.equal(G.combatTargets(s,p).length,0);assert(G.transition(E,s,G.campaignMap(s),{type:'fortify',unit:p.id}).error);
 const row=catalogEntries(G,E,s).find(r=>r.type===key);assert(row.buildable);assert.equal(row.stats,null);assert.match(unitArt(row),/field-physician-card-v167/);assert.equal(unitMapArtIndex(p),57);for(const f of ['field-physician-v167.webp','field-physician-card-v167.webp'])assert(existsSync(new URL('art/'+f,import.meta.url)));
});
test('standing care heals one lowest-HP nearby friendly soldier per physician, caps at 8 and never double treats or touches Atlas',()=>{
 const s=fresh(),tile=s.cities[0].tile,geo=G.geometryOf(s),near=geo.adjacent(tile).filter(k=>G.owners(s)[k]===0&&G.campaignMap(s)[k].terrain!=='water'&&G.campaignMap(s)[k].terrain!=='mountain'),p=add(s,key,tile),p2=add(s,key,tile);
 const wounded=add(s,'warrior',near[0],{hp:60}),other=add(s,'archer',near[1],{hp:70}),third=add(s,'warrior',near[2],{hp:95}),atlas=s.units.find(u=>u.type==='traveler');atlas.hp=25;
 const map=G.campaignMap(s),offer=G.fieldPhysicianOffer(s,map,p);assert.equal(offer.target.id,wounded.id);assert.equal(offer.gain,8);assert.equal(G.fieldPhysicianOffer(s,map,p2,undefined,E).target.id,other.id);
 const next=go(s,{type:'turn'});assert.equal(next.units.find(u=>u.id===wounded.id).hp,68);assert.equal(next.units.find(u=>u.id===other.id).hp,78);assert.equal(next.units.find(u=>u.id===third.id).hp,95);assert.equal(next.units.find(u=>u.id===atlas.id).hp,25);assert(next.log.some(l=>l.text.includes('Field care · +16 HP')));
 const one=G.clone(s);one.units=one.units.filter(u=>!([other.id,third.id].includes(u.id)));one.units.find(u=>u.id===wounded.id).hp=95;const recovered=go(one,{type:'turn'});assert.equal(recovered.units.find(u=>u.id===wounded.id).hp,100);assert(recovered.log.some(l=>l.text.includes('+5 HP across 1 soldier')));
});
test('moved physician, unsafe or hostile area, distant soldier and old marker grant no healing',()=>{
 const s=fresh(),tile=s.cities[0].tile,p=add(s,key,tile),target=add(s,'warrior',tile,{hp:50}),map=G.campaignMap(s);p.mp=1;assert.match(G.fieldPhysicianOffer(s,map,p).reason,/Moved/);assert.equal(go(s,{type:'turn'}).units.find(u=>u.id===target.id).hp,50);
 const danger=G.clone(s),d=danger.units.find(u=>u.id===p.id);d.mp=2;danger.rivals[0].war=true;danger.rivals[0].units=[{id:10001,type:'warrior',tile:G.geometryOf(danger).adjacent(tile)[0],hp:100,mp:0}];danger.explored.push(danger.rivals[0].units[0].tile);
 assert.match(G.fieldPhysicianOffer(danger,map,d).reason,/safe friendly land/);
 const far=G.clone(s);far.units.find(u=>u.id===p.id).mp=2;far.units.find(u=>u.id===target.id).tile=G.geometryOf(far).around(tile,3).find(k=>G.geometryOf(far).distance(tile,k)===3);assert(!G.fieldPhysicianOffer(far,map,far.units.find(u=>u.id===p.id)).target);
 const old=G.clone(s);delete old.fieldCare;old.units.find(u=>u.id===p.id).mp=2;assert.equal(go(old,{type:'turn'}).units.find(u=>u.id===target.id).hp,50);
});
test('actual shared advisor and rival demand are local and bounded; CPU trains and treats same real unit',async()=>{
 let s=fresh(),c=s.cities[0],map=G.campaignMap(s);assert.equal(G.fieldPhysicianDemand(s,map,c),null);
 add(s,'warrior',c.tile,{hp:45});add(s,'archer',c.tile,{hp:50});add(s,'settler',c.tile);c.production=100;
 const need=G.fieldPhysicianDemand(s,map,c);assert.deepEqual(need,{count:2,missing:105});
 const frozen=G.freeze(G.clone(s));const advice=cityProductionAdvice(E,frozen,map,frozen.cities[0]);assert.equal(advice?.key,key);
 const agenda=developmentAgenda(E,frozen,map,{...DEFAULT_AUTO,train:true,trainMilitary:true,production:true,horizon:8});assert.equal(agenda.cities[0].plan.choice.key,key);
 let r=s.rivals[0];r.techs=['medicine','mathematics','writing','masonry'];r.cities[0].project=null;r.cities[0].production=100;r.war=false;r.focus='growth';for(const u of r.units)if(G.isMilitary(u)){u.tile=r.cities[0].tile;u.hp=50;u.mp=0}r.units.push({id:s.nextId++,type:'warrior',tile:r.cities[0].tile,home:r.cities[0].id,hp:50,mp:0});r.units.push({id:s.nextId++,type:'archer',tile:r.cities[0].tile,home:r.cities[0].id,hp:50,mp:0});r.units.push({id:s.nextId++,type:'settler',tile:r.cities[0].tile,home:r.cities[0].id,mp:0});
 const perspective=G.rivalPerspective(s,0);assert.equal(perspective.fieldCare,1);assert(G.fieldPhysicianDemand(perspective,map,perspective.cities[0]));
 // Start an actual CPU-selected legal project through the ordinary turn; it completes next turn.
 let t=go(s,{type:'turn'});assert.equal(t.rivals[0].cities[0].project,key);
 t=go(t,{type:'turn'});let medic=t.rivals[0].units.find(u=>u.type===key);assert(medic);assert(!G.isMilitary(medic));assert.equal(G.fieldPhysicianDemand(G.rivalPerspective(t,0),map,t.rivals[0].cities[0]),null);
 // Preserve the actual recruited unit, place a wounded patient at its safe home.
 t=G.clone(t);r=t.rivals[0];medic=r.units.find(u=>u.type===key);medic.mp=2;const patient=r.units.find(u=>G.isMilitary(u));patient.tile=medic.tile;patient.hp=40;patient.fortified=false;patient.standingFortify=false;r.war=false;t.rivals[0].war=false;
 const reference=await createEngine(source,{aot:false});const advanced=go(t,{type:'turn'});assert.deepEqual(advanced,go(t,{type:'turn'},reference));assert(advanced.rivals[0].units.find(u=>u.id===patient.id).hp>=48);
});
test('new opt-in Watch and saga crossing persist marker; previous archived world stays old',()=>{
 assert.equal(watchStart(E,824201,{scenario:config}).state.fieldCare,1);
 const a=G.newArchive(824201,true,{...config,fieldCare:0}),b=beginSaga(G,a,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(b));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';const original=G.commit(b,G.freeze(q)),cross=advanceSaga(G,E,original,{evacuate:true,fieldCare:1});assert.equal(cross.error,'');assert.equal(G.current(cross.archive).fieldCare,1);assert.equal(G.current(openSagaChapter(G,cross.archive,'stranded').archive).fieldCare,undefined);
});
