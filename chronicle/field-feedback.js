// Presentation only: read the same validated field receipts as the scorer.
// No new marks, inventory, progress, or stored flags.
import {citylessProgress} from './cityless-expedition.js';
export const FIELD_CUES=Object.freeze({'sun-seal':'field-sun','star-lens':'field-lens',hourglass:'field-hourglass'});
export function fieldFeedback(before,after){
 if(!before||!after||before.seed!==after.seed||before.turn>after.turn||before.cityless?.version!==2||after.cityless?.version!==2)return [];
 const a=citylessProgress(before),b=citylessProgress(after);
 if(!a||!b||a.refuge!==b.refuge||a.targets.some((t,i)=>t.tile!==b.targets[i]?.tile||t.id!==b.targets[i]?.id)||b.failed||a.complete)return [];
 const seen=new Set(after.explored||[]),prior=new Set(a.earned.map(t=>t.id)),out=[];
 for(const r of b.earned)if(!prior.has(r.id)&&r.turn>=before.turn&&r.turn<=after.turn&&seen.has(r.tile))out.push({kind:'field-relic',tile:r.tile,relic:r.id,cue:FIELD_CUES[r.id]});
 if(b.complete&&!a.complete&&seen.has(b.refuge))out.push({kind:'field-home',tile:b.refuge,cue:'field-home'});
 return out;
}
export function fieldRewardCue(before,after){return fieldFeedback(before,after).at(-1)?.cue??null}
