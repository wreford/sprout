// Display-only LOD3 for Harbour Island's fictional design envelope. It is derived
// on demand from the selected published boxes; not an engineering design, new
// component, quantity, carbon allowance, work item or persistent record.
export const FINE_SOLID_BUDGET = 1500;
const finiteBox = b => Array.isArray(b) && b.length === 6 && b.every((x,i)=>Number.isFinite(x)&&(!(i%2)||x>b[i-1]));
const dims = b => [b[1]-b[0], b[3]-b[2], b[5]-b[4]];
const div = (lo,hi,n,i) => {
  const span=(hi-lo)/n, gap=n===1?0:Math.min(.045,span*.035);
  return [lo+span*i+(i?gap/2:0),i===n-1?hi:lo+span*(i+1)-gap/2];
};
const sized = (m,target,max) => Math.max(1,Math.min(max,Math.ceil(m/target)));
function grid(b, divisions) {
  const out=[];
  for(let x=0;x<divisions[0];x++)for(let y=0;y<divisions[1];y++)for(let z=0;z<divisions[2];z++){
    out.push([...div(b[0],b[1],divisions[0],x),...div(b[2],b[3],divisions[1],y),...div(b[4],b[5],divisions[2],z)]);
  }
  return out;
}
export function fineShape(item, b) {
  const c=item.ifc||'', family=item.designFamily||'', id=String(item.id||'');
  // Oriented utility reaches and tunnel approach ramps are segmented on their
  // original centerline, preserving the exact endpoints and section.
  if(!finiteBox(b)){
    if((c==='IfcPipeSegment'||/hi-tunnel-tube--d-ramp/.test(id))&&b?.from?.length===3&&b?.to?.length===3&&b.from.every(Number.isFinite)&&b.to.every(Number.isFinite)&&Number.isFinite(b.size)&&b.size>0){
      const dx=b.from.map((v,i)=>b.to[i]-v),len=Math.hypot(...dx);
      if(!len)return [b];
      const n=sized(len,c==='IfcPipeSegment'?8:5,16);
      if(n===1)return [b];
      const at=t=>b.from.map((v,i)=>v+dx[i]*t);
      return Array.from({length:n},(_,i)=>{const [a,z]=div(0,len,n,i);return {...b,from:i?at(a/len):b.from,to:i===n-1?b.to:at(z/len)}});
    }
    return [b];
  }
  // IFC spaces remain spatial allowances; no extra objects inferred from them.
  const d=dims(b);
  const order=[0,1,2].sort((i,j)=>d[j]-d[i]), [long,mid,short]=order;
  const split=[1,1,1];
  if(c==='IfcSolarDevice'){
    // Illustrative individual module seams within an already modelled PV table.
    split[0]=sized(d[0],1.15,8);split[1]=sized(d[1],1.9,8);
  }else if(c==='IfcCurtainWall'||(family==='facade'&&c==='IfcPlate')){
    // Glazing units and spandrel panels, along the plane, retaining the shell thickness.
    split[long]=sized(d[long],1.5,10);split[mid]=sized(d[mid],2.2,6);
  }else if(c==='IfcSlab'){
    // Display deck bays or paving joints on the two plan axes, never more depth.
    split[0]=sized(d[0],8,8);split[1]=sized(d[1],8,8);
  }else if(c==='IfcWall'||(family==='building'&&c==='IfcCovering')){
    // A notional panel/pour grid along each broad face; do not invent thickness.
    split[long]=sized(d[long],6,8);split[mid]=sized(d[mid],3.5,6);
  }else if(c==='IfcColumn'||c==='IfcPile'){
    // Short visible lift/section breaks along the long axis; no new members.
    split[long]=sized(d[long],3,6);
  }else if(c==='IfcCableCarrierSegment'||c==='IfcPipeSegment'){
    // Joint breaks on straight, axis-aligned service corridor envelopes.
    split[long]=sized(d[long],6,12);
  }else if(c==='IfcCivilElement'&&(family==='coastal'||/seawall|breakwater|tunnel-tube/.test(id))){
    // Distinct longitudinal facing zones and height bands within coastal envelopes.
    split[long]=sized(d[long],5,10);split[mid]=sized(d[mid],5,4);
    if(short===2)split[2]=sized(d[2],3,3);
  }else if(c==='IfcBuildingElementPart'&&family==='joint'){
    split[long]=sized(d[long],2,8);
  }
  return split.every(n=>n===1)?[b]:grid(b,split);
}
export function fineSceneItems(n) {
  const rows=n?.items||[];
  if(n?.fine!==true||n.model!=='harbour-island'||!n.focus||String(n.focus).startsWith('#'))return rows;
  // Bounded expansion on focused assembly only. Keep every original item and
  // at least its original geometry; preferentially refine the selected item.
  const count=rows.reduce((sum,r)=>sum+(r.shapes?.length||0),0);
  let extra=Math.max(0,FINE_SOLID_BUDGET-count);
  if(!extra)return rows;
  const revised=new Map();
  for(const item of [...rows.filter(r=>r.chosen),...rows.filter(r=>!r.chosen)]){
    if(!extra)break;
    let changed=false;
    const shapes=(item.shapes||[]).flatMap(b=>{
      const next=fineShape(item,b), delta=next.length-1;
      if(delta<=0||delta>extra)return [b];
      extra-=delta; changed=true; return next;
    });
    if(changed)revised.set(item.id,{...item,shapes});
  }
  return revised.size?rows.map(r=>revised.get(r.id)||r):rows;
}
