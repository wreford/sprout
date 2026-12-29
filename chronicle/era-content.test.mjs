// Era content: the discoveries, the works they open, and what each one really does.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {ERA_COUNTS} from './era-works.js';import {watchStart,watchStep} from './watch-model.js';import {packValue,readSave} from './world-saves.js';import {RESEARCH_INSIGHTS,INSIGHT_EVIDENCE} from './knowledge.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const edit=(s,f)=>{const c=G.clone(s);f(c);return G.freeze(c)},apply=(s,map,a,engine=E)=>{const r=G.transition(engine,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state};
const begin=(more={},seed=824201)=>watchStart(E,seed,{scenario:{id:'random',region:'aegean',era:'foundations',rivals:3,victory:'sandbox',difficulty:'easy',...more}});
const wet=t=>['water','mountain'].includes(t.terrain),alone=s=>edit(s,c=>{c.rivals=[]});
const KEYS=['food','prod','gold','science'],per=(s,map,c=s.cities[0],engine=E)=>{const e=G.economy(engine,s,map,c);return KEYS.map(k=>e[k])};
// What one work adds to one city, everything else held still.
const adds=(s,map,key,at=0,engine=E)=>{const b=edit(s,c=>{c.cities[at].buildings.push(key)}),was=per(s,map,s.cities[at],engine);return per(b,map,b.cities[at],engine).map((n,i)=>n-was[i])};
const byId=id=>G.TECHS.find(t=>t.id===id);

