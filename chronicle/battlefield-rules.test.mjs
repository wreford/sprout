import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {attackSetups} from './attack-setup.js';
import {battleCueFor,battleFrame} from './battle-presentation.js';
import {battleCue} from './sound-policy.js';
import {saveText,readSave} from './world-saves.js';
import {watchStart,watchStep} from './watch-model.js';
import {beginSaga,advanceSaga} from './saga-engine.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const unit=(id,type,tile,mp=2,hp=100,extra={})=>({id,type,tile,mp,hp,...extra});
function field(enabled=true){
 const a=G.newArchive(824201,true,{id:'random',size:'compact',rivals:1,tacticalRules:2,...(enabled?{battlefieldRules:1}:{}),expandedArms:1,fieldworks:1});
 const l=G.current(a),map=G.campaignMap(l),land=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(land.error,'');
 const s=G.clone(land.state),g=G.geometryOf(s),enemy=g.id(7,7),from=g.id(6,7),hill=g.id(6,6),ally=g.id(7,8);
 const tiles=map.map(t=>({...t,terrain:t.i===hill?'hill':'grass',site:false,resource:null}));
 s.units=[];s.rivals[0].war=true;s.rivals[0].units=[];s.explored=tiles.map(t=>t.i);s.rivals[0].explored=[...s.explored];s.campaign={version:2,freeplay:true};s.improvements={};
 return {a,s,g,map:tiles,enemy,from,hill,ally}
}
const quote=(s,map,u,id)=>G.attackPreview(s,map,u,G.combatTargets(s,u).find(t=>t.id===id),E);
const attack=(s,map,u,t)=>G.transition(E,G.freeze(s),map,{type:'attack',unit:u.id,target:t,rival:0,kind:'unit'});
test('new battlefield elevation gives ranged units a genuine downhill advantage and uphill penalty, legacy exact',()=>{
 const {s,map,enemy,from,hill}=field(),a=unit(800,'archer',hill),b=unit(900,'warrior',enemy);s.units=[a];s.rivals[0].units=[b];
 const q=quote(s,map,a,900),old=G.clone(s);delete old.battlefieldRules;const base=quote(old,map,a,900);
 assert.equal(q.highGround,7);assert.equal(q.damage,base.damage+7);assert.equal(q.counterHighGround,0);
 const out=attack(s,map,a,900);assert.equal(out.error,'');assert.equal(out.battle.damage,q.damage);assert.equal(out.state.rivals[0].units[0].hp,q.targetHP);
 const uphill=G.clone(s);uphill.units[0].tile=from;uphill.rivals[0].units[0].tile=hill;const v=quote(uphill,map,uphill.units[0],900),plain=G.clone(uphill);delete plain.battlefieldRules;assert.equal(v.highGround,-5);assert.equal(v.damage,quote(plain,map,plain.units[0],900).damage-5);
 const melee=G.clone(s);melee.units[0].type='warrior';melee.rivals[0].units[0].tile=from;assert.equal(quote(melee,map,melee.units[0],900).highGround,0);
 assert.equal(G.highGround(s,map,hill,enemy,2),7);assert.equal(G.highGround(s,map,enemy,hill,2),-5);assert.equal(G.highGround(s,map,hill,enemy,1),0);
 assert.equal(G.highGround(s,map.map(t=>t.i===enemy?{...t,terrain:'water'}:t),hill,enemy,2,E),0);
 assert.equal(G.highGround(old,map,hill,enemy,2,E),0);
});
test('the same elevation rule affects a legal ranged counter and the actual rival perspective',()=>{
 const {s,map,enemy,from,hill}=field();const a=unit(800,'archer',from),b=unit(900,'archer',hill);s.units=[a];s.rivals[0].units=[b];
 const q=quote(s,map,a,900),old=G.clone(s);delete old.battlefieldRules;assert.equal(q.highGround,-5);assert.equal(q.counterHighGround,7);assert(q.counter>quote(old,map,a,900).counter);
 const p=G.rivalPerspective(s,0);assert.equal(p.battlefieldRules,1);const pq=quote(p,map,p.units[0],800);assert.equal(pq.highGround,7);assert.equal(pq.counterHighGround,-5);const r=attack(p,map,p.units[0],800);assert.equal(r.error,'');assert.equal(r.battle.damage,pq.damage);assert.equal(r.battle.counter,pq.counter);
});
test('recommended high ground is a real move then real strike, not a free movement or unseen terrain hint',()=>{
 const {s,map,enemy,from,hill}=field();const a=unit(800,'peltast',from,3);s.units=[a];s.rivals[0].units=[unit(900,'warrior',enemy)];
 const direct=quote(s,map,a,900),opts=attackSetups(E,s,map,a,enemy);const q=opts.find(x=>x.tile===hill);assert(q,JSON.stringify(opts));assert.equal(q.cost,2);assert.equal(q.left,1);assert.equal(q.preview.highGround,7);assert(q.preview.damage>direct.damage);
 const moved=G.transition(E,G.freeze(s),map,{type:'move',unit:a.id,tile:hill,knownOnly:true});assert.equal(moved.error,'');assert.equal(moved.state.units[0].mp,1);
 const out=attack(moved.state,map,moved.state.units[0],900);assert.equal(out.error,'');assert.equal(out.battle.damage,q.preview.damage);assert.equal(out.battle.counter,q.preview.counter);
 const fog=G.clone(s);fog.explored=fog.explored.filter(k=>k!==hill);assert(!attackSetups(E,fog,map,a,enemy).some(x=>x.tile===hill));
});
test('siege hit breaks a surviving unit stance, not a physical fort, and the next friendly strike exploits it',()=>{
 const {s,map,enemy,from,ally}=field();s.units=[unit(800,'catapult',from,1),unit(801,'warrior',ally,2)];const target=unit(900,'shieldguard',enemy,0,100,{fortified:true,standingFortify:true});s.rivals[0].units=[target];s.improvements[enemy]='fort';
 const q=quote(s,map,s.units[0],900);assert(q.breach&&q.targetHP>0);const out=attack(s,map,s.units[0],900);
 assert.equal(out.error,'');assert(out.battle.presentation.breach);assert.equal(out.battle.damage,q.damage);assert.equal(out.battle.counter,q.counter);assert.equal(out.state.rivals[0].units[0].fortified,false);assert(!out.state.rivals[0].units[0].standingFortify);assert.equal(out.state.improvements[enemy],'fort');
 assert.equal(battleCueFor(out.battle),'battle-breach');assert.equal(battleCue(out.state,out),'battle-breach');assert(battleFrame(out.battle,350).damage);
 const next=quote(out.state,map,out.state.units.find(u=>u.id===801),900);const braced=G.clone(out.state);braced.rivals[0].units[0].fortified=true;const prior=quote(braced,map,braced.units.find(u=>u.id===801),900);
 assert.equal(prior.terrainDefense-next.terrainDefense,9);assert(next.damage>prior.damage);assert(!next.breach);
 const done=attack(out.state,map,out.state.units.find(u=>u.id===801),900);assert.equal(done.error,'');assert.equal(done.battle.damage,next.damage);
 const legacy=G.clone(s);delete legacy.battlefieldRules;const old=attack(legacy,map,legacy.units[0],900);assert.equal(old.error,'');assert(old.state.rivals[0].units[0].fortified);assert(!old.battle.presentation.breach);
 const fallen=G.clone(s);fallen.rivals[0].units[0].hp=1;const kill=attack(fallen,map,fallen.units[0],900);assert.equal(kill.error,'');assert(!kill.battle.presentation.breach);assert.equal(battleCueFor(kill.battle),'battle-decisive-ranged');
 const non=G.clone(s);non.units[0].type='archer';non.units[0].mp=2;assert.equal(quote(non,map,non.units[0],900).breach,false);
});
test('new rules survive exact save, Watch and next jump while historical snapshots remain unmodified',()=>{
 const {a,s}=field();const archive=G.commit(a,G.freeze(s));assert.equal(G.current(readSave(saveText(archive))).battlefieldRules,1);
 const w=watchStart(E,824201,{scenario:{id:'frontier',size:'compact',rivals:2,tacticalRules:2,battlefieldRules:1}});assert.equal(w.state.battlefieldRules,1);
 let state=w.state;for(let n=0;n<3;n++)state=watchStep(E,state,w.map,'military').state;assert.equal(state.battlefieldRules,1);
 const old=G.newArchive(48221,true,{id:'random'}),saga=beginSaga(G,old,{parallel:true}).archive,failed=G.clone(G.current(saga));failed.units=failed.units.filter(q=>q.type!=='traveler');failed.victory='Defeat · Atlas fell';failed.turn=6;const saved=G.commit(saga,G.freeze(failed),true),before=JSON.stringify(saved);
 const crossed=advanceSaga(G,E,saved,{evacuate:true,tacticalRules:2,battlefieldRules:1});assert.equal(crossed.error,'');assert.equal(G.current(crossed.archive).battlefieldRules,1);assert.equal(JSON.stringify(saved),before);assert(!G.current(saved).battlefieldRules);
});

