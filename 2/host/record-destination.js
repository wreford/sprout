// One owning destination for each typed record. Project context must be explicit
// even for legacy app URLs. Alternate lenses never become a second record store.
import {recordURL} from './core-directory.js';
import {viewURL} from './workspace-views.js';
import {HARBOUR,MINING,TRAIL} from './project-workspace.js';
const typed=Object.freeze({
 activities:['schedule','activity'],
 'field-reports':['pulse','report'],
 'model-elements':['site','object'],
 inventory:['stock','material'],
 wbs:['wbs','wbs']
});
export function destinationFor(kind,id,project,{capture=true}={}){
 if(!kind||!id||!project)return '';
 const pair=typed[kind];
 if(pair&&(kind!=='field-reports'||capture)){
  const addr=viewURL(pair[0],{project,[pair[1]]:id});
  if(addr){const u=new URL(addr,'https://taskiap.com');u.searchParams.set('project',project);return u.pathname+u.search+u.hash;}
 }
 const raw=recordURL(kind,id,{project,capture:false});
 if(!raw)return '';
 const url=new URL(raw,'https://taskiap.com/2/apps/');
 if(!url.searchParams.has('project'))url.searchParams.set('project',project);
 return url.pathname+url.search+url.hash;
}
// Alternate views take only a supported, actual selection, never a guessed
// model/constraint ID. They remain available even when not pinned in navigation.
export function relatedRecordViews({kind,id,project,type}={}){
 if(!kind||!id||![HARBOUR,MINING,TRAIL].includes(project))return [];
 const recipes={
  activities:[['Schedule forecast','path','activity'],['Activity controls','path-controls','activity'],['Measured progress','quantity-progress','activity'],['Crew capacity','crew-capacity','activity']],
  'field-reports':[['Field log','pulse','report'],['Open on map','site-pulse','report'],['Observation timeline','pulse-path','report']],
  'model-elements':[['Model & map','site','object'],['Inspect & measure','site-inspect','object'],['Design impact','design-impact','object']],
  inventory:[['Material register','stock','material']],
  wbs:[['Scope & quantities','wbs','wbs'],['Cost estimate','estimate-control','wbs']]
 };
 const list=[...(recipes[kind]||[])];
 if(kind==='wbs'&&['IWP','CWP'].includes(type))list.push(['Work package','pack','package'],['Measured progress','quantity-progress','package'],['System turnover','turnover-systems','package']);
 const seen=new Set();
 return list.flatMap(([text,key,field])=>{const href=viewURL(key,{project,[field]:id});if(!href||seen.has(href))return [];seen.add(href);return [{text,href}]});
}
