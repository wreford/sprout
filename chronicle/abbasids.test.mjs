import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {historicalRoster,portraitAtlas,signatureAtlas,scholarReceiptCount} from './leaders.js'
import {unitMapArtIndex} from './map-view.js'
import {catalogEntries,unitArt} from './unit-browser.js'
import {watchStart} from './watch-model.js'
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js'
import {planAutomation,DEFAULT_AUTO} from './automation.js'
import {saveText,readSave} from './world-saves.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const cfg={id:'sandbox',size:'grand',rivals:12,culture:true,era:'classical',pace:'marathon'}
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state}
const hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,site:false,resource:'',terrain:'grass'}))
 s.scenario={rosterVersion:5,expandedRoster:true};s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.techs=['pottery','writing','masonry','currency'];s.research=null;s.gold=50;s.units=[]
 s.cities[0].buildings=['library'];s.cities[0].project=null;s.cities.push({...s.cities[0],id:s.nextId++,tile:G.id(2,2),name:'Meridian',buildings:[]})
 for(const r of s.rivals){r.war=false;r.treaty=true;r.tradeSince=s.turn;r.units=[];r.explored=map.map(t=>t.i);r.defeated=false}
 // In the small historical world extra counterparts are harmless fixtures.
 while(s.rivals.length<4){const i=s.rivals.length;s.rivals.push({...G.clone(s.rivals[0]),name:'Court '+i,leaderId:['qin','sejong','ashoka','cyrus'][i]})}
 s.rivals.forEach((r,i)=>{r.leaderId=['qin','sejong','ashoka','cyrus'][i];r.cities[0].tile=G.id(11,i*3+1);r.cities[0].id=100+i})
 return {s:G.freeze(s),map}
}
test('v5 historical roster adds Abbasids without altering v1–4 state or geography',()=>{
 const expected=[
 ['9f461f7a0dc221cf22d53e0ac0b303cfb276bd197a7e0705da6986f1fdf3b80c','2467e7ad5a61b905be4f3977a1a60cd77574575fc51b2df69c1035fd8dfe87f4'],
 ['c54cd02926c63e138d5dba3454f9c44e7ee15d388713dfa25224ebc210c12014','3eab2fcad1db69a8c4ebefde58828cb3a30b126b4b10616ef94c752a0f0a4cf0'],
 ['bdd35e410c1ae0ff048a34b9ed73dc3ba9af869d83bc19f637f25b82ec20023c','3eab2fcad1db69a8c4ebefde58828cb3a30b126b4b10616ef94c752a0f0a4cf0'],
 ['7fb37409f0560c9fef677e6a9384aee5b2d8df8ff0120e9570e606608d8201a3','94dd14097b19fb7698926a02303e90d005ea3d180ff61dae4c1df16ae5cbcc6e']]
 for(let v=1;v<=4;v++){const s=G.newLanding(824201,{...cfg,rosterVersion:v});assert.deepEqual([hash(s),hash(G.campaignMap(s))],expected[v-1]);assert(!G.patronAvailable(s,'mamun'))}
 let seen=false;for(let seed=824190;seed<824204;seed++){
  const roster=historicalRoster(seed,true,G.rnd,5);assert.equal(roster.length,23);assert.deepEqual(roster.filter(k=>k!=='mamun'),historicalRoster(seed,true,G.rnd,4))
  const s=G.newLanding(seed,{...cfg,rosterVersion:5});assert.equal(s.scenario.rosterVersion,5);assert.deepEqual(s,G.newLanding(seed,{...s.scenario,culture:true}));assert.equal(G.patronAvailable(s,'mamun'),!s.rivals.some(r=>r.leaderId==='mamun'));seen ||= s.rivals.some(r=>r.leaderId==='mamun')
 }assert(seen)
})
test('Scholar receipt uses the exact legal quote, remains exclusive and caps Library yields and forecast',()=>{
 const {s,map}=fixture();let q=go(s,map,{type:'choose-patron',key:'mamun'});let c=q.cities[0],b=q.cities[1],cache=new Map()
 const delta=(v,city)=>G.economy(E,v,map,city).science-G.economy(E,{...v,leaderId:null},map,city).science
 assert.equal(delta(q,c),0);assert.equal(delta(q,b),0)
 const initial=G.forecastEconomies(E,q,map,cache)[0].science,quote=G.courtOptions(E,q,0).find(x=>x.kind==='scholars'),ordinary=G.courtOptions(E,{...q,leaderId:null},0).find(x=>x.kind==='scholars')
 assert.equal(quote.science,ordinary.science+4);const a=go(q,map,{type:'court-exchange',rival:0,kind:'scholars'});assert.equal(a.science,q.science+quote.science);assert.equal(scholarReceiptCount(a),1);assert(G.transition(E,a,map,{type:'court-exchange',rival:0,kind:'scholars'}).error);assert.equal(delta(a,a.cities[0]),1);assert.equal(delta(a,a.cities[1]),0)
 assert.equal(G.forecastEconomies(E,a,map,cache)[0].science,initial+1)
 const market=go(a,map,{type:'court-exchange',rival:1,kind:'market'});assert.equal(scholarReceiptCount(market),1)
 q=go(market,map,{type:'court-exchange',rival:2,kind:'scholars'});assert.equal(delta(q,q.cities[0]),2);assert.equal(scholarReceiptCount(q),2);assert.equal(G.forecastEconomies(E,q,map,cache)[0].science,initial+2)
 q=go(q,map,{type:'court-exchange',rival:3,kind:'scholars'});assert.equal(delta(q,q.cities[0]),2);assert.equal(scholarReceiptCount({...a,courtVisits:[...a.courtVisits,...a.courtVisits]}),1)
 const save=G.commit(G.newArchive(s.seed,true,{...cfg,rosterVersion:5}),q,true);assert.deepEqual(readSave(saveText(save)),save)
})
test('CPU perspective and actual turn make a real Scholar exchange and receive permanent Library value',()=>{
 const {s,map}=fixture();let v=G.clone(s),r=v.rivals[0];r.leaderId='mamun';r.focus='science';r.courtVisits=[];r.cities[0].buildings=['library'];r.science=0;r.techs=['currency','writing'];r.explored=map.map(t=>t.i);r.treaty=true;r.war=false
 const p=G.rivalPerspective(v,0),o=G.courtOptions(E,p,0).find(x=>x.kind==='scholars');assert.equal(o.science,12);assert.equal(G.courtOptions(E,p,1).length,0)
 const auto=planAutomation(E,p,map,{...DEFAULT_AUTO,allowTrade:true,research:false,production:false,scouts:false,builders:false,settlers:false,focus:'science'},new Set(),{},8)
 assert(auto.steps.some(x=>x.type==='court-exchange'&&x.kind==='scholars'));assert.equal(scholarReceiptCount(auto.state),1)
 const c=auto.state.cities[0];assert.equal(G.economy(E,auto.state,map,c).science-G.economy(E,{...auto.state,leaderId:null},map,c).science,1)
 const actual=go(v,map,{type:'turn'});assert.equal(scholarReceiptCount(actual.rivals[0]),1);assert.equal(actual.rivals[0].courtVisits[0].kind,'scholars')
})
test('real Scout production uses manuscript courier stats and dedicated asset references',()=>{
 const {s,map}=fixture();let q=go(s,map,{type:'choose-patron',key:'mamun'});assert.equal(G.projectTitle(q,'scout'),'Baghdad manuscript courier');q=G.clone(go(q,map,{type:'project',city:q.cities[0].id,project:'scout'}));q.cities[0].production=100
 // Keep this fixture focused on production, not an unrelated world conflict.
 for(const r of q.rivals){r.defeated=true;r.cities=[]}
 q=go(q,map,{type:'turn'});const u=q.units.find(u=>u.variant==='mamun');assert(u);assert.equal(G.movement(u),5);assert.equal(unitMapArtIndex(u),61);const row=catalogEntries(G,E,q).find(x=>x.variant==='mamun');assert(row.buildable&&row.units.length===1);assert.match(unitArt(row),/baghdad-courier-card-v182/);assert(portraitAtlas('mamun').standalone&&signatureAtlas('mamun').standalone)
})
test('explicit new Watch and saga chapter use v5; old chapter preserves v4',()=>{
 const settings={...cfg,size:'compact',rivals:2},old=G.newArchive(824201,true,{...settings,rosterVersion:4}),archive=beginSaga(G,old,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(archive));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost'
 const result=advanceSaga(G,E,G.commit(archive,G.freeze(q)),{evacuate:true,rosterVersion:5});assert.equal(result.error,'');assert.equal(G.current(result.archive).scenario.rosterVersion,5)
 const back=openSagaChapter(G,result.archive,'stranded');assert.equal(back.error,'');assert.equal(G.current(back.archive).scenario.rosterVersion,4)
 assert.equal(watchStart(E,824201,{scenario:{...settings,rosterVersion:5}}).state.scenario.rosterVersion,5)
})
