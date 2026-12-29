import test from 'node:test'
import assert from 'node:assert/strict'
import {EVIDENCE,mysteryProgress,mysteryHtml,mysterySummaryHtml} from './gate-mystery.js'
import {existsSync} from 'node:fs'
const a=(receipts={})=>({legacyProfile:{version:1,receipts,mastery:{version:1,unlocked:[]}}});
test('twelve illustrated evidence records only appear from real banked achievement kinds; no spoilers',()=>{
 assert.equal(EVIDENCE.length,12);assert(EVIDENCE.every(q=>existsSync(new URL('art/'+q.art,import.meta.url))));assert.equal(mysteryProgress(a()).count,0);assert(!mysteryHtml(a()).includes(EVIDENCE.at(-1).title));
 const p=a({'earth:42|stranded':['crossing:stranded','discovery:writing'],'earth:43|stranded':['world:eloi']});assert.equal(mysteryProgress(p).count,2);assert.match(mysteryHtml(p),/glass that remembers/);assert.match(mysterySummaryHtml(p),/2 \/ 12/);assert(!mysteryHtml(p).includes(EVIDENCE.at(-1).title));
})
test('complete evidence can span more than one campaign, and repeated achievements do not duplicate fragments',()=>{
 const receipts={};for(const q of EVIDENCE){const key='earth:'+q.id+'|'+q.chapter;receipts[key]=[q.kind+':example',q.kind+':example']};const b=a(receipts);assert.equal(mysteryProgress(b).count,12);assert(mysteryProgress(b).complete);assert.match(mysteryHtml(b),/The archive is never finished/)
})
