// One gentle compositor translation for the already-painted map. No sensor
// permissions, camera-coordinate updates, timers per frame or canvas repaint.
export const IDLE_CAMERA_DELAY=2000,IDLE_CAMERA_PERIOD=20000;
const NO_CAMERA={refresh(){},activity(){}};
export function createMapIdleCamera(canvas,{app,dialog,reduced,blocked=()=>false}={}){
 const frame=canvas?.parentElement,doc=canvas?.ownerDocument,win=doc?.defaultView;
 if(!frame?.classList?.contains('map-frame')||!doc?.createElement||!win)return NO_CAMERA;
 const scene=doc.createElement('div');if(typeof scene.animate!=='function')return NO_CAMERA;
 // Canvas and subsequent water/fog siblings share the same transform.
 // The frame's overflow stays fixed, as does its yield legend and all HUD.
 scene.className='map-scene';frame.insertBefore(scene,canvas);scene.append(canvas);
 const animation=scene.animate([
  {transform:'translate3d(0px,0px,0px)'},{transform:'translate3d(2px,-1.5px,0px)'},
  {transform:'translate3d(-2px,1.5px,0px)'},{transform:'translate3d(0px,0px,0px)'}
 ],{duration:IDLE_CAMERA_PERIOD,iterations:Infinity,easing:'ease-in-out'});
 animation.id='map-idle-camera';animation.pause();animation.currentTime=0;
 const pointers=new Set();let timer=0,unfocused=false;
 const eligible=()=>!doc.hidden&&!unfocused&&!reduced?.matches&&!app?.inert&&(!app?.dataset.screen||app.dataset.screen==='orders')&&app?.dataset.moving!=='true'&&app?.dataset.cameraBusy!=='true'&&!dialog?.open&&!pointers.size&&!blocked();
 function pause(){
  if(animation.playState==='paused'&&!animation.pending)return;
  // Freeze the current offset rather than snapping the content beneath the
  // finger. The existing rect-subtraction hit reader is thus still exact.
  const time=animation.currentTime;animation.pause();if(time!==null)animation.currentTime=time
 }
 function cancelWait(){if(timer){win.clearTimeout(timer);timer=0}}
 function refresh(){
  if(!eligible()){
   cancelWait();pause();if(reduced?.matches)animation.currentTime=0;
   return
  }
  if(!timer&&animation.playState!=='running')timer=win.setTimeout(()=>{timer=0;if(eligible())animation.play()},IDLE_CAMERA_DELAY)
 }
 function activity(){cancelWait();pause();refresh()}
 // Capture before the map's own pointer handler computes local coordinates.
 doc.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);activity()},{capture:true,passive:true});
 const end=e=>{pointers.delete(e.pointerId);activity()};
 doc.addEventListener('pointerup',end,{capture:true,passive:true});doc.addEventListener('pointercancel',end,{capture:true,passive:true});
 doc.addEventListener('wheel',activity,{capture:true,passive:true});doc.addEventListener('keydown',activity,{capture:true,passive:true});
 win.addEventListener('blur',()=>{unfocused=true;pointers.clear();refresh()});win.addEventListener('focus',()=>{unfocused=false;activity()});
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pointers.clear();refresh()});
 reduced?.addEventListener?.('change',refresh);
 if(win.MutationObserver){const observer=new win.MutationObserver(refresh);if(app)observer.observe(app,{attributes:true,attributeFilter:['data-screen','data-moving','data-camera-busy','inert']});if(dialog)observer.observe(dialog,{attributes:true,attributeFilter:['open']})}
 refresh();return {refresh,activity}
}
