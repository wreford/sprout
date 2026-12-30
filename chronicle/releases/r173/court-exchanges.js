// Direct exchanges are agreements with contacted courts, not unit orders.
// The receipt is finite per counterpart and survives older save migration.
export const COURT_EXCHANGES=Object.freeze({
 maps:Object.freeze({name:'Exchange maps',detail:'Share cartography; reveal land around the contacted city and gain science.',pact:false,category:'expansion'}),
 market:Object.freeze({name:'Trade fair',detail:'Receive gold through a peaceful trade relationship.',pact:true,category:'commerce'}),
 scholars:Object.freeze({name:'Scholar exchange',detail:'Exchange knowledge with a peaceful trading partner.',pact:true,category:'science'})
});
export const courtPartner=r=>r?.leaderId||r?.name;
export const courtReceipts=s=>s.courtVisits||s.envoyVisits||[];
export const courtVisited=(s,r)=>courtReceipts(s).find(x=>x.partner===courtPartner(r))||null;
export const courtReward=(engine,count,kind)=>engine.runPolicy('court-exchange-reward',[kind,count>=4?2:count>=2?1:0]);
