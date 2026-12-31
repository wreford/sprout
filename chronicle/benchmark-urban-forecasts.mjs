// Paired benchmark of the actual eight-turn economic forecast, not a simulated
// stand-in. Run from a checkout: node benchmark-urban-forecasts.mjs
// --baseline /path/to/previous/chronicle --rounds 5
// Previous and current source execute in one process, alternating order after
// warm-up. Exact whole forecast SHA-256 equality is mandatory before timing.
import {performance} from 'node:perf_hooks';
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import assert from 'node:assert/strict';
import {modernSettings} from './benchmark-huge.mjs';
const here=dirname(fileURLToPath(import.meta.url));
const {values}=parseArgs({options:{baseline:{type:'string'},rounds:{type:'string',default:'5'},seed:{type:'string',default:'824201'}}});
const rounds=Number(values.rounds),seed=Number(values.seed);
if(!Number.isInteger(rounds)||rounds<1||!Number.isInteger(seed)||seed<0)throw Error('Use a positive whole number of rounds and a nonnegative whole seed.');
const sha=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function modules(root){
 const load=name=>import(pathToFileURL(resolve(root,name)).href+'?v=99-harvest');
 const G=await load('game-model.js'),{createEngine}=await load('engine.js'),{watchStart}=await load('watch-model.js');
 return {G,watchStart,engine:await createEngine(readFileSync(resolve(root,'game.sp'),'utf8'))};
}
const cur=await modules(here),initial=cur.watchStart(cur.engine,seed,{scenario:modernSettings(1,'sandbox',cur.G.MORE_WORLDS)}).state;
const fixture=cur.G.clone(initial),hero=fixture.units.find(u=>u.type==='traveler'),geo=cur.G.geometryOf(fixture);
fixture.explored=[...new Set([...fixture.explored,...geo.around(hero.tile,16)])].sort((a,b)=>a-b);
const variants=[...(values.baseline?[{name:'baseline',...await modules(resolve(values.baseline))}]:[]),{name:'current',...cur}];
for(const v of variants){
 const {G,engine}=v,s=G.freeze(G.clone(fixture)),map=G.campaignMap(s);
 const states=[s,...s.rivals.map((r,i)=>G.freeze(G.clone(G.rivalPerspective(s,i))))];
 const tasks=states.flatMap(state=>{const c=state.cities[0],legal=Object.keys(G.PROJECTS).filter(k=>G.PROJECTS[k].type==='building'&&G.availableProject(state,c,k,map)).slice(0,3);return [{state,orders:[]},...legal.map(project=>({state,orders:[{type:'project',project,city:c.id}]}))]});
 v.tasks=tasks.length;
 v.run=()=>{
  const t=performance.now(),cpu=process.cpuUsage();let previous=null,cache=null;const hashes=[];
  for(const task of tasks){if(previous!==task.state){previous=task.state;cache=new Map()}hashes.push(sha(G.forecastDevelopment(engine,task.state,map,task.orders,8,cache)))}
  const usage=process.cpuUsage(cpu);return {wallMs:performance.now()-t,cpuMs:(usage.user+usage.system)/1000,hashes};
 };
}
// Warm both caches; verify before reporting any gains.
const expected=variants[0].run().hashes;
for(const v of variants){assert.deepEqual(v.run().hashes,expected);v.rows=[]}
for(let i=0;i<rounds;i++)for(const v of i%2?[...variants].reverse():variants){const r=v.run();assert.deepEqual(r.hashes,expected);v.rows.push({wallMs:Math.round(r.wallMs),cpuMs:Math.round(r.cpuMs)})}
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
console.log(JSON.stringify({seed,hexes:geo.n,rivals:fixture.rivals.length,known:fixture.explored.length,rounds,forecastHash:sha(expected),exactForecasts:expected.length,variants:variants.map(v=>({name:v.name,tasks:v.tasks,medianWallMs:median(v.rows.map(r=>r.wallMs)),medianCpuMs:median(v.rows.map(r=>r.cpuMs)),rows:v.rows}))},null,2));
