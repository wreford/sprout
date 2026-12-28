import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import * as C from './sprout/compile.js'
import {createEngine} from './engine.js'
const read=readFileSync(new URL('game.sp',import.meta.url),'utf8')
const trace=C.traceAot()
const e=await createEngine(read,{cache:false,aot:false})
const fixtures=[
 ['tile-yield',['grass','grain','farm',0]],
 ['tile-yield',['water','fish','none',1]],
 ['tile-yield',['hill','ore','mine',1]],
 ['tile-yield',['desert','gems','trade',1]],
 ['city-yield',[9,7,2,3,1,1,1,1,3]],
 ['growth',[15,10,3]],['growth',[1,0,4]],
 ['production',[20,5,12]],['production',[1,5,12]],
 ['travel',['water',false,true]],['travel',['forest',true,false]],
 ['mega-yield',[8,5,3,2,1,0,1,1,0]],['adjacency-yield',[8,5,3,2,1,1,1,1]],['settlement-value',[5,4,3,2]],['research-cost',3],['civic-score',[3,12,5,1,2]],['rival-income',[5,3]],['border-pressure',[1,4,1]],['combat-damage',[34,88,10.5,7,0]],['combat-counter',[36,57,8.75]],
 ['strategy-weights','military'],['strategy-priority',['science','growth',18]],['strategy-priority',['military','military',18]],['research-priority',[2,true]],['production-priority',['unit','settler',false,2,1,0,0]],['production-priority',['unit','warrior',true,2,1,0,0]],['production-priority',['building','granary',false,2,1,0,0]],['builder-priority',[true,2,1]],['scout-priority',[4,2,true]],['attack-priority',[10,3,true]],['unit-strategic-value',['military','warrior']],['development-value',[2,3,4,5,6,7,8,9,10,1,3,12,3,1,1,2]],['research-prospect',['astronomy',1,2,1,1,4,2,2,2,1,7]],['forecast-estimate',[34,8,8,3,true]],['campaign-goals',[3,3,false,4,5,180,3,180,true,3,3]],['veteran-rank',6],['veteran-award',[3,true,false]],['treaty-yield',['knowledge',1,0,1,0]],['era-yield',[8,5,3,2,1,2,1,1,1,5,1]],['leader-yield',['nzinga',2,false,4,1,2,true,false]],['leader-yield',['kamehameha',0,false,1,0,5,false,false]],['development-yield',[8,5,3,2,1,2,1,1,1,5,1,2,1,1,1,2,1]],['artifact-yield',[8,5,3,2,1,2,0,1]],['expedition-value',[14,4,0,'science','science']],['tactical-bonus',['spearman','knight',false]],['tactical-bonus',['cannon','',true]],['military-plan',['knight',true,50,36,1,46,0]],['military-stock-value',['military',50,36,1]],['upgrade-price',[16,22]],['terrain-cover',['forest',false,true]],['formation-strength',[2,3]],['expansion-opportunity',[1,50,5,false]],['specialty-stats','guardian'],['specialty-choice',['military',true,false]],['armistice-cost',[3,2]],['world-wonder-yield',[3,2,1,4,1,1,2,1]],['wonder-race-value',[10,40,58]],['golden-age-end',[10,13,2]],['golden-age-yield',[3,2,1,4]],['resource-treaty-yield',[1,0,1,0,2,1,1]],['treaty-value',['industry',2,3,2,0]],['builder-supply-value',[0,true]],['settlement-supply-value',[1,0,1,0]],['diplomatic-opportunity',[24,6,30,3]],['gold-reminder-level',234],['observatory-yield',[7,1]],['gate-science',[6,1]],['land-use-options',['forest',1,1,1]],['timber-yield',[1,2,3]],['builder-land-value',[2,0,0,3,1,true]],['district-yield',[1,2,3,1,1,1]],['mature-food',[35,50]],['district-choice-value',[12,8,3,2,5,true]],['domestic-yield',[3,1]],['harbor-yield',[2,1]],['maritime-link-yield',[2,1]],['coastal-site-value',[2,1,'commerce']],['relic-resonance',[2,1,3,0]],['relic-expedition-yield',[10,5,8,1,1,1]],['relic-gadget-yield',[1,1,1]],['relic-family-value',[1,'scholar','science']],['expedition-boon',['heal',45,50,5,true]],['expedition-boon',['survey',5,100,8,true]],['expedition-boon',['food',30,100,8,true]],['expedition-boon',['production',24,100,4,true]],['expedition-boon-value',[15,0,0,0,0,0,'',2,'growth']],['gateway-campaign-goal',[2,5,6,6]],['companion-stats','eloi'],['companion-stats','plateau'],['companion-stats','barsoom'],['companion-stats','roc'],['companion-value',[1,0,0,0,'expansion']],['companion-value',[0,4,0,0,'growth']],['companion-value',[0,0,5,0,'industry']],['companion-value',[0,0,0,12,'military']],['hero-command-strength',['rally',false]],['hero-command-strength',['ward',true]],['hero-command-value',['rally',2,1,0,'military']],['hero-command-value',['ward',1,2,1,'military']]
]
for(const [word,args] of fixtures)try{e.run(word,args)}catch(error){console.error(word,error.message)}
const entries=[...trace.values()]
const source='// Emitted by build-aot.mjs from the actual Sprout compiler and game fixtures.\nexport default [\n'+entries.map(parts=>'['+JSON.stringify(parts)+',function('+parts.slice(0,-1).join(',')+'){\n'+parts.at(-1)+'\n}]').join(',\n')+'\n];\n'
writeFileSync(new URL('game-aot.js',import.meta.url),source)
console.log(entries.length+' actual pre-emitted JS functions, '+Buffer.byteLength(source)+' bytes')
