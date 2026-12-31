// Original Atlas miniature with only two free locks flexed in 24 lossless
// frames. One tiny isolated raster is redrawn at 10Hz, never the main map.
// Drawing exact source cells avoids subpixel whole-body shimmer from sliding
// a large CSS sprite sheet at fractional phone/zoom coordinates.
export const HAIR_FRAMES=24,HAIR_COLUMNS=6,HAIR_ROWS=4,HAIR_PERIOD=2400,HAIR_TICK=HAIR_PERIOD/HAIR_FRAMES;
export const HAIR_ART=Object.freeze({
 15:{file:'atlas-wind-base-v211.webp',size:192},62:{file:'atlas-wind-hat-v211.webp',size:256},
 63:{file:'atlas-wind-coat-v211.webp',size:256},64:{file:'atlas-wind-hat-coat-v211.webp',size:256}
});
export function hairWindCell(i,size){const f=((Math.floor(i)%HAIR_FRAMES)+HAIR_FRAMES)%HAIR_FRAMES;return {x:(f%HAIR_COLUMNS)*size,y:Math.floor(f/HAIR_COLUMNS)*size,size}}
const none=()=>({begin(){},show(){return false},finish(){},pause(){}});
export function createAtlasHairLayer(canvas,schedule,{reduced,app,dialog}={}){
 const doc=canvas?.ownerDocument,win=doc?.defaultView;
 if(!doc?.createElement||!canvas.insertAdjacentElement||!win?.setInterval||!win?.clearInterval)return none();
 let marionette=null,paint=null,img=null,asset=null,ready=false,used=false,timer=null,frame=0,raster=0;
 const blocked=()=>doc.hidden||reduced?.matches||app?.inert||app?.dataset?.screen&&app.dataset.screen!=='orders'||dialog?.open;
 function pause(){if(timer!==null){win.clearInterval(timer);timer=null}if(marionette)marionette.dataset.running='false'}
 function reset(){pause();if(marionette)marionette.style.visibility='hidden'}
 function create(){
  marionette=doc.createElement('canvas');marionette.className='map-atlas-hair';marionette.setAttribute('aria-hidden','true');marionette.tabIndex=-1;
  Object.assign(marionette.style,{position:'absolute',pointerEvents:'none',visibility:'hidden',contain:'layout paint style'});
  paint=marionette.getContext('2d');if(!paint){marionette=null;return false}
  canvas.insertAdjacentElement('afterend',marionette);return true
 }
 function draw(){
  if(!ready||!raster||!paint)return false;
  const q=hairWindCell(frame,asset.size);paint.clearRect(0,0,raster,raster);paint.drawImage(img,q.x,q.y,q.size,q.size,0,0,raster,raster);
  marionette.dataset.frame=String(frame);return true
 }
 function start(){
  if(timer!==null)return;
  marionette.dataset.running='true';timer=win.setInterval(()=>{if(blocked()||!used){pause();return}frame=(frame+1)%HAIR_FRAMES;draw()},HAIR_TICK);
 }
 function begin(){used=false}
 function show(n,left,top,side,density=1){
  const next=HAIR_ART[n];
  if(!next||blocked()||!Number.isFinite(side)||side<38||side>180)return false;
  if(!marionette&&!create())return false;
  if(next!==asset){
   reset();asset=next;ready=false;frame=0;
   const load=doc.createElement('img');img=load;
   load.onload=()=>{if(img!==load)return;ready=load.naturalWidth===next.size*HAIR_COLUMNS&&load.naturalHeight===next.size*HAIR_ROWS;if(ready)schedule()};
   load.onerror=()=>{if(img===load){ready=false;reset()}};
   load.src='./art/'+next.file;marionette.dataset.art=load.src;
  }
  if(!ready)return false;
  const pixels=Math.max(1,Math.round(side*Math.max(1,Math.min(3,density||1))));
  const resized=raster!==pixels||marionette.width!==pixels||marionette.height!==pixels;
  if(resized){raster=pixels;marionette.width=marionette.height=pixels}
  if(resized||marionette.style.visibility!=='visible')if(!draw())return false;
  Object.assign(marionette.style,{left:left+'px',top:top+'px',width:side+'px',height:side+'px',visibility:'visible'});
  used=true;start();return true
 }
 // A normal draw either paints the original map figure or this independent
 // exact sprite. Dialogs pause in place, never leave a missing body.
 function finish(){if(!used)reset()}
 doc.addEventListener?.('visibilitychange',()=>{if(blocked())pause()});
 reduced?.addEventListener?.('change',()=>{if(blocked())pause()});
 const Observer=win.MutationObserver;
 if(Observer&&app)new Observer(()=>{if(blocked())pause()}).observe(app,{attributes:true,attributeFilter:['data-screen','inert']});
 if(Observer&&dialog)new Observer(()=>{if(blocked())pause()}).observe(dialog,{attributes:true,attributeFilter:['open']});
 return {begin,show,finish,pause}
}
