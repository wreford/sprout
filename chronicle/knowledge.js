import {pacedCost,earlyPacing,researchScale} from './pace.js?v=92-culture';
import {ERA_INSIGHTS,ERA_EVIDENCE} from './era-works.js?v=99-harvest';
// Research is cheaper when your civilization has actually done related work.
// These are optional routes to knowledge, not objectives required to end turns.
export const RESEARCH_INSIGHTS=Object.freeze({
 irrigation:'Build a farm',
 masonry:'Build a mine',
 pottery:'Grow a city to population 2',
 sailing:'Discover open water or found a coastal city',
 writing:'Visit an ancient ruin',
 currency:'Found a second city',
 'paved-roads':'Link two cities by a market road',
 bronze:'Build a mine on an ore deposit',
 metallurgy:'Complete a Workshop',
 mathematics:'Complete a Library',
 navigation:'Complete a Harbor',
 architecture:'Complete three ordinary buildings in your cities',
 astronomy:'Awaken two gates or complete an Academy',
 medicine:'Grow a city to population 4',
 sanitation:'Grow a city to population 5',
 banking:'Establish a treaty with another civilization',
 steam:'Complete Workshops in two cities',
 steel:'Complete a Foundry',
 iron:'Train or recruit a Spearman',
 machinery:'Complete a Foundry',
 chivalry:'Train or recruit Cavalry',
 printing:'Complete an Academy',
 radio:'Complete a Printing House',
 ...ERA_INSIGHTS
});
// Chronological narration uses completed-action text rather than instructions.
export const INSIGHT_EVIDENCE=Object.freeze({
 irrigation:'A farm was built',masonry:'A mine was built',pottery:'A city reached population 2',sailing:'Open water or a coastal settlement discovered',writing:'An ancient ruin was visited',currency:'A second city was founded','paved-roads':'Two cities were linked by a market road',bronze:'An ore deposit was mined',metallurgy:'A Workshop was completed',mathematics:'A Library was completed',navigation:'A Harbor was completed',architecture:'Three ordinary buildings completed',astronomy:'Astronomical knowledge uncovered',medicine:'A city reached population 4',sanitation:'A city reached population 5',banking:'A treaty was established',steam:'Two Workshops were completed',steel:'A Foundry was completed',iron:'A Spearman joined the army',machinery:'A Foundry was completed',chivalry:'Cavalry joined the army',printing:'An Academy was completed',radio:'A Printing House was completed',
 ...ERA_EVIDENCE
});
export const hasInsights=s=>s?.researchInsights!==undefined;
export const earnedInsight=(s,id)=>s.researchInsights?.[id]||null;
export function researchQuote(engine,s,t){
 const unpaced=engine.run('research-cost',t.tier),paced=pacedCost(engine,s,unpaced,'research',researchScale(s,t.tier)),base=s?.deliberateEconomy===1?engine.runPolicy('deliberate-research-cost',[paced,s.cities?.length||0,t.tier]):paced,earned=earnedInsight(s,t.id);
 // Receipts store the unpaced saving. Scale its actual value only in the
 // new Marathon profile, so a eureka is meaningful and old saves unchanged.
 const saving=earned?Math.max(0,Math.min(base-1,(earlyPacing(s)||s?.deliberateEconomy===1)?Math.round(earned.saving*base/Math.max(1,unpaced)):earned.saving)):0;
 return {cost:base-saving,base,saving,earned,objective:hasInsights(s)?RESEARCH_INSIGHTS[t.id]||null:null};
}
export function markInsight(engine,s,tech,tile,t,log){
 if(!hasInsights(s)||!t||!Object.hasOwn(RESEARCH_INSIGHTS,tech)||s.techs.includes(tech)||earnedInsight(s,tech))return false;
 const base=engine.run('research-cost',t.tier),saving=Math.max(0,Math.min(base-1,Math.floor(engine.runPolicy('research-insight-saving',base))));
 if(!saving)return false;
 s.researchInsights={...s.researchInsights,[tech]:{turn:s.turn,tile,saving}};
 const quotedSaving=researchQuote(engine,s,t).saving;if(earlyPacing(s))s.researchInsights[tech].quotedSaving=quotedSaving;
 log?.(s,t.name+' inspired · '+quotedSaving+' science saved.');
 return true;
}
