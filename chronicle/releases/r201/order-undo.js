// Session-local, one-order undo. Only immutable snapshots are referenced;
// never replay a compensating action or cross a turn, branch, or rules change.
const names=Object.freeze({
 'bulk-order':'bulk treasury orders',move:'movement','settlement-stop':'settlement route',settle:'founding a city',
 attack:'attack','frontier-parley':'stand-down',improve:'land improvement',fortify:'fortify',hold:'wait',
 wake:'wake unit','wake-all':'wake all units','unit-auto':'standing unit order',project:'production choice','stop-program':'stop standing program','demolish-building':'building demolition',
 'repeat-project':'repeat production','queue-project':'queue project',
 'queue-up':'reorder production','queue-remove':'remove queued project',
 research:'research choice','plan-research':'plan research',
 'clear-research-plan':'clear research plan','remove-research-plan':'remove planned research',
 buy:'rush production','upgrade-unit':'unit upgrade',journey:'Atlas’s journey',
 'ruin-search':'ruin search','ruin-encounter':'ruin expedition','attune-gate':'gate awakening',expedition:'expedition',gadget:'relic use','gear-take':'pack gear','gear-replace':'swap gear','gear-auto-sell':'duplicate sale setting','sanctuary-build':'sanctuary facility','sanctuary-craft':'craft gear','sanctuary-restore':'restore gear','gear-discard':'leave gear','gear-use':'use gear','gear-socket':'enhance gear','gear-move':'move gear','gear-rotate':'rotate gear','gear-autopack':'pack gear',
 recharge:'recharge relics',trade:'trade agreement','court-exchange':'diplomatic exchange',war:'declare war',peace:'armistice',
 'work-policy':'city work policy','assign-home':'unit assignment','rename-city':'rename city'
})
export const undoLabel=action=>names[action?.type]||null;
export function makeUndoRecord(before,after,action,{book,source,selection,waiting,autoDone}){
 const label=undoLabel(action);
 if(!label||!before||!after||before===after||before.turn!==after.turn||before.seed!==after.seed||before.victory||after.victory)return null;
 return Object.freeze({before,after,label,book,source,selection,waiting,autoDone})
}
export const canUndoOrder=(entry,state,book,source)=>!!entry&&entry.after===state&&entry.book===book&&entry.source===source&&entry.before.turn===state.turn&&!state.victory;