test('earned ready partners strike together once per turn; same preview, opponent rules and permanent receipt',async()=>{
 const {s,map,enemy,from,hill,g}=field();s.bondTactics=1;
 const a=unit(800,'archer',from,2,100,{bond:{id:801,level:3,turn:0}}),b=unit(801,'archer',hill,2,100,{bond:{id:800,level:3,turn:0}});s.units=[a,b];s.rivals[0].units=[unit(900,'shieldguard',enemy)];
 assert.equal(g.distance(from,hill),1);assert(g.distance(hill,enemy)<=2);
 const q=quote(s,map,a,900),legacy=G.clone(s);delete legacy.bondTactics;
 assert.equal(q.bondAssist.bonus,8);assert.equal(q.damage,quote(legacy,map,a,900).damage+8);
 const level2=G.clone(s);for(const u of level2.units)u.bond.level=2;assert.equal(quote(level2,map,level2.units[0],900).bondAssist.bonus,4);
 for(const patch of [{mp:0},{tile:from},{bondAssistTurn:s.turn},{bond:{id:999,level:3}},{hp:0}]){
  const other=G.clone(s);Object.assign(other.units[1],patch);assert.equal(quote(other,map,other.units[0],900).bondAssist,undefined)
 }
 const before=JSON.stringify(s);const out=attack(s,map,a,900);assert.equal(out.error,'');assert.equal(out.battle.damage,q.damage);assert.deepEqual(out.battle.presentation.bondAssist,q.bondAssist);assert.equal(JSON.stringify(s),before);
 const ready=out.state.units.find(u=>u.id===801);assert.equal(ready.mp,2);assert.equal(ready.bondAssistTurn,s.turn);assert.equal(out.state.bondTandemReceipt,1);
 assert.equal(quote(out.state,map,ready,900).bondAssist,undefined);
 const second=attack(out.state,map,ready,900);assert.equal(second.error,'');assert(!second.battle.presentation.bondAssist);
 const {parallelMarks}=await import('./parallel-histories.js');assert(parallelMarks(out.state,'stranded').includes('mastery:tandem-strike'));assert(!parallelMarks(s,'stranded').includes('mastery:tandem-strike'));
 const next=G.clone(out.state);next.turn++;next.units.forEach(u=>u.mp=2);assert.equal(quote(next,map,next.units[0],900).bondAssist.bonus,8);
 const rival=G.clone(s);rival.rivals[0].units=s.units.map(u=>({...u}));rival.units=[unit(900,'shieldguard',enemy)];const p=G.rivalPerspective(rival,0);assert.equal(p.bondTactics,1);const pq=quote(p,map,p.units[0],900);assert.equal(pq.bondAssist.bonus,8);assert.equal(attack(p,map,p.units[0],900).battle.damage,pq.damage);
});
