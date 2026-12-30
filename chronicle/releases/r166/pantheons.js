// Founding traditions are local, material practices, not a declaration of religion.
// Rewards are integer yields with an explicit optional multiplier; no hidden RNG.
export const PANTHEONS=Object.freeze({
 hearth:{name:'Keepers of the Hearth',description:'Every city shares food and shelter.',yield:0,match:'city',amount:2},
 harvest:{name:'Golden Fields',description:'Food from nearby grain deposits.',yield:0,match:'grain',amount:2},
 wild:{name:'Sacred Groves',description:'Food from nearby forests.',yield:0,match:'forest',amount:1},
 stone:{name:'Songs of Stone',description:'Production from nearby hills.',yield:1,match:'hill',amount:1},
 smith:{name:'Keepers of the Forge',description:'Production from nearby ore deposits.',yield:1,match:'ore',amount:2},
 caravan:{name:'Roads of the Sun',description:'Gold from nearby desert tiles.',yield:2,match:'desert',amount:1},
 jewel:{name:'The Jewel Road',description:'Gold from nearby gem deposits.',yield:2,match:'gems',amount:2},
 sea:{name:'The Tidal Covenant',description:'Gold from nearby fish deposits.',yield:2,match:'fish',amount:2},
 stars:{name:'Mountain Observatories',description:'Science from nearby mountains.',yield:3,match:'mountain',amount:1},
 winter:{name:'The Northern Lights',description:'Science from nearby tundra.',yield:3,match:'tundra',amount:1},
});
export const PANTHEON_STRENGTHS=Object.freeze([1,3,10]);
export const normalizePantheonStrength=value=>PANTHEON_STRENGTHS.includes(Number(value))?Number(value):1;
export function pantheonBonus(key,strength,map,near,own,engine=null){
 const bonus=[0,0,0,0],rule=Object.hasOwn(PANTHEONS,key)?PANTHEONS[key]:null;
 if(!rule)return bonus;
 const n=rule.match==='city'?1:near.filter(k=>own[k]===0&&(map[k]?.terrain===rule.match||map[k]?.resource===rule.match)).length;
 if(engine?.source?.includes('pantheon-yield :'))return engine.runPolicy('pantheon-yield',[rule.yield,n,rule.amount,normalizePantheonStrength(strength)]);
 bonus[rule.yield]=n*rule.amount*normalizePantheonStrength(strength);
 return bonus;
}
export const yieldText=values=>values.map((v,i)=>v?'+'+v+' '+['food','production','gold','science'][i]:null).filter(Boolean).join(' · ')||'No current bonus';
export function pantheonRuleText(key,strength){
 const r=PANTHEONS[key];
 return r?'+'+(r.amount*normalizePantheonStrength(strength))+' '+['food','production','gold','science'][r.yield]+' per '+(r.match==='city'?'city':r.match+' tile in owned city vicinity'):'';
}
