// Fictional earthworks model. All quantities derive from area x average depth;
// costs and speeds are illustrative planning inputs, not field instructions.
export const SITE={
 cuts:[{id:'C1',name:'North cut',x:100,y:155,area:2800,depth:1,volume:2800},{id:'C2',name:'East cut',x:620,y:115,area:1900,depth:1,volume:1900}],
 fills:[{id:'F1',name:'South pad',x:130,y:440,area:2300,depth:1,volume:2300},{id:'F2',name:'East pad',x:620,y:440,area:1450,depth:1,volume:1450}],
 stock:{id:'S1',name:'Surplus stockpile',x:395,y:555},
 junction:{x:395,y:300}, // Map coordinates are metres, so haul length is not an unrelated input.
 scale:1, swell:1.2, compact:0.9, payload:18, targetHours:24,
 rates:{truck:125,excavator:180,dozer:150,compactor:110,driver:45,operator:52,lead:65,qa:55}
};
export const defaultPlan={trucks:5,loadedKph:20,emptyKph:25,loadMinutes:3,dumpMinutes:1.5,gradeRate:300};
const eps=1e-7, sum=(a,f)=>a.reduce((n,x,i)=>n+f(x,i),0);
export const route=(source,dest)=>[{x:source.x,y:source.y},{x:source.x,y:SITE.junction.y},SITE.junction,{x:dest.x,y:SITE.junction.y},{x:dest.x,y:dest.y}];
export function distance(points){return sum(points.slice(1),(p,i)=>Math.hypot(p.x-points[i].x,p.y-points[i].y))/1000}
export function position(points,f){if(!points?.length)return null;let rest=Math.max(0,Math.min(1,f))*distance(points)*1000;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=Math.hypot(a.x-b.x,a.y-b.y);if(rest<=d&&d)return{x:a.x+(b.x-a.x)*rest/d,y:a.y+(b.y-a.y)*rest/d};rest-=d}return points.at(-1)}
function validated(p){const a={...defaultPlan,...p};if(!Number.isInteger(a.trucks)||a.trucks<1||a.trucks>12)throw Error('Choose 1–12 trucks.');for(const k of ['loadedKph','emptyKph','loadMinutes','dumpMinutes','gradeRate'])if(!Number.isFinite(a[k])||a[k]<=0)throw Error('Use positive cycle and productivity inputs.');return a}
export function start(plan={}){
 const p=validated(plan),s={plan:p,time:0,events:[],nextId:0,cuts:SITE.cuts.map(x=>({...x,remaining:x.volume,dug:0})),fills:SITE.fills.map(x=>({...x,reserved:0,unloaded:0,placed:0})),stockBank:0,stockLoose:0,loaderAvailable:0,dumpAvailable:{},gradeAvailable:0,trucks:[],loads:0,km:0,completed:false,log:[],gradeBusy:0,loaderBusy:0};
 s.trucks=Array.from({length:p.trucks},(_,i)=>({id:i+1,state:'idle',at:s.cuts[0],km:0,loads:0,bank:0,payload:0,from:0,to:0,points:null}));
 for(const t of s.trucks)dispatch(s,t);return s
}
function event(s,at,type,truck=null,data={}){s.events.push({at,type,truck,data,seq:s.nextId++});s.events.sort((a,b)=>a.at-b.at||a.seq-b.seq)}
function log(s,message){s.log.push({time:s.time,message});if(s.log.length>50)s.log.shift()}
function phase(t,state,from,to,points=null){t.state=state;t.from=from;t.to=to;t.points=points}
function dispatch(s,t){
 const c=s.cuts.find(x=>x.remaining>eps);if(!c){phase(t,'idle',s.time,s.time);t.bank=t.payload=0;return}
 const f=s.fills.find(x=>x.volume-x.reserved>eps),dest=f||SITE.stock,bank=Math.min(c.remaining,SITE.payload/SITE.swell,f?(f.volume-f.reserved)/SITE.compact:Infinity);
 c.remaining-=bank;if(f)f.reserved+=bank*SITE.compact;
 t.bank=bank;t.payload=bank*SITE.swell;t.source=c;t.dest=dest;t.fill=f||null;
 const points=route(t.at,c),km=t.at.id===c.id?0:distance(points),arrival=s.time+60*km/s.plan.emptyKph;
 if(km>eps){phase(t,'empty',s.time,arrival,points);event(s,arrival,'at-load',t)}else atLoad(s,t)
}
function atLoad(s,t){t.at=t.source;const from=Math.max(s.time,s.loaderAvailable),to=from+s.plan.loadMinutes*t.payload/SITE.payload;s.loaderAvailable=to;s.loaderBusy+=to-from;phase(t,from>s.time+eps?'waiting-load':'loading',s.time,from>s.time+eps?from:to);if(from>s.time+eps)event(s,from,'loading',t,{to});event(s,to,'loaded',t)}
function loaded(s,t){t.source.dug+=t.bank;const points=route(t.source,t.dest),to=s.time+60*distance(points)/s.plan.loadedKph;phase(t,'loaded',s.time,to,points);event(s,to,'at-dump',t)}
function atDump(s,t){t.at=t.dest;const from=Math.max(s.time,s.dumpAvailable[t.dest.id]||0),to=from+s.plan.dumpMinutes*t.payload/SITE.payload;s.dumpAvailable[t.dest.id]=to;phase(t,from>s.time+eps?'waiting-dump':'dumping',s.time,from>s.time+eps?from:to);if(from>s.time+eps)event(s,from,'dumping',t,{to});event(s,to,'dumped',t)}
function dumped(s,t){s.loads++;t.loads++;if(t.fill){const q=t.bank*SITE.compact;t.fill.unloaded+=q;const from=Math.max(s.time,s.gradeAvailable),to=from+q/s.plan.gradeRate*60;s.gradeAvailable=to;s.gradeBusy+=to-from;event(s,to,'graded',null,{id:t.fill.id,q})}else{s.stockBank+=t.bank;s.stockLoose+=t.payload}
 log(s,'Truck '+t.id+' delivered '+t.payload.toFixed(1)+' m³ loose to '+t.dest.name);t.bank=t.payload=0;
 // Return trucks to the next cut; during the final cycle they return to the
 // last loading point as well, so mileage and cost include the empty return.
 const next=s.cuts.find(x=>x.remaining>eps);
 if(next){dispatch(s,t)}else{const points=route(t.at,t.source),to=s.time+60*distance(points)/s.plan.emptyKph;phase(t,'empty',s.time,to,points);event(s,to,'return',t)}
}
function travel(s,to){for(const t of s.trucks)if(t.points&&['empty','loaded'].includes(t.state)&&t.to>t.from){const a=Math.max(t.from,s.time),b=Math.min(to,t.to);if(b>a){const d=(b-a)/(t.to-t.from)*distance(t.points);t.km+=d;s.km+=d}}s.time=to}
export function advance(s,to){
 if(s.completed)return s;to=Math.max(s.time,to);let n=0;
 while(s.events.length&&s.events[0].at<=to+eps){if(++n>100000)throw Error('Event budget exceeded.');const e=s.events.shift();travel(s,e.at);const t=e.truck;
  switch(e.type){case'at-load':atLoad(s,t);break;case'loading':phase(t,'loading',s.time,e.data.to);break;case'loaded':loaded(s,t);break;case'at-dump':atDump(s,t);break;case'dumping':phase(t,'dumping',s.time,e.data.to);break;case'dumped':dumped(s,t);break;case'graded':s.fills.find(f=>f.id===e.data.id).placed+=e.data.q;break;case'return':t.at=t.source;phase(t,'idle',s.time,s.time);break}
 }
 if(!s.events.length){s.completed=true;log(s,'Earthworks scenario complete.')}else travel(s,to);return s
}
export function run(plan){const s=start(plan);return advance(s,1e7)}
export function metrics(s){
 const r=SITE.rates,h=s.time/60,crew=s.plan.trucks+5,equipment=s.plan.trucks+3,labourRate=s.plan.trucks*r.driver+3*r.operator+r.lead+r.qa,equipmentRate=s.plan.trucks*r.truck+r.excavator+r.dozer+r.compactor,cost=(labourRate+equipmentRate)*h;
 return {excavated:sum(s.cuts,c=>c.dug),placed:sum(s.fills,f=>f.placed),unloaded:sum(s.fills,f=>f.unloaded),stockBank:s.stockBank,stockLoose:s.stockLoose,h,crew,equipment,personHours:crew*h,equipmentHours:equipment*h,labourCost:labourRate*h,equipmentCost:equipmentRate*h,cost,loadedBank:sum(s.trucks,t=>t.state==='loaded'||t.state==='waiting-dump'||t.state==='dumping'?t.bank:0)};
}
export const truckPosition=(s,t)=>t.points?position(t.points,(s.time-t.from)/(t.to-t.from||1)):t.at;
