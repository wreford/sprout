import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('style.css',import.meta.url),'utf8');
const luminance=([r,g,b])=>[r,g,b].map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
test('only compact map overlays get translucent backgrounds, not text or primary decisions',()=>{
 assert.match(css,/#app\[data-screen=orders\] \.inspector:not\(\.expanded\)\{\s*background-color:rgba\(16,27,35,\.80\)/);
 assert.match(css,/#app\[data-screen=orders\] \.inspector:not\(\.expanded\) \.quick-action:not\(\.recommended\):not\(\.active\)/);
 assert.match(css,/#app\[data-screen=orders\] #attention:not\(\.danger\)/);
 assert.match(css,/@media\(prefers-reduced-transparency:reduce\)\{[\s\S]*?\.inspector:not\(\.expanded\)\{background:#131f28\}/);
 const white=[255,255,255],panel=[16,27,35].map((x,i)=>x*.8+white[i]*.2);
 assert(contrast([184,199,202],panel)>=4.5,'quiet text remains readable even over white terrain');
 assert(contrast([237,240,233],panel)>=4.5);
});
