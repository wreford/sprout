import {createEngine} from './engine.js?v=60-roads-between-cities-20261228';
import {validateRules,MAX_SOURCE} from './mods.js?v=60-roads-between-cities-20261228';
self.onmessage=async function({data}){
 try{
  if(typeof data.source!=='string'||new TextEncoder().encode(data.source).length>MAX_SOURCE)throw Error('Source too large.');
  const engine=await createEngine(data.source);
  const results=validateRules(engine,data.source);
  if(data.word){const value=engine.run(data.word,data.input);self.postMessage({ok:true,results,value})}
  else self.postMessage({ok:true,results});
 }catch(e){self.postMessage({ok:false,error:String(e.message||e)})}
};
