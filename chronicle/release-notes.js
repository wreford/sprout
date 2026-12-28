// The home folio is deliberately presentation-only. Never added to save state.
export const RELEASE_FOLIO=Object.freeze({
 version:'0.78',
 cards:Object.freeze([
  {kind:'Unit artwork',title:'An army you can read',detail:'Sixteen new painted figures. Less clutter, clearer silhouettes.',art:'art/map-units-v77.webp',layout:'figures'},
  {kind:'World expansion',title:'A much bigger world',detail:'6,996 hexes and up to 12 rival civilizations.',art:'art/world-grand-v69.webp',layout:'landscape'},
  {kind:'Terrain',title:'Lands worth exploring',detail:'New regional coastlines, forests and mountain textures.',art:'art/home-andes-v26.webp',layout:'landscape'},
 ])
});
export function renderReleaseFolio(host,folio=RELEASE_FOLIO){
 if(!host||!folio.cards.length)return;
 const d=host.ownerDocument,make=(tag,cls,content)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(content)n.textContent=content;return n};
 const heading=make('div','folio-heading'),title=make('span','','What’s new'),version=make('small','','v'+folio.version);
 heading.append(title,version);
 const row=make('div','folio-scroll');row.setAttribute('role','list');row.setAttribute('aria-label','Latest game additions');row.tabIndex=0;
 for(const card of folio.cards){
  const item=make('article','folio-card');item.setAttribute('role','listitem');
  const image=make('div','folio-art '+card.layout);image.setAttribute('aria-hidden','true');
  const img=make('img');img.src=card.art;img.alt='';img.decoding='async';img.loading='lazy';image.append(img);
  const info=make('div','folio-copy');info.append(make('small','',card.kind),make('strong','',card.title),make('p','',card.detail));
  item.append(image,info);row.append(item);
 }
 const prev=make('button','folio-arrow','‹'),next=make('button','folio-arrow','›');
 prev.type=next.type='button';prev.setAttribute('aria-label','Previous addition');next.setAttribute('aria-label','Next addition');
 const controls=make('div','folio-controls');controls.append(prev,next);heading.append(controls);
 const scrollBy=direction=>{const card=row.firstElementChild;if(card)row.scrollBy({left:direction*(card.getBoundingClientRect().width+8),behavior:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
 prev.onclick=()=>scrollBy(-1);next.onclick=()=>scrollBy(1);
 host.replaceChildren(heading,row);
}
