// Rule packs are small, reviewable patches to the actual Sprout game module.
export const MODS=Object.freeze([
 {id:'renaissance',name:'The Renaissance',desc:'Research costs fall 25%; libraries produce more science.',edits:[['tier * 8 + 8','tier * 6 + 6'],['pop + (library * 3)','pop + (library * 5)']]},
 {id:'builders',name:'Age of Megaprojects',desc:'Workshops double their bonus; mines and infrastructure yield more.',edits:[['prod + (workshop * 3)','prod + (workshop * 6)'],['(rail * 2) + (grid * 4)','(rail * 4) + (grid * 8)'],['(improvement = "mine") [2, 0]','(improvement = "mine") [4, 0]']]},
 {id:'expansion',name:'Roads to the Horizon',desc:'Faster travel through forests and hills; cities expand more rapidly.',edits:[['"hill", 2, "forest", 2','"hill", 1, "forest", 1'],['pop * 5 + 8','pop * 3 + 6'],['pop * 3 + (monument * 4)','pop * 4 + (monument * 6)']]},
 {id:'survival',name:'The Long Winter',desc:'Food and population are scarcer; technological progress slows.',edits:[['pop * 5 + 8','pop * 8 + 12'],['stock + food - (pop * 2)','stock + food - (pop * 3)'],['tier * 8 + 8','tier * 12 + 12']]},
 {id:'mercantile',name:'Silk Road',desc:'Trade routes and markets yield more gold for all civilizations.',edits:[['gold + (market * 3) + trade','gold + (market * 6) + (trade * 2)'],['cities * 3 + (tier * 2)','cities * 5 + (tier * 3)'],['(resource = "gems") [3, 0]','(resource = "gems") [5, 0]']]},
 {id:'war',name:'Iron and Blood',desc:'Combat and counterattacks hit harder. Defensive terrain still matters.',edits:[['floor) max 8','floor) max 14'],['floor) max 5','floor) max 8']]}
]);
export const MAX_SOURCE=256*1024;
export function makeMod(source,id){
 const mod=MODS.find(m=>m.id===id);if(!mod)throw Error('Unknown mod');
 let s=source;
 for(const [from,to] of mod.edits){if(s.split(from).length!==2)throw Error('Base rule changed: '+from);s=s.replace(from,to)}
 return '-- Mod: '+mod.name+'\n'+s;
}
export const CHECKS=[
 ['tile-yield',['grass','grain','farm',1],3],['city-yield',[3,2,1,1,1,1,1,1,2],4],
 ['growth',[8,5,1],2],['production',[3,8,9],2],['travel',['water',false,true],0],
 ['research-cost',2,0],['civic-score',[1,2,3,0,1],0],['rival-income',[2,3],0],
 ['mega-yield',[1,2,3,4,1,1,1,1,1],4],['adjacency-yield',[1,2,3,4,0,0,0,0],4],['settlement-value',[2,3,1,4],0],
 ['border-pressure',[1,3,1],0],['combat-damage',[34,100,10,7,0],0],['combat-counter',[34,50,10],0],
 ['strategy-weights','science',7],['strategy-priority',['science','growth',10],0],['research-priority',[2,true],0],
 ['production-priority',['building','granary',false,2,1,0,0],0],['builder-priority',[true,2,1],0],
 ['scout-priority',[4,2,true],0],['attack-priority',[10,3,true],0],['unit-strategic-value',['science','builder'],0],
 ['development-value',[2,3,4,5,6,7,8,9,10,1,3,12,3,1,1,2],0],['research-prospect',['astronomy',1,2,1,1,4,2,2,2,1,7],0],
 ['forecast-estimate',[34,8,8,3,true],0],['campaign-goals',[3,3,false,4,5,180,3,180,true,3,3],5],['veteran-rank',6,0],['veteran-award',[3,true,false],0],['treaty-yield',['knowledge',1,0,1,0],4],['era-yield',[8,5,3,2,1,2,1,1,1,5,1],4],['leader-yield',['nzinga',2,false,4,1,2,true,false],4],...['tokugawa','saladin','ahuizotl','eleanor'].map(k=>['expanded-leader-yield',[k,2,false,4,2,2,true,true],4]),['development-yield',[8,5,3,2,1,2,1,1,1,5,1,2,1,1,1,2,1],4],['artifact-yield',[8,5,3,2,1,2,0,1],4],['expedition-value',[14,4,0,'science','science'],0],['tactical-bonus',['spearman','knight',false],0],['military-plan',['knight',true,50,36,1,46,0],0],['military-stock-value',['military',50,36,1],0],['upgrade-price',[16,22],0],['terrain-cover',['forest',false,true],0],['formation-strength',[2,3],0],['expansion-opportunity',[1,50,5,false],0],['specialty-stats','guardian',3],['specialty-choice',['military',true,false],0],['armistice-cost',[3,2],0],['world-wonder-yield',[3,2,1,4,1,1,2,1],4],['wonder-race-value',[10,40,58],0],['golden-age-end',[10,13,2],0],['golden-age-yield',[3,2,1,4],4],['resource-treaty-yield',[1,0,1,0,2,1,1],4],['treaty-value',['industry',2,3,2,0],0],['builder-supply-value',[0,true],0],['settlement-supply-value',[1,0,1,0],0],['diplomatic-opportunity',[24,6,30,3],0],['gold-reminder-level',234,0],['observatory-yield',[7,1],0],['gate-science',[6,1],0],['land-use-options',['forest',1,1,1],4],['timber-yield',[1,2,3],3],['builder-land-value',[2,0,0,3,1,true],0],['district-yield',[1,2,3,1,1,1],4],['mature-food',[35,50],0],['district-choice-value',[12,8,3,2,5,true],0],['domestic-yield',[3,1],4],['harbor-yield',[2,1],4],['maritime-link-yield',[2,1],0],['coastal-site-value',[2,1,'commerce'],0],['relic-resonance',[2,1,3,0],4],['relic-expedition-yield',[10,5,8,1,1,1],4],['relic-gadget-yield',[1,1,1],4],['relic-family-value',[1,'scholar','science'],0],['expedition-boon',['heal',45,50,5,true],4],['expedition-boon-value',[15,0,0,0,0,0,'',2,'growth'],0],['gateway-campaign-goal',[2,5,6,6],0],['companion-stats','roc',4],['companion-value',[1,0,0,0,'expansion'],0],['hero-command-strength',['ward',true],0],['hero-command-value',['ward',1,2,1,'military'],0],['companion-goal','plateau',0],['companion-mastery','barsoom',4],['campaign-paced-cost',[16,3],0],['campaign-paced-growth',[9,20,1,2],2],['research-insight-saving',24,0],['research-insight-priority',7,0],['vow-need',[3,1,true,4],0],['vow-gold',[400,1],0],['vow-terms',1,5],['vow-fame',[9,2],0],['vow-wound',[12,1,3],0],['vow-gift',['soil',5,3,false,6,4,true,2,false,1,2,true],4],['vow-worth',[5,10,4,.8,12,6,3],0],['vow-word',[2,0],0],['companion-gift',[6,6,true],0],['errand-pay',[18,2],0],['errand-worth',['science',24,'science'],0],['works-yield',[1,2,3,4],0],['opening-find-value',[12,8,20,6,'builder',15,0,'industry'],0],['rival-temper','military',0],['rival-mood',['military','commerce',6,1,1,5],0],['rival-stance',['peace',-40,1.4,3,0],0],['rival-pact-yield',2,2],['victory-season',480,2],['gateway-plan',1,7],['gateway-restore-cost',2,0]
];
const finite=x=>typeof x==='number'&&Number.isFinite(x);
export function validateRules(engine,source){
 if(typeof source!=='string'||!source.trim()||new TextEncoder().encode(source).length>MAX_SOURCE)throw Error('Source must be nonempty and at most 256 KiB.');
 const results=[];
 for(const [word,input,count] of CHECKS){
  if((word.startsWith('veteran-')||word==='treaty-yield'||word==='era-yield'||word==='leader-yield'||word==='expanded-leader-yield'||word==='development-yield'||word==='artifact-yield'||word==='expedition-value'||word==='tactical-bonus'||word==='military-plan'||word==='military-stock-value'||word==='upgrade-price'||word==='terrain-cover'||word==='formation-strength'||word==='expansion-opportunity'||word==='specialty-stats'||word==='specialty-choice'||word==='armistice-cost'||word==='world-wonder-yield'||word==='wonder-race-value'||word==='golden-age-end'||word==='golden-age-yield'||word==='resource-treaty-yield'||word==='treaty-value'||word==='builder-supply-value'||word==='settlement-supply-value'||word==='diplomatic-opportunity'||word==='gold-reminder-level'||word==='observatory-yield'||word==='gate-science'||word==='land-use-options'||word==='timber-yield'||word==='builder-land-value'||word==='district-yield'||word==='mature-food'||word==='district-choice-value'||word==='domestic-yield'||word==='harbor-yield'||word==='maritime-link-yield'||word==='coastal-site-value'||word.startsWith('relic-')||word.startsWith('expedition-boon')||word==='gateway-campaign-goal'||word==='victory-season'||word==='gateway-plan'||word==='gateway-restore-cost'||word.startsWith('companion-')||word.startsWith('errand-')||word.startsWith('hero-command-')||word==='works-yield'||word.startsWith('vow-')||word.startsWith('research-insight-')||word.startsWith('campaign-paced-')||word==='opening-find-value'||word.startsWith('rival-')&&word!=='rival-income')&&!source.includes(word+' :'))continue;
  const v=engine.run(word,input);
  const good=count?Array.isArray(v)&&v.length===count&&v.every((x,i)=>word==='campaign-goals'?typeof x==='boolean':word==='production'&&i===0?typeof x==='boolean':finite(x)):finite(v);
  if(!good)throw Error('Unexpected return type: '+word);
  results.push({word,input,value:v});
 }
 return results;
}
export function forkMod(G,archive,source,key,name){
 const history=archive.branches[archive.active].history;
 let next=G.fork(archive,archive.active,history.length-1);
 const branches=next.branches.slice();branches[next.active]={...branches[next.active],name:'Mod: '+String(name||'Custom rules').slice(0,40)};
 next={...next,branches,rules:{...next.rules,[key]:source}};
 return G.commit(next,{...G.current(next),ruleKey:key});
}
