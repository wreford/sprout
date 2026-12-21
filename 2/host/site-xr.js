import { spatialModel,scenePoint,scaleLabel } from './site-xr-model.js';
const text=(tag,s,c)=>{const n=document.createElement(tag);if(s)n.textContent=s;if(c)n.className=c;return n};
const button=(s,fn)=>{const b=text('button',s,'v-button');b.type='button';b.onclick=fn;return b};
const capability=async mode=>{try{return !!(await navigator.xr?.isSessionSupported(mode))}catch{return false}};
const quickLook=()=>{try{return document.createElement('a').relList.supports('ar')}catch{return false}};
const count=m=>`${m.items.length.toLocaleString()} stored ${m.items.length===1?'element':'elements'}`;
let current,three,layout;
export function mountXR(el){
  const b=button('AR / VR',()=>open(el._n,b));b.setAttribute('aria-haspopup','dialog');el.append(b);
}
async function geometry(n,selected){
  const {query}=await import('./store.js');
  const inScope=selected?"id=?3":"coalesce(data->>'detailOf','')=?3";
  const where=`kind='model-elements' and data->>'model'=?1 and coalesce(nullif(data->>'project',''),?2)=?2`;
  const modelSite=(await query("select id from records where kind='model-sites' and coalesce(data->>'model',id)=?1 and data->>'project'=?2 limit 1",[n.model,n.project]))[0];
  if(!modelSite)return null;
  const records=await query(`select id,data->>'element' element,data->>'colour' colour,data->>'shapes' shapes from records
    where ${where} and ${inScope} order by pos,id`,[n.model,n.project,selected?n.chosen:n.detail||'']);
  return spatialModel(records.map(r=>({...r,shapes:JSON.parse(r.shapes||'[]')})));
}
function open(n,from){
  if(current?.open)current.close();
  const d=text('dialog',null,'site-xr'),head=text('header'),title=text('h2','AR / VR'),name=text('div'),close=button('Close',()=>d.close());
  let session=null,generation=0,asset=null,blobURL=null,ready=false,disposed=false;
  const support={ar:false,vr:false,apple:quickLook()};
  title.id='site-xr-title';name.append(text('p','SITE / SPATIAL VIEW','sx-kicker'),title);
  head.append(name,close);
  const explain=text('p','Explore stored geometry, not the dated build sequence. Placement is local to your device, not tied to physical site coordinates. Do not use it for locating, clearance or field decisions.','sx-explain');
  const options=text('div',null,'sx-options'),s=text('select'),scale=text('select'),l1=text('label','Geometry'),l2=text('label','Scale');
  const opt=(s,v)=>Object.assign(text('option',s),{value:v});
  s.append(opt(n?.detail?'Current model detail':'Project overview','view'));
  if(n?.chosen)s.append(opt('Selected component','selected'));
  s.value=n?.isolate&&n?.chosen?'selected':'view';
  scale.append(opt('Tabletop','table'),opt('True scale (1:1)','true'));
  l1.append(s);l2.append(scale);options.append(l1,l2);
  const note=text('p','Checking device support…','sx-status'), info=text('p',null,'sx-status');note.setAttribute('role','status');info.setAttribute('aria-live','polite');
  const controls=text('div',null,'sx-actions'),ar=button('Place in AR',()=>launch('ar')),vr=button('Enter VR',()=>launch('vr')),ap=text('a','Open in Apple AR Quick Look','v-button'),
    file=text('a','Download USDZ','v-button'),back=button('Back to SITE model',()=>d.close());
  ap.rel='ar';ap.append(text('img'));ap.querySelector('img').alt='';
  const stop=button('Exit immersive view',()=>session?.end().catch(()=>{}));stop.hidden=true;
  const overlay=text('div',null,'sx-overlay'), guidance=text('span',null,'sx-guidance');overlay.append(stop,guidance);
  controls.append(ar,vr,ap,file,back);
  d.setAttribute('aria-labelledby',title.id);d.append(head,explain,options,note,info,controls,overlay);
  document.body.append(d); current=d;d.showModal();
  const clearBlob=()=>{if(blobURL){const old=blobURL;setTimeout(()=>URL.revokeObjectURL(old),60000);blobURL=null}ap.removeAttribute('href');file.removeAttribute('href')};
  d.addEventListener('close',()=>{disposed=true;generation++;clearBlob();session?.end().catch(()=>{});d.remove();if(current===d)current=null;if(from?.isConnected)from.focus()},{once:true});
  const update=()=>{
    ar.hidden=!support.ar;vr.hidden=!support.vr;ap.hidden=!(support.apple&&blobURL);
    file.hidden=!blobURL;ar.disabled=vr.disabled=!asset||!ready||!!session;
  };
  function saySupport(){
    const platforms=[support.ar?'WebXR AR':'',support.vr?'WebXR VR':'',support.apple?'Apple AR Quick Look':''].filter(Boolean);
    note.textContent=platforms.length?`Available here: ${platforms.join(' · ')}. Nothing starts without choosing a mode.`:
      'Immersive AR/VR isn’t available in this browser. Use the SITE model, or take the USDZ file to an Apple AR device.';
  }
  async function prepareGeometry(){
    const mine=++generation;asset=null;clearBlob();update();info.textContent='Reading SITE geometry…';
    try{
      if(!n?.project||!n?.model)throw new Error('No selected project model.');
      const data=await geometry(n,s.value==='selected');
      if(disposed||generation!==mine)return;
      if(!data){info.textContent='No stored shapes for this selection. Choose another SITE component or level.';return}
      asset=data; info.textContent=`${count(data)} · ${scaleLabel(data,scale.value)}`;update();
      layout??=import('../../parametricIDE/usdz.js');
      const {toUSDA,usdz}=await layout;
      if(disposed||generation!==mine)return;
      const factor=scale.value==='true'?1:data.tableScale;
      blobURL=URL.createObjectURL(usdz([{name:'site.usda',data:toUSDA(data.items,(_,p)=>p.map(x=>x*factor))}]));
      ap.href=blobURL+'#allowsContentScaling=0';file.href=blobURL;file.download=`site-${scale.value==='true'?'1-to-1':'tabletop'}.usdz`;update();
    }catch(e){if(!disposed&&generation===mine)info.textContent=e.message||'SITE geometry could not be prepared.'}
  }
  // Keep the mode control disabled until geometry and Three are ready. The
  // actual request must remain synchronous with the next user click.
  Promise.all([capability('immersive-ar'),capability('immersive-vr')]).then(async([a,v])=>{
    if(disposed)return;support.ar=a;support.vr=v;saySupport();update();
    if(a||v){
      try{three??=import('../../parametricIDE/vendor/three.min.js');await three;ready=true;update()}
      catch{support.ar=support.vr=false;saySupport();update()}
    }
  });
  s.onchange=scale.onchange=prepareGeometry;
  update();prepareGeometry();
  function launch(mode){
    if(!asset||!ready||session||ar.disabled||!(mode==='ar'?support.ar:support.vr))return;
    const rx=mode==='ar';
    let ask;try{
      ask=navigator.xr.requestSession(rx?'immersive-ar':'immersive-vr',rx?
        {requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:overlay}}:
        {optionalFeatures:['local-floor']});
    }catch(e){info.textContent='Immersive view could not start. '+e.message;return}
    ar.disabled=vr.disabled=true;
    const model=asset,factor=scale.value==='true'?1:model.tableScale;
    ask.then(async x=>{
      if(disposed){await x.end();return}
      session=x;stop.hidden=false;s.disabled=scale.disabled=true;
      const T=await three;
      try{
        await runXR(T,session,mode,model,factor,overlay, message=>{info.textContent=message;guidance.textContent=message});
      }catch(e){try{await x.end()}catch{}throw e
      }finally{
        session=null;stop.hidden=true;s.disabled=scale.disabled=false;
        guidance.textContent='';
        if(!disposed){update();info.textContent=`${count(model)} · ${scaleLabel(model,scale.value)}`}
      }
    }).catch(e=>{if(!disposed){update();info.textContent='Immersive view could not start. '+(e.message||'Try again or return to SITE.')}});
  }
}
async function runXR(T,session,mode,model,factor,overlay,say){
  const ar=mode==='ar', canvas=document.createElement('canvas'), gl=canvas.getContext('webgl2',{xrCompatible:true,alpha:ar,antialias:true});
  if(!gl){await session.end();throw new Error('This device could not start a compatible graphics session.')}
  const render=new T.WebGLRenderer({canvas,context:gl,alpha:ar,antialias:true}), scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.03,Math.min(12000,Math.max(180,Math.max(...model.size)*factor*4)));
  const dispose=[], group=new T.Group();scene.add(group);
  scene.add(new T.HemisphereLight(0xffffff,0x526678,2));
  const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(3,6,4);scene.add(sun);
  for(const it of model.items){
    const g=new T.BufferGeometry(), p=[];
    for(let i=0;i<it.mesh.pos.length;i+=3)p.push(...scenePoint(model,it.mesh.pos.slice(i,i+3),factor));
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(it.mesh.tri);g.computeVertexNormals();
    const m=new T.MeshStandardMaterial({color:new T.Color().setRGB(...it.colour,T.SRGBColorSpace),roughness:.75,flatShading:true});group.add(new T.Mesh(g,m));
    dispose.push(g,m);
  }
  let hit,click,space,reticle,ending=false;
  const finish=()=>{if(ending)return;ending=true;render.setAnimationLoop(null);hit?.cancel();if(click)session.removeEventListener('select',click);overlay.removeEventListener('beforexrselect',block);for(const d of dispose)d.dispose();render.dispose();canvas.remove()};
  const finished=new Promise(resolve=>session.addEventListener('end',()=>{finish();resolve()},{once:true}));
  const block=e=>{if(e.target.closest('button'))e.preventDefault()};
  overlay.addEventListener('beforexrselect',block);
  try{
    render.xr.enabled=true;
    if(ar){
      render.xr.setReferenceSpaceType('local');space=await session.requestReferenceSpace('local');
      hit=await session.requestHitTestSource({space:await session.requestReferenceSpace('viewer')});
      const g=new T.RingGeometry(.07,.095,34).rotateX(-Math.PI/2),m=new T.MeshBasicMaterial({color:0x6cf7df,side:T.DoubleSide});
      reticle=new T.Mesh(g,m);reticle.visible=false;reticle.matrixAutoUpdate=false;scene.add(reticle);dispose.push(g,m);
      group.visible=false;
      click=()=>{if(!reticle.visible)return;group.position.setFromMatrixPosition(reticle.matrix);group.visible=true;say('Placed. Tap another tracked surface to move the unregistered model.')};
      session.addEventListener('select',click);say('Point at a floor or table until the ring appears. Tap to place the model.');
    }else{
      let floor=true;
      try{await session.requestReferenceSpace('local-floor');render.xr.setReferenceSpaceType('local-floor')}catch{floor=false;render.xr.setReferenceSpaceType('local')}
      const tabletop=factor<1;
      group.position.set(0,(floor?0:-1.6)+(tabletop ? .72 : 0),-(model.size[2]*factor/2+1.7));
      scene.background=new T.Color(0x263d4d);
      const g=new T.GridHelper(Math.max(5,Math.max(...model.size)*factor*1.3),20,0x91b2c2,0x577183);
      g.position.copy(group.position);scene.add(g);dispose.push(g.geometry,g.material);
    }
    await render.xr.setSession(session);
    render.setAnimationLoop((_,frame)=>{
      if(reticle){const pose=frame?.getHitTestResults(hit)?.[0]?.getPose(render.xr.getReferenceSpace()||space);reticle.visible=!!pose;if(pose)reticle.matrix.fromArray(pose.transform.matrix)}
      render.render(scene,camera);
    });
    await finished;
  }catch(e){try{await session.end()}catch{}finish();throw e}
}
