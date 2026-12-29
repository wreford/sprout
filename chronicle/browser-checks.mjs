// Real browser checks of the real game, at three phone widths and on its side.
//   node chronicle/browser-checks.mjs                 (from the repository)
//   CHROME=/path/to/chrome PLAYWRIGHT=/path/to/node_modules node chronicle/browser-checks.mjs
//   PAGES=2 for a slow computer (4 pages at once otherwise)
//   ONLY=390 node chronicle/browser-checks.mjs        (one screen: 320, 390, 430 or wide)
// Needs Playwright with Chromium. Without them it says so and skips; it installs
// nothing. The game runs from a release folder built for the run in a temporary
// place, as players get it, so a file that a release misses is noticed here.
// Nothing in chronicle/ is written. Pictures of failed checks: see SHOTS below.
import test from 'node:test';import assert from 'node:assert/strict';import http from 'node:http';
import {readFile,mkdtemp,rm,mkdir} from 'node:fs/promises';import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';
import {dirname,join,extname,resolve,sep} from 'node:path';import {fileURLToPath} from 'node:url';import {tmpdir} from 'node:os';
import {buildRelease,prepareSwitch} from './build-release.mjs';import {createEngine} from './engine.js';import * as G from './game-model.js';
import {watchStep} from './watch-model.js';import {packValue,readSave} from './world-saves.js';import {atlasJourneyStatus} from './atlas-journey.js';
import * as P from './atlas-pack.js';

const here=dirname(fileURLToPath(import.meta.url)),RELEASE='browser-checks',SHOTS=process.env.SHOTS||join(tmpdir(),'chronicle-browser-checks');
const SCREENS=[['320',320,568],['390',390,844],['430',430,932],['wide',844,390]].filter(([n])=>!process.env.ONLY||n===process.env.ONLY);
const KEY='chrono-practice:chronicle-v1-save';

function playwright(){
 for(const from of [process.env.PLAYWRIGHT&&join(resolve(process.env.PLAYWRIGHT),'x'),import.meta.url,join(process.cwd(),'x')].filter(Boolean))for(const name of ['playwright','playwright-core','@playwright/test'])try{return createRequire(from)(name).chromium}catch{}
 return null
}
let browser=null,why='';
const chromium=playwright();
if(!chromium)why='Playwright is not installed here.';
else try{browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:(process.env.CHROME_ARGS||'').split(' ').filter(Boolean)})}catch(e){why='The browser did not start: '+e.message.split('\n')[0]}

