// A spending mandate is not a new purchase path. The reducer validates the
// quoted debit and records it on the same immutable turn as the real order.
export const validGold=n=>Number.isSafeInteger(n)&&n>=0;
export function spendingLedger(s){
 const x=s?.autoSpending;
 return x?.turn===s?.turn&&x.byCity&&validGold(x.total)?x:{turn:s?.turn,total:0,byCity:{}}
}
export function budgetFor(settings){
 if(!validGold(settings?.treasuryReserve))return null;
 return {reserve:settings.treasuryReserve,cap:validGold(settings.governorSpendCap)?settings.governorSpendCap:null}
}
export function spendPermission(s,city,cost,budget){
 if(!budget||!validGold(cost)||!validGold(budget.reserve)||budget.cap!==null&&!validGold(budget.cap)||!Number.isSafeInteger(city))return false;
 const previous=spendingLedger(s).byCity[city]||0;
 return s.gold-cost>=budget.reserve&&(budget.cap===null||previous+cost<=budget.cap)
}
export function purchaseMandate(s,city,cost,budget){
 if(!spendPermission(s,city,cost,budget))return null;
 return {turn:s.turn,city,cost,reserve:budget.reserve,cap:budget.cap}
}
export function validMandate(s,city,cost,permit){
 return !!permit&&permit.turn===s.turn&&permit.city===city&&permit.cost===cost&&spendPermission(s,city,cost,permit)
}
export function recordPurchase(s,city,cost){
 const old=spendingLedger(s);
 return {turn:s.turn,total:old.total+cost,byCity:{...old.byCity,[city]:(old.byCity[city]||0)+cost}}
}
