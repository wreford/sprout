const viewer=document.querySelector('.viewer'),image=document.querySelector('#viewer-image'),title=document.querySelector('#viewer-title'),close=document.querySelector('#viewer-close');
let origin=null;
for(const link of document.querySelectorAll('[data-full]')) link.addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||typeof viewer.showModal!=='function')return;
  event.preventDefault();origin=link;
  image.src=link.href;image.alt=link.querySelector('img')?.alt||'';title.textContent=link.dataset.title;viewer.showModal();close.focus();
});
close.addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',event=>{if(event.target===viewer){const r=viewer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)viewer.close()}});
viewer.addEventListener('close',()=>{image.removeAttribute('src');origin?.focus({preventScroll:true});origin=null});
