// Screen visibility is a per-portfolio navigation preference, not authorization.
import {activeWorkspace,MINING,TRAIL} from './project-workspace.js';
export const SIMPLE_SCREENS=new Set(['home','today','pulse','site','schedule','pack']);
export const COMPLEX_SCREENS=new Set(['home','today','personal-todo','pulse','rounds','site','site-inspect','site-path','site-placement','design-impact','path','schedule','schedule-studio','path-controls','iap-room','wbs','estimate-control','pack','stock','requirements','risks','assumptions','lessons','commitments','document-workspace','atlas','core-workbench','sops','xtrud','lab']);
export const SETTINGS='/2/apps/workspace-settings.html';
const key=workspace=>'taskiap.screens.'+workspace;
export function readVisibility(workspace=activeWorkspace(),storage=globalThis.localStorage){if(workspace===TRAIL)return new Set(['home']);try{const v=JSON.parse(storage?.getItem(key(workspace))||'null');if(Array.isArray(v))return new Set(['home',...v.filter(x=>typeof x==='string')])}catch{}return workspace===MINING?new Set(SIMPLE_SCREENS):new Set(COMPLEX_SCREENS)}
export function screenVisible(screen,workspace=activeWorkspace(),storage=globalThis.localStorage){const set=readVisibility(workspace,storage);return screen==='home'||screen==='workspace-settings'||set===null||set.has(screen)}
export function saveVisibility(screens,workspace=activeWorkspace(),storage=globalThis.localStorage){storage?.setItem(key(workspace),JSON.stringify([...new Set(['home',...screens])]));}
export function resetVisibility(workspace=activeWorkspace(),storage=globalThis.localStorage){storage?.removeItem(key(workspace))}
export const settingsURL=(workspace=activeWorkspace())=>SETTINGS+'?project='+workspace;
