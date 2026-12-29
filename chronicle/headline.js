// The one line shown when a turn ends. It is chosen from what changed for the
// player between two snapshots, never from whatever happened to be logged last,
// so it reads the same whether the turn was played in a worker or on the page.
// Everything else stays in the Chronicle history.
import {unitTitle,JOURNEY_NEWS,gateName} from './game-model.js?v=99-settlers-arrive-20261229';
import {completedDiscoveries} from './breakthrough-view.js?v=99-settlers-arrive-20261229';
import {cityThreats,newAlarms} from './turn-review.js?v=99-settlers-arrive-20261229';
const listed=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1);
export function turnHeadline(before,after){
 // The end of the game, then danger, then a breakthrough, then the day's news.
 if(after.victory&&!before.victory)return {kind:'end',text:after.log.find(l=>l.turn===after.turn&&l.text.includes(after.victory))?.text||after.victory};
 const lost=before.cities.filter(c=>!after.cities.some(q=>q.id===c.id));
 if(lost.length){const taker=after.rivals.find(r=>r.cities.some(c=>c.id===lost[0].id));return {kind:'threat',text:(taker?taker.name+' captured ':'You lost ')+listed(lost.map(c=>c.name))+'.'}}
 const foes=after.rivals.filter((r,i)=>r.war&&!before.rivals[i]?.war);if(foes.length)return {kind:'threat',text:listed(foes.map(r=>r.name))+(foes.length>1?' declare':' declares')+' war on you.'};
 const was=new Set(cityThreats(before).map(c=>c.id)),threats=cityThreats(after).filter(c=>!was.has(c.id));if(threats.length)return {kind:'threat',text:'Enemies near '+listed(threats.map(c=>c.name))+'.'};
 const alarms=newAlarms(before,after);if(alarms.length)return {kind:'threat',text:alarms.length===1?alarms[0].held?'Enemy near your waiting '+unitTitle(alarms[0])+'.':'Enemy near Atlas. Her journey waits for you.':'Enemies near '+alarms.length+' of your quiet units.'};
 // A new or nearly finished claim to a peaceful victory; a rival's is danger.
 const claim=after.log.find(l=>l.turn===after.turn&&/^(Victory claim · |5 turns left · |You claim |Your .* claim (is lost|has lapsed))/.test(l.text));if(claim)return {kind:'threat',text:claim.text};
 if((after.campaign?.stages?.length||0)>(before.campaign?.stages?.length||0)){const line=after.log.find(l=>l.turn===after.turn&&l.text.startsWith('Gateway stage '));if(line)return {kind:'stage',text:line.text}}
 const found=completedDiscoveries(before,after);
 if(found.length)return {kind:'discovery',text:listed(found.map(t=>t.name))+' discovered'+(found.length===1?' · '+found[0].description.split(';')[0]:'')+'.'};
 const hero=after.units.find(u=>u.type==='traveler'),old=before.units.find(u=>u.id===hero?.id);if(hero?.journey?.why&&(old?.journey?.on||old?.journey?.gate!==hero.journey.gate))return {kind:'journey',text:JOURNEY_NEWS[hero.journey.why](gateName(after,hero.journey.gate))};
 const vow=after.vows?.last;if(vow?.turn===after.turn&&before.vows?.last?.turn!==vow.turn){const line=after.log.find(l=>l.turn===after.turn&&l.text.startsWith('A vow '));if(line)return {kind:'vow',text:line.text}}
 const news=after.log[0];return news?.turn===after.turn?{kind:'news',text:news.text}:{kind:'plain',text:'Turn '+after.turn+' begins.'}
}
