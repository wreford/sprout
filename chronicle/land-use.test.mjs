import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {unitOrder,automationReadiness,DEFAULT_AUTO} from './automation.js'
import {landUseArt,gemTradingPostArt,oreMineArt} from './map-options.js'
import {resourceBadgeSlot,badgeInHex} from './map-view.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass',resource:'',site:false}));
 s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.techs=['irrigation','masonry','currency'];s.research=null;s.cities[0].project=null;s.units=[];s.improvements={};
 for(const r of s.rivals){r.war=false;r.defeated=true;r.cities=[];r.units=[]}
 return {s,map,c:s.cities[0]}
}
test('actual land-use choices follow terrain and discovery; original defaults and old sources survive',async()=>{
 const {s,map,c}=fixture(),t=map[c.tile];t.terrain='forest';
 assert.deepEqual(G.improvementKinds(E,s,t),['farm','trade','timber']);
 assert.deepEqual(G.improvementKinds(E,{...s,techs:[]},t),['farm']);
 assert.deepEqual(G.improvementKinds(E,s,{terrain:'desert'}),['trade','farm']);
 assert.deepEqual(G.improvementKinds(E,s,{terrain:'hill'}),['mine','farm','trade']);
 assert.deepEqual(G.improvementKinds(E,s,{terrain:'water'}),[]);
 const old=await createEngine(src);old.replaceSource(src.split('-- Optional land-use choices')[0]);assert.deepEqual(G.improvementPreviews(old,s,map,c.tile),G.improvementPreviews(E,s,map,c.tile));
 s.units=[{id:900,type:'builder',tile:c.tile,mp:2}];const before=JSON.stringify(s),q=G.transition(E,s,map,{type:'improve',unit:900,kind:'mine'});
 assert(q.error);assert.equal(q.state,s);assert.equal(JSON.stringify(s),before);
 const defaulted=G.transition(E,s,map,{type:'improve',unit:900});assert.equal(defaulted.error,'');assert.equal(defaulted.state.improvements[c.tile],'farm');
 const explicit=G.transition(E,s,map,{type:'improve',unit:900,kind:'timber'});assert.equal(explicit.error,'');assert.equal(explicit.state.improvements[c.tile],'timber');assert.equal(explicit.state.units[0].mp,0);
 const delta=G.yields(E,explicit.state,map,c.tile).map((n,i)=>n-G.yields(E,s,map,c.tile)[i]);assert.deepEqual(delta,[0,2,0]);assert.equal(s.improvements[c.tile],undefined);
});
test('timber supports real workshops, forecasts and editable Sprout policy; alternate uses do not falsely connect deposits',async()=>{
 const {s,map,c}=fixture(),t=G.adjacent(c.tile)[0];map[t].terrain='forest';c.buildings=['workshop'];c.pop=3;c.pinnedTiles=[t];s.units=[{id:901,type:'builder',tile:t,mp:2}];
 const before=G.economy(E,s,map,c),q=G.transition(E,s,map,{type:'improve',unit:901,kind:'timber'});assert.equal(q.error,'');
 const after=G.economy(E,q.state,map,q.state.cities[0]);assert.equal(after.prod,before.prod+3);
 const f=G.forecastDevelopment(E,q.state,map,[],1).state,actual=G.transition(E,q.state,map,{type:'turn'}).state;assert.equal(f.cities[0].production,actual.cities[0].production);
 map[t].terrain='hill';map[t].resource='ore';const terrace=G.transition(E,s,map,{type:'improve',unit:901,kind:'farm'});assert.equal(terrace.error,'');assert(!G.resourceConnected(terrace.state,map,t));
 const mine=G.transition(E,s,map,{type:'improve',unit:901,kind:'mine'});assert(G.resourceConnected(mine.state,map,t));
 const e=await createEngine(src);e.replaceSource(src.replace('timber-yield : [food prod gold | [food, prod + 2, gold]]','timber-yield : [food prod gold | [food, prod + 5, gold]]'));
 map[t].terrain='forest';map[t].resource='';assert.equal(G.yields(e,q.state,map,t)[1],G.yields(E,q.state,map,t)[1]+3)
});
test('builder governor chooses real timber in a mature industrial city and skips useless remote plots',()=>{
 const {s,map,c}=fixture();c.pop=12;
 const forest=c.tile;map[forest].terrain='forest';const our=G.owners(s);
 for(let k=0;k<G.N;k++)if(our[k]===0&&k!==forest)s.improvements[k]='farm';
 s.units=[{id:902,type:'builder',tile:forest,mp:2,home:c.id}];
 const settings={...DEFAULT_AUTO,builders:true,focus:'industry'},order=unitOrder(E,s,map,s.units[0],'industry',null,settings);assert.deepEqual(order,{type:'improve',unit:902,kind:'timber'});
 const remote=G.around(forest,2).find(k=>G.distance(k,forest)===2&&our[k]===0);
 s.improvements[forest]='timber';delete s.improvements[remote];s.units[0].tile=remote;
 assert.equal(unitOrder(E,s,map,s.units[0],'industry',null,settings),null);
 const status=automationReadiness(E,s,map,settings);assert.equal(status.canRun,false);assert.deepEqual(status.idle,[902]);
 const manual=G.transition(E,s,map,{type:'improve',unit:902});assert.equal(manual.error,'');
 map[remote].terrain='hill';map[remote].resource='ore';const connect=unitOrder(E,s,map,s.units[0],'industry',null,settings);assert.deepEqual(connect,{type:'improve',unit:902});
});
test('cached prospect reader returns exact same immutable alternatives and invalidates changed rules',async()=>{
 const {s,map}=fixture(),e=await createEngine(src),reader=G.improvementProspectReader(e,s,map);
 for(const t of map)assert.deepEqual(reader(t.i),G.improvementPreviews(e,s,map,t.i));
 assert.equal(reader(0),reader(1));assert(Object.isFrozen(reader(0)));assert(Object.isFrozen(reader(0)[0].delta));
 map[3].terrain='forest';const old=reader(3);e.replaceSource(src.replace('timber-yield : [food prod gold | [food, prod + 2, gold]]','timber-yield : [food prod gold | [food, prod + 5, gold]]'));
 assert.equal(reader(3).find(x=>x.kind==='timber').delta[1],5);assert.equal(old.find(x=>x.kind==='timber').delta[1],2)
});
test('map has recognisable deterministic terrain-appropriate farms and new sprite artwork',()=>{
 assert.equal(landUseArt('farm',{i:2,terrain:'hill'},'mekong'),2);
 assert.equal(landUseArt('farm',{i:3,terrain:'desert'},'nile'),4);
 assert.equal(landUseArt('timber',{i:4,terrain:'forest'},'nile'),3);
 const values=Array.from({length:50},(_,i)=>landUseArt('farm',{i,terrain:'grass'},'mekong'));
 assert(values.includes(1)&&values.includes(0)&&values.includes(-1));assert.deepEqual(values,Array.from({length:50},(_,i)=>landUseArt('farm',{i,terrain:'grass'},'mekong')));
 assert(existsSync(new URL('art/map-land-use-v57.webp',import.meta.url)));
});
test('completely occluded explored resource always gets a small marker within its own hex',()=>{
 const blocked=[{x:0,y:0,w:200,h:200}],p=resourceBadgeSlot(100,100,22,8,93,104,blocked);assert(p.mandatory);assert.equal(p.br,3);
 assert.deepEqual({x:p.x,y:p.y},badgeInHex(100,100,22,3,93,104,blocked));
 assert(Math.hypot(p.x-100,p.y-100)<22);assert(!resourceBadgeSlot(100,100,22,8,93,104,[]).mandatory);
});
test('actual builder choice dialog contains legal choices, specific benefits, resource and visual art',()=>{
 const {s,map,c}=fixture();map[c.tile].terrain='forest';s.units=[{id:903,type:'builder',mp:2,tile:c.tile}];let html='';
 const source=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=source.indexOf('function improvementDisplay('),end=source.indexOf('function dimensionArt(',start);
 const scope={state:s,unitId:903,engine:E,map,G,landUseArt,safe:x=>String(x),dialog:v=>{html=v}};const build=runInNewContext(source.slice(start,end)+';buildOptions',scope);
 build();assert.match(html,/Farm/);assert.match(html,/Timber camp/);assert.match(html,/Trading post/);assert.match(html,/\+2 production/);assert.match(html,/data-kind="timber"/);assert.match(html,/map-land-use-v57.webp/);assert(!html.includes('data-kind="mine"'));
});

