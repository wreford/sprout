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
 for(const name of ['size','region','era','difficulty','pace','rivals','victory','turnLimit','pantheonStrength','parallel'])if(q.has(name))settings[name]=q.get(name);
 return {seed:valid?seed:null,settings}
}
// A link that names a world the saved practice game is not in. Only what the
// link says is compared, against how that game was set up, so turning a page or
// changing pace mid-game never makes a link look like a different world.
export function practiceLink(saved,normalize,search=pageSearch()){
 const link=practiceInitial(search);if(!link||!saved)return null;
 const named=new URLSearchParams(search).has('scenario')?link.settings:Object.fromEntries(Object.entries(link.settings).filter(([k])=>k!=='id'));
 if(link.seed===null&&!Object.keys(named).length)return null;
 const settings=normalize({pace:'marathon',pantheonStrength:1,cityStateDensity:'normal',cityStateStrength:1,...link.settings}),has={size:'compact',pace:saved.pace||'standard',...(saved.scenario||{})};
 const differs=Object.keys(named).filter(k=>String(k==='size'?settings.size||'compact':settings[k])!==String(has[k]));
 if(link.seed!==null&&link.seed!==saved.seed)differs.push('seed');
 return differs.length?{seed:link.seed,settings,differs}:null
}
