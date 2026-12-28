import {test} from 'node:test'
import assert from 'node:assert/strict'
import {SAGA_CHAPTERS,chapterProgress,chapterSettings,journeyMemories,selectCarryover} from './atlas-saga.js'
const s={turn:82,seed:123,arrival:{name:'Nile'},cities:[{name:'Northstar',buildings:['archive']},{name:'Eastbank',buildings:[]}],techs:['writing','pottery','masonry','irrigation'],expeditions:[{world:'laputa',artifact:'Chart',choice:0,turn:21},{world:'eloi',artifact:'Seed',choice:1,turn:32},{world:'roc',artifact:'Gem',choice:0,turn:49}],units:[{type:'traveler'},{type:'scout',companion:'plateau'},{type:'builder',companion:'eloi'}],rivals:[{treaty:true}],gold:900}
test('six real chapter configurations are diverse and Marathon; chapter objective is separate from standings',()=>{
 assert.equal(SAGA_CHAPTERS.length,6);assert.equal(new Set(SAGA_CHAPTERS.map(c=>c.id)).size,6)
 for(const c of SAGA_CHAPTERS){const plan=chapterSettings(c.id);assert.equal(plan.pace,'marathon');assert.equal(plan.victory,'sandbox');assert(c.intro&&c.clue)}
 assert.equal(chapterSettings('roads').rivals,12)
})
test('chapter readiness derives from actual achievements; hero is indispensable',()=>{
 assert(chapterProgress(s).complete);assert.equal(chapterProgress(s).next.id,'first-gate')
 assert(!chapterProgress({...s,units:[]}).complete)
 const incomplete=chapterProgress({...s,expeditions:[]});assert(!incomplete.complete);assert.equal(incomplete.goals.find(g=>g.key==='worlds').value,0)
 assert(!chapterProgress(s,'archive').complete)
})
test('carryover is explicit, bounded, never includes city resources or unknown relics',()=>{
 const original=JSON.stringify(s)
 const r=selectCarryover(s,{artifacts:['bogus','laputa','eloi','roc','laputa'],companions:['plateau','eloi'],knowledge:['bogus','writing','pottery']})
 assert.deepEqual(r.artifacts.map(x=>x.id),['laputa','eloi']);assert.deepEqual(r.companions.map(x=>x.id),['plateau']);assert.deepEqual(r.knowledge,['writing']);assert.equal(JSON.stringify(s),original)
 assert.equal(journeyMemories(s).artifacts.length,3);assert.equal(journeyMemories(s).cityNames.length,2);assert.equal(r.gold,undefined)
})
