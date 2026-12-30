import {cityEchoText} from './city-echo.js';
// Read-only cartography of the actual expedition books. The game already stores
// every real route, gate awakening, expedition and banked chapter receipt.
// Never look ahead with nextGatewayWorld(), show hidden tiles, or create a reward.
import * as G from './game-model.js?v=99-harvest';
import {SAGA_CHAPTERS} from './atlas-saga.js?v=97-mastery';
import {parallelSummary} from './parallel-histories.js?v=99-harvest';
import {ledgerOf,runKey} from './legacy-profile.js?v=99-harvest';
import {sagaProgress,sagaRetreatStatus} from './saga-engine.js?v=99-harvest';

const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chapterName=id=>SAGA_CHAPTERS.find(q=>q.id===id)?.name.split(' · ').at(-1)||'Current Earth';
const head=b=>b?.branches?.[b.active]?.history?.at(-1)||null;
const worldById=new Map(G.DIMENSIONS.map(w=>[w.id,w]));
const countLabel=(n,name)=>n+' '+name+(n===1?'':'s');
const year=s=>Number.isFinite(s?.arrival?.year)?G.formatYear(s.arrival.year):'';
function bookList(a){
 if(!a?.saga){const s=head(a);return s?[{chapter:null,state:s,current:true}]:[]}
 return SAGA_CHAPTERS.flatMap(ch=>{const current=ch.id===a.saga.active,b=current?a:a.saga.worlds?.[ch.id],s=head(b);
  return s?[{chapter:ch.id,state:s,current,completion:a.saga.completed?.[ch.id]??null}]:[]});
}
// A site is charted only when the explored set contains it. The persisted
// gateSites map is canonical in current saves; old ones use the original map.
function chartedGates(s){
 const seen=new Set(s.explored||[]),attuned=new Set(s.attunedGates||[]);
 const sites=Array.isArray(s.gateSites)?s.gateSites:G.campaignMap(s).flatMap(t=>t.site?[t.i]:[]);
 return [...new Set(sites)].filter(i=>Number.isInteger(i)&&seen.has(i)).map(tile=>({tile,attuned:attuned.has(tile)}));
}
export function impossibleAtlasModel(a){
 const books=bookList(a),destinations=new Map(),dormant=[],earths=[],run=runKey(a?.saga);
 const bookByChapter=new Map(books.map(b=>[b.chapter,b]));
 function destination(id){
  const world=worldById.get(id);if(!world)return null;
  if(!destinations.has(id))destinations.set(id,{world,refs:new Map(),previous:0});
  return destinations.get(id)
 }
 function reference(id,b){
  const d=destination(id);if(!d)return null;const key=b.chapter??'current';
  if(!d.refs.has(key))d.refs.set(key,{chapter:b.chapter,earthName:chapterName(b.chapter),current:b.current,gates:[]});
  return d.refs.get(key)
 }
 for(const b of books){
  const {state:s,chapter,current,completion}=b,history=parallelSummary(s),sites=chartedGates(s),geo=G.geometryOf(s);
  // Only a currently actionable expedition receives an Enter button. A visit
  // in another saved Earth is never represented as an immediate teleport.
  const ready=current&&sites.some(g=>g.attuned)?new Set(G.expeditionOptions(s,G.campaignMap(s)).map(g=>g.tile)):new Set();
  const name=history?.name||s.arrival?.name||'Your Earth';
  earths.push({chapter,current,name,label:chapterName(chapter),year:year(s),region:s.arrival?.name||'',turn:s.turn,landed:!s.landing,
   art:history?.art||SAGA_CHAPTERS.find(c=>c.id===chapter)?.art||'saga-stranded-v88.webp',
   status:current?(completion?.lost?'Current · Retreated world':completion?'Current · Completed world':'Current Earth'):completion?.lost?(completion.retreat?.kind==='voluntary'?'Retreated':'Lost'):completion?'Completed':'Saved Earth',
   ...(history?{cause:history.cause,effect:history.effect}:{}),
   echo:cityEchoText(s.cityEcho),echoClaimed:s.cityEcho?.claimedTurn!=null,reached:sites.length,expeditions:new Set((s.expeditions||[]).map(x=>x.world).filter(id=>worldById.has(id))).size});
  for(const gate of sites){
   const [x,y]=geo.xy(gate.tile),ref={tile:gate.tile,coordinate:(x+1)+', '+(y+1),ready:ready.has(gate.tile)};
   // Never calculate the as-yet unrevealed destination for a dormant gate.
   const w=gate.attuned?G.dimensionFor(s,gate.tile):null;
   if(w){const entry=reference(w.id,b);if(entry)entry.gates.push(ref)}
   else dormant.push({...ref,chapter,current,earthName:chapterName(chapter),attuned:gate.attuned});
  }
  for(const record of s.expeditions||[]){const ref=reference(record.world,b);if(ref&&!ref.record)ref.record=record}
 }
 // The ledger survives another Earth or a branch rewind. Only a recorded
 // world:<id> mark proves exploration there; carried artifacts alone do not.
 for(const [key,marks] of Object.entries(ledgerOf(a))){
  const [recordRun,chapter]=key.split('|'),b=recordRun===run?bookByChapter.get(chapter):null;
  for(const mark of new Set(marks)){
   if(!mark.startsWith('world:'))continue;
   const id=mark.slice(6),d=destination(id);if(!d)continue;
   if(!b){d.previous++;continue}
   const ref=reference(id,b);ref.banked=true;
   if(!ref.record){const memory=a.saga?.completed?.[chapter]?.memory?.artifacts?.find(q=>q.id===id);if(memory)ref.memory=memory}
  }
 }
 const portals=[...destinations.values()].map(d=>{
  const refs=[...d.refs.values()].sort((a,b)=>Number(b.current)-Number(a.current)||chapterName(a.chapter).localeCompare(chapterName(b.chapter)));
  const explored=refs.some(q=>q.record),banked=d.previous>0||refs.some(q=>q.banked);
  const ready=refs.some(q=>q.gates.some(g=>g.ready));
  return {world:d.world,refs,previous:d.previous,explored,banked,ready,status:explored?'Explored':banked?'Remembered':'Awakened'};
 }).sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(b.status==='Awakened')-Number(a.status==='Awakened')||a.world.name.localeCompare(b.world.name));
 let next=null;
 const last=books.at(-1);if(a?.saga&&last&&!a.saga.completed?.home){
  const order=SAGA_CHAPTERS.findIndex(ch=>ch.id===last.chapter);
  if(order>=0&&order<SAGA_CHAPTERS.length-1){
   const p=last.current?sagaProgress(G,a):null,ready=!!p?.complete&&!last.state.victory?.startsWith('Defeat'),retreat=p?sagaRetreatStatus(G,a,p):null;
   next={ready,current:last.current,chapter:last.chapter,canRetreat:!!retreat?.allowed,emergency:!!retreat?.emergency};
  }
 }
 return {earths,portals,dormant,next,explored:portals.filter(q=>q.explored||q.banked).length};
}
const img=(file,cls)=>'<img class="'+cls+'" src="art/'+e(file)+'" alt="" loading="lazy" decoding="async">';
function dimensionArt(w){
 const a=G.dimensionImage(w),x=a.cols>1?(a.index%a.cols)*100/(a.cols-1):50,y=a.rows>1?Math.floor(a.index/a.cols)*100/(a.rows-1):50;
 return '<i class="atlas-portal-art'+(a.cols===1&&a.rows===1?' single':'')+'" aria-hidden="true" style="background-image:url(art/'+e(a.file)+');--w:'+100*a.cols+'%;--h:'+100*a.rows+'%;--x:'+x+'%;--y:'+y+'%"></i>';
}
const revisit=chapter=>chapter?'<button class="choice" data-do="saga-open" data-key="'+e(chapter)+'">Open saved Earth <span aria-hidden="true">›</span></button>':'';
const locate=tile=>'<button class="choice atlas-locate-gate" data-do="locate-gate" data-id="'+e(tile)+'">Locate gate <span aria-hidden="true">›</span></button>';
function earthNode(b){
 return '<li class="atlas-earth-node'+(b.current?' here':'')+'"><details class="atlas-earth-card"><summary>'+img(b.art,'atlas-earth-art')+'<span class="atlas-earth-label"><small>'+e(b.label)+' · '+e(b.status)+'</small><strong>'+e(b.name)+'</strong><span>'+e([b.year,b.region!==b.name?b.region:'','Turn '+b.turn].filter(Boolean).join(' · '))+'</span></span><span class="atlas-chevron" aria-hidden="true">›</span></summary><div class="atlas-detail">'+(b.cause?'<p>'+e(b.cause)+'</p><p class="atlas-world-effect">'+e(b.effect)+'</p>':'')+(b.echo?'<figure class="atlas-city-echo">'+(b.echoClaimed?'<img src="art/atlas-city-echo-v140.webp" alt="Illustrated memory of a city seen through a gate" loading="lazy" decoding="async">':'')+'<figcaption>'+e(b.echo)+'</figcaption></figure>':'')+'<small>'+countLabel(b.reached,'charted gate')+' · '+countLabel(b.expeditions,'expedition')+'</small>'+(b.current?'<p class="atlas-here">This is the Earth you are playing.</p>':revisit(b.chapter))+'</div></details></li>';
}
function portalRef(w,r){
 const record=r.record||r.memory,which=r.current?'Current Earth':r.earthName;
 return '<section class="atlas-portal-ref"><small>'+e(which)+(r.record?' · Explored':r.banked?' · Banked memory':' · Awakened')+'</small>'+(record?'<strong>'+e(record.artifact)+'</strong><span>'+e((record.legendary?'Legendary · '+record.legendary.name:w.choices[record.choice]?.name||'')+(record.turn?' · Turn '+record.turn:''))+'</span>':'')+
  (record?.legendary?.key==='lunar-workshop'?'<figure class="atlas-city-echo"><img src="art/atlas-lunar-legend-v143.webp" alt="Atlas discovers the Selenites’ monumental crystal workshop" loading="lazy" decoding="async"><figcaption>The lunar workshop</figcaption></figure>':'')+
  (r.banked&&!r.record?'<span>Recorded in your legacy; not on this saved branch.</span>':'')+
  (r.current?r.gates.map(g=>'<div class="atlas-gate-link"><small>Gate '+e(g.coordinate)+'</small>'+(g.ready?'<button data-do="expedition-open" data-id="'+e(g.tile)+'" class="choice primary">Enter gate ›</button>':locate(g.tile))+'</div>').join(''):revisit(r.chapter))+'</section>';
}
function portalNode(q){
 const w=q.world;
 return '<details class="atlas-portal '+q.status.toLowerCase()+'"><summary>'+dimensionArt(w)+'<span class="atlas-portal-caption"><small>'+e(q.ready?'Ready to enter':q.status)+'</small><strong>'+e(w.name)+'</strong></span><span class="atlas-chevron" aria-hidden="true">›</span></summary><div class="atlas-detail"><p class="atlas-book-source">'+e(w.source)+'</p>'+q.refs.map(r=>portalRef(w,r)).join('')+(q.previous?'<p class="atlas-prior-memory">'+countLabel(q.previous,'banked record')+' from older journeys or archived branches. These records do not open a playable map.</p>':'')+'</div></details>';
}
function dormantNodes(rows){
 if(!rows.length)return '';
 return '<details class="atlas-dormant"><summary><span><strong>'+countLabel(rows.length,'uncharted passage')+'</strong><small>Known physical gates · destination not yet revealed</small></span><span aria-hidden="true">›</span></summary><div class="atlas-detail">'+rows.map(g=>'<div class="atlas-dormant-row"><span><strong>'+e(g.attuned?'Unlinked gate':'Dormant gate')+' · '+e(g.coordinate)+'</strong><small>'+e(g.current?'Current Earth':g.earthName)+'</small></span>'+(g.current?locate(g.tile):revisit(g.chapter))+'</div>').join('')+'</div></details>';
}
export function impossibleAtlasHtml(a){
 const q=impossibleAtlasModel(a);
 return '<div class="impossible-atlas-chart"><div class="atlas-chart-legend"><span><b>'+q.earths.length+'</b> Earths</span><span><b>'+q.explored+'</b> Worlds explored</span><span><b>'+q.dormant.length+'</b> Uncharted gates</span></div>'+
  (q.earths.length?'<section class="atlas-journey-route"><h3>Your Earths</h3><ol class="atlas-route-line">'+q.earths.map(earthNode).join('')+(q.next?'<li class="atlas-next-node"><span><strong>Next passage</strong><small>'+e(q.next.ready?'The next crossing is ready.':q.next.emergency?'Bank memories to escape this Earth.':q.next.current?(q.next.canRetreat?'Complete milestones or retreat from Expedition.':'Complete the current Earth’s milestones to cross.'):'Return to the latest Earth to prepare.')+'</small></span>'+(q.next.ready?'<button class="choice" data-do="saga-travel">Choose jump ›</button>':!q.next.current?revisit(q.next.chapter):'')+'</li>':'')+'</ol></section>':'')+
  '<section class="atlas-literary-worlds"><h3>Worlds beyond history <small>'+q.portals.length+' known</small></h3>'+(q.portals.length?'<div class="atlas-portal-grid">'+q.portals.map(portalNode).join('')+'</div>':'<p class="atlas-empty-map">Awaken a discovered gate to chart your first destination. Unknown worlds stay hidden.</p>')+dormantNodes(q.dormant)+'</section></div>';
}
