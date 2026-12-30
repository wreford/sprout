import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('style.css',import.meta.url),'utf8');
const luminance=([r,g,b])=>[r,g,b].map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
const rgbHex=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
const lastProperty=(name,fallback)=>[...css.matchAll(new RegExp('(?:^|[;{])\\s*'+name+':\\s*(#[0-9a-f]{6})(?=[;\\s}])','gi'))].at(-1)?.[1]||fallback;
test('only compact map overlays get translucent backgrounds, not text or primary decisions',()=>{
 const compact=css.match(/#app\[data-screen=orders\] \.inspector:not\(\.expanded\)\{([^{}]*background-color:rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)[^{}]*)\}/);
 assert(compact,'compact panel must define its own translucent background');const alpha=Number(compact[5]);assert(alpha>=.75&&alpha<=.90,'map must remain visible while text can be read');assert(!/(?:^|;)\s*opacity\s*:/.test(compact[1]),'do not fade the text or controls');
 assert.match(css,/#app\[data-screen=orders\] \.inspector:not\(\.expanded\) \.quick-action:not\(\.recommended\):not\(\.active\)/);
 assert.match(css,/#app\[data-screen=orders\] #attention:not\(\.danger\)/);
 assert.match(css,/@media\(prefers-reduced-transparency:reduce\)\{[\s\S]*?\.inspector:not\(\.expanded\)\{background:#[0-9a-f]{6}\}/i);
 const panel=compact.slice(2,5).map(x=>Number(x)*alpha+255*(1-alpha));
 assert(contrast(rgbHex(lastProperty('--muted','#b8c7ca')),panel)>=4.5,'quiet text remains readable even over white terrain');
 assert(contrast(rgbHex(lastProperty('--ivory','#edf0e9')),panel)>=4.5);
});
