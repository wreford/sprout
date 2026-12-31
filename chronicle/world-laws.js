// Permanent laws of selected alternate Earths. Landing, preview, saved maps
// and both sides of the economy use the same authored combination.
const rule=(id,text,tradition,name,combo,short)=>Object.freeze({id,text:text+' '+name+' combo: '+combo,baseText:text,tradition,name,combo,short});
export const WORLD_LAWS=Object.freeze({
 'continuity':rule('continuity','Libraries yield +2 science in every city.','stars','Knowledge Exports','With Mountain Observatories, a Library beside a mountain earns +3 gold/turn.','Library + adjacent mountain → +3 gold/turn'),
 'sea-league':rule('sea-league','Coastal cities gain +1 production and +2 gold each turn.','sea','Tidal Shipwrights','With the Tidal Covenant, a coastal Harbor working fish earns +3 production/turn.','Coastal Harbor + worked fish → +3 production/turn'),
 'green-covenant':rule('green-covenant','Each worked farm gives +1 additional food, up to three per city.','harvest','Irrigated Mills','With Golden Fields, a Granary working at least two farms earns +3 production/turn.','Granary + 2 worked farms → +3 production/turn')
});
export const worldLawFor=id=>Object.hasOwn(WORLD_LAWS,id)?WORLD_LAWS[id]:null;
export const worldLawComboFor=(law,tradition)=>law?.version===1&&worldLawFor(law.id)?.tradition===tradition?worldLawFor(law.id):null;
export function worldLawYield(engine,s,c,map,worked,near,values){
 const law=s.worldLaw?.version===1?worldLawFor(s.worldLaw.id):null;if(!law)return values;
 const coast=Number(law.id==='sea-league'&&near.some(k=>map[k].terrain==='water')),farms=law.id==='green-covenant'?worked.filter(k=>s.improvements[k]==='farm').length:0,library=Number(law.id==='continuity'&&c.buildings.includes('library'));
 const base=engine.runPolicy('world-law-yield',[...values,law.id,coast,farms,library]);
 if(law.tradition!==s.society?.pantheon)return base;
 const mountain=Number(law.id==='continuity'&&near.some(k=>map[k].terrain==='mountain')),fish=Number(law.id==='sea-league'&&worked.some(k=>map[k].terrain==='water'&&map[k].resource==='fish'));
 return engine.runPolicy('world-law-combo',[...base,law.id,s.society.pantheon,library,Number(c.buildings.includes('harbor')),Number(c.buildings.includes('granary')),coast,mountain,fish,farms]);
}