test('gem post art requires a real trade improvement and preserves alternate trade scenery',()=>{
 const s=G.clone(G.newWorld(824201)),map=G.makeMap(s.seed);s.cities[0].pop=12;
 const t=map.find(t=>t.resource==='gems'&&G.owners(s)[t.i]===0);assert(t);
 s.techs=['currency'];s.explored=map.map(x=>x.i);s.units=[{id:9901,type:'builder',tile:t.i,mp:2}];
 assert(!gemTradingPostArt(s.improvements[t.i],t));assert(!gemTradingPostArt('mine',t));
 const q=G.transition(E,s,map,{type:'improve',unit:9901,kind:'trade'});assert.equal(q.error,'');
 assert.equal(q.state.improvements[t.i],'trade');assert(G.resourceConnected(q.state,map,t.i));assert(gemTradingPostArt(q.state.improvements[t.i],t));
 assert.equal(s.improvements[t.i],undefined);
 for(const resource of ['','grain','ore','fish'])assert(!gemTradingPostArt('trade',{resource}));
 assert.equal(readFileSync(new URL('art/gem-trading-post-v166.webp',import.meta.url)).subarray(8,12).toString(),'WEBP');
});

test('ore mine has distinct art only for the actual connected deposit',()=>{
 const s=G.clone(G.newWorld(824203)),map=G.makeMap(s.seed);s.cities[0].pop=12;
 const t=map.find(t=>t.resource==='ore'&&G.owners(s)[t.i]===0&&t.i!==s.cities[0].tile);assert(t);
 s.techs=['masonry'];s.explored=map.map(x=>x.i);s.units=[{id:9901,type:'builder',tile:t.i,mp:2}];
 assert(!oreMineArt(s.improvements[t.i],t));assert(!oreMineArt('farm',t));
 const q=G.transition(E,s,map,{type:'improve',unit:9901,kind:'mine'});assert.equal(q.error,'');
 assert(G.resourceConnected(q.state,map,t.i));assert(oreMineArt(q.state.improvements[t.i],t));assert.equal(s.improvements[t.i],undefined);
 for(const resource of ['','grain','gems','fish'])assert(!oreMineArt('mine',{resource}));
 const bytes=readFileSync(new URL('art/ore-mine-map-v198.webp',import.meta.url));assert(bytes.length<20000);assert.equal(bytes.subarray(8,12).toString(),'WEBP');
});
