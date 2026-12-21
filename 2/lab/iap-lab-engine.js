import {seedRows} from '../demo/demo.js';
import {calculate,HOLDING} from '../apps/site-path-engine.js';
import {PROJECT,DATE} from './iap-lab-model.js';
let source;
export function fixture(){if(!source){source={};for(const [kind,id,r] of seedRows(null,{detail:false}))if(['projects','activities',...HOLDING].includes(kind)&&(r.project===PROJECT||!r.project))(source[kind]??=[]).push(r)}return source}
export async function solve(records=fixture().activities){return calculate({...fixture(),activities:records},PROJECT,DATE)}
if(typeof WorkerGlobalScope==='function'&&self instanceof WorkerGlobalScope){self.onmessage=async({data})=>{try{const records=data.records||fixture().activities,plan=await solve(records);self.postMessage({id:data.id,plan,...(!data.records?{records}:{} )})}catch(e){self.postMessage({id:data.id,error:e.message})}}}
