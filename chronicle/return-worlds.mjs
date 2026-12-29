// Going back to a world that was left, and playing it on: does it go exactly
// the same way every time, whatever happened in between?
//   node chronicle/return-worlds.mjs            (prints a report, about a minute)
//   node chronicle/return-worlds.mjs --record   (also writes return-worlds-report.json)
//   node chronicle/return-worlds.mjs --huge     (adds the cost of a turn on Large and Huge)
// Headless, with the real rules, the real reducer and the real computer player.
// Nothing here is used by the game. return-worlds.test.mjs runs the short part.
import {createHash} from 'node:crypto';import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {fileURLToPath} from 'node:url';import {resolve} from 'node:path';
import * as G from './game-model.js';import {createEngine} from './engine.js';import {watchStep} from './watch-model.js';import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
import {packValue,readSave,saveText} from './world-saves.js';import {makeCampaignBackup,prepareCampaignBackup} from './campaign-backup.js';
const file=n=>new URL(n,import.meta.url),sp=readFileSync(file('game.sp'),'utf8');
export const rules=sp,newEngine=()=>createEngine(sp);

// The same facts give the same hash, in whatever order they were written down.
const sorted=v=>Array.isArray(v)?v.map(sorted):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>[k,sorted(v[k])])):v;
export const hash=v=>createHash('sha256').update(JSON.stringify(sorted(v))).digest('hex').slice(0,16);

// Two ways to be away: a steward plays on for the player, or nobody does.
export const STEWARDS=Object.freeze({
 steward:(engine,s,map)=>watchStep(engine,s,map,'balanced').state,
 nobody:(engine,s,map)=>{const r=G.transition(engine,s,map,{type:'turn'});if(r.error)throw Error(r.error);return r.state}
});
// A world plays by the rule book it was saved with.
const useRules=(engine,archive,s)=>engine.replaceSource(archive.rules?.[s.ruleKey]||sp);
export function playOn(engine,archive,turns,{by='steward',commit=true}={}){
 let a=archive,s=G.current(a);useRules(engine,a,s);const map=G.campaignMap(s),hashes=[];
 for(let i=0;i<turns&&!s.victory;i++){s=STEWARDS[by](engine,s,map);if(commit)a=G.commit(a,s,true);hashes.push(s.turn+':'+hash(s))}
 return {archive:a,state:s,hashes}
}
export function begin(engine,seed,options){
 let a=G.newArchive(seed,true,{pace:'marathon',victory:'sandbox',turnLimit:200,cityStateDensity:'normal',culture:true,...options}),s=G.current(a);
 const r=G.transition(engine,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id});if(r.error)throw Error(r.error);
 return G.commit(a,r.state)
}
// What someone who comes back would notice. Only facts from the two states.
export function changes(before,after){
 const names=s=>new Map([['Yours',s],...s.rivals.map(r=>[r.name,r])]),towns=s=>new Map([...names(s)].flatMap(([owner,q])=>q.cities.map(c=>[c.id+' '+c.name,owner]))),was=towns(before),is=towns(after);
 const pacts=s=>s.rivals.map(r=>[r.name,r.defeated?'gone':r.war?'war':r.treaty?'treaty':'apart']),old=new Map(pacts(before));
 return {turns:[before.turn,after.turn],discoveries:after.techs.filter(t=>!before.techs.includes(t)),
  founded:[...is].filter(([k])=>!was.has(k)).map(([k,o])=>k.replace(/^\S+ /,'')+' ('+o+')'),lost:[...was].filter(([k])=>!is.has(k)).map(([k,o])=>k.replace(/^\S+ /,'')+' ('+o+')'),
  taken:[...is].filter(([k,o])=>was.has(k)&&was.get(k)!==o).map(([k,o])=>k.replace(/^\S+ /,'')+': '+was.get(k)+' → '+o),
  relations:pacts(after).filter(([n,x])=>old.get(n)!==x).map(([n,x])=>n+': '+old.get(n)+' → '+x),
  people:[before,after].map(s=>s.cities.reduce((n,c)=>n+c.pop,0)),gold:[before.gold,after.gold],score:[before.score,after.score],end:after.victory||''}
}

