// Original encounters inspired by public-domain literary works, not film adaptations.
export const DIMENSIONS=Object.freeze([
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
  {name:'Visit the bronze markets',detail:'Return with a merchant’s gift',science:5,gold:26,hp:0,artifact:'Orichalcum ingot'}]}
]);
export function dimensionFor(s,tile){
 const idx=(s.attunedGates||[]).indexOf(tile);if(idx<0)return null;
 const offset=((s.seed%6)+6)%6;return DIMENSIONS[(idx+offset)%6];
}
export function expeditionOptions(s,map,distance){
 const hero=s.units.find(u=>u.type==='traveler'),claimed=s.expeditions||[];
 if(!hero||s.victory||!hero.mp||(s.traveler?.charge??0)<1)return [];
 return (s.attunedGates||[]).filter(tile=>map[tile]?.site&&distance(hero.tile,tile)<=1).map(tile=>({tile,world:dimensionFor(s,tile)})).filter(g=>!claimed.some(e=>e.world===g.world.id))
}
