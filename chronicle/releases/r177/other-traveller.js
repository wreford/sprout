// A recurring cartographer: one optional exchange per Earth, never a turn
// requirement. Another Earth inherits only earned trust, never the old map.
import {geometryOf} from './world-geometry.js?v=92-culture';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const travellerTrust=s=>Math.min(3,Math.max(0,Math.trunc(Number(s.otherTraveller?.trust)||0)));
export function otherTravellerOffer(s,map){
 if(s.otherTraveller?.version!==1||!s.expeditions?.length||s.factionName)return null;
 const hero=s.units.find(u=>u.type==='traveler');if(!hero)return null;
 const trust=travellerTrust(s),used=s.otherTraveller.exchange,letter=[
  'You found a working gate. So did I. Our maps are different. Let us compare them. — E. Vale',
  'We meet again, Atlas. I have marked another place that our maps disagree. — Vale',
  'Your notes survived the crossing. Mine did too. Perhaps the gates remember more than we do. — Vale',
  'I knew your handwriting before I knew your face. One more piece of the map, my friend. — Vale'
 ][used?.trustBefore??trust];
 if(used)return {trust,letter,used};
 const geo=geometryOf(s),seen=new Set(s.explored||[]),known=s.gateSites??map.filter(t=>t.site).map(t=>t.i),target=known.filter(t=>Number.isInteger(t)&&!seen.has(t)).sort((a,b)=>geo.distance(hero.tile,a)-geo.distance(hero.tile,b)||a-b)[0]??null;
 const charge=Number((s.traveler?.charge??0)<(s.traveler?.max??0)),cost=Math.max(4,8-2*trust),useful=target!==null||charge>0;
 return {trust,letter,target,charge,cost,useful,affordable:s.science>=cost};
}
export function carryOtherTraveller(previous,next){if(next.otherTraveller?.version===1)next.otherTraveller={version:1,trust:travellerTrust(previous)}}
export function otherTravellerHtml(s,map){
 const q=otherTravellerOffer(s,map);if(!q)return '';
 const reward=q.used?(q.used.gate!==null?'A hidden gate charted':'')+(q.used.gate!==null&&q.used.charge?' · ':'')+(q.used.charge?'+1 relic charge':''):[q.target!==null?'Reveal a hidden gate':'',q.charge?'+1 relic charge':''].filter(Boolean).join(' · ');
 const body=q.used?'<small>Exchange completed · turn '+e(q.used.turn)+' · '+e(reward)+'</small>':!q.useful?'<small>No new charts or charge needed.</small>':'<button class="choice" data-do="other-traveller-trade" '+(!q.affordable||s.victory?'disabled':'')+'><span><strong>Compare maps</strong><small>'+e(reward)+'</small></span><strong>−'+q.cost+' science</strong></button>';
 return '<details class="journal-fold other-traveller"><summary>Letter from Elias Vale'+(q.used?' · Saved':'')+'</summary><article class="atlas-journal-entry"><img src="art/atlas-elias-vale-v144.webp" alt="" loading="lazy" decoding="async"><div><h3>The other traveller</h3><blockquote>“'+e(q.letter)+'”</blockquote><small>Trust '+q.trust+'/3 · one exchange per Earth</small></div></article>'+body+'</details>';
}
