// A voluntary sequel to the Palace of Green Porcelain catalogue route.
// H. G. Wells, The Time Machine (1895), chapter XI: the traveller finds a
// ruined museum, then a library whose books have become illegible.
// https://www.gutenberg.org/files/35/35-h/35-h.htm
// Atlas's public exhibition is an original response to that loss.
// Unlike passive errands, publishing is a new explicit order: no old
// expedition, simulation or replay gains a new automatic reward.
import {gamePace} from './pace.js?v=92-culture';
export const MUSEUM_LINE='The words survived the gate. Now they belong to everyone here.';
const catalogue=e=>e?.world==='porcelain'&&e.choice===0&&e.artifact==='Porcelain museum catalogue';
export function museumTerms(s){const scale=gamePace(s).chapterScale;return {cost:12*scale,reward:8*scale}}
export function museumOffer(s){
 if(!s||s.factionName||!s.culture)return null;
 const record=s.expeditions?.find(catalogue);if(!record)return null;
 if(record.museum)return {...record.museum,published:true,ready:false};
 const {cost,reward}=museumTerms(s);
 const library=s.cities.find(c=>c.buildings.includes('library')||c.buildings.includes('greatlibrary'));
 const reason=s.victory?'The era has ended':!s.units.some(u=>u.type==='traveler')?'Atlas must be present':!library?'Build a Library or Great Library':s.gold<cost?'Need '+cost+' gold':'';
 return {cost,reward,city:library?.id??null,cityName:library?.name??'',ready:!reason,reason,published:false}
}
export function publishMuseum(s,tell){
 const q=museumOffer(s);if(!q||!q.ready)return q?.published?'The catalogue has already been published':q?.reason||'Recover the Porcelain museum catalogue first';
 s.gold-=q.cost;s.culture={...s.culture,points:s.culture.points+q.reward};
 const receipt={turn:s.turn,cost:q.cost,reward:q.reward,city:q.city,cityName:q.cityName};
 s.expeditions=s.expeditions.map(e=>catalogue(e)?{...e,museum:receipt}:e);
 tell('The public museum opens in '+q.cityName+' · −'+q.cost+' gold · +'+q.reward+' culture.');
 return ''
}
