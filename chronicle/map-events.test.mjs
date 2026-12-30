import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mapEventEffects,mapEventFrame,EVENT_DURATION} from './map-events.js'
test('only a real newly awakened gate or expedition artifact animates',()=>{
 const s={attunedGates:[5],expeditions:[{world:'eloi',tile:5}]}
 assert.deepEqual(mapEventEffects(s,s,'attune-gate'),[])
 assert.deepEqual(mapEventEffects(s,{...s,attunedGates:[5,8]},'attune-gate'),[{kind:'awaken',tile:8}])
 assert.deepEqual(mapEventEffects(s,{...s,expeditions:[...s.expeditions,{world:'laputa',tile:8}]},'expedition'),[{kind:'return',tile:8}])
 assert.deepEqual(mapEventEffects(s,s,'expedition'),[])
})
test('construction and growth use player city diffs, not queues or foreign events',()=>{
 const a={cities:[{id:1,tile:9,pop:2,buildings:[]},{id:2,tile:10,pop:1,buildings:[]}]}
 const b={cities:[{id:1,tile:9,pop:2,buildings:['library']},{id:2,tile:10,pop:2,buildings:[]}],rivals:[{cities:[{id:3,tile:12,buildings:['library']}]}]}
 assert.deepEqual(mapEventEffects(a,b,'turn'),[{kind:'construction',tile:9},{kind:'growth',tile:10}])
 assert.deepEqual(mapEventEffects(a,{cities:[{...a.cities[0],project:'library'},a.cities[1]]},'turn'),[])
})
test('each effect is finite, fades smoothly and stops in under one second',()=>{
 for(const [kind,d] of Object.entries(EVENT_DURATION)){assert(d<1000);assert.equal(mapEventFrame(kind,d),null);assert.equal(mapEventFrame(kind,0).fade,0);assert(mapEventFrame(kind,d/2).fade>.99);assert(mapEventFrame(kind,d-1).fade<.01)}
})

import {researchUnlocks} from './map-events.js'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
test('loot and restored gate FX require a specific newly earned receipt, research uses the capital',()=>{
 const a={techs:['pottery'],cities:[{tile:9}],restoredGates:[5],fieldFinds:[{key:'ruin:8',tile:8},{key:'council',tile:9}]}
 const b={...a,fieldFinds:[{key:'ruin:8',tile:8,resolved:3},{key:'council',tile:9,resolved:3}]}
 assert.deepEqual(mapEventEffects(a,b,'opening-find'),[{kind:'loot',tile:8}])
 assert.deepEqual(mapEventEffects(b,b,'opening-find'),[])
 assert.deepEqual(mapEventEffects(a,{...a,restoredGates:[5,8]},'restore-gate'),[{kind:'restore',tile:8}])
 assert.deepEqual(mapEventEffects(a,{...a,techs:['pottery','writing']},'turn'),[{kind:'research',tile:9}])
 assert.deepEqual(mapEventEffects(a,a,'turn'),[])
})
test('real technology unlock differences include only eligible choices, without state mutation',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
 let land=G.newLanding(824201,{id:'gateway',pace:'standard'}),map=G.campaignMap(land)
 const settled=G.transition(E,land,map,{type:'settle',unit:land.units.find(u=>u.type==='settler').id});assert.equal(settled.error,'');
 const before=G.clone(settled.state);before.techs=[];const after={...before,techs:['bronze']},original=JSON.stringify(after)
 const q=researchUnlocks(before,after,map,G)
 assert.deepEqual(q.learned,['bronze']);assert(q.technologies.length+q.projects.length>0)
 for(const id of q.technologies){const t=G.TECHS.find(t=>t.id===id);assert(G.availableTech(after,t));assert(!G.availableTech(before,t))}
 for(const key of q.projects){const [id,p]=key.split(':'),c=after.cities.find(c=>c.id===Number(id));assert(G.availableProject(after,c,p,map));assert(!G.availableProject(before,c,p,map))}
 assert.equal(JSON.stringify(after),original);assert.equal(researchUnlocks(after,after,map,G),null)
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8'),css=readFileSync(new URL('style.css',import.meta.url),'utf8');
 assert.match(js,/rememberUnlocks\(old,state\)/);assert.match(js,/rememberUnlocks\(old,out.state\)/)
 assert.match(css,/@media\(prefers-reduced-motion:no-preference\)\{\s*\.new-unlock-glow\{animation:chrono-new-unlock 950ms ease-out 1\}/)
})

