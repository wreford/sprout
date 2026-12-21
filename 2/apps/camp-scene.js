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
 let r;try{r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})}catch{return createSoftwareCampScene(host,onSelect,onReport,{pinRadius,pinHeight})}r.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.25:1.8));r.outputColorSpace=T.SRGBColorSpace;
 const canvas=r.domElement;canvas.setAttribute('aria-label','Interactive Boreal Ridge 3D model');canvas.tabIndex=0;host.replaceChildren(canvas);
 const scene=new T.Scene();scene.background=new T.Color('#b7c8cc');const cam=new T.PerspectiveCamera(40,1,.1,20000),ctl=new OrbitControls(cam,canvas);ctl.enableDamping=false;ctl.maxPolarAngle=Math.PI/2-.04;ctl.minDistance=1.8;ctl.maxDistance=12000;ctl.zoomSpeed=1.15;ctl.panSpeed=.7;ctl.screenSpacePanning=false;
 scene.add(new T.HemisphereLight(0xf7fcff,0x82846e,2));const sun=new T.DirectionalLight(0xfff4dd,1.7);sun.position.set(-500,850,240);scene.add(sun);
 const group=new T.Group(),backdrop=new T.Group();scene.add(group,backdrop);
 const boxGeo=new T.BoxGeometry(1,1,1),dummy=new T.Object3D(),colour=new T.Color(),mats=Object.fromEntries(Object.entries(style).map(([k,s])=>[k,new T.MeshLambertMaterial({color:0xffffff,...s})]));
 let mesh=[],pins=[],outline=null,frame=0,model=null,alive=true,key='',fitted=false,down=null,dragged=false;
 const render=()=>{if(frame||!alive)return;frame=requestAnimationFrame(()=>{frame=0;if(!alive||!host.clientWidth||!host.clientHeight)return;
  const w=host.clientWidth,h=host.clientHeight,ratio=r.getPixelRatio();if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  r.render(scene,cam);host.dataset.drawCalls=String(r.info.render.calls);host.dataset.rendered='true';
 })};
 ctl.addEventListener('change',render);const resize=new ResizeObserver(render);resize.observe(host);
 const remove=(g,m)=>{g.remove(m);if(m.geometry!==boxGeo)m.geometry?.dispose();if(m.userData.disposeMaterial)m.material?.dispose()};
 const clearMeshes=()=>{for(const m of mesh){group.remove(m);m.dispose?.()}mesh=[];for(const p of pins)remove(group,p);pins=[]};
 let outlineKey='';const setOutline=b=>{const next=b?b.join(','):'';if(next===outlineKey)return;outlineKey=next;if(outline)remove(group,outline);outline=null;if(!b)return;
  const g=new T.BoxGeometry(Math.max(.04,b[1]-b[0]),Math.max(.04,b[5]-b[4]),Math.max(.04,b[3]-b[2])),edge=new T.EdgesGeometry(g);g.dispose();outline=new T.LineSegments(edge,new T.LineBasicMaterial({color:0xffd56b,depthTest:false,transparent:true,opacity:.95}));outline.userData.disposeMaterial=true;outline.position.copy(target(b));outline.renderOrder=9;group.add(outline);
 };
 const terrain=(box,surface)=>{if(backdrop.children.length||!box)return;
  if(surface?.terrain?.positions?.length){const m=surface.terrain,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(m.colors,3));g.setIndex(m.indices);g.computeVertexNormals();backdrop.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
   if(surface.water?.positions?.length){const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(surface.water.positions,3));wg.setIndex(surface.water.indices);wg.computeVertexNormals();backdrop.add(new T.Mesh(wg,new T.MeshLambertMaterial({color:0x4089af,transparent:true,opacity:.85,side:T.DoubleSide})));}return;}
