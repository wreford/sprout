// A compact, cityless field contract: no cities, no land gifts, no invented
// victory counters. A cache is a durable receipt only when Atlas physically
// reaches it after its resident hostile is gone.
export const CITYLESS_TURNS=14;
const CACHES=Object.freeze([{id:'sun-seal',name:'Sun Seal',hostile:'frontier-wolves',hp:30},{id:'star-lens',name:'Star Lens',hostile:'frontier-boar',hp:40}].map(Object.freeze));
const dry=t=>t&&!['water','mountain'].includes(t.terrain);
const hash=(seed,k)=>{let n=Math.imul(seed^Math.imul(k+1,0x9e3779b1),0x45d9f3b);return (n^(n>>>16))>>>0};
function reach(map,geo,start,max=5){const paths=new Map([[start,[]]]),queue=[start];for(let i=0;i<queue.length;i++){const k=queue[i],p=paths.get(k);if(p.length>=max)continue;for(const n of geo.adjacent(k))if(!paths.has(n)&&dry(map[n])){paths.set(n,[...p,n]);queue.push(n)}}return paths}
export function citylessPlan(s,map,geo,start){
 let refuge=start,paths=reach(map,geo,start);
 // A maritime landing can be a tiny island. Search nearby dry refuges
 // deterministically instead of announcing an impossible contract.
 if([...paths].filter(([,p])=>p.length>=2).length<2){
  const candidates=map.filter(dry).map(t=>t.i).sort((a,b)=>geo.distance(start,a)-geo.distance(start,b)||hash(s.seed,a)-hash(s.seed,b)||a-b);
  for(const k of candidates){const p=reach(map,geo,k);if([...p].filter(([,q])=>q.length>=2).length>=2){refuge=k;paths=p;break}}
 }
 const eligible=[...paths].filter(([,p])=>p.length>=2&&p.length<=4);
 if(eligible.length<2)throw Error('No dry expedition refuge with two reachable caches');
 const candidates=eligible.sort((a,b)=>Math.abs(a[1].length-3)-Math.abs(b[1].length-3)||hash(s.seed,a[0])-hash(s.seed,b[0])||a[0]-b[0]);
 const first=candidates[0],other=candidates.filter(([k,p])=>k!==first[0]&&!first[1].includes(k)&&!p.includes(first[0])).sort((a,b)=>geo.distance(first[0],b[0])-geo.distance(first[0],a[0])||hash(s.seed,a[0])-hash(s.seed,b[0])||a[0]-b[0])[0]||candidates[1];
 const chosen=[first,other],targets=chosen.map(([tile],i)=>({tile,id:CACHES[i].id,name:CACHES[i].name})),chart=[...new Set([...geo.around(refuge,3),...chosen.flatMap(([tile,p])=>[...p,...geo.adjacent(tile)])])].sort((a,b)=>a-b);
 return {refuge,targets,chart,guards:chosen.map(([tile],i)=>({tile,type:CACHES[i].hostile,hp:CACHES[i].hp}))};
}
export function citylessContract(s){
 const q=s?.cityless,n=s?.world?s.world.w*s.world.h:285,tile=k=>Number.isInteger(k)&&k>=0&&k<n;
 if(q?.version!==1||!tile(q.refuge)||!Number.isInteger(q.deadline)||q.deadline<1||!Array.isArray(q.targets)||q.targets.length!==2||!Array.isArray(q.recovered)||q.recovered.length>2||![null,'complete','failed'].includes(q.result))return null;
 if(q.targets.some((t,i)=>!t||!tile(t.tile)||t.tile===q.refuge||t.id!==CACHES[i].id||t.name!==CACHES[i].name)||q.targets[0].tile===q.targets[1].tile)return null;
 if(new Set(q.recovered.map(r=>r?.id)).size!==q.recovered.length||q.recovered.some(r=>!r||!Number.isInteger(r.turn)||r.turn<1||r.turn>q.deadline||!q.targets.some(t=>t.id===r.id&&t.tile===r.tile&&t.name===r.name)))return null;
 if(q.result==='complete'&&(q.recovered.length!==2||!Number.isInteger(q.completedTurn)||q.completedTurn>q.deadline))return null;
 if(q.result==='failed'&&!Number.isInteger(q.failedTurn))return null;
 return q;
}
export function prepareCityless(s,map,geo,hero,makeUnit){
 const p=citylessPlan(s,map,geo,hero.tile);
 for(const key of ['worldLaw','freedomNetwork','rebuilding','romanCrisis','harvestCrisis','parallelCapital','otherTraveller','riverStories','vaultGuardians','caravanRescue','frontierGuide','foundingCouncil','firstRuin','culture','urbanSites','cityStatePacts','cityStateClosest','cityStateFriendship','researchQueue'])delete s[key];
 s.landing=false;s.heroIntroduced=true;s.research=null;s.cities=[];s.rivals=[];s.cityStates=[];s.improvements={};s.sites=[];s.attunedGates=[];s.expeditions=[];s.fieldFinds=[];s.science=0;s.gold=15;
 hero.tile=p.refuge;delete hero.home;delete hero.journey;
 s.units=[hero,...['warrior','archer'].map(type=>makeUnit(s,type,p.refuge))];
 s.explored=p.chart;s.gateSites=[p.refuge,...p.targets.map(t=>t.tile)];if(s.riverNetworks===1)s.riverCradle=p.refuge;
 s.frontierEncounters=1;s.frontierPressure=1;s.frontierSites=p.guards.map(q=>({id:s.nextId++,...q}));
 s.campaign={...s.campaign,version:2,victory:'sandbox',freeplay:true};
 s.scenario={...s.scenario,rivals:0,cityStateDensity:'off'};
 s.cityless={version:1,refuge:p.refuge,targets:p.targets,recovered:[],deadline:s.turn+CITYLESS_TURNS-1,result:null};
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
 return [{key:'field-caches',label:'Recover both field artifacts',value:p.recovered,target:p.total,done:p.recovered===p.total,note:p.earned.map(r=>r.name).join(' · ')||'Clear the two guarded ruins, then walk Atlas onto each.'},{key:'field-refuge',label:'Return Atlas to the refuge',value:Number(p.complete),target:1,done:p.complete,note:p.complete?'Both artifacts returned safely.':p.failed?'The field window closed.':p.remaining+' turns left'}];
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
 if(tile===q.refuge&&validReceipts(q).length===q.targets.length){q.result='complete';q.completedTurn=s.turn;log('Both artifacts returned safely. The refuge is ready for your next jump.');return true}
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
 if(!allowed.has(a.type)||a.type==='attack'&&a.kind==='city'||a.type==='gadget'&&!['medkit','survey'].includes(a.gadget))return 'This expedition has no cities. Recover both artifacts and return to the refuge.';
 return '';
}
