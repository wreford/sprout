// Each original illustration is independent; only the one needed is loaded.
export const ATLAS_SCENES=Object.freeze({
 foundation:{title:'The first settlement',file:'atlas-foundation-v29.webp',caption:'Atlas helps build a home in an unfamiliar age.'},
 gate:{title:'The stone remembers',file:'atlas-gate-v29.webp',caption:'A forgotten doorway answers her touch.'},
 research:{title:'Knowledge across ages',file:'atlas-research-v29.webp',caption:'Local scholars and Atlas share discoveries.'},
 trade:{title:'An agreement between worlds',file:'atlas-trade-v29.webp',caption:'A new relationship grows through peaceful exchange.'},
 wonder:{title:'A monument to possibility',file:'atlas-wonder-v29.webp',caption:'A great enterprise changes the landscape.'},
 legacy:{title:'History is not yet written',file:'atlas-legacy-v29.webp',caption:'Atlas looks upon a civilization changed by her journey.'}
});
export function atlasMoments(s){
 const moments=[];
 if(s.cities.length)moments.push('foundation');
 if((s.attunedGates||[]).length||(s.expeditions||[]).length)moments.push('gate');
 if(s.techs.length)moments.push('research');
 if(s.rivals.some(r=>r.treaty))moments.push('trade');
 if(s.cities.some(c=>c.buildings.some(k=>['canal','greatlibrary','aqueduct','railway','powergrid','observatory','archive','celestial'].includes(k))))moments.push('wonder');
 if(s.victory?.includes('victory')||s.campaign?.achieved)moments.push('legacy');
 return moments
}
