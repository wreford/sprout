// Reproducible first-fifty-turn Watch audit using the normal game reducer and
// policy. Not a balance surrogate; count actual events and tech unlocks.
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {watchStart,watchStep} from './watch-model.js';
import {turnHeadline} from './headline.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const modern=process.argv.includes('--new'),args=process.argv.slice(2).filter(x=>x!=='--new'),sizes=args.length?args:['compact','large'];
for(const size of sizes){
 const start=watchStart(E,824201,{scenario:{id:'random',size,pace:'marathon',...(modern?{openingPace:1}:{}),rivals:3,victory:'sandbox',difficulty:'normal'}});let s=start.state;
 const detail=[],counts={},meaningful=new Set(['chapter','research','opening-find','dimension','capture','war','city-state','civic','resource-accord','settle','wonder','rival','battle']);
 let gap=0,maxGap=0,quiet=0,crowded=0,total=0,techs=[],headlines={};
 for(let i=0;i<50&&!s.victory;i++){
  const old=s,result=watchStep(E,s,start.map,'balanced',{encounters:true});s=result.state;
  const names=result.events.map(x=>x.kind);for(const n of names)counts[n]=(counts[n]||0)+1;
  const added=s.techs.filter(k=>!old.techs.includes(k));
  const unlocks=Object.keys(G.PROJECTS).filter(k=>s.cities.some(c=>G.availableProject(s,c,k,start.map))&&!old.cities.some(c=>G.availableProject(old,c,k,start.map)));
  if(added.length)techs.push({turn:s.turn,techs:added,unlocks});
  const progress=added.length||names.some(n=>meaningful.has(n))||s.cities.length>old.cities.length;
  if(progress){gap=0}else{gap++;quiet++;maxGap=Math.max(gap,maxGap)}
  if(names.length>=4)crowded++;total+=names.length;
  const h=turnHeadline(old,s);headlines[h.kind]=(headlines[h.kind]||0)+1;
  detail.push({turn:s.turn,events:names,techs:added,headline:h.kind,units:s.units.length,cities:s.cities.length,science:s.science,research:s.research,finds:G.pendingFinds(s).length});
 }
 console.log(JSON.stringify({size,turn:s.turn,techCount:s.techs.length,techs,quiet,maxGap,crowded,total,counts,headlines,detail}));
}
