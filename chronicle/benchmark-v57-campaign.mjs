// A single matched scenario comparison, not an overall balance or speed claim.
// Run this file with an optional path to a different Chrono checkout.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('.',import.meta.url)
const {createEngine}=await import(new URL('engine.js',root)),{watchStart,watchStep}=await import(new URL('watch-model.js',root)),G=await import(new URL('game-model.js',root));
const E=await createEngine(readFileSync(new URL('game.sp',root),'utf8'));
const a=watchStart(E,825190,{scenario:{id:'industry',region:'mekong',rivals:1,difficulty:'easy',victory:'sandbox'},story:true});
let s=a.state,firstTimber=null;const chapters=[];
for(let i=0;i<43&&!s.victory;i++){
 const q=watchStep(E,s,a.map,'industry');s=q.state;
 if(firstTimber===null&&Object.entries(s.improvements).some(([k,v])=>v==='timber'&&G.owners(s)[k]===0))firstTimber={turn:s.turn,cityCount:s.cities.length};
 for(const ev of q.events)if(ev.kind==='chapter'&&!chapters.some(x=>x.chapter===ev.chapter))chapters.push({turn:s.turn,chapter:ev.chapter});
}
const own=G.owners(s),counts={};let worked=0,remote=0;
for(const [k,v] of Object.entries(s.improvements))if(own[Number(k)]===0){counts[v]=(counts[v]||0)+1;if(s.cities.some(c=>G.distance(c.tile,Number(k))<=1))worked++;else if(!a.map[k].resource)remote++;}
console.log(JSON.stringify({turn:s.turn,cities:s.cities.length,techs:s.techs.length,counts,worked,remoteNonResource:remote,firstTimber,chapters,science:s.science,score:s.score},null,2))
