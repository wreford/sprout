import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createEngine} from './engine.js';
import {watchStart,watchStep} from './watch-model.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),times=[],outcomes=[];
for(let run=0;run<4;run++){
 const e=await createEngine(src),start=performance.now(),results=[];
 for(const [seed,focus] of [[824201,'military'],[824199,'balanced'],[825190,'science'],[826181,'expansion']]){
  let {state:s,map}=watchStart(e,seed,{scenario:{id:'industry',rivals:1,region:'andes',victory:'sandbox'}});
  for(let i=0;i<30&&!s.victory;i++)s=watchStep(e,s,map,focus).state;
  results.push({seed,focus,turn:s.turn,hash:createHash('sha256').update(JSON.stringify(s)).digest('hex'),cities:s.cities.length,rivalCities:s.rivals[0].cities.length});
 }
 times.push(performance.now()-start);outcomes.push({results,calls:e.stats.calls});
}
console.log(JSON.stringify({times,median:times.slice(1).sort((a,b)=>a-b)[1],outcomes},null,2))
