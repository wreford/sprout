// Actual dialog-return regression at two portrait phone sizes with a disposable practice archive.
// CHROME=/path/to/chromium PLAYWRIGHT=/path/to/node_modules node dialog-return-browser-qa.mjs
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';import {pathToFileURL,fileURLToPath} from 'node:url';import {join,resolve} from 'node:path';
const root=fileURLToPath(new URL('./',import.meta.url)),url='http://camera.test/',G=await import(pathToFileURL(root+'game-model.js')),{createEngine}=await import(pathToFileURL(root+'engine.js')),{saveText}=await import(pathToFileURL(root+'world-saves.js'));
const E=await createEngine(readFileSync(root+'game.sp','utf8')),{chromium}=createRequire(process.env.PLAYWRIGHT?join(resolve(process.env.PLAYWRIGHT),'x'):import.meta.url)('playwright');
let a=G.newArchive(824201,true,{id:'random',victory:'sandbox',rivals:1}),l=G.current(a),map=G.campaignMap(l);const r=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');let s=G.clone(r.state);s.cities[0].project=null;const hero=s.units.find(u=>u.type==='traveler'),tile=G.geometryOf(s).around(s.cities[0].tile,2).find(k=>s.explored.includes(k)&&map[k].terrain!=='water'&&map[k].terrain!=='mountain'&&k!==s.cities[0].tile);hero.tile=tile;hero.mp=0;a=G.commit(a,G.freeze(s));
const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{for(const [width,height] of [[393,700],[320,568]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));const tag='/tmp/atlas-dialog-return-'+width;
 await p.addInitScript(save=>{const k='chrono-practice:chronicle-v1-save';if(!localStorage.getItem(k))localStorage.setItem(k,save)},saveText(a));
 await p.route(url+'**',async route=>{const q=new URL(route.request().url()).pathname;if(q==='/'||q==='/index.html')return route.fulfill({status:200,contentType:'text/html',body:readFileSync(root+'index.html','utf8').replace(/releases\/r[0-9a-z]+\//g,'')});try{return route.fulfill({path:root+q.slice(1)})}catch{return route.fulfill({status:404,body:'not found'})}});
 const L=x=>p.locator(x),click=async x=>L(x).first().click({timeout:30000}),screen=()=>L('#app').getAttribute('data-screen'),canvas=()=>L('#map').evaluate(c=>({w:c.width,h:c.height,pixels:c.toDataURL()}));
 await p.goto(url+'index.html?practice=1',{waitUntil:'domcontentloaded'});await L('#home-play:not([disabled])').waitFor({timeout:60000});await click('#home-play');
 if(await L('#dialog').evaluate(d=>d.open))await click('#close-dialog');
 await click('#more');await click('#dialog-content [data-do=unit-list]');await click('[data-do=unit-filter][data-mode=all]');await click('[data-do=unit-dialog][data-id="'+hero.id+'"]');assert.match(await L('#sheet').innerText(),/Atlas Jackson/);
 await p.waitForTimeout(250);
 const box=await L('#map').boundingBox();await p.mouse.move(box.x+box.width*.45,box.y+Math.min(110,box.height*.3));await p.mouse.down();await p.mouse.move(box.x+box.width*.72,box.y+Math.min(160,box.height*.4),{steps:8});await p.mouse.up();await p.waitForTimeout(300);
 const before=await canvas(),selectionBefore=await L('#sheet').innerText();await p.screenshot({path:tag+'-map-before.png'});
 await click('#tab-cities');assert.equal(await screen(),'cities');await click('[data-do=next-idle-city]');assert.match(await L('#dialog-content').innerText(),/City production/);await p.screenshot({path:tag+'-dialog.png'});await click('#close-dialog');
 const afterTab=await screen();if(afterTab!=='orders')await click('#tab-orders');await p.waitForTimeout(300);
 const after=await canvas(),selectionAfter=await L('#sheet').innerText();await p.screenshot({path:tag+'-map-after.png'});
 const sameCamera=before.w===after.w&&before.h===after.h&&before.pixels===after.pixels;
 // Explicit Locate must still deliberately switch to map and center/select the city.
 await click('#tab-cities');await click('[data-do=choose-city]');const locate=await screen(),located=await L('#sheet').innerText();assert.equal(locate,'orders');assert.match(located,new RegExp(s.cities[0].name));assert.equal(errors.length,0);
 console.log(JSON.stringify({width,height,beforeTab:'cities',afterTab,cameraSame:sameCamera,selectionBefore:selectionBefore.split('\n').slice(0,4),selectionAfter:selectionAfter.split('\n').slice(0,4),explicitLocate:locate,errors}));
 assert.equal(afterTab,'cities');assert.match(selectionAfter,/Atlas Jackson/);assert(sameCamera,'camera bitmap changed despite no navigation')
 await p.close();
}}finally{await b.close()}
