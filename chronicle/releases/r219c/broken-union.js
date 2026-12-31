// One fictional counterfactual. No population or person is a commodity.
// The freedom network is an actual independent settlement and a real pact.
export const BROKEN_UNION='broken-union';
export const UNION_ART='atlas-broken-union-v208.webp';
export const UNION_FACT='In our history, the Union won the Civil War and the Thirteenth Amendment was ratified in 1865, abolishing slavery except as punishment for crime.';
export const UNION_FICTION='Fictional parallel Earth, 1874: Confederate victory has left the country fractured and slavery persists under its oppressive regime. Black freedom-seekers and abolitionist organizers are building a sanctuary network. Atlas joins them, rather than ruling on their behalf.';
export const UNION_SOURCE='https://www.archives.gov/milestone-documents/13th-amendment';
const works=['granary','market'];
const names={granary:'Granary',market:'Market'};
const courts=[
 ['Northern Free States','New Haven','Free-state assembly','Supports abolitionist settlements.','commerce'],
 ['Lake Commonwealth','Harbor Council','Lake council','Preserves regional autonomy.','industry'],
 ['Confederate Border Authority','Border Garrison','Military authority','Defends an oppressive slaveholding regime.','military'],
 ['Western Republic','Prairie Crossing','Civil assembly','Protects its own independent settlements.','growth']
];
export function freedomCourts(s){
 for(const [i,r] of s.rivals.entries()){
  const [name,capital,court,trait,focus]=courts[i]||['Independent Territory '+(i+1),'Border Town '+(i+1),'Local council','Maintains regional independence.','commerce'];
  r.name=name;r.civilCourt=court;r.civilTrait=trait;r.focus=focus;delete r.leaderId;
  if(r.cities[0]){r.cities[0].name=capital;r.cities[0].heritage='local'}
  for(const u of r.units||[])delete u.variant;
 }
}
export function newFreedomNetwork(s){
 const contact=s.cityStates?.[0];
 if(contact)contact.name='Lantern Ferry';
 return {version:1,capital:null,contact:contact?.id??null,receipt:null}
}
export function freedomStatus(s){
 const n=s.freedomNetwork;if(n?.version!==1||s.scenario?.parallel!==BROKEN_UNION)return null;
 const city=s.cities.find(c=>c.id===n.capital)||null,contact=s.cityStates?.find(c=>c.id===n.contact)||null,
 done=works.filter(k=>city?.buildings.includes(k)),pact=!!contact&&s.cityStatePacts?.includes(contact.id);
 const steps=[...works.map(k=>({key:k,name:names[k],done:done.includes(k)})),{key:'pact',name:'Friendship compact with Lantern Ferry',done:!!pact}];
 return {city,contact,steps,receipt:n.receipt,progress:n.receipt?3:steps.filter(q=>q.done).length,complete:!!n.receipt,ready:!!city&&!!contact&&done.length===2&&!!pact}
}
export function claimFreedomNetwork(s,tell=()=>{}){
 const q=freedomStatus(s);if(!q?.ready||q.receipt||s.landing||s.victory?.startsWith('Defeat')||!s.units.some(u=>u.type==='traveler'))return null;
 const receipt={key:'lantern-road',turn:s.turn,gold:8,science:3};
 s.gold+=receipt.gold;s.science+=receipt.science;s.freedomNetwork={...s.freedomNetwork,receipt};
 tell('The Lantern Road is open. The sanctuary network can feed and shelter people seeking freedom. +8 gold, +3 science; lasting travel mark.');
 return receipt
}
export function freedomProject(G,s,map,c){
 const q=freedomStatus(s);if(!q||q.receipt||q.city?.id!==c.id)return null;
 const seen=G.knownTiles(s),geo=G.geometryOf(s);
 if(s.rivals.some(r=>r.war&&(r.units||[]).some(u=>G.isMilitary(u)&&seen.has(u.tile)&&geo.distance(u.tile,c.tile)<=2)))return null;
 return works.find(k=>!c.buildings.includes(k)&&G.availableProject(s,c,k,map))||null
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function freedomCard(s,{art=false,open=false}={}){
 const q=freedomStatus(s);if(!q)return '';
 return '<details class="arrival-compact rebuilding freedom-network"'+(open?' open':'')+'><summary>Lantern Road · '+(q.complete?'Opened':q.progress+'/3')+'</summary>'+
 (art?'<img class="rebuild-scene" src="art/'+UNION_ART+'" alt="Atlas and abolitionist couriers at a fictional Ohio River crossing" loading="lazy" decoding="async">':'')+
 '<p>Fictional Confederate victory · 1874. Help a freedom-seeker network open a sanctuary.</p>'+
 (q.complete?'<p>Opened on turn '+q.receipt.turn+' · +8 gold, +3 science earned and a lasting travel mark.</p>':s.landing?'<p>Found a home first. Then build supplies and discover the ferry.</p>':!q.city?'<p>Reclaim your original settlement to reopen the network.</p>':'<ul class="rebuild-checklist">'+q.steps.map(x=>'<li>'+(x.done?'✓ ':'○ ')+esc(x.name)+'</li>').join('')+'</ul><small>Build both works in '+esc(q.city.name)+'.</small><button class="choice" data-do="project-dialog" data-category="building" data-id="'+q.city.id+'"><span>Choose city production</span><span>›</span></button>'+
 (q.contact&&s.explored.includes(q.contact.tile)?'<button class="choice" data-do="city-state-menu" data-id="'+q.contact.id+'"><span>Lantern Ferry</span><span>›</span></button>':'<p>Explore to discover Lantern Ferry.</p>'))+
 '<details><summary>Historical note</summary><p>'+esc(UNION_FACT)+' '+esc(UNION_FICTION)+'</p><a href="'+UNION_SOURCE+'" target="_blank" rel="noopener noreferrer">U.S. National Archives · Thirteenth Amendment</a></details></details>'
}
