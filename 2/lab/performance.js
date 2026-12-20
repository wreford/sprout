// Reproducible, local-only workload. No telemetry, network or user project data.
import {projectTimeline,lens} from '../apps/pulse-path-model.js';
import {mapGroups,pageSlice} from '../host/field-viewport.js';
import {datePart,shiftDate} from '../../engine/time.js';
export function fieldWorkload(reportCount=10000,activityCount=1500){
 const project='benchmark',wbs=Array.from({length:100},(_,i)=>({id:'w'+i,project})),activities=Array.from({length:activityCount},(_,i)=>({id:'a'+i,project,wbs:wbs[i%wbs.length].id,start:'2027-04-01',finish:'2027-04-30',links:i%15===0?'r'+i:''}));
 const reports=Array.from({length:reportCount},(_,i)=>({id:'r'+i,project,title:'Observation '+i,type:i%5===0?'hazard':'progress',at:shiftDate('2027-04-01',i%30),activity:i%3===0?activities[i%activityCount].id:'',wbs:i%3===1?wbs[i%wbs.length].id:'',links:i%13===0?activities[(i*17)%activityCount].id:''}));
 const points=reports.map((r,i)=>({key:r.id,gps:{x:(i*113)%1600-800,y:(i*239)%1200-600,accuracy:5}}));
 return {project,db:{activities,wbs,'field-reports':reports,messages:[]},points,reportCount,activityCount};
}
export function medianRun(fn,reps=5){
 fn();const times=[];let result;for(let i=0;i<reps;i++){const t=performance.now();result=fn();times.push(performance.now()-t)}
 times.sort((a,b)=>a-b);return {ms:Math.round(times[Math.floor(times.length/2)]*10)/10,min:Math.round(times[0]*10)/10,max:Math.round(times.at(-1)*10)/10,result};
}
export async function measureField({reportCount=10000,activityCount=1500,reps=5}={}){
 const data=fieldWorkload(reportCount,activityCount),timeline=medianRun(()=>projectTimeline(data.db,data.project),reps),model=timeline.result;
 const filter=medianRun(()=>lens(model,{activity:'a0',from:'2027-04-01',to:'2027-04-30'}),reps);
 const map=medianRun(()=>mapGroups(data.points,{x:-800,y:-600,w:1600,h:1200},390,700),reps);
 return {reportCount,activityCount,reps,joinMs:timeline.ms,filterMs:filter.ms,mapMs:map.ms,mapGroups:map.result.length,mapRows:map.result.reduce((n,g)=>n+g.rows.length,0),firstPage:pageSlice(model.reports,0,40).rows.length,joined:model.reports.length};
}
