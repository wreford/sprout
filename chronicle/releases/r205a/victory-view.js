// This is a presentation of existing tracked objectives, not another victory
// rule. Saga/sandbox/continued campaigns deliberately have no automatic end.
export function victoryHeading(state){
 const open=!!state.campaign?.freeplay;
 return {open,title:open?'Milestones':'Victory paths',turn:'Turn '+state.turn+(open?'':'/'+(state.campaign?.turnLimit||100))}
}
export function victoryCardView(path,{open=false,gateAvailable=true,rule=null}={}){
 const ratio=path.goals.length?path.goals.reduce((sum,g)=>sum+(g.target>0?Math.min(1,Math.max(0,g.value/g.target)):Number(g.done)),0)/path.goals.length:0;
 if(open){
  // "unavailable" in campaignProgress mixes the scenario's enabled victory
  // keys with structural unavailability. Open-ended worlds need no victory key.
  const unavailable=path.name==='Gateway'&&!gateAvailable;
  const complete=!unavailable&&path.goals.length>0&&path.goals.every(g=>g.done);
  return {complete,badge:complete?'Milestone reached':unavailable?'Unavailable':Math.min(99,Math.round(ratio*100))+'%',note:unavailable?'No gateways in this world.':complete?'':'Optional milestone · no automatic ending.',claim:'',danger:false}
 }
 const claim=path.claim?path.claim.by===0?'You hold this claim. You win on turn '+path.claim.wins+' if no one passes your prestige.':path.claim.name+' holds this claim and wins on turn '+path.claim.wins+'. Pass their prestige with this goal met, or take their cities.':path.met&&rule?'Goals met. A claim can start on turn '+rule.opens+'.':path.rival?'Closest rival: '+path.rival.name+', goals met, '+path.rival.prestige+' prestige.':'';
 return {complete:path.complete,badge:path.complete?'Achieved':path.claim?path.claim.by===0?'Your claim':'Claimed':Math.round(ratio*100)+'%',note:path.unavailable?'Not enabled for this scenario.':'',claim,danger:!!path.claim?.by}
}
export function chapterMilestones(archive,progress,retreat={},defeated=false){
 if(!archive?.saga||!progress)return null;
 const finished=!!archive.saga.completed?.[progress.chapter.id];
 const total=progress.goals.length,done=progress.goals.filter(g=>g.done).length;
 let action=null;
 if(finished&&progress.next&&archive.saga.worlds?.[progress.next.id]){
  action={do:'saga-open',key:progress.next.id,label:'Return to next world',detail:'This chapter is already recorded.'}
 }else if(!finished&&progress.complete&&progress.atlasAlive&&!defeated){
  action={do:'saga-travel',label:progress.next?'Travel onward':'Complete expedition',detail:progress.next?'Chapter goals complete · choose what travels.':'Final chapter goals complete.'}
 }else if(!finished&&retreat.allowed){
  action={do:'saga-escape',label:progress.next?'Leave this world':'Bank memories',detail:(retreat.gemCost?'1 Chrono gem':'No gem toll')+' · keep earned memories, no victory rewards.'}
 }
 return {label:finished?'Chapter record':'Chapter goals · '+done+'/'+total,action}
}
