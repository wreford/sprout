import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {planAutomation,DEFAULT_AUTO,automationReadiness,cityAdvisor} from './automation.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass',site:false,resource:''})),c=s.cities[0];
 s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.units=[];s.techs=['irrigation','masonry','currency','writing','mathematics','printing'];s.research=null;
 for(const r of s.rivals){r.defeated=true;r.cities=[];r.units=[];r.war=false;r.treaty=false}
 c.pop=5;c.food=0;c.project='warrior';c.buildings=['granary','workshop','market','library','academy','press'];s.improvements={};
 const a=G.adjacent(c.tile);s.improvements[a[0]]='farm';s.improvements[a[1]]='timber';s.improvements[a[2]]='trade';c.pinnedTiles=[...a.slice(0,3)];
 return {s,map,c}
}
test('four real specialist economies require completed buildings and three population, with precise bonuses, immutable reducer and legacy sources',async()=>{
 const {s,map,c}=fixture(),base=G.economy(E,s,map,c);
 const old=await createEngine(src);old.replaceSource(src.split('-- Districts are a city priority')[0]);
 for(const [key,idx,min] of [['growth',0,2],['industry',1,2],['commerce',2,2],['science',3,3]]){
  const before=JSON.stringify(s),preview=G.cityPolicyPreview(E,s,map,c,key),q=G.transition(E,s,map,{type:'work-policy',city:c.id,key});
  assert.equal(q.error,'');const city=q.state.cities[0],e=G.economy(E,q.state,map,city);
  assert(G.cityDistrict(city));assert(preview.bonus[idx]>=min);assert.deepEqual(preview.delta,['food','prod','gold','science'].map(k=>e[k]-base[k]));
  assert.deepEqual(G.economy(old,q.state,map,city),e);assert.equal(JSON.stringify(s),before);
  assert.equal(G.cityDistrict({...city,pop:2}),null);assert.equal(G.cityDistrict({...city,buildings:[]}),null);
 }
 const mod=await createEngine(src);mod.replaceSource(src.replace('1 + academy + press','5 + academy + press'));
 const science=G.transition(E,s,map,{type:'work-policy',city:c.id,key:'science'}).state;
 assert.equal(G.economy(mod,science,map,science.cities[0]).science,G.economy(E,science,map,science.cities[0]).science+4);
});
test('governors and advisors specialize only legal mature cities, never override manual priority or make empty repeat orders',()=>{
 const {s,map,c}=fixture(),settings={...DEFAULT_AUTO,production:false,scouts:false,builders:false,cityGovernors:{[c.id]:{mode:'governor',focus:'science'}}},before=JSON.stringify(s);
 const advice=cityAdvisor(E,s,map,c,settings),p=planAutomation(E,s,map,settings);
 assert.equal(JSON.stringify(s),before);assert.deepEqual(p.steps,[{type:'work-policy',city:c.id,key:'science',automatic:true}]);assert(advice.steps.some(a=>a.type==='work-policy'&&a.key==='science'));
 assert.equal(p.state.cities[0].workPolicyAuto,true);assert(!automationReadiness(E,p.state,map,settings).canRun);
 const manual=G.transition(E,p.state,map,{type:'work-policy',city:c.id,key:'industry'}).state;assert.equal(manual.cities[0].workPolicyAuto,false);
 assert(!automationReadiness(E,manual,map,settings).canRun);assert(G.transition(E,manual,map,{type:'work-policy',city:c.id,key:'science',automatic:true}).error);
 const delegated=G.transition(E,manual,map,{type:'work-policy',city:c.id,key:'auto'}).state;assert(automationReadiness(E,delegated,map,settings).canRun);
 const a=G.clone(s);a.cities[0].pop=2;assert(!automationReadiness(E,a,map,settings).canRun);
 assert(!automationReadiness(E,s,map,{...settings,cityGovernors:{[c.id]:{mode:'advisor',focus:'science'}}}).canRun);
 assert.equal(p.state.cities[0].project,'warrior');assert.equal(s.turn,p.state.turn);
});
test('mature cities retain bounded reserves without fictional population 13, forecasts match actual turns',()=>{
 const {s,map,c}=fixture();c.pop=12;c.food=67;c.workPolicy='growth';for(const k of G.around(c.tile,1))s.improvements[k]='farm';
 assert.deepEqual(G.nextGrowth(E,c,100),[12,68]);assert.deepEqual(G.nextGrowth(E,{...c,food:5},1),[12,0]);
 const actual=G.transition(E,s,map,{type:'turn'}).state,forecast=G.forecastDevelopment(E,s,map,[],1).state;
 assert.equal(actual.cities[0].pop,12);assert.equal(actual.cities[0].food,forecast.cities[0].food);assert(!actual.log.some(l=>l.text.includes('grew to 13')));
 assert.equal(G.growthEstimate(E,c,100).capped,true)
});
test('exact priority read-model cache reuses immutable results and invalidates when Sprout source changes',async()=>{
 const {s,map}=fixture(),e=await createEngine(src),f=G.freeze(s),c=f.cities[0],v=G.economyView(e,f,map);
 for(const k of Object.keys(G.WORK_POLICIES)){const q=v.priority(c,k);assert.deepEqual(q,G.cityPolicyPreview(e,f,map,c,k,v));assert.equal(v.priority(c,k),q);assert(Object.isFrozen(q.delta))}
 const before=v.priority(c,'science');e.replaceSource(src.replace('1 + academy + press','5 + academy + press'));const after=v.priority(c,'science');assert.equal(after.delta[3],before.delta[3]+4);assert.equal(before.bonus[3],3);
});
test('selected city UI shows true district art and precise actual changes, including science and manual override',()=>{
 const {s,map,c}=fixture();c.workPolicy='science';c.workPolicyAuto=true;const state=G.freeze(s),v=G.economyView(E,state,map),source=readFileSync(new URL('game.js',import.meta.url),'utf8');
 const fn=runInNewContext(source.slice(source.indexOf('function cityPriorityControls'),source.indexOf('function renderCities(){'))+';cityPriorityControls',{state,map,G,engine:E,economyView:()=>v,resourceIcon:k=>k,safe:String,citySettings:()=>({production:true}),activeAuto:()=>({})});
 const html=fn(state.cities[0],v.get(state.cities[0]),true);
 assert.match(html,/Scholars’ quarter/);assert.match(html,/science \+3/);assert.match(html,/Governor/);assert.match(html,/data-key="science" aria-pressed="true"/);assert.match(html,/policy-delta/);assert(existsSync(new URL('art/map-districts-v58.webp',import.meta.url)));
});

