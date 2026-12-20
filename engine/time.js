// Time, one way for every app. A day is a day number (days since 01JAN1970, UTC) or an ISO date (2027-04-19); it's
// written 19APR2027, a month APR2027, a moment 19APR2027 14:05 on a 24-hour clock. Working days are Monday to Friday.
export const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const two = n => String(n).padStart(2, "0");
// day numbers and ISO dates, both ways (a missing date stays null)
export const dayOf = s => s == null || s === "" ? null : Math.floor(Date.parse(String(s).slice(0, 10) + "T00:00:00Z") / 864e5);
export const isoOf = d => new Date(d * 864e5).toISOString().slice(0, 10);
export const weekday = d => new Date(d * 864e5).getUTCDay();   // 0 Sunday … 6 Saturday
export const todayNum = () => Math.floor(Date.now() / 864e5);
// working days: an index that skips weekends (wdOf), and back; the next working day; n working days on; how many in a span
export const wdOf = d => { const k = d + 3, w = Math.floor(k / 7), r = k - w * 7; return w * 5 + Math.min(r, 5); };
export const dayOfWd = w => { const k = Math.floor(w / 5), r = w - k * 5; return k * 7 + r - 3; };
export const nextWork = d => { while (weekday(d) === 0 || weekday(d) === 6) d++; return d; };
export const addWork = (d, n) => { for (let k = 0; k < n;) { d++; if (weekday(d) % 6) k++; } return d; };
export function workdays(start, finish, holidays = []) { const off = new Set(holidays); let n = 0; for (let d = dayOf(start), f = dayOf(finish); d <= f; d++) if (weekday(d) % 6 && !off.has(d)) n++; return n; }
// written out
const asDate = x => x instanceof Date ? x : typeof x === "number" ? new Date(x * 864e5) : new Date(String(x).length <= 10 ? x + "T12:00:00Z" : String(x).replace(" ", "T") + (/Z|[+-]\d\d:?\d\d$/.test(x) ? "" : "Z"));
export const fdate = x => { if (x == null || x === "") return "—"; const d = asDate(x); return isNaN(d) ? String(x) : two(d.getUTCDate()) + MON[d.getUTCMonth()] + d.getUTCFullYear(); };
export const fmonth = x => { const d = asDate(typeof x === "string" && x.length === 7 ? x + "-15" : x); return MON[d.getUTCMonth()] + d.getUTCFullYear(); };
export const fmonthOnly = x => MON[asDate(x).getUTCMonth()];
export const ftime = (d = new Date()) => { d = d instanceof Date ? d : new Date(d); return two(d.getDate()) + MON[d.getMonth()] + d.getFullYear() + " " + two(d.getHours()) + ":" + two(d.getMinutes()); };
export const fclock = (d = new Date()) => { d = d instanceof Date ? d : new Date(d); return two(d.getHours()) + ":" + two(d.getMinutes()); };
// a moment kept as 2026-11-30 20:11 (local), written the same way as the rest
export const fstamp = s => { const m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(String(s || "")); return m ? `${m[3]}${MON[+m[2] - 1]}${m[1]} ${m[4]}:${m[5]}` : String(s || ""); };
// read back: a date typed as 19APR2027 (19 Apr 2027, 2027-04-19) to its ISO date, or null; the first date in a line of text, or ""
export function pdate(s) { s = String(s || "").trim().toUpperCase(); if (/^\d{4}-\d\d-\d\d$/.test(s)) return s; const m = /^(\d{1,2})[\s-]?([A-Z]{3})[A-Z]*[\s-,]*(\d{4})$/.exec(s); if (!m) return null; const mi = MON.indexOf(m[2]); if (mi < 0) return null;
  const d = new Date(Date.UTC(+m[3], mi, +m[1])); return d.getUTCMonth() === mi ? d.toISOString().slice(0, 10) : null; }
export const dateIn = s => { const m = /\b(\d{4}-\d\d-\d\d)\b/.exec(s) || /\b(\d{1,2})([A-Z]{3})(\d{4})\b/.exec(String(s).toUpperCase()); return !m ? "" : m[2] ? `${m[3]}-${two(MON.indexOf(m[2]) + 1)}-${two(m[1])}` : m[1]; };

// Strict date-only input for filters, plans and stored work windows. Timestamp
// lenses deliberately use datePart, preserving the recorded local calendar day.
export const DAY_MS = 864e5;
export function dateMS(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return NaN;
  const n = Date.parse(s+'T00:00:00Z');
  return Number.isFinite(n) && new Date(n).toISOString().slice(0,10)===s ? n : NaN;
}
export const validDate = s => Number.isFinite(dateMS(s));
export const datePart = s => { const d=typeof s==='string'?s.slice(0,10):'';return validDate(d)?d:''; };
export const shiftDate = (s,n) => validDate(s) ? new Date(dateMS(s)+n*DAY_MS).toISOString().slice(0,10) : '';
