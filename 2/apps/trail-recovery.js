// A fallback is explicitly a read-only seed projection, not an alternate or
// writable project database. Never import a store, save, seed, or reset here.
import {trailData,TRAIL_PROJECT} from '../demo/cedar-creek-trail/data.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
export function readOnlyTrail(){return freeze(trailData())}
export function requestedTrail(search){const q=new URLSearchParams(search),raw=q.get('view'),view=['field','diary'].includes(raw)?'field':raw==='checks'?'checks':'plan';return {tab:view,stage:['reported','progress'].includes(q.get('stage'))?'reported':'design',show:q.get('show')||q.get('object')||q.get('report')||q.get('activity')||''}}
export function retryTrailURL(href,{detail,tab,stage}={}){const u=new URL(href);u.searchParams.set('project',TRAIL_PROJECT);if(detail?.id)u.searchParams.set('show',detail.id);if(tab)u.searchParams.set('view',tab);if(stage)u.searchParams.set('stage',stage);return u.href}
