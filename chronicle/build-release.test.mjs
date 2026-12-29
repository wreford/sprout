import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';import {tmpdir} from 'node:os';import {fileURLToPath,pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
import {buildRelease,prepareSwitch,switchPage} from './build-release.mjs';
const root=dirname(fileURLToPath(import.meta.url));
test('complete immutable runtime snapshot is executable, preserves source facts, and checks hashes',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'chronicle-release-')),output=join(dir,'r100');
 try{
 const built=await buildRelease('r100',{root,output});assert(Object.keys(built.manifest.files).length>=100);assert.equal(built.reused,false);
 for(const [name,v] of Object.entries(built.manifest.files)){const b=await readFile(join(output,name));assert.equal(b.length,v.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),v.sha256)}
 const G=await import(pathToFileURL(join(output,'game-model.js')).href),{createEngine}=await import(pathToFileURL(join(output,'engine.js')).href),E=await createEngine(await readFile(join(output,'game.sp'),'utf8'));
 const s=G.newLanding(1299,{id:'sandbox',parallel:'failed-summer',region:'baltic',culture:true}),map=G.campaignMap(s),settled=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(settled.error,'');assert.equal(settled.state.arrival.year,1816);
 const css=await readFile(join(output,'style.css'),'utf8');assert(css.includes("../../art/"));assert(!(await readFile(join(root,'style.css'),'utf8')).includes('../../art/'));
 const pages=await prepareSwitch('r100',{root,output});assert.match(pages['index.html'],/import\("\.\/releases\/r100\/game.js"\)/);assert.match(pages['index.html'],/releases\/r100\/game-aot.js\?v=99-harvest/);assert.match(pages['index.html'],/releases\/r100\/support-ui.js\?v=96-journeys/);assert.match(pages['watch.html'],/import\("\.\/releases\/r100\/watch.js"\)/);assert.match(pages['simulation.html'],/new Worker\("\.\/releases\/r100\/simulation-worker.js"/);
 for(const html of Object.values(pages))assert(!html.includes('releases/r100/art/'));
 const next=switchPage(pages['index.html'],'r101','game',built.manifest);assert(next.includes('releases/r101/game.js'));assert(!next.includes('releases/r100/'));assert.match(next,/Reload game/);
 assert((await buildRelease('r100',{root,output})).reused);await writeFile(join(output,'game.sp'),'modified');await assert.rejects(buildRelease('r100',{root,output}),/altered/);
 }finally{await rm(dir,{recursive:true,force:true})}
});

import {verifyPublicRelease} from './build-release.mjs';
test('entry switch can refuse a partially propagated release using exact public hashes',async()=>{
 const bytes=Buffer.from('same'),manifest={version:'r100',files:{'a.js':{bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')},'b.js':{bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}}};
 const a=await verifyPublicRelease(manifest,'https://example.invalid/chronicle/',async url=>url.endsWith('a.js')?bytes:Buffer.from('stale'));assert.deepEqual(a,{checked:2,matched:1,mismatches:['b.js']});
 const b=await verifyPublicRelease(manifest,'https://example.invalid/chronicle/',async url=>{assert(url.includes('/releases/r100/'));return bytes});assert.equal(b.matched,2);
});
