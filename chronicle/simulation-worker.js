import {simulateBatch} from './simulation.js?v=99-harvest'
self.onmessage=async({data})=>{
 try{const res=await fetch(new URL('./game.sp?v=99-harvest',import.meta.url));if(!res.ok)throw Error('Could not load default game rules');const source=await res.text()
   const result=await simulateBatch(source,{...data,onProgress:p=>self.postMessage({type:'progress',...p}),onTurnProgress:p=>self.postMessage({type:'turn-progress',...p})});self.postMessage({type:'done',result})
 }catch(error){self.postMessage({type:'error',message:error.message})}
}
