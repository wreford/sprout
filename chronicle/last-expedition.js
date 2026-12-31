import {gearTreeStatus,gearTreeMode} from './gear-tree.js';
// A presentation receipt, never a reward source. It is written only after a
// successful crossing/bank/restart, from the same committed ledger and gear.
import {ledgerOf,runKey} from './legacy-profile.js?v=99-harvest';
import {masteryStatus} from './atlas-mastery.js?v=99-harvest';
import {chronoGems,packItems,stashItems,gearStats,GEAR} from './atlas-pack.js?v=106-pack';
import {packReceipt} from './pack-carry.js?v=120-carry';
import {parallelSummary} from './parallel-histories.js?v=99-harvest';
const head=a=>a.branches[a.active].history.at(-1);
const itemLine=x=>({name:gearStats(x).name,charges:x.charges,rarity:gearStats(x).rarity});
const count=(marks,prefix)=>marks.filter(m=>m.startsWith(prefix+':')).length;
const wholeMarks=(ledger,id)=>Object.entries(ledger).filter(([k])=>k.startsWith(id+'|')).flatMap(([,marks])=>marks);
const safeCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function expeditionDebrief(before,after,{kind,whole=false,chapter=before.saga?.active,gemToll=0,carried=null,final=false}={}){
 const origin=head(before),landed=head(after),old=ledgerOf(before),next=ledgerOf(after),newMarks=Object.entries(next).filter(([k])=>!Object.hasOwn(old,k)).flatMap(([,m])=>m),id=runKey(before.saga),recorded=whole?wholeMarks(next,id):next[id+'|'+chapter]??[];
 const pre=masteryStatus(before),post=masteryStatus(after),preGear=gearTreeStatus(before),postGear=gearTreeStatus(after),packed=packItems(landed),stored=stashItems(landed),finds=new Set(packReceipt(origin).ids),recovered=[...packed,...stored].filter(x=>finds.has(x.id));
 // A brand new empty landing should not replace a meaningful earlier record.
 if(whole&&origin.landing&&origin.turn===1&&!newMarks.length&&!Object.keys(before.saga?.completed??{}).length&&!recovered.length)return before.lastExpedition??null;
 return {version:1,kind,world:parallelSummary(origin)?.name??origin.arrival?.name??'Previous Earth',turn:origin.turn,whole,final,
  newMarks:newMarks.length,recordedMarks:recorded.length,discoveries:count(newMarks,'discovery'),otherWorlds:count(newMarks,'world'),masteryPoints:Math.max(0,post.earned-pre.earned),gearPoints:Math.max(0,postGear.earned-preGear.earned),markSources:{cities:count(newMarks,'city'),pacts:count(newMarks,'pact'),milestones:count(newMarks,'project')+count(newMarks,'mastery')+count(newMarks,'field-return'),caches:count(newMarks,'field-cache'),passages:count(newMarks,'crossing')+count(newMarks,'jump')},newMasteries:post.nodes.filter(n=>n.eligible&&!pre.nodes.find(p=>p.id===n.id)?.eligible).length,
  packed:packed.map(itemLine),storedCount:stored.length,recoveredCount:recovered.length,recovered:recovered.slice(0,3).map(itemLine),gems:chronoGems(landed),gemToll,
  ...(carried&&!final?{relics:carried.artifacts.length,knowledge:carried.knowledge.length,companions:carried.companions.length}:{})
 }
}
// Old completed archives lack arrival gear and delta receipts. Only show what
// they actually recorded: no guessed gem balance, stash or newly earned points.
function oldDebrief(archive){
 const entry=Object.values(archive?.saga?.completed??{}).at(-1);if(!entry?.memory)return null;
 const marks=Array.isArray(entry.parallelMarks)?entry.parallelMarks.filter(x=>typeof x==='string'):[],packed=(entry.packReceipt&&Array.isArray(entry.carried?.gear)?entry.carried.gear:[]).filter(x=>x&&Object.hasOwn(GEAR,x.type)&&Number.isInteger(x.charges)&&x.charges>0);
 return {version:0,kind:entry.lost?(entry.retreat?.kind==='voluntary'?'retreated':'failed'):'crossed',world:entry.memory.arrival?.name??'Previous Earth',turn:entry.turn,recordedMarks:new Set(marks).size,packed:packed.map(itemLine),gemToll:safeCount(entry.retreat?.gemCost)}
}
export const lastExpeditionOf=a=>a?.lastExpedition?.version===1?a.lastExpedition:oldDebrief(a);
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={crossed:'Gateway crossed',retreated:'Retreated',fallen:'Atlas fell',failed:'Defeated',withdrawn:'Expedition left',completed:'Journey completed'};
const plural=(n,word)=>n+' '+(n===1?word:word.endsWith('y')?word.slice(0,-1)+'ies':word+'s');
export function expeditionDebriefHtml(archive,{gearLink=true}={}){
 const q=lastExpeditionOf(archive);if(!q)return '';
 const status=masteryStatus(archive),heading=(names[q.kind]??'Expedition ended')+' · Turn '+safeCount(q.turn);
 const details=[q.discoveries?plural(safeCount(q.discoveries),'discovery')+' banked':'',q.otherWorlds?plural(safeCount(q.otherWorlds),'other world')+' recorded':'',q.markSources?.cities?plural(safeCount(q.markSources.cities),'city'):'',q.markSources?.pacts?plural(safeCount(q.markSources.pacts),'pact'):'',q.markSources?.milestones?plural(safeCount(q.markSources.milestones),'milestone'):'',q.markSources?.caches?plural(safeCount(q.markSources.caches),'cache'):'',q.markSources?.passages?plural(safeCount(q.markSources.passages),'passage mark'):'',q.whole?safeCount(q.recordedMarks)+' marks in this journey’s record':''].filter(Boolean);
 const progress=q.version===1?'<strong>+'+safeCount(q.newMarks)+' travel marks'+(q.masteryPoints?' · +'+plural(safeCount(q.masteryPoints),'mastery point'):'')+(q.gearPoints?' · +'+plural(safeCount(q.gearPoints),'gear point'):'')+'</strong>'+(details.length?'<p>'+details.join(' · ')+'</p>':''):'<strong>'+safeCount(q.recordedMarks)+' recorded travel marks</strong><p>Older crossing record · exact reward delta unavailable.</p>';
 const lines=items=>Array.isArray(items)?items.filter(x=>x&&typeof x.name==='string'):[],gear=lines(q.packed),recovered=lines(q.recovered),label=x=>e(x.name)+' ('+plural(safeCount(x.charges),'charge')+')',list=gear.map(label).join(' · ');
 const retained=q.version===1?'<p><b>'+plural(gear.length,'packed item')+' · '+plural(safeCount(q.storedCount),'stored item')+' · '+plural(safeCount(q.gems),'Chrono gem')+'</b>'+(q.gemToll?' · '+plural(safeCount(q.gemToll),'gem')+' spent crossing':'')+'</p>':'<p>'+plural(gear.length,'packed item')+' recorded'+(q.gemToll?' · '+plural(q.gemToll,'gem')+' spent crossing':'')+'</p>';
 const found=q.version===1&&q.recoveredCount?'<p>Finds from that Earth: '+safeCount(q.recoveredCount)+' retained'+(recovered.length?' · '+recovered.map(label).join(' · '):'')+'</p>':'';
 const carried=[q.relics?plural(safeCount(q.relics),'relic memory'):'',q.knowledge?plural(safeCount(q.knowledge),'knowledge memory'):'',q.companions?plural(safeCount(q.companions),'companion'):''].filter(Boolean),carry=carried.length?'<p>'+carried.join(' · ')+' carried</p>':'';
 const blueprints=gearTreeStatus(archive),gearReady=gearLink&&gearTreeMode(head(archive))&&blueprints.enabled?'<button class="choice" data-do="sanctuary"><span><strong>Gear unlocks</strong><small>'+e(blueprints.available?plural(blueprints.available,'gear point')+' ready':plural(blueprints.nextAt-blueprints.marks,'mark')+' to next gear point')+'</small></span><span>›</span></button>':'';
 const masteryReady=gearLink&&status.enabled&&status.available>0?'<button class="choice primary" data-do="saga-mastery"><span><strong>Learn permanent skills</strong><small>'+e(plural(status.available,'mastery point'))+' ready</small></span><span>›</span></button>':'';
 const mastery=status.enabled?'<p><b>'+(status.available?plural(status.available,'mastery point')+' available now':plural(Math.max(0,status.nextAt-status.lifetime),'mark')+' to next mastery point')+'</b>'+ (q.newMasteries?' · '+plural(safeCount(q.newMasteries),'new skill option')+' opened':'')+'</p>':'';
 const reward=q.version===1?'<div class="expedition-rewards-grid" aria-label="Earned rewards"><div><b>+'+safeCount(q.newMarks)+'</b><small>Travel marks</small></div><div><b>+'+safeCount(q.masteryPoints)+'</b><small>Mastery points</small></div><div><b>+'+safeCount(q.gearPoints)+'</b><small>Gear points</small></div></div>':progress;
 const explanation='<p class="small-note">'+(q.final?'Memories banked here. No crossing.':q.kind==='fallen'?'Companions do not cross on her death.':'Spent gear stays spent. Cities and armies stay behind.')+'</p>';
 return '<section class="last-expedition" aria-label="Last expedition"><small>LAST EXPEDITION</small><h3>'+e(heading)+'</h3><p>'+e(q.world)+'</p>'+reward+masteryReady+gearReady+'<details class="expedition-receipt-detail"><summary>What came home</summary>'+(q.version===1?progress:'')+retained+(list?'<p>'+list+'</p>':'')+found+carry+mastery+explanation+'</details></section>'
}
export function expeditionDebriefToast(archive){const q=lastExpeditionOf(archive);return q?.version===1?'Last expedition: +'+q.newMarks+' marks · +'+q.masteryPoints+' mastery points retained.':'A new Earth · mastery retained.'}
