import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const css=readFileSync(new URL('style.css',import.meta.url),'utf8'),html=readFileSync(new URL('index.html',import.meta.url),'utf8')
test('home shimmer is confined to the existing decorative emblem, not a page-wide overlay',()=>{
 assert.match(html,/<header class="home-title"><span class="home-emblem" aria-hidden="true"><img src="art\/atlas-emblem-v106.svg" alt="" width="54" height="54"><span class="home-emblem-shimmer"><\/span><\/span>/)
 assert.equal((html.match(/class="home-emblem-shimmer"/g)||[]).length,1)
 const layer=css.match(/\.home-emblem-shimmer\{[^}]+\}/)[0]
 assert.match(layer,/overflow:hidden/);assert.match(layer,/border-radius:50%/);assert.match(layer,/pointer-events:none/);assert.match(layer,/mask:url\('art\/atlas-emblem-v106.svg'\)/)
})
test('the glint is intermittent, transform/opacity only, hidden-home and reduced-motion safe',()=>{
 const block=css.match(/@media\(prefers-reduced-motion:no-preference\)\{\s*#home-screen:not\(\[hidden\]\) \.home-emblem-shimmer::after[\s\S]+?\n\}\n/)[0]
 assert.match(block,/animation:atlas-emblem-glint 8s linear \.65s infinite/)
 const frames=block.slice(block.indexOf('@keyframes'))
 assert.match(frames,/16%,100%\{transform:translateX\(120%\);opacity:0\}/)
 assert.deepEqual([...new Set([...frames.matchAll(/([a-z-]+):[^;}]+/g)].map(m=>m[1]))].sort(),['opacity','transform'])
 const base=css.match(/\.home-emblem-shimmer::after\{[^}]+\}/)[0];assert.match(base,/opacity:0/);assert.doesNotMatch(base,/animation:/)
})