// ---- the game as players get it ----
const output=browser?await mkdtemp(join(tmpdir(),'chronicle-release-')):null;
let pages={},server=null,base='';
if(browser){
 await buildRelease(RELEASE,{root:here,output:join(output,RELEASE)});
 pages=await prepareSwitch(RELEASE,{root:here,output:join(output,RELEASE)});
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.sp':'text/plain','.json':'application/json','.webmanifest':'application/json','.mp3':'audio/mpeg'};
 server=http.createServer(async(q,a)=>{
  let path=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/chronicle\//,'');if(!path)path='index.html';
  try{
   const root=path.startsWith('releases/')?output:here,file=resolve(root,path.startsWith('releases/')?path.slice(9):path);
   if(!file.startsWith(root+sep))throw Error('outside');
   const body=Object.hasOwn(pages,path)?pages[path]:await readFile(file);
   a.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream','cache-control':'no-store'});a.end(body)
  }catch{a.writeHead(404);a.end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/chronicle/'
}
test.after(async()=>{await browser?.close();server?.close();if(output)await rm(output,{recursive:true,force:true})});

// ---- a played campaign, found by playing, so it follows the rules of the day ----
let engine=null;const saves={};
if(browser){
 engine=await createEngine(readFileSync(join(here,'game.sp'),'utf8'));
 const WANTED=['orders','gate','enter','search','court'];
 for(let seed=7;seed<60&&!WANTED.every(k=>saves[k]);seed++){
  // The same rules as a journey begun today.
  let a=G.newArchive(seed,true,{openingPace:1,tacticalRules:2,id:'gateway',size:'compact',rivals:4,pace:'standard',victory:'sandbox',turnLimit:200,culture:true,cityStateDensity:'normal'}),s=G.current(a);const map=G.campaignMap(s);
  if(s.landing)s=G.transition(engine,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state;a=G.commit(a,s);
  for(let i=0;i<26&&!s.victory;i++){
   // A cache that Atlas can search deeper, and a court with something to exchange.
   const find=G.pendingFinds(s).length===1&&G.pendingFinds(s)[0],ruin=find&&G.ruinAdventure(s,find);
   if(!saves.search&&ruin?.located&&ruin.meaningful&&!ruin.searched){
    // Atlas is set down beside the ruin for the check; the walk there is no part of it.
    const spot=G.geometryOf(s).adjacent(find.tile).find(k=>s.explored.includes(k)&&!['water','mountain'].includes(map[k].terrain)&&![...s.units,...s.rivals.flatMap(r=>r.units||[])].some(u=>u.tile===k)),q=G.clone(s),hero=q.units.find(u=>u.type==='traveler');
    if(hero&&spot!==undefined){hero.tile=spot;hero.mp=Math.max(1,hero.mp);if(G.ruinAdventure(q,find).canSearch)saves.search=packValue(G.commit(a,G.freeze(q),true))}
   }
   if(!saves.court&&s.rivals.some((r,j)=>!r.war&&G.courtOptions(engine,s,j).length))saves.court=packValue(a);
   s=watchStep(engine,s,map,'balanced').state;a=G.commit(a,s,true);
   const count=kind=>G.bulkOrderPlan(engine,s,map,kind,0).eligible.length,atlas=atlasJourneyStatus(engine,s,map);
   // The treasury is filled for the check; everything else was played.
   if(!saves.orders&&count('upgrade')&&count('rush'))saves.orders=packValue(G.commit(a,G.freeze({...G.clone(s),gold:900}),true));
   if(!saves.gate&&atlas.action?.type==='move'&&!atlas.on)saves.gate=packValue(a);
   if(!saves.enter&&atlas.action?.type==='move'){
    // Atlas walks on by herself until she stands before an open gate.
    let b=a,q=s;for(let n=0;n<12;n++){
     const next=atlasJourneyStatus(engine,q,map).action;if(next?.type==='expedition-open'){saves.enter=packValue(b);break}
     const r=next&&G.transition(engine,q,map,next),done=r&&!r.error?r.state:G.transition(engine,q,map,{type:'turn'}).state;if(!done||done.victory)break;q=done;b=G.commit(b,q,true)
    }
   }
   if(WANTED.every(k=>saves[k]))break
  }
 }
}

// ---- helpers ----
const wait=(p,ms)=>p.waitForTimeout(ms);
async function open([name,width,height],save=null){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true}),p=await context.newPage();p.setDefaultTimeout(15000);
 p.trouble=[];p.pictures=[];p.screen=name;const lost=(why,url)=>{const file=url.replace(base,'');(/(^|\/)art\//.test(file)?p.pictures:p.trouble).push(why+': '+file)};
 p.on('pageerror',e=>p.trouble.push('error: '+e.message));
 p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))p.trouble.push('console: '+m.text())});
 p.on('response',r=>{if(r.status()>=400)lost('missing file',r.url())});
 p.on('requestfailed',r=>{if(!/ERR_ABORTED/.test(r.failure()?.errorText||''))lost('failed file',r.url())});
 if(save){await p.goto(base+'art/emblem.svg');await p.evaluate(([k,v])=>localStorage.setItem(k,v),[KEY,save])}
 await p.goto(base+'?practice=1');await p.waitForSelector('#home-play:not([disabled])');return p
}
const enter=async p=>{await p.click('#home-play');await p.waitForFunction(()=>document.getElementById('home-screen').hidden);await wait(p,300)};
const gold=async p=>Number((await p.textContent('#gold')).replace(/[^\d-]/g,''));
const turn=async p=>Number(await p.textContent('#turn'));
// The saved campaign, not the screen: what a reload would bring back.
const saved=async p=>{const a=readSave(await p.evaluate(k=>localStorage.getItem(k),KEY));return {a,s:G.current(a)}};
const close=async p=>{if(await p.locator('dialog[open]').count()){await p.click('#close-dialog');await wait(p,120)}};
// Since 1.06 the History tab opens on Atlas’s Journal; the timeline is in the menu, under Advanced.
const timeline=async p=>{await close(p);await p.click('#more');await p.click('dialog[open] [data-do=game-menu-tab][data-key=tools]');await p.click('dialog[open] .advanced-menu>summary');await p.click('dialog[open] [data-do=history-tools]');await wait(p,350)};
const tab=async(p,name)=>{await close(p);await p.click('#tab-'+name);await wait(p,350)};
async function menu(p,section,action){await close(p);await p.click('#more');await p.click('dialog[open] [data-do=game-menu-tab][data-key='+section+']');await p.click('dialog[open] [data-do='+action+']');await wait(p,250)}
// Nothing sticks out sideways, and no button lies outside the screen.
async function fits(p,where){
 const bad=await p.evaluate(()=>{
  const w=innerWidth,out=[],doc=document.documentElement;if(doc.scrollWidth>w+1)out.push('the page is '+doc.scrollWidth+' px wide on a '+w+' px screen');
  const top=document.querySelector('dialog[open]')||document.getElementById('app'),slides=e=>{for(let q=e.parentElement;q&&q!==document.body;q=q.parentElement)if(['auto','scroll'].includes(getComputedStyle(q).overflowX)&&q.scrollWidth>q.clientWidth+1)return q;return null};
  for(const e of top.querySelectorAll('button,input,select,h2,h3,p,strong')){if(!e.getClientRects().length||e.closest('[hidden]'))continue;const r=e.getBoundingClientRect();if(r.width<1||r.right<=w+1&&r.left>=-1)continue;if(slides(e)?.matches('.nav,.subtabs,.menu-tabs,.codex-filters,[role=tablist]'))continue;out.push(e.tagName.toLowerCase()+' "'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,40)+'" from '+Math.round(r.left)+' to '+Math.round(r.right))}
  return out.slice(0,6)
 });
 assert.deepEqual(bad,[],where+' does not fit '+p.screen)
}
// Every picture on the screen: named, asked for, and really there.
async function pictures(p,where){
 const bad=await p.evaluate(async()=>{
  const out=[],files=new Set(),top=document.querySelector('dialog[open]')||document.getElementById('app');
  for(const e of top.querySelectorAll('*')){
   if(!e.getClientRects().length)continue;
   if(e.tagName==='IMG'){files.add(e.src);continue}
   const image=getComputedStyle(e).backgroundImage,found=[...image.matchAll(/url\("([^"]+)"\)/g)].map(m=>m[1]).filter(u=>!u.startsWith('data:'));
   for(const u of found)files.add(u);
   if(!found.length&&e.matches('.picture-card,.codex-figure,.dimension-art'))out.push('no picture on '+e.className)
  }
  await Promise.all([...files].map(async u=>{const i=new Image();i.src=u;try{await i.decode()}catch{out.push('does not load: '+u.replace(document.baseURI.replace(/[^/]*$/,''),''))}}));
  return {out:[...new Set(out)],seen:files.size}
 });
 // Noted for the last check of the screen, so one missing picture hides nothing.
 p.pictures.push(...bad.out.map(q=>q+' ('+where+')'));return bad.seen
}
const kindOf=async(p,kind)=>{await p.click('dialog[open] [data-do=project-tab][data-mode='+kind+']');await wait(p,200)};
const cases=[];const check=(name,save,run)=>cases.push({name,save,run});

check('a new journey: home, settings, landing, first city',null,async p=>{
 await fits(p,'home');await pictures(p,'home');await enter(p);await fits(p,'the landing');
 const before=await saved(p);assert(before.s.landing||before.s.cities.length===0,'a new practice starts before its first city');
 await p.click('#next');await p.waitForFunction(()=>document.getElementById('next').dataset.kind!=='landing'&&!/Found city/.test(document.getElementById('next-text').textContent));await wait(p,400);
 const after=await saved(p);assert.equal(after.s.cities.length,1);assert.equal(after.s.gold,before.s.gold,'founding is free');await fits(p,'the first city');
 await menu(p,'tools','new').catch(async()=>{await p.click('dialog[open] .advanced-menu summary');await p.click('dialog[open] [data-do=new]');await wait(p,250)});
 await fits(p,'the new journey menu');await pictures(p,'the new journey menu')
});
check('city production: choose, queue, remove; no gold is spent','orders',async p=>{
 const start=await gold(p),first=(await saved(p)).s.cities[0];
 await tab(p,'cities');await fits(p,'Cities');await pictures(p,'Cities');
 await p.click('[data-do=project-dialog][data-id="'+first.id+'"]');await wait(p,250);
 for(const mode of ['unit','building','megaproject']){await kindOf(p,mode);await fits(p,'production · '+mode);await pictures(p,'production · '+mode)}
 await kindOf(p,'unit');
 const choice=p.locator('dialog[open] [data-do=project]:not([disabled])').first(),wanted=await choice.getAttribute('data-project');await choice.click();await wait(p,300);
 let c=(await saved(p)).s.cities.find(q=>q.id===first.id);assert.equal(c.project,wanted);
 await tab(p,'cities');await p.click('[data-do=project-dialog][data-id="'+first.id+'"]');await p.click('dialog[open] [data-do=queue-mode][data-mode=queue]');await wait(p,200);
 const had=(c.queue||[]).length,later=p.locator('dialog[open] [data-do=queue-project]:not([disabled])').first();if(await later.count()){await later.click();await wait(p,300);c=(await saved(p)).s.cities.find(q=>q.id===first.id);assert.equal(c.queue.length,had+1);
  if(!await p.locator('dialog[open]').count()){await tab(p,'cities');await p.click('[data-do=project-dialog][data-id="'+first.id+'"]')}
  await fits(p,'the queue');await p.locator('dialog[open] [data-do=queue-remove]').last().click();await wait(p,300);c=(await saved(p)).s.cities.find(q=>q.id===first.id);assert.equal(c.queue.length,had)}
 assert.equal(await gold(p),start,'choosing production costs no gold')
});
for(const kind of ['rush','upgrade'])check('bulk '+kind+': quote, reserve, cancel, confirm once','orders',async p=>{
 const start=await gold(p),h=(await saved(p)).a.branches[0].history.length;
 const openQuote=async()=>{await close(p);await p.click('#gold-budget');await p.click('dialog[open] [data-do=bulk-open][data-kind='+kind+']');await wait(p,200)};
 await openQuote();await fits(p,'the '+kind+' quote');
 for(const keep of [100,0]){await p.click('dialog[open] [data-do=bulk-reserve][data-id="'+keep+'"]');await wait(p,120);assert.equal(await gold(p),start,'looking costs nothing')}
 const input=p.locator('#bulk-reserve');await input.fill(String(start));await input.dispatchEvent('change');await wait(p,150);
 assert.equal(await p.locator('dialog[open] [data-do=bulk-confirm]:not([disabled])').count(),0,'nothing can be bought when all gold is kept');
 await close(p);assert.equal(await gold(p),start,'closing costs nothing');assert.equal((await saved(p)).s.gold,start);
 await openQuote();await p.click('dialog[open] [data-do=bulk-reserve][data-id="0"]');await wait(p,150);
 const map=G.campaignMap((await saved(p)).s),plan=G.bulkOrderPlan(engine,(await saved(p)).s,map,kind,0);assert(plan.orders.length>0);
 const button=p.locator('dialog[open] [data-do=bulk-confirm]');await button.dblclick().catch(()=>{});await wait(p,400);
 assert.equal(await gold(p),start-plan.total,'a double tap pays the quote once');assert.equal((await saved(p)).s.gold,start-plan.total);assert.equal((await saved(p)).a.branches.length,1);assert((await saved(p)).a.branches[0].history.length<=h+1)
});
check('repeat production: on, kept after a reload, off','orders',async p=>{
 const start=await gold(p),id=(await saved(p)).s.cities[0].id,city=async()=>(await saved(p)).s.cities.find(c=>c.id===id),dialog=async()=>{await tab(p,'cities');await p.click('[data-do=project-dialog][data-id="'+id+'"]');await wait(p,200)};
 await dialog();await kindOf(p,'unit');
 if(G.PROJECTS[(await city()).project]?.type!=='unit'){await p.locator('dialog[open] [data-do=project]:not([disabled])').first().click();await wait(p,250);await dialog()}
 const project=(await city()).project;await p.click('dialog[open] [data-do=repeat-project]');await wait(p,250);assert.equal((await city()).repeatProject,project);await fits(p,'repeat production');
 await p.reload();await p.waitForSelector('#home-play:not([disabled])');await enter(p);assert.equal((await city()).repeatProject,project);
 await dialog();await p.click('dialog[open] [data-do=repeat-project]');await wait(p,250);assert.equal((await city()).repeatProject,undefined);assert.equal(await gold(p),start)
});
check('the unit roster and the Codex, every filter and one page','orders',async p=>{
 const start=await gold(p);await menu(p,'manage','unit-list');
 for(const f of ['ready','all','auto','held']){await p.click('dialog[open] [data-do=unit-filter][data-mode='+f+']');await wait(p,150);await fits(p,'Units · '+f);await pictures(p,'Units · '+f)}
 await p.click('dialog[open] [data-do=unit-filter][data-mode=all]');assert(await p.locator('dialog[open] button').count()>4);
 await p.click('dialog[open] [data-do=unit-codex]');await wait(p,300);let seen=0;
 const filters=await p.locator('dialog[open] [data-do=codex-filter]').evaluateAll(b=>b.map(e=>e.dataset.mode||e.dataset.key||e.dataset.filter));
 for(let i=0;i<Math.max(1,filters.length);i++){if(filters.length)await p.locator('dialog[open] [data-do=codex-filter]').nth(i).click();await wait(p,200);await fits(p,'Codex · '+filters[i]);seen+=await pictures(p,'Codex · '+filters[i])}
 assert(seen>0,'the Codex shows pictures');await p.locator('dialog[open] [data-do=codex-filter]').first().click();await p.locator('dialog[open] [data-do=codex-detail]').first().click();await wait(p,250);await fits(p,'a Codex page');await pictures(p,'a Codex page');
 assert.equal(await gold(p),start)
});
check('Rivals, Society and Research show all their pictures','orders',async p=>{
 for(const name of ['intel','society','research']){await tab(p,name);await fits(p,name);await pictures(p,name)}
 await tab(p,'intel');assert((await p.locator('#sheet .picture-card').count())>=(await saved(p)).s.rivals.length,'a portrait for every rival');
 await tab(p,'society');for(const mode of await p.locator('#sheet [data-do=society-pane]').evaluateAll(b=>b.map(e=>e.dataset.mode))){await p.click('#sheet [data-do=society-pane][data-mode='+mode+']');await wait(p,200);await fits(p,'Society · '+mode);await pictures(p,'Society · '+mode)}
});
check('Atlas’s gate: look, travel, stop; no charge or gold is used','gate',async p=>{
 const before=(await saved(p)).s,start=await gold(p),hero=before.units.find(u=>u.type==='traveler').id;
 const gates=async()=>{if(!await p.locator('[data-do=atlas-gates]:visible').count()){await menu(p,'manage','unit-list');await p.click('dialog[open] [data-do=unit-filter][data-mode=all]');await p.click('dialog[open] .unit-roster-row[data-id="'+hero+'"]');await wait(p,300);await close(p)}await p.locator('[data-do=atlas-gates]:visible').first().click();await wait(p,250)};
 await gates();
 await fits(p,'the gates menu');await pictures(p,'the gates menu');await p.locator('dialog[open] [data-do=locate-gate]').first().click();await wait(p,300);await fits(p,'a gate on the map');
 await gates();await p.locator('dialog[open] [data-do=atlas-gate-step]').first().click();await wait(p,900);
 let s=(await saved(p)).s;const at=q=>q.units.find(u=>u.type==='traveler')?.tile;assert.notEqual(at(s),at(before),'Atlas sets off');assert.equal(G.travelerStatus(s).charge,G.travelerStatus(before).charge);
 await close(p);const stop=p.locator('[data-do=atlas-journey-stop]').first();if(await stop.count()&&await stop.isVisible()){await stop.click();await wait(p,300);assert.equal(at((await saved(p)).s),at(s))}
 assert.equal(await gold(p),start)
});
check('through the gate: the world’s painting, leave, enter once','enter',async p=>{
 const before=(await saved(p)).s,seen=before.expeditions?.length||0,hero=before.units.find(u=>u.type==='traveler').id;
 const enterGate=async()=>{await close(p);if(!await p.locator('[data-do=atlas-gate-step]:visible').count()){await menu(p,'manage','unit-list');await p.click('dialog[open] [data-do=unit-filter][data-mode=all]');await p.click('dialog[open] .unit-roster-row[data-id="'+hero+'"]');await wait(p,300);await close(p)}await p.locator('[data-do=atlas-gate-step]:visible').first().click();await wait(p,350)};
 await enterGate();assert(await p.locator('dialog[open] .dimension-art').count(),'the world beyond the gate has a painting');await fits(p,'the world beyond the gate');await pictures(p,'the world beyond the gate');
 await close(p);let s=(await saved(p)).s;assert.equal(s.expeditions?.length||0,seen,'leaving costs nothing');assert.equal(G.travelerStatus(s).charge,G.travelerStatus(before).charge);assert.equal(s.gold,before.gold);
 await enterGate();await p.locator('dialog[open] [data-do=expedition-choose]').first().dblclick().catch(()=>{});await wait(p,500);
 s=(await saved(p)).s;assert.equal(s.expeditions.length,seen+1,'one visit, also after a double tap');await fits(p,'after the expedition');await pictures(p,'after the expedition')
});
check('the timeline: look back, return, fork; the present stays','orders',async p=>{
 const before=await saved(p),now=await turn(p);await timeline(p);await fits(p,'Timeline');
 await p.locator('#timeline-slider').evaluate(e=>{e.value='2';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await wait(p,200);
 await p.locator('[data-do=preview-history]').first().click();await wait(p,350);await fits(p,'an earlier turn');assert.equal((await saved(p)).s.turn,now,'looking back changes nothing');
 await p.locator('[data-do=return-current]').first().click();await wait(p,250);assert.equal(await turn(p),now);
 await timeline(p);await p.locator('#timeline-slider').evaluate(e=>{e.value='2';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await p.locator('[data-do=fork]').first().click();await wait(p,400);
 const after=await saved(p);assert.equal(after.a.branches.length,before.a.branches.length+1);assert.deepEqual(after.a.branches[0].history.at(-1),before.a.branches[0].history.at(-1),'the first history is untouched');
 for(const mode of ['journal','kit','saga']){await tab(p,'history');const b=p.locator('#sheet [data-do=history-pane][data-mode='+mode+']');if(await b.count()){await b.first().click();await wait(p,200)}await fits(p,'History · '+mode);await pictures(p,'History · '+mode)}
});

// Atlas herself, chosen in the roster.
const atlas=async p=>{const hero=(await saved(p)).s.units.find(u=>u.type==='traveler').id;await menu(p,'manage','unit-list');await p.click('dialog[open] [data-do=unit-filter][data-mode=all]');await p.click('dialog[open] .unit-roster-row[data-id="'+hero+'"]');await wait(p,300);await close(p)};
const gear=s=>P.packItems(s).map(x=>x.id+':'+x.charges).sort();
check('the pack: turn, move, pack for me, store, take back; charges stay','orders',async p=>{
 const before=(await saved(p)).s,start=gear(before),opened=async()=>{await atlas(p);await p.click('[data-do=atlas-pack]:visible');await wait(p,200)},now=async()=>(await saved(p)).s;
 assert(start.length>0,'Atlas carries gear');await opened();await fits(p,'the pack');await pictures(p,'the pack');
 const turnable=p.locator('dialog[open] [data-do=pack-rotate]:not([disabled])');if(await turnable.count()){const was=JSON.stringify(P.packLayout(await now()));await turnable.first().click();await wait(p,250);assert.notEqual(JSON.stringify(P.packLayout(await now())),was,'the item turns')}
 await p.locator('dialog[open] [data-do=pack-move-mode]').first().click();await wait(p,200);const spot=p.locator('dialog[open] [data-do=pack-place]');if(await spot.count()){await spot.last().click();await wait(p,250)}
 await p.click('dialog[open] [data-do=pack-auto]');await wait(p,250);assert.deepEqual(gear(await now()),start,'moving gear changes no charge');
 const item=p.locator('dialog[open] [data-do=gear-leave]:not([disabled])').first(),id=await item.getAttribute('data-key');await item.click();await wait(p,300);
 let s=await now();assert(!P.packItems(s).some(x=>x.id===id));assert.equal([...P.stashItems(s),...P.packLoot(s)].filter(x=>x.id===id).length,1,'stored gear is kept once');
 await p.reload();await p.waitForSelector('#home-play:not([disabled])');await enter(p);s=await now();assert.equal([...P.stashItems(s),...P.packLoot(s)].filter(x=>x.id===id).length,1,'also after a reload');
 await opened();const finds=p.locator('dialog[open] [data-do=gear-take]:not([disabled])');if(await finds.count()){const key=await finds.first().getAttribute('data-key');await finds.first().dblclick().catch(()=>{});await wait(p,300);s=await now();assert.equal(P.packItems(s).filter(x=>x.id===key).length,1,'a double tap packs one')}
 assert(P.slotsUsed(P.packItems(s))<=P.PACK_CAPACITY);assert.equal(s.gold,before.gold);await fits(p,'the pack after changes');
 await p.click('dialog[open] [data-do=sanctuary]');await wait(p,250);await fits(p,'the sanctuary');await pictures(p,'the sanctuary')
});
check('a ruin: search deeper, wait a turn, take the promised gear once','search',async p=>{
 const s0=(await saved(p)).s,find=G.pendingFinds(s0)[0],better=G.ruinAdventure(s0,find).better,open=async()=>{await menu(p,'atlas','opening-menu');if(!await p.locator('dialog[open] .opening-copy').count())await p.click('dialog[open] [data-do=opening-detail]');await wait(p,200)};
 await open();await fits(p,'the ruin');await pictures(p,'the ruin');await p.locator('dialog[open] [data-do=ruin-search]').dblclick().catch(()=>{});await wait(p,300);
 let s=(await saved(p)).s;assert(G.ruinAdventure(s,G.pendingFinds(s).find(q=>q.key===find.key)).waiting,'the search has begun');assert.equal(s.gold,s0.gold,'searching costs no gold');assert.deepEqual(gear(s),gear(s0));
 await open();assert.equal(await p.locator('dialog[open] [data-do=opening-choose]').count(),0,'nothing to take before the next turn');
 await menu(p,'manage','review-turn');await p.click('dialog[open] [data-do=end-anyway]');await p.waitForFunction(t=>Number(document.getElementById('turn').textContent)===t,s0.turn+1);await wait(p,500);
 await open();const shown=await p.textContent('dialog[open] .ruin-loot strong');await p.click('dialog[open] label:has(input[name=find-loot-mode][value=pack])');await p.locator('dialog[open] [data-do=opening-choose]').first().dblclick().catch(()=>{});await wait(p,400);
 s=(await saved(p)).s;const got=[...P.packItems(s),...P.packLoot(s)].filter(x=>x.id===better.id);assert.equal(got.length,1,'the gear comes once');assert.equal(P.gearStats(got[0]).name,shown);assert.equal(P.gearStats(got[0]).affix,P.gearStats(better).affix,'as good as the search promised');
 assert.equal(G.allFinds(s).filter(q=>q.key===find.key&&q.resolved!==undefined).length,1)
});
check('at court: an exchange pays once; war asks first','court',async p=>{
 const s0=(await saved(p)).s,j=s0.rivals.findIndex((r,j)=>!r.war&&G.courtOptions(engine,s0,j).length),offers=G.courtOptions(engine,s0,j),deal=offers[0],court=async()=>{await tab(p,'intel');await p.click('#sheet [data-do=diplomacy][data-id="'+j+'"]');await wait(p,250)};
 await court();await fits(p,'the court');await pictures(p,'the court');await p.locator('dialog[open] [data-do=court-exchange][data-kind="'+deal.kind+'"]').dblclick().catch(()=>{});await wait(p,350);
 let s=(await saved(p)).s;assert.equal(s.gold,s0.gold+(deal.gold||0));assert.equal(s.science,s0.science+(deal.science||0),'the promised science, once');assert(!G.courtOptions(engine,s,j).some(o=>o.kind===deal.kind),'the same exchange is over');
 await court();assert.equal(await p.locator('dialog[open] [data-do=court-exchange][data-kind="'+deal.kind+'"]').count(),0);
 const war=async()=>(await saved(p)).s.rivals[j].war;await p.click('dialog[open] [data-do=declare-war]');await wait(p,250);assert(!await war(),'one tap starts no war');await fits(p,'the question before a war');
 await p.click('dialog[open] [data-do=diplomacy]');await wait(p,200);await p.click('dialog[open] [data-do=declare-war]');await wait(p,200);await p.click('dialog[open] [data-do=declare-war][data-mode=sure]');await wait(p,300);assert(await war(),'a second tap does')
});
check('every page has a way back, and no tap goes astray','orders',async p=>{
 await tab(p,'orders');if(await p.locator('#map-tools-toggle').isVisible())await p.click('#map-tools-toggle');const map=await p.locator('#mini-toggle').boundingBox();await p.touchscreen.tap(map.x+map.width/2,map.y+map.height/2);await wait(p,250);assert.equal(await p.getAttribute('#mini-toggle','aria-pressed'),'true','the overview map opens, and nothing lies over its button');
 await menu(p,'atlas','saga-mastery');await fits(p,'Permanent mastery');assert(await p.locator('dialog[open] button:visible').count()>0,'Permanent mastery can be left');await p.locator('dialog[open] button:visible').first().click();await wait(p,150);assert.equal(await p.locator('dialog[open]').count(),0);
 await tab(p,'history');await p.click('#sheet [data-support=journal]');await wait(p,200);assert.equal(await p.locator('dialog[open]').count(),1,'Stories of the gateways opens');await fits(p,'Stories of the gateways');
 await menu(p,'manage','automation');
 for(const [mode,id] of [['units','auto-scouts'],['military','auto-military'],['economy','auto-reserve']]){await p.click('dialog[open] [data-do=auto-tab][data-mode='+mode+']');await wait(p,200);const seen=await p.locator('#'+id).evaluate(e=>{const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.left+r.width/2,r.top+Math.min(9,r.height/2));return q===e||!!q?.contains(e)});assert(seen,'the first setting of '+mode+' is in view')}
});

for(const screen of SCREENS)test(screen[0]+' · '+screen[1]+' × '+screen[2],{skip:browser?false:why+' See the top of this file.',concurrency:Number(process.env.PAGES)||4},async t=>{
 const lost=new Set();
 await Promise.all(cases.map(({name,save,run})=>t.test(name,async()=>{
  assert(!save||saves[save],'no played campaign fits this check');
  const p=await open(screen,save?saves[save]:null);
  try{if(save)await enter(p);await run(p);assert.deepEqual([...new Set(p.trouble)],[],'errors on the way')}
  catch(e){await mkdir(SHOTS,{recursive:true});const file=join(SHOTS,screen[0]+'-'+name.replace(/[^a-z]+/gi,'-').slice(0,40)+'.png');await p.screenshot({path:file}).catch(()=>{});const missing=[...new Set(p.trouble)];e.message+='\npicture: '+file+(missing.length?'\nalso: '+missing.slice(0,5).join('; '):'');throw e}
  finally{for(const q of p.pictures)lost.add(q);await p.context().close()}
 })));
 await t.test('every picture on all these screens loads',()=>assert.deepEqual([...lost].sort(),[]))
});
