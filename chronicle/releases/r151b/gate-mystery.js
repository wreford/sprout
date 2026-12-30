// The evidence is original fiction. A fragment appears only when a real
// achievement has been recorded; loading an older world cannot erase evidence.
import {ledgerOf} from './legacy-profile.js?v=99-harvest'
import {impossibleAtlasHtml} from './impossible-atlas.js'
const structure=[
 ['stranded','discovery','The glass that remembers','At first I thought the symbol cut into the glass was a maker’s mark. Then I recognized one of my own mistakes, the crooked line I draw when I am tired.','saga-stranded-v88.webp'],
 ['stranded','world','A door without a destination','The doorway did not behave like a machine built to get somewhere. It behaved like a question looking for an answer.','saga-first-gate-v88.webp'],
 ['first-gate','world','Notes in two hands','Two inscriptions on opposite sides of the gate translated to the same sentence: Preserve what would otherwise be lost. Only one was written in my language.','saga-first-gate-v88.webp'],
 ['first-gate','city','A place for the missing','The settlement’s oldest record describes a visitor who asked its founders not for gold, but for the names of people history had forgotten.','saga-stranded-v88.webp'],
 ['roads','pact','The map of promises','Every emissary carried a different map, and all the roads ended in the same empty circle. Perhaps the missing landmark was an agreement, not a place.','saga-roads-v88.webp'],
 ['roads','discovery','One century of silence','The records disagree on the dates of a century’s discoveries. They agree on something much stranger: somebody had been trying to keep the results from disappearing.','saga-roads-v88.webp'],
 ['archive','discovery','The unprinted book','A page from the old archive had no title. In the margin was the same constellation I see when the gate activates. The stars were numbered like pages.','saga-archive-v88.webp'],
 ['archive','world','The missing chapter','The chronicle jumps from an ordinary yesterday to a future that nobody can remember. The missing leaves were carefully removed, not burned.','saga-archive-v88.webp'],
 ['far-shore','world','Chart of the impossible sea','The route follows no compass bearing. It connects places that chose differently when confronted with the same terrible year.','saga-far-shore-v88.webp'],
 ['far-shore','city','The witness was here','An old city wall bears the names of travellers from incompatible histories. Someone wanted all their names to remain together.','saga-far-shore-v88.webp'],
 ['home','discovery','The library beyond time','The objects I carried are not keys to a destination. Each one is a record. The gate is an archive that refuses to let a whole possible world disappear.','saga-home-v88.webp'],
 ['home','world','The last door','The gate offers a choice: close the archive, or leave it open for the next traveller. I do not know who built it. For the first time, that feels like the wrong question.','saga-home-v88.webp']
];
export const EVIDENCE=Object.freeze(structure.map(([chapter,kind,title,text,art],i)=>Object.freeze({id:i+1,chapter,kind,title,text,art})));
export function mysteryProgress(archive){
 const receipts=Object.entries(ledgerOf(archive)),found=EVIDENCE.filter(q=>receipts.some(([k,marks])=>k.endsWith('|'+q.chapter)&&marks.some(m=>m.startsWith(q.kind+':'))));
 return {count:found.length,total:EVIDENCE.length,found,complete:found.length===EVIDENCE.length}
}
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
export function mysterySummaryHtml(archive){
 if(!archive.saga?.parallel&&!archive.legacyProfile)return '';
 const p=mysteryProgress(archive);
 return '<section class="mastery-summary"><div><small>THE IMPOSSIBLE ATLAS</small><strong>'+p.count+' / '+p.total+' fragments recovered</strong><p>Chart the worlds and memories you have actually discovered.</p></div><button class="choice" data-do="saga-mystery">Open atlas</button></section>'
}
export function mysteryHtml(archive){
 const p=mysteryProgress(archive);
 return '<section class="mystery-journal impossible-atlas"><div class="atlas-chart-nav"><span>Gate archive</span><button class="choice" data-do="codex-close">Back to journey</button></div><div class="atlas-chart-scroll"><header class="atlas-chart-title"><img src="art/mastery-gate-v97.webp" alt="" decoding="async"><div><small>ATLAS JACKSON · THE GATE ARCHIVE</small><h2>Impossible Atlas</h2><p>Every doorway you know. Every Earth you have left behind.</p></div></header>'+impossibleAtlasHtml(archive)+'<details class="atlas-fragment-book"><summary><span><strong>Recovered fragments</strong><small>'+p.count+' of '+p.total+' · retained across journeys</small></span><span aria-hidden="true">›</span></summary><progress max="'+p.total+'" value="'+p.count+'" aria-label="Gate archive progress"></progress><p>Complete or bank chapters with discoveries, settlements, diplomacy and gateway expeditions. Unfound fragments are not revealed.</p><div class="mystery-fragments">'+p.found.map(q=>'<article class="saga-feature"><img class="saga-painting" src="art/'+e(q.art)+'" alt="" loading="lazy"><div class="saga-overlay"><small>FRAGMENT '+q.id+'</small><h3>'+e(q.title)+'</h3><p>'+e(q.text)+'</p></div></article>').join('')+(p.complete?'<p class="mastery-arrival">The archive is never finished. Another Earth awaits.</p>':p.count?'':'<p class="small-note">No evidence yet. Play your first chapter and carry what you learn through the gate.</p>')+'</div></details></div></section>'
}
