import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
test('the published matched 32-seed reference uses all real outcomes with exact shard checksums',()=>{
 const r=JSON.parse(read('benchmark-experiment-117-expanded.json'))
 const flatten=driver=>r[driver].shards.flatMap(s=>{
  assert.equal(s.rowsSha256,createHash('sha256').update(JSON.stringify(s.rows)).digest('hex'))
  assert.equal(s.buildSha256,r[driver].manifest.identity.buildSha256)
  return s.rows
 })
 const a=flatten('economy'),b=flatten('watch')
 assert.equal(a.length,32);assert.equal(b.length,32)
 assert.deepEqual(a.map(q=>[q.seed,q.seedIndex,q.policy]),b.map(q=>[q.seed,q.seedIndex,q.policy]))
 assert.equal(r.economy.manifest.identity.ruleSha256,r.watch.manifest.identity.ruleSha256)
 assert.equal(r.economy.manifest.identity.buildSha256,r.watch.manifest.identity.buildSha256)
 assert([...a,...b].every(q=>q.completed&&q.stopReason==='campaign-ended'))
 assert.equal(a.filter(q=>q.ending.kind==='won').length,4)
 assert.equal(b.filter(q=>q.ending.kind==='won').length,21)
 assert.equal([...a,...b].reduce((t,q)=>t+q.played,0),950)
 assert.equal(r.comparison.onlyA+r.comparison.onlyB,0)
 assert.equal(r.comparison.different,32)
 const html=read('simulation.html')
 for(const text of ['21 / 32','4 / 32','950','benchmark-experiment-117-expanded.json'])assert(html.includes(text))
})
