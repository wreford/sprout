import {createEngine} from './engine.js?v=99-harvest';
import {watchStart,watchStep} from './watch-model.js?v=99-harvest';
let engine=null,state=null,map=null,busy=false;
self.onmessage=async({data})=>{
 if(busy)return;busy=true;
 try{
  if(data.type==='start'){
   if(!engine){const r=await fetch('./game.sp?v=99-harvest');if(!r.ok)throw Error('Unable to load game rules');engine=await createEngine(await r.text())}
   const start=watchStart(engine,data.seed,{story:data.story===true,scenario:data.scenario||null});state=start.state;map=start.map;self.postMessage({type:'frame',state,events:start.events,motions:[],rivalMotions:[],battles:[],initial:true})
  }else if(data.type==='step'&&state){
   const next=watchStep(engine,state,map,data.focus,{encounters:data.encounters===true,adaptive:true,scienceRoute:true});state=next.state;self.postMessage({type:'frame',...next})
  }
 }catch(error){self.postMessage({type:'error',message:error.message})}finally{busy=false}
};
