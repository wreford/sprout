import test from 'node:test';import assert from 'node:assert/strict';
import {SITE,defaultPlan,start,advance,run,metrics,route,distance,position,truckPosition} from './excavation-model.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
test('site area and depth, cut/loose/compacted targets balance',()=>{
 for(const z of [...SITE.cuts,...SITE.fills])near(z.area*z.depth,z.volume);
 const s=run(defaultPlan),m=metrics(s);near(m.excavated,4700);near(m.placed,3750);near(m.stockLoose,640);
 near(m.excavated,m.placed/SITE.compact+m.stockBank);near(m.stockLoose,m.stockBank*SITE.swell);assert(s.completed);assert.equal(s.loads,316);
 assert(s.trucks.every(t=>t.state==='idle'&&t.payload===0));near(s.km,s.trucks.reduce((n,t)=>n+t.km,0));
});
test('each sampled intermediate state conserves excavated material and scheduled quantities',()=>{
 const s=start({trucks:7});let prior=0;
 for(let h=0;h<40&&!s.completed;h+=.125){advance(s,h*60);const m=metrics(s);near(m.excavated,m.loadedBank+m.unloaded/SITE.compact+m.stockBank);assert(s.km>=prior-1e-7);prior=s.km;
  for(const c of s.cuts){assert(c.dug<=c.volume+1e-6);assert(c.remaining>=-1e-6)}for(const f of s.fills){assert(f.placed<=f.unloaded+1e-6);assert(f.reserved<=f.volume+1e-6)}
  for(const t of s.trucks){assert(t.payload<=SITE.payload+1e-6);const p=truckPosition(s,t);assert(Number.isFinite(p.x)&&Number.isFinite(p.y))}
 }
 assert(s.completed)
});
test('incremental event advances and full simulation give identical production, time and cost',()=>{
 const a=start({trucks:4});for(let t=0;!a.completed;t+=.2)advance(a,t);const b=run({trucks:4});
 near(a.time,b.time);near(a.km,b.km);near(metrics(a).cost,metrics(b).cost);assert.equal(a.loads,b.loads)
});
test('route interpolation travels actual map kilometres with no duplicate-segment error',()=>{
 const p=route(SITE.cuts[0],SITE.fills[0]);near(distance(p),.845);assert.deepEqual(position(p,0),{x:100,y:155});assert.deepEqual(position(p,1),{x:130,y:440});assert(Number.isFinite(position(p,.5).x));
});
test('crew and equipment hours/cost accrue through final return, and bottleneck is real',()=>{
 const a=run({trucks:1}),b=run({trucks:3}),c=run({trucks:12}),m=metrics(b);
 assert(a.time>b.time);assert(b.time>c.time);assert(b.time<SITE.targetHours*60);assert(metrics(c).cost>m.cost);
 near(m.personHours,m.h*(3+5));near(m.equipmentHours,m.h*(3+3));near(m.cost,m.labourCost+m.equipmentCost);
 const slow=run({trucks:5,gradeRate:100});assert(slow.time>c.time);assert(slow.time>=3750/100*60)
});
test('invalid planning inputs rejected',()=>{assert.throws(()=>start({trucks:0}));assert.throws(()=>start({trucks:13}));assert.throws(()=>start({gradeRate:0}));});
