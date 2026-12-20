import {sprout} from './lab.js';
let runtime;
export async function runSource(source) {
 if(typeof source!=='string'||source.length>16000)throw Error('This example can hold up to 16,000 characters.');
 const {C,up}=await (runtime??=sprout().catch(e=>{runtime=null;throw e}));
 // No host views, records, save, SQL or networking capabilities are supplied.
 // Everything runs over Sprout's pure library; a new cell is made each run.
 const before=performance.now();
 const value=C.within(1200,()=>{
  const page=C.exec(C.load(source,'lab'),up).cell;
  return C.toJS(C.get(page,'result',up));
 });
 const encoded=JSON.stringify(value);
 if(encoded===undefined||encoded.length>200000)throw Error('Return a small result cell (up to 200 KB).');
 return {value,ms:performance.now()-before};
}
