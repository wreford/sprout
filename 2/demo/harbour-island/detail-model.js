// Synthetic model detail for the fictional Harbour Island. Geometry is illustrative, not IFC design/engineering.
// Macro elements keep their original coordinates, cost, carbon and schedule. Child records are component-level
// decomposition only: no cost/carbon allocation and no second quantity takeoff. Geometry uses local site metres.
const PROJECT='harbour-island', prem=id=>'hi-'+id, dec=x=>Math.round(x*1000)/1000;
const span=(a,b,i,n)=>[dec(a+(b-a)*i/n),dec(a+(b-a)*(i+1)/n)];
const box=(x0,x1,y0,y1,z0,z1)=>[x0,x1,y0,y1,z0,z1].map(dec);
const beam=(from,to,size)=>({from:from.map(dec),to:to.map(dec),size});
const bounds=shapes=>[0,1,2,3,4,5].map(k=>dec((k%2?Math.max:Math.min)(...shapes.map(s=>Array.isArray(s)?s[k]:(k%2?Math.max:Math.min)(s.from[k>>1],s.to[k>>1])+(k%2?1:-1)*s.size/2))));
const tag=(n,len=2)=>String(n).padStart(len,'0');
const P={concrete:'#aeb7bd',steel:'#627d91',glass:'#63a3c7',core:'#b0b5b8',road:'#414b56',pipe:'#698b9b',equipment:'#799990',solar:'#1d3046',stone:'#91897e',ground:'#baae91',lighting:'#ecce74',joint:'#435c6b'};
export function expandModel(db){
 const out={'model-elements':[],components:[]},parents=new Map((db['model-elements']||[]).filter(r=>r.project===PROJECT&&!r.detailOf).map(r=>[r.id,r])),comps=new Map((db.components||[]).filter(r=>r.project===PROJECT&&!r.detailOf).map(r=>[r.name,r])),acts=new Map((db.activities||[]).filter(r=>r.project===PROJECT).map(r=>[r.id,r])),seenE=new Set((db['model-elements']||[]).map(r=>r.id)),seenC=new Set((db.components||[]).map(r=>r.id));
 function add(parent,slug,label,cls,shapes,colour,activity,mode='replace'){
   const p=parents.get(prem(parent)),pc=p&&comps.get(p.element);if(!p||!pc)return;
   const a=acts.get(activity||pc.activity);if(!a)throw Error('No activity for '+parent+' '+slug+' '+activity);
   const id=p.id+'--d-'+slug,cid=pc.id+'--d-'+slug,part=pc.part+' · '+label,name=part+'<1>',group=pc.part;
   const shared={project:PROJECT,detailGroup:group,detailMode:mode,detailBasis:'Illustrative decomposition of '+pc.part+'; quantities, cost and carbon retained only on the macro component'};
   if(!seenE.has(id)){out['model-elements'].push({id,model:p.model,element:name,colour,box:bounds(shapes),shapes,ifc:cls,detailOf:p.id,component:cid,...shared});seenE.add(id);}
   if(!seenC.has(cid)){out.components.push({id:cid,name,part,ifc:cls,wbs:a.wbs,activity:a.id,detailOf:pc.id,modelElement:id,maintainer:pc.maintainer,service:'Illustrative detail; maintenance basis not yet specified',...shared});seenC.add(cid);}
 }
 // Tower structure: sample individual slabs at four-storey intervals, true floor numbers, plus cores,
 // podium columns, façade panels and roof/crown plant. Deck examples are not a complete floor inventory.
 const towers=[['t1',72],['t2',60],['t3',48],['t4',80],['t5',36]];
 for(const [t,n] of towers){
  const parent='tower-'+t,p=parents.get(prem(parent));if(!p)continue;
  const [pod,shaft,crown]=p.shapes,top=crown[5],height=top-3,act='activity-hi-'+t+'-structure',finish=t==='t1'?'activity-hi-t1-cladding':'activity-hi-'+t+'-finish';
  const cx=(shaft[0]+shaft[1])/2,cy=(shaft[2]+shaft[3])/2;
  for(let l=1;l<=n;l+=4){
   const z=dec(3+(l-1)*height/n),s=z<pod[5]?pod:z<crown[4]?shaft:crown;
   add(parent,'slab-l'+tag(l),'Level '+l+' representative floor slab','IfcSlab',[box(s[0]+.8,s[1]-.8,s[2]+.8,s[3]-.8,z,z+.35)],P.concrete,act);
  }
  for(let i=0;i<3;i++){const [z0,z1]=span(3,top-.5,i,3);add(parent,'core-'+tag(i+1),'Lift and stair core zone '+(i+1),'IfcWall',[box(cx-5,cx+5,cy-4,cy+4,z0,z1)],P.core,act);}
  for(const [k,x,y] of [['nw',pod[0]+3,pod[3]-3],['ne',pod[1]-3,pod[3]-3],['sw',pod[0]+3,pod[2]+3],['se',pod[1]-3,pod[2]+3]]){
   add(parent,'podium-column-'+k,'Podium column '+k.toUpperCase(),'IfcColumn',[box(x-1,x+1,y-1,y+1,3,28)],P.steel,act);
   // Illustrative single elevation strip in each of three height bands, not an opaque building shell.
   for(let i=0;i<3;i++){const [z0,z1]=span(28,shaft[5],i,3),x0=k.endsWith('w')?shaft[0]:shaft[1]-1.2,y0=k.startsWith('n')?shaft[3]-1.2:shaft[2];
    add(parent,'facade-'+k+'-'+tag(i+1),'Curtain-wall '+k.toUpperCase()+' sample zone '+(i+1),'IfcCurtainWall',[box(x0,x0+1.2,y0,y0+1.2,z0,z1)],P.glass,finish);
   }
  }
  add(parent,'crown-plant','Crown plant enclosure','IfcBuildingElementProxy',[box(crown[0]+2,crown[1]-2,crown[2]+2,crown[3]-2,crown[4],crown[5]-.4)],P.equipment,act);
 }
 // The 18 immersed tube sections run along local north (Y), matching the published shoreward alignment.
 for(let i=0;i<18;i++){
  const [y0,y1]=span(300,1700,i,18);
  add('tunnel-tube','tube-'+tag(i+1),'Immersed tube '+tag(i+1)+' shell','IfcCivilElement',[
   box(-15,15,y0,y1,-28,-27),box(-15,15,y0,y1,-19,-18),box(-15,-14,y0,y1,-27,-19),box(14,15,y0,y1,-27,-19)],P.concrete);
  if(i<17)add('tunnel-tube','joint-'+tag(i+1),'Tube joint '+tag(i+1)+' interface','IfcBuildingElementPart',[
   box(-15,15,y1-.15,y1+.15,-28,-27),box(-15,15,y1-.15,y1+.15,-19,-18),box(-15,-14,y1-.15,y1+.15,-27,-19),box(14,15,y1-.15,y1+.15,-27,-19)],P.joint);
 }
 for(let i=0;i<6;i++){const [y0,y1]=span(150,300,i,6),z0=-3-(y0-150)*20/150,z1=-3-(y1-150)*20/150;
  add('tunnel-tube','ramp-'+tag(i+1),'Island approach ramp deck '+(i+1),'IfcSlab',[beam([0,y0,z0],[0,y1,z1],10)],P.road,'activity-hi-tunnel-ramp');
 }
 for(let i=0;i<5;i++){const [y0,y1]=span(150,300,i,5);for(const [side,x0,x1] of [['west',-20,-15],['east',15,20]])add('tunnel-portal',side+'-wall-'+tag(i+1),side+' retaining wall pour '+(i+1),'IfcWall',[box(x0,x1,y0,y1,-26,4)],P.concrete);}
 add('tunnel-portal','headwall','Portal headwall and roof','IfcSlab',[box(-20,20,250,300,1,4)],P.concrete);
 // Island bulk fill is a retained background representation; detail roads and settlement zones are overlays.
 for(let i=0;i<9;i++){const [x0,x1]=span(-360,360,i,9);add('island-fill','settlement-cell-'+tag(i+1),'Fill survey cell '+(i+1),'IfcGeographicElement',[box(x0+1,x1-1,-220,-180,3,3.12)],P.ground,'activity-hi-reclaim-fill','overlay');}
 for(let i=0;i<8;i++){const [x0,x1]=span(-320,180,i,8);add('island-fill','south-access-'+tag(i+1),'Illustrative south access corridor segment '+(i+1),'IfcGeographicElement',[box(x0,x1,-160,-148,3,3.2)],P.road,'activity-hi-reclaim-fill','overlay');}
 for(const [side,x0,x1,y0,y1,n] of [['north',-360,360,294,300,8],['south',-360,360,-300,-294,8],['east',444,450,-230,230,6],['west',-450,-444,-230,230,6]])for(let i=0;i<n;i++){
  const x=side==='north'||side==='south'?span(x0,x1,i,n):[x0,x1],y=side==='east'||side==='west'?span(y0,y1,i,n):[y0,y1];
  add('seawall',side+'-reach-'+tag(i+1),side+' seawall reach '+(i+1),'IfcWall',[box(...x,...y,-10,5)],P.stone);
 }
 // Wastewater: six tanks, membranes and plant rooms, distinct schedule links.
 for(const [i,x] of [-374,-352].entries())for(const [j,y] of [-120,-95,-70].entries()){
  const n=1+i*3+j;add('wastewater-plant','tank-'+tag(n),['Inlet equalization','Aeration train A','Aeration train B','Clarifier A','Clarifier B','Treated-water storage'][n-1],'IfcTank',[box(x,x+20,y,y+20,3,11)],P.equipment);
  add('wastewater-plant','membrane-zone-'+tag(n),'Membrane equipment zone '+n,'IfcBuildingElementProxy',[box(x+4,x+16,y+4,y+16,11,12.4)],P.steel,'activity-hi-wwtp-membranes');
 }
 for(const [slug,title,b] of [['headworks','Headworks building',[-440,-382,-120,-75,3,18]],['dewatering','Dewatering building',[-440,-382,-75,-50,3,18]],['electrical','Electrical and control room',[-440,-410,-40,10,3,13]],['service','Maintenance and chemical room',[-410,-395,-40,10,3,13]]])add('wastewater-plant',slug,title,'IfcBuilding',[b],P.concrete,slug==='electrical'?'activity-hi-wwtp-electrical':undefined);
 for(let i=0;i<9;i++){const [x0,x1]=span(-430,-1330,i,9),z=x=>-2+(x+430)*10/900;add('outfall','pipe-'+tag(i+1),'Outfall pipe reach '+(i+1),'IfcPipeSegment',[beam([x0,-100,z(x0)],[x1,-100,z(x1)],2)],P.pipe);}
 // Gas corridor diagram is conceptual civil routing only; its existing macro activity and allowances remain the source.
 const gas=parents.get('hi-gas-main');if(gas)for(const [i,s] of gas.shapes.entries())for(let k=0;k<(i===0?12:3);k++){
  const n=i===0?12:3,a=s.from.map((v,j)=>v+(s.to[j]-v)*k/n),b=s.from.map((v,j)=>v+(s.to[j]-v)*(k+1)/n);add('gas-main','reach-'+(i+1)+'-'+tag(k+1),'Utility corridor reach '+(i+1)+'.'+(k+1),'IfcPipeSegment',[beam(a,b,s.size)],'#d0ae49');
 }
 for(let i=0;i<4;i++){const [x0,x1]=span(-380,-320,i,4);add('energy-centre','plant-bay-'+tag(i+1),['Heat pump bay','Chiller bay','Pump distribution bay','Electrical bay'][i],'IfcBuilding',[box(x0,x1,120,180,3,21)],P.concrete);}
 for(const [j,x] of [-372,-362].entries())add('energy-centre','stack-'+(j+1),'Energy centre stack '+(j+1),'IfcBuildingElementProxy',[box(x,x+6,166,172,21,48)],P.steel);
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){const [x0,x1]=span(200,420,j,3);add('solar-field','row-'+tag(i+1)+'-bank-'+tag(j+1),'PV row '+(i+1)+' bank '+(j+1),'IfcSolarDevice',[box(x0,x1,-260+i*18,-250+i*18,3,4.2)],P.solar);}
 // Marine structure: separate deck bays, piles and fender positions, not parent-box overlap tests.
 for(const [side,y0,y1] of [['south',10,28],['north',72,90]])for(let i=0;i<8;i++){
  const [x0,x1]=span(450,650,i,8),xc=(x0+x1)/2,yc=(y0+y1)/2;
  add('ferry-piers',side+'-deck-'+tag(i+1),side+' deck bay '+(i+1),'IfcSlab',[box(x0,x1,y0,y1,1.8,3)],P.concrete);
  add('ferry-piers',side+'-pilecap-'+tag(i+1),side+' pile bent '+(i+1),'IfcPile',[box(xc-1,xc+1,yc-6,yc-4,-10,1.8),box(xc-1,xc+1,yc+4,yc+6,-10,1.8)],P.steel);
  if(i%2===0)add('ferry-piers',side+'-fender-'+tag(i+1),side+' fender position '+(i+1),'IfcBuildingElementProxy',[box(xc-2,xc+2,y0-.8,y0,0,3)],P.joint,'activity-hi-pier-fenders');
 }
 for(let i=0;i<10;i++){const [y0,y1]=span(-100,220,i,10);add('breakwater','reach-'+tag(i+1),'Armour rock reach '+(i+1),'IfcCivilElement',[box(660,700,y0,y1,-10,5)],P.stone);}
 for(let i=0;i<5;i++){const [y0,y1]=span(20,80,i,5);add('marine-terminal','bay-'+tag(i+1),['Arrival concourse','Ticketing and hall','Passenger waiting','Baggage and service','Operations and boarding'][i],'IfcBuilding',[box(380,450,y0,y1,3,18)],P.concrete);}
 // Airfield: reclaimed formation remains a surface; pavement stations and lighting are inspectable details.
 for(let i=0;i<13;i++){const [x0,x1]=span(-700,600,i,13);add('airfield-fill','formation-'+tag(i+1),'Airfield formation zone '+(i+1),'IfcSlab',[box(x0,x1,310,420,-10,2)],P.ground);}
 for(let i=0;i<12;i++){const [x0,x1]=span(-620,580,i,12);add('runway','pavement-'+tag(i+1),'Runway pavement station '+(i+1),'IfcSlab',[box(x0,x1,342,388,2,2.3)],P.road);
   for(const [side,y] of [['south',341.3],['north',388.7]])add('runway','edge-light-'+side+'-'+tag(i+1),side+' runway edge-light sample '+(i+1),'IfcLightFixture',[box(x0+49.8,x0+50.2,y-.2,y+.2,2.3,2.7)],P.lighting,'activity-hi-airfield-lighting');}
 for(let i=0;i<5;i++){const [x0,x1]=span(-100,0,i,5);add('air-terminal','terminal-bay-'+tag(i+1),['Departures entrance','Check-in','Screening','Waiting lounge','Service / arrivals'][i],'IfcBuilding',[box(x0,x1,395,420,2,14)],P.concrete);}
 for(const [slug,sh] of [['deck',box(250,290,250,290,3,3.8)],['marking-1',box(263,265,260,280,3.8,3.85)],['marking-2',box(275,277,260,280,3.8,3.85)],['marking-3',box(265,275,269,271,3.8,3.85)]])add('helipad',slug,slug==='deck'?'Helipad landing deck':'Helipad painted H '+slug.slice(-1),'IfcSlab',[sh],slug==='deck'?P.road:'#e5e7e5');
 return out;
}
