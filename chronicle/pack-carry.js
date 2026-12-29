// What Atlas owns when she leaves a whole journey for a new one.
// Since the backpack exists, a crossing hands everything to the next world, so
// the newest world holds it all. A world entered before that was never handed
// anything. Gear gathered by going back to an earlier world is then still there,
// and only there, so it comes along as well. Nothing is counted twice: an item
// keeps its one ID, and a world that did hand its gear on is not read again, so
// an old world or an old fork cannot refill charges or displace later gear.
import {packTravelPlan} from './atlas-pack.js?v=106-pack';
import {normalizeSanctuary,hasSanctuary} from './sanctuary.js?v=114-sanctuary';
import {SAGA_CHAPTERS} from './atlas-saga.js?v=97-mastery';
const ownStarter=s=>[...(s.backpack?.items||[]),...(s.backpack?.stash||[])].some(x=>x?.id?.startsWith?.('starter:'+s.seed+':'));
const handedOver=book=>{const h=book.branches[book.active].history;return h.every(s=>s.backpack)&&!ownStarter(h.at(-1))};
// One starter kit per journey. An enhanced one was paid for and is kept.
const spareStarter=x=>x.id.startsWith('starter:')&&!x.socket;
export function journeyPack(G,archive){
 const saga=archive.saga,books=SAGA_CHAPTERS.map(c=>saga?.active===c.id?archive:saga?.worlds?.[c.id]).filter(Boolean).reverse();
 if(!books.length)return packTravelPlan(G.current(archive));
 const kept=books.filter((b,i)=>!i||G.current(b).backpack&&!handedOver(books[i-1])).map(G.current);
 const main=kept.find(s=>s.backpack)||kept[0],plan=packTravelPlan(main);
 if(kept.length===1)return plan;
 const seen=new Set([...plan.items,...plan.stash].map(x=>x.id)),stash=[...plan.stash],homes=[plan.sanctuary];let gems=plan.gems;
 for(const s of kept)if(s!==main){
  const more=packTravelPlan(s);gems+=more.gems;homes.push(more.sanctuary);
  for(const x of [...more.items,...more.stash])if(!seen.has(x.id)&&!spareStarter(x)){seen.add(x.id);stash.push(x)}
 }
 const home=normalizeSanctuary({facilities:homes.flatMap(h=>h?.facilities||[]),trophies:homes.flatMap(h=>h?.trophies||[])});
 return {...plan,stash,gems,...(hasSanctuary(home)?{sanctuary:home}:{})}
}
