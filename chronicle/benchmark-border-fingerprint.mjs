import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
const [base,after]=process.argv.slice(2),load=(r,f)=>import(pathToFileURL(r+'/chronicle/'+f).href+'?v=99-harvest');
const G=await load(base,'game-model.js'),B=await load(after,'game-model.js'),{createEngine}=await load(base,'engine.js'),{watchStart,watchStep}=await load(base,'watch-model.js');
const E=await createEngine(readFileSync(base+'/chronicle/game.sp','utf8')),start=watchStart(E,824201,{scenario:{id:'random',size:'huge',rivals:12,pace:'marathon',victory:'sandbox',pantheonStrength:1,cityStateDensity:'dense',cityStateStrength:1}});
let s=start.state;for(let i=0;i<30;i++)s=watchStep(E,s,start.map,'balanced').state;
const views=s.rivals.map((_,i)=>{const p=G.rivalPerspective(s,i);return {...p,cities:structuredClone(p.cities)}});
const prepare=(i)=>{const p=views[i%views.length];if(p.cities.length)p.cities[0].pop=1+Math.floor(i/views.length)%12;return p};
for(let i=0;i<500;i++){const p=prepare(i),a=G.owners(p),b=B.owners(p);if(a.some((x,j)=>x!==b[j]))throw Error('Mismatch '+i)}
console.log('Exact 500 map comparisons from actual turn '+s.turn);
const run=(M)=>{let sum=0;const start=performance.now(),cpu=process.cpuUsage();for(let i=0;i<3000;i++){const own=M.owners(prepare(i));sum+=own[(i*31)%own.length]}const q=process.cpuUsage(cpu);return {wall:performance.now()-start,cpu:(q.user+q.system)/1000,sum}};
for(let i=0;i<3;i++){const order=i%2?[B,G]:[G,B];for(const M of order)console.log(M===G?'base':'new',JSON.stringify(run(M)))}
