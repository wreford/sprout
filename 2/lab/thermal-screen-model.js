export const schema='taskiap.thermal-screen.v1';
export const common={generationMW:[0,100000],gridMW:[0,100000],computeLimitMW:[0,100000],itMW:[0,100000],pue:[1,5],electricityCADMWh:[0,10000],fuelCADGJ:[0,10000],boilerEfficiency:[0.01,1],discountRate:[0,1],years:[1,100]};
export const season={hours:[0,8760],load:[0,1],lakeC:[0,40],returnScreenC:[0,60],heatDemandMW:[0,100000]};
export const option={flowM3s:[0,10000],heatTransferMW:[0,100000],directFraction:[0,1],liftSourceMW:[0,100000],heatingCOP:[1.01,20],lossFraction:[0,1],pumpMW:[0,100000],fixedCADm:[0,1e6],variableCADmPerITMW:[0,1e5],annualCADm:[0,1e6]};
const checked=(v,map,name)=>{
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!Object.hasOwn(map,k)))throw Error(name+' has unsupported fields.');
 return Object.fromEntries(Object.entries(map).map(([k,[min,max]])=>{
  const n=v[k]??null;
  if(n!==null&&(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max))throw Error(name+'.'+k+' must be '+min+' to '+max+' or null.');
  return [k,n];
 }));
};
export function parseScenario(text){
 if(text.length>100000)throw Error('Choose a JSON scenario smaller than 100 kB.');
 const s=JSON.parse(text), keys=['schema','name','notes','common','seasons','options'];
 if(!s||s.schema!==schema||Object.keys(s).some(k=>!keys.includes(k)))throw Error('This file is not a supported thermal screening scenario.');
 if(typeof s.name!=='string'||s.name.length>120||!Array.isArray(s.seasons)||s.seasons.length<1||s.seasons.length>24||!Array.isArray(s.options)||s.options.length!==2)throw Error('A name, 1–24 periods and exactly two options are required.');
 const named=(o,m)=>{
  if(!o||typeof o.name!=='string'||!o.name.trim()||o.name.length>80)throw Error('Each period and option needs a short name.');
  const {name,...rest}=o;return {name,...checked(rest,m,name)};
 };
 if(s.notes!=null&&(typeof s.notes!=='string'||s.notes.length>5000))throw Error('Notes must be plain text, up to 5,000 characters.');
 const c=checked(s.common,common,'Common assumptions'),seasons=s.seasons.map(x=>named(x,season));
 if(c.years!==null&&!Number.isInteger(c.years))throw Error('Use a whole number of years.');
 if(seasons.every(p=>p.hours!==null)&&Math.abs(seasons.reduce((t,p)=>t+p.hours,0)-8760)>1e-6)throw Error('Period hours must add up to 8,760.');
 return {schema,name:s.name,notes:s.notes??'',common:c,seasons,options:s.options.map(x=>named(x,option))};
}
const has=(x,ks)=>ks.every(k=>Number.isFinite(x[k]));
const powerKeys=['generationMW','gridMW','computeLimitMW','itMW','pue'];
export function screen(s){
 const c=s.common, power=has(c,powerKeys)?Math.min(c.generationMW-c.gridMW,c.computeLimitMW):null;
 const results=s.options.map(o=>{
  const rows=s.seasons.map(p=>{
   if(!has(c,['itMW','pue'])||!has(p,['hours','load','lakeC','heatDemandMW'])||!has(o,['flowM3s','heatTransferMW','directFraction','liftSourceMW','heatingCOP','lossFraction','pumpMW']))return {name:p.name,hours:p.hours,missing:true};
   const it=c.itMW*p.load, baseAux=it*(c.pue-1), heat=it+baseAux;
   const transfer=Math.min(heat,o.heatTransferMW), need=o.lossFraction===1?0:p.heatDemandMW/(1-o.lossFraction);
   const direct=Math.min(need,transfer*o.directFraction);
   const lift=Math.min(transfer-direct,o.liftSourceMW,Math.max(0,need-direct)*(1-1/o.heatingCOP));
   const hp=lift/(o.heatingCOP-1), delivered=(direct+lift+hp)*(1-o.lossFraction), loss=direct+lift+hp-delivered;
   const pump=it>0?o.pumpMW:0, lake=Math.max(0,heat-direct-lift)+pump;
   const returnC=o.flowM3s>0?p.lakeC+lake/(4.18*o.flowM3s):null;
   const demand=heat+hp+pump;
   return {name:p.name,hours:p.hours,heat,delivered,lake,loss,hp,pump,demand,returnC,heatGap:Math.max(0,p.heatDemandMW-delivered),
    powerMargin:power===null?null:power-demand,returnMargin:returnC===null||p.returnScreenC===null?null:p.returnScreenC-returnC,noFlow:returnC===null&&lake>0};
  });
  const complete=rows.every(r=>!r.missing)&&s.seasons.reduce((t,p)=>t+p.hours,0)===8760;
  const gate=rows.some(r=>r.noFlow||r.powerMargin< -1e-7||r.returnMargin< -1e-7)?'Screen exceeded':
    complete&&rows.every(r=>r.powerMargin!==null&&r.returnMargin!==null)?'Within entered screens':'Not enough data';
  let annual=null,capex=null,pv=null;
  if(complete&&has(c,['electricityCADMWh','fuelCADGJ','boilerEfficiency'])&&has(o,['annualCADm'])){
   annual=rows.reduce((t,r)=>t+r.hours*((r.hp+r.pump)*c.electricityCADMWh+r.heatGap*3.6*c.fuelCADGJ/c.boilerEfficiency),0)/1e6+o.annualCADm;
  }
  if(has(c,['itMW'])&&has(o,['fixedCADm','variableCADmPerITMW']))capex=o.fixedCADm+c.itMW*o.variableCADmPerITMW;
  if(annual!==null&&capex!==null&&has(c,['discountRate','years']))pv=capex+annual*(c.discountRate===0?c.years:(1-(1+c.discountRate)**-c.years)/c.discountRate);
  return {name:o.name,rows,gate,annual,capex,pv};
 });
 return {power,results};
}
