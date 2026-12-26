import {HARBOUR,MINING,TRAIL} from './project-workspace.js';
// Canonical app launches are distinct from contextual links. The intro preference
// is browser-local, not a project record; no script or film loads when disabled.
import {BRANDS} from './brands.js';
import {PRIMARY,VIEWS,viewURL} from './workspace-views.js';
export const INTRO_KEY='taskiap.app-introductions';
export const isBaseApp=key=>PRIMARY.includes(key)||['rounds','lab','sprout'].includes(key);
export function introsEnabled(storage){try{return (storage??globalThis.localStorage)?.getItem(INTRO_KEY)==='on'}catch{return false}}
export function setIntrosEnabled(enabled,storage){try{(storage??globalThis.localStorage)?.setItem(INTRO_KEY,enabled?'on':'off')}catch{}}
export function appLaunchURL(key,context={},enabled=introsEnabled()){
 if(context.project===MINING||context.project===TRAIL)return viewURL(key,context);
 const base=isBaseApp(key),raw=viewURL(key,base?{project:context.project,shared:context.shared}:context);
 if(!raw)return raw;
 const url=new URL(raw,'https://taskiap.com');
 // A copied tool URL must keep its portfolio even in a fresh tab with no
 // session storage; personal tasks and general resources stay unscoped.
 if(context.project===HARBOUR&&!['personal','resource'].includes(VIEWS[key]?.group)&&!url.searchParams.has('project'))url.searchParams.set('project',HARBOUR);
 if(base&&enabled&&BRANDS[key]?.intro)url.searchParams.set('intro',BRANDS[key].intro);
 return url.pathname+url.search+url.hash;
}
