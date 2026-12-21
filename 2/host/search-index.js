// Pure catalogue matching shared by browser directories and the native worker.
// Do not apply to SQL FTS record queries or HAL command lines.
export function words(value){return String(value||'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)}
export function searchable(...fields){return words(fields.join(' ')).join(' ')}
export function matches(index,query){return (Array.isArray(query)?query:words(query)).every(w=>index.includes(w))}
export function labSearchText(card){const a=card.querySelector('a:first-child'),section=card.closest('.lab-section'),groups=[];for(let at=card.parentElement;at&&at!==section;at=at.parentElement)if(at.matches?.('details.older'))groups.push(at.querySelector(':scope > summary')?.textContent||'');return searchable(a?.textContent,card.querySelector('p')?.textContent,a?.getAttribute('href'),section?.querySelector('.lab-section-head h2')?.textContent,...groups,card.dataset.search)}
