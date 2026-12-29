// Static two-phase deployment. A generated release directory is immutable.
// Stage it first, compare every manifest byte on the public host, only then
// switch index/watch/simulation HTML pointers. Existing clients retain their
// previous release graph. The root remains the human-editable source.
import {mkdir,readdir,readFile,writeFile,stat} from 'node:fs/promises';
import {join,dirname,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const versionOK=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9.-]{0,49}$/.test(v)&&!v.includes('..');
const digest=b=>createHash('sha256').update(b).digest('hex');
const has=async p=>{try{await stat(p);return true}catch(e){if(e.code==='ENOENT')return false;throw e}};
export function rewriteReleaseCSS(s){return s.replace(/url\((['"]?)(?:\.\/)?art\//g,'url($1../../art/')}
export async function releaseFiles(root){
 const files=(await readdir(root,{withFileTypes:true})).filter(v=>v.isFile()&&(/\.(js|sp|css)$/.test(v.name)||v.name==='package.json')).map(v=>v.name);
 for(const v of await readdir(join(root,'sprout'),{withFileTypes:true}))if(v.isFile()&&/\.(js|sp)$/.test(v.name))files.push('sprout/'+v.name);
 return files.sort()
}
export async function buildRelease(version,{root=here,output=join(root,'releases',version)}={}){
 if(!versionOK(version))throw Error('Use a safe unique release identifier, e.g. r100.');
 const files=await releaseFiles(root),contents=new Map(),manifest={version,files:{}};
 for(const name of files){let bytes=await readFile(join(root,name));if(name.endsWith('.css'))bytes=Buffer.from(rewriteReleaseCSS(bytes.toString('utf8')));contents.set(name,bytes);manifest.files[name]={bytes:bytes.length,sha256:digest(bytes)}}
 // Refuse changes to an existing directory, even if only one file differs.
 if(await has(output)){
  const old=JSON.parse(await readFile(join(output,'manifest.json'),'utf8'));
  if(JSON.stringify(old)!==JSON.stringify(manifest))throw Error('Release identifier already exists with different content. Choose a new identifier.');
  for(const [name,b] of contents){const actual=await readFile(join(output,name));if(!actual.equals(b))throw Error('Existing immutable release was altered: '+name)}
  return {output,manifest,reused:true};
 }
 await mkdir(output,{recursive:true});
 for(const [name,bytes] of contents){const path=join(output,name);await mkdir(dirname(path),{recursive:true});await writeFile(path,bytes,{flag:'wx'})}
 await writeFile(join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 return {output,manifest,reused:false}
}
const guard=(mode,entry,version)=>`<script type="module" data-game-build="${version}">
import("${entry}").catch(error=>{
 console.error("Chrono Traveller could not start",error);
 const status=document.getElementById("${mode==='game'?'home-status':'watch-status'}"),button=document.getElementById("${mode==='game'?'home-play':'watch-play'}");
 if(status)status.textContent="Game files are updating or unavailable. Reload to try again. Your saved journey is not reset by reloading.";
 const loading=document.getElementById("watch-loading");if(loading)loading.textContent="Game update unavailable. Use Reload game.";
 if(button){const retry=button.cloneNode(true);retry.disabled=false;retry.textContent="Reload game";retry.setAttribute("aria-label","Reload game");retry.onclick=()=>location.reload();button.replaceWith(retry)}
});
</script>`;
export function switchPage(html,version,mode,manifest){
 if(!versionOK(version))throw Error('Invalid release identifier.');
 const base='releases/'+version+'/',files=manifest.files;
 // Replace old roots or previous release pointers with this verified snapshot.
 const pointer=(name)=>base+name;
 let out=html.replace(/((?:href|src)=["'])(?:releases\/[a-z0-9.-]+\/)?((?:sprout\/)?[\w-]+\.(?:css|js|sp))(\?v=[\w.-]+)?(["'])/g,(all,beg,file,query,end)=>Object.hasOwn(files,file)?beg+pointer(file)+(query||'')+end:all);
 // A player never gets an inert eternal loading screen from a missing module.
 if(mode==='game'||mode==='watch'){
  const entry=mode==='game'?'game.js':'watch.js',script=new RegExp('<script type="module" src="'+base+entry.replace('.','\\.')+'(?:\\?v=[\\w.-]+)?"></script>');
  const oldGuard=/<script type="module" data-game-build="[a-z0-9.-]+">[\s\S]*?<\/script>/;
  const replacement=guard(mode,'./'+pointer(entry),version);
  if(script.test(out))out=out.replace(script,replacement);else if(oldGuard.test(out))out=out.replace(oldGuard,replacement);else throw Error('Missing '+mode+' entry pointer.');
 }else if(mode==='simulation')out=out.replace(/new Worker\(['"](?:\.\/)?(?:releases\/[a-z0-9.-]+\/)?simulation-worker\.js(?:\?v=[\w.-]+)?['"]/,'new Worker("./'+pointer('simulation-worker.js')+'"');
 return out
}
export async function prepareSwitch(version,{root=here,output=join(root,'releases',version)}={}){
 const manifest=JSON.parse(await readFile(join(output,'manifest.json'),'utf8'));
 if(manifest.version!==version)throw Error('Manifest version mismatch.');
 const result={};for(const [name,mode] of [['index.html','game'],['watch.html','watch'],['simulation.html','simulation']])result[name]=switchPage(await readFile(join(root,name),'utf8'),version,mode,manifest);
 return result
}
// Verify publicly served content before switching the entry pages. Tests may
// inject a reader; the CLI uses curl, which honors the deployment computer’s
// normal network configuration and returns exact bytes, not rendered text.
const run=promisify(execFile);
export async function verifyPublicRelease(manifest,baseURL,read=async url=>(await run('curl',['-fLsS','--max-time','25',url],{encoding:'buffer',maxBuffer:8*1024*1024})).stdout){
 const base=new URL(baseURL);if(!['https:','http:'].includes(base.protocol))throw Error('Expected a public HTTP(S) release base.');
 const paths=Object.entries(manifest.files),mismatches=[];
 for(let i=0;i<paths.length;i+=8)await Promise.all(paths.slice(i,i+8).map(async([name,want])=>{
  try{const bytes=await read(new URL('releases/'+manifest.version+'/'+name,base).href);if(bytes.length!==want.bytes||digest(bytes)!==want.sha256)mismatches.push(name)}catch{mismatches.push(name)}
 }));
 return {checked:paths.length,matched:paths.length-mismatches.length,mismatches:mismatches.sort()};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const version=process.argv[2];if(!versionOK(version))throw Error('Usage: node build-release.mjs r100 [--switch]');
 const out=await buildRelease(version);console.log(version,Object.keys(out.manifest.files).length,'immutable runtime files',out.reused?'(already built)':'(new)');
 // Explicit second phase only. The publisher must verify the staged manifest
 // bytes at the public URL before running --switch and publishing HTML.
 if(process.argv.includes('--switch')){const at=process.argv.indexOf('--verified-base');if(at<0||!process.argv[at+1])throw Error('First stage the files, then supply --verified-base https://taskiap.com/chronicle/ for an exact public verification.');const verified=await verifyPublicRelease(out.manifest,process.argv[at+1]);console.log('Public release',verified.matched+'/'+verified.checked);if(verified.mismatches.length)throw Error('Release is not fully deployed: '+verified.mismatches.join(', '));const pages=await prepareSwitch(version);for(const [name,text] of Object.entries(pages))await writeFile(join(here,name),text)}
}
