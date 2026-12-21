import {prepare,bestPlay,initial} from './path-hail-mary-engine.js';
let ctx=null,epoch=0;
self.onmessage=async({data:m})=>{try{
 if(m.op==='prepare'){epoch=m.epoch;ctx=await prepare(m.db,m.project,m.today);postMessage({op:'ready',epoch,...initial(ctx)})}
 else if(m.op==='search'&&ctx&&m.epoch===epoch){const result=bestPlay(ctx,{...m.options,onProgress:p=>postMessage({op:'progress',epoch,...p})});postMessage({op:'result',epoch,result})}
}catch(e){postMessage({op:'error',epoch,message:String(e.message||e)})}};
