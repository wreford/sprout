import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advancedJournalActions} from './journal-view.js';
const src=readFileSync(new URL('game.js',import.meta.url),'utf8');
const menuSource=src.slice(src.indexOf('const menuSections='),src.indexOf('function help(){'));
const render=(section,{practice=false,landing=false,victory='',undo=false}={})=>{
 let result='';
 const f=new Function('PRACTICE','state','safe','$','G','dialog','undoButton','advancedJournalActions',menuSource+'\nreturn gameMenu');
 f(practice,{turn:7,landing,victory},String,()=>({textContent:'5060 BCE'}),{gamePace:()=>({name:'Marathon'})},html=>result=html,()=>undo?'<button data-do="undo-order">Undo last order</button>':'',advancedJournalActions)(section);
 return result
};
const actions=h=>[...h.matchAll(/data-do="([^"]+)"/g)].map(m=>m[1]).filter(a=>a!=='game-menu-tab');
test('only two pages; normal game stays concise and no duplicate main-tab shortcuts',()=>{
 const h=render('game');
 assert.deepEqual([...h.matchAll(/data-key="([^"]+)"/g)].map(m=>m[1]),['game','tools']);
 assert.deepEqual(actions(h),['home','unit-list','automation','review-turn','help']);
 for(const key of ['atlas-journal','traveler-kit','saga-show','saga-mastery','opening-menu','megas','unit-codex','victory-paths','map-key'])assert(!actions(h).includes(key),key);
 assert.equal(render('manage'),h);assert.equal(render('atlas'),h);
 assert(actions(render('game',{undo:true})).includes('undo-order'));
 assert(!actions(render('game',{landing:true})).includes('review-turn'));
 assert(!actions(render('game',{victory:'Won'})).includes('review-turn'))
});
test('all preferences and tools retain their existing actions, and advanced is closed by default',()=>{
 for(const practice of [false,true]){
  const h=render('tools',{practice}),[normal,advanced]=h.split('<details class="advanced-menu">');
  assert.equal(advanced!==undefined,true);assert.deepEqual(actions(normal),['sound','reminders','campaign-backup']);
  assert.match(normal,/data-support="report"/);
  assert.deepEqual(actions(advanced),['history-tools','watch','programming','metrics','sim',practice?'new':'practice-game']);
  assert(!h.includes('open>'));assert(!h.includes('pace-menu'));
  assert.equal(actions(render('game',{practice})).includes('main-campaign'),practice)
 }
});
test('removed duplicates remain navigable through their actual parent surfaces, without mode loss',()=>{
 const saga=readFileSync(new URL('saga-view.js',import.meta.url),'utf8'),journal=readFileSync(new URL('journal-view.js',import.meta.url),'utf8'),html=readFileSync(new URL('index.html',import.meta.url),'utf8');
 assert.match(saga,/masterySummaryHtml\(archive\)/);assert.match(journal,/\['kit','Relics/);assert.match(journal,/\['saga','Expedition']/);
 assert.match(src,/class="choice city-megas" data-do="megas"/);
 assert.match(src,/data-do="unit-codex"><span>Illustrated unit encyclopedia/);
 assert.match(src,/id="score-breakdown"|class="score-breakdown"[\s\S]*data-do="victory-paths"/);
 assert.match(html,/id="map-key"/);
 const help=src.slice(src.indexOf('function help(){'),src.indexOf("document.addEventListener('change'",src.indexOf('function help(){')));
 assert.match(help,/data-do="map-key"/);assert.doesNotMatch(help,/data-do="new"/);
 for(const a of [...actions(render('game',{practice:true,undo:true})),...actions(render('tools',{practice:true})),...actions(render('tools'))])assert(src.includes("case '"+a+"'"),'missing handler: '+a)
});
