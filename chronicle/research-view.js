// How the research screen words its forecast, shortens long unlock lists and
// finds the painted thumbnails. No game rules live here.
export const TECH_ART=Object.freeze({irrigation:'tech-irrigation-v69.webp',masonry:'tech-masonry-v69.webp',sailing:'tech-seafaring-v69.webp',pottery:'tech-pottery-v69.webp'});
// The drawn symbol stays underneath, so a missing painting leaves the symbol.
// The browser fetches a painting only once the card holding it is on show.
export const techPicture=(id,symbol)=>'<span class="tech-icon">'+symbol+(Object.hasOwn(TECH_ART,id)?'<span class="tech-art" style="background-image:url(art/'+TECH_ART[id]+')"></span>':'')+'</span>';
// A turn count is only what today's science would take, never a promised date.
export const atCurrentRate=(estimate,text)=>estimate?.turns>1?text+' at the current rate':text;
export const rateNote=rate=>rate>0?'Turns at the current rate, +'+rate+' science':'No science income yet';
export const UNLOCKS_SHOWN=3;
export function unlockLine(names){
 if(!names.length)return null;
 if(names.length<=UNLOCKS_SHOWN)return {text:'Opens '+names.join(' · '),more:null};
 return {text:'Opens '+names.slice(0,2).join(', ')+' and '+(names.length-2)+' more',more:names}
}
