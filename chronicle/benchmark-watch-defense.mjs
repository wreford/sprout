// Reproduce the opening defense comparison using the actual Watch reducer,
// identical worlds and settings. The optional switch isolates this policy.
// Each trial starts anew; no prior save or external data is used.
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart,watchStep} from './watch-model.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const modern=process.argv.includes('--modern'),args=process.argv.slice(2).filter(x=>x!=='--modern');
const seeds=args.length?args.map(Number):[824201,824202,824203,824204,824205,824206,824207,824208,901132,901133,901134,901135];
if(seeds.some(x=>!Number.isSafeInteger(x)))throw Error('Seeds must be safe integers.');
const base={id:'random',size:'compact',pace:'marathon',openingPace:1,rivals:3,victory:'sandbox',difficulty:'normal'};
const scenario=modern?{...G.scenarioSettings(base,G.REGIONS.map(r=>r.key)),culture:true,tacticalRules:2}:base;
const results=[];
for(const seed of seeds)for(const defense of [false,true]){
 const {state,map}=watchStart(E,seed,{scenario});
 let s=state,losses=0,battles=0;
 for(let i=0;i<65&&!s.victory;i++){
  const old=s,q=watchStep(E,s,map,'balanced',{encounters:true,adaptive:true,scienceRoute:true,defense});s=q.state;
  losses+=old.cities.filter(c=>!s.cities.some(x=>x.id===c.id)).length;battles+=q.battles.length;
 }
 const row={seed,defense,turn:s.turn,ending:s.victory||'65-turn horizon',cities:s.cities.length,losses,discoveries:s.techs.length,worlds:s.expeditions?.length||0,battles,gold:s.gold,hash:E.hash(s)};
 results.push(row);console.log(JSON.stringify(row));
}
const summarize=defense=>{const rows=results.filter(x=>x.defense===defense);return {survived:rows.filter(x=>x.ending==='65-turn horizon').length,defeats:rows.filter(x=>x.ending.startsWith('Defeat')).length,losses:rows.reduce((n,x)=>n+x.losses,0),cities:rows.reduce((n,x)=>n+x.cities,0),discoveries:rows.reduce((n,x)=>n+x.discoveries,0)}};
console.log(JSON.stringify({trials:seeds.length,horizon:65,modern,without:summarize(false),with:summarize(true)}));
