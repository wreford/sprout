// Reproduce one complete-or-capped Watch campaign with actual Sprout policy.
// Example: node benchmark-science-watch.mjs 825190 new
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import {watchStart,watchStep} from './watch-model.js';
import * as G from './game-model.js';
const seed=Number(process.argv[2]),mode=process.argv[3];
if(!Number.isSafeInteger(seed)||seed<0||!['old','new'].includes(mode))throw Error('Use: node benchmark-science-watch.mjs SEED old|new');
const variant=mode==='new',E=await createEngine(readFileSync(new URL('./game.sp',import.meta.url),'utf8'));
const config={id:'random',size:'compact',rivals:2,pace:'standard',culture:true,openingPace:1,tacticalRules:2,turnLimit:80};
let {state:s,map}=watchStart(E,seed,{scenario:config}),played=0;
const traces=[],t=performance.now();
while(!s.victory&&played<80){
 traces.push({turn:s.turn,cities:s.cities.length,science:s.science,gold:s.gold,techs:s.techs,projects:s.cities.map(c=>[c.project,c.production]),wonders:s.cities.flatMap(c=>c.buildings).filter(k=>G.PROJECTS[k]?.type==='megaproject')});
 s=watchStep(E,s,map,'science',{encounters:true,adaptive:true,scienceRoute:variant}).state;played++
}
console.log(JSON.stringify({seed,variant,turn:s.turn,played,victory:s.victory||'In progress',completed:!!s.victory,stopReason:s.victory?'campaign-ended':'turn-limit',ending:G.endingFacts(s),techs:s.techs.length,cities:s.cities.length,hash:E.hash(s),elapsedMs:Math.round(performance.now()-t),traces}))
