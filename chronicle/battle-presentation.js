// Receipts are ephemeral facts returned by a committed combat action. These
// helpers change presentation only, never its damage, target, rules or save.
export const BATTLE_DURATION=680;
export const BATTLE_LIMIT=3;
const clamp=n=>Math.max(0,Math.min(1,n));
export const battlePriority=b=>b.capture||b.presentation?.attackerLost||b.presentation?.defenderLost?3:b.presentation?.breach?2.5:b.counter>0?2:b.presentation?.style==='ranged'||b.presentation?.style==='relic'?1:0;
// Actual known endpoints only. No hidden terrain or unseen combatant details.
export function visibleBattles(events,seen){
 return (events||[]).filter(e=>Number.isInteger(e.from)&&Number.isInteger(e.to)&&seen.has(e.from)&&seen.has(e.to))
}
export function battleCueFor(b){
 if(!b)return null;
 if(!b.presentation)return 'attack';
 if(b.presentation.defenderKind==='hostile'&&b.presentation.defenderLost&&!b.presentation.attackerLost&&!b.capture)return b.presentation.style==='ranged'?'battle-frontier-clear-ranged':'battle-frontier-clear';
 if(battlePriority(b)===3)return b.presentation.style==='ranged'?'battle-decisive-ranged':b.presentation.style==='relic'?'battle-decisive-relic':'battle-decisive';
 if(b.presentation.breach)return 'battle-breach';
 if(b.presentation.style==='relic')return 'battle-relic';
 if(b.presentation.style==='ranged')return b.counter>0?'battle-ranged-counter':'battle-ranged';
 if(b.presentation.defenderKind==='hostile'&&b.presentation.frontierType==='frontier-wolves')return 'battle-wolves';
 if(b.presentation.defenderKind==='hostile'&&b.presentation.frontierType==='frontier-boar')return 'battle-boar';
 return b.counter>0?'battle-clash':'battle-melee'
}
export function strongestBattle(events){
 return events.reduce((best,b)=>!best||battlePriority(b)>battlePriority(best)?b:best,null)
}
// One bounded presentation, not a replay of the simulation. The surviving
// attacker's miniature nudges only inside its tile, and all coordinates
// settle to their actual map positions.
export function battleFrame(b,elapsed,still=false){
 if(elapsed<0||elapsed>=BATTLE_DURATION)return null;
 const t=still?.53:clamp(elapsed/BATTLE_DURATION),ranged=b.presentation?.style==='ranged'||b.presentation?.style==='relic',land=ranged?.37:.24;
 const hit=clamp((t-land)/.50),impact=t>=land&&hit<1,fade=still?1:Math.min(1,(1-t)*3.8);
 // Surviving figures absorb the strike with a quick grounded recoil.
 // No continued movement, altered hex, camera shift, or reduced-motion shake.
 const recoilPulse=(start,span)=>t>start&&t<start+span?Math.sin(Math.PI*(t-start)/span):0;
 const recoil=still||b.presentation?.defenderLost||b.presentation?.defenderKind==='city'||!(b.damage>0)?0:recoilPulse(land,.24)*(b.presentation?.breach ? .12 : .08);
 const counterRecoil=still||b.presentation?.attackerLost||!(b.counter>0)?0:recoilPulse(land+.18,.22)*.07;

 return {t,ranged,lunge:still||ranged?0:t<land?Math.sin(Math.PI/2*t/land)*.17:.17*Math.pow(1-clamp((t-land)/.16),2),
  recoil,counterRecoil,shot:!still&&ranged&&t<land?.10+.90*clamp(t/land):null,impact,hit,fade,
  damage:still||t>=land,counter:still||t>=land+.18,lost:!!(b.presentation?.defenderLost||b.presentation?.attackerLost),settled:still}
}
