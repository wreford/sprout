import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {journalTabs,adventureJournal,advancedJournalActions,timelineWorkshop,visibleJournalPane} from './journal-view.js'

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
test('advanced settings keep accessible timeline workshop and practice-only pace',()=>{
 assert.deepEqual(advancedJournalActions(false,'Marathon').map(row=>row[0]),['history-tools'])
 assert.deepEqual(advancedJournalActions(true,'Standard').map(row=>row[0]),['history-tools','pace-menu'])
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
 assert.match(game,/case 'choose-pace':if\(PRACTICE&&act/)
 assert.doesNotMatch(game,/game:undoButton\(\)[^\n]*row\('pace-menu'/)
})
