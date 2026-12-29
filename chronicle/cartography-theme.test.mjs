import test from 'node:test'
import assert from 'node:assert/strict'
import {CARTOGRAPHY_PALETTE} from './map-view.js'
import {readFileSync} from 'node:fs'
const light=h=>{const rgb=h.slice(1,7).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
test('cartographic fog palette is dark, warm and layered; it is render-only',()=>{
 const p=CARTOGRAPHY_PALETTE;
 assert(light(p.fogLight)>light(p.fogMid)&&light(p.fogMid)>light(p.fogDark));
 for(const key of ['ink','fogLight','fogMid','fogDark','label','badge','mini']){assert(light(p[key])<.04);assert(parseInt(p[key].slice(1,3),16)>=parseInt(p[key].slice(5,7),16))}
 const css=readFileSync(new URL('style.css',import.meta.url),'utf8');
 assert.match(css,/Journal dividers/);assert.match(css,/--divider-rule/);assert.match(css,/min-height:44px/);
});
