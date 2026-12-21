import {neutralHex} from '../host/model-palette.js';
import {modelMarkers} from '../host/model-markers.js';
import {campContext} from './model-context.js';
import {createSoftwareCampScene} from './camp-scene-software.js';
// Real interactive WebGL view over canonical Boreal model parts. All geometry
// is batched by display state, every instance maps to its exact visible
// selection and leaf source IDs. Render on demand, no endless animation loop.
import * as T from '../../parametricIDE/vendor/three.min.js';
import {OrbitControls} from '../../engine/vendor/three/OrbitControls.js';
const V=(x,y,z)=>new T.Vector3(x,z,-y);
const target=b=>V((b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2);
const extent=rs=>rs.length?[0,1,2,3,4,5].map(i=>(i%2?Math.max:Math.min)(...rs.map(r=>r.box[i]))):null;
const style={solid:{opacity:1},ghost:{opacity:.10,transparent:true,depthWrite:false},scheduled:{opacity:.55,transparent:true,depthWrite:false},staged:{opacity:.95}};
export function createCampScene(host,onSelect,onReport,{pinRadius=4,pinHeight=16}={}){
 let r;try{r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})}catch{return createSoftwareCampScene(host,onSelect,onReport,{pinRadius,pinHeight})}r.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:2));r.outputColorSpace=T.SRGBColorSpace;
 const canvas=r.domElement;canvas.setAttribute('aria-label','Interactive Boreal Ridge 3D model');canvas.tabIndex=0;host.replaceChildren(canvas);const markers=modelMarkers(host,{onSelect:onReport});
 const scene=new T.Scene();scene.background=new T.Color('#e7eae8');const cam=new T.PerspectiveCamera(40,1,.1,20000),ctl=new OrbitControls(cam,canvas);ctl.enableDamping=false;ctl.maxPolarAngle=Math.PI/2-.04;ctl.minDistance=1.8;ctl.maxDistance=12000;ctl.zoomSpeed=1.15;ctl.panSpeed=.7;ctl.screenSpacePanning=false;
 scene.add(new T.HemisphereLight(0xf6f8fa,0x8b9287,.95));const sun=new T.DirectionalLight(0xfff7ec,1.55);sun.position.set(-500,850,240);scene.add(sun);
 const group=new T.Group(),backdrop=new T.Group();scene.add(group,backdrop);
 const bands=new T.DataTexture(new Uint8Array([98,149,191,224,255]),5,1,T.RedFormat);bands.minFilter=bands.magFilter=T.NearestFilter;bands.needsUpdate=true;const boxGeo=new T.BoxGeometry(1,1,1),dummy=new T.Object3D(),colour=new T.Color(),mats=Object.fromEntries(Object.entries(style).map(([k,s])=>[k,new T.MeshToonMaterial({color:0xffffff,gradientMap:bands,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,...s})]));
 const edgeMaterial=new T.LineBasicMaterial({color:0x333536,transparent:true,opacity:.84,depthWrite:false});let edges=null;
 let mesh=[],pins=[],outline=null,frame=0,model=null,alive=true,key='',fitted=false,down=null,dragged=false;
 const render=()=>{if(frame||!alive)return;frame=requestAnimationFrame(()=>{frame=0;if(!alive||!host.clientWidth||!host.clientHeight)return;
  const w=host.clientWidth,h=host.clientHeight,ratio=r.getPixelRatio();if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  r.render(scene,cam);markers.update(pins.map(p=>{const q=V(p.point[0],p.point[1],Number.isFinite(p.elevation)?p.elevation:pinHeight).project(cam);return {...p,x:(q.x+1)*w/2,y:(1-q.y)*h/2,visible:q.z>=-1&&q.z<=1}}),w,h);host.dataset.drawCalls=String(r.info.render.calls);host.dataset.rendered='true';
 })};
 ctl.addEventListener('change',render);const resize=new ResizeObserver(render);resize.observe(host);
 const remove=(g,m)=>{g.remove(m);if(m.geometry!==boxGeo)m.geometry?.dispose();if(m.userData.disposeMaterial)m.material?.dispose()};
 const clearMeshes=()=>{for(const m of mesh){group.remove(m);m.dispose?.()}mesh=[];if(edges){remove(group,edges);edges=null}pins=[]};
 let outlineKey='';const setOutline=b=>{const next=b?b.join(','):'';if(next===outlineKey)return;outlineKey=next;if(outline)remove(group,outline);outline=null;if(!b)return;
  const g=new T.BoxGeometry(Math.max(.04,b[1]-b[0]),Math.max(.04,b[5]-b[4]),Math.max(.04,b[3]-b[2])),edge=new T.EdgesGeometry(g);g.dispose();outline=new T.LineSegments(edge,new T.LineBasicMaterial({color:0xffd56b,depthTest:false,transparent:true,opacity:.95}));outline.userData.disposeMaterial=true;outline.position.copy(target(b));outline.renderOrder=9;group.add(outline);
 };
 const contextMesh=m=>{if(!m?.positions?.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(m.colors,3));g.setIndex(m.indices);g.computeVertexNormals();const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));mesh.userData.context=true;backdrop.add(mesh);host.dataset.contextTrees=String(m.trees?.length||0)};
 const terrain=(box,surface)=>{if(backdrop.children.length||!box)return;
  if(surface?.terrain?.positions?.length){const m=surface.terrain,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(m.colors,3));g.setIndex(m.indices);g.computeVertexNormals();backdrop.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
   if(surface.water?.positions?.length){const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(surface.water.positions,3));wg.setIndex(surface.water.indices);wg.computeVertexNormals();backdrop.add(new T.Mesh(wg,new T.MeshLambertMaterial({color:0x668b9b,side:T.DoubleSide})));}contextMesh(surface.context);return;}
