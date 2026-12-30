import {EXPEDITION_WORLDS as LEGACY_EXPEDITION_WORLDS,ALL_EXPEDITION_WORLDS as EXPEDITION_WORLDS} from './expedition-worlds.js?v=99-harvest';
// Original encounters inspired by public-domain literary works, not film adaptations.
const BASE_DIMENSIONS=[
 {id:'eloi',name:'The Gardens of 802,701',source:'The Time Machine · H. G. Wells, 1895',url:'https://www.gutenberg.org/ebooks/35',text:'A white sphinx watches over gardens where the Eloi live. Beneath the marble, a machinery shaft hums. The last light is fading.',choices:[
  {name:'Study the underground machinery',detail:'Return with forgotten engineering',science:18,gold:0,hp:12,artifact:'Morlock mechanism'},
  {name:'Share a meal with the Eloi',detail:'Bring home resilient garden seeds',science:5,gold:12,hp:0,artifact:'Eloi seed packet'}]},
 {id:'hollow',name:'The Sea Beneath',source:'Journey to the Centre of the Earth · Jules Verne, 1864',url:'https://www.gutenberg.org/ebooks/18857',text:'A cavern stretches farther than the horizon. Strange fungi light a hidden ocean; mineral veins glow along the shore.',choices:[
  {name:'Map the cavern',detail:'Collect samples from the deep',science:16,gold:4,hp:0,artifact:'Subterranean chart'},
  {name:'Gather rare crystals',detail:'Climb down to the mineral shelves',science:4,gold:28,hp:10,artifact:'Luminous crystal'}]},
 {id:'plateau',name:'The Lost Plateau',source:'The Lost World · Arthur Conan Doyle, 1912',url:'https://www.gutenberg.org/ebooks/139',text:'Mist curls over an isolated tableland. Deep tracks cross the forest. A colossal creature calls across the valley.',choices:[
  {name:'Observe the herd',detail:'Return with field notes',science:20,gold:0,hp:0,artifact:'Prehistoric field journal'},
  {name:'Collect an ancient fossil',detail:'Venture into the exposed ravine',science:8,gold:22,hp:8,artifact:'Fossilized tooth'}]},
 {id:'wonderland',name:'The Garden of Impossible Doors',source:'Alice’s Adventures in Wonderland · Lewis Carroll, 1865',url:'https://www.gutenberg.org/ebooks/11',text:'Flowers tower above the path. Behind a brass door, the chamber seems smaller than the keyhole. Nothing here obeys the expected scale.',choices:[
  {name:'Follow the impossible geometry',detail:'Study a new way of measuring space',science:19,gold:0,hp:0,artifact:'Impossible compass'},
  {name:'Trade with the gardeners',detail:'Return with curious treasures',science:3,gold:24,hp:0,artifact:'Golden key'}]},
 {id:'barsoom',name:'The Red Canals of Barsoom',source:'A Princess of Mars · Edgar Rice Burroughs, 1912',url:'https://www.gutenberg.org/ebooks/62',text:'Two moons rise over a dry red world. A canal carries precious water to a distant copper city.',choices:[
  {name:'Study the canals',detail:'Learn from water engineers',science:22,gold:0,hp:0,artifact:'Barsoom water map'},
  {name:'Barter with the caravan',detail:'Trade a relic for rare metal',science:4,gold:25,hp:0,artifact:'Red copper seal'}]},
 {id:'atlantis',name:'The Rings of Atlantis',source:'Critias · Plato, fourth century BCE',url:'https://www.gutenberg.org/ebooks/1571',text:'An island city rises in bronze and stone. Concentric canals connect crowded harbours. The sea is strangely calm.',choices:[
  {name:'Study the harbour plans',detail:'Bring back a civil engineering drawing',science:21,gold:0,hp:0,artifact:'Atlantean harbour plan'},
  {name:'Visit the bronze markets',detail:'Return with a merchant’s gift',science:5,gold:26,hp:0,artifact:'Orichalcum ingot'}]},
 {id:'laputa',name:'The Island Above the Clouds',source:'Gulliver’s Travels · Jonathan Swift, 1726',url:'https://www.gutenberg.org/ebooks/829',text:'An island hangs above the clouds. Scholars measure impossible orbits while the people below struggle to be heard.',choices:[
  {name:'Study the floating observatory',detail:'Decode the motion of its bronze rings',science:15,gold:0,hp:0,artifact:'Laputan star chart',legacy:'science'},
  {name:'Listen to the people below',detail:'Learn to turn their practical ideas into industry',science:3,gold:10,hp:0,artifact:'Balnibarbian toolkit',legacy:'production'}]},
 {id:'selenite',name:'The City Under the Moon',source:'The First Men in the Moon · H. G. Wells, 1901',url:'https://www.gutenberg.org/ebooks/1013',text:'A silver cavern opens into an unfamiliar civilization. Lenses turn toward Earth. A faint pulse from the stone door follows Atlas.',choices:[
  {name:'Translate the lunar diagrams',detail:'Study an unfamiliar science',science:18,gold:0,hp:8,artifact:'Selenite lens',legacy:'science'},
  {name:'Observe lunar architecture',detail:'Learn how intricate structures support themselves',science:7,gold:6,hp:0,artifact:'Crystalline arch model',legacy:'production'}]},
 {id:'roc',name:'The Valley of the Roc',source:'The Arabian Nights · Sindbad’s voyages',url:'https://www.gutenberg.org/ebooks/19860',text:'Jewels glimmer in a sandstone valley. The shadow of a magnificent bird passes across the canyon. The shore is almost out of sight.',choices:[
  {name:'Follow the merchant route',detail:'Recover a navigational record',science:8,gold:10,hp:0,artifact:'Sindbad’s route chart',legacy:'science'},
  {name:'Collect an exposed gemstone',detail:'Risk a climb to the shining ledge',science:0,gold:28,hp:12,artifact:'Roc valley gem',legacy:'gold'}]},
 {id:'emerald',name:'The Emerald Road',source:'The Wonderful Wizard of Oz · L. Frank Baum, 1900',url:'https://www.gutenberg.org/ebooks/55',text:'A yellow road winds through a field of poppies toward glass spires. Atlas suspects some of the city’s wonders are ingenious illusions.',choices:[
  {name:'Investigate its optical wonders',detail:'Separate appearance from evidence',science:14,gold:2,hp:0,artifact:'Emerald prism',legacy:'science'},
  {name:'Learn from the farmers',detail:'Discover crops suited to an extraordinary landscape',science:4,gold:10,hp:0,artifact:'Poppy seed chest',legacy:'food'}]},
 {id:'erewhon',name:'Beyond the Range',source:'Erewhon · Samuel Butler, 1872',url:'https://www.gutenberg.org/ebooks/1906',text:'A hidden valley is lined with statues and abandoned machinery. Here, the people debate whether progress is a promise or a danger.',choices:[
  {name:'Read the book of machines',detail:'Return with a neglected theory of invention',science:14,gold:0,hp:0,artifact:'Erewhonian manuscript',legacy:'science'},
  {name:'Study the abandoned workshops',detail:'Recover a clever tool without disturbing the valley',science:5,gold:8,hp:6,artifact:'Silent clockwork',legacy:'production'}]},
 {id:'circe',name:'The Island of Circe',source:'The Odyssey · Homer',url:'https://www.gutenberg.org/ebooks/1727',text:'A courtyard of olive trees overlooks a turquoise sea. The gate hums beside a garden filled with unfamiliar herbs.',choices:[
  {name:'Learn the secrets of the garden',detail:'Return with medicinal and edible plants',science:8,gold:2,hp:0,artifact:'Circe’s herbarium',legacy:'food'},
  {name:'Study the island’s trade routes',detail:'Recover the knowledge of ancient sailors',science:6,gold:14,hp:0,artifact:'Aegean merchant seal',legacy:'gold'}]},
 {id:'flatland',name:'The Plane Beyond Perspective',source:'Flatland · Edwin A. Abbott, 1884',url:'https://www.gutenberg.org/ebooks/97',text:'Atlas steps out of the gate and sees an entire city from above and beside it at once. Its inhabitants are geometric outlines, with doors that open along directions she cannot name.',choices:[
  {name:'Translate the geometric library',detail:'Learn the mathematics of unfamiliar directions',science:18,gold:0,hp:0,artifact:'Book of the unseen axis',legacy:'science'},
  {name:'Trade models with the architects',detail:'Exchange instruments for a structural pattern',science:4,gold:16,hp:0,artifact:'Folded plane model',legacy:'production'}]},
 {id:'blazing',name:'The Polar Kingdom',source:'The Blazing World · Margaret Cavendish, 1666',url:'https://www.gutenberg.org/ebooks/51783',text:'Beyond a narrow passage of ice, a luminous river runs through a warm kingdom. Foxlike scholars offer Atlas a place at their council and a cup of unfamiliar tea.',choices:[
  {name:'Learn the polar gardens’ secret',detail:'Bring hardy seeds to the capital',science:5,gold:3,hp:0,artifact:'Northern greenhouse seeds',legacy:'food'},
  {name:'Visit the scholars’ exchange',detail:'Make peaceful trade with the new kingdom',science:6,gold:17,hp:0,artifact:'Blazing kingdom seal',legacy:'gold'}]},
 {id:'borderland',name:'The House Between Hours',source:'The House on the Borderland · William Hope Hodgson, 1908',url:'https://www.gutenberg.org/ebooks/10002',text:'An old circular house overlooks a ravine where the sky appears to split into other skies. Every window looks out on a different hour. Atlas hears a ticking that never repeats.',choices:[
  {name:'Read the astronomer’s notebook',detail:'Observe the changing sky from the safest window',science:19,gold:0,hp:0,artifact:'Chronicle of passing stars',legacy:'science'},
  {name:'Investigate the deeper chamber',detail:'Risk the dark stair to recover a metallic pivot',science:6,gold:24,hp:14,artifact:'Hourglass bearing'}]},
 {id:'purple',name:'The Last Observatory',source:'The Purple Cloud · M. P. Shiel, 1901',url:'https://www.gutenberg.org/ebooks/11229',text:'A violet haze drifts above deserted avenues and an isolated observatory. The lamps still burn. Behind a sealed door, instruments measure a sky that no one is watching.',choices:[
  {name:'Copy the observatory’s readings',detail:'Study records of the extraordinary atmosphere',science:16,gold:0,hp:4,artifact:'Violet spectroscope',legacy:'science'},
  {name:'Recover the abandoned stores',detail:'Salvage provisions from a damaged outer building',science:3,gold:23,hp:10,artifact:'Last expedition manifest',legacy:'food'}]},
 {id:'porcelain',name:'The Palace of Green Porcelain',source:'The Time Machine · H. G. Wells, 1895 · The Palace of Green Porcelain',url:'https://www.gutenberg.org/ebooks/35',text:'An immense green palace crowns the hills of 802,701. Beneath its cracked porcelain walls, Atlas finds a museum of extinct animals, ruined scientific instruments and the remains of a library no one can read.',choices:[
  {name:'Rescue the scientific catalogue',detail:'Copy what survived before the pages crumble',science:18,gold:0,hp:0,artifact:'Porcelain museum catalogue',legacy:'science'},
  {name:'Recover the cabinet of instruments',detail:'Teach the capital’s artisans how the old instruments fit together',science:6,gold:8,hp:0,artifact:'Museum instrument case',legacy:'production'}]},
 {id:'morlock',name:'The Wells of the Morlocks',source:'The Time Machine · H. G. Wells, 1895 · The Morlocks',url:'https://www.gutenberg.org/ebooks/35',text:'A circular well descends beneath the Eloi gardens. Atlas hears great machinery in the dark. Whatever civilization survives below, it has inherited industries its neighbours have long forgotten.',choices:[
  {name:'Sketch the silent machines',detail:'Study the workings from a safe ledge',science:15,gold:0,hp:4,artifact:'Morlock engine sketches',legacy:'production'},
  {name:'Trace the ventilation shafts',detail:'Learn the geometry of the tunnels and safe ways back to the surface',science:8,gold:5,hp:0,artifact:'Ventilation shaft chart',legacy:'science'}]},
 {id:'farther',name:'The Further Vision',source:'The Time Machine · H. G. Wells, 1895 · The Further Vision',url:'https://www.gutenberg.org/ebooks/35',text:'Millions of years beyond the gardens, a huge red sun hangs over a shore of salt and green slime. A white butterfly flutters past. Giant crab-like creatures roam the tidal flats. Atlas has never felt so far from home.',choices:[
  {name:'Measure the dying sunlight',detail:'Record the changing sky and infer the deep history of the planet',science:24,gold:0,hp:6,artifact:'Red sun observations',legacy:'science'},
  {name:'Collect the shore’s hardy life',detail:'Stay near the gate and gather samples of the altered ecosystem',science:6,gold:3,hp:0,artifact:'Last-shore specimen',legacy:'food'}]}
];
// The adventurous route costs a second charge. Unlike the first two choices,
// it brings something material back to the campaign, not just points.
export const COMPANIONS=Object.freeze({
 eloi:{name:'Elian',role:'Eloi artisan',unit:'builder',art:0,stats:[0,4,0,0],journey:'improve',goal:3,objective:'Improvements built',mastery:'The living garden',bonus:[0,4,0,0]},
 plateau:{name:'Mara',role:'Expedition guide',unit:'scout',art:1,stats:[1,0,0,0],journey:'reveal',goal:30,objective:'New hexes charted',mastery:'The horizon opens',bonus:[1,0,0,0]},
 barsoom:{name:'Sera',role:'Canal engineer',unit:'builder',art:2,stats:[0,0,5,0],journey:'improve',goal:3,objective:'Improvements built',mastery:'The master engineer',bonus:[0,0,5,0]},
 roc:{name:'Idris',role:'Shipwrecked guardian',unit:'warrior',art:3,stats:[0,0,0,12],journey:'attack',goal:3,objective:'Attacks led and survived',mastery:'A shield for the ages',bonus:[0,0,0,6]},
 ...Object.fromEntries(EXPEDITION_WORLDS.map(w=>[w.id,Object.freeze({...w.companion,world:w.id})]))
});
const DEEP_ROUTES={
 eloi:{name:'Lead a stranded craftsman to safety',detail:'A dangerous descent; a rescued artisan joins your capital.',science:4,gold:0,hp:18,artifact:'Eloi artisan’s token',recruit:'builder',family:'guardian'},
 hollow:{name:'Trace the ocean beneath the ocean',detail:'Discover a hidden route that the gate can project onto your own map.',science:7,gold:2,hp:8,artifact:'Deep-water lodestone',boon:'survey',amount:5,family:'wayfinder'},
 plateau:{name:'Rescue the expedition guide',detail:'Cross the valley and bring a seasoned explorer home.',science:4,gold:0,hp:18,artifact:'Lost expedition medal',recruit:'scout',family:'guardian'},
 wonderland:{name:'Solve the crooked clock',detail:'Bring home a mechanism that makes building far quicker.',science:6,gold:0,hp:4,artifact:'Clockmaker’s escapement',boon:'production',amount:24,family:'artificer'},
 barsoom:{name:'Escort a canal engineer through the gate',detail:'A willing engineer helps build your new civilization.',science:6,gold:0,hp:12,artifact:'Red canal engineer’s seal',recruit:'builder',family:'artificer'},
 atlantis:{name:'Save the flooded storehouse',detail:'Recover rare grain and provisions for the capital.',science:4,gold:2,hp:12,artifact:'Atlantean grain amphora',boon:'food',amount:30,family:'guardian'},
 laputa:{name:'Recover the fallen bridge plans',detail:'Study a design that accelerates construction at home.',science:6,gold:0,hp:10,artifact:'Floating bridge plans',boon:'production',amount:25,family:'artificer'},
 selenite:{name:'Collect the healing salts',detail:'The lunar crystals mend Atlas’s wounds.',science:5,gold:3,hp:3,artifact:'Lunar restorative crystal',boon:'heal',amount:45,family:'guardian'},
 roc:{name:'Aid a shipwrecked guardian',detail:'A rescued fighter pledges service at the capital.',science:2,gold:5,hp:16,artifact:'Guardian’s bronze clasp',recruit:'warrior',family:'guardian'},
 emerald:{name:'Restore the abandoned orchard',detail:'Return with seeds and a rich harvest for your capital.',science:3,gold:2,hp:5,artifact:'Golden orchard seed',boon:'food',amount:28,family:'guardian'},
 erewhon:{name:'Chart the forgotten mountain passes',detail:'The ancient charts resonate with your own world.',science:8,gold:0,hp:6,artifact:'Mountain-pass chart',boon:'survey',amount:5,family:'wayfinder'},
 circe:{name:'Learn the restorative rites',detail:'Bring back a remedy for Atlas’s accumulated injuries.',science:4,gold:0,hp:0,artifact:'Bronze healing bowl',boon:'heal',amount:50,family:'guardian'},
 flatland:{name:'Map the direction outside the map',detail:'Project a wide geometric survey back through this gate.',science:6,gold:0,hp:6,artifact:'Tesseract surveying tablet',boon:'survey',amount:6,family:'wayfinder'},
 blazing:{name:'Bring the polar harvest home',detail:'Escort a shipment of resilient crops through the opening.',science:4,gold:0,hp:8,artifact:'Polar harvest chest',boon:'food',amount:36,family:'guardian'},
 borderland:{name:'Recover the chamber of still time',detail:'Rest in an unusual pocket of time; return restored if the hazardous crossing is survivable.',science:7,gold:0,hp:16,artifact:'Still-hour chronometer',boon:'heal',amount:56,family:'guardian'},
 purple:{name:'Save the observatory workshop',detail:'Bring its precision machinery home to accelerate capital construction.',science:4,gold:0,hp:11,artifact:'Isolated workshop instruments',boon:'production',amount:36,family:'artificer'},
 porcelain:{name:'Save the great observatory model',detail:'Recover the working sections of a neglected astronomical exhibit.',science:10,gold:0,hp:8,artifact:'Museum orrery',boon:'production',amount:32,family:'artificer'},
 morlock:{name:'Follow the deeper passage',detail:'Mark the old well network and project its pattern onto your own world.',science:5,gold:8,hp:16,artifact:'Morlock well compass',boon:'survey',amount:6,family:'wayfinder'},
 farther:{name:'Stay for the last eclipse',detail:'Risk the cold and the advancing shore for a record of the changing sky and the gate’s distant echoes.',science:18,gold:0,hp:20,artifact:'Last eclipse chronogram',boon:'survey',amount:7,family:'wayfinder'}
};
export const DIMENSIONS=Object.freeze([...BASE_DIMENSIONS.map(w=>Object.freeze({...w,choices:Object.freeze([...w.choices,Object.freeze({...DEEP_ROUTES[w.id],charge:2})])})),...EXPEDITION_WORLDS]);
const ORIGINAL_COUNT=6,CLASSIC_COUNT=12,EXPANDED_COUNT=16,WELLS_COUNT=BASE_DIMENSIONS.length;
const CLASSIC_WORLDS=Object.freeze(DIMENSIONS.slice(0,CLASSIC_COUNT));
const EXPANDED_WORLDS=Object.freeze(DIMENSIONS.slice(0,EXPANDED_COUNT));
// How many of the worlds in expedition-worlds.js a new campaign knows. The number is written
// into its scenario, so a world added later never moves the gates of a campaign under way.
export const MORE_WORLDS=EXPEDITION_WORLDS.length;
const LEGACY_MORE_WORLDS=LEGACY_EXPEDITION_WORLDS.length,EXPLICIT_WORLD_COUNTS=Object.freeze([7]);
const savedWorldCount=s=>{const n=Math.max(0,Math.floor(Number(s.scenario.moreWorlds)||0));return EXPLICIT_WORLD_COUNTS.includes(n)?n:Math.min(LEGACY_MORE_WORLDS,n)};
const WELLS_WORLDS=Array.from({length:MORE_WORLDS+1},(_,n)=>Object.freeze(DIMENSIONS.slice(0,WELLS_COUNT+n)));
export const gatewayWorldPool=s=>s?.scenario?.wellsWorlds?WELLS_WORLDS[savedWorldCount(s)]:s?.scenario?.expandedWorlds?EXPANDED_WORLDS:CLASSIC_WORLDS;
export const gatewayWorldCount=s=>gatewayWorldPool(s).length;
const mod=(n,d)=>((n%d)+d)%d;
export const LEGACY_LABELS={food:'+1 food',production:'+1 production',gold:'+1 gold',science:'+1 science'};
export function dimensionFor(s,tile){
 const idx=(s.attunedGates||[]).indexOf(tile);if(idx<0)return null;
 // Existing gates keep their original linked destination after upgrading.
 return DIMENSIONS.find(w=>w.id===s.gatewayLinks?.[tile])||DIMENSIONS[mod(idx+s.seed,ORIGINAL_COUNT)];
}
export function nextGatewayWorld(s){
 const seen=new Set((s.attunedGates||[]).map(tile=>dimensionFor(s,tile)?.id));
 const candidates=gatewayWorldPool(s).filter(w=>!seen.has(w.id));
 if(!candidates.length)return null;
 const idx=(s.attunedGates||[]).length;
 if(s.scenario?.wellsWorlds){
  // Three new Wells destinations appear early and at known natural intervals.
  // Preserve every recorded link; other authors still occupy the remaining gates.
  // The worlds of expedition-worlds.js take three gates of the classic ones.
  const wells=candidates.filter(w=>DIMENSIONS.indexOf(w)>=EXPANDED_COUNT&&DIMENSIONS.indexOf(w)<WELLS_COUNT),
   more=candidates.filter(w=>DIMENSIONS.indexOf(w)>=WELLS_COUNT),
   older=candidates.filter(w=>DIMENSIONS.indexOf(w)>=CLASSIC_COUNT&&DIMENSIONS.indexOf(w)<EXPANDED_COUNT),
   classic=candidates.filter(w=>DIMENSIONS.indexOf(w)<CLASSIC_COUNT);
  const preferred=[1,4,7].includes(idx)?wells:[2,5,8,10].includes(idx)?older:[3,6,9].includes(idx)&&more.length?more:classic;
  const pool=preferred.length?preferred:candidates;return pool[mod(s.seed+idx*7,pool.length)];
 }
 if(s.scenario?.expandedWorlds){
  // Four new literary worlds share the same physical gate network. Every third
  // awakening, starting at the second gate, is an expanded destination while
  // available. A twelve-gate scenario can therefore discover all four without
  // losing its familiar first gate or creating extra sites on existing maps.
  const expanded=candidates.filter(w=>DIMENSIONS.indexOf(w)>=CLASSIC_COUNT),classic=candidates.filter(w=>DIMENSIONS.indexOf(w)<CLASSIC_COUNT);
  const preferred=idx%3===1?expanded:classic,pool=preferred.length?preferred:candidates;
  return pool[mod(s.seed+idx*7,pool.length)];
 }
 // Preserve the exact historic sequence for all saves lacking the opt-in marker.
 const newWorlds=candidates.filter(w=>DIMENSIONS.indexOf(w)>=ORIGINAL_COUNT);
 const pool=idx&&!s.gatewayLinks&&newWorlds.length?newWorlds:candidates;
 return pool[mod(s.seed+idx*7,pool.length)];
}
export function dimensionImage(world){
 if(world.art)return world.art;
 // A dedicated landscape replaces the older atlas-sheet crop, in all renderers.
 if(world.id==='atlantis')return {file:'world-atlantis-v161.webp',index:0,cols:1,rows:1};
 const index=DIMENSIONS.indexOf(world);
 if(index>=0&&index<3)return {file:'world-'+world.id+'-v119.webp',index:0,cols:1,rows:1};
 return index>=EXPANDED_COUNT?{file:'world-'+world.id+'-v100.webp',index:0,cols:1,rows:1}:index>=CLASSIC_COUNT?{file:'world-'+world.id+'-v96.webp',index:0,cols:1,rows:1}:index>=ORIGINAL_COUNT?{file:'world-'+world.id+'-v44.webp',index:0,cols:1,rows:1}:{file:'gateway-worlds-v25.webp',index,cols:2,rows:3};
}
export function expeditionLegacy(s){
 const a=[0,0,0,0],keys=Object.keys(LEGACY_LABELS),seen=new Set();
 for(const e of s.expeditions||[]){const w=DIMENSIONS.find(w=>w.id===e.world),legacy=w?.choices[e.choice]?.legacy;
  if(!legacy||seen.has(e.world))continue;seen.add(e.world);a[keys.indexOf(legacy)]++}
 return a
}
export function expeditionOptions(s,map,distance){
 const hero=s.units.find(u=>u.type==='traveler'),claimed=s.expeditions||[];
 if(!hero||s.victory||!hero.mp||(s.traveler?.charge??0)<1)return [];
 return (s.attunedGates||[]).filter(tile=>map[tile]?.site&&distance(hero.tile,tile)<=1).map(tile=>({tile,world:dimensionFor(s,tile)})).filter(g=>!claimed.some(e=>e.world===g.world.id))
}