test('balanced governors use actual local economies, keep a good specialization, and respect explicit focus',async()=>{
 const {s,map,c}=fixture(),settings={...DEFAULT_AUTO,production:true,scouts:false,builders:false,focus:'balanced'};
 c.pop=6;c.pinnedTiles=[];c.buildings=['granary','workshop','market','library'];
 for(const k of G.adjacent(c.tile)){map[k].terrain='forest';s.improvements[k]='timber'}
 const industrial=planAutomation(E,s,map,settings);assert.equal(industrial.state.cities[0].workPolicy,'industry');
 assert(!automationReadiness(E,industrial.state,map,settings).canRun);
 const farm=G.clone(s);for(const k of G.adjacent(c.tile)){map[k].terrain='grass';farm.improvements[k]='farm'}
 const agricultural=planAutomation(E,farm,map,settings);assert.equal(agricultural.state.cities[0].workPolicy,'growth');
 const requested=planAutomation(E,farm,map,{...settings,focus:'science'});assert.equal(requested.state.cities[0].workPolicy,'science');
 const manual=G.transition(E,farm,map,{type:'work-policy',city:c.id,key:'commerce'}).state;assert(!automationReadiness(E,manual,map,settings).canRun);
 const legacy=await createEngine(src);legacy.replaceSource(src.split('-- Balanced governors compare')[0]);
 assert.deepEqual(planAutomation(legacy,farm,map,settings).steps,agricultural.steps);
 const e=await createEngine(src);e.replaceSource(src.replace('food-value + prod + (gold * 0.75) + science','food-value + prod + (gold * 0.75) + (science * 30)'));
 assert.equal(planAutomation(e,farm,map,settings).state.cities[0].workPolicy,'science');
});
