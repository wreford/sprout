/** Enumerate distinct supported app/workbench/experiment/help routes.
 * Canonical aliases are normalized; parameter-specific views are retained.
 * Historical articles and non-TaskIAP experiments are outside this inventory.
 * Run from repository root: node tools/ui/screen-inventory.mjs > screens.json
 */
import {VIEWS,viewURL,familyOf} from '../../2/host/workspace-views.js';
import {canonicalHref} from '../../2/host/canonical-routes.js';
import {readdirSync,existsSync} from 'node:fs';
const origin='https://taskiap.com';
const result=[],seen=new Set(),fileKey=u=>new URL(u,origin).pathname.replace(/\/index\.html$|\/$/g,'');
function add(key,url,family,label){
 if(!url.startsWith('/'))return;
 const canonical=canonicalHref(url);
 if(seen.has(canonical))return;
 seen.add(canonical);result.push({key,url:canonical,family,label});
}
for(const k of Object.keys(VIEWS)) add(k,viewURL(k,{project:'harbour-island'}),familyOf(k)?.[0]||'Resources',VIEWS[k].label);
const known=new Set(result.map(x=>fileKey(x.url)));
for(const [dir,family] of [['2/apps','Older app'],['2/lab','Lab'],['help','Help']]) {
 for(const f of readdirSync(dir).filter(x=>x.endsWith('.html')).sort()){
  if(f==='app.html')continue;
  const u='/'+dir+'/'+f,k=fileKey(canonicalHref(u));if(known.has(k))continue;
  add(dir+'/'+f.replace('.html',''),u,family,f.replace('.html','').replaceAll('-',' '));known.add(k);
 }
}
for(const [k,u] of [['project chooser','/'],['Cedar Creek','/2/apps/trail-home.html?project=cedar-creek-trail'],['Boreal Ridge','/2/apps/camp-home.html?project=longlac-camp'],['source workbench','/2/editor/site.html'],['Sprout IDE','/2/ide/'],['SQLite','/2/sqlite/'],['Sprout editor','/2/editor/'],['architecture','/2/architecture.html'],['apps index','/2/apps/'],['workspace','/workspace/']])add(k,u,'Resources',k);
// Validate local file targets (directory URL resolves index.html).
const missing=result.filter(r=>{const p=new URL(r.url,origin).pathname;return !existsSync('.'+(p.endsWith('/')?p+'index.html':p));});
if(missing.length){console.error('Missing inventory targets',missing);process.exitCode=1}
console.log(JSON.stringify(result,null,2));
