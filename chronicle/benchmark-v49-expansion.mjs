import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import {watchStart,watchStep} from './watch-model.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),e=await createEngine(src);
const start=performance.now(),result=[];
for(const [seed,focus] of [[824201,'military'],[824199,'balanced'],[825190,'science'],[826181,'expansion']]){
 let {state:s,map}=watchStart(e,seed,{scenario:{id:'industry',rivals:1,region:'andes',victory:'sandbox'}});let settled=[];
 for(let i=0;i<30&&!s.victory;i++){const n=watchStep(e,s,map,focus).state;if(n.cities.length>s.cities.length)settled.push(n.turn);s=n}
 result.push({seed,focus,turn:s.turn,cities:s.cities.length,rivalCities:s.rivals[0].cities.length,techs:s.techs.length,score:s.score,settled,settlers:s.units.filter(u=>u.type==='settler').length});
}
console.log(JSON.stringify({ms:performance.now()-start,result,stats:e.stats},null,2))