const dx=box[1]-box[0],dy=box[3]-box[2],s=Math.max(dx,dy,100)*1.32,center=target([box[0],box[1],box[2],box[3],0,0]);
  const plane=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshLambertMaterial({color:'#aeb9a8'}));plane.rotation.x=-Math.PI/2;plane.position.copy(center);plane.position.y=-.14;backdrop.add(plane);
  const pad=new T.Mesh(new T.PlaneGeometry(Math.max(dx+16,10),Math.max(dy+16,10)),new T.MeshLambertMaterial({color:'#c2bbae'}));pad.rotation.x=-Math.PI/2;pad.position.copy(center);pad.position.y=-.10;pad.userData.context=true;backdrop.add(pad);
  contextMesh(campContext(box));
 };
 const fit=(box,keepAngle=true)=>{if(!box)return;const c=target(box),aspect=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight)),tanV=Math.tan(T.MathUtils.degToRad(cam.fov)/2),tanH=tanV*aspect;
  const angleVec=keepAngle&&fitted?cam.position.clone().sub(ctl.target).normalize():new T.Vector3(.77,.86,1.08).normalize(),right=new T.Vector3(0,1,0).cross(angleVec).normalize(),up=angleVec.clone().cross(right).normalize();let dist=1.8;
  for(const x of [box[0],box[1]])for(const y of [box[2],box[3]])for(const z of [box[4],box[5]]){const v=V(x,y,z).sub(c);dist=Math.max(dist,v.dot(angleVec)+1.12*Math.max(Math.abs(v.dot(right))/tanH,Math.abs(v.dot(up))/tanV))}
  ctl.target.copy(c);cam.position.copy(c.clone().addScaledVector(angleVec,dist));cam.near=Math.max(.03,dist/15000);cam.far=Math.max(20000,dist*6);cam.updateProjectionMatrix();ctl.update();fitted=true;render();
 };
 const orthoFit=()=>fit(model&&extent(model.rects));
 const zoom=f=>{const v=cam.position.clone().sub(ctl.target).multiplyScalar(f);if(v.length()<ctl.minDistance||v.length()>ctl.maxDistance)return;cam.position.copy(ctl.target.clone().add(v));ctl.update();render()};
 function set({data,reportPins=[],boundary,surface,reset=false,buildKey,selectedBox,fitBox}){
  model=data;
  const nextKey=buildKey??data.rects;if(key!==nextKey){key=nextKey;clearMeshes();for(const [state,material] of Object.entries(mats)){
    const rows=data.rects.filter(q=>q.state===state);if(!rows.length)continue;
    const bat=new T.InstancedMesh(boxGeo,material,rows.length);bat.userData.rows=rows;bat.renderOrder=state==='ghost'?1:state==='staged'?2:0;
    rows.forEach((q,i)=>{const b=q.box;dummy.position.copy(target(b));dummy.scale.set(Math.max(.02,b[1]-b[0]),Math.max(.02,b[5]-b[4]),Math.max(.02,b[3]-b[2]));dummy.updateMatrix();bat.setMatrixAt(i,dummy.matrix);colour.set(q.state==='scheduled'?'#a88f62':neutralHex(q.colour||'#adb3b6'));bat.setColorAt(i,colour)});bat.instanceMatrix.needsUpdate=true;if(bat.instanceColor)bat.instanceColor.needsUpdate=true;bat.computeBoundingSphere();group.add(bat);mesh.push(bat);
   }
   // Single depth-tested outline batch preserves LOD and draw-call budgets.
   const edgeSource=new T.EdgesGeometry(boxGeo),vertices=edgeSource.attributes.position.array;
   const solids=data.rects.filter(q=>q.state!=='ghost'&&(data.rects.length<=900||!/(--room-\d+|--window-\d+)$/.test(q.source||''))),lineData=new Float32Array(solids.length*vertices.length);let vi=0;
   for(const q of solids){const b=q.box,c=target(b),dx=b[1]-b[0],dy=b[5]-b[4],dz=b[3]-b[2];for(let j=0;j<vertices.length;j+=3){lineData[vi++]=c.x+vertices[j]*dx;lineData[vi++]=c.y+vertices[j+1]*dy;lineData[vi++]=c.z+vertices[j+2]*dz}}
   edgeSource.dispose();if(lineData.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(lineData,3));edges=new T.LineSegments(g,edgeMaterial);group.add(edges)}
   pins=reportPins.filter(p=>p.point&&p.id);
   terrain(boundary||extent(data.rects),surface);host.dataset.instances=String(data.rects.length);host.dataset.pins=String(pins.length);host.dataset.selectionIds=String(data.rootCount||0);
  }
  pins=reportPins.filter(p=>p.point&&p.id);host.dataset.pins=String(pins.length);
  setOutline(selectedBox===undefined?data.selectedBox:selectedBox);if(reset||!fitted)fit(fitBox||extent(data.rects),false);render();
 }
 const hits=e=>{const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),cam);const hit=ray.intersectObjects(mesh,false),solid=hit.find(h=>h.object.userData.rows[h.instanceId]?.state!=='ghost')||hit[0];return solid?solid.object.userData.rows[solid.instanceId]:null};
 let pointers=new Set();
 canvas.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size===1){down=[e.clientX,e.clientY];dragged=false}else dragged=true});
 canvas.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)dragged=true});
 canvas.addEventListener('pointerup',e=>{const single=pointers.size===1;pointers.delete(e.pointerId);if(single&&down&&!dragged&&e.button===0){const q=hits(e);if(q?.report)onReport(q.report);else if(q?.id)onSelect(q.id,q.source)}if(!pointers.size)down=null});
 for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{pointers.delete(e.pointerId);if(!pointers.size)down=null});
 canvas.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')zoom(.8);else if(e.key==='-')zoom(1.25);else if(e.key==='Home')orthoFit();else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){const off=cam.position.clone().sub(ctl.target),s=new T.Spherical().setFromVector3(off);if(e.key==='ArrowLeft')s.theta-=.12;if(e.key==='ArrowRight')s.theta+=.12;if(e.key==='ArrowUp')s.phi=Math.max(.08,s.phi-.10);if(e.key==='ArrowDown')s.phi=Math.min(Math.PI/2-.04,s.phi+.10);cam.position.copy(ctl.target.clone().add(new T.Vector3().setFromSpherical(s)));ctl.update();render()}else return;e.preventDefault()});
 const dispose=()=>{alive=false;cancelAnimationFrame(frame);resize.disconnect();ctl.dispose();markers.dispose();clearMeshes();edgeMaterial.dispose();bands.dispose();setOutline(null);boxGeo.dispose();Object.values(mats).forEach(m=>m.dispose());backdrop.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});r.dispose();canvas.remove()};
 return {set,fit,zoom,render,dispose,debug:()=>({position:cam.position.toArray(),target:ctl.target.toArray()})};
}
