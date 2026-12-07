const CLOSED = ["Closed", "Done", "Answered", "Validated", "Approved", "Approved as noted", "Rejected", "Resolved", "Issued", "Met"];
const isLate = (r, today) => r.due !== "" && r.due < today && !CLOSED.includes(r.status);

const today = "2027-04-19";
const rfi = { id: "rfi-018", status: "Open", due: "2027-04-12" };
const punch = { id: "punch-07", trade: "Painting", status: "Done", due: "2027-04-02" };
const photo = { id: "photo-31", status: "Open" };
console.log([rfi, punch].filter(r => isLate(r, today)).map(r => r.id));
console.log(isLate(photo, today));
