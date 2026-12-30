import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {journalTabs,adventureJournal,questJournalHtml,advancedJournalActions,timelineWorkshop,visibleJournalPane} from './journal-view.js'

const entry=i=>({title:'Discovery '+i,text:'Atlas remembers <this> & that',art:'entry.webp',turn:i+1})
test('ordinary journal uses only story, relic and expedition pages',()=>{
 assert.equal(visibleJournalPane('timeline'),'journal')
 assert.equal(visibleJournalPane('other'),'journal')
 assert.equal(visibleJournalPane('saga'),'saga')
 const h=journalTabs('journal',6)
 assert.equal((h.match(/data-do="history-pane"/g)||[]).length,3)
 assert.match(h,/data-mode="journal" aria-pressed="true"/)
 assert.match(h,/Relics · 6/)
 assert.doesNotMatch(h,/Timeline|Snapshot|Branch/i)
})
test('adventure journal shows real recent reflections, hides older under review and keeps lore and events',()=>{
 const h=adventureJournal({entries:[0,1,2,3,4].map(entry),turn:9,voice:false,arrival:'ARRIVAL',opening:'FINDS',gallery:'ART',field:'FIELD',log:[{turn:9,text:'A city <grew>'}]})
 assert.match(h,/Atlas’s journal/)
 assert.match(h,/Thoughts off/)
 assert.match(h,/Atlas remembers &lt;this&gt; &amp; that/)
 assert.match(h,/<details class="journal-fold"><summary>Earlier memories · 2<\/summary>/)
 assert.equal((h.match(/atlas-journal-entry/g)||[]).length,5)
 for(const content of ['ARRIVAL','FINDS','ART','FIELD','A city &lt;grew&gt;','Stories of the gateways'])assert(h.includes(content),content)
 assert.doesNotMatch(h,/timeline-slider|data-do="fork"|data-do="branch"|snapshot/)
})
test('advanced settings keep the timeline workshop and no pace changer',()=>{
 assert.deepEqual(advancedJournalActions(false,'Marathon').map(row=>row[0]),['history-tools'])
 assert.deepEqual(advancedJournalActions(true,'Standard').map(row=>row[0]),['history-tools'])
 const state=turn=>({turn,score:12,cities:[{}]}),hist=[state(1),state(2)],branch={name:'Origin',history:hist}
 const h=timelineWorkshop({branch,hist,timeline:0,current:hist[1],branches:[branch,{name:'Alt <2>',history:[state(1)]}],active:0,echoes:'ECHO'})
 for(const value of ['Timeline workshop','Back to journal','timeline-slider','Turn 1 · snapshot','Turn 2 · current','data-do="preview-history"','data-do="fork"','Fork from turn 1','data-do="branch"','Alt &lt;2&gt;','ECHO'])assert(h.includes(value),value)
 assert.match(timelineWorkshop({branch,hist,timeline:0,current:hist[1],branches:Array(8).fill(branch),active:0}),/data-do="fork" class="primary" disabled/)
})
test('real entry point uses the journal by default and advanced tools stay behind Settings',()=>{
 const game=readFileSync(new URL('game.js',import.meta.url),'utf8'),html=readFileSync(new URL('index.html',import.meta.url),'utf8')
 assert.match(html,/id="tab-history" role="tab"[^>]*aria-label="Journal" title="Journal"/)
 assert.match(game,/historyPane='journal'/)
 assert.match(game,/function chooseTab\(t,pane='journal'\)/)
 assert.match(game,/if\(historyPane==='timeline'\)\{[\s\S]*?return timelineWorkshop\(/)
 assert.match(game,/case 'history-tools':dlg\.close\(\);chooseTab\('history','timeline'\)/)
 assert.match(game,/<summary>Advanced modes and tools<\/summary>['+]\+?advancedJournalActions/)
 assert.doesNotMatch(game,/case 'choose-pace'|case 'pace-menu'/)
 assert.doesNotMatch(game,/game:undoButton\(\)[^\n]*row\('pace-menu'/)
})

test('journal quest note displays exact real receipt values, folds other active quests, and never mutates data',()=>{
 const active={world:'vineta',turn:26,boon:{errand:{kind:'sign',need:1,done:0,pays:'gold',amount:60}}},old={world:'laputa',turn:2,boon:{errand:{kind:'chart',need:6,done:2,pays:'science',amount:12}}},complete={world:'flatland',turn:18,boon:{errand:{kind:'farm',need:1,done:1,pays:'food',amount:15,turn:20}}},records=[old,complete,active],snapshot=JSON.stringify(records);
 const html=questJournalHtml(records,27,w=>({vineta:'The City That Needs One Coin',laputa:'<Laputa>',flatland:'Flatland'})[w]);
 assert.match(html,/The City That Needs One Coin/);assert.match(html,/Quest 0\/1: sign a new treaty for \+60 gold/);assert.match(html,/<summary>1 more active quest<\/summary>/);assert.match(html,/&lt;Laputa&gt;/);assert.match(html,/Quest 2\/6: chart 6 new hexes for \+12 science/);assert.doesNotMatch(html,/Flatland|data-do|button/);assert.equal(JSON.stringify(records),snapshot);
 const journal=adventureJournal({turn:27,quests:html,entries:[entry(0)]});assert(journal.indexOf('journal-quests')<journal.indexOf('atlas-journal-entry'));
});
test('completed note uses actual completion turn and reward, quietly disappears after three turns; old missing/unknown receipts produce nothing',()=>{
 const done={world:'vineta',boon:{errand:{kind:'sign',need:1,done:1,pays:'gold',amount:60,turn:28}}};
 const h=questJournalHtml([done],28,()=> 'The City That Needs One Coin');assert.match(h,/Quest completed on turn 28: \+60 gold/);assert.equal(questJournalHtml([done],32,()=>''),'');
 assert.equal(questJournalHtml([{world:'laputa'},{world:'old',boon:{errand:{kind:'unknown'}}}],28,()=>''),'');
 assert.equal(questJournalHtml(undefined,1,()=>''),'');
});
