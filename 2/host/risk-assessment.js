// Display-side interpretation of the same five likelihood categories used by
// native Sprout risk-chance. Unknown is not zero probability.
const weights=[0.1,0.3,0.5,0.7,0.9];
export function riskChance(p){
 if(p==null||String(p).trim()==='')return null;
 const n=Number(p);return Number.isInteger(n)&&n>=1&&n<=5?weights[n-1]:null;
}
export function expectedRiskCost(r){
 const p=riskChance(r.p);
 if(r.cost==null||String(r.cost).trim()==='')return null;
 const cost=Number(r.cost);return p===null||!Number.isFinite(cost)||cost<0?null:p*cost;
}
