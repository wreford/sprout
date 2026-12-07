const plan = { activities: [{ id: "pour", days: 3 }, { id: "cure", days: 7 }] };
const whatIf = structuredClone(plan);
whatIf.activities[1].days = 10;
console.log([plan.activities[1].days, whatIf.activities[1].days]);
