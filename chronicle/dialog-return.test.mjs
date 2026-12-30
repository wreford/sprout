import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('./game.js',import.meta.url),'utf8');
test('idle city production popup keeps the map selection and current tab; explicit Locate and next orders still navigate',()=>{
 const action=code.match(/case 'next-idle-city':([\s\S]*?)\ncase /)[1];
 assert.match(action,/idleCityCursor\?\.key===key/);assert.match(action,/idleCityCursor=\{key,id:c\.id\};projectDialog\(c\.id\)/);
 assert.doesNotMatch(action,/chooseCity|chooseTab|mapView\.center/);
 assert.match(code,/case 'choose-city':chooseCity\(id\)/);
 assert.match(code,/action\.kind==='city'\)\{chooseCity\(action\.id\);projectDialog\(action\.id\)\}/);
});
test('production and encyclopedia pass the target city explicitly without changing the selected map city',()=>{
 const project=code.match(/function projectDialog\([\s\S]*?\n\}\n\nconst actionIcon/)[0];
 assert.doesNotMatch(project,/cityId=|chooseCity\(|chooseTab\(|mapView\.center/);
 assert.match(project,/data-do="unit-codex" data-city=/);
 assert.match(code,/case 'unit-codex':unitCodex\('all',false,d\.city===undefined\?null:Number\(d\.city\)\)/);
 assert.match(code,/if\(city!==undefined\)codexCityId=city/);
 assert.match(code,/c\.id===\(codexCityId\?\?cityId\)/);
 assert.match(code,/case 'codex-filter':unitCodex\(d\.mode\)/);
 assert.match(code,/case 'codex-back':unitCodex\(unitCodexFilter,true\)/);
});
