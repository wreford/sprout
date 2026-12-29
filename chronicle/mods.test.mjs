import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {MODS,makeMod,validateRules,forkMod,CHECKS} from './mods.js';
const base=readFileSync(new URL('./game.sp',import.meta.url),'utf8');
test('six mods compile all shared actual rule contracts and change game values',async()=>{
 const engine=await createEngine(base);const original=validateRules(engine,base);
 assert.equal(original.length,CHECKS.length);
 for(const p of MODS){const s=makeMod(base,p.id);engine.replaceSource(s);const results=validateRules(engine,s);assert.ok(results.some((r,i)=>JSON.stringify(r.value)!==JSON.stringify(original[i].value)),p.name);}
 assert.throws(()=>makeMod('nothing','war'),/Base rule changed/);
});
test('fork stores exact mod source and preserves original branch and state',async()=>{
 const engine=await createEngine(base);const source=makeMod(base,'renaissance'),key=engine.hash(source),origin=G.newArchive(998,true),snapshot=JSON.stringify(origin);
 const next=forkMod(G,origin,source,key,'Renaissance');assert.equal(JSON.stringify(origin),snapshot);
 assert.equal(next.active,1);assert.equal(next.branches[1].name,'Mod: Renaissance');assert.equal(next.rules[key],source);
 assert.equal(G.current(next).ruleKey,key);assert.deepEqual(next.branches[0],origin.branches[0]);
 engine.replaceSource(source);assert.equal(engine.run('research-cost',2),18);engine.replaceSource(base);assert.equal(engine.run('research-cost',2),24);
 const full={...origin,branches:Array(8).fill(origin.branches[0])};assert.throws(()=>forkMod(G,full,source,key,''),/Eight timelines/);
});
test('contract validation rejects invalid rule result and missing rules',async()=>{
 const engine=await createEngine(base);engine.replaceSource(base.replace('tier * 8 + 8','"broken"'));assert.throws(()=>validateRules(engine,base),/research-cost/);
 assert.ok(CHECKS.length>=103);
 assert.equal(CHECKS.filter(([word])=>word==='expanded-leader-yield').length,4);
 const malformed=base.replace('"eleanor", [0, 0, if war [0, if monument [2, 0]], treaties min 2]','"eleanor", [1]');
 engine.replaceSource(malformed);assert.throws(()=>validateRules(engine,malformed),/expanded-leader-yield/);
});
