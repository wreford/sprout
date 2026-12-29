import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const read=name=>readFileSync(new URL(name,import.meta.url));
test('paired adaptive evidence records all actual matched games, without simulated wins or false cap claims',()=>{
 const r=JSON.parse(read('benchmark-watch-adaptive-118.json'));let turns=0;const seeds=new Set();
 for(const [name,n,w0,w1] of [['training',32,27,29],['heldout',24,19,20]]){const q=r[name],a=q.baselineRows,b=q.adaptiveRows;assert.equal(a.length,n);assert.equal(b.length,n);const w=x=>x.ending.kind==='won';assert.equal(a.filter(w).length,w0);assert.equal(b.filter(w).length,w1);for(let i=0;i<n;i++){assert.equal(a[i].seed,b[i].seed);assert.equal(a[i].policy,b[i].policy);for(const r of [a[i],b[i]]){assert(r.hash);assert(r.ending);assert(r.played>0&&r.played<=80);turns+=r.played}if(i%4===0){assert(!seeds.has(a[i].seed));seeds.add(a[i].seed)}}}
 // Evidence belongs to the immutable build that actually generated it.
 assert.equal(turns,1534);assert.equal(seeds.size,14);for(const file of ['game.sp','watch-model.js'])assert.equal(createHash('sha256').update(read('releases/r118/'+file)).digest('hex'),file==='game.sp'?r.adaptiveRuleSha256:r.adaptiveWatchModelSha256);
 const html=read('simulation.html').toString();for(const text of ['46 / 56','49 / 56','1,534','benchmark-watch-adaptive-118.json','id="deadline"','campaignLimit'])assert(html.includes(text));
});

test('800-turn sandbox evidence distinguishes elapsed turns from real victory',()=>{
 const q=JSON.parse(read('benchmark-experiment-epic-118.json')),r=q.shard.rows[0];assert.equal(q.manifest.settings.turns,800);assert.equal(q.manifest.settings.adaptive,true);assert.equal(q.manifest.settings.scenario,'sandbox');assert.equal(q.summary.playedTurns,800);assert.equal(r.played,800);assert.equal(r.turn,801);assert.equal(r.completed,false);assert.equal(r.stopReason,'turn-limit');assert.equal(r.ending,null);assert.equal(q.summary.completed,0);assert.equal(q.summary.turnLimited,1);assert.equal(createHash('sha256').update(JSON.stringify(q.shard.rows)).digest('hex'),q.shard.rowsSha256);assert(read('simulation.html').toString().includes('benchmark-experiment-epic-118.json'));
});
