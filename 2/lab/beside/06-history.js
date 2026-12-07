const versions = [
  { id: "rfi-018", status: "Open", due: "", logged: "2027-04-12 09:30", "logged-by": "Aiko Tanaka" },
  { id: "rfi-018", status: "Answered", due: "2027-04-26", logged: "2027-04-16 14:05", "logged-by": "Rui Costa" },
];

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const shown = v => v === undefined || v === "" ? "—" : v;
const dmy = t => { const [y, m, d] = t.slice(0, 10).split("-"); return `${d}${MONTHS[m - 1]}${y}${t.slice(10)}`; };

const changedFields = (a, b) => Object.keys(b).sort()
  .filter(k => k !== "logged" && k !== "logged-by" && a[k] !== b[k])
  .map(k => `${k[0].toUpperCase()}${k.slice(1)}: ${shown(a[k])} → ${shown(b[k])}`);

const historyOf = versions => versions.map((v, i) => ({
  when: dmy(v.logged),
  who: v["logged-by"],
  what: i === 0 ? ["Added"] : changedFields(versions[i - 1], v),
})).reverse();

console.log(historyOf(versions));
