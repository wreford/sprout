// Serve repository root; PIDE_URL defaults to http://localhost:8890/parametricIDE/.
// Set CHROME_PATH or install Chromium via Playwright. This test uses no project writes.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1200,height:800},acceptDownloads:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.PIDE_URL||'http://localhost:8890/parametricIDE/';
 await page.goto(base+'?perf=1');await page.waitForFunction(()=>window.PIDE?.ready);
 const source=`-- sprout-2
width : 12
height : 4
depth : 2
outline : profile [
 a : point [0, 0, fixed : true],
 b : point [width, 0, fixed : true],
 c : point [width, height, fixed : true],
 d : point [0, height, fixed : true],
 ab : line [a,b],
 bc : line [b,c],
 cd : line [c,d],
 da : line [d,a],
 level : horizontal ab
]
body : part ["Harbour study", [boss : extrude [outline, depth]]]
`;
 const rebuild=src=>page.evaluate(s=>{const ok=PIDE.setCode(s);return {ok,broken:PIDE.broken,vol:PIDE.model?.parts?.[0]?.volume,runtime:PIDE.model?.sproutRuntime,features:PIDE.model?.features?.map(f=>f.kind)}},src);
 const native=await rebuild(source);assert(native.ok);assert.equal(native.runtime,'Sprout 2.0 compiler');assert.equal(native.vol,96);assert(native.features.includes('Sketch'));
 const edit=await rebuild(source.replace('height : 4','width := 24\nheight : 4'));assert(edit.ok);assert.equal(edit.vol,192);
 await rebuild(source);await page.locator('#bExport').evaluate(b=>b.click());
 const file=page.waitForEvent('download');await page.locator('#exportMenu [data-do=stl]').evaluate(b=>b.click());
 const bytes=fs.readFileSync(await (await file).path());assert.equal(bytes.readUInt32LE(80),12);assert.equal(bytes.length,684);
 const old=await rebuild('width : 12\nbody : part "Harbour study"\n  boss : extrude [rect [width, 4], 2]\n');assert(old.ok);assert.equal(old.runtime,'Legacy Sprout3 compatibility');assert.equal(old.vol,native.vol);
 assert.deepEqual(errors,[]);console.log('Native constrained sketch, immutable parameter edit, STL download and legacy volume parity: pass');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
