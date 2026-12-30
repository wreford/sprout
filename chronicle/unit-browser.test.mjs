import {rulerInRoster} from './leaders.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {EXPANDED_ARM_KEYS} from './military.js'
import {catalogEntries,filterCatalog,catalogHtml,detailHtml,unitArt} from './unit-browser.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const s=G.newLanding(824201,{id:'sandbox',pace:'marathon',rivals:1})
const rows=catalogEntries(G,E,s)
test('catalog covers real roster, historical variants and recruitable companions once',()=>{
 assert.equal(rows.length,Object.entries(G.PROJECTS).filter(([k,p])=>!EXPANDED_ARM_KEYS.includes(k)&&!p.fieldCare&&(p.type==='unit'||p.type==='hero')).length+Object.keys(G.LEADERS).filter(k=>rulerInRoster(null,k)).length+Object.keys(G.COMPANIONS).length)
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 assert.equal(filterCatalog(rows,'signature').length,Object.keys(G.LEADERS).filter(k=>rulerInRoster(null,k)).length)
 assert.equal(filterCatalog(rows,'companion').length,Object.keys(G.COMPANIONS).length)
 for(const r of rows){assert(r.name&&r.description&&r.movement);for(const m of unitArt(r).matchAll(/art\/([\w.-]+\.webp)/g))assert(existsSync(new URL('art/'+m[1],import.meta.url)),m[1])}
})
test('locked and unique units use real campaign cost, tech, stats and valid restrictions',()=>{
 const r=rows.find(x=>x.id==='rifleman');assert.equal(r.cost,G.projectCost(E,s,'rifleman'));assert.equal(r.stats.attack,G.combatStats({type:'rifleman'},E).attack);assert.match(r.status,/Rifling/)
 assert(!r.buildable)
 const v=catalogEntries(G,E,{...s,leaderId:'hatshepsut'}),royal=v.find(x=>x.id==='signature-hatshepsut'),basic=v.find(x=>x.id==='builder');
 assert(royal.buildable);assert(!basic.buildable);assert.match(basic.status,/Royal architect/)
 assert.equal(royal.movement,G.movement({type:'builder',variant:'hatshepsut'}))
})
test('search, owned filter, detail stats and locate actions do not modify state',()=>{
 const before=JSON.stringify(s);assert.equal(filterCatalog(rows,'all','rifle infantry')[0].id,'rifleman')
 assert.equal(filterCatalog(rows,'civilian','rifle').length,0);assert(filterCatalog(rows,'owned').some(r=>r.type==='traveler'))
 const atlas=rows.find(r=>r.type==='traveler'),html=detailHtml(atlas);assert.match(html,/Atlas Jackson/);assert.match(html,/Locate/);assert(!html.includes('Production in'))
 assert.match(catalogHtml(rows,'all','<img>'),/&lt;img&gt;/);assert.equal(JSON.stringify(s),before)
})
