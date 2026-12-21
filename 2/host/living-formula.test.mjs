import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import * as E from '../sprout/compile.js';
import { library } from '../sprout/rings.js';
import { formulaSource } from './living-formula.js';

const read = path => readFileSync(new URL(path,import.meta.url),'utf8');
const wbs=read('../apps/wbs.sp'), base=library(E,f=>read('../sprout/'+f));
const up=E.scope(E.exec(E.load(read('./view.sp'),'view'),base.up).cell,base.up);
const rows=[
  {id:'project',budget:800,name:'unneeded field'},
  {id:'work',parent:'project',budget:600},
  {id:'a',parent:'work',budget:40},
  {id:'b-safe',parent:'work',budget:25},
];
function cells(source,...keys){
  const cell=E.exec(E.load(source),up).cell, scope=E.scope(cell,up);
  return keys.map(k=>E.toJS(E.get(cell,k,scope)));
}
test('actual WBS formula, package and upstream recalculation, no change outside snapshot',()=>{
  const selected={record:'a',value:40}, source=formulaSource(wbs,rows,selected);
  assert.ok(source.includes(wbs.slice(wbs.indexOf('index-of :'),wbs.indexOf('\n#path')).trimEnd()));
  assert.ok(!source.includes('unneeded field'));
  assert.deepEqual(cells(source,'shown','project-total'),[40,65]);
  assert.deepEqual(cells(source.replace('budget : 40','budget : 100'),'shown','project-total'),[100,125]);
  assert.equal(rows[2].budget,40);
});
test('total snapshot and explicit parent-budget fallback use the production rule',()=>{
  const src=formulaSource(wbs,rows,{record:'',value:65});
  assert.deepEqual(cells(src,'shown'),[65]);
  assert.deepEqual(cells(src.replace('budget : 40','budget : 0').replace('budget : 25','budget : 0'),'shown'),[600]);
  assert.throws(()=>formulaSource(wbs,rows,{record:'missing',value:100}),/matching/);
});
