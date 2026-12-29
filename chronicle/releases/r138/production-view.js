// Read-only chooser. Use the same legality and benefit rules as the reducer;
// distinguish today's yields from the long-term promise of a building.
import * as G from './game-model.js?v=99-harvest';
import {EXPANDED_ARM_KEYS,UPGRADES} from './military.js?v=92-culture';
const calling=k=>G.PROJECTS[k]?.group==='specialty';
export const projectCategory=k=>calling(k)?'calling':G.PROJECTS[k]?.type;
export function productionGroups(s,c){
 const show=s.techs.includes('specialties')||[...c.buildings,c.project,...G.queuedProjects(c)].some(calling);
 return [['Units','unit'],['Buildings','building'],...(show?[['Callings','calling']]:[]),['Wonders','megaproject']];
}
export function productionBlock(s,c,k,map,planning=false){
 const p=G.PROJECTS[k];if(!p)return 'Unavailable';
 if(p.type!=='unit'&&c.buildings.includes(k))return 'Already built';
 if(p.req&&!s.techs.includes(p.req))return 'Requires '+(G.techById(p.req)?.name||p.req);
 const era=G.eraWorkBlock(s,c,k,planning);if(era)return era;
 if(p.buildingReq&&!c.buildings.includes(p.buildingReq))return 'Requires '+G.PROJECTS[p.buildingReq].name;
 if(p.coastal&&!G.coastalCity(s,c,map))return 'Requires a coastal city';
 if(!G.availableProject(s,c,k,map))return G.worldWonderHolder(s,k)?'Completed elsewhere':'Committed elsewhere';
 if(planning&&!G.canQueueProject(s,c,k,map))return p.type!=='unit'&&c.project===k?'Building now':p.type!=='unit'&&G.queuedProjects(c).includes(k)?'Already queued':G.queuedProjects(c).length>=G.QUEUE_LIMIT?'Queue full':'Already planned';
 if(!planning&&c.project===k)return 'Building now';
 return '';
}
export function productionOptions(engine,s,map,c,category,planning,view){
 const entries=Object.keys(G.PROJECTS).filter(k=>projectCategory(k)===category&&(s.expandedArms===1||!EXPANDED_ARM_KEYS.includes(k))&&(s.expandedWorks===1||!G.PROJECTS[k].expandedWorks)),rate=view.get(c).prod;
 return entries.map(k=>{
  const p=G.PROJECTS[k],reason=productionBlock(s,c,k,map,planning),enabled=!reason;
  const benefit=enabled&&p.type!=='unit'?G.projectBenefit(engine,s,map,c,k,view):null;
  const cost=G.projectCost(engine,s,k),eta=enabled?(planning?G.queueForecast(engine,{...c,queue:[...G.queuedProjects(c),k]},rate,120,s).at(-1):G.projectEstimate(engine,c.production,rate,cost)):null;
  const displacement=enabled&&!planning?G.projectDisplacements(c,k):[];
  const replaces=displacement.length?'Replaces '+displacement.map(q=>G.PROJECTS[q.key].name+' '+q.status).join(' · '):enabled&&!planning&&p.type!=='unit'&&G.queuedProjects(c).includes(k)?'Starts queued '+G.PROJECTS[k].name+' now':'';
  return {k,p,reason,enabled,benefit,cost,eta,current:c.project===k,replaces};
 }).sort((a,b)=>Number(b.enabled)-Number(a.enabled)||Number(b.current)-Number(a.current));
}
// Older trainable roles remain useful when supplies are tight. Keep them
// one tap away instead of making the growing roster fill the first screen.
export function productionDefaults(s,options,category){
 const ready=options.filter(q=>q.enabled),locked=options.filter(q=>!q.enabled),shown=new Set(options.filter(q=>q.enabled||q.current).map(q=>q.k));
 const earlier=category==='unit'&&s.expandedArms===1?ready.filter(q=>!q.current&&shown.has(UPGRADES[q.k])):[];
 // New economy works can be valid future investments even if their
 // local conditions generate nothing today. Keep them one tap away.
 const situational=category==='building'&&s.expandedWorks===1?ready.filter(q=>!q.current&&q.p?.expandedWorks&&q.benefit?.delta.every(n=>n===0)):[];
 const tucked=new Set([...earlier,...situational].map(q=>q.k));return {available:ready.filter(q=>!tucked.has(q.k)),earlier,situational,locked};
}
export function callingSummary(c){
 const completed=c.buildings.find(calling),building=calling(c.project)?c.project:null,queued=G.queuedProjects(c).find(calling);
 return completed?{key:completed,status:'Established'}:building?{key:building,status:'Building'}:queued?{key:queued,status:'Queued'}:null;
}

export function projectYieldLabel(benefit){
 if(!benefit)return '';
 const names=['food','production','gold','science'];
 const delta=benefit.delta.map((v,i)=>v?(v>0?'+':'')+v+' '+names[i]:'').filter(Boolean);
 return delta.length?delta.join(' · ')+' / turn'+(benefit.scope>1?' across empire':' today'):'No yield today';
}
export function hasUnchosenCalling(s,c,map){
 return !callingSummary(c)&&s.techs.includes('specialties')&&Object.keys(G.ERA_WORKS).some(k=>calling(k)&&G.availableProject(s,c,k,map));
}
