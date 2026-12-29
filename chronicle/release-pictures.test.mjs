import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=dirname(fileURLToPath(import.meta.url))
// A url() inside a CSS variable is read from the folder of the style sheet that
// uses it. In a release that folder is releases/<version>/, which has no art.
test('no script passes a picture address through a CSS variable',()=>{
 const found=readdirSync(root).filter(f=>f.endsWith('.js')&&/--[a-z-]+:\s*url\(/.test(readFileSync(join(root,f),'utf8')))
 assert.deepEqual(found,[])
})
test('cards, gate worlds and codex figures carry their picture in their own style',()=>{
 const game=readFileSync(join(root,'game.js'),'utf8'),units=readFileSync(join(root,'unit-browser.js'),'utf8')
 assert.match(game,/--art:none;background-image:url\(art\/'\+cardSources/)
 assert.match(game,/--world:none;background-image:url\(art\/'\+a\.file/)
 assert.match(units,/codex-figure" style="background-image:url\(art\//)
})
