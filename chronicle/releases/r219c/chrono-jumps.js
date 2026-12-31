// Parallel journey choices are fixed routes, not an invisible difficulty knob.
// They share the existing scenario engine and chapter's historical divergence.
import {chapterOf,discoveryGoal} from './atlas-saga.js?v=97-mastery';
import {parallelForJump,parallelHistory} from './parallel-histories.js?v=99-harvest';
import {WORLD_SIZES,worldSize} from './world-geometry.js?v=92-culture';
const sizes=Object.keys(WORLD_SIZES);
const durations=[
 {id:'micro',name:'Micro journey',turns:30,seconds:40,size:'compact',limit:'compact',rivals:2,pace:'marathon',turnLimit:80,goalSize:'micro',fresh:[1,2,3],discoveryShift:-4},
 {id:'session',name:'Evening journey',turns:80,seconds:45,size:'large',limit:'grand',rivals:4,pace:'marathon',turnLimit:100,goalSize:'session',fresh:[2,4,6],discoveryShift:-2},
 {id:'marathon',name:'Marathon world',turns:240,seconds:60,size:null,limit:'huge',rivals:null,pace:'marathon',turnLimit:150,goalSize:'normal',fresh:[4,6,8],discoveryShift:0},
 {id:'epic',name:'Epic odyssey',turns:800,seconds:150,size:'huge',limit:'huge',rivals:12,pace:'marathon',turnLimit:200,goalSize:'epic',fresh:[12,16,20],discoveryShift:4}
];
const timeText=minutes=>minutes<60?Math.round(minutes)+' min':(Math.round(minutes/6)/10)+' h';
export const CHRONO_DURATIONS=Object.freeze(durations.map(d=>{
 const minutes=d.turns*d.seconds/60;
 return Object.freeze({...d,fresh:Object.freeze(d.fresh),estimatedMinutes:minutes,estimate:timeText(minutes)+' / world',sixWorldEstimate:timeText(minutes*6),fiveJumpEstimate:timeText(minutes*5),assumption:d.turns+' planned turns × '+d.seconds+' seconds/turn. Manual-play estimate; finish earlier or stay longer, Watch usually faster.'})
}));
export const chronoDuration=id=>CHRONO_DURATIONS.find(d=>d.id===id)||CHRONO_DURATIONS[2];
// The long profile is an explicit choice, not an invisible delay to every game.
// The first world and subsequent Epic passages have real completion horizons.
export const epicTurns=(duration,mode='steady')=>duration==='epic'?({shelter:180,steady:240,peril:300}[mode]||240):0;
const modes=[
 {id:'shelter',name:'Sheltered passage',tone:'Safer · shorter',difficulty:'easy',shift:-1,fresh:2,bonus:0},
 {id:'steady',name:'Uncharted passage',tone:'Standard journey',difficulty:'normal',shift:0,fresh:4,bonus:0},
 {id:'peril',name:'Fractured passage',tone:'Dangerous · greater rewards',difficulty:'hard',shift:1,fresh:6,bonus:3}
];
export const CHRONO_JUMPS=Object.freeze(modes.map(x=>Object.freeze(x)));
const modeOf=id=>CHRONO_JUMPS.find(q=>q.id===id)||CHRONO_JUMPS[1];
function seedFor(root,chapter){let n=(root>>>0)^0x65b9a911;for(const c of chapter)n=Math.imul(n^c.charCodeAt(0),0x45d9f3b)>>>0;return n%2147483647}
function routeSeed(seed,id){if(id==='steady')return seed;let n=(seed>>>0)^0x1c37d921;for(const c of id)n=Math.imul(n^c.charCodeAt(0),0x45d9f3b)>>>0;return n%2147483647}
function goalsFor(chapter,mode,rivals,size,duration){
 const goals={};
 for(const [key,target] of chapter.goals){
  const profile=duration.goalSize;
  if(key==='cities'){
   const base=profile==='micro'?1:profile==='session'?Math.max(2,Math.min(3,target)):profile==='epic'?Math.max(10,target):Math.max(3,target);
   goals[key]=Math.min(worldSize(size).cityGoal,Math.max(profile==='micro'?1:2,base+mode.shift))
  }else if(key==='worlds'){
   const base=profile==='micro'?Math.min(1,target):profile==='session'?Math.max(2,Math.min(3,target)):profile==='epic'?Math.max(12,target):Math.max(3,target);
   goals[key]=Math.max(1,base+mode.shift*(base>=6&&mode.shift<0?2:1))
  }else if(key==='pacts'){
   const base=profile==='micro'?1:profile==='session'?2:profile==='epic'?Math.max(7,target):target;
   goals[key]=Math.min(rivals,Math.max(1,base+mode.shift))
  }
  // Never remove a chapter's signature archive, maritime, celestial, or
  // domestic milestone. Discovery target is computed from the real arrival.
  else if(key!=='discoveries')goals[key]=target
 }
 const turns=epicTurns(duration.id,mode.id);
 if(turns)goals.turns=turns;
 return Object.freeze(goals)
}
// Every fresh expedition uses the actual first map, not an imaginary jump
// history. Short journeys shorten the real goals, never the game rules.
export function firstChronoRoute(size,rivals,durationId){
 const duration=chronoDuration(durationId);
 const mode=modeOf('steady');
 return Object.freeze({id:mode.id,duration:duration.id,goals:goalsFor(chapterOf('stranded'),mode,rivals,size,duration)});
}
export function chooseChronoJump(rootSeed,chapterId,id='steady',baseSeed=seedFor(rootSeed,chapterId),durationId='marathon',profile=0){
 const chapter=chapterOf(chapterId),mode=modeOf(id),duration=chronoDuration(durationId);
 const size=sizes[Math.max(0,Math.min(sizes.indexOf(duration.limit),sizes.indexOf(duration.size||chapter.size)+mode.shift))],room=worldSize(size),baseRivals=duration.rivals??chapter.rivals;
 const rivals=Math.max(1,Math.min(room.maxRivals,mode.shift<0?Math.ceil(baseRivals/2):baseRivals+2*mode.shift));
 const parallel=parallelForJump(rootSeed,chapterId,mode.id,profile),history=parallelHistory(parallel),goals=goalsFor(chapter,mode,rivals,size,duration),fresh=duration.fresh[mode.shift+1];
 const detail=mode.id==='shelter'?'More starting supplies, fewer opponents and shorter milestones.':mode.id==='peril'?'Scarcer supplies, wealthier rivals and longer milestones. Complete this chapter for three additional legacy marks.':'Ordinary starting supplies and the chosen journey length’s usual scale and milestones.';
 const route=Object.freeze({id:mode.id,duration:duration.id,goals,...([3,4,5].includes(profile)?{history:parallel}:{})}); // persisted data, no repeatable prize counter
 return {id:mode.id,name:mode.name,tone:mode.tone,detail,seed:routeSeed(baseSeed,mode.id),settings:{parallel,size,rivals,difficulty:mode.difficulty,pace:duration.pace,turnLimit:duration.turnLimit,...(history?.region?{region:history.region}:history?.procedural?{region:'random'}:{})},history,goals,fresh,bonusMarks:mode.bonus,route,duration,summary:room.name+' · '+rivals+' rivals · '+fresh+' or more fresh discoveries (or all remaining)'+(goals.turns?' · '+goals.turns+' turns to complete':'')}
}
export function chronoJumpOptions(rootSeed,chapterId,baseSeed=seedFor(rootSeed,chapterId),duration='marathon',profile=0){
 return CHRONO_JUMPS.map(q=>chooseChronoJump(rootSeed,chapterId,q.id,baseSeed,duration,profile))
}
// Actual initial technology count, not a guessed era floor. At the end of the
// tech tree all remaining discoveries count, even if fewer than target fresh.
export function jumpDiscoveryGoal(G,chapter,arrival,route){
 const mode=modeOf(route?.id),duration=chronoDuration(route?.duration),baseline=discoveryGoal(chapter,arrival.scenario?.era??chapter.era,G.techCatalog(arrival),G.ERAS);
 return Math.min(G.techCatalog(arrival).length,Math.max(baseline+mode.shift*2+duration.discoveryShift,arrival.techs.length+Math.max(route?.freshFloor||0,duration.fresh[mode.shift+1])))
}
// More marks are only archived by the existing one-time chapter completion.
// A forged bonus counter in a loaded file has no effect.
export function jumpBonusMarks(s,chapter){
 if([1,2].includes(s.cityless?.version))return [];
 return Array.from({length:modeOf(s.chronoJump?.id).bonus},(_,i)=>'jump:'+chapter+':peril:'+i)
}
export const jumpName=route=>modeOf(route?.id).name;
