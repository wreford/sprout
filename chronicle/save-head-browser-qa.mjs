// Reproduce immediate refresh after gear use, using disposable practice fixtures only.
// CHROME=/path/to/chromium PLAYWRIGHT=/path/to/node_modules node save-head-browser-qa.mjs
import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';import {pathToFileURL,fileURLToPath} from 'node:url';import {join,resolve} from 'node:path';
const root=fileURLToPath(new URL('./',import.meta.url)),G=await import(pathToFileURL(root+'game-model.js')),P=await import(pathToFileURL(root+'atlas-pack.js')), {createEngine}=await import(pathToFileURL(root+'engine.js')),{saveText}=await import(pathToFileURL(root+'world-saves.js'));
const E=await createEngine(readFileSync(root+'game.sp','utf8')),{chromium}=createRequire(process.env.PLAYWRIGHT?join(resolve(process.env.PLAYWRIGHT),'x'):import.meta.url)('playwright');
const a=G.newArchive(824201,true,{id:'gateway',victory:'sandbox',guardianAid:1}),l=G.current(a),map=G.campaignMap(l),hero=s=>s.units.find(u=>u.type==='traveler'),s=G.clone(G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state);
Object.assign(hero(s),{hp:50,mp:3});s.backpack={version:1,items:[{id:'salve',type:'salve',source:'Recovered',charges:2},{id:'ward',type:'ward',source:'Gate',charges:1}],stash:[],claimed:[],gems:0,layout:{ward:{x:0,y:0,rot:0},salve:{x:2,y:0,rot:0}}};
const order=v=>Array.isArray(v)?v.map(order):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,order(v[k])])):v,canonical=v=>JSON.stringify(order(v));
const step=(s,a)=>{const r=G.transition(E,G.freeze(s),map,a);if(r.error)throw Error(r.error);return r.state};
const expected=step(step(s,{type:'gear-move',key:'salve',x:2,y:1}),{type:'gear-use',key:'salve'});
const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 for(const [width,height] of [[393,700],[320,568]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const data=saveText(G.commit(a,G.freeze(s)));await page.addInitScript(save=>{const k='chrono-practice:chronicle-v1-save';if(!localStorage.getItem(k))localStorage.setItem(k,save)},data);
  await page.route('http://guardian.test/**',async r=>{const u=new URL(r.request().url()),path=u.pathname==='/'?'/index.html':u.pathname;if(path==='/index.html')return r.fulfill({status:200,contentType:'text/html',body:readFileSync(root+'index.html','utf8').replace(/releases\/r[0-9a-z]+\//g,'')});try{return await r.fulfill({path:root+path.slice(1)})}catch{return r.fulfill({status:404,body:'not found'})}});
  await page.goto('http://guardian.test/index.html?practice=1',{waitUntil:'domcontentloaded'});await page.locator('#home-play:not([disabled])').waitFor({timeout:45000});await page.locator('#home-play').click();await page.waitForTimeout(250);if(await page.locator('#dialog').evaluate(d=>d.open))await page.locator('#close-dialog').click();
  await page.locator('#tab-history').click();await page.locator('[data-do=history-pane][data-mode=kit]').click();await page.locator('[data-do=atlas-pack]').first().click();await page.locator('[data-do=pack-select][data-key=salve]').first().click();const initial=await page.locator('.pack-inspector').innerText();if(!initial.includes('Place an edge beside Guardian charm'))throw Error(initial);
  await page.locator('[data-do=pack-move-mode][data-key=salve]').click();await page.locator('[data-do=pack-place][data-x="2"][data-y="1"]').click();
  const inspector=page.locator('.pack-inspector'),text=await inspector.innerText(),dims=await inspector.evaluate(e=>({width:e.clientWidth,scrollWidth:e.scrollWidth}));if(!text.includes('Guardian aid · linked')||!text.includes('Ward 0 → 8 through the enemy turn')||dims.scrollWidth>dims.width+1)throw Error(JSON.stringify({text,dims}));
  await inspector.scrollIntoViewIfNeeded();await page.locator('[data-do=gear-choose][data-key=salve]').click();await page.reload({waitUntil:'domcontentloaded'});await page.locator('#home-play:not([disabled])').waitFor({timeout:45000});
  
  const check=async()=>page.evaluate(async()=>{const {createSagaShelf}=await import('/saga-shelf.js'),{current}=await import('/game-model.js'),{packLayout,packCombos,packItems}=await import('/atlas-pack.js'),v=await createSagaShelf({key:'chrono-practice:chronicle-v1-save'}).load(),s=current(v.archive),h=s.units.find(u=>u.type==='traveler');return {items:packItems(s),layout:packLayout(s),combos:packCombos(s),hp:h.hp,mp:h.mp,ward:h.warded,guardianAid:s.guardianAid}});
  const want={items:P.packItems(expected),layout:P.packLayout(expected),combos:P.packCombos(expected),hp:hero(expected).hp,mp:hero(expected).mp,ward:hero(expected).warded,guardianAid:expected.guardianAid},actual=await check();if(canonical(actual)!==canonical(want))throw Error('Actual differs '+JSON.stringify({actual,want}));await page.reload({waitUntil:'domcontentloaded'});await page.locator('#home-play:not([disabled])').waitFor({timeout:45000});if(canonical(await check())!==canonical(want))throw Error('Reload differs');
  if(errors.length)throw Error(errors.join(';'));console.log(JSON.stringify({viewport:width+'x'+height,initial,text,dims,actual,exactAction:true,exactReload:true,errors}));await page.close();
 }
}finally{await browser.close()}
