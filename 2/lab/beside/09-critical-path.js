const acts = [
  { id: "excavate", days: 5, after: [] },
  { id: "footings", days: 4, after: ["excavate"] },
  { id: "underground", days: 2, after: ["excavate"] },
  { id: "slab", days: 3, after: ["footings", "underground"] },
];
const start = new Date(Date.UTC(2027, 3, 12));

const addWorkingDays = (d, n) => {
  d = new Date(d);
  while (n > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() % 6 !== 0) n--;
  }
  return d;
};

const byId = Object.fromEntries(acts.map(a => [a.id, a]));
const order = [], seen = new Set();
const visit = id => {
  if (seen.has(id)) return;
  seen.add(id);
  byId[id].after.forEach(visit);
  order.push(id);
};
acts.forEach(a => visit(a.id));

const early = {}, late = {};
for (const id of order) early[id] = Math.max(0, ...byId[id].after.map(p => early[p] + byId[p].days));
const end = Math.max(...order.map(id => early[id] + byId[id].days));
for (const id of [...order].reverse()) {
  const afterIt = acts.filter(b => b.after.includes(id)).map(b => late[b.id]);
  late[id] = Math.min(end, ...afterIt) - byId[id].days;
}
const finish = addWorkingDays(start, end - 1).toISOString().slice(0, 10);
console.log([finish, acts.map(a => `${a.id} ${late[a.id] - early[a.id]}`)]);
