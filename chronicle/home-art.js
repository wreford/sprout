import {emotionArt} from './atlas-emotions.js';
// Render-only variants. Never stored inside the immutable world or save data.
export const HOME_SCENES=Object.freeze([
 {id:'valley',name:'The first gate',file:'chrono-home.webp?v=18',portal:[82,69],story:['Atlas Jackson crossed a gate no living person remembers.','Something ancient brought her here.']},
 {id:'nile',name:'River of beginnings',file:'home-nile-v26.webp',portal:[85,51],story:['Atlas Jackson stands where kingdoms are born.','The gate has opened before history is written.']},
 {id:'andes',name:'Above the clouds',file:'home-andes-v26.webp',portal:[89,54],story:['Atlas Jackson follows the road beyond the clouds.','The ancient gate is not the only doorway.']},
 {id:'forest',name:'The forgotten forest',file:'home-forest-v26.webp',portal:[78,53],story:['Atlas Jackson finds a doorway the forest has reclaimed.','Every ruin holds a possible future.']},
 {id:'atlantis',name:'The rings of Atlantis',file:'home-atlantis-v26.webp',portal:[89,49],story:['Atlas Jackson arrives on a shore that should not exist.','The sea remembers what history forgot.']},
 {id:'underworld',name:'The sea beneath',file:'home-underworld-v47.webp',portal:[12,46],story:['Atlas Jackson descends into the hidden world.','The sun is not the only source of light.']},
 {id:'barsoom',name:'The red canals',file:'home-barsoom-v26.webp',portal:[37,78],story:['Atlas Jackson kneels beneath two unfamiliar moons.','The gate has carried her beyond her world.']},
 {id:'aegean',name:'The city at moonrise',file:'home-aegean-v26.webp',portal:[90,39],story:['Atlas Jackson studies an unfamiliar map.','History is a road she can choose to change.']},
 {id:'failed-summer',name:'The summer that failed',file:'summer-failed-v99.webp',portal:[43,68],story:['A summer of ice. A harvest that never comes.','Atlas Jackson must help a world choose what to preserve.']},
 {id:'winter',name:'The gate in winter',file:'home-winter-v26.webp',portal:[86,55],story:['Atlas Jackson finds a gate sealed in ice.','Even the coldest age hides a spark.']},
 {id:'roman-crossroads',name:'After the empire',file:'roman-crossroads-v104.webp',portal:[17,44],story:['Atlas Jackson finds the west at a crossroads.','The empire is gone. Its roads and stories remain.']},
 {id:'angkor',name:'Angkor at dawn',file:'home-angkor-v151.webp',portal:[86,58],story:['Atlas Jackson follows the causeway toward the temples.','The water holds a doorway older than the city.']},
 {id:'peten',name:'Stars above Petén',file:'home-peten-v151.webp',portal:[87,57],story:['Atlas Jackson finds the astronomers’ courtyard.','The stars look familiar. The doorway does not.']},
 {id:'porcelain',world:'porcelain',name:'The Palace of Green Porcelain',file:'home-porcelain-v165.webp',portal:[86,61],story:['Atlas Jackson walks among the relics of an unknowable age.','Even the museum has become history.']},
 {id:'farther',world:'farther',name:'The Further Vision',file:'home-farther-v165.webp',portal:[85,59],story:['Atlas Jackson stands on the last shore beneath a red sun.','Even here, the ancient doorway waits.']},
 {id:'ravenna',world:'ravenna',name:'The City Between Crowns',file:'home-ravenna-v175.webp',portal:[86,52],faceX:21,story:['Atlas Jackson watches an empire become history.','A city’s memory is worth saving.']},
 {id:'twain-court',world:'twain-court',name:'The Workshop Behind the Crown',file:'home-twain-v175.webp',portal:[20,39],faceX:72,story:['One idea can change an age.','Knowledge is a tool, not a throne.']},
 {id:'atlas-relief',name:'A moment of relief',file:emotionArt('relief'),portal:[0,0],effects:false,faceX:42,story:['Even the longest road has a quiet hour.','Atlas Jackson is allowed to laugh.']},
 {id:'atlas-weariness',name:'Far from home',file:emotionArt('weariness'),portal:[0,0],effects:false,faceX:43,story:['Not every road leads home.','Some evenings the distance feels very real.']},
 {id:'atlas-wonder',name:'The world is stranger',file:emotionArt('wonder'),portal:[0,0],effects:false,faceX:32,story:['The more Atlas Jackson learns, the stranger history becomes.','A question is enough to keep going.']},
 {id:'atlas-fierce-tears',name:'Grief and resolve',file:emotionArt('fierce-tears'),portal:[0,0],effects:false,faceX:40,story:['History has a price.','Atlas Jackson refuses to forget it.']},
 {id:'atlas-scared-resilient',name:'One more step',file:emotionArt('scared-resilient'),portal:[0,0],effects:false,faceX:40,story:['Courage does not mean an easy road.','One step is sometimes enough.']},
 {id:'atlas-playful-stoic',name:'An unexpected critic',file:emotionArt('playful-stoic'),portal:[0,0],effects:false,faceX:50,story:['A little patience, a little humour.','History rarely takes itself as seriously as we do.']}
]);
export const homeSceneForWorld=id=>HOME_SCENES.find(scene=>scene.world===id)||null;
export const HOME_TAGLINES=['THE AGE YOU WERE NEVER MEANT TO SEE','HISTORY IS NOT YET WRITTEN','EVERY AGE HAS A DOORWAY'];
export function nextHomeScene(previous=-1,random=Math.random()){
 const count=HOME_SCENES.length,valid=previous>=0&&previous<count,limit=valid?count-1:count,n=Math.max(0,Math.min(limit-1,Math.floor(random*limit)));
 return previous>=0&&previous<count&&n>=previous?n+1:n
}
