import {createEngine} from './engine.js?v=60-roads-between-cities-20261228';
import {watchStart,watchStep} from './watch-model.js?v=60-roads-between-cities-20261228';
let engine=null,state=null,map=null,busy=false;
self.onmessage=async({data})=>{
 if(busy)return;busy=true;
 try{
  if(data.type==='start'){
   if(!engine){const r=await fetch('./game.sp?v=60-roads-between-cities-20261228');if(!r.ok)throw Error('Unable to load game rules');engine=await createEngine(await r.text())}
   const start=watchStart(engine,data.seed,{story:data.story===true,scenario:data.scenario||null});state=start.state;map=start.map;self.postMessage({type:'frame',state,events:start.events,motions:[],rivalMotions:[],battles:[],initial:true})
  }else if(data.type==='step'&&state){
   const next=watchStep(engine,state,map,data.focus);state=next.state;self.postMessage({type:'frame',...next})
  }
 }catch(error){self.postMessage({type:'error',message:error.message})}finally{busy=false}
};
