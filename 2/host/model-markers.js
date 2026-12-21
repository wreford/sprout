// Screen-space marker controls, independent of model scale. Cluster crowded points
// rather than concealing an observation; each source remains directly selectable.
export function placeModelMarkers(points,width,height){
 const placed=[];
 if(width<44||height<44)return placed;
 for(const point of points){
  const p={...point,title:point.title||'Field observation'};
  if(!Number.isFinite(p.x+p.y)||p.x<0||p.y<0||p.x>width||p.y>height||p.visible===false)continue;
  let best=null;
  for(const [dx,dy] of [[0,0],[44,0],[-44,0],[0,-44],[0,44],[44,-44],[-44,-44],[44,44],[-44,44],[88,0],[-88,0]]){
   const x=Math.max(22,Math.min(width-22,p.x+dx)),y=Math.max(22,Math.min(height-22,p.y+dy));
   if(!placed.some(q=>Math.abs(q.x-x)<44&&Math.abs(q.y-y)<44)){best={...p,x,y};break}
  }
  if(best)placed.push(best);
  else {const q=placed.reduce((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?a:b);(q.cluster??=[]).push(p)}
 }
 return placed;
}
export function modelMarkers(host,{kind='field',onSelect=()=>{}}={}){
 const root=document.createElement('div');root.className='model-markers';root.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden';if(getComputedStyle(host).position==='static')host.style.position='relative';host.append(root);
 const legend=document.createElement('span');legend.style.cssText='display:none;position:absolute;bottom:6px;right:6px;background:#f7faf5ed;color:#263b32;border:1px solid #c8d4cb;border-radius:5px;padding:3px 6px;font:500 11px/1.2 system-ui,sans-serif;pointer-events:none';root.append(legend);
 const buttons=new Map();let signature='',picker=null;
 const closePicker=()=>{picker?.remove();picker=null};
 function open(p){const rows=[p,...(p.cluster||[])];if(rows.length===1){onSelect(p.id);return}closePicker();picker=document.createElement('div');picker.setAttribute('role','group');picker.setAttribute('aria-label','Choose a model marker');picker.style.cssText='pointer-events:auto;position:absolute;max-width:min(240px,95%);max-height:75%;overflow:auto;top:8px;left:8px;background:#f8faf7;color:#273d34;border:1px solid #688174;border-radius:8px;padding:5px;box-shadow:0 4px 15px #213a3340;display:grid;gap:3px;z-index:2';for(const q of rows){const b=document.createElement('button');b.type='button';b.textContent=q.title;b.style.cssText='font:500 13px/1.25 system-ui;text-align:left;padding:7px;min-height:44px;border:1px solid #ccd8cd;border-radius:4px;background:#f8faf7;color:#273d34;cursor:pointer';b.onclick=()=>{closePicker();onSelect(q.id)};picker.append(b)}const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=closePicker;picker.append(close);root.append(picker);picker.firstElementChild?.focus()}
 function update(points,width,height){
  const placed=placeModelMarkers(points,width,height),next=JSON.stringify(placed.map(p=>[p.id,Math.round(p.x),Math.round(p.y),p.title,p.count,p.cluster?.map(q=>q.id)]));if(next===signature)return;signature=next;
  const seen=new Set();
  for(const p of placed){
   seen.add(p.id);let b=buttons.get(p.id);if(!b){b=document.createElement('button');b.type='button';b.style.cssText='pointer-events:auto;position:absolute;width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;background:transparent;cursor:pointer;transform:translate(-50%,-50%);touch-action:manipulation;color:#263b32';const badge=document.createElement('span');badge.style.cssText='display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#f6f8f2;border:1.5px solid #5e7b6c;box-shadow:0 1px 4px #172f3245;font:650 12px/1 system-ui,sans-serif;color:#2c5447';b.append(badge);root.append(b);buttons.set(p.id,b)}
   const count=p.cluster?.length||0,held=kind==='hold';b.style.left=p.x+'px';b.style.top=p.y+'px';b.title=count?(count+1)+' '+(held?'held workfaces':'field notes'):'Open '+p.title;b.setAttribute('aria-label',b.title);b.firstChild.textContent=count?String(count+1):held?String(p.count??'!'):'';
   if(!count&&!held){b.firstChild.innerHTML='<svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.5" y="4.5" width="13" height="9" rx="1.5"/><path d="M5 4.5 6 2.5h4l1 2"/><circle cx="8" cy="9" r="2.2"/></svg>'}
   if(held){b.firstChild.style.color='#8c382d';b.firstChild.style.borderColor='#b56150'}else{b.firstChild.style.color='#2c5447';b.firstChild.style.borderColor='#5e7b6c'}b.onclick=e=>{e.stopPropagation();open(p)}
  }
  for(const [id,b] of buttons)if(!seen.has(id)){b.remove();buttons.delete(id)}
  if(!placed.length)closePicker();
  legend.style.display=placed.length?'':'none';legend.textContent=kind==='hold'?'Numbered badges · open work holds':'Camera badges · field observations';
 }
 return {update,dispose(){closePicker();root.remove();buttons.clear()}}
}
