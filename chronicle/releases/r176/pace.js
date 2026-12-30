// Pace changes actual rules, not the spectator's playback speed.
// Standard preserves the earlier campaign. Marathon leaves movement and
// action semantics alone, but makes economic and narrative progress rarer.
export const PACES=Object.freeze({
 standard:Object.freeze({name:'Standard',research:1,production:1,growth:1,turnScale:1,chapterScale:1,findGap:0,gateGap:0,expeditionGap:0,gateScienceCap:4}),
 marathon:Object.freeze({name:'Marathon',research:5,production:3,growth:3,turnScale:4,chapterScale:2,findGap:10,gateGap:5,expeditionGap:8,gateScienceCap:2})
});
export const paceKey=s=>Object.hasOwn(PACES,s?.pace)?s.pace:Object.hasOwn(PACES,s?.scenario?.pace)?s.scenario.pace:'standard';
export const gamePace=s=>PACES[paceKey(s)];
export const earlyPacing=s=>s?.openingPace===1&&paceKey(s)==='marathon';
// Foundation discoveries arrive earlier, while later tiers remain distinct
// even when a larger civilization gains science rapidly. Legacy saves keep
// their original flat 5× research pacing.
export const researchScale=(s,tier)=>earlyPacing(s)?([0,3,5,7,8,9][tier]||7):gamePace(s).research;
export function pacedCost(engine,s,base,kind,scaleOverride){
 const scale=scaleOverride??gamePace(s)[kind]??1;
 return scale===1?base:Math.max(1,Math.ceil(engine?engine.runPolicy('campaign-paced-cost',[base,scale]):base*scale))
}
export const expeditionCooldown=s=>Math.max(0,((s.expeditions||[]).at(-1)?.turn??-Infinity)+gamePace(s).expeditionGap-s.turn);
export const gateCooldown=s=>Math.max(0,(s.lastGateTurn??-Infinity)+gamePace(s).gateGap-s.turn);
