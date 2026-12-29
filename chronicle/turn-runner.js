// The page's side of turn-worker.js. `run` promises the finished turn, or null
// when the worker cannot give one, and the page then plays that turn itself.
export function turnRunner(open,patience=20000){
 let worker=null,serial=0,waiting=null,broken=false;
 function finish(out){const w=waiting;if(!w)return;waiting=null;clearTimeout(w.timer);w.done(out)}
 function drop(){const w=worker;worker=null;try{w?.terminate()}catch{}}
 function stop(){broken=true;drop();finish(null)}
 function ready(){
  if(broken)return false;if(worker)return true;
  try{
   const mine=worker=open();
   mine.onmessage=({data})=>{if(mine!==worker||!waiting||data.id!==waiting.id)return;finish(data.fault===undefined?data.out:null)};
   mine.onerror=e=>{e?.preventDefault?.();if(mine===worker)stop()};mine.onmessageerror=()=>{if(mine===worker)stop()};return true
  }catch{stop();return false}
 }
 return {
  // Loads the rules ahead of the first turn.
  warm(source,baseSource=source){if(ready())try{worker.postMessage({id:0,source,baseSource})}catch{stop()}},
  run(job){
   if(waiting||!ready())return Promise.resolve(null);
   return new Promise(done=>{const id=++serial;waiting={id,done,timer:setTimeout(stop,patience)};try{worker.postMessage({...job,id})}catch{stop()}})
  },
  // The turn is no longer wanted. A fresh worker takes the next one.
  cancel(){if(!waiting)return;drop();finish(null)},
  get busy(){return !!waiting},get broken(){return broken}
 }
}
