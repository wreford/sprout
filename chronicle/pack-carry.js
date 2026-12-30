// What Atlas owns when she leaves a whole journey for a new one.
// Since the backpack exists, a crossing hands everything to the next world, so
// the newest world holds it all. A world entered before that was never handed
// anything. Gear gathered by going back to an earlier world is then still there,
// and only there, so it comes along as well. Nothing is counted twice: an item
// keeps its one ID, and a world that did hand its gear on is not read again, so
// an old world or an old fork cannot refill charges or displace later gear.
import {packTravelPlan,packTravelOptions,packLoot,gearStats} from './atlas-pack.js?v=106-pack';
import {normalizeSanctuary,hasSanctuary,starTrophyReceipt} from './sanctuary.js?v=114-sanctuary';
import {SAGA_CHAPTERS} from './atlas-saga.js?v=97-mastery';
const ownStarter=s=>[...(s.backpack?.items||[]),...(s.backpack?.stash||[])].some(x=>x?.id?.startsWith?.('starter:'+s.seed+':'));
const handedOver=book=>{const h=book.branches[book.active].history;return h.every(s=>s.backpack)&&!ownStarter(h.at(-1))};
// One starter kit per journey. An enhanced one was paid for and is kept.
const spareStarter=x=>x.id.startsWith('starter:')&&!x.socket;
export function journeyPack(G,archive){return withLateFinds(basePack(G,archive),lateFinds(G,archive))}
function basePack(G,archive){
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
// A world stays open after Atlas has crossed. What she finds there later reaches
// the sanctuary at the next real crossing, or with a new journey. The receipt is
// written when she leaves: which finds of that world have been handed on, and how
// many gems it held. One find is delivered once, whichever way she plays it again.
const findsOf=s=>packLoot({...s,backpack:{items:[],stash:[],claimed:[]}});
export const packReceipt=s=>({ids:findsOf(s).map(x=>x.id),gems:packTravelPlan(s).gems});
// The old world still shows the gems it handed on. An enhancement bought there
// with one of those is not paid for twice: the item comes along without it.
function plain(item){
 const {socket,...x}=item;return {...x,charges:Math.min(gearStats(x).max,x.charges-Number(socket==='charged'))}
}
export function lateFinds(G,archive){
 const items=[],receipts={};let gems=0,star=false;
 for(const [id,entry] of Object.entries(archive.saga?.completed||{})){
  const receipt=entry.packReceipt,book=archive.saga.active===id?archive:archive.saga.worlds?.[id];
  if(!Array.isArray(receipt?.ids)||!book)continue;
  const s=G.current(book),all=findsOf(s),known=new Set(all.map(x=>x.id)),told=new Set(receipt.ids);
  // Only the timeline she crossed from can add to it. A fork from before that
  // is another history, not a second helping.
  if(receipt.ids.some(k=>!known.has(k)))continue;
  if(starTrophyReceipt(s))star=true;
  const fresh=all.filter(x=>!told.has(x.id));if(!fresh.length)continue;
  const now=new Map(packTravelOptions(s).map(x=>[x.id,x])),held=packTravelPlan(s).gems-receipt.gems;let owed=Math.max(0,-held);
  for(const {id:key} of fresh){
   const x=now.get(key);if(!x)continue;
   const item=x.socket&&owed?(owed--,plain(x)):x;if(item.charges>0)items.push(item)
  }
  gems+=Math.min(fresh.filter(x=>x.gemAward).length,Math.max(0,held));
  receipts[id]={ids:[...receipt.ids,...fresh.map(x=>x.id)],gems:Math.max(receipt.gems,receipt.gems+held)}
 }
 return {items,gems,receipts,...(star?{star:true}:{})}
}
export function withLateFinds(plan,late){
 if(plan.error||!late.items.length&&!late.gems&&!late.star)return plan;
 const seen=new Set([...plan.items,...plan.stash].map(x=>x.id));
 const home=late.star?normalizeSanctuary({facilities:plan.sanctuary?.facilities,trophies:[...(plan.sanctuary?.trophies||[]),'star']}):null;
 return {...plan,stash:[...plan.stash,...late.items.filter(x=>!seen.has(x.id))],gems:plan.gems+late.gems,...(home?{sanctuary:home}:{})}
}