const dx=box[1]-box[0],dy=box[3]-box[2],s=Math.max(dx,dy,100)*1.32,center=target([box[0],box[1],box[2],box[3],0,0]);
  const plane=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshLambertMaterial({color:'#a8b7a2'}));plane.rotation.x=-Math.PI/2;plane.position.copy(center);plane.position.y=-.14;backdrop.add(plane);
  const grid=new T.GridHelper(s,Math.min(72,Math.max(10,Math.round(s/30))),0x738e84,0xa4b1a3);grid.position.copy(center);grid.position.y=-.08;backdrop.add(grid);
 };
 const fit=(box,keepAngle=true)=>{if(!box)return;const c=target(box),dx=box[1]-box[0],dy=box[3]-box[2],dz=box[5]-box[4],radius=Math.max(2,Math.hypot(dx,dy,dz)/2),aspect=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight)),fov=T.MathUtils.degToRad(cam.fov/2),angle=Math.min(fov,Math.atan(Math.tan(fov)*aspect)),dist=radius/Math.sin(angle)*1.13;
  const angleVec=keepAngle&&fitted?cam.position.clone().sub(ctl.target).normalize():new T.Vector3(.77,.86,1.08).normalize();
  ctl.target.copy(c);cam.position.copy(c.clone().addScaledVector(angleVec,dist));cam.near=Math.max(.03,dist/15000);cam.far=Math.max(20000,dist*6);cam.updateProjectionMatrix();ctl.update();fitted=true;render();
 };
 const orthoFit=()=>fit(model&&extent(model.rects));
 const zoom=f=>{const v=cam.position.clone().sub(ctl.target).multiplyScalar(f);if(v.length()<ctl.minDistance||v.length()>ctl.maxDistance)return;cam.position.copy(ctl.target.clone().add(v));ctl.update();render()};
 function set({data,reportPins=[],boundary,surface,reset=false,buildKey,selectedBox,fitBox}){
  model=data;
  const nextKey=buildKey??data.rects;if(key!==nextKey){key=nextKey;clearMeshes();for(const [state,material] of Object.entries(mats)){
    const rows=data.rects.filter(q=>q.state===state);if(!rows.length)continue;
    const bat=new T.InstancedMesh(boxGeo,material,rows.length);bat.userData.rows=rows;bat.renderOrder=state==='ghost'?1:state==='staged'?2:0;
    rows.forEach((q,i)=>{const b=q.box;dummy.position.copy(target(b));dummy.scale.set(Math.max(.02,b[1]-b[0]),Math.max(.02,b[5]-b[4]),Math.max(.02,b[3]-b[2]));dummy.updateMatrix();bat.setMatrixAt(i,dummy.matrix);colour.set(q.colour||'#a4b8b9');bat.setColorAt(i,colour)});bat.instanceMatrix.needsUpdate=true;if(bat.instanceColor)bat.instanceColor.needsUpdate=true;bat.computeBoundingSphere();group.add(bat);mesh.push(bat);
   }
   // Only located canonical observations. A synthetic observation retains its
   // own report ID; clicking a marker opens PULSE, not a fake photo popup.
   for(const p of reportPins){if(!p.point)continue;const pin=new T.Mesh(new T.SphereGeometry(pinRadius,10,8),new T.MeshBasicMaterial({color:0xf57b3f,depthTest:false}));pin.userData.report=p.id;pin.userData.disposeMaterial=true;pin.position.copy(V(p.point[0],p.point[1],Number.isFinite(p.elevation)?p.elevation:pinHeight));pin.renderOrder=8;group.add(pin);pins.push(pin)}
   terrain(boundary||extent(data.rects),surface);host.dataset.instances=String(data.rects.length);host.dataset.pins=String(pins.length);host.dataset.selectionIds=String(data.rootCount||0);
  }
  setOutline(selectedBox===undefined?data.selectedBox:selectedBox);if(reset||!fitted)fit(fitBox||extent(data.rects),false);render();
 }
 const hits=e=>{const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),cam);const point=ray.intersectObjects(pins,false)[0];if(point)return {report:point.object.userData.report};const hit=ray.intersectObjects(mesh,false),solid=hit.find(h=>h.object.userData.rows[h.instanceId]?.state!=='ghost')||hit[0];return solid?solid.object.userData.rows[solid.instanceId]:null};
 let pointers=new Set();
 canvas.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size===1){down=[e.clientX,e.clientY];dragged=false}else dragged=true});
 canvas.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)dragged=true});
 canvas.addEventListener('pointerup',e=>{const single=pointers.size===1;pointers.delete(e.pointerId);if(single&&down&&!dragged&&e.button===0){const q=hits(e);if(q?.report)onReport(q.report);else if(q?.id)onSelect(q.id,q.source)}if(!pointers.size)down=null});
 for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{pointers.delete(e.pointerId);if(!pointers.size)down=null});
 canvas.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')zoom(.8);else if(e.key==='-')zoom(1.25);else if(e.key==='Home')orthoFit();else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){const off=cam.position.clone().sub(ctl.target),s=new T.Spherical().setFromVector3(off);if(e.key==='ArrowLeft')s.theta-=.12;if(e.key==='ArrowRight')s.theta+=.12;if(e.key==='ArrowUp')s.phi=Math.max(.08,s.phi-.10);if(e.key==='ArrowDown')s.phi=Math.min(Math.PI/2-.04,s.phi+.10);cam.position.copy(ctl.target.clone().add(new T.Vector3().setFromSpherical(s)));ctl.update();render()}else return;e.preventDefault()});
 const dispose=()=>{alive=false;cancelAnimationFrame(frame);resize.disconnect();ctl.dispose();clearMeshes();setOutline(null);boxGeo.dispose();Object.values(mats).forEach(m=>m.dispose());backdrop.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});r.dispose();canvas.remove()};
 return {set,fit,zoom,render,dispose,debug:()=>({position:cam.position.toArray(),target:ctl.target.toArray()})};
}
