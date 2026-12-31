// A compact, cityless field contract: no cities, no land gifts, no invented
// victory counters. A cache is a durable receipt only when Atlas physically
// reaches it after its resident hostile is gone.
export const CITYLESS_TURNS=14;
export const CITYLESS_LONG_TURNS=36;
const CACHES=Object.freeze([{id:'sun-seal',name:'Sun Seal',hostile:'frontier-wolves',hp:30},{id:'star-lens',name:'Star Lens',hostile:'frontier-boar',hp:40}].map(Object.freeze));
const LONG_CACHES=Object.freeze([...CACHES,Object.freeze({id:"hourglass",name:"Ember Hourglass",hostile:"frontier-raider",hp:60})]);
const cachesFor=version=>version===2?LONG_CACHES:CACHES;
const dry=t=>t&&!['water','mountain'].includes(t.terrain);
const hash=(seed,k)=>{let n=Math.imul(seed^Math.imul(k+1,0x9e3779b1),0x45d9f3b);return (n^(n>>>16))>>>0};
function reach(map,geo,start,max=5){const paths=new Map([[start,[]]]),queue=[start];for(let i=0;i<queue.length;i++){const k=queue[i],p=paths.get(k);if(p.length>=max)continue;for(const n of geo.adjacent(k))if(!paths.has(n)&&dry(map[n])){paths.set(n,[...p,n]);queue.push(n)}}return paths}
export function citylessPlan(s,map,geo,start,version=1){
 const caches=cachesFor(version),limit=version===2?8:5,need=caches.length,viable=p=>[...p].filter(([,q])=>q.length>=2).length>=need&&(version!==2||[...p].some(([,q])=>q.length>=5));
 let refuge=start,paths=reach(map,geo,start,limit);
 // A maritime landing can be a tiny island. Search nearby dry refuges
 // deterministically instead of announcing an impossible contract.
 if(!viable(paths)){
  const candidates=map.filter(dry).map(t=>t.i).sort((a,b)=>geo.distance(start,a)-geo.distance(start,b)||hash(s.seed,a)-hash(s.seed,b)||a-b);
  for(const k of candidates){const p=reach(map,geo,k,limit);if(viable(p)){refuge=k;paths=p;break}}
 }
 const eligible=[...paths].filter(([,p])=>p.length>=2&&p.length<=4);
 if(eligible.length<2)throw Error('No dry expedition refuge with reachable caches');
 const candidates=eligible.sort((a,b)=>Math.abs(a[1].length-3)-Math.abs(b[1].length-3)||hash(s.seed,a[0])-hash(s.seed,b[0])||a[0]-b[0]);
 const first=candidates[0],other=candidates.filter(([k,p])=>k!==first[0]&&!first[1].includes(k)&&!p.includes(first[0])).sort((a,b)=>geo.distance(first[0],b[0])-geo.distance(first[0],a[0])||hash(s.seed,a[0])-hash(s.seed,b[0])||a[0]-b[0])[0]||candidates[1];
 const chosen=[first,other];
 if(version===2){
  const far=[...paths].filter(([k,p])=>p.length>=5&&p.length<=8&&chosen.every(([tile,path])=>tile!==k&&!path.includes(k)&&!p.includes(tile)));
  const separated=far.length?far:[...paths].filter(([k,p])=>p.length>=2&&chosen.every(([tile])=>tile!==k));
  separated.sort((a,b)=>Math.abs(a[1].length-7)-Math.abs(b[1].length-7)||Math.min(...chosen.map(([k])=>geo.distance(k,b[0])))-Math.min(...chosen.map(([k])=>geo.distance(k,a[0])))||hash(s.seed,a[0])-hash(s.seed,b[0])||a[0]-b[0]);
  if(!separated.length)throw Error('No dry road to the third cache');chosen.push(separated[0]);
 }
 const targets=chosen.map(([tile],i)=>({tile,id:caches[i].id,name:caches[i].name})),chart=[...new Set([...geo.around(refuge,3),...chosen.flatMap(([tile,p])=>[...p,...geo.adjacent(tile)])])].sort((a,b)=>a-b);
 return {refuge,targets,chart,guards:chosen.map(([tile],i)=>({tile,type:caches[i].hostile,hp:caches[i].hp}))};
}
export function citylessContract(s){
 const q=s?.cityless,n=s?.world?s.world.w*s.world.h:285,tile=k=>Number.isInteger(k)&&k>=0&&k<n,caches=cachesFor(q?.version);
 if(![1,2].includes(q?.version)||!tile(q.refuge)||!Number.isInteger(q.deadline)||q.deadline<1||!Array.isArray(q.targets)||q.targets.length!==caches.length||!Array.isArray(q.recovered)||q.recovered.length>caches.length||![null,'complete','failed'].includes(q.result))return null;
 if(q.targets.some((t,i)=>!t||!tile(t.tile)||t.tile===q.refuge||t.id!==caches[i].id||t.name!==caches[i].name)||new Set(q.targets.map(t=>t.tile)).size!==caches.length)return null;
 if(new Set(q.recovered.map(r=>r?.id)).size!==q.recovered.length||q.recovered.some(r=>!r||!Number.isInteger(r.turn)||r.turn<1||r.turn>q.deadline||!q.targets.some(t=>t.id===r.id&&t.tile===r.tile&&t.name===r.name)))return null;
 if(q.result==='complete'&&(q.recovered.length!==caches.length||!Number.isInteger(q.completedTurn)||q.completedTurn>q.deadline))return null;
 if(q.result==='failed'&&!Number.isInteger(q.failedTurn))return null;
 return q;
}
export function prepareCityless(s,map,geo,hero,makeUnit,version=1){
 const p=citylessPlan(s,map,geo,hero.tile,version);
 for(const key of ['worldLaw','freedomNetwork','rebuilding','romanCrisis','harvestCrisis','parallelCapital','otherTraveller','riverStories','vaultGuardians','caravanRescue','frontierGuide','foundingCouncil','firstRuin','culture','urbanSites','cityStatePacts','cityStateClosest','cityStateFriendship','researchQueue'])delete s[key];
 s.landing=false;s.heroIntroduced=true;s.research=null;s.cities=[];s.rivals=[];s.cityStates=[];s.improvements={};s.sites=[];s.attunedGates=[];s.expeditions=[];s.fieldFinds=[];s.science=0;s.gold=15;
 hero.tile=p.refuge;delete hero.home;delete hero.journey;
 s.units=[hero,...['warrior','archer'].map(type=>makeUnit(s,type,p.refuge))];
 s.explored=p.chart;s.gateSites=[p.refuge,...p.targets.map(t=>t.tile)];if(s.riverNetworks===1)s.riverCradle=p.refuge;
 s.frontierEncounters=1;s.frontierPressure=1;s.frontierSites=p.guards.map(q=>({id:s.nextId++,...q}));
 s.campaign={...s.campaign,version:2,victory:'sandbox',freeplay:true};
 s.scenario={...s.scenario,rivals:0,cityStateDensity:'off'};
 s.cityless={version,refuge:p.refuge,targets:p.targets,recovered:[],deadline:s.turn+(version===2?CITYLESS_LONG_TURNS:CITYLESS_TURNS)-1,result:null};
 return s.cityless;
}
function validReceipts(q){return q.targets.filter(t=>q.recovered.some(r=>r.id===t.id&&r.tile===t.tile&&r.name===t.name&&Number.isInteger(r.turn)&&r.turn<=q.deadline)).map(t=>q.recovered.find(r=>r.id===t.id&&r.tile===t.tile&&r.name===t.name&&Number.isInteger(r.turn)&&r.turn<=q.deadline))}
export function citylessProgress(s){
 const q=citylessContract(s);if(!q)return null;
 const atlas=s.units.find(u=>u.type==='traveler'&&(u.hp??100)>0),earned=validReceipts(q),ids=new Set(earned.map(r=>r.id)),remaining=Math.max(0,q.deadline-s.turn+1),complete=q.result==='complete'&&earned.length===q.targets.length&&atlas?.tile===q.refuge,failed=q.result==='failed'||!atlas;
 return {complete,failed,atlasAlive:!!atlas,recovered:earned.length,total:q.targets.length,refuge:q.refuge,targets:q.targets,nextTile:q.targets.find(t=>!ids.has(t.id))?.tile??q.refuge,remaining,earned};
}
export function citylessGoals(s){
 const p=citylessProgress(s);if(!p)return null;
 return [{key:'field-caches',label:p.total===2?'Recover both field artifacts':'Recover three field artifacts',value:p.recovered,target:p.total,done:p.recovered===p.total,note:p.earned.map(r=>r.name).join(' · ')||('Clear the '+(p.total===2?'two':'three')+' guarded ruins, then walk Atlas onto each.')},{key:'field-refuge',label:'Return Atlas to the refuge',value:Number(p.complete),target:1,done:p.complete,note:p.complete?(p.total===2?'Both artifacts returned safely.':'All artifacts returned safely.'):p.failed?'The field window closed.':p.remaining+' turns left'}];
}
export function citylessMarks(s,chapter){
 const p=citylessProgress(s);return !p?[]:[...p.earned.map(r=>'field-cache:'+chapter+':'+r.id),...(p.complete?['field-return:'+chapter]:[])];
}
export function citylessStep(s,u,tile,log=()=>{}){
 const q=citylessContract(s);if(!q||q.result||u.type!=='traveler'||u.tile!==tile||!(u.hp??100)||s.turn>q.deadline)return false;
 const target=q.targets.find(t=>t.tile===tile);
 if(target&&!q.recovered.some(r=>r.id===target.id)&&!s.frontierSites?.some(v=>v.tile===tile&&v.hp>0)){
  q.recovered.push({...target,turn:s.turn});s.sites.push(tile);log(target.name+' recovered · '+q.recovered.length+'/'+q.targets.length+' artifacts.');
 }
 if(tile===q.refuge&&validReceipts(q).length===q.targets.length){q.result='complete';q.completedTurn=s.turn;log((q.version===1?'Both':'All three')+' artifacts returned safely. The refuge is ready for your next jump.');return true}
 return false;
}
export function citylessCheck(s,log=()=>{}){
 const q=citylessContract(s);if(!q||q.result)return;
 if(!s.units.some(u=>u.type==='traveler'&&(u.hp??100)>0)||s.turn>q.deadline){q.result='failed';q.failedTurn=s.turn;s.victory='Defeat · '+(!s.units.some(u=>u.type==='traveler'&&(u.hp??100)>0)?'Atlas fell on the expedition':'The field window closed');log(s.victory+'. Earned artifacts remain in the journal.')}
}
const allowed=new Set(['move','attack','fortify','hold','wake','wake-all','rally','ward','specialize','gadget','turn','noop']);
export function citylessOrderError(s,a){
 const q=citylessContract(s);if(!q)return '';
 if(q.result)return ['sanctuary-build','sanctuary-craft','sanctuary-restore'].includes(a.type)?'':'The field expedition has ended. Return through the refuge or recover your memories.';
 if(!allowed.has(a.type)||a.type==='attack'&&a.kind==='city'||a.type==='gadget'&&!['medkit','survey'].includes(a.gadget))return 'This expedition has no cities. Recover all artifacts and return to the refuge.';
 return '';
}
