import {readFileSync} from 'node:fs'
import {simulateBatch} from './simulation.js'
const src=readFileSync(new URL('./game.sp',import.meta.url),'utf8')
const mode=process.argv[2]||'simd'
const result=await simulateBatch(src,{mode,games:8,turns:35,flat:process.argv[3]!=='structural'})
console.log(JSON.stringify(result))
