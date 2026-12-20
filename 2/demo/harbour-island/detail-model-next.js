// Wave 2: actual nested assembly subdivisions of the already fictional Harbour Island model.
// A detail is either overview, first-level assembly, or focused subassembly. Never cost these twice.
// Local site metres, approximate design intent geometry, not fabricated survey or engineering evidence.
const PROJECT='harbour-island',r=n=>Math.round(n*1000)/1000,z=(n,w=2)=>String(n).padStart(w,'0'),box=(...a)=>a.map(r);
const bounds=shapes=>[0,1,2,3,4,5].map(k=>r((k%2?Math.max:Math.min)(...shapes.map(s=>s[k]))));
const div=(a,b,i,n)=>[r(a+(b-a)*i/n),r(a+(b-a)*(i+1)/n)];
export function expandModelNext(db){
 const out={'model-elements':[],components:[]},els=new Map((db['model-elements']||[]).map(e=>[e.id,e])),cs=new Map((db.components||[]).map(c=>[c.id,c])),acts=new Map((db.activities||[]).filter(a=>a.project===PROJECT).map(a=>[a.id,a])),seenE=new Set(els.keys()),seenC=new Set(cs.keys());
 function add(parentId,key,title,ifc,shapes,colour,activity,level,zone){
  const parent=els.get(parentId),macro=parent?.detailOf&&els.get(parent.detailOf),pc=parent&&cs.get(parent.component);if(!parent||!macro||!pc)throw Error('Missing detail parent '+parentId);
  const a=acts.get(activity||pc.activity);if(!a)throw Error('Missing activity '+activity+' for '+parentId);
  const id=parentId+'--s-'+key,cid=pc.id+'--s-'+key,part=(macro.detailGroup||parent.detailGroup)+' · '+title,name=part+'<1>';
  const shared={project:PROJECT,detailGroup:pc.part,detailMode:'replace',level:level??'',zone:zone??'',detailBasis:'Illustrative nested model detail; all quantity, cost and carbon allowances remain on the original macro component'};
  if(!seenE.has(id)){out['model-elements'].push({id,model:parent.model,element:name,colour,box:bounds(shapes),shapes,ifc,detailOf:parent.id,macroOf:macro.id,component:cid,...shared});seenE.add(id)}
  if(!seenC.has(cid)){out.components.push({id:cid,name,part,ifc,wbs:a.wbs,activity:a.id,detailOf:pc.id,macroOf:pc.detailOf,modelElement:id,maintainer:pc.maintainer,service:'Illustrative model detail; maintenance basis not assigned',...shared});seenC.add(cid)}
 }
 const C={slab:'#b2b9bc',core:'#95a4a9',column:'#687e89',glass:'#639ac0',pipe:'#6599a3',equipment:'#7a9994',light:'#d6bc60',road:'#414b56',steel:'#627d91',ground:'#bfb199'};
 // Four-storey workface groups. Each individual floor has a slab and four structural column zones.
 // Alternate floors include separate east and west facade sample strips; other external facade records
 // are already kept in the wave-one assembly. No duplicate money or dimensions presented as a takeoff.
 for(const [t,count] of [['t1',72],['t2',60],['t3',48],['t4',80],['t5',36]]){
  const root=els.get('hi-tower-'+t);if(!root)continue;
  const [pod,shaft,crown]=root.shapes,top=crown[5],h=(top-3)/count,act='activity-hi-'+t+'-structure',fa=t==='t1'?'activity-hi-t1-cladding':'activity-hi-'+t+'-finish';
  for(let first=1;first<=count;first+=4){
   const parent=root.id+'--d-slab-l'+z(first);
   for(let l=first;l<=Math.min(count,first+3);l++){
    const floor=r(3+(l-1)*h),ceil=r(3+l*h),s=floor<pod[5]?pod:floor<crown[4]?shaft:crown;
    const [x0,x1,y0,y1]=s,code='l'+z(l,3),label='L'+z(l,3);
    add(parent,code+'-slab',label+' deck slab','IfcSlab',[box(x0+.8,x1-.8,y0+.8,y1-.8,floor,floor+.35)],C.slab,act,l,'Deck');
    for(const [corner,x,y] of [['nw',x0+2,y1-2],['ne',x1-2,y1-2],['sw',x0+2,y0+2],['se',x1-2,y0+2]]){
      add(parent,code+'-column-'+corner,label+' '+corner.toUpperCase()+' corner column','IfcColumn',[box(x-.55,x+.55,y-.55,y+.55,floor+.35,ceil)],C.column,act,l,corner.toUpperCase());
    }
    if(l%2===0){const [yc0,yc1]=div(y0+4,y1-4,1,3);for(const [side,a,b] of [['west',x0,x0+.18],['east',x1-.18,x1]]){
     add(parent,code+'-facade-'+side,label+' '+side+' façade sample panel','IfcCurtainWall',[box(a,b,yc0,yc1,floor+.35,ceil-.2)],C.glass,fa,l,side);
    }}
   }
  }
 }
 // Each immersed shell splits into four physical walls/decks plus transport deck, cable tray and
 // drainage allowances. Longitudinal shell model is conceptual; the layout is not an engineered section.
 for(let i=1;i<=18;i++){
  const parent='hi-tunnel-tube--d-tube-'+z(i),p=els.get(parent);if(!p)continue;
  const [x0,x1,y0,y1,h0,h1]=p.box;
  for(const [key,label,shape,cls] of [
   ['bottom','base slab',box(x0,x1,y0,y1,h0,h0+1),'IfcSlab'],['roof','roof slab',box(x0,x1,y0,y1,h1-1,h1),'IfcSlab'],
   ['wall-west','west shell wall',box(x0,x0+1,y0,y1,h0+1,h1-1),'IfcWall'],['wall-east','east shell wall',box(x1-1,x1,y0,y1,h0+1,h1-1),'IfcWall'],
   ['deck-west','west traffic deck zone',box(x0+2,-.7,y0+.1,y1-.1,h0+1.4,h0+1.65),'IfcSlab'],
   ['deck-east','east traffic deck zone',box(.7,x1-2,y0+.1,y1-.1,h0+1.4,h0+1.65),'IfcSlab'],
   ['services-west','west service tray envelope',box(x0+1.1,x0+1.7,y0+.1,y1-.1,h1-2,h1-1.65),'IfcCableCarrierSegment'],
   ['services-east','east service tray envelope',box(x1-1.7,x1-1.1,y0+.1,y1-.1,h1-2,h1-1.65),'IfcCableCarrierSegment'],
   ['drain','central drainage corridor envelope',box(-.3,.3,y0+.1,y1-.1,h0+1,h0+1.25),'IfcPipeSegment'],
  ])add(parent,key,'Tube '+z(i)+' '+label,cls,[shape],key.startsWith('services')?C.steel:key==='drain'?C.pipe:C.slab,undefined,'', 'Tube '+z(i));
 }
 // Portal retaining wall pours split into two cast lifts and a coping strip.
 for(const side of ['west','east'])for(let i=1;i<=5;i++){
  const parent='hi-tunnel-portal--d-'+side+'-wall-'+z(i),p=els.get(parent);if(!p)continue;
  const [x0,x1,y0,y1,h0,h1]=p.box;
  for(let j=0;j<3;j++){const [a,b]=div(h0,h1,j,3);add(parent,'lift-'+z(j+1),side+' portal pour '+z(i)+' lift '+(j+1),'IfcWall',[box(x0,x1,y0,y1,a,b)],C.slab,undefined,'','Portal '+side);}
 }
 // Wastewater tanks: floor, walls, and process-zone envelope inside each vessel.
 for(let i=1;i<=6;i++){
  const parent='hi-wastewater-plant--d-tank-'+z(i),p=els.get(parent);if(!p)continue;
  const [x0,x1,y0,y1,h0,h1]=p.box;
  for(const [key,shape,cls] of [['floor',box(x0,x1,y0,y1,h0,h0+.45),'IfcSlab'],['north-wall',box(x0,x1,y1-.45,y1,h0+.45,h1),'IfcWall'],['south-wall',box(x0,x1,y0,y0+.45,h0+.45,h1),'IfcWall'],['west-wall',box(x0,x0+.45,y0+.45,y1-.45,h0+.45,h1),'IfcWall'],['east-wall',box(x1-.45,x1,y0+.45,y1-.45,h0+.45,h1),'IfcWall'],['process-zone',box(x0+2,x1-2,y0+2,y1-2,h0+.5,h0+4),'IfcBuildingElementProxy']])add(parent,key,'Tank '+z(i)+' '+key.replaceAll('-',' '),cls,[shape],key==='process-zone'?C.equipment:C.slab,undefined,'','Tank '+z(i));
 }
 // Energy bays split into physical equipment positions, plinths and service space. These are placeholders
 // for the equipment envelopes (not vendor units); source links stay with the installed bay work.
 for(let i=1;i<=4;i++){
  const parent='hi-energy-centre--d-plant-bay-'+z(i),p=els.get(parent);if(!p)continue;
  const [x0,x1,y0,y1,h0,h1]=p.box;
  for(let j=0;j<4;j++){const [a,b]=div(y0+3,y1-3,j,4);
    add(parent,'equipment-'+z(j+1),'Energy bay '+i+' equipment envelope '+(j+1),'IfcBuildingElementProxy',[box(x0+2,x1-2,a+1,b-1,h0+.4,h0+4.8)],C.equipment,undefined,'','Bay '+i);
    add(parent,'plinth-'+z(j+1),'Energy bay '+i+' plinth '+(j+1),'IfcSlab',[box(x0+1.5,x1-1.5,a+.5,b-.5,h0,h0+.4)],C.slab,undefined,'','Bay '+i);
  }
 }
 // Ferry pier bents become individual piles. Runway pavement stations become two lanes and shoulders.
 for(const side of ['south','north'])for(let i=1;i<=8;i++){
  const parent='hi-ferry-piers--d-'+side+'-pilecap-'+z(i),p=els.get(parent);if(!p)continue;
  p.shapes.forEach((s,j)=>add(parent,'pile-'+z(j+1),side+' bent '+z(i)+' pile '+(j+1),'IfcPile',[s],C.steel,undefined,'','Pier '+side));
 }
 for(let i=1;i<=12;i++){
  const parent='hi-runway--d-pavement-'+z(i),p=els.get(parent);if(!p)continue;
  const [a,b,y0,y1,h0,h1]=p.box,mid=(y0+y1)/2;
  for(const [key,c,d] of [['south-shoulder',y0,y0+3],['south-lane',y0+3,mid],['north-lane',mid,y1-3],['north-shoulder',y1-3,y1]])
   add(parent,key,'Pavement station '+z(i)+' '+key.replaceAll('-',' '),'IfcSlab',[box(a,b,c,d,h0,h1)],C.road,undefined,'','Station '+z(i));
 }
 // Terminal bays subdivided into real circulation zones, kept as plan envelopes, not as occupancy claims.
 for(const [root,prefix] of [['marine-terminal','bay'],['air-terminal','terminal-bay']])for(let i=1;i<=5;i++){
  const parent='hi-'+root+'--d-'+prefix+'-'+z(i),p=els.get(parent);if(!p)continue;
  const [x0,x1,y0,y1,h0,h1]=p.box;
  for(let j=0;j<3;j++){const [a,b]=div(x0,x1,j,3);add(parent,'zone-'+z(j+1),(root==='marine-terminal'?'Marine':'Air')+' terminal bay '+i+' '+['circulation','public area','support area'][j],'IfcSpace',[box(a,b,y0,y1,h0,h0+Math.min(4,h1-h0))],C.ground,undefined,'','Bay '+i);}
 }
 return out;
}
