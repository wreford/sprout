// The Lab is a directory, not an app. Local filtering must not open SQLite,
// mount preview players, or download a second catalogue.
import {words,matches,labSearchText} from '../host/search-index.js';
export {words,searchable,matches} from '../host/search-index.js';
export function mountDirectory(root=document,location_=location,history_=history) {
 const sections=[...root.querySelectorAll('.lab-section')],search=root.getElementById('lab-search'),count=root.getElementById('lab-count'),clear=root.getElementById('lab-clear'),empty=root.getElementById('lab-empty');
 const disclosures=[...root.querySelectorAll('.lab-section details.older')], cards=[...root.querySelectorAll('.lab>li')];
 const cardIndex=cards.map(card=>({card,index:labSearchText(card)}));
 // Count both direct and nested cards, without treating nested disclosures as extra studies.
 const groups=disclosures.map(d=>{const badge=root.createElement('small');badge.className='lab-group-count';d.querySelector(':scope > summary').append(badge);return {d,badge,cards:cards.filter(c=>d.contains(c))}});
 const sectionCards=sections.map(s=>({s,cards:cards.filter(c=>s.contains(c))}));
 let saved=null;
 function updateURL(value) {
   const u=new URL(location_.href);value.trim()?u.searchParams.set('q',value.trim()):u.searchParams.delete('q');
   if(u.href!==location_.href)history_.replaceState(history_.state,'',u.pathname+u.search+u.hash);
 }
 function filter({remember=true}={}) {
   const query=search.value,force=words(query).length>0;
   if(force&&!saved)saved=new Map(disclosures.map(d=>[d,d.open]));
   let total=0;
   for(const {card,index} of cardIndex){const hit=matches(index,query);card.hidden=!hit;if(hit)total++}
   for(const {s,cards} of sectionCards)s.hidden=!cards.some(c=>!c.hidden);
   for(const {d,badge,cards} of groups){const n=cards.filter(c=>!c.hidden).length;d.hidden=!n;badge.textContent=force?n+' of '+cards.length:cards.length+' '+(cards.length===1?'study':'studies');if(force&&n)d.open=true;else if(!force&&saved)d.open=saved.get(d)??false}
   if(!force)saved=null;
   count.textContent=force?total+' of '+cards.length+' studies':cards.length+' studies available';
   clear.hidden=!query.length;empty.hidden=total!==0;
   if(remember)updateURL(query);
 }
 function reset(){search.value='';filter();search.focus()}
 function restore(){search.value=new URL(location_.href).searchParams.get('q')||'';filter({remember:false})}
 clear.addEventListener('click',reset);root.getElementById('lab-reset').addEventListener('click',reset);
 search.addEventListener('input',()=>filter());search.addEventListener('keydown',e=>{if(e.key==='Escape'&&search.value){e.preventDefault();reset()}});
 const hash=location_.hash;
 if(hash==='#advanced-studies'){root.getElementById('older-labs').open=true;root.querySelector('.study-links').closest('details').open=true}
 else if(hash){const target=root.getElementById(hash.slice(1));for(let node=target;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true}
 restore();
 root.defaultView?.addEventListener('popstate',restore);
 const date=new URL(location_.href).searchParams.get('date');
 if(/^\d{4}-\d{2}-\d{2}$/.test(date||''))for(const a of root.querySelectorAll('.study-links a[href*="path-"]')){const u=new URL(a.href);u.searchParams.set('date',date);a.href=u.href}
}