export const CAMPAIGNS=Object.freeze([
 {id:'compact',seed:1816,options:{id:'random',size:'compact',rivals:4,pace:'standard'},before:14,away:12},
 {id:'large',seed:1299,options:{id:'random',size:'large',rivals:6},before:8,away:8}
]);
// One world is left, others are visited, and the traveller returns. Each road
// back must give the same turns as staying would have given.
export async function returnTo({id,seed,options,before,away},{by='steward'}={}){
 const t0=performance.now(),engine=await newEngine(),left=playOn(engine,begin(engine,seed,options),before).archive,departure=G.current(left),mark=hash(departure);
 const stay=playOn(engine,left,away,{by}),roads={};
 const road=(name,archive,e=engine)=>{const r=playOn(e,archive,away,{by});roads[name]=r.hashes.join()===stay.hashes.join()};
 road('the same turns again',left);
 road('a new start of the game',left,await newEngine());
 road('a saved and opened game',readSave(packValue(left)));
 road('a plain JSON copy',JSON.parse(JSON.stringify(left)));
 road('a backup',prepareCampaignBackup(makeCampaignBackup(left)).archive);
 {const f=G.fork(left,0,left.branches[0].history.length-1),other=playOn(engine,f,3,{by:'nobody'}).archive;road('after another future was tried',{...other,active:0})}
 {// from an earlier turn: the past repeats itself up to the departure
  const back=G.fork(left,0,left.branches[0].history.length-1-4),again=playOn(engine,back,4);roads['four turns earlier, played again']=hash(again.state)===mark}
 {// through the next world of a saga and home again
  const saga=beginSaga(G,left);if(saga.error)throw Error(saga.error);
  const start=saga.archive,plain=playOn(engine,start,away,{by}),out=advanceSaga(G,engine,writeGoals(engine,start),{});if(out.error)throw Error(out.error);
  let far=out.archive;const s=G.current(far),set=G.transition(engine,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id});far=playOn(engine,G.commit(far,set.state),3).archive;
  // The goals were written into the last turn only to open the gate. The world
  // itself is compared as it was left, one step back in its own history.
  let home=openSagaChapter(G,far,'stranded').archive;const h=home.branches[home.active].history;home={...home,branches:home.branches.map((b,i)=>i===home.active?{...b,history:h.slice(0,-1)}:b)};
  const r=playOn(engine,home,away,{by});roads['after three turns in the next world']=r.hashes.join()===plain.hashes.join()
 }
 return {id,seed,by,left:{turn:departure.turn,hash:mark},back:{turn:stay.state.turn,hash:hash(stay.state)},untouched:hash(G.current(left))===mark,roads,changes:changes(departure,stay.state),hashes:stay.hashes,ms:Math.round(performance.now()-t0)}
}
// A copy of the last turn with the first world's goals met, as a new turn.
function writeGoals(engine,a){
 const s=G.clone(G.current(a)),tile=s.cities[0].tile;while(s.cities.length<5)s.cities.push({...G.clone(s.cities[0]),id:s.nextId++,name:'City '+s.nextId});
 s.techs=G.TECHS.map(t=>t.id);s.research=null;s.expeditions=G.DIMENSIONS.slice(0,6).map(d=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:1}));for(const r of s.rivals){r.treaty=true;r.war=false}
 s.domesticTrade={from:'City 0',to:'City 1',turn:1,tile,kind:'road'};s.maritimeTrade={...s.domesticTrade,kind:'sea'};s.cities[0].buildings=[...new Set([...s.cities[0].buildings,'archive','celestial'])];
 return G.commit(a,G.freeze(s),true)
}

// ---- saves of earlier versions, played on under their own rules ----
export const OLD=JSON.parse(readFileSync(file('return-worlds-saves.json'),'utf8')).saves;
export const oldText=v=>gunzipSync(Buffer.from(OLD[v].data,'base64')).toString('utf8');
export async function oldSave(version,turns=5){
 const text=oldText(version),engine=await newEngine(),other=await newEngine(),a=prepareCampaignBackup(text).archive,out=[];
 const books=a.saga?[a.saga.active,...Object.keys(a.saga.worlds)].map(id=>[id,openSagaChapter(G,a,id).archive]):a.branches.map((b,i)=>[b.name,{...a,active:i}]);
 for(const [name,book] of books){const one=playOn(engine,book,turns),two=playOn(other,readSave(saveText(book)),turns);out.push({name,from:G.current(book).turn,to:one.state.turn,end:one.state.victory,same:one.hashes.join()===two.hashes.join(),hash:hash(one.state)})}
 return {version,shape:OLD[version].shape,same:hash(a)===hash(readSave(text)),books:out}
}

