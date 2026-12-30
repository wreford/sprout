import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import * as Pack from './atlas-pack.js';
import {ALL_EXPEDITION_WORLDS as EXPEDITION_WORLDS} from './expedition-worlds.js';
import {expeditionRoute,expeditionScreenHtml,expeditionReceiptText,expeditionGearText} from './expedition-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(world){
 const initial=G.newLanding(824201,{id:'gateway',region:'aegean',victory:'sandbox'}),map=G.campaignMap(initial),site=initial.gateSites[0],settler=initial.units.find(u=>u.type==='settler');
 const settled=G.transition(E,initial,map,{type:'settle',unit:settler.id});assert.equal(settled.error,'');
 const s=G.clone(settled.state),hero=s.units.find(u=>u.type==='traveler');
 hero.tile=site;hero.hp=45;hero.mp=3;s.traveler.charge=4;s.attunedGates=[site];s.gatewayLinks={[site]:world.id};s.explored=G.geometryOf(s).around(site,3).slice();s.arrivalQuestRewarded=true;s.gold=Math.max(s.gold,40);
 return {s,map,site,hero}
}
function route(s,world,i,site,gear=null){
 const hero=s.units.find(u=>u.type==='traveler'),p=G.expeditionChoice(E,s,world,i,site),t=G.travelerStatus(s);
 return expeditionRoute(p,{hp:G.health(hero),charges:t.charge,max:t.max,legacy:p.legacy?G.LEGACY_LABELS[p.legacy]:'',boon:G.expeditionBoonText(p,false,E),gear,alreadyAwakened:(s.relicMoments||[]).some(m=>m.family===p.family.id)})
}
const gearView=x=>{if(!x)return null;const g=Pack.gearStats(x);return {id:x.id,name:g.name,rarity:g.rarity,size:g.size,gemAward:!!x.gemAward}};
test('every literary route names its actual artifact, reward and after-cost; exact real reducer and deterministic gear receipt agree',()=>{
 assert.equal(G.DIMENSIONS.length,19+EXPEDITION_WORLDS.length);
 for(const w of G.DIMENSIONS){
  const {s,map,site}=fixture(w),routes=[];
  for(let i=0;i<3;i++){
   const out=G.transition(E,s,map,{type:'expedition',tile:site,choice:i});assert.equal(out.error,'');
   const n=out.state,record=n.expeditions.at(-1),hero=n.units.find(u=>u.type==='traveler');
   const loot=Pack.packLoot(n).find(x=>x.source===record.artifact);assert(loot,'actual receipt '+record.artifact);
   // On integration, the new deterministic preview must be byte-for-byte
   // the real post-expedition loot receipt. Older source still tests UI
   // against the receipt itself, not a fabricated roll.
   if(Pack.expeditionLootPreview)assert.deepEqual(Pack.expeditionLootPreview(s,w.id,i,record.artifact),loot);
   const g=gearView(loot),r=route(s,w,i,site,g),p=G.expeditionChoice(E,s,w,i,site);
   assert.equal(r.artifact,record.artifact);
   assert.equal(r.locked,'');assert(r.cost.includes(n.traveler.charge+' left'));assert(r.health.includes(hero.hp+' HP after'));
   if(p.science)assert(r.rewards.includes('+'+p.science+' science'));if(p.gold)assert(r.rewards.includes('+'+p.gold+' gold'));if(p.legacy)assert(r.rewards.includes(G.LEGACY_LABELS[p.legacy]+'/turn in capital'));
   assert.match(expeditionGearText(g),new RegExp('space'));routes.push(r)
  }
  const html=expeditionScreenHtml({art:'<div class="dimension-art"></div>',world:w,hp:45,charges:4,max:6,routes,tile:site,packAvailable:true});
  assert.equal((html.match(/data-do="expedition-choose"/g)||[]).length,3);
  for(const r of routes){assert(html.includes(r.artifact.replaceAll('&','&amp;').replaceAll("'",'&#39;')));assert(html.includes(r.gear.rarity))}
  assert.match(html,/id="expedition-pack-now">/);assert(!html.includes('expedition-pack-now" checked'));
  assert.doesNotMatch(html,/expedition-boon-art|<svg|<i\b/);assert.match(html,/One path · uses all moves/);
  assert(html.indexOf('<details class="expedition-lore">')>html.lastIndexOf('data-do="expedition-choose"'));assert(!html.includes('class="expedition-lore" open'));
 }
});
test('locks show exact reasons in reducer order, and never advertise survival through a lethal route',()=>{
 const w=G.DIMENSIONS.find(q=>q.id==='eloi'),{s,map,site,hero}=fixture(w);
 const p=G.expeditionChoice(E,s,w,2,site);hero.hp=p.hp;
 let r=route(s,w,2,site);assert.match(r.locked,/needs more than/);assert(!r.health.includes('HP after'));assert.match(G.transition(E,s,map,{type:'expedition',tile:site,choice:2}).error,/injured/);
 hero.hp=100;s.traveler.charge=1;s.cities=[];r=route(s,w,2,site);assert.equal(r.locked,'Requires 2 charges (1 available)');assert.match(G.transition(E,s,map,{type:'expedition',tile:site,choice:2}).error,/2 relic charges/);
 s.traveler.charge=4;r=route(s,w,2,site);assert.equal(r.locked,'Settle a city first');assert.match(G.transition(E,s,map,{type:'expedition',tile:site,choice:2}).error,/Settle a city/);
 const html=expeditionScreenHtml({art:'',world:w,hp:100,charges:4,max:6,routes:[r],tile:site});
 assert.match(html,/data-choice="0" disabled/);assert.match(html,/Locked: Settle a city first/);
});
test('a route that costs gold says so, and is locked with that reason when the treasury is short',()=>{
 const w=G.DIMENSIONS.find(q=>q.id==='vineta'),{s,map,site}=fixture(w),{price}=w.choices[0];
 let r=route(s,w,0,site);assert.equal(r.locked,'');assert(r.cost.endsWith(' · '+price+' gold'));assert(r.rewards.includes('Errand: '));assert.equal(G.transition(E,s,map,{type:'expedition',tile:site,choice:0}).state.gold,s.gold-price);
 s.gold=price-1;r=route(s,w,0,site);assert.equal(r.locked,'Costs '+price+' gold');assert.match(G.transition(E,s,map,{type:'expedition',tile:site,choice:0}).error,/costs 15 gold/);
});
test('a real resonance refund is reflected in charge preview and the receipt uses exact after-state totals',()=>{
 const w=G.DIMENSIONS.find(q=>q.id==='hollow'),{s,map,site}=fixture(w);
 s.expeditions=[{world:'eloi',choice:0,artifact:'Morlock mechanism',turn:1}];
 const p=G.expeditionChoice(E,s,w,1,site);assert(p.unlocks);
 const r=route(s,w,1,site);assert(r.awaken);assert.match(r.family,/Awaken Artificer.*\+1 charge restored/);
 const out=G.transition(E,s,map,{type:'expedition',tile:site,choice:1});assert.equal(out.error,'');const n=out.state,record=n.expeditions.at(-1),hero=n.units.find(u=>u.type==='traveler');
 assert(r.cost.includes(n.traveler.charge+' left'));
 const gear=gearView(Pack.packLoot(n).find(x=>x.source===record.artifact));assert(gear);
 const saved=expeditionReceiptText({record,gear,available:true,family:'Artificer',hp:hero.hp,charges:n.traveler.charge});
 assert(saved.includes(record.artifact));assert(saved.includes(gear.rarity+' '+gear.name+' saved for later'));assert(saved.includes('Artificer awakened'));assert(saved.includes(hero.hp+' HP'));
 assert.match(expeditionReceiptText({record,gear,packed:true,gemsGained:1,hp:hero.hp,charges:n.traveler.charge}),/ packed · \+1 Chrono gem/);
});
test('live modal wiring retains existing action, optional pack, and portrait-first scroll/layout contract',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8'),css=readFileSync(new URL('style.css',import.meta.url),'utf8');
 assert.match(js,/expeditionLootPreview\(state,world,choice,artifact\)/);
 assert.match(js,/dialog\(expeditionScreenHtml/);assert.match(js,/case 'expedition-choose':expeditionReturn\(id,Number\(d.choice\),d.legendary==='1'\)/);
 assert.match(js,/packNow\?\{loot:'pack'\}:\{\}/);assert.match(js,/dlg.close\(\);const record=state.expeditions.at\(-1\)/);
 assert.match(js,/toast\(expeditionReceiptText/);
 assert.match(js,/a.cols===1&&a.rows===1\?' single'/);assert.match(css,/\.dimension-art\.single\{background-size:cover\}/);assert.match(css,/\.expedition-page \.dimension-art\{aspect-ratio:2;max-height:150px;margin:0 auto 8px/);
 assert.match(css,/\.choice\.expedition-path\{display:grid;grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/@media\(max-width:359px\)\{[\s\S]*?\.expedition-path-head\{grid-template-columns:minmax\(0,1fr\)/);
});

test('actual Pack-now claim or full-pack fallback produces honest receipt with the exact preview gear', {skip:!Pack.expeditionLootPreview},()=>{
 const w=G.DIMENSIONS.find(q=>q.id==='eloi'),{s,map,site}=fixture(w);
 const p=G.expeditionChoice(E,s,w,0,site),loot=Pack.expeditionLootPreview(s,w.id,0,p.artifact),gear=gearView(loot);assert(loot);
 const packed=G.transition(E,s,map,{type:'expedition',tile:site,choice:0,loot:'pack'});assert.equal(packed.error,'');assert(Pack.packItems(packed.state).some(q=>q.id===gear.id));
 assert(expeditionReceiptText({record:packed.state.expeditions.at(-1),gear,packed:true,hp:G.health(packed.state.units.find(u=>u.type==='traveler')),charges:packed.state.traveler.charge}).includes(gear.name+' packed'));
 const full=G.clone(s);full.backpack={version:1,items:Array.from({length:6},(_,i)=>({id:'full-'+i,type:'salve',source:'test',charges:1})),stash:[],claimed:[],gems:0};
 const later=G.transition(E,full,map,{type:'expedition',tile:site,choice:0,loot:'pack'});assert.equal(later.error,'');assert(Pack.packLoot(later.state).some(q=>q.id===gear.id));
 const r=expeditionReceiptText({record:later.state.expeditions.at(-1),gear,available:true,hp:G.health(later.state.units.find(u=>u.type==='traveler')),charges:later.state.traveler.charge});
 assert(r.includes(p.artifact));assert(r.includes(gear.name+' saved for later'));assert(!r.includes(' packed'));
});

test('actual support enhancer puts Atlas notes inside the optional post-choice lore and preserves legacy modal path',async()=>{
 const world=G.DIMENSIONS.find(w=>w.id==='atlantis'),added=[];let compact=true;
 const source={before:el=>added.push({where:'source',el})},legacy={before:el=>added.push({where:'legacy',el})};
 const story={querySelector:q=>q==='h2'?{textContent:world.name}:q==='.field-note'?added.at(-1)?.el??null:q==='.expedition-source'&&compact?source:q==='p.small-note'&&!compact?legacy:null};
 const content={querySelector:q=>q==='h2'?{textContent:world.name}:q==='.dimension-content'?story:null};
 const mock={window:{addEventListener(){}},document:{getElementById:id=>id==='dialog-content'?content:null,addEventListener(){},createElement:tag=>({tag})},MutationObserver:class{observe(){}}};
 const old=Object.fromEntries(Object.keys(mock).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(mock))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const {enhanceDialog}=await import('./support-ui.js?expedition-notes-test');
  assert.equal(added.length,1);assert.equal(added[0].where,'source');assert.equal(added[0].el.tag,'section');assert.match(added[0].el.innerHTML,/Atlas’s notes · The city and the tide/);
  enhanceDialog();assert.equal(added.length,1,'observer enhancement is idempotent');
  compact=false;added.length=0;enhanceDialog();
  assert.equal(added.length,1);assert.equal(added[0].where,'legacy');assert.equal(added[0].el.tag,'details');assert.match(added[0].el.innerHTML,/<summary>Atlas’s notes<\/summary>/);
 }finally{for(const [k,v] of Object.entries(old))v?Object.defineProperty(globalThis,k,v):delete globalThis[k]}
});

test('compact route cards keep real prices, risk, rewards and legendary equipment costs; story and collection detail stay optional',()=>{
 const w=G.DIMENSIONS.find(q=>q.id==='selenite'),{s,site}=fixture(w);s.legendaryRoutesVersion=1;s.backpack={version:1,items:[{id:'qa-forge',type:'forge',charges:2,source:'QA fixture'}],stash:[],claimed:[],gems:0};
 const p=G.expeditionChoice(E,s,w,1,site,true),t=G.travelerStatus(s),h=s.units.find(u=>u.type==='traveler');assert(p?.legendary);
 const q=expeditionRoute(p,{hp:G.health(h),charges:t.charge,max:t.max,legacy:p.legacy?G.LEGACY_LABELS[p.legacy]:'',boon:G.expeditionBoonText(p,false,E),alreadyAwakened:false});
 const ordinary=route(s,w,0,site);
 const html=expeditionScreenHtml({art:'',world:w,hp:G.health(h),charges:t.charge,max:t.max,routes:[ordinary,{...q,choice:1,legendary:true}],tile:site});
 const [cards,lore]=html.split('<details class="expedition-lore">');
 assert(cards.includes('Spend 1 Artificer’s tools charge'));assert(cards.includes('+1 Chrono gem'));assert(cards.includes('+12 capital production'));assert(cards.includes(ordinary.health));assert(cards.includes(q.cost));assert(!cards.includes('expedition-detail'));
 assert(lore.includes('Reconstruct a working model'));assert(lore.includes('collection'));assert(!cards.includes('collection'));assert.equal((cards.match(/data-do="expedition-choose"/g)||[]).length,2);
});
