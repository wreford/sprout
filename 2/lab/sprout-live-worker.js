import {runSource} from './sprout-live-runtime.js';
self.addEventListener('message',async ({data})=>{
 const {revision,source}=data;
 try{const result=await runSource(source);postMessage({revision,...result})}
 catch(e){postMessage({revision,error:e.message||String(e),line:e.line||null})}
});
