// Requirements, worked out: each one's need and the model's have, from numbers, rules and measures of the built model,
// to met, not met, or open (not verified yet: analysis needed, not checked). Pure: the measures come in as a function.
// A parent (a need with no numbers of its own, that others trace to with from) is met only when all of its children
// are. Nothing here changes the design to meet a requirement: it says where the design stands, and why.

export const MET = "met", NOT_MET = "not met", OPEN = "open";
const OPEN_WORDS = { "not checked": "not verified", "analysis needed": "analysis needed", "analysis inconclusive": "analysis inconclusive", "analysis done": "analysis done, not signed off", "not applicable": "not applicable" };

// the body a source belongs to, for grouping: the act, the code, the standard, or the owner
export function authorityOf(source) {
  const s = String(source || "");
  if (/O\.\s*Reg\.\s*213|OHSA|Occupational Health/i.test(s)) return "OHSA";
  if (/Reg\.\s*1101|WSIA|first aid/i.test(s)) return "WSIA first aid";
  if (/OBC|Building Code/i.test(s)) return "Building Code";
  if (/Fire Code|OFC|NFPA/i.test(s)) return "Fire Code";
  if (/AODA|accessib/i.test(s)) return "Accessibility";
  if (/owner|project|standard|SS-|client/i.test(s)) return "Owner's standard";
  if (/CSA|OESC|Electrical Safety/i.test(s)) return "Electrical and CSA";
  if (/geotech|soil|GR-/i.test(s)) return "Geotechnical";
  return s ? "Other" : "Not traced";
}

// one requirement against the model: measure(m) gives a measure's value, or null when it can't be had yet
export function judge(r, measure) {
  const val = x => x === null || x === undefined ? null : typeof x === "number" || typeof x === "boolean" ? x : x.measure ? safe(() => measure(x)) : null;
  const out = { ...r, have: null, need: null, basis: null, margin: null, status: OPEN, said: "" };
  out.basis = r.basis ? val(r.basis) : null;
  if (r.need && r.need.rule) {
    if (r.basis && out.basis == null) { out.said = "its basis can't be measured yet"; }
    else { const n = safe(() => r.need.rule(out.basis)); out.need = typeof n === "number" && isFinite(n) ? n : typeof n === "boolean" ? n : null; if (out.need === null) out.said = "its rule gave no number"; }
  } else out.need = val(r.need);
  out.have = val(r.have);
  const num = x => typeof x === "number" && isFinite(x);
  if (num(out.have) && num(out.need)) {
    const ok = r.atMost ? out.have <= out.need + 1e-9 : out.have >= out.need - 1e-9;
    out.margin = r.atMost ? out.need - out.have : out.have - out.need;
    out.status = ok ? MET : NOT_MET;
    out.said = out.need === 0 && !r.atMost ? "none needed at this size" : `${r.atMost ? "at most" : "at least"} ${fmt(out.need)}${r.unit ? " " + r.unit : ""}; the design has ${fmt(out.have)}`;
  } else if (typeof out.have === "boolean" && (out.need === null || out.need === true)) {
    out.status = out.have ? MET : NOT_MET; out.said = out.have ? "holds" : "doesn't hold";
  } else if (r.need === null && r.have === null) {
    // a written status: passed true or false, or where its verification stands
    out.status = r.passed === "checked, passed" ? MET : r.passed === "checked, failed" ? NOT_MET : OPEN;
    out.said = r.passed === "checked, passed" ? `verified by ${r.verify}` : r.passed === "checked, failed" ? `${r.verify} says it doesn't hold` : OPEN_WORDS[r.passed] || r.passed;
    if (r.passed === "not applicable") out.status = MET;
  } else if (!out.said) out.said = out.have == null ? "the design's value can't be measured yet" : "nothing to compare it with";
  return out;
}
const safe = f => { try { return f(); } catch (e) { return null; } };
export const fmt = x => typeof x === "boolean" ? (x ? "yes" : "no") : Math.abs(x) >= 100 ? Math.round(x).toLocaleString("en-CA") : String(Math.round(x * 100) / 100);

// all of them: each judged, then parents rolled up from the requirements that trace to them
export function evaluate(reqs, measure) {
  const rows = (reqs || []).map(r => judge(r, measure)), byId = new Map(rows.map(r => [r.id, r]));
  for (const r of rows) r.children = rows.filter(c => c.from === r.id).map(c => c.id);
  const roll = (r, seen = new Set()) => {
    if (seen.has(r.id) || !r.children.length) return r.status; seen.add(r.id);
    const st = r.children.map(id => roll(byId.get(id), seen));
    if (r.need === null && r.have === null && r.passed === "not checked") { r.status = st.includes(NOT_MET) ? NOT_MET : st.includes(OPEN) ? OPEN : MET; r.said = `${st.filter(s => s === MET).length} of ${st.length} beneath it met`; r.parent = true; }
    return r.status;
  };
  for (const r of rows) roll(r);
  return rows;
}
export function summary(rows) {
  const leaf = rows.filter(r => !r.parent), n = s => leaf.filter(r => r.status === s).length;
  return { total: leaf.length, met: n(MET), notMet: n(NOT_MET), open: n(OPEN), failing: leaf.filter(r => r.status === NOT_MET) };
}
