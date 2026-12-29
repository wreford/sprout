// A spending mandate is not a new purchase path. The reducer validates the
// quoted debit and records it on the same immutable turn as the real order.
export const validGold=n=>Number.isSafeInteger(n)&&n>=0;
export function spendingLedger(s){
 const x=s?.autoSpending;
 return x?.turn===s?.turn&&x.byCity&&validGold(x.total)?x:{turn:s?.turn,total:0,byCity:{}}
}
export function budgetFor(settings){
 if(!validGold(settings?.treasuryReserve)&&!validGold(settings?.governorSpendCap))return null;
 return {reserve:validGold(settings.treasuryReserve)?settings.treasuryReserve:0,cap:validGold(settings.governorSpendCap)?settings.governorSpendCap:null}
}
// Remaining authority is derived from the actual immutable ledger, never a
// second allowance. Advisors and governors show the same amount.
export function spendingRoom(s,city,budget){
 if(!budget)return null;
 const spent=spendingLedger(s).byCity[city]||0,treasury=Math.max(0,s.gold-budget.reserve),cityRoom=budget.cap===null?Infinity:Math.max(0,budget.cap-spent);
 return {spent,reserve:budget.reserve,cap:budget.cap,available:Math.min(treasury,cityRoom)};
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
