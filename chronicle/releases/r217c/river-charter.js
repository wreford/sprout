// A finite, optional home-world rescue. The river and both banks are real
// mapped terrain; no generated gates, fantasy city or extra standing unit.
import {geometryOf} from './world-geometry.js';
import {riverBank,riverChannel} from './rivers.js';
export const RIVER_CHARTER_KEY='river-charter', RIVER_RELIEF_COST=8;
const dry=t=>t&&t.terrain!=='water'&&t.terrain!=='mountain'&&!riverChannel(t);
const heroOf=s=>s.units?.find(u=>u.type==='traveler');
const entryOf=s=>(s.fieldFinds||[]).find(q=>q.key===RIVER_CHARTER_KEY);
const homeOf=(s,q)=>s.cities.find(c=>c.id===q.home)||s.cities[0];
export const riverCharterComplete=s=>{const q=s.riverCharter,e=entryOf(s);return q?.version===1&&q.stage==='complete'&&Number.isInteger(q.completed?.turn)&&[0,1].includes(q.completed?.choice)&&e?.resolved===q.completed.turn&&e.choice===q.completed.choice};
function refugeFor(s,map,hero,plan,hostiles){
 const geo=geometryOf(s),seen=new Set(s.explored),source=hero.tile;
 if(!riverBank(map[source])||!dry(map[source]))return null;
 const occupied=new Set([...s.cities,...s.rivals.flatMap(r=>r.cities),...(s.cityStates||[]),...hostiles].map(u=>u.tile));
 const found=new Set();
 // Only downstream watercourses already seen. No hidden tile is disclosed
 // by the event. A real passable known route is mandatory.
 for(const head of geo.adjacent(source).filter(k=>seen.has(k)&&riverChannel(map[k]))){
  let k=head;
  for(let step=1;step<=4;step++){
   const next=map[k]?.riverTo;if(!Number.isInteger(next)||!seen.has(next)||!riverChannel(map[next]))break;k=next;
   for(const bank of geo.adjacent(k)){
    const d=geo.distance(source,bank);
    if(d>=2&&d<=4&&seen.has(bank)&&dry(map[bank])&&riverBank(map[bank])&&!map[bank].site&&!occupied.has(bank))found.add(bank)
   }
  }
 }
 if(!found.size)return null;
 const routes=plan(source);
 return [...found].filter(k=>routes.dist.has(k)).sort((a,b)=>routes.dist.get(a)-routes.dist.get(b)||a-b)[0]??null
}
function finish(s,q,choice,log){
 const city=homeOf(s,q);if(!city||entryOf(s)?.resolved!==undefined)return 'The relief is no longer available.';
 const food=choice===0?8:12,gold=choice===0?RIVER_RELIEF_COST:0;
 if(gold&&s.gold<gold)return 'You need '+gold+' gold for provisions.';
 s.gold-=gold;city.food+=food;
 q.stage='complete';q.completed={turn:s.turn,choice,city:city.id,goldSpent:gold,food};
 const detail=(gold?'−'+gold+' gold · ':'')+'+'+food+' food · River Charter legacy earned';
 s.fieldFinds=s.fieldFinds.map(v=>v.key===RIVER_CHARTER_KEY?{...v,resolved:s.turn,choice,detail}:v);
 log('River Charter · '+detail+'.');return ''
}
export function chooseRiverCharter(s,choice,log=()=>{}){
 const q=s.riverCharter,hero=heroOf(s);
 if(s.riverStories!==1||q?.stage!=='decision'||!entryOf(s)||!homeOf(s,q)||!hero)return 'Reach the refuge before choosing a rescue.';
 if(choice===0)return finish(s,q,0,log);
 if(choice!==1)return 'Choose provisions or escort.';
 if(hero.tile!==q.refuge)return 'Atlas must return to the refuge to lead the escort.';
 q.stage='escort';q.escorted=s.turn;log('Atlas guides the survivors towards '+homeOf(s,q).name+'.');return ''
}
export function advanceRiverCharter(s,map,action,{plan,hostiles=()=>[],addFind,log=()=>{}}){
 if(s.riverStories!==1||s.factionName||s.landing||s.victory||!s.cities.length||s.turn<8||!['move','turn'].includes(action.type))return;
 const hero=heroOf(s);if(!hero)return;
 if(!s.riverCharter){
  if(action.type==='move'&&action.unit!==hero.id)return;
  const refuge=refugeFor(s,map,hero,plan,hostiles());
  if(refuge===null)return;
  s.riverCharter={version:1,stage:'survey',source:hero.tile,refuge,home:s.cities[0].id,started:s.turn};
 }
 const q=s.riverCharter;if(q.stage==='complete')return;
 if(!entryOf(s)&&addFind(s,RIVER_CHARTER_KEY,RIVER_CHARTER_KEY,q.refuge,{deferred:true}))log('A displaced river community waits downstream.');
 if(action.type!=='move'||action.unit!==hero.id)return;
 if(q.stage==='survey'&&hero.tile===q.refuge){q.stage='decision';q.surveyed=s.turn;log('Atlas reaches the river refuge. Choose provisions or an escort when ready.');}
 else if(q.stage==='escort'&&hero.tile===homeOf(s,q)?.tile&&entryOf(s))finish(s,q,1,log);
}
export function riverCharterView(s,map,plan=null){
 const q=s.riverCharter,hero=heroOf(s),entry=entryOf(s),home=q&&homeOf(s,q);
 if(!q||!entry||q.stage==='complete'||s.victory)return null;
 const target=q.stage==='escort'?home?.tile:q.refuge,stage=q.stage;
 const route=hero&&Number.isInteger(target)&&plan?plan(hero.tile,target).route(target):null,escortRoute=stage==='decision'&&home&&plan?plan(q.refuge,home.tile).route(home.tile):null;
 return {stage,target,source:q.source,refuge:q.refuge,home:home?.name??null,homeTile:home?.tile??null,route,
  canAid:stage==='decision'&&!!hero&&!!home&&s.gold>=RIVER_RELIEF_COST,
  canEscort:stage==='decision'&&!!hero&&!!home&&hero.tile===q.refuge&&(!plan||!!escortRoute),escortDistance:escortRoute?.length??null,
  blocked:!hero?'Atlas is unavailable.':Number.isInteger(target)&&hero.tile!==target&&plan&&!route?'No known route yet. Explore or clear the approach.':'',
  terrain:Number.isInteger(target)?map[target]?.terrain:null,
  title:stage==='survey'?'Reach the river refuge':stage==='decision'?'Choose how to help':'Escort the survivors home'}
}
