import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const file=name=>readFileSync(new URL(name,import.meta.url),'utf8');
test('portrait play uses a single resource rail and accessible menu, while all named resources remain',()=>{
 const css=file('atlas-journey.css'),html=file('index.html'),js=file('game.js');
 const portrait=css.slice(css.indexOf('/* Portrait field notebook'));
 assert.match(portrait,/@media\(max-width:759px\)/);
 assert.match(portrait,/--header-height:0px;--hud-height:44px;--tab-height:44px;--chrome-bottom:calc\(env\(safe-area-inset-top\)/);
 assert.match(portrait,/#app \.mast #more\{width:44px;height:44px;min-height:44px/);
 for(const name of ['Turn','Gold','Science','Culture','Prestige'])assert.match(html,new RegExp('>'+name+'<\/small>'));
 assert.match(html,/aria-label="Game menu"/);
 assert.match(js,/row\('sound','Audio'\)/);
 assert.match(js,/Practice save · main expedition untouched/);
 assert.match(portrait,/#app \.mast #practice-badge/);
 assert.match(portrait,/grid|flex-wrap:wrap/);
});
test('the selection collapse target occupies the existing portrait, not another toolbar',()=>{
 const css=file('atlas-journey.css'),html=file('index.html'),js=file('game.js');
 const portrait=css.slice(css.indexOf('/* Portrait field notebook'));
 assert.match(portrait,/#sheet-toggle\{\s*position:absolute;z-index:2;left:3px;top:3px;width:44px;height:44px;min-height:44px/);
 assert.match(portrait,/\.inspector\.collapsed #sheet-toggle\{height:44px;min-height:44px/);
 assert.match(portrait,/Selection ↑/);
 assert.match(portrait,/\.selection-line:not\(:has/);
 assert.match(html,/id="sheet-toggle" aria-controls="sheet" aria-expanded="true" aria-label="Collapse panel"/);
 assert.match(js,/mode==='collapsed'\?'Expand panel':'Collapse panel'/);
 assert.match(portrait,/map-info\{top:calc\(var\(--chrome-bottom\) \+ 5px\)\}/);
 assert.match(portrait,/#yield-legend:not\(\[hidden\]\)/);
});
test('wide displays share rows without taking away the six direct journal tabs',()=>{
 const css=file('atlas-journey.css');
 const wide=css.slice(css.indexOf('/* On a wider display'));
 assert.match(wide,/@media\(min-width:760px\)/);
 assert.match(wide,/--header-height:0px;--hud-height:46px;--tab-height:44px;--chrome-bottom/);
 assert.match(wide,/@media\(min-width:1150px\)\{\s*#app\{--tab-height:0px\}/);
 assert.match(wide,/grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
 assert.match(wide,/min-height:44px/);
});
