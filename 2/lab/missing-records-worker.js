import {analyse,sources} from './missing-records-model.js';
let analysis=null,epoch=0;
self.onmessage=({data:m})=>{try{
 if(m.op==='analyse'){epoch=m.epoch;analysis=analyse(m.db,m.project);const {root,unmapped,serial,map,totals}=analysis;postMessage({op:'analysis',epoch,root,unmapped,nodes:serial,map,totals})}
 else if(m.op==='sources'&&analysis&&m.epoch===epoch)postMessage({op:'sources',epoch,request:m.request,...sources(analysis,m.id,m.metric,{offset:m.offset,limit:m.limit})});
}catch(e){postMessage({op:'error',epoch,request:m.request,message:String(e.message||e)})}};
