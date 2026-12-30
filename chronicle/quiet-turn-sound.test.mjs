import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {endTurn} from './turn-flow.js'
import {turnCue} from './sound-policy.js'
import {readSave} from './world-saves.js'
import {DEFAULT_AUTO} from './automation.js'
const source=readFileSync(new URL('./game.sp',import.meta.url),'utf8')
test('real opening and recorded older world: routine sounds default to quiet, meaningful outcomes remain',async()=>{
 const engine=await createEngine(source),rows=[];
 const run=(label,state,map,n)=>{let s=state;
  for(let i=0;i<n&&!s.victory;i++){
   const old=s,out=endTurn(engine,s,map);assert.equal(out.error,'');s=out.state;
   rows.push({label,turn:s.turn,off:turnCue(old,s,out,false),on:turnCue(old,s,out,true),battles:out.battles.length})
  }
 };
 for(const pace of ['standard','marathon']){
  const landing=G.newLanding(824201,{id:'sandbox',pace,victory:'sandbox',rivals:1}),map=G.campaignMap(landing),r=G.transition(engine,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});
  assert.equal(r.error,'');run(pace,r.state,map,8)
 }
 const record=JSON.parse(readFileSync(new URL('./return-worlds-saves.json',import.meta.url))).saves['0.50'],archive=readSave(gunzipSync(Buffer.from(record.data,'base64')).toString()),saved=G.current(archive);
 engine.replaceSource(archive.rules?.[saved.ruleKey]||source);run('recorded T13',saved,G.campaignMap(saved),4);
 assert.equal(rows.length,20);
 const routine=rows.filter(q=>['growth','complete'].includes(q.on));
 assert.deepEqual(routine.map(q=>[q.label,q.turn,q.on]),[['standard',4,'growth'],['standard',5,'complete'],['standard',8,'growth'],['marathon',9,'growth'],['recorded T13',15,'growth']]);
 assert(routine.every(q=>q.off===null));
 assert.equal(rows.find(q=>q.label==='recorded T13'&&q.turn===14).off,'research');assert.equal(rows.find(q=>q.label==='recorded T13'&&q.turn===17).off,'defeat');
 assert.equal(rows.filter(q=>q.off!==null).length,2);
 console.log('Actual 20-turn cue receipts:',JSON.stringify(rows));
})

test('actual automatic battle takes priority over an ordinary Granary finishing the same turn',async()=>{
 const E=await createEngine(source),l=G.newLanding(824201,{id:'sandbox',pace:'standard',victory:'sandbox',rivals:1,tacticalRules:2}),map=G.campaignMap(l).map(t=>({...t,terrain:'grass',site:false})),land=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(land.error,'');
 const s=G.clone(land.state),c=s.cities[0],geo=G.geometryOf(s),a=geo.adjacent(c.tile)[0],b=geo.adjacent(a).find(t=>t!==c.tile);s.explored=map.map(t=>t.i);s.rivals[0].explored=map.map(t=>t.i);
 const declaration=G.transition(E,G.freeze(G.clone(s)),map,{type:'war',rival:0});assert.equal(declaration.error,'');assert.equal(turnCue(s,declaration.state,declaration),'danger');assert.equal(turnCue(declaration.state,declaration.state),null);
 s.rivals[0].war=true;s.rivals[0].warSince=s.turn;s.units.push({id:800,type:'warrior',tile:a,mp:2,hp:100,home:c.id});s.rivals[0].units=[{id:900,type:'warrior',tile:b,mp:2,hp:30}];c.project='granary';c.production=G.projectCost(E,s,'granary')-1;
 const out=endTurn(E,G.freeze(s),map,{settings:{...DEFAULT_AUTO,military:true,attack:true,scouts:false,builders:false,settlers:false,train:false,production:false,research:false,horizon:0},overrides:{},skip:[]});
 assert.equal(out.error,'');assert(out.state.cities[0].buildings.includes('granary'));assert.equal(out.battles.length,1);
 assert.equal(out.battles[0].presentation.style,'melee');assert(out.battles[0].counter>0);assert.equal(turnCue(s,out.state,out,false),'battle-clash');assert.equal(turnCue(s,out.state,out,true),'battle-clash');
});
