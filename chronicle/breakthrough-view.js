// A turn headline is a read model. It does not award research, advance time,
// alter a save or require acknowledgment. The same selection works whether
// the reducer ran locally or in a worker.
import {TECHS} from './game-model.js?v=99-settlers-arrive-20261229';
import {TECH_ART} from './research-view.js?v=99-settlers-arrive-20261229';

export const BREAKTHROUGH_ART='atlas-breakthrough-v72.webp';
export const VOW_ART='atlas-vow-v72.webp';
export function completedDiscoveries(before,after){
 const old=new Set(before?.techs||[]);
 return (after?.techs||[]).filter((id,i,all)=>!old.has(id)&&all.indexOf(id)===i).flatMap(id=>{
  const tech=TECHS.find(t=>t.id===id);
  return tech?[{id,name:tech.name,description:tech.desc,art:TECH_ART[id]||(['architecture','mathematics','astronomy'].includes(id)?BREAKTHROUGH_ART:null)}]:[];
 })
}
export function researchHeadline(before,after,{urgent='',terminal='',fallback=''}={}){
 const discoveries=completedDiscoveries(before,after);
 // The caller supplies its already-validated victory/defeat and threat
 // presentation. Never let pretty imagery hide a consequence requiring action.
 if(after?.victory&&!before?.victory)return {kind:'terminal',text:terminal||fallback,discoveries};
 if(urgent)return {kind:'urgent',text:urgent,discoveries};
 if(!discoveries.length)return {kind:'routine',text:fallback,discoveries};
 const d=discoveries[0],extra=discoveries.length>1?' · +'+(discoveries.length-1)+' more':'';
 return {kind:'research',text:d.name+' discovered · '+d.description+extra,discoveries,art:d.art};
}