// ---- damaged backups: refused, or a world that still plays; never a crash ----
export async function damage(archive,{seed=7,tries=60}={}){
 const text=makeCampaignBackup(archive,{now:new Date(0)}),engine=await newEngine(),n=text.length;let x=seed;const next=m=>(x=(x*1103515245+12345)%2147483648)%m;
 const out={tries:0,refused:0,cutsRefused:0,same:0,changed:0,broken:[]},whole=hash(archive);
 const one=(what,t)=>{out.tries++;let a;try{a=prepareCampaignBackup(t).archive}catch{out.refused++;if(what.startsWith('cut'))out.cutsRefused++;return}
  if(hash(a)===whole){out.same++;return}
  try{const s=G.current(a);if(!s.landing)playOn(engine,a,1);out.changed++}catch(e){out.broken.push(what+': '+e.message)}};
 for(let i=1;i<=10;i++)one('cut at '+i*10+'%',text.slice(0,Math.floor(n*i/10.5)));
 for(let i=0;i<tries;i++){const at=next(n);one('one character at '+at,text.slice(0,at)+String.fromCharCode(48+next(10))+text.slice(at+1))}
 for(let i=0;i<tries/4;i++){const at=next(n-400);one('a piece missing at '+at,text.slice(0,at)+text.slice(at+1+next(300)))}
 for(let i=0;i<tries/4;i++){const p=next(n-900),q=next(n-900);one('a piece copied over another at '+q,text.slice(0,q)+text.slice(p,p+200)+text.slice(q+200))}
 return out
}

// ---- what a stay away costs ----
export async function cost(size,rivals,turns,{warm=30}={}){
 const engine=await newEngine();let a=playOn(engine,begin(engine,1299,{id:'random',size,rivals}),warm).archive;const s0=G.current(a);
 const run=by=>{globalThis.gc?.();const m=process.memoryUsage().heapUsed,t=performance.now(),r=playOn(engine,a,turns,{by}),ms=performance.now()-t;globalThis.gc?.();const done=r.state.turn-s0.turn;return {by,turns:done,...(r.state.victory?{end:r.state.victory}:{}),msPerTurn:+(ms/Math.max(1,done)).toFixed(1),keptMB:+((process.memoryUsage().heapUsed-m)/1048576).toFixed(1),saveKB:Math.round(packValue(r.archive).length/1024)}};
 return {size,rivals,from:s0.turn,runs:[run('steward'),run('nobody')]}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const report={campaigns:[],old:[],damage:null,cost:[]},ok=b=>b?'same':'DIFFERENT';
 for(const c of CAMPAIGNS)for(const by of Object.keys(STEWARDS)){
  const r=await returnTo(c,{by});report.campaigns.push(r);console.log('\n'+c.id+', '+(by==='nobody'?'nobody looks after it':'a steward plays on')+': turn '+r.left.turn+' ('+r.left.hash+') to '+r.back.turn+' ('+r.back.hash+'), '+r.ms+' ms');
  for(const [k,v] of Object.entries(r.roads))console.log('  '+ok(v).padEnd(10)+k);console.log('  left as it was: '+r.untouched);console.log('  '+JSON.stringify(r.changes))
 }
 for(const v of Object.keys(OLD)){const r=await oldSave(v);report.old.push(r);console.log('\nsave of v'+v+', '+r.shape+': '+r.books.map(b=>b.name+' '+b.from+'→'+b.to+(b.end?' ('+b.end+')':'')+' '+ok(b.same)).join(', '))}
 {const e=await newEngine(),a=playOn(e,begin(e,1816,CAMPAIGNS[0].options),6).archive;report.damage=await damage(a,{tries:300});console.log('\ndamaged backups: '+JSON.stringify(report.damage))}
 for(const q of [['compact',4,30],...(process.argv.includes('--huge')?[['large',8,15],['huge',12,8,20]]:[])]){const r=await cost(q[0],q[1],q[2],{warm:q[3]||30});report.cost.push(r);console.log('\n'+JSON.stringify(r))}
 if(process.argv.includes('--record')){const p=file('return-worlds-report.json');if(existsSync(p)){const old=JSON.parse(readFileSync(p,'utf8'));for(const c of report.campaigns){const o=old.campaigns.find(q=>q.id===c.id&&q.by===c.by);if(o)console.log(c.id+' '+c.by+': '+(o.hashes.join()===c.hashes.join()?'the same turns as recorded':'other turns than recorded; the rules or the data have changed'))}}writeFileSync(p,JSON.stringify(report,null,1)+'\n')}
}
