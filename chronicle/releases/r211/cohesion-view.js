// Presentation of the actual 35/85 thresholds in societyYields. No game state changes.
// Unity is only the label: saved and Sprout compatibility keys still use cohesion.
export const unityText=value=>String(value??'').replace(/\bcohesion\b/gi,'Unity');
const benefit=(expanded,culture)=>expanded?'+1 food, +1 production'+(culture?', +1 culture':'')+' per city':'+1 production per city';
export function cohesionSummary(value,expanded=false,culture=true){
 const high=benefit(expanded,culture);
 if(value>=85)return {effect:'United · '+high,guidance:'Keep Unity at 85 or above to keep the bonus.'};
 if(value<=35)return {effect:'Fractured · up to −1 food per city',guidance:'Solidarity adds +2 Unity each turn; reach 36 to remove the penalty.'};
 return {effect:'Stable · no yield change',guidance:'85+ grants '+high+'; 35 or less costs up to 1 food per city.'};
}
export function throneCohesionPreview(value,expanded=false,culture=true){
 const next=Math.min(100,value+3),gain=next-value;
 return (gain?'+'+gain+' Unity · '+value+' → '+next:'Unity already at 100')+
  (value<85&&next>=85?' · '+benefit(expanded,culture):value<=35&&next>35?' · food penalty removed':'');
}
