import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {earlyPacing,researchScale,pacedCost} from './pace.js';
import {researchQuote,markInsight} from './knowledge.js';
import {discoverFind,openingMilestones,allFinds} from './opening.js';
import {readSave,saveText} from './world-saves.js';
import {beginSaga,advanceSaga} from './saga-engine.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const make=(modern=true)=>G.newLanding(824201,{id:'random',pace:'marathon',victory:'sandbox',...(modern?{openingPace:1}:{})});
const go=(s,map,a)=>{const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'');return r.state};
const settled=(modern=true)=>{const l=make(modern),map=G.campaignMap(l);return {s:go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}),map}};
test('tier pacing is versioned, applies identically to rivals, and no old campaign or Standard research is changed',()=>{
 const modern=make(),old=make(false);assert(earlyPacing(modern));assert(!earlyPacing(old));assert.equal(G.rivalPerspective(modern,0).openingPace,1);
 for(const t of G.TECHS){const base=E.run('research-cost',t.tier),expected=[0,3,5,7,8,9][t.tier]||7;
  assert.equal(researchScale(modern,t.tier),expected);assert.equal(researchQuote(E,modern,t).base,pacedCost(E,modern,base,'research',expected));assert.equal(researchQuote(E,old,t).base,pacedCost(E,old,base,'research'));
  assert.equal(researchQuote(E,G.rivalPerspective(modern,0),t).base,researchQuote(E,modern,t).base);
  assert.equal(researchQuote(E,{...modern,pace:'standard'},t).base,base);
 }
});
test('real eureka receipt yields proportionate science savings in new Marathon, no fake discoveries or changed legacy quote',()=>{
 const modern=G.clone(make()),old=G.clone(make(false)),t=G.TECHS.find(t=>t.id==='irrigation');
 assert(markInsight(E,modern,t.id,modern.units[0].tile,t));assert(markInsight(E,old,t.id,old.units[0].tile,t));
 const m=researchQuote(E,modern,t),o=researchQuote(E,old,t);assert.equal(modern.researchInsights[t.id].saving,old.researchInsights[t.id].saving);
 assert.equal(m.saving,Math.min(m.base-1,o.saving*3));assert.equal(modern.researchInsights[t.id].quotedSaving,m.saving);assert.equal(old.researchInsights[t.id].quotedSaving,undefined);assert.equal(o.saving,old.researchInsights[t.id].saving);
 assert(!modern.techs.includes(t.id));assert.equal(m.cost,m.base-m.saving);assert(!markInsight(E,modern,t.id,modern.units[0].tile,t));
 // Actual research completion follows the same quote, not a display-only reduction.
 const {s,map}=settled(),q=G.clone(s);q.researchInsights=modern.researchInsights;q.science=m.cost;q.research=t.id;
 const next=go(q,map,{type:'turn'});assert(next.techs.includes(t.id));assert(next.science<m.cost);
});
test('visiting a real ruin during the quiet period defers the encounter, never drops it or generates an extra prompt',()=>{
 const {s,map}=settled(),q=G.clone(s),hero=q.units.find(u=>u.type==='traveler'),g=G.geometryOf(q);
 const ruin=map.find(t=>t.site&&g.adjacent(t.i).some(k=>!['water','mountain'].includes(map[k].terrain)));assert(ruin);
 hero.tile=g.adjacent(ruin.i).find(k=>!['water','mountain'].includes(map[k].terrain));hero.mp=3;
 const reached=go(q,map,{type:'move',unit:hero.id,tile:ruin.i});assert(reached.sites.includes(ruin.i));assert.equal(reached.deferredRuins.length,1);assert(!G.pendingFinds(reached).some(x=>x.tile===ruin.i&&x.key.startsWith('ruin:')));
 const before=G.clone(reached);before.turn=10;openingMilestones(before,G.PROJECTS);assert.equal(before.deferredRuins.length,1);
 const atGap=G.clone(before);atGap.turn=11;openingMilestones(atGap,G.PROJECTS);assert(!atGap.deferredRuins);const find=allFinds(atGap).find(x=>x.key==='ruin:'+ruin.i);assert(find);assert.equal(find.turn,11);assert.equal(find.seenTurn,1);
 openingMilestones(atGap,G.PROJECTS);assert.equal(allFinds(atGap).filter(x=>x.key===find.key).length,1);assert(!discoverFind(atGap,ruin.i,.5));
 const loaded=G.current(readSave(saveText(G.commit(G.newArchive(q.seed,true),reached))));assert.deepEqual(loaded.deferredRuins,reached.deferredRuins);
});
test('bounded deferred leads reserve distinct kinds and maintain one optional encounter per gap',()=>{
 const {s}=settled(),q=G.clone(s);for(let i=1;i<=6;i++){q.sites.push(i);discoverFind(q,i,i/10)}
 assert.equal(q.deferredRuins.length,4);assert.equal(new Set(q.deferredRuins.map(v=>v.kind)).size,4);
 for(let n=1;n<=4;n++){q.turn=1+n*10;openingMilestones(q,G.PROJECTS);assert.equal(allFinds(q).filter(x=>x.key.startsWith('ruin:')).length,n)}
 assert(!q.deferredRuins);assert.equal(new Set(allFinds(q).filter(x=>x.key.startsWith('ruin:')).map(x=>x.kind)).size,4);
 const legacy=G.clone(settled(false).s);assert(!discoverFind(legacy,8,.4));assert.equal(legacy.deferredRuins,undefined);
});
test('new saga jumps preserve profile and old replay scenarios do not acquire it',()=>{
 for(const modern of [true,false]){
  const initial=make(modern),archive=G.commit(G.newArchive(initial.seed,true),initial),a=beginSaga(G,archive,{parallel:true,duration:'short'}).archive,s=G.clone(G.current(a));
  s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · lost';
  const result=advanceSaga(G,E,G.commit(a,G.freeze(s)),{evacuate:true});assert(!result.error);
  assert.equal(earlyPacing(G.current(result.archive)),modern);
  if(!modern){const upgraded=advanceSaga(G,E,G.commit(a,G.freeze(s)),{evacuate:true,openingPace:1});assert.equal(upgraded.error,'');assert(earlyPacing(G.current(upgraded.archive)))}
 }
});
