// The public URLs are stable, readable names. The original pages remain the
// sole working sources; static aliases are generated from them for GitHub Pages.
import {specializedForLegacy} from './core-directory.js';
export const APP_ROUTES=Object.freeze({
 home:['home','/2/apps/home.html'], today:['today','/2/apps/today.html'],
 pulse:['pulse','/2/apps/pulse.html'], rounds:['rounds','/2/lab/rounds.html'],
 site:['site','/2/apps/site.html'], path:['path','/2/apps/path.html'],
 'iap-room':['iap','/2/apps/iap-room.html'], 'iap-lab':['iap-lab','/2/lab/iap-lab.html'], wbs:['scope','/2/apps/wbs.html'],
 pack:['pack','/2/apps/pack.html'], stock:['stock','/2/apps/stock.html'], requirements:['trace','/2/apps/requirements-workspace.html'],
 atlas:['core','/2/apps/atlas.html'], sops:['procs','/2/apps/sops.html'],
 xtrud:['xtrud','/parametricIDE/index.html'], 'xtrud-study':['xtrud-study','/2/apps/xtrud.html'], 'drawing-viewer':['drawings','/2/apps/drawing-viewer.html'], lab:['lab','/2/lab/index.html'],
 sprout:['sprout','/2/lab/sprout.html'], 'personal-todo':['my-tasks','/2/apps/personal-todo.html']
});
const publicPath=slug=>'/app/'+slug+'/';
const bySource=new Map(Object.entries(APP_ROUTES).map(([key,[slug,source]])=>[source,{key,slug,source}]));
bySource.set('/2/lab/',bySource.get('/2/lab/index.html'));
bySource.set('/parametricIDE/',bySource.get('/parametricIDE/index.html'));
const bySlug=new Map([...bySource.values()].map(r=>[r.slug,r]));
export function canonicalEntry(path){
 const match=/^\/app\/([a-z-]+)(?:\/index\.html|\/)?$/.exec(path);
 return match?bySlug.get(match[1])||null:bySource.get(path)||null;
}
export const sourcePath=path=>canonicalEntry(path)?.source||path;
export const canonicalPath=path=>{const entry=canonicalEntry(path);return entry?publicPath(entry.slug):path};
export function canonicalHref(address,base='https://taskiap.com'){
 if(typeof address!=='string'||!address||address.startsWith('#'))return address;
 let u,b;try{b=new URL(base);u=new URL(address,b)}catch{return address}
 if(u.origin!==b.origin||!/^https?:$/.test(u.protocol))return address;
 // Generated aliases retain all project/record/share parameters and fragments.
 // The old generic app.html links are deliberately left alone: they may name
 // a shipped register or an edited source, not a fixed brand landing page.
 const specialized=specializedForLegacy(u.pathname);
 if(specialized&&u.searchParams.get('generic')!=='1'){
  u.pathname=specialized.path;for(const [key,value] of Object.entries(specialized.params))if(!u.searchParams.has(key))u.searchParams.set(key,value);
  if(!canonicalEntry(u.pathname))return u.pathname+u.search+u.hash;
 }
 let entry=canonicalEntry(u.pathname);if(!entry)return address;
 // The historical Xtrůd page is a site-study entry point and redirects its
 // default mode to full CAD. Choose the real owner directly for each mode.
 if(u.pathname==='/2/apps/xtrud.html'&&!u.searchParams.has('model')&&u.searchParams.get('view')!=='study')entry=bySlug.get('xtrud');
 return publicPath(entry.slug)+u.search+u.hash;
}
