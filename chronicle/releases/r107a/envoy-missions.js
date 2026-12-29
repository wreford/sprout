// Envoys retain their identity and experience. Each foreign court offers
// one cultural exchange per civilization per world, not one per trained unit.
export const ENVOY_MISSIONS=Object.freeze({
 maps:Object.freeze({name:'Exchange maps',detail:'Share cartography; reveal the land around the visited city and gain a little science.',pact:false,category:'expansion'}),
 market:Object.freeze({name:'Trade fair',detail:'Bring home a merchant delegation and gold.',pact:true,category:'commerce'}),
 scholars:Object.freeze({name:'Scholar exchange',detail:'Bring home knowledge from a peaceful trading partner.',pact:true,category:'science'})
});
export const envoyPartner=r=>r?.leaderId||r?.name;
export const envoyVisited=(s,r)=>(s.envoyVisits||[]).find(x=>x.partner===envoyPartner(r))||null;
export const envoyExperience=u=>Math.min(12,Math.max(0,Number(u?.envoyExperience)||0));
export const envoyRank=u=>envoyExperience(u)>=4?'Ambassador':envoyExperience(u)>=2?'Diplomat':'Courier';
export const envoyVeteran=u=>envoyExperience(u)>=4?2:envoyExperience(u)>=2?1:0;
export const envoyReward=(engine,u,kind)=>engine.runPolicy('envoy-mission-reward',[kind,envoyVeteran(u)]);
