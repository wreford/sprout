// An optional historical challenge. The actual works must exist in the same
// original capital. No free buildings, new upkeep rules, or repeatable prize.
export const REBUILD_ART='london-rebuilding-v145.webp';
export const REBUILD_FACT='After the 1666 fire, new London buildings were required to use brick or stone. Most streets followed their earlier alignments, despite ambitious alternative plans.';
export const REBUILD_FICTION='In this parallel Earth, Atlas helps a new capital decide what to preserve and what to redesign. Its map and outcomes are fictional.';
export const REBUILD_SOURCES=Object.freeze([
 ['The National Archives · 1666 declaration and survey','https://www.nationalarchives.gov.uk/education/teaching-resources/great-fire-of-london-impact/'],
 ['London Museum · Wren’s unbuilt alternative','https://www.londonmuseum.org.uk/collections/v/object-435888/sir-christopher-wrens-plan-for-rebuilding-the-city-of-london-after-the-dreadfull-conflagration-in-1666/']
]);
export const REBUILD_ROUTES=Object.freeze({
 lanes:Object.freeze({id:'lanes',name:'Rebuild the old lanes',works:Object.freeze(['granary','market']),detail:'Reopen food stores and local commerce.'}),
 avenues:Object.freeze({id:'avenues',name:'Plan the great avenues',works:Object.freeze(['library','monument']),detail:'Restore civic records and build a public landmark.'})
});
export const newRebuild=(capital=null)=>({version:1,capital,choice:null,receipt:null});
function prize(engine,key){const values=engine.runPolicy('rebuild-prize',key);return Array.from({length:4},(_,i)=>Number.isFinite(values?.[i])?Math.max(0,Math.floor(values[i])):0)}
export function rebuildStatus(engine,s){
 const r=s.rebuilding;if(r?.version!==1||s.landing)return null;
 const c=s.cities.find(q=>q.id===r.capital)||null,route=Object.hasOwn(REBUILD_ROUTES,r.choice)?REBUILD_ROUTES[r.choice]:null;
 const options=Object.values(REBUILD_ROUTES).map(q=>{const [gold,science,carryGold,carryScience]=prize(engine,q.id),done=q.works.filter(k=>c?.buildings.includes(k));return {...q,done,missing:q.works.filter(k=>!done.includes(k)),gold,science,carryGold,carryScience}});
 return {city:c,choice:route?options.find(q=>q.id===route.id):null,options,receipt:r.receipt&&Object.hasOwn(REBUILD_ROUTES,r.receipt.key)?r.receipt:null,canChoose:!!c&&!route&&!r.receipt&&!s.victory};
}
export function chooseRebuild(engine,s,focus='balanced'){
 const q=rebuildStatus(engine,s);if(!q?.canChoose)return null;
 const ranked=q.options.map(o=>({...o,value:engine.runPolicy('rebuild-choice-value',[o.gold,o.science,o.missing.length,focus])})).sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id));
 return {type:'rebuild-choice',key:ranked[0].id}
}
export function applyRebuildChoice(engine,s,key){
 const q=rebuildStatus(engine,s);if(!q?.canChoose||!Object.hasOwn(REBUILD_ROUTES,key))return 'This rebuilding decision is unavailable.';
 s.rebuilding={...s.rebuilding,choice:key,chosenTurn:s.turn};return '';
}
export function claimRebuild(engine,s){
 const q=rebuildStatus(engine,s);if(!q?.city||!q.choice||q.receipt||q.choice.missing.length)return null;
 const {id,gold,science,carryGold,carryScience}=q.choice;
 s.gold+=gold;s.science+=science;
 s.rebuilding={...s.rebuilding,receipt:{key:id,turn:s.turn,gold,science,carryGold,carryScience}};
 return s.rebuilding.receipt
}
export function rebuildLegacy(s){
 const r=s.rebuilding?.receipt;if(s.rebuilding?.version!==1||!r||!Object.hasOwn(REBUILD_ROUTES,r.key))return null;
 return {key:r.key,gold:r.carryGold,science:r.carryScience}
}
// Production intent: use only actual eligible projects in the chosen original
// capital. Never replace queued/manual orders or prioritize it in danger.
export function rebuildProject(G,s,map,c){
 const r=s.rebuilding,route=r?.version===1&&Object.hasOwn(REBUILD_ROUTES,r.choice)&&REBUILD_ROUTES[r.choice];if(!route||r.receipt||c.id!==r.capital)return null;
 const seen=G.knownTiles(s),geo=G.geometryOf(s);if(s.rivals.some(q=>q.war&&(q.units||[]).some(u=>G.isMilitary(u)&&seen.has(u.tile)&&geo.distance(c.tile,u.tile)<=2)))return null;
 return route.works.find(k=>!c.buildings.includes(k)&&G.availableProject(s,c,k,map))||null
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reward=(gold,science)=>[gold?'+'+gold+' gold':'',science?'+'+science+' science':''].filter(Boolean).join(' · ')||'No resource prize';
const names={granary:'Granary',market:'Market',library:'Library',monument:'Monument'};
export function rebuildCard(G,engine,s,map){
 const q=rebuildStatus(engine,s);if(!q)return '';
 const heading=q.receipt?'Rebuilt · '+REBUILD_ROUTES[q.receipt.key].name:q.choice?'Rebuilding · '+q.choice.done.length+'/2 works':'Rebuilding after the fire';
 let body='<img class="rebuild-scene" src="art/'+REBUILD_ART+'" alt="Illustrated reconstruction beside the Thames" loading="lazy" decoding="async">';
 if(q.receipt)body+='<p>Completed on turn '+q.receipt.turn+' · '+esc(reward(q.receipt.gold,q.receipt.science))+' earned.</p><small>Next Earth: '+esc(reward(q.receipt.carryGold,q.receipt.carryScience))+'</small>';
 else if(!q.city)body+='<p>The original capital is no longer yours. Reclaim it to complete this plan.</p>';
 else if(q.choice){const p=q.choice;body+='<h3>'+esc(p.name)+'</h3><p>'+esc(q.city.name)+' · '+p.done.length+'/2 actual works completed.</p><ul class="rebuild-checklist">'+p.works.map(k=>'<li>'+(p.done.includes(k)?'✓ ':'○ ')+esc(names[k])+'</li>').join('')+'</ul><small>Completion: '+esc(reward(p.gold,p.science))+' · Next Earth: '+esc(reward(p.carryGold,p.carryScience))+'</small><button class="choice" data-do="project-dialog" data-category="building" data-id="'+q.city.id+'"><span>Choose city production</span><span>›</span></button>';}
 else if(q.canChoose)body+='<p>Optional: build both works in your capital. Choose once.</p>'+q.options.map(p=>'<button class="choice" data-do="rebuild-choice" data-key="'+p.id+'"><span><strong>'+esc(p.name)+'</strong><small>'+p.works.map(k=>names[k]).join(' + ')+' · '+esc(reward(p.gold,p.science))+'<br>Next Earth: '+esc(reward(p.carryGold,p.carryScience))+'</small></span><span>›</span></button>').join('');
 body+='<details><summary>Historical note</summary><p>'+esc(REBUILD_FACT)+' '+esc(REBUILD_FICTION)+'</p>'+REBUILD_SOURCES.map(([label,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+'</a>').join('<br>')+'</details>';
 return '<details class="arrival-compact rebuilding"><summary>'+esc(heading)+'</summary>'+body+'</details>'
}
