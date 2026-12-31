// Optional advice occupies the existing quiet map notice only, never the
// queued order count. A displayed cue lasts at most its first eligible turn;
// ignoring it is enough. State/replay is unchanged by viewing advice.
import {FACILITIES,chronoGems,sanctuaryOf,packItems,gearStats,gearOffer} from './atlas-pack.js?v=106-pack';
const interval=6;
const seen=(memory,key)=>Array.isArray(memory?.keys)&&memory.keys.includes(key);
export function contextCue(G,engine,s,map,{memory={},latest=true}={}){
 if(!s||s.landing||s.victory||s.factionName||!s.cities.length)return null;
 const hero=s.units.find(u=>u.type==='traveler'),turn=s.turn,last=Number.isInteger(memory.turn)?memory.turn:-Infinity,active=last===turn?memory.active:null;
 // Do not replace a cue that was dismissed or resolved on this same turn.
 // Urgent healing may bypass the general cadence on a later turn.
 if(last===turn&&!active)return null;
 const eligible=key=>active?key===active:!seen(memory,key),accept=q=>eligible(q.key)?q:null;
 if(hero&&G.health(hero)<=60&&hero.mp){
  const gear=packItems(s).filter(x=>['salve','ward'].includes(x.type)&&eligible('gear:'+x.id)).filter(x=>gearOffer(G,s,x,{engine,map}).ready)
   .sort((a,b)=>Number(b.type==='salve')-Number(a.type==='salve')||gearStats(b).power-gearStats(a).power||a.id.localeCompare(b.id))[0];
  if(gear){const hp=Math.min(100-G.health(hero),gearStats(gear).power);if(hp>0)return {key:'gear:'+gear.id,kind:'gear',item:gear.id,label:'Heal Atlas · '+G.health(hero)+' HP',title:gearStats(gear).name+' can restore '+hp+' HP. Review backpack.'}}
 }
 // Founding traditions are a once-per-timeline, free choice ready as soon
 // as a city exists. Let it surface after the real founding event is clear.
 const pantheon=accept({key:'pantheon',kind:'pantheon',label:'Choose a pantheon',title:'Choose one lasting founding tradition, at no cost.'});
 if(!G.pantheonOf(s)&&Object.keys(G.PANTHEONS).length&&pantheon)return pantheon;
 if(!active&&turn-last<interval)return null;
 const throne=G.society(s).throne,earned=G.throneLevel(s);
 if(Number.isInteger(throne)&&throne<earned){const q=accept({key:'throne:'+(throne+1),kind:'throne',label:'Upgrade throne room',title:'A throne room upgrade is available. Adds up to 3 Unity, no cost.'});if(q)return q}
 if(latest&&hero&&turn>=6){
  const home=sanctuaryOf(s),gems=chronoGems(s),item=Object.entries(FACILITIES).find(([key,f])=>!home.facilities.includes(key)&&gems>=f.cost&&eligible('sanctuary:'+key));
  if(item){const [key,f]=item;return {key:'sanctuary:'+key,kind:'sanctuary',facility:key,label:'Sanctuary upgrade · '+f.cost+' gems',title:f.name+' is affordable. Review sanctuary.'}}
 }
 if(turn>=8&&!G.activeVow(s)){
  const previous=s.vows?.last,waited=!previous||turn-previous.turn>=interval,key='vow:'+(previous?previous.turn+':'+previous.kind:'first');
  // A small legal non-gold vow exists. Never suggest a treasury commitment.
  // Check availability only after cadence, milestone and active-vow filters.
  if(waited&&eligible(key)&&G.vowChoices(engine,s,map).some(q=>q.kind!=='hand'&&q.sizes.some(x=>x.size===0)))return {key,kind:'vow',label:'Vows available',title:'Review a small available vow and its deadline.'};
 }
 return null;
}
export function markContextCue(memory,cue,turn){
 if(!cue||memory?.active===cue.key&&memory.turn===turn)return memory;
 return {turn,active:cue.key,keys:[...new Set([...(Array.isArray(memory?.keys)?memory.keys:[]),cue.key])]};
}
export function dismissContextCue(memory){return memory?.active?{...memory,active:null}:memory}