import {gateEventFrame,promotionEventFrame} from './map-events.js'
import {endTurn} from './turn-flow.js'
import {atlasJourneyAction} from './atlas-journey.js'
test('standing Atlas actually awakens a gate during endTurn and receives one visual receipt; manual return receives its own cue',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),l=G.newLanding(824201,{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1}),map=G.campaignMap(l),hero=s=>s.units.find(u=>u.type==='traveler'),go=(s,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state};
 let s=go(l,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}),tile=G.knownGates(s,map)[0].tile;
 s=go(s,{type:'journey',unit:hero(s).id,tile,mode:'expedition'});
 let cues=[];
 for(let i=0;i<15&&!s.attunedGates?.includes(tile);i++){const old=s,r=endTurn(E,s,map);assert.equal(r.error,'');s=r.state;cues.push(...mapEventEffects(old,s,'turn').filter(e=>e.kind==='awaken'))}
 assert.deepEqual(cues,[{kind:'awaken',tile}]);assert.deepEqual(mapEventEffects(s,s,'turn'),[]);
 const saved=JSON.parse(JSON.stringify(s));assert.deepEqual(mapEventEffects(saved,saved,'turn'),[]);
 for(let i=0;i<4&&!G.expeditionOptions(s,map).length;i++)s=go(s,{type:'turn'});
 const g=G.expeditionOptions(s,map).find(q=>q.tile===tile);assert(g);const choice=[0,1,2].find(i=>{const p=G.expeditionChoice(E,s,g.world,i,tile);return p?.affordable&&G.health(hero(s))>p.hp&&!p.requiresCity});assert.notEqual(choice,undefined);
 const next=go(s,{type:'expedition',tile,choice});assert.deepEqual(mapEventEffects(s,next,'expedition').filter(e=>e.kind==='return'),[{kind:'return',tile}]);assert.deepEqual(mapEventEffects(next,next,'expedition'),[]);
});
test('apertures are finite and distinct, with stationary non-fading reduced-motion geometry',()=>{
 const a=gateEventFrame('awaken',100),b=gateEventFrame('awaken',600),r=gateEventFrame('return',100),r2=gateEventFrame('return',600);
 assert(b.ring>a.ring&&b.aperture>a.aperture);assert(r2.ring<r.ring&&r2.aperture<r.aperture);assert.notEqual(a.color,r.color);assert.notEqual(a.color,gateEventFrame('restore',100).color);
 for(const kind of ['awaken','return','restore']){const early=gateEventFrame(kind,0,true),late=gateEventFrame(kind,EVENT_DURATION[kind]-1,true);for(const key of ['t','fade','ease','ring','aperture','color'])assert.equal(early[key],late[key]);assert.equal(gateEventFrame(kind,EVENT_DURATION[kind],true),null);}
 assert.equal(gateEventFrame('research',100,true),null);
 const map=readFileSync(new URL('map-view.js',import.meta.url),'utf8'),game=readFileSync(new URL('game.js',import.meta.url),'utf8');
 assert.match(map,/eventFX\.some\(e=>!e.still\)/);assert.match(map,/arrival.start\+arrival.duration/);assert.match(map,/arrival=gate\?travel:actor/);assert.match(map,/eventExpiryTimer=setTimeout/);
 const turn=game.slice(game.indexOf('function finishTurn('),game.indexOf('let resourceSelection'));
 assert(turn.indexOf('animateFriendlies')<turn.indexOf('animateEvents'));assert.match(turn,/afterTravel:true/);
});


test('actual first veteran specialty produces one receipt, not selection, failed action, or archived replay',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),s=G.clone(G.newWorld()),map=G.makeMap(s.seed),tile=s.cities[0].tile;
 s.units=[{id:940,type:'warrior',tile,mp:2,hp:100,xp:6}];
 const action={type:'specialize',unit:940,key:'guardian'},q=G.transition(E,s,map,action);assert.equal(q.error,'');
 assert.equal(q.state.units[0].specialty,'guardian');assert.equal(q.state.units[0].mp,2);
 assert.deepEqual(mapEventEffects(s,q.state,'specialize'),[{kind:'promotion',unit:940,tile}]);
 assert.deepEqual(mapEventEffects(s,q.state,'turn'),[{kind:'promotion',unit:940,tile}]);
 assert.deepEqual(mapEventEffects(s,s,'specialize'),[]);assert.deepEqual(mapEventEffects(s,q.state,'select'),[]);
 const bad=G.transition(E,q.state,map,{...action,key:'survivor'});assert(bad.error);assert.deepEqual(mapEventEffects(q.state,bad.state,'specialize'),[]);
 const saved=JSON.parse(JSON.stringify(q.state));assert.deepEqual(mapEventEffects(saved,saved,'turn'),[]);
 assert(promotionEventFrame(500).lift>promotionEventFrame(100).lift);assert(promotionEventFrame(500).ring>promotionEventFrame(100).ring);
 for(const k of ['ease','fade','lift','ring'])assert.equal(promotionEventFrame(0,true)[k],promotionEventFrame(679,true)[k]);
 assert.equal(promotionEventFrame(680,true),null);
});
