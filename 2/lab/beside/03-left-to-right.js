const rfis = [
  { id: "rfi-016", status: "Open", due: "2027-04-21" },
  { id: "rfi-017", status: "Closed", due: "2027-04-09" },
  { id: "rfi-018", status: "Open", due: "2027-04-12" },
  { id: "rfi-019", status: "Open", due: "2027-04-30" },
];
console.log(rfis.filter(r => r.status === "Open").sort((a, b) => a.due.localeCompare(b.due)).slice(0, 2).map(r => r.id));
