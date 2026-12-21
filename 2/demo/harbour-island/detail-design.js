// Harbour Island design-study detail, local site metres. This is an illustrated
// fictional design portfolio, NOT vendor/as-built/approved engineering or a takeoff.
// Each family is authored once in dimensionless coordinates. The same controls
// derive the SITE prisms and the editable local Xtrůd Sprout draft (mm, Y up).
// Only leaf groups are added to previously unopened LOD1 branches; macros and
// all pre-existing IDs/geometry are unchanged. CAD source is stored once, on the
// model element, and materialized by Xtrůd only when that leaf is opened.
const P='harbour-island',round=x=>Math.round(x*1000)/1000;
const range=(lo,hi)=>[lo,hi],unit=(a,b,c,d,e,f)=>[a,b,c,d,e,f];
const colours={concrete:'#adb9be',metal:'#607d90',glass:'#689fc0',plant:'#819c98',solar:'#263f63',stone:'#9b9281',surface:'#697884',light:'#e2c77e',utility:'#ad9f71'};
const leaf=(key,name,ifc,material,...layout)=>({key,name,ifc,material,layout});
const sub=(i,n,lo=0,hi=1)=>range(lo+(hi-lo)*i/n,lo+(hi-lo)*(i+1)/n);
const frame=(x0,x1,y0,y1,z0,z1,t=.05)=>[
 unit(x0,x0+t,y0,y1,z0,z1),unit(x1-t,x1,y0,y1,z0,z1),
 unit(x0+t,x1-t,y0,y1,z0,z0+t),unit(x0+t,x1-t,y0,y1,z1-t,z1)
];
const families={
 core:()=>[
  leaf('wall-envelope','Core wall study','IfcWall','concrete',unit(0,.12,0,1,0,1),unit(.88,1,0,1,0,1),unit(.12,.88,0,.12,0,1),unit(.12,.88,.88,1,0,1)),
  leaf('lift-zones','Lift shaft spatial allowances','IfcSpace','metal',unit(.18,.43,.15,.58,0,1),unit(.57,.82,.15,.58,0,1)),
  leaf('circulation','Service and stair spatial allowance','IfcSpace','utility',unit(.18,.82,.63,.85,0,1))
 ],
 facade:()=>[
  leaf('frame','Curtain wall sample support zone','IfcMember','metal',...frame(.04,.96,.04,.96,0,1)),
  leaf('infill','Glazing sample strips','IfcPlate','glass',...Array.from({length:4},(_,i)=>unit(.13,.87,.20,.8,...sub(i,4,.08,.92)))),
  leaf('spandrel','Spandrel and sill sample strips','IfcCovering','concrete',...Array.from({length:3},(_,i)=>unit(.09,.91,.1,.9,(i+1)*.25-.025,(i+1)*.25+.025)))
 ],
 crown:()=>[
  leaf('deck','Crown equipment deck envelope','IfcSlab','concrete',unit(0,1,0,1,0,.12)),
  leaf('plant','Roof mechanical equipment allowances','IfcBuildingElementProxy','plant',unit(.12,.43,.14,.46,.13,.55),unit(.57,.88,.14,.46,.13,.55),unit(.22,.78,.58,.83,.13,.65)),
  leaf('screen','Architectural screen zones','IfcCovering','metal',unit(0,.04,0,1,.12,.90),unit(.96,1,0,1,.12,.90),unit(.04,.96,.96,1,.12,.90))
 ],
 joint:()=>[
  leaf('frame','Joint interface envelope','IfcBuildingElementPart','concrete',unit(0,1,0,1,0,.10),unit(0,1,0,1,.90,1),unit(0,.04,0,1,.10,.90),unit(.96,1,0,1,.10,.90)),
  leaf('inspection','Joint inspection interface markers','IfcBuildingElementProxy','utility',unit(.04,.10,.2,.8,.15,.85),unit(.90,.96,.2,.8,.15,.85))
 ],
 building:()=>[
  leaf('floor-roof','Building floor and roof envelopes','IfcSlab','concrete',unit(0,1,0,1,0,.06),unit(0,1,0,1,.94,1)),
  leaf('envelope','Building perimeter wall study','IfcWall','concrete',unit(0,.035,0,1,.06,.94),unit(.965,1,0,1,.06,.94),unit(.035,.965,.965,1,.06,.94),unit(.035,.32,0,.035,.06,.94),unit(.68,.965,0,.035,.06,.94)),
  leaf('plant-zones','Plant equipment allowances','IfcBuildingElementProxy','plant',unit(.10,.40,.17,.43,.06,.38),unit(.60,.90,.17,.43,.06,.38),unit(.15,.85,.60,.82,.06,.30)),
  leaf('service-zone','Service corridor spatial allowance','IfcSpace','utility',unit(.40,.60,.14,.82,.07,.20))
 ],
 membrane:()=>[
  leaf('skid','Membrane skid support envelope','IfcBuildingElementProxy','metal',unit(.04,.96,.04,.96,0,.18),unit(.10,.15,.10,.90,.18,.82),unit(.85,.90,.10,.90,.18,.82)),
  leaf('modules','Membrane module allowances','IfcBuildingElementProxy','plant',...Array.from({length:4},(_,i)=>{const [a,b]=sub(i,4,.18,.82);return unit(a+.012,b-.012,.16,.84,.22,.70)})),
  leaf('services','Service manifold envelope','IfcPipeSegment','utility',unit(.16,.84,.10,.14,.65,.80),unit(.16,.84,.86,.90,.65,.80))
 ],
 solar:()=>[
  leaf('modules','PV table row envelopes','IfcSolarDevice','solar',...Array.from({length:4},(_,i)=>{const [a,b]=sub(i,4,.02,.98);return unit(a+.008,b-.008,.08,.46,.68,.93)}),...Array.from({length:4},(_,i)=>{const [a,b]=sub(i,4,.02,.98);return unit(a+.008,b-.008,.54,.92,.68,.93)})),
  leaf('racks','Repeated PV table support envelopes','IfcMember','metal',...Array.from({length:4},(_,i)=>{const [a,b]=sub(i,4,.04,.96);return unit(a+.015,b-.015,.15,.19,0,.68)}),...Array.from({length:4},(_,i)=>{const [a,b]=sub(i,4,.04,.96);return unit(a+.015,b-.015,.81,.85,0,.68)})),
  leaf('cable-zone','PV row cable corridor allowance','IfcCableCarrierSegment','utility',unit(.05,.95,.48,.52,.12,.25))
 ],
 deck:()=>[
  leaf('deck-panel','Pier deck panel study','IfcSlab','concrete',...Array.from({length:4},(_,i)=>unit(...sub(i,4),.03,.97,.10,.82))),
  leaf('edge-zone','Pier edge strip study','IfcCovering','metal',unit(0,1,0,.03,.10,1),unit(0,1,.97,1,.10,1)),
  leaf('service-channel','Under-deck service corridor allowance','IfcSpace','utility',unit(.04,.96,.40,.60,0,.10))
 ],
 fender:()=>[
  leaf('face','Fender face interface envelope','IfcBuildingElementProxy','surface',unit(.04,.96,0,.50,.08,.92)),
  leaf('backing','Fender backing zone','IfcBuildingElementPart','metal',unit(.08,.92,.50,1,.12,.88))
 ],
 coastal:()=>[
  leaf('base-zone','Coastal structure base envelope','IfcCivilElement','stone',unit(0,1,0,1,0,.30)),
  leaf('armour-zone','Coastal outer envelope','IfcCivilElement','stone',unit(.03,.97,.03,.97,.30,.78)),
  leaf('crest-zone','Crest finish envelope','IfcSlab','concrete',unit(.12,.88,.12,.88,.78,1))
 ],
 light:()=>[
  leaf('base','Lighting base envelope','IfcBuildingElementProxy','metal',unit(.08,.92,.08,.92,0,.18)),
  leaf('body','Lighting housing envelope','IfcBuildingElementProxy','metal',unit(.24,.76,.24,.76,.18,.65)),
  leaf('lens','Lighting optical head allowance','IfcLightFixture','light',unit(.14,.86,.14,.86,.65,1))
 ]
};
const nameOf=id=>id.split('--d-')[1]||'';
function family(row){
 const root=row.detailOf,key=nameOf(row.id);
 if(/^hi-tower-t[1-5]$/.test(root)){if(key.startsWith('core-'))return 'core';if(key.startsWith('facade-'))return 'facade';if(key==='crown-plant')return 'crown'}
 if(root==='hi-tunnel-tube'&&key.startsWith('joint-'))return 'joint';
 if(root==='hi-wastewater-plant')return key.startsWith('membrane-zone-')?'membrane':/^(headworks|dewatering|electrical|service)$/.test(key)?'building':null;
 if(root==='hi-solar-field'&&key.startsWith('row-'))return 'solar';
 if(root==='hi-ferry-piers'){if(key.includes('-deck-'))return 'deck';if(key.includes('-fender-'))return 'fender'}
 if((root==='hi-seawall'||root==='hi-breakwater')&&key.includes('reach-'))return 'coastal';
 if(root==='hi-runway'&&key.startsWith('edge-light-'))return 'light';
 return null
}
const valid=b=>Array.isArray(b)&&b.length===6&&b.every((v,i)=>Number.isFinite(v)&&(!(i%2)||v>b[i-1]));
const bounds=shapes=>[0,1,2,3,4,5].map(k=>round((k%2?Math.max:Math.min)(...shapes.map(s=>s[k]))));
const nums=b=>[b[1]-b[0],b[3]-b[2],b[5]-b[4]].map(n=>Math.round(n*1000));
const fx=(n,dim)=>n===0?'0':n===1?dim:dim+' * '+Number(n.toFixed(6));
const arg=(n,dim)=>n===0||n===1?fx(n,dim):'('+fx(n,dim)+')';
function source(label,base,leaf,family){
 const [a,b,c]=nums(base),mid=(u,v)=>Number(((u+v)/2).toFixed(6));
 return [
  '-- sprout-2',
  '-- Fictional local CAD design study; parent-relative geometry only. Not an approved design or takeoff.',
  '-- Change east-span, north-span or height and all members in this leaf derive from those parameters.',
  '-- Local origin corresponds to the parent SITE envelope minimum east/north/elevation.',
  'east-span : '+a,'north-span : '+b,'height : '+c,
  'body : part ['+JSON.stringify(label)+', [',
  '  colour : '+JSON.stringify(colours[leaf.material])+',',
  ...leaf.layout.map((s,i)=>{
   const centre=`[${arg(mid(s[0],s[1]),'east-span')}, ${arg(mid(s[2],s[3]),'north-span')}]`;
   // Circular light heads refine the same SITE bounding prism in the CAD study.
   const profile=family==='light'?`circle [((east-span min north-span) * ${Number(((s[1]-s[0])/2).toFixed(6))}), at : ${centre}]`:`rect [${arg(s[1]-s[0],'east-span')}, ${arg(s[3]-s[2],'north-span')}, at : ${centre}]`;
   return `  member-${i+1} : extrude [(${profile}), ${arg(s[5]-s[4],'height')}, on : (top .. [offset := ${arg(s[4],'height')}])]${i===leaf.layout.length-1?'':','}`;
  }),
  ']]'
 ].join('\n')+'\n'
}
export function expandDesign(db){
 const out={'model-elements':[],components:[]},elements=db['model-elements']||[],componentMap=new Map((db.components||[]).map(c=>[c.id,c])),acts=new Map((db.activities||[]).map(a=>[a.id,a])),parents=new Set(elements.map(e=>e.detailOf)),byId=new Map(elements.map(e=>[e.id,e]));
 for(const e of elements){
  if(e.project!==P||!e.detailOf||e.macroOf||parents.has(e.id)||!valid(e.box))continue;
  const f=family(e);if(!f)continue;
  const pc=componentMap.get(e.component),macro=byId.get(e.detailOf),act=acts.get(pc?.activity);if(!pc||!macro||!act||act.project!==P)continue;
  for(const l of families[f]()){
   const shapes=l.layout.map(s=>s.map((x,i)=>round(e.box[i&~1]+(e.box[(i&~1)+1]-e.box[i&~1])*x))).filter(valid);
   if(shapes.length!==l.layout.length)throw Error('Degenerate design study '+e.id+'/'+l.key);
   const id=e.id+'--design-'+l.key,cid=pc.id+'--design-'+l.key,title=pc.part+' · '+l.name,name=title+'<1>';
   const shared={project:P,detailGroup:pc.part,detailMode:'replace',lod:2,detailOf:e.id,macroOf:macro.id,designFamily:f,designStatus:'Concept study · fictional · not approved',detailBasis:'Generated from an existing fictional assembly envelope. No engineered or surveyed geometry, no quantity, cost or carbon allocated; local CAD drafts are not authoritative.',zone:pc.zone||'',level:pc.level||''};
   out['model-elements'].push({id,model:e.model,element:name,ifc:l.ifc,component:cid,colour:colours[l.material],box:bounds(shapes),shapes,cadOrigin:[e.box[0],e.box[2],e.box[4]],cadSource:source(l.name,e.box,l,f),cadRepresentation:f==='light'?'Circular local housing study inside the SITE bounding prism':'Local prismatic CAD study derived from SITE envelope',...shared});
   out.components.push({...shared,id:cid,name,part:title,ifc:l.ifc,detailOf:pc.id,macroOf:pc.detailOf,modelElement:id,wbs:pc.wbs,activity:act.id,maintainer:pc.maintainer,service:'Illustrative design study; maintenance basis not assigned'});
  }
 }
 return out;
}
