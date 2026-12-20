// SITE + PACK: bounded geometry is not a verified work envelope.
// Site coordinates follow the model-sites anchor; box = [xmin,xmax,ymin,ymax,zmin,zmax] in metres.
const list=(x)=>Array.isArray(x)?x:[];
const date=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export const bounds=(x,n=6)=>Array.isArray(x)&&x.length===n&&x.every(v=>typeof v==='number'&&Number.isFinite(v))&&x.every((v,i)=>i%2===0?v<x[i+1]:true);
export const interval=(start,finish)=>date(start)&&date(finish)&&start<=finish?[start,finish]:null;
export function timeOverlap(...ranges){if(ranges.some(r=>!r))return null;const from=ranges.map(r=>r[0]).sort().at(-1),to=ranges.map(r=>r[1]).sort()[0];return from<=to?[from,to]:null}
export function intersection(a,b,n=6){if(!bounds(a,n)||!bounds(b,n))return null;const x=a.map((v,i)=>i%2===0?Math.max(v,b[i]):Math.min(v,b[i]));return bounds(x,n)?x:null}
export function buildLens(db,packages,project,model,selected,range){
 const rows=k=>list(db[k]).filter(r=>r.project===project), allActs=rows('activities'), components=rows('components'), sites=rows('model-sites');
 const elements=rows('model-elements').filter(e=>e.model===model), selectedIds=new Set((selected?.packageActs||[]).map(a=>a.id));
 const owners=new Map();for(const p of packages)for(const a of p.packageActs){const prior=owners.get(a.id);if(!prior||p.id===a.wbs||prior.type==='CWP'&&p.type==='IWP')owners.set(a.id,p)}
 const matching=components.reduce((m,c)=>(m.set(c.activity,[...(m.get(c.activity)||[]),c]),m),new Map());
 const geometry=new Map();for(const e of elements)geometry.set(e.element,[...(geometry.get(e.element)||[]),e]);
 const mapped=[],missing=[];
 for(const a of allActs){
  const time=interval(a.start,a.finish), cs=matching.get(a.id)||[], reasons=[];
  if(!time)reasons.push('No valid stored activity dates');
  if(!cs.length)reasons.push('No linked component');
  const own=owners.get(a.id), found=[];
  for(const c of cs){
   const es=geometry.get(c.name)||[];
   if(es.length!==1){reasons.push(c.name+': '+(es.length?'Ambiguous element link':'No element in this model'));continue}
   const e=es[0];if(!bounds(e.box)){reasons.push(c.name+': No valid 3D bounds');continue}
   if(time){const lifespan=c.until&&date(c.until)?[time[0],c.until]:time;const active=timeOverlap(time,lifespan);if(active)found.push({a,c,e,time:active,own,selected:selectedIds.has(a.id)})}
  }
  if(!found.length&&!reasons.length)reasons.push('Component not present during stored activity dates');
  if(reasons.length)missing.push({a,own,selected:selectedIds.has(a.id),reasons});
  mapped.push(...found);
 }
 const inRange=mapped.filter(r=>timeOverlap(r.time,range)), focus=inRange.filter(r=>r.selected), others=inRange.filter(r=>!r.selected&&r.own);
 // A laydown row is in site metres but has no model reference. Only compare in a single explicitly anchored project model.
 const pads=sites.length===1&&sites[0].model===model?rows('laydown').filter(l=>bounds(l.box,4)&&timeOverlap(interval(l.from,l.until),range)):[];
 const overlaps=[],laydown=[];
 for(const a of focus){
  for(const b of others){if(a.a.id===b.a.id||a.own?.id===b.own?.id)continue;const time=timeOverlap(a.time,b.time,range),box=intersection(a.e.box,b.e.box);if(time&&box)overlaps.push({a,b,time,box})}
  for(const p of pads){const time=timeOverlap(a.time,interval(p.from,p.until),range),box=intersection(a.e.box.slice(0,4),p.box,4);if(time&&box)laydown.push({a,p,time,box})}
 }
 const inWindowMissing=missing.filter(m=>!interval(m.a.start,m.a.finish)||timeOverlap(interval(m.a.start,m.a.finish),range));
 return {mapped,inRange,focus,others,pads,overlaps,laydown,missing:inWindowMissing.filter(m=>m.selected),otherMissing:inWindowMissing.filter(m=>!m.selected&&m.own),unpackaged:inRange.filter(m=>!m.own),padsUnavailable:sites.length!==1||sites[0]?.model!==model};
}

