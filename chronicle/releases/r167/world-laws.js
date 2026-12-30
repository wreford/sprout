// Permanent laws of selected alternate Earths. The text and id are shared by
// landing, preview, saved map and both player/rival economy calculations.
export const WORLD_LAWS=Object.freeze({
 'continuity':Object.freeze({id:'continuity',text:'Libraries yield +2 science in every city.'}),
 'sea-league':Object.freeze({id:'sea-league',text:'Coastal cities gain +1 production and +2 gold each turn.'}),
 'green-covenant':Object.freeze({id:'green-covenant',text:'Each worked farm gives +1 additional food, up to three per city.'})
});
export const worldLawFor=id=>Object.hasOwn(WORLD_LAWS,id)?WORLD_LAWS[id]:null;
export function worldLawYield(engine,s,c,map,worked,near,values){
 const law=worldLawFor(s.worldLaw?.id);if(s.worldLaw?.version!==1||!law)return values;
 const coast=Number(law.id==='sea-league'&&near.some(k=>map[k].terrain==='water')),farms=law.id==='green-covenant'?worked.filter(k=>s.improvements[k]==='farm').length:0,library=Number(law.id==='continuity'&&c.buildings.includes('library'));
 return engine.runPolicy('world-law-yield',[...values,law.id,coast,farms,library]);
}
