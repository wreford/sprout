import {measureField} from './performance.js';
self.onmessage=async()=>{try{self.postMessage({result:await measureField()})}catch(e){self.postMessage({error:e.message})}};
