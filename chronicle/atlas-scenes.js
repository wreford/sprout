// Each original illustration is independent; only the one needed is loaded.
export const ATLAS_SCENES=Object.freeze({
 vow:{title:'A promise in public',file:'atlas-vow-v72.webp',caption:'Everyone heard it said. Now everyone waits to see it done.'},
 'astronomy-breakthrough':{title:'The heavens open',file:'atlas-breakthrough-v72.webp',caption:'The stars belong to every age. Astronomy makes a celestial victory project possible.'},
 'research-insight':{title:'The wisdom of experience',file:'atlas-insight-v68.webp',caption:'The knowledge Atlas finds in this world changes what her civilization is able to discover. Each inspiration reduces the science needed for a real technology.'},
 'companion-mastery':{title:'The work of many hands',file:'atlas-companion-mastery-v66.webp',caption:'The people Atlas rescued have found their own place in this new history. Their skills grow through the work they choose to do.'},
 'hero-command':{title:'Those who stand together',file:'atlas-rally-v65.webp',caption:'Atlas discovers that courage can be carried from one world into another.'},
 railway:{title:'A road across mountains',file:'atlas-railway-v56.webp',caption:'The first great railway crosses the valley. Every city gains two production, and land travel becomes easier.'},
 observatory:{title:'The sky remembers',file:'atlas-observatory-v56.webp',caption:'Ancient astronomers trace the same constellations as Atlas’s gate. Every city gains science, academies gain another point, and awakened gates yield twice the science.'},
 'golden-age':{title:'An age of possibility',file:'atlas-golden-age-v52.webp',caption:'A civilization finds momentum. Every city contributes more production and science during this golden age.'},
 foundation:{title:'The first settlement',file:'atlas-foundation-v29.webp',caption:'Atlas helps build a home in an unfamiliar age.'},
 gate:{title:'The stone remembers',file:'atlas-gate-v29.webp',caption:'A forgotten doorway answers her touch.'},
 research:{title:'Knowledge across ages',file:'atlas-research-v29.webp',caption:'Local scholars and Atlas share discoveries.'},
 peace:{title:'The quiet after the storm',file:'atlas-armistice-v50.webp',caption:'Two civilizations lay down their quarrel. For fifteen turns, trade, recovery and the future can begin again.'},
 'resource-accord':{title:'The roads between kingdoms',file:'atlas-resource-accord-v54.webp',caption:'The world grows richer when people share what their land provides. Connected resources flow through the accord without separate orders.'},
 'maritime-commerce':{title:'Across the quiet sea',file:'atlas-maritime-v61.webp',caption:'Two harbors open a sea lane. Goods cross the water, and the towns begin to prosper together.'},
 'domestic-rail':{title:'A railway joins two cities',file:'atlas-railway-v56.webp',caption:'The railway connects a real route through our territory. Trade enriches both cities and the line carries additional production.'},
 'domestic-commerce':{title:'The road home',file:'atlas-domestic-commerce-v60.webp',caption:'The roads make distant places neighbours. Markets connect cities across their own land, and the exchange enriches both.'},
 trade:{title:'An agreement between worlds',file:'atlas-trade-v29.webp',caption:'A new relationship grows through peaceful exchange.'},
 wonder:{title:'A monument to possibility',file:'atlas-wonder-v29.webp',caption:'A great enterprise changes the landscape.'},
 forge:{title:'From earth to iron',file:'atlas-forge-v41.webp',caption:'The age of iron begins with people who know the land. Atlas sees a familiar idea take a different shape.'},
 press:{title:'A thousand voices',file:'atlas-press-v41.webp',caption:'Ideas no longer belong to a single room. Every printed page lets a discovery outlive its maker.'},
 water:{title:'Water for a city',file:'atlas-water-v41.webp',caption:'The canals taught them to harvest the river. The waterworks teach them to share it.'},
 gardens:{title:'Hanging Gardens',file:'atlas-gardens-v51.webp',caption:'A garden for the whole civilization. Each city gains food, with more from worked farms.'},
 pyramid:{title:'The Great Pyramid',file:'atlas-pyramid-v51.webp',caption:'An impossible-looking project becomes real. Its craft gives every city more production, especially with a Monument.'},
 library:{title:'The Great Library',file:'atlas-library-v49.webp',caption:'A place for every question. Knowledge flows to every city (+2 science per turn each).'},
 archive:{title:'What history remembers',file:'atlas-archive-v41.webp',caption:'A nation preserves its own story. Among the shelves, Atlas recognizes the old circle of the gate.'},
 'gate-discovery':{title:'The old circle',file:'atlas-gate-v29.webp',caption:'Gates near and far answer to the same touch. They were never separate doors.'},
 'gate-network':{title:'A civilization around the stone',file:'atlas-observatory-v56.webp',caption:'Roads, printed pages and an observatory. For the first time, people here can read the marks on the stone.'},
 'gate-restoration':{title:'The circle is whole',file:'atlas-breakthrough-v72.webp',caption:'The restored gates shine together. Home may be a direction after all.'},
 legacy:{title:'History is not yet written',file:'atlas-legacy-v29.webp',caption:'Atlas looks upon a civilization changed by her journey.'}
});
export const PROJECT_CHAPTERS=Object.freeze({foundry:'forge',press:'press',waterworks:'water',archive:'archive',greatlibrary:'library',gardens:'gardens',pyramid:'pyramid',railway:'railway',observatory:'observatory'});
export function recordChapter(s,c,project){
 const key=PROJECT_CHAPTERS[project];if(!key||(s.chapters||[]).some(q=>q.key===key))return;
 s.chapters=[...(s.chapters||[]),{key,turn:s.turn,city:c.name,tile:c.tile}]
}
export function projectChapters(s){
 const recorded=(s.chapters||[]).filter(q=>Object.values(PROJECT_CHAPTERS).includes(q.key));
 const known=new Set(recorded.map(q=>q.key));
 // Old saves get an honest undated illustration for buildings that already exist.
 return [...recorded,...Object.entries(PROJECT_CHAPTERS).flatMap(([p,key])=>{
   if(known.has(key))return [];const c=s.cities.find(c=>c.buildings.includes(p));
   return c?[{key,city:c.name,tile:c.tile}]:[]
 })]
}
export function atlasMoments(s){
 const moments=[];
 if(s.cities.length)moments.push('foundation');
 if(Object.keys(s.researchInsights||{}).length)moments.push('research-insight');
 if(s.companionMoments?.length)moments.push('companion-mastery');
 if(s.vows?.recent?.length)moments.push('vow');
 if(s.commandMoments?.length)moments.push('hero-command');
 if(s.goldenAge?.earned?.some(x=>x.turn!==null))moments.push('golden-age');
 if((s.attunedGates||[]).length||(s.expeditions||[]).length)moments.push('gate');
 if(s.techs.length)moments.push('research');
 if(s.techs.includes('astronomy'))moments.push('astronomy-breakthrough');
 if(s.rivals.some(r=>r.treaty))moments.push('trade');
 if(s.maritimeTrade)moments.push('maritime-commerce');
 if(s.domesticTrade)moments.push(s.domesticTrade.kind==='rail'?'domestic-rail':'domestic-commerce');
 if(s.resourceAccord||s.rivals.some(r=>r.treaty&&r.tradeType==='resources'))moments.push('resource-accord');
 if(s.rivals.some(r=>r.peaceUntil))moments.push('peace');
 if(s.cities.some(c=>c.buildings.some(k=>['gardens','pyramid','canal','greatlibrary','aqueduct','railway','powergrid','observatory','archive','mint','broadcast','celestial'].includes(k))))moments.push('wonder');
 for(const q of projectChapters(s))moments.push(q.key);
 for(const [i,k] of ['gate-discovery','gate-network','gate-restoration'].entries())if(s.campaign?.stages?.[i])moments.push(k);
 if(s.victory?.includes('victory')||s.campaign?.achieved?.includes('victory'))moments.push('legacy');
 return moments
}
