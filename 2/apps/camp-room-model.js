// A bounded accommodation-room cutaway derived from the stored module
// envelope and its existing bed allocation records. Furniture is an
// illustrative arrangement, not an IFC fabrication detail or occupancy claim.
export function roomLayout(room,beds){
 const b=room?.box;if(!Array.isArray(b)||b.length!==6||!b.every(Number.isFinite)||b[1]-b[0]<5||b[3]-b[2]<4||b[5]-b[4]<2||!room.room||room.stage!=='modules')return null;
 const slots=beds.filter(x=>x.building===room.macroOf&&x.room===room.room&&x.project===room.project).sort((a,b)=>String(a.slot).localeCompare(String(b.slot)));
 if(slots.length!==room.beds||slots.length!==2)return null;
 const [x0,x1,y0,y1,z0,z1]=b,dx=x1-x0,dy=y1-y0,rects=[];
 const add=(name,box,colour,source=room.id)=>rects.push({id:room.id,source,box,colour,state:'solid',name});
 add('Floor',[x0,x1,y0,y1,z0,z0+.20],'#c9c1b0');
 // Keep two walls to establish the room, removing the roof and nearest
 // exterior walls to reveal the bed arrangement. No solid is duplicated.
 add('Far wall',[x0,x1,y1-.14,y1,z0+.2,z0+2.7],'#ddd8c8');add('Side wall',[x0,x0+.14,y0,y1,z0+.2,z0+2.7],'#ddd8c8');
 for(const [i,slot] of slots.entries()){
  const sx=x0+dx*(i===0?.12:.67),sy=y0+dy*.49;
  add('Bed '+slot.slot+' frame',[sx,sx+1.05,sy,sy+2.05,z0+.20,z0+.53],'#627e83',slot.id);
  add('Mattress '+slot.slot,[sx+.035,sx+1.015,sy+.045,sy+2.005,z0+.53,z0+.72],'#e9e9de',slot.id);
  add('Pillow '+slot.slot,[sx+.14,sx+.91,sy+1.48,sy+1.94,z0+.72,z0+.83],'#f5f1e5',slot.id);
  add('Wardrobe '+slot.slot,[sx,sx+.85,y0+.28,y0+1.05,z0+.2,z0+2.08],'#aa987d',slot.id);
 }
 const mx=x0+dx*.43;add('Shared worktop',[mx,mx+1.35,y0+.25,y0+.95,z0+.2,z0+.92],'#b6a180');add('Bench',[mx+.28,mx+1.03,y0+1.18,y0+1.65,z0+.2,z0+.66],'#7f9088');
 return {rects,rootCount:1,visibleCount:1,selectedBox:null,beds:slots,box:b};
}
