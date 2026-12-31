// Read-only map inspection of real charted territorial sites. This is a
// presentation selection, never an attack action or persistent unit order.
import {frontierVisible} from './frontier-encounters.js';
export function frontierInspectionTarget(s,focus,{branch,screen,selected,unit,snapshot}){
 if(!focus||!s||s.turn!==focus.turn||s.seed!==focus.seed||branch!==focus.branch||screen!=='orders'||snapshot||selected!==focus.tile||unit!==null||s.victory)return null;
 return frontierVisible(s).find(q=>q.id===focus.id&&q.tile===focus.tile)||null;
}
export function nearestFrontierUnit(units,target,{distance,range,ready}){
 if(!target)return null;
 return units.filter(ready).map(u=>({u,d:distance(u.tile,target.tile)}))
  .sort((a,b)=>Number(b.d<=range(b.u))-Number(a.d<=range(a.u))||a.d-b.d||a.u.id-b.u.id)[0]?.u||null;
}
