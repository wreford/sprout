// The optional overview of how rivals stand with each other. It names only
// what the player could know: at least one side has been met.
import {relation} from './relations.js?v=99-settlers-arrive-20261229';
export function knownRelations(s,met){
 const wars=[],pacts=[];if(!s.relations)return {wars,pacts};
 for(let a=0;a<s.rivals.length;a++)for(let b=a+1;b<s.rivals.length;b++){
  const q=relation(s,a,b);if(!q||!q.war&&!q.pact||s.rivals[a].defeated||s.rivals[b].defeated||!met(a)&&!met(b))continue;
  if(q.war){const by=q.by===b?b:a;wars.push({a:by,b:by===a?b:a,since:q.war})}else pacts.push({a,b,since:q.pact})
 }
 return {wars:wars.sort((p,q)=>q.since-p.since),pacts:pacts.sort((p,q)=>q.since-p.since)}
}
const listed=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1);
export function relationLine(s,j,known){
 const other=q=>q.a===j?q.b:q.b===j?q.a:-1,names=list=>list.map(other).filter(k=>k>=0).map(k=>s.rivals[k].name),wars=names(known.wars),pacts=names(known.pacts);
 return [wars.length?'At war with '+listed(wars):'',pacts.length?'Pact with '+listed(pacts):''].filter(Boolean).join(' · ')
}
export function relationsPanel(s,known,safe){
 if(!known.wars.length&&!known.pacts.length)return '';
 const name=k=>safe(s.rivals[k].name),count=(n,one,many)=>n?n+' '+(n===1?one:many):'',row=(q,word)=>'<li><span>'+name(q.a)+' '+word+' '+name(q.b)+'</span><small>since turn '+q.since+'</small></li>';
 return '<details class="world-relations"><summary>Between rivals · '+[count(known.wars.length,'war','wars'),count(known.pacts.length,'pact','pacts')].filter(Boolean).join(' · ')+'</summary><ul>'+known.wars.map(q=>row(q,'at war with')).join('')+known.pacts.map(q=>row(q,'in a pact with')).join('')+'</ul><p class="small-note">Pact partners trade, and resent anyone who attacks the other. Peace after a war holds for a while.</p></details>'
}
