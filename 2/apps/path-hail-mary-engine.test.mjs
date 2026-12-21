import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {prepare,initial,bestPlay,optionsFor,preflight} from './path-hail-mary-engine.js';
import {dayOf,wdOf} from '../../engine/time.js';
const wd=d=>wdOf(dayOf(d));
const db=fresh(),snapshot=JSON.stringify(db),ctx=await prepare(db,'harbour-island',TODAY),i=initial(ctx);
assert.equal(i.activities,70);assert.equal(i.base.hits,136);assert.equal(i.base.p80,'2031-12-09');assert.equal(i.undated,1);
const a={id:'a',name:'A',start:TODAY,finish:'2027-05-01',pct:0},b={...a,id:'b',after:'a'};
assert.deepEqual(preflight([a,b]),[]);assert(preflight([b]).some(x=>x.includes('unresolved')));assert(preflight([{...a,after:'b'},b]).some(x=>x.includes('cycle')));assert(preflight([a,a]).some(x=>x.includes('Duplicate')));
const opts=optionsFor(ctx,{pull:30});assert(opts.length>1);
for(const o of opts){const a=ctx.by.get(o.act);assert.equal(Number(a.pct),0);assert(!ctx.undated.has(o.act));if(o.type==='days')assert.equal(o.n,Number(a.fastest));else{assert(wd(a.start)-wd(o.date)<=30);assert(wd(o.date)>=wd(TODAY))}}
const r=bestPlay(ctx,{target:i.target});assert.equal(r.base.hits,136);assert.equal(r.plays[0].summary.hits,388);assert.equal(r.plays[0].summary.p80,'2031-10-08');assert.equal(r.plays[0].ops.length,2);assert.equal(r.checked,105);assert.equal(r.simulated,26);
for(const p of r.plays){const changes=p.ops.map(o=>o.type==='days'?{what:'days',act:o.act,n:o.n}:{what:'start',act:o.act,date:o.date});const native=ctx.evaluate(changes);assert.equal(ctx.check(native),'');assert.equal(ctx.run(native,4).filter(n=>n<=wd(r.target)).length,p.summary.hits)}
assert.equal(JSON.stringify(db),snapshot);
const repeat=bestPlay(ctx,{target:i.target});assert.deepEqual(repeat.plays,r.plays);assert.equal(JSON.stringify(db),snapshot);
assert.throws(()=>bestPlay(ctx,{target:i.target,pull:61}),/bounds/);
console.log('HAIL MARY passed native baseline, preflight, input bounds, exact scenario recalculation, repeatability and source preservation.');
