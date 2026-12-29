// How the research screen words its forecast, shortens long unlock lists and
// finds the painted thumbnails. No game rules live here.
export const TECH_ART=Object.freeze({irrigation:'tech-irrigation-v69.webp',masonry:'tech-masonry-v69.webp',sailing:'tech-seafaring-v69.webp',pottery:'tech-pottery-v69.webp',
 writing:'tech-writing-v94.webp',currency:'tech-currency-v94.webp',metallurgy:'tech-metallurgy-v94.webp',navigation:'tech-navigation-v94.webp',printing:'tech-printing-v94.webp',sanitation:'tech-sanitation-v94.webp',steam:'tech-steam-v94.webp',electricity:'tech-electricity-v94.webp',radio:'tech-radio-v94.webp'});
// The drawn symbol stays underneath, so a missing painting leaves the symbol.
// The browser fetches a painting only once the card holding it is on show.
export const techPicture=(id,symbol)=>'<span class="tech-icon">'+symbol+(Object.hasOwn(TECH_ART,id)?'<img class="tech-art" src="art/'+TECH_ART[id]+'" loading="lazy" decoding="async" alt="">':'')+'</span>';
// A turn count is only what today's science would take, never a promised date.
export const atCurrentRate=(estimate,text)=>estimate?.turns>1?text+' at the current rate':text;
export const rateNote=rate=>rate>0?'Turns at the current rate, +'+rate+' science':'No science income yet';
export const UNLOCKS_SHOWN=3;
export function unlockLine(names){
 if(!names.length)return null;
 if(names.length<=UNLOCKS_SHOWN)return {text:'Opens '+names.join(' · '),more:null};
 return {text:'Opens '+names.slice(0,2).join(', ')+' and '+(names.length-2)+' more',more:names}
}

// All incoming prerequisites appear on the card. The model owns availability;
// this is only presentation and works with both single and multi-input techs.
export function techRequirements(tech){
 return Array.from(new Set([tech.req,...(Array.isArray(tech.also)?tech.also:tech.also?[tech.also]:[])].filter(Boolean)))
}
export function unmetRequirements(tech,known,techs){
 return techRequirements(tech).filter(id=>!known.includes(id)).map(id=>techs.find(q=>q.id===id)?.name||id)
}
export function discoveryUnlocks(tech,techs,projects,title){
 return [...Object.entries(projects).filter(([k,p])=>techRequirements(p).includes(tech.id)).map(([k])=>title(k)),...techs.filter(t=>techRequirements(t).includes(tech.id)).map(t=>t.name)]
}
