import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {features,vendors,enterprise,sources} from './feature-matrix-data.js';
import {costs,defaults,costSources,llmCosts} from './feature-comparison-cost.js';
import {labs} from './lab-inventory.js';
test('every feature grade has a working first-party route or explicit gap, every vendor grade has source',()=>{
 assert.equal(features.length,59);assert.equal(vendors.length,9);assert.equal(enterprise.length,5);
 for(const r of [...features,...enterprise]){
  assert(r.grade>=0&&r.grade<=3);assert.equal(r.others.length,vendors.length-1);
  for(const x of r.others)if(x){assert(x.grade>=1&&x.grade<=3);assert(sources[x.source][1].startsWith('https://'))}
  if(r.route){const p=r.route.split(/[?#]/)[0].slice(1);assert(fs.existsSync(p)||fs.existsSync(p+'index.html'),r.route)}
 }
 for(const r of labs){const p=new URL(r.path,'https://taskiap.com/2/lab/').pathname.slice(1);assert(fs.existsSync(p),r.path)}
});
test('annual price scenarios distinguish published rate, quote-only allowance and actual free demo',()=>{
 const a=costs(100),b=costs(1000);assert.equal(a.length,10);assert.equal(a[0].low,0);
 assert.deepEqual([a[2].low,a[2].high,b[2].low,b[2].high],[141600,429600,1416000,4296000]);
 assert.deepEqual([a[5].low,a[5].high,b[5].low,b[5].high],[80000,140000,800000,1400000]);
 assert.equal(a[7].low,50000);assert.equal(a[7].high,200000);
 assert.equal(costs(100,{...defaults,seatLow:9000,seatHigh:10}).length,0);
 for(const r of a)if(r.key!=='task')assert(costSources[r.key][1].startsWith('https://'));
});

test('optional AI API cost scales by requests and active fraction',()=>{
 const a=llmCosts(100),b=llmCosts(1000);assert.equal(a[0].cost,0);assert.equal(a[0].calls,220000);assert.equal(a.find(x=>x.name.includes('Astra')).cost,7920);assert.equal(b.find(x=>x.name.includes('Astra')).cost,79200);assert.equal(llmCosts(100,{active:0})[1].cost,0);assert.equal(llmCosts(100,{input:100001}).length,0);
});
