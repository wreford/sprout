import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {ARM_KEYS,ALL_ARM_KEYS,EXPANDED_ARM_KEYS,EXPANDED_ARM_TECHS,ARMS,tacticalReference} from './military.js';
import {productionChoices,researchChoices} from './automation-policy.js';
import {unitMapArtIndex} from './map-view.js';
import {MAP_EXPANSION_ART} from './map-expansion-art.js';
import {catalogEntries,unitArt} from './unit-browser.js';
import {techPicture} from './research-view.js';
import {saveText,readSave} from './world-saves.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const seed=824201,config={id:'random',pace:'marathon',openingPace:1,openingAdventure:1,expandedArms:1,victory:'sandbox',tacticalRules:2};
const go=(s,map,a,engine=E)=>{const r=G.transition(engine,G.freeze(s),map,a);assert.equal(r.error,'');return r.state};
function founded(modern=true){
 const l=G.newLanding(seed,{...config,expandedArms:modern?1:0}),map=G.campaignMap(l);
 const s=G.clone(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}));
 // Isolate the production and combat rules from external AI choices.
 s.rivals.forEach(r=>{r.defeated=true;r.war=false;r.units=[];r.cities=[]});return {s,map};
}
test('new worlds have 50 genuine discoveries, 26 trainable units, and old research trees remain exact',()=>{
 const {s,map}=founded(),old=founded(false).s;
 assert.equal(G.TECHS.length,38);assert.equal(G.techCatalog(old).length,38);assert.equal(G.techCatalog(s).length,50);
 assert.equal(G.technologyEras(s).reduce((n,e)=>n+e.total,0),50);assert.equal(G.technologyEras(old).reduce((n,e)=>n+e.total,0),38);
 assert.equal(ARM_KEYS.length,8);assert.equal(EXPANDED_ARM_KEYS.length,12);
 const tree=G.techCatalog(s),distinct=new Set(EXPANDED_ARM_KEYS.map(k=>G.PROJECTS[k].req));assert.equal(distinct.size,12);
 for(const key of EXPANDED_ARM_KEYS){
  const p=G.PROJECTS[key],t=G.techById(p.req);assert(t&&tree.includes(t));assert(G.researchPath(s,t.id));assert.equal(G.researchPath(old,t.id),null);
  assert(!G.availableProject(s,s.cities[0],key,map));assert(!G.availableProject(old,old.cities[0],key,map));
  const card=techPicture(t.id,'');assert.match(card,/arms-expansion-v133/);
 }
 assert.equal(catalogEntries(G,E,s).filter(r=>r.type!=='traveler'&&!r.variant&&!r.companion).length,26);
 assert.equal(catalogEntries(G,E,old).filter(r=>r.type!=='traveler'&&!r.variant&&!r.companion).length,14);
 const rival=G.rivalPerspective(s,0);assert.equal(G.techCatalog(rival).length,50);
 const r=G.current(readSave(saveText(G.commit(G.newArchive(seed,true,config),G.freeze(s)))));assert.equal(G.techCatalog(r).length,50);
});
test('all twelve unit prerequisites are researched through real transitions, then every unit completes production with distinct art and stats',()=>{
 let {s,map}=founded();for(const tech of EXPANDED_ARM_TECHS){
  const path=G.researchPath(s,tech.id,false);assert(path);
  for(const id of path){
   const t=G.techById(id);s=G.clone(s);s.science+=G.researchQuote(E,s,t).cost;s=go(s,map,{type:'research',tech:id});s=go(s,map,{type:'turn'});assert(s.techs.includes(id),id);
  }
 }
 const cities=s.cities,cardRows=catalogEntries(G,E,s);
 for(const [i,k] of EXPANDED_ARM_KEYS.entries()){
  const spec=ARMS[k],p=G.PROJECTS[k],u0=G.clone(s);u0.cities[0].project=null;
  assert(G.availableProject(u0,u0.cities[0],k,map));assert.equal(G.movement({type:k}),spec.mp);assert.equal(G.combatStats({type:k}).range,spec.range);
  let q=go(u0,map,{type:'project',city:cities[0].id,project:k});q=G.clone(q);q.cities[0].production=G.projectCost(E,q,k);
  q=go(q,map,{type:'turn'});assert(q.units.some(u=>u.type===k&&u.hp===100));
  assert.equal(unitMapArtIndex({type:k}),40+i);assert.equal(MAP_EXPANSION_ART[40+i].i,i);
  const row=cardRows.find(r=>r.id===k);assert(row.buildable);assert.match(unitArt(row),/arms-expansion-v133/);
 }
 for(const file of ['arms-expansion-v133.webp','map-arms-expansion-v133.webp']){const url=new URL('art/'+file,import.meta.url);assert(existsSync(url));assert(statSync(url).size>10000)}
 const choices=productionChoices(E,{...s,units:[],cities:[{...cities[0],project:null}]},cities[0],Object.entries(G.PROJECTS).filter(([k])=>EXPANDED_ARM_KEYS.includes(k)),{train:true,trainMilitary:true});
 assert.equal(choices.length,12);assert(choices.every(q=>q.category==='military'));
 assert(researchChoices(E,EXPANDED_ARM_TECHS).every(q=>q.category==='military'));
});
test('new tactical matchups are real, exact and available to older archived rulebooks through Sprout fallback',async()=>{
 const keys=['warrior','archer','cavalry','traveler','scout',...ALL_ARM_KEYS],old=await createEngine(source);old.replaceSource(source.replace(/\n-- Older saved rulebooks[\s\S]*?\n\n-- Later troops/,'\n\n-- Later troops'));
 for(const a of keys)for(const b of keys){const expected=tacticalReference(a,b,false);assert.equal(E.runPolicy('expanded-tactical-bonus',[a,b,false]),expected);assert.equal(old.runPolicy('expanded-tactical-bonus',[a,b,false]),expected)}
 const {s,map}=founded(),tile=s.cities[0].tile,to=G.geometryOf(s).adjacent(tile).find(k=>!['water','mountain'].includes(map[k].terrain)),u={id:900,type:'pikeman',tile,mp:2,hp:100},v={id:901,type:'lancer',tile:to,mp:4,hp:100};
 s.units=[u];s.rivals[0].war=true;s.rivals[0].defeated=false;s.rivals[0].units=[v];const target=G.combatTargets(s,u).find(x=>x.id===v.id);
 const p=G.attackPreview(s,map,u,target,E),q=G.attackPreview(s,map,u,target,old);assert.equal(p.matchup,18);assert.deepEqual(p,q);
 const executed=go(s,map,{type:'attack',unit:u.id,target:v.id,rival:0,kind:'unit'});assert.equal(executed.rivals[0].units.find(x=>x.id===v.id)?.hp||0,p.targetHP);
});

import {productionDefaults} from './production-view.js';
import {pendingOrders} from './turn-review.js';
import {completedDiscoveries} from './breakthrough-view.js';
test('expanded menus keep earlier units available but out of the way, and the new research remains actionable after the old tree',()=>{
 const {s,map}=founded();s.techs=G.TECHS.map(t=>t.id);s.research=null;
 assert(pendingOrders(s,undefined,new Set(),map).research);
 const options=[{k:'slinger',enabled:true},{k:'peltast',enabled:true},{k:'longbowman',enabled:true},{k:'marksman',enabled:false},{k:'builder',enabled:true}];
 const menu=productionDefaults(s,options,'unit');assert.deepEqual(menu.earlier.map(q=>q.k),['slinger','peltast']);assert.deepEqual(menu.available.map(q=>q.k),['longbowman','builder']);assert.deepEqual(menu.locked.map(q=>q.k),['marksman']);
 assert.equal(productionDefaults({...s,expandedArms:0},options,'unit').earlier.length,0);
 const after={...s,techs:[...s.techs,'slinging']};assert.equal(completedDiscoveries(s,after)[0].name,'Stonecraft');
});
