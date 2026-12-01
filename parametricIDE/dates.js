// Dates in Xtrůd and TaskIAP Interactive Planning, always one way: 19APR2027 for a day, APR2027 for a month, 19APR2027 14:05 (a
// 24-hour clock) for a moment. A day is a day number (days since 1970), an ISO date or a Date.
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], two = n => String(n).padStart(2, "0");
const asDate = x => x instanceof Date ? x : typeof x === "number" ? new Date(x * 864e5) : new Date(String(x).length <= 10 ? x + "T12:00:00Z" : x);
export const fdate = x => { if (x == null || x === "") return "—"; const d = asDate(x); return isNaN(d) ? String(x) : two(d.getUTCDate()) + MON[d.getUTCMonth()] + d.getUTCFullYear(); };
export const fmonth = x => { const d = asDate(typeof x === "string" && x.length === 7 ? x + "-15" : x); return MON[d.getUTCMonth()] + d.getUTCFullYear(); };
export const fmonthOnly = x => MON[asDate(x).getUTCMonth()];
export const ftime = (d = new Date()) => { d = d instanceof Date ? d : new Date(d); return two(d.getDate()) + MON[d.getMonth()] + d.getFullYear() + " " + two(d.getHours()) + ":" + two(d.getMinutes()); };
export const fclock = (d = new Date()) => { d = d instanceof Date ? d : new Date(d); return two(d.getHours()) + ":" + two(d.getMinutes()); };
