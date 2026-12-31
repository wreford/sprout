import test from 'node:test';import assert from 'node:assert/strict';
import {geometryFor} from './world-geometry.js';
import {planCityNeighborhoods,neighborhoodDetail,neighborhoodOpacity,CITY_NEIGHBORHOOD_ART} from './city-neighborhood.js';
const geo=geometryFor(15,19),home=geo.id(7,9),neighbor=geo.id(10,9),map=Array.from({length:geo.n},(_,i)=>({i,terrain:'grass',resource:'',site:false})),own=new Array(geo.n).fill(0),seen=new Set(map.map(t=>t.i));
const town=(pop,buildings=[],faction=0,tile=home)=>({tile,pop,buildings,faction});
const plan=(cities,{land=map,owners=own,known=seen,improvements={}}={})=>planCityNeighborhoods(cities,land,geo,owners,known,improvements);
const parcels=p=>[...p.byTile.values()];
test('actual population and completed buildings fill six adjacent parcels, then up to twelve connected ones',()=>{
 assert.equal(plan([town(1)]).byTile.size,0);
 assert.equal(plan([town(2)]).byTile.size,1);
 const p=plan([town(4,['market','library','workshop'])]);assert.equal(p.byTile.size,6);assert(parcels(p).every(x=>geo.distance(home,x.tile)===1));assert.deepEqual(new Set(parcels(p).map(x=>x.kind)),new Set(['housing',...Object.keys(CITY_NEIGHBORHOOD_ART)]));
 const mature=plan([town(12,['market','library','workshop','observatory','pyramid','celestial'])]);assert.equal(mature.byTile.size,12);assert(parcels(mature).some(x=>geo.distance(home,x.tile)===2));assert(!parcels(mature).some(x=>x.kind==='celestial'));for(const x of parcels(mature).filter(x=>geo.distance(home,x.tile)===2))assert(geo.adjacent(x.tile).some(k=>mature.byTile.has(k)&&geo.distance(home,k)===1));
 assert.deepEqual([...p.placedByCenter.get(home)],['market','library','workshop']);assert.equal(neighborhoodDetail(27),false);assert.equal(neighborhoodDetail(28),true);
});
test('reserved terrain, improvements, enemy land, neutral cities, fog and other centres never receive parcels or overhang',()=>{
 const land=map.map(t=>({...t})),ownership=[...own],known=new Set(seen),inner=geo.adjacent(home),[water,mountain,resource,gate,improved,foreign]=inner;
 land[water].terrain='water';land[mountain].terrain='mountain';land[resource].resource='grain';land[gate].site=true;ownership[foreign]=1;
 const p=plan([town(12,['market','library']),{...town(1,[],-1,neighbor),neutral:true}],{land,owners:ownership,known,improvements:{[improved]:'farm'}});assert.equal(p.byTile.size,0,'no disconnected outer town when ring one blocked');
 land[water].terrain='grass';let a=plan([town(12,['market','library']),{...town(1,[],-1,neighbor),neutral:true}],{land,owners:ownership,known,improvements:{[improved]:'farm'}});assert(a.byTile.has(water));
 for(const x of parcels(a)){for(const k of [x.tile,...x.overhang])assert(![mountain,resource,gate,improved,foreign,home,neighbor].includes(k))}
 known.delete(water);a=plan([town(12,['market','library'])],{land,owners:ownership,known,improvements:{[improved]:'farm'}});assert(!a.byTile.has(water));assert(parcels(a).every(x=>!x.overhang.includes(water)));
});
test('unit and exploration changes do not reshuffle existing actual landmarks; no duplicated tiles across cities',()=>{
 const cities=[town(8,['market','library']),town(8,['workshop','pyramid'],0,neighbor)],a=plan(cities),known=new Set([home,neighbor,...geo.adjacent(home)]),b=plan(cities,{known});
 assert(parcels(b).every(x=>a.byTile.get(x.tile).kind===x.kind&&a.byTile.get(x.tile).center===x.center));assert.equal(new Set(parcels(a).map(x=>x.tile)).size,a.byTile.size);assert(!a.byTile.has(home)&&!a.byTile.has(neighbor));
 const changed=plan(cities.map(c=>({...c,units:[{tile:home}],project:'granary'})));assert.deepEqual(changed,a);
 const grown=plan([town(10,['market','library','observatory']),cities[1]]);for(const x of parcels(a).filter(x=>x.center===home&&x.kind!=='housing'))assert.equal(grown.byTile.get(x.tile).kind,x.kind);
 assert.deepEqual(plan([...cities].reverse()).byTile,a.byTile);
});
test('opacity changes only for selected or overlapping actual figure geometry',()=>{
 const bounds={x:10,y:10,w:30,h:30};assert.equal(neighborhoodOpacity(bounds,[]),1);assert.equal(neighborhoodOpacity(bounds,[{x:40,y:40,w:10,h:10}]),1);assert.equal(neighborhoodOpacity(bounds,[{x:39,y:39,w:10,h:10}]),.57);assert.equal(neighborhoodOpacity(bounds,[],true),.72);
});
test('residential silhouettes are stable across visibility, distinct within a mature city and constrained to safe land',()=>{
 const a=plan([town(12)]),homes=parcels(a);assert(homes.every(q=>q.kind==='housing'&&Number.isInteger(q.variant)&&q.variant>=0&&q.variant<6));
 assert(new Set(homes.map(q=>q.variant)).size>=4);
 const hidden=new Set(seen);hidden.delete(homes[0].tile);
 for(const q of parcels(plan([town(12)],{known:hidden})))assert.equal(a.byTile.get(q.tile).variant,q.variant);
 assert(parcels(plan([town(3)])).every(q=>q.variant<4));
});