test('every discovery has a real place in the order of knowledge and opens a real work',()=>{
 const ids=G.TECHS.map(t=>t.id),old=ids.slice(0,ids.length-G.ERA_TECHS.length);assert.equal(new Set(ids).size,ids.length);assert.equal(old.length,27);
 for(const t of G.ERA_TECHS){
  const needs=G.techNeeds(t);assert(G.ERAS.some(e=>e.id===t.era),t.id);
  for(const n of needs){assert(byId(n),t.id+' needs '+n);assert(byId(n).tier<t.tier,t.id+' costs more than '+n);assert(G.ERAS.findIndex(e=>e.id===byId(n).era)<=G.ERAS.findIndex(e=>e.id===t.era),t.id+' never comes in an earlier age than '+n)}
  const path=G.researchPath({techs:[]},t.id);assert.equal(path.at(-1),t.id);path.forEach((id,i)=>assert(G.techNeeds(byId(id)).every(n=>path.indexOf(n)>=0&&path.indexOf(n)<i),id));
  assert(Object.values(G.ERA_WORKS).some(w=>w.req===t.id),t.id+' opens something');assert(ERA_COUNTS[t.spark[0]]);assert.equal(RESEARCH_INSIGHTS[t.id],t.spark[2]);assert.equal(INSIGHT_EVIDENCE[t.id],t.spark[3]);
 }
 const effects=new Set();
 for(const [k,w] of Object.entries(G.ERA_WORKS)){
  assert.equal(G.PROJECTS[k],w);assert(byId(w.req),k);assert(!w.buildingReq||G.PROJECTS[w.buildingReq],k);assert(w.cost>0&&w.desc);
  for(const [y,base,each,count,most] of w.gives){assert(KEYS.includes(y));assert([base,each,most].every(Number.isInteger));assert(ERA_COUNTS[count],count)}
  effects.add(JSON.stringify(w.gives))
 }
 assert.equal(effects.size,Object.keys(G.ERA_WORKS).length,'no two works do the same thing');
});
test('a discovery with two roots waits for both, and plans line both up',()=>{
 const {state}=begin(),t=byId('specialties'),s=edit(state,c=>{c.techs=['masonry','currency']});
 assert(!G.availableTech(s,t));assert.deepEqual(G.missingTechs(s,t),['writing']);assert.deepEqual(G.researchPath(s,'specialties'),['irrigation','writing','specialties']);
 const map=G.campaignMap(s),plan=apply(s,map,{type:'plan-research',tech:'specialties'});assert.deepEqual([plan.research,...plan.researchQueue],['irrigation','writing','specialties']);
 const cut=apply(plan,map,{type:'remove-research-plan',tech:'writing'});assert.deepEqual(cut.researchQueue,[],'what rests on it goes too');
 assert(G.transition(E,s,map,{type:'research',tech:'specialties'}).error);assert(G.availableTech(edit(s,c=>{c.techs.push('irrigation','writing')}),t));
});
test('works on the land: open ground, mixed country, heights and larders',()=>{
 const {state,map:world}=begin(),home=state.cities[0],near=G.adjacent(home.tile),map=world.map(t=>({...t})),lay=(...kinds)=>near.forEach((k,i)=>{map[k].terrain=kinds[i]||'grass';map[k].resource=null});
 let s=alone(edit(state,c=>{c.cities[0].pop=1;c.improvements={}}));assert(near.every(k=>G.owners(s)[k]===0));
 lay();assert.deepEqual(adds(s,map,'stockyard'),[3,0,0,0]);
 // A farm or a stockyard: the same hex can't serve both.
 assert.deepEqual(adds(edit(s,c=>{for(const k of near.slice(0,4))c.improvements[k]='farm'}),map,'stockyard'),[2,0,0,0]);
 lay('water','mountain','water','mountain','grass','hill');assert.deepEqual(adds(s,map,'stockyard'),[2,0,0,0]);
 assert.deepEqual(adds(s,map,'weavers'),[0,0,4,0]);lay();assert.deepEqual(adds(s,map,'weavers'),[0,0,1,0]);
 lay('hill','mountain','hill');assert.deepEqual(adds(s,map,'lenshouse'),[0,0,0,4]);lay('hill','hill','hill','hill','hill','hill');assert.deepEqual(adds(s,map,'lenshouse'),[0,0,0,5]);lay();assert.deepEqual(adds(s,map,'lenshouse'),[0,0,0,1]);
 lay('water','grass');map[near[0]].resource='fish';map[near[1]].resource='grain';assert.deepEqual(adds(s,map,'cannery'),[4,0,2,0]);
});
test('works on the people and the roads: cold stores, telegraph houses and landing fields',()=>{
 const {state,map}=begin();const s=n=>alone(edit(state,c=>{c.cities[0].pop=n}));
 assert.deepEqual([2,3,9,12].map(n=>adds(s(n),map,'coldstore')[0]),[0,1,3,4]);assert.equal(adds(s(12),map,'coldstore')[1],4);
 assert.deepEqual(adds(s(4),map,'landingfield'),[0,0,5,5]);assert.deepEqual(adds(s(4),map,'telegraphhouse'),[0,0,0,0]);
 // The same two buildings trade places once a road joins the city to another.
 const base=s(4),home=base.cities[0],own=G.owners(base),spot=map.find(t=>!wet(t)&&G.distance(t.i,home.tile)===3&&G.path(E,base,map,home.tile,t.i)?.length<=3);
 const two=edit(base,c=>{c.explored=map.map(t=>t.i);c.techs=['masonry','currency'];c.cities[0].buildings.push('market');c.cities.push({...G.clone(home),id:901,tile:spot.i,name:'Second',buildings:['market']})});
 assert.equal(G.domesticNetwork(two,map).counts[home.id],1);assert.deepEqual(adds(two,map,'landingfield'),[0,0,0,0]);assert.deepEqual(adds(two,map,'telegraphhouse'),[0,0,0,1]);assert(own);
});
test('a city takes one specialty, and each specialty asks for a different kind of play',()=>{
 const {state,map}=begin();let s=edit(state,c=>{c.techs=['masonry','currency','irrigation','writing','specialties'];c.cities[0].pop=3;c.cities[0].buildings=['market','library','workshop'];c.units=c.units.filter(u=>!G.isMilitary(u)||u.type==='traveler')});
 const c=()=>s.cities[0],keys=['fairtown','collegetown','watchtown'];
 assert(keys.every(k=>!G.availableProject(s,c(),k,map)));assert.equal(G.eraWorkBlock(s,c(),'fairtown'),'Requires population 4');
 s=edit(s,q=>{q.cities[0].pop=4});assert(keys.every(k=>G.availableProject(s,c(),k,map)));
 s=apply(s,map,{type:'project',city:c().id,project:'fairtown'});assert(!G.canQueueProject(s,c(),'watchtown',map),'a second specialty is never lined up behind the first');assert(G.canQueueProject(s,c(),'granary',map));
 const fair=edit(s,q=>{q.cities[0].project=null;q.cities[0].buildings.push('fairtown')});assert(keys.every(k=>!G.availableProject(fair,fair.cities[0],k,map)));assert.equal(G.eraWorkBlock(fair,fair.cities[0],'watchtown'),'This city is already a Fair Town');
 const other=edit(fair,q=>{q.cities.push({...G.clone(q.cities[0]),id:902,tile:q.cities[0].tile+60,buildings:['library']})});assert(G.availableProject(other,other.cities[1],'collegetown',map),'another city chooses for itself');
 const free=edit(s,q=>{q.cities[0].project=null;for(const r of q.rivals){r.treaty=false;r.war=false}});
 const treaties=n=>edit(free,q=>{for(let i=0;i<n;i++)q.rivals[i].treaty=true});assert.deepEqual([0,1,3].map(n=>adds(treaties(n),map,'fairtown')[2]),[0,2,6]);assert.equal(adds(edit(treaties(3),q=>{q.rivals[0].war=true}),map,'fairtown')[2],4);
 assert.equal(adds(free,map,'collegetown')[3],1);assert.equal(adds(edit(free,q=>{q.cities[0].buildings.push('academy');q.expeditions=[{world:'a',choice:'science'},{world:'b',choice:'science'},{world:'b',choice:'science'}]}),map,'collegetown')[3],4,'two schools and two worlds');
 assert.equal(adds(free,map,'watchtown')[1],0);const posted=edit(free,q=>{q.units.push({id:950,type:'warrior',tile:q.cities[0].tile,home:q.cities[0].id,mp:2,hp:100})});assert.equal(adds(posted,map,'watchtown')[1],4);
});
test('the Night of Lanterns is held once, binds the nation, and goes dark in war',()=>{
 const {state,map}=begin();let s=edit(state,c=>{c.techs=['pottery','weaving'];for(const r of c.rivals){r.war=false;r.treaty=false}c.cities[0].production=999;c.cities.push({...G.clone(c.cities[0]),id:903,tile:map.find(t=>!wet(t)&&G.distance(t.i,c.cities[0].tile)===4).i,name:'Second',buildings:[],production:0,project:null})});
 const was=G.society(s).cohesion;s=apply(s,map,{type:'project',city:s.cities[0].id,project:'lanterns'});assert.equal(G.eraWorkBlock(s,s.cities[1],'lanterns'),'Your nation has one already');assert(!G.availableProject(s,s.cities[1],'lanterns',map));
 const quiet=alone(s),next=apply(quiet,map,{type:'turn'});assert(next.cities[0].buildings.includes('lanterns'));assert.equal(G.society(next).cohesion,was+12);assert.equal(G.society(apply(next,map,{type:'turn'})).cohesion,was+12,'once');
 const lit=edit(s,c=>{c.cities[0].project=null;c.cities[0].buildings.push('lanterns')}),dark=edit(lit,c=>{c.rivals[0].war=true}),none=edit(s,c=>{c.cities[0].project=null});
 for(const i of [0,1]){assert.equal(per(lit,map,lit.cities[i])[2]-per(none,map,none.cities[i])[2],1);assert.equal(per(dark,map,dark.cities[i])[2],per(edit(none,c=>{c.rivals[0].war=true}),map,none.cities[i])[2])}
 assert.deepEqual(G.projectBenefit(E,none,map,none.cities[0],'lanterns').delta,[0,0,2,0],'the preview counts every city');
 assert.equal(G.score(E,lit),G.score(E,none),'a festival is no megaproject');
});
test('a forecast with new works in the queue is what really happens',()=>{
 const {state,map}=begin(),s=alone(edit(state,c=>{c.techs=['irrigation','masonry','pottery','writing','currency','herding','weaving','specialties'];c.cities[0].pop=4;c.cities[0].buildings=['library'];c.cities[0].project='stockyard';c.cities[0].queue=['lanterns','collegetown','weavers'];c.cities[0].production=15;c.researchInsights={};c.society={...G.clone(G.society(state)),cohesion:55};c.cities.push({...G.clone(c.cities[0]),id:904,tile:map.find(t=>!wet(t)&&G.distance(t.i,c.cities[0].tile)===4).i,name:'Second',pop:3,buildings:['market'],project:null,queue:[],production:0})}));
 const f=G.forecastDevelopment(E,s,map,[],30).state;let real=s;for(let i=0;i<30;i++)real=apply(real,map,{type:'turn'});
 assert(real.cities[0].buildings.includes('collegetown'));assert(real.cities[0].buildings.includes('lanterns'),'a festival in one city reaches the other in the forecast too');
 for(const k of ['gold','science','techs','society','researchInsights'])assert.deepEqual(f[k],real[k],k);assert.deepEqual(f.cities.map(c=>[c.pop,c.food,c.production,c.buildings]),real.cities.map(c=>[c.pop,c.food,c.production,c.buildings]));
});
test('one shared memory for many plans sees a Watch Town’s first soldier arrive, and leaves every plan exact',()=>{
 const {state,map}=begin(),s=alone(edit(state,c=>{c.techs=G.TECHS.map(t=>t.id);c.units=c.units.filter(u=>!G.isMilitary(u));c.cities[0].pop=5;c.cities[0].buildings=['workshop','watchtown'];c.cities[0].project=null;c.cities[0].queue=[];c.cities[0].production=0})),home=s.cities[0].id;
 const plans=[[],...['warrior','spearman','stockyard','weavers','lenshouse'].map(project=>[{type:'project',city:home,project}])],shared=new Map();
 const sum=(orders,cache)=>{const f=G.forecastDevelopment(E,s,map,orders,16,cache).state;return [f.cities,f.gold,f.science,f.society,G.forecastEconomies(E,f,map,cache)]};
 for(const orders of [...plans,...plans])assert.deepEqual(sum(orders,shared),sum(orders,new Map()),JSON.stringify(orders));
 const guarded=sum(plans[1],shared).at(-1)[0].prod,alone1=sum(plans[0],shared).at(-1)[0].prod;assert(guarded>=alone1+4);
});
test('what a ruler has really done inspires the new discoveries, once each',()=>{
 const {state,map}=begin();let s=alone(edit(state,c=>{c.researchInsights={};c.cities[0].pop=8;c.cities[0].food=0;c.techs=[]}));
 s=apply(s,map,{type:'turn'});assert(!s.researchInsights.coldstores);s=apply(edit(s,c=>{c.cities[0].pop=9}),map,{type:'turn'});
 const got=s.researchInsights.coldstores;assert.equal(got.turn,s.turn);assert(got.saving>0);const quote=G.researchQuote(E,s,byId('coldstores'));assert.equal(quote.cost,quote.base-got.saving);
 assert.deepEqual(apply(s,map,{type:'turn'}).researchInsights.coldstores,got);assert.equal(s.log.filter(l=>l.text.startsWith('Cold storage inspired')).length,1);
 assert.equal(apply(alone(edit(state,c=>{delete c.researchInsights;c.cities[0].pop=9})),map,{type:'turn'}).researchInsights,undefined,'campaigns without inspirations stay without');
});
// An early, a middle and a late way through, played with real orders and real turns.
for(const [name,first,techs,works,needs] of [
 ['early','foundations',['herding','weaving'],['stockyard','weavers','lanterns'],[]],
 ['middle','classical',['specialties','lenses'],['collegetown','lenshouse'],['library']],
 ['late','industrial',['canning','coldstores','telegraph','airmail','weather'],['cannery','coldstore','landingfield'],[]]
])test('a '+name+' path can be played from its first discovery to its last work',()=>{
 const w=begin({era:first}),map=w.map.map(t=>({...t}));let s=alone(edit(w.state,c=>{c.cities[0].pop=6;c.cities[0].buildings=needs}));const id=s.cities[0].id;G.adjacent(s.cities[0].tile).slice(0,2).forEach((k,i)=>{map[k].terrain=i?'hill':'grass';map[k].resource=i?null:'grain'});
 const rich=x=>edit(x,c=>{c.science=2000;c.cities[0].production=400});
 for(const t of techs)if(!s.techs.includes(t)){const path=G.researchPath(s,t,false);s=apply(s,map,{type:'plan-research',tech:t});for(let i=0;i<path.length+1&&!s.techs.includes(t);i++)s=apply(rich(s),map,{type:'turn'});assert(s.techs.includes(t),t)}
 for(const k of works){assert(G.availableProject(s,s.cities[0],k,map),k);const gain=adds(s,map,k);assert(gain.some(n=>n>0)&&gain.every(n=>n>=0),k+' '+gain);s=apply(s,map,{type:'project',city:id,project:k});s=apply(rich(s),map,{type:'turn'});assert(s.cities[0].buildings.includes(k),k)}
});
test('rivals and Watch take up the new content by the same rules',()=>{
 const w=begin({era:'industrial',pace:'standard'},19681);let s=w.state;const known=new Set(G.ERA_TECHS.map(t=>t.id)),start=s.techs.filter(t=>known.has(t));assert.deepEqual(start,['herding','weaving','specialties','lenses'],'a later start knows the earlier ages');
 while(s.turn<45)s=watchStep(E,s,w.map,'balanced').state;
 const built=r=>r.cities.flatMap(c=>c.buildings.filter(k=>G.ERA_WORKS[k]));assert(built(s).length>=2,built(s).join());assert(s.rivals.filter(r=>built(r).length>=2).length>=2);assert([s,...s.rivals].some(r=>r.techs.some(t=>['canning','telegraph','airmail','coldstores'].includes(t))));
 for(const r of [s,...s.rivals])for(const c of r.cities)assert(c.buildings.filter(k=>G.ERA_WORKS[k]?.group==='specialty').length<=1);
});
test('an old campaign that knew everything has something to look for again, and saves as before',()=>{
 const {state,map}=begin(),old=edit(state,c=>{c.techs=G.TECHS.slice(0,27).map(t=>t.id);c.research=null;c.researchQueue=[]});
 assert.deepEqual(G.ERA_TECHS.filter(t=>G.availableTech(old,t)).map(t=>t.id),['herding','weaving','specialties','lenses','canning','telegraph','parts','airmail','weather','tides']);
 const s=apply(apply(old,map,{type:'research',tech:'weaving'}),map,{type:'turn'});assert.deepEqual(readSave(packValue(s)),s);assert.deepEqual(readSave(JSON.stringify(s)),s);
});
test('wide worlds count their own neighbours, and the rule is editable Sprout',async()=>{
 const w=watchStart(E,824201,{scenario:{id:'random',size:'grand',rivals:4,pace:'marathon',victory:'sandbox'}}),g=G.geometryOf(w.state),c=w.state.cities[0],s=edit(w.state,q=>{q.cities[0].pop=1;q.improvements={}});
 const lands=new Set(g.adjacent(c.tile).map(k=>w.map[k].terrain)).size;assert.equal(adds(s,w.map,'weavers')[2],Math.min(4,lands));
 const plain=await createEngine(source,{aot:false}),double=await createEngine(source.replace('(count min most) * each + base','(count min most) * each * 2 + base'));
 assert.deepEqual(adds(s,w.map,'weavers',0,plain),adds(s,w.map,'weavers'));assert.equal(adds(s,w.map,'weavers',0,double)[2],2*Math.min(4,lands));
});
test('weather stations live on farms, and tidal works on the shore',()=>{
 const {state,map:world}=begin(),near=G.adjacent(state.cities[0].tile),map=world.map(t=>({...t}));near.forEach((k,i)=>{map[k].terrain=i<4?'grass':'water';map[k].resource=null});
 const s=n=>alone(edit(state,c=>{c.cities[0].pop=1;c.improvements={};for(const k of near.slice(0,n))c.improvements[k]='farm'}));assert.deepEqual([0,1,3,4].map(n=>adds(s(n),map,'weatherstation')[2]),[0,2,6,8]);
 assert.deepEqual(adds(s(0),map,'tidalworks'),[0,4,0,0]);near.forEach(k=>{map[k].terrain='water'});assert.deepEqual(adds(s(0),map,'tidalworks'),[0,8,0,0],'never more than four');
 // The same land feeds a Stockyard only while it is left alone.
 near.forEach(k=>{map[k].terrain='grass'});assert.deepEqual([0,4].map(n=>adds(s(n),map,'stockyard')[0]),[3,2]);
});
test('a nation has one parts exchange, and where it stands decides what it gives',()=>{
 const {state,map}=begin(),home=state.cities[0],spot=map.find(t=>!wet(t)&&G.distance(t.i,home.tile)===3&&G.path(E,state,map,home.tile,t.i)?.length<=3);
 const s=alone(edit(state,c=>{c.explored=map.map(t=>t.i);c.techs=G.TECHS.map(t=>t.id);c.cities[0].project=null;c.cities[0].buildings=['market'];c.cities.push({...G.clone(c.cities[0]),id:901,tile:spot.i,name:'Second'})}));
 assert.equal(G.domesticNetwork(s,map).counts[home.id],1);assert.deepEqual(adds(s,map,'partsexchange'),[0,2,0,0]);
 const built=edit(s,c=>{c.cities[0].buildings.push('partsexchange')});assert.equal(per(built,map,built.cities[1])[1],per(s,map,s.cities[1])[1],'only its own city gains');assert.equal(G.eraWorkBlock(built,built.cities[1],'partsexchange'),'Your nation has one already');
 const lined=apply(s,map,{type:'project',city:home.id,project:'partsexchange'});assert(!G.availableProject(lined,lined.cities[1],'partsexchange',map));
});
test('rulers never build a work that would add nothing where it stands',()=>{
 const {state,map}=begin(),s=alone(state),c=s.cities[0],at={own:G.owners(s),network:G.domesticNetwork(s,map)};
 for(const [k,w] of Object.entries(G.ERA_WORKS)){const gain=adds(s,map,k);assert.equal(G.workPays(s,map,c,k,at),!!w.once||gain.some(n=>n>0),k+' '+gain)}
 const w=begin({era:'industrial',pace:'standard'},19681);let q=w.state;while(q.turn<45){const n=watchStep(E,q,w.map,'balanced').state;for(const c of n.cities)for(const k of c.buildings)if(G.ERA_WORKS[k]&&!q.cities.find(o=>o.id===c.id)?.buildings.includes(k)){const before=G.clone(n);before.cities.find(o=>o.id===c.id).buildings=c.buildings.filter(b=>b!==k);const base=G.freeze(before);assert(G.workPays(n,w.map,c,k,{own:G.owners(n),network:G.domesticNetwork(n,w.map)})||per(base,w.map,base.cities.find(o=>o.id===c.id)).join()!==per(n,w.map,c).join()||['landingfield','stockyard','watchtown'].includes(k),k+' in '+c.name)}q=n}
});