// Collection identity follows the chosen artifact, not the gate location.
export const RELIC_FAMILIES=Object.freeze([
 Object.freeze({id:'wayfinder',name:'Wayfinder',effect:'Survey farther · +1 gate charge'}),
 Object.freeze({id:'scholar',name:'Scholar',effect:'+6 tablet science · +4 expedition science'}),
 Object.freeze({id:'guardian',name:'Guardian',effect:'+20 healing · −6 expedition injury · Guardian ward'}),
 Object.freeze({id:'artificer',name:'Artificer',effect:'+8 capital production on expeditions'})
]);
const FAMILY_CHOICES=Object.freeze({
 eloi:['artificer','guardian'],hollow:['wayfinder','artificer'],plateau:['scholar','guardian'],
 wonderland:['wayfinder','artificer'],barsoom:['wayfinder','guardian'],atlantis:['scholar','artificer'],
 laputa:['scholar','artificer'],selenite:['scholar','artificer'],roc:['wayfinder','guardian'],
 emerald:['scholar','guardian'],erewhon:['scholar','artificer'],circe:['guardian','wayfinder'],
 flatland:['scholar','artificer'],blazing:['guardian','wayfinder'],borderland:['scholar','artificer'],purple:['scholar','guardian'],porcelain:['scholar','artificer'],morlock:['artificer','wayfinder'],farther:['scholar','guardian']
});
const NEW_FAMILIES=Object.fromEntries(EXPEDITION_WORLDS.map(w=>[w.id,w.choices.map(q=>q.family)]));
export function relicFamily(world,choice){return Object.hasOwn(NEW_FAMILIES,world??'')?NEW_FAMILIES[world][choice]??null:choice===2?DEEP_ROUTES[world]?.family??null:FAMILY_CHOICES[world]?.[choice]??null}
const collectionCache=new WeakMap();
export function relicCollections(s){
 const source=s.expeditions;
 if(Object.isFrozen(s)&&collectionCache.has(s))return collectionCache.get(s);
 const found=RELIC_FAMILIES.map(f=>({...f,artifacts:[]})),seen=new Set();
 for(const e of source||[]){
  const world=DIMENSIONS.find(w=>w.id===e.world),p=world?.choices[e.choice],family=relicFamily(e.world,e.choice);
  if(!p||!family||seen.has(e.world))continue;
  seen.add(e.world);found.find(f=>f.id===family).artifacts.push(p.artifact)
 }
 const result=Object.freeze(found.map(f=>Object.freeze({...f,artifacts:Object.freeze(f.artifacts),count:f.artifacts.length})));
 if(Object.isFrozen(s))collectionCache.set(s,result);
 return result
}
