// When a full Marathon can end in peace. The dates are Sprout policy
// (victory-season); this file keeps the claims. One rule serves everyone: no
// peaceful victory before a quarter of the campaign, or without Electricity.
// From then on the most prestigious civilization that meets a goal claims it,
// and wins once it has held the claim. Conquest and defeat are not affected.
import {paceKey} from './pace.js?v=99-settlers-arrive-20261229';
export const PATHS=Object.freeze(['conquest','celestial','federation','gateway','heritage']);
export const pathName=k=>k[0].toUpperCase()+k.slice(1);
export const CLAIM_TECH=Object.freeze({id:'electricity',name:'Electricity'});
// The same campaigns as campaignVictoryEarliest: a full Marathon open to every
// path. A chosen victory, Standard, Sandbox and free play keep their own endings.
export function victoryRule(engine,s){
 const c=s.campaign;if(c?.version!==2||c.freeplay||paceKey(s)!=='marathon'||c.victory&&c.victory!=='all')return null;
 const [opens,hold]=engine.runPolicy('victory-season',c.turnLimit);return {opens,hold,tech:CLAIM_TECH,grace:c.rivalGrace||0}
}
const open=(s,k)=>!s.campaign.victory||s.campaign.victory==='all'||s.campaign.victory===k;
export const claimant=(s,by)=>by===0?'You':s.rivals[by-1]?.name||'A rival';
const listed=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1);
const possessive=who=>who==='You'?'Your':who+(who.endsWith('s')?'’':'’s');
// `standings` lists every civilization as {by,flags,prestige,ready}; 0 is the
// player. Claims are kept in the campaign; what changed comes back as sentences.
export function settleClaims(engine,s,standings){
 const rule=victoryRule(engine,s),old=s.campaign?.claims||{};if(!rule){if(s.campaign?.claims)delete s.campaign.claims;return []}
 const claims={},news=[],fresh=new Map(),last=new Map(),lapsed=[],met=[],add=(m,by,k)=>m.set(by,[...(m.get(by)||[]),pathName(k)]);
 for(const [i,k] of PATHS.entries()){if(!i||!open(s,k))continue;
  const able=standings.filter(q=>q.flags[i]),had=old[k];
  if(s.turn<rule.opens){if(able.some(q=>q.by===0)&&!s.campaign.met?.includes(k)){s.campaign.met=[...(s.campaign.met||[]),k];met.push(pathName(k))}continue}
  // Equal prestige never moves a claim; a fresh tie goes to the player.
  const best=able.filter(q=>q.ready).sort((a,b)=>b.prestige-a.prestige||Number(b.by===had?.by)-Number(a.by===had?.by)||a.by-b.by)[0];
  if(!best){if(had)lapsed.push(possessive(claimant(s,had.by))+' '+pathName(k)+' claim has lapsed.');continue}
  claims[k]=had?.by===best.by?had:{by:best.by,since:s.turn};
  if(claims[k]!==had){add(fresh,best.by,k);if(had?.by===0)lapsed.push('Your '+pathName(k)+' claim is lost: '+claimant(s,best.by)+' passed your prestige.')}
  else if(claimWins(rule,had)-s.turn===5)add(last,best.by,k)
 }
 if(met.length)news.push('Your '+listed(met)+' goals are met. Peaceful victories open on turn '+rule.opens+'.');
 if(s.turn===rule.opens-rule.hold){const near=standings.filter(q=>q.by&&(q.flags[1]&&open(s,'celestial')||q.flags[4]&&open(s,'heritage'))).sort((a,b)=>b.prestige-a.prestige)[0];if(near)news.push('Peaceful victories open in '+rule.hold+' turns. Closest rival: '+claimant(s,near.by)+'.')}
 // Told in this order, so a rival's claim is the newest line in the history.
 for(const [by,paths] of last)news.push('5 turns left · '+possessive(claimant(s,by))+' '+listed(paths)+' claim.');
 for(const [by,paths] of [...fresh].sort((a,b)=>Number(b[0]===0)-Number(a[0]===0)))news.push(by===0?'You claim '+listed(paths)+'. Hold it until turn '+(s.turn+rule.hold)+' to win.':'Victory claim · '+claimant(s,by)+': '+listed(paths)+'. It wins on turn '+claimWins(rule,{by,since:s.turn})+' unless overtaken.');
 news.unshift(...lapsed);
 if(Object.keys(claims).length)s.campaign.claims=claims;else delete s.campaign.claims;return news
}
// A rival also waits out the grace the player was promised at the start.
export const claimWins=(rule,claim)=>Math.max(claim.since+rule.hold,claim.by?rule.grace||0:0);
export function claimedVictory(engine,s){
 const rule=victoryRule(engine,s);if(!rule)return null;
 const won=PATHS.flatMap((k,i)=>{const q=s.campaign.claims?.[k];return q&&s.turn>=claimWins(rule,q)?[{path:k,index:i,by:q.by}]:[]});
 return won.find(q=>q.by===0)||won[0]||null
}
