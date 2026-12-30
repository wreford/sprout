// The fall of the Western Roman Empire is a historical anchor. The policy
// choices, fictional factions and resulting economy are original game rules.
export const ROME_ART='roman-crossroads-v104.webp';
export const ROME_FACT='In 476 CE, Odoacer displaced Romulus Augustulus in Italy. The Western imperial office ended; the Eastern Roman Empire continued.';
export const ROME_FICTION='In this parallel Earth, Atlas encounters towns negotiating who will keep their roads, commerce and civic records alive. These councils and their consequences are fictional.';
export const ROME_SOURCE='https://www.metmuseum.org/essays/the-roman-empire-27-b-c-393-a-d';
export const ROMAN_CHOICES=Object.freeze({
 roads:Object.freeze({id:'roads',name:'Keep the roads open',cost:10,description:'During the crisis: restore 1 gold in every city, or 2 with a Market. After recovery: every Market earns +1 gold per turn.',carry:'Carry 8 gold through the next gate.'}),
 records:Object.freeze({id:'records',name:'Preserve the records',cost:8,description:'During the crisis: +1 science in every city, or +2 with a Library. After recovery: every Library earns +1 science per turn.',carry:'Carry 8 science through the next gate.'})
});
export const newRomanCrisis=()=>({version:1,ends:13,choice:null,chosenTurn:null});
export const romanActive=(s,turn=s.turn+1)=>s.romanCrisis?.version===1&&turn<=s.romanCrisis.ends&&!s.landing&&!s.victory;
export function romanYield(engine,s,city,values,turn=s.turn+1,choice=s.romanCrisis?.choice){
 if(s.romanCrisis?.version!==1||s.landing)return values;
 return engine.runPolicy('roman-crossroads-yield',[...values,choice||'none',+romanActive(s,turn),+city.buildings.includes('market'),+city.buildings.includes('library')]);
}
export function romanStatus(engine,s){
 if(s.romanCrisis?.version!==1)return null;
 const active=!!romanActive(s),left=active?Math.max(0,s.romanCrisis.ends-s.turn):0,choice=Object.hasOwn(ROMAN_CHOICES,s.romanCrisis.choice)?ROMAN_CHOICES[s.romanCrisis.choice]:null,canChoose=active&&!choice&&!!s.cities.length;
 const options=Object.values(ROMAN_CHOICES).map(q=>{
  const delta=s.cities.reduce((sum,c)=>{const base=romanYield(engine,s,c,[8,8,8,8],s.turn+1,'none'),next=romanYield(engine,s,c,[8,8,8,8],s.turn+1,q.id);return [sum[0]+next[2]-base[2],sum[1]+next[3]-base[3]]},[0,0]);
  return {...q,gold:delta[0],science:delta[1],ready:canChoose&&s.gold>=q.cost}
 });
 return {active,left,choice,canChoose,options};
}
export function chooseRomanPolicy(engine,s,focus='balanced'){
 const r=romanStatus(engine,s);if(!r?.canChoose)return null;
 const a=r.options.filter(o=>o.ready).map(o=>({...o,value:engine.runPolicy('roman-crossroads-choice',[o.gold,o.science,r.left,o.cost,focus])})).sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id));
 return a[0]?.value>0?{type:'roman-choice',key:a[0].id}:null;
}
export function applyRomanPolicy(engine,s,key){
 const o=romanStatus(engine,s)?.options.find(q=>q.id===key);
 if(!o?.ready)return 'This council decision is unavailable.';
 s.gold-=o.cost;s.romanCrisis={...s.romanCrisis,choice:key,chosenTurn:s.turn};return '';
}
// A consequence is earned only after surviving the crisis. It is paid once on
// the actual next-world crossing, never when reopening an old saved world.
export function romanLegacy(s){
 if(s.romanCrisis?.version!==1||s.turn<=s.romanCrisis.ends)return null;
 const q=Object.hasOwn(ROMAN_CHOICES,s.romanCrisis.choice)?ROMAN_CHOICES[s.romanCrisis.choice]:null;return q?{key:q.id,gold:q.id==='roads'?8:0,science:q.id==='records'?8:0}:null;
}
