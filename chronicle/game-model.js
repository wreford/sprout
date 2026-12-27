// Chronicle world state. Pure deterministic transitions; no UI or random clock dependencies.
export const W=15,H=19, N=W*H;
export const TERRAIN={grass:['Meadow','#527858'],forest:['Woodland','#285b4c'],hill:['Highlands','#8c8270'],desert:['Dunes','#b49a5b'],water:['Sea','#254e69'],tundra:['Tundra','#a8b7b2'],mountain:['Peak','#747f86']};
export const TECHS=[
{id:'irrigation',name:'Irrigation',desc:'Farms yield +1 extra food',tier:1,icon:'🌾'},
{id:'masonry',name:'Masonry',desc:'Unlock workshop and monument',tier:1,icon:'◈'},
{id:'sailing',name:'Seafaring',desc:'Scouts and envoys cross open water',tier:1,icon:'⚓'},
{id:'currency',name:'Currency',desc:'Unlock markets and trade deals',tier:2,req:'masonry',icon:'◉'},
{id:'writing',name:'Writing',desc:'Unlock libraries for faster research',tier:2,req:'irrigation',icon:'▤'},
{id:'architecture',name:'Engineering',desc:'Unlock the Great Observatory',tier:3,req:'writing',icon:'✦'},
{id:'navigation',name:'Navigation',desc:'Trade deals yield more gold',tier:3,req:'sailing',icon:'⟡'},
{id:'astronomy',name:'Astronomy',desc:'Unlock the celestial victory project',tier:4,req:'architecture',icon:'☼'},
{id:'steam',name:'Steam power',desc:'Unlock railway and mechanised production',tier:3,req:'currency',icon:'⚙'},
{id:'electricity',name:'Electricity',desc:'Unlock the national power grid',tier:4,req:'steam',icon:'ϟ'}
];
export const PROJECTS={
 scout:{name:'Scout',cost:12,type:'unit',icon:'⛺',desc:'Explore and discover ancient sites'},
 settler:{name:'Settler',cost:23,type:'unit',icon:'⚑',desc:'Found a new city'},
 builder:{name:'Builder',cost:15,type:'unit',icon:'⚒',desc:'Improve land and resources'},
 envoy:{name:'Envoy',cost:18,type:'unit',icon:'◇',req:'currency',desc:'Open trade with a neighbouring empire'},
 granary:{name:'Granary',cost:16,type:'building',icon:'▣',desc:'+2 food; +1 per adjacent farm'},
 workshop:{name:'Workshop',cost:22,type:'building',icon:'⚙',req:'masonry',desc:'+3 production; +1 per adjacent mine'},
 market:{name:'Market',cost:25,type:'building',icon:'◉',req:'currency',desc:'+3 gold; +1 per adjacent trade tile'},
 library:{name:'Library',cost:28,type:'building',icon:'▤',req:'writing',desc:'+3 science; +1 per adjacent mountain'},
 monument:{name:'Monument',cost:24,type:'building',icon:'▲',req:'masonry',desc:'Stronger territorial influence'},
 canal:{name:'Grand Canal',cost:55,type:'megaproject',icon:'≈',req:'sailing',desc:'+2 food and +2 gold to all cities'},
 greatlibrary:{name:'Great Library',cost:58,type:'megaproject',icon:'▤',req:'writing',desc:'+2 science to every city'},
 aqueduct:{name:'Aqueduct Network',cost:45,type:'megaproject',icon:'⌒',req:'masonry',desc:'+2 food per city and faster growth'},
 railway:{name:'Transcontinental Railway',cost:75,type:'megaproject',icon:'═',req:'steam',desc:'+2 production per city; easier land travel'},
 powergrid:{name:'National Power Grid',cost:95,type:'megaproject',icon:'ϟ',req:'electricity',desc:'+4 production to every city'},
 observatory:{name:'Great Observatory',cost:60,type:'megaproject',icon:'✦',req:'architecture',desc:'+20 prestige and a wonder'},
 celestial:{name:'Celestial Atlas',cost:80,type:'megaproject',icon:'☼',req:'astronomy',desc:'Complete to win with 3 cities'}
};
export const RIVALS=[{name:'Aster',color:'#d6a66a',symbol:'A',leader:'Empress Lyra',trait:'Merchant · favours trade'}, {name:'Vale',color:'#c99ccd',symbol:'V',leader:'Sage Iona',trait:'Scholar · researches rapidly'}, {name:'Marrow',color:'#ec826b',symbol:'M',leader:'King Rowan',trait:'Expansionist · builds fast'}];
const CITY_NAMES=['Northstar','Meridian','Solstice','Haven','Alder','Cairn','Raven','Ember','Aurora','Lumen','Harbour','Verge'];
const deepFreeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v)}return v};
export const freeze=deepFreeze,clone=x=>JSON.parse(JSON.stringify(x));
export function rnd(n){n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return ((n^n>>>16)>>>0)/4294967296}
export const xy=i=>[i%W,Math.floor(i/W)];
export const id=(x,y)=>x<0||x>=W||y<0||y>=H?-1:y*W+x;
// Fixed hex topology: immutable neighbour plans are shared by every seed and timeline.
const AXIAL=Array.from({length:N},(_,i)=>{let [x,y]=xy(i);return [x-(y-(y&1))/2,y]})
export function distance(a,b){const q=AXIAL[a][0]-AXIAL[b][0],r=AXIAL[a][1]-AXIAL[b][1];return (Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2}
const NEIGHBORS=Array.from({length:N},(_,i)=>{let [x,y]=xy(i),d=y&1;return Object.freeze([[x-1,y],[x+1,y],[x+d-1,y-1],[x+d,y-1],[x+d-1,y+1],[x+d,y+1]].map(([a,b])=>id(a,b)).filter(x=>x>=0))})
export function adjacent(i){return NEIGHBORS[i]}
const ranges=new Map()
export function around(i,r){const key=r*N+i;let tiles=ranges.get(key);if(!tiles){tiles=Object.freeze(Array.from({length:N},(_,k)=>k).filter(k=>distance(i,k)<=r));ranges.set(key,tiles)}return tiles}
export function makeMap(seed=824199){const start=id(7,9),rivals=[id(3,3),id(11,5),id(11,15)];return Array.from({length:N},(_,i)=>{let [x,y]=xy(i);const a=rnd(seed+i*41),b=rnd(seed+i*131+300),c=rnd(seed+i*67+421);let coast=(x===0||x===W-1||y===0||y===H-1)||(x<3&&y>6&&y<14&&a>.35)||(x>11&&y<4&&a>.4);let terrain=coast?'water':a<.35?'grass':a<.57?'forest':a<.75?'hill':a<.86?'desert':a<.94?'tundra':'mountain';if([start,...rivals].some(k=>distance(i,k)<=1)){terrain=b<.7?'grass':'forest'}let resource=terrain==='water'&&b>.74?'fish':terrain==='grass'&&b>.66?'grain':terrain==='hill'&&b>.59?'ore':terrain==='desert'&&b>.80?'gems':'';if(i===start)resource='grain';return freeze({i,terrain,resource,site:!coast&&terrain!=='mountain'&&c>.96&&distance(i,start)>2})})}
function unit(s,type,tile){return {id:s.nextId++,type,tile,mp:type==='scout'?3:2}}
function city(s,tile,name){return {id:s.nextId++,tile,name:name||CITY_NAMES[s.cities.length%CITY_NAMES.length],pop:1,food:0,production:0,project:'scout',buildings:[],founded:s.turn}}
function reveal(s,tile,r){const seen=new Set(s.explored);for(const x of around(tile,r))seen.add(x);s.explored=[...seen].sort((a,b)=>a-b)}
function log(s,text){s.log=[{turn:s.turn,text},...s.log].slice(0,40)}
export function newWorld(seed=824199){let s={seed,turn:1,nextId:1,cities:[],units:[],improvements:{},explored:[],sites:[],techs:[],research:'irrigation',science:0,gold:20,rivals:RIVALS.map((r,i)=>({name:r.name,cities:[{tile:[id(3,3),id(11,5),id(11,15)][i],pop:2}],tier:0,gold:10,treaty:false})),log:[],victory:'',score:14};let start=id(7,9);s.cities.push(city(s,start,'Northstar'));s.units.push(unit(s,'scout',start),unit(s,'builder',start),unit(s,'settler',id(8,9)));reveal(s,start,3);log(s,'Northstar founded. A new age begins.');return freeze(s)}
export const availableTech=(s,t)=>!s.techs.includes(t.id)&&(!t.req||s.techs.includes(t.req));
export const availableProject=(s,c,p)=>!!PROJECTS[p]&&(!PROJECTS[p].req||s.techs.includes(PROJECTS[p].req))&&(PROJECTS[p].type==='unit'||!c.buildings.includes(p))&&(PROJECTS[p].type!=='megaproject'||!s.cities.some(q=>q.buildings.includes(p)||q.id!==c.id&&q.project===p));
export function owners(s){let a=Array(N).fill(-1),best=Array(N).fill(-Infinity);const groups=[s.cities,...s.rivals.map(r=>r.cities)];groups.forEach((cs,g)=>cs.forEach(c=>{for(const k of around(c.tile,2)){let val=c.pop*3+(c.buildings?.includes('monument')?4:0)-distance(c.tile,k)*3;if(val>best[k]){best[k]=val;a[k]=g}}}));return a}
export function yields(engine,s,map,tile){let t=map[tile];let v=engine.run('tile-yield',[t.terrain,t.resource,s.improvements[tile]||'',s.techs.includes('irrigation')?1:0]);return v}
export function economy(engine,s,map,c,own=owners(s)){let tiles=around(c.tile,1).filter(k=>own[k]===0&&map[k].terrain!=='mountain');let ranked=tiles.filter(k=>k!==c.tile).map(k=>[k,yields(engine,s,map,k)]).sort((a,b)=>(b[1][0]*2+b[1][1]*1.3+b[1][2])-(a[1][0]*2+a[1][1]*1.3+a[1][2])||a[0]-b[0]);let worked=[c.tile,...ranked.slice(0,Math.min(c.pop,5)).map(x=>x[0])];let total=[1,2,1];for(let k of worked){let v=yields(engine,s,map,k);for(let j=0;j<3;j++)total[j]+=v[j]}let has=x=>c.buildings.includes(x)?1:0;let trade=s.rivals.filter(r=>r.treaty).length*(s.techs.includes('navigation')?3:2);let nums=engine.run('city-yield',[...total,c.pop,has('granary'),has('workshop'),has('market'),has('library'),trade]);let mega=x=>s.cities.some(q=>q.buildings.includes(x))?1:0;let vicinity=adjacent(c.tile);let boosted=engine.run('adjacency-yield',[...nums,has('granary')?vicinity.filter(k=>s.improvements[k]==='farm').length:0,has('workshop')?vicinity.filter(k=>s.improvements[k]==='mine').length:0,has('market')?vicinity.filter(k=>s.improvements[k]==='trade').length:0,has('library')?vicinity.filter(k=>map[k].terrain==='mountain').length:0]);let adjusted=engine.run('mega-yield',[...boosted,mega('canal'),mega('greatlibrary'),mega('aqueduct'),mega('railway'),mega('powergrid')]);return {food:adjusted[0],prod:adjusted[1],gold:adjusted[2],science:adjusted[3],worked}}
export function score(engine,s){return engine.run('civic-score',[s.cities.length,s.cities.reduce((a,c)=>a+c.pop,0),s.techs.length,s.cities.flatMap(c=>c.buildings).filter(p=>PROJECTS[p]?.type==='megaproject').length,s.rivals.filter(r=>r.treaty).length])}
export function path(engine,s,map,from,to){if(from===to)return [];const dist=new Map([[from,0]]),prev=new Map(),q=[from];while(q.length){q.sort((a,b)=>dist.get(a)-dist.get(b)||a-b);let k=q.shift();if(k===to){let p=[];while(k!==from){p.unshift(k);k=prev.get(k)}return p}for(const n of adjacent(k)){if(s.rivals.some(r=>r.cities.some(c=>c.tile===n)))continue;let cost=engine.run('travel',[map[n].terrain,(s.improvements[n]==='trade'||(map[n].terrain!=='water'&&map[n].terrain!=='mountain'&&s.cities.some(c=>c.buildings.includes('railway')))),s.techs.includes('sailing')]);if(cost>=99)continue;let nd=dist.get(k)+cost;if(nd<(dist.get(n)??Infinity)){dist.set(n,nd);prev.set(n,k);if(!q.includes(n))q.push(n)}}}return null}
// Static site yield plans are cached per terrain object, exact rules source, and tech band.
// A rules edit cannot accidentally retain a previous terrain evaluation.
const mapSitePlans=new WeakMap()
function siteYield(engine,map,tile,irrigated){
 let bySource=mapSitePlans.get(map);if(!bySource){bySource=new Map();mapSitePlans.set(map,bySource)}
 const key=(engine.source||'default')+'|'+irrigated;let entries=bySource.get(key);if(!entries){if(bySource.size>=8)bySource.delete(bySource.keys().next().value);entries=new Array(N);bySource.set(key,entries)}
 if(entries[tile])return entries[tile]
 let total=[0,0,0];for(const k of around(tile,1)){const v=engine.run('tile-yield',[map[k].terrain,map[k].resource,'',irrigated]);for(let t=0;t<3;t++)total[t]+=v[t]}
 return entries[tile]=Object.freeze(total)
}
export const improvementFor=terrain=>terrain==='hill'?'mine':terrain==='desert'?'trade':['water','mountain'].includes(terrain)?null:'farm';
export const IMPROVEMENT_NAMES={farm:'Farm',mine:'Mine',trade:'Trading post'};
export function improvementPreview(engine,s,map,tile){const kind=improvementFor(map[tile].terrain);if(!kind)return null;const t=map[tile],irrigated=s.techs.includes('irrigation')?1:0,before=yields(engine,s,map,tile),after=engine.run('tile-yield',[t.terrain,t.resource,kind,irrigated]);return {kind,name:IMPROVEMENT_NAMES[kind],delta:after.map((v,i)=>v-before[i])}}
export function transition(engine,old,map,action){let s=clone(old),motion=null;const bad=msg=>({state:old,error:msg});if(s.victory&&action.type!=='noop')return bad('The era has ended. Rewind to change history.');const u=s.units.find(x=>x.id===action.unit),c=s.cities.find(x=>x.id===action.city);
switch(action.type){
case 'move':{if(!u)return bad('Select a unit first');let p=path(engine,s,map,u.tile,action.tile);if(!p||!p.length)return bad('No passable route');let n=0,route=[u.tile];for(const k of p){let cost=engine.run('travel',[map[k].terrain,(s.improvements[k]==='trade'||(map[k].terrain!=='water'&&map[k].terrain!=='mountain'&&s.cities.some(c=>c.buildings.includes('railway')))),s.techs.includes('sailing')]);if(cost>u.mp)break;u.mp-=cost;u.tile=k;route.push(k);n++;reveal(s,k,u.type==='scout'?2:1);if(map[k].site&&!s.sites.includes(k)){s.sites.push(k);s.gold+=15;s.science+=6;log(s,'An ancient site reveals lost knowledge and 15 gold.')}}if(!n)return bad('Not enough movement this turn');motion={unit:u.id,tiles:route};break;}
case 'settle':{if(!u||u.type!=='settler')return bad('Select a settler');if(['water','mountain'].includes(map[u.tile].terrain))return bad('Choose dry land');if([...s.cities,...s.rivals.flatMap(r=>r.cities)].some(q=>distance(q.tile,u.tile)<3))return bad('Settle at least 3 hexes from other cities');if(owners(s)[u.tile]>0)return bad('This land belongs to a rival');let founded=city(s,u.tile);s.cities.push(founded);s.units=s.units.filter(x=>x!==u);reveal(s,founded.tile,3);log(s,founded.name+' founded.');break;}
case 'improve':{if(!u||u.type!=='builder')return bad('Select a builder');if(u.mp<1)return bad('Builder has worked this turn');if(s.improvements[u.tile])return bad('This tile already has an improvement');if(owners(s)[u.tile]!==0)return bad('Improve land inside your border');if(['water','mountain'].includes(map[u.tile].terrain))return bad('Choose dry land');let terrain=map[u.tile].terrain,kind=improvementFor(terrain);s.improvements[u.tile]=kind;u.mp=0;log(s,'A '+kind+' opens near your settlement.');break;}
case 'project':{if(!c||!availableProject(s,c,action.project))return bad('Project not available');c.project=action.project;break;}
case 'research':{let t=TECHS.find(t=>t.id===action.tech);if(!t||!availableTech(s,t))return bad('Technology prerequisites not met');s.research=t.id;break;}
case 'buy':{if(!c||!c.project)return bad('Choose a project');let price=Math.max(0,(PROJECTS[c.project].cost-c.production)*2);if(s.gold<price)return bad('Not enough gold');s.gold-=price;c.production=PROJECTS[c.project].cost;break;}
case 'trade':{let r=s.rivals[action.rival];if(!u||u.type!=='envoy'||!r||r.treaty)return bad('Select an envoy near a rival city');if(!r.cities.some(x=>distance(u.tile,x.tile)<=2))return bad('Move the envoy within two hexes of a rival city');if(s.gold<12)return bad('Treaty costs 12 gold');s.gold-=12;r.treaty=true;s.units=s.units.filter(x=>x!==u);log(s,'Trade agreement signed with '+r.name+'.');break;}
case 'turn':{
 s.turn++;const own=owners(s);let science=0;
 for(let q of s.cities){let e=economy(engine,s,map,q,own);s.gold+=e.gold;science+=e.science;let [pop,food]=engine.run('growth',[e.food,q.food,q.pop]);if(pop>q.pop)log(s,q.name+' grew to '+pop+' population.');q.pop=Math.min(pop,12);q.food=food;
 if(q.project&&availableProject(s,q,q.project)){let item=PROJECTS[q.project],done=engine.run('production',[q.production,e.prod,item.cost]);q.production=done[1];if(done[0]){if(item.type==='unit')s.units.push(unit(s,q.project,q.tile));else q.buildings.push(q.project);log(s,q.name+' finished '+item.name+'.');q.project=null;}}
 else q.production+=e.prod;
 }
 s.science+=science;if(s.research){let t=TECHS.find(t=>t.id===s.research),cost=engine.run('research-cost',t.tier);if(s.science>=cost){s.science-=cost;s.techs.push(t.id);s.research=null;log(s,t.name+' discovered.');}}
 for(let u of s.units)u.mp=u.type==='scout'?3:2;
 // Rivals choose between growth, knowledge and expansion rather than following a calendar alone.
 for(let [j,r] of s.rivals.entries()){
   r.gold+=engine.run('rival-income',[r.cities.length,r.tier])+(r.treaty?2:0);
   const playerCities=s.cities.length, threatened=s.cities.some(c=>r.cities.some(q=>distance(c.tile,q.tile)<=4));
   const all=[...s.cities,...s.rivals.flatMap(a=>a.cities)];
   let best=null;
   if(r.cities.length<6&&r.gold>=23+r.cities.length*7){
     for(const base of r.cities){
       for(const tile of around(base.tile,4)){
         if(!['grass','hill','forest'].includes(map[tile].terrain)||all.some(q=>distance(q.tile,tile)<3))continue;
         const total=siteYield(engine,map,tile,r.tier>=2?1:0);
         const dist=Math.min(...r.cities.map(q=>distance(q.tile,tile))), rivalDistance=Math.min(...s.cities.map(q=>distance(q.tile,tile)));
         const terrain=engine.run('settlement-value',[...total,dist*3]);
         const merit=terrain+(j===0?total[2]*3:j===1?total[0]*2:total[1]*3)+(threatened&&j===2?Math.max(0,12-rivalDistance):rivalDistance*.35);
         if(!best||merit>best.merit||merit===best.merit&&tile<best.tile)best={tile,merit};
       }
     }
   }
   const growthCost=9+r.cities.reduce((a,c)=>a+c.pop,0)*2, knowledgeCost=16+r.tier*5, expansionCost=23+r.cities.length*7;
   const canGrow=r.cities.some(c=>c.pop<10)&&r.gold>=growthCost;
   const choices=[];
   if(canGrow)choices.push({kind:'grow',priority:20+(j===0?8:0)-r.cities.length*2});
   if(r.gold>=knowledgeCost)choices.push({kind:'research',priority:18+(j===1?12:0)+Math.max(0,s.techs.length-r.tier)*3});
   if(best&&r.gold>=expansionCost)choices.push({kind:'expand',priority:19+(j===2?14:0)+Math.max(0,playerCities-r.cities.length)*5+(threatened?5:0)-r.cities.length*3});
   if(j===0&&!r.treaty&&r.gold>=24&&s.techs.includes('currency')&&threatened)choices.push({kind:'trade',priority:36});
   if(choices.length&&s.turn>3){
     choices.sort((a,b)=>b.priority-a.priority||a.kind.localeCompare(b.kind));
     const action=choices[0].kind;
     if(action==='grow'){const q=r.cities.filter(c=>c.pop<10).sort((a,b)=>a.pop-b.pop||a.tile-b.tile)[0];q.pop++;r.gold-=growthCost;r.lastDecision='Investing in population'}
     if(action==='research'){r.tier++;r.gold-=knowledgeCost;r.lastDecision='Funding research'}
     if(action==='expand'){r.cities.push({tile:best.tile,pop:1});r.gold-=expansionCost;r.lastDecision='Claiming fertile territory';log(s,r.name+' establishes a new settlement.')}
     if(action==='trade'){r.treaty=true;r.gold-=24;r.lastDecision='Opening trade';log(s,r.name+' opens a trade agreement.')}
   }else r.lastDecision='Saving for development';
 }
 s.score=score(engine,s);let rivalMax=Math.max(...s.rivals.map(r=>r.cities.length*12+r.cities.reduce((v,c)=>v+c.pop*2,0)+r.tier*6));if(s.cities.length>=3&&s.cities.some(c=>c.buildings.includes('celestial'))){s.victory='Celestial victory';log(s,'Your civilization has charted the skies.')}else if(s.score>=140&&s.cities.length>=3&&s.techs.length>=4){s.victory='Prestige victory';log(s,'Your civilization enters the annals of history.')}else if(rivalMax>=160||s.turn>=100){s.victory='A rival claims the era';log(s,'The chronicle ends. Fork history and try a new strategy.')}break;}
default:return bad('Unknown order');
}
s.score=score(engine,s);return {state:freeze(s),error:'',...(motion?{motion}:{})};
}
export function newArchive(seed){let state=newWorld(seed);return {version:1,active:0,branches:[{name:'Origin',history:[state]}]}}
export function current(a){return a.branches[a.active].history.at(-1)}
export function commit(archive,state,turnBoundary=false){let a={...archive,branches:archive.branches.slice()},old=a.branches[a.active],history=old.history.slice();if(turnBoundary||history.length===1&&history[0].turn!==state.turn)history.push(state);else history[history.length-1]=state;a.branches[a.active]={...old,history:history.slice(-100)};return a}
export function fork(archive,branch,index){let source=archive.branches[branch];if(!source||!source.history[index])throw Error('Unknown timeline');let branches=archive.branches.slice();if(branches.length>=8)throw Error('Eight timelines maximum');branches.push({name:'Fork '+branches.length,history:source.history.slice(0,index+1)});return {...archive,active:branches.length-1,branches}}
