// Plays one whole Next turn, every rival included, away from the page. It runs
// the same endTurn on the same rules, so its answer is the one the page would
// have reached itself.
import {createEngine} from './engine.js?v=90-plan-memory-20261228';
import * as G from './game-model.js?v=90-plan-memory-20261228';
import {endTurn} from './turn-flow.js?v=90-plan-memory-20261228';
let engine=null,land=null,landKey='',line=Promise.resolve();
async function play({id,source,state,auto,fresh}){
 try{
  if(!engine)engine=await createEngine(source);else if(engine.source!==source)engine.replaceSource(source);
  if(!state)return;
  const key=JSON.stringify([state.seed,state.world||null,state.arrival?.region??null,state.gateSites||null]);
  if(key!==landKey){land=G.campaignMap(state);landKey=key}
  const now=G.freeze(state),out=endTurn(engine,now,land,auto,{fresh});
  // An unchanged old turn is not worth sending back.
  self.postMessage({id,out:out.error?{error:out.error}:{...out,closing:out.closing===now?null:out.closing}})
 }catch(error){self.postMessage({id,fault:String(error?.message||error)})}
}
self.onmessage=({data})=>{line=line.then(()=>play(data))};
