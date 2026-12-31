// Optional home-world follow-ups for a small group of classic literary routes.
// Keep these separate from DIMENSIONS: old route definitions, rewards, saved
// receipts and historical simulations are never retroactively reinterpreted.
// [kind, real deed count, reward resource, base reward]; the existing Sprout
// errand-pay policy handles campaign scale. No new actions or popups.
const route=(errand,spare=null)=>Object.freeze({errand:Object.freeze(errand),...(spare?{spare:Object.freeze(spare)}:{})});
export const CLASSIC_ERRANDS=Object.freeze({
 // The Time Machine: turn remembered ingenuity and seeds into real works.
 eloi:Object.freeze([
  route(['build',1,'production',5]),
  route(['farm',1,'food',6])
 ]),
 // Verne: apply the survey, or explore a local rocky slope.
 hollow:Object.freeze([
  route(['chart',6,'science',5],['roam',3,'science',5]),
  route(['heights',1,'gold',6])
 ]),
 // Plato: build from the harbour plans, or use the merchants' example.
 atlantis:Object.freeze([
  route(['build',1,'science',6]),
  route(['sign',1,'gold',6],['build',1,'gold',6])
 ]),
 // Wells: put lunar diagrams to work in surveying and architecture.
 selenite:Object.freeze([
  route(['chart',6,'science',5],['build',1,'science',5]),
  route(['build',1,'production',5])
 ]),
 // The Palace of Green Porcelain: build a working cabinet or add to the atlas.
 porcelain:Object.freeze([
  route(['chart',8,'science',5],['build',1,'science',5]),
  route(['build',1,'production',6])
 ]),
 // The Further Vision: a horizon observation or a hardy crop at home.
 farther:Object.freeze([
  route(['heights',1,'science',6]),
  route(['farm',1,'food',7])
 ]),
 // Cavendish: bring the polar gardens home or exercise peaceful exchange.
 blazing:Object.freeze([
  route(['farm',1,'food',7]),
  route(['sign',1,'gold',6],['build',1,'gold',6])
 ])
});
export function classicErrandPick(s,world,index,pick){
 // Only ordinary routes in explicitly opted-in new worlds. Existing authored
 // errands (and their spare clauses) always win; exceptional/deep companion
 // routes remain as they are.
 if(s?.classicErrands!==1||!pick||pick.errand||pick.spare||!Number.isInteger(index)||index<0||index>1||!Object.hasOwn(CLASSIC_ERRANDS,world))return pick;
 const extra=CLASSIC_ERRANDS[world][index];
 return extra?{...pick,...extra}:pick
}
