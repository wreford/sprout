// Practice mode is a separate playable local campaign, never a reset of the
// owner's main timeline. Ordinary URLs preserve every existing storage key.
const pageSearch=()=>typeof location==='undefined'?'':location.search;
export function practiceMode(search=pageSearch()){return new URLSearchParams(search).get('practice')==='1'}
export function gameStorageKey(key,search=pageSearch()){
 return practiceMode(search)?'chrono-practice:'+key:key
}
export function practiceInitial(search=pageSearch()){
 if(!practiceMode(search))return null;
 const q=new URLSearchParams(search),seed=Number(q.get('seed')),valid=q.has('seed')&&Number.isInteger(seed)&&seed>=0&&seed<2147483647;
 const settings={id:q.get('scenario')||'random'};
 for(const name of ['size','region','era','difficulty','pace','rivals','victory','turnLimit','pantheonStrength'])if(q.has(name))settings[name]=q.get(name);
 return {seed:valid?seed:null,settings}
}
