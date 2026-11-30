// Requirements, worked out: each one's need and the model's have, from numbers, rules and measures of the built model,
// to met, not met, or open (not verified yet: analysis needed, not checked). Pure: the measures come in as a function.
// A parent (a need with no numbers of its own, that others trace to with from) is met only when all of its children
// are. Nothing here changes the design to meet a requirement: it says where the design stands, and why.

export const MET = "met", NOT_MET = "not met", OPEN = "open";
const OPEN_WORDS = { "not checked": "not verified", "analysis needed": "analysis needed", "analysis inconclusive": "analysis inconclusive", "analysis done": "analysis done, not signed off", "not applicable": "not applicable" };
// the measures a requirement can take of the built model, as the vocabulary writes them, and in words
export const MEASURES = { "peak workers": "the peak crew", count: "the count", "plan area": "the plan area", gap: "the gap", top: "the top" };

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

// one requirement against the model: measure(m) gives a measure's value, or null when it can't be had yet (or
// { value: null, why } to say why not: no schedule yet, nothing built)
export function judge(r, measure) {
  const whyNot = new Map();
  const take = x => { const v = safe(() => measure(x)); if (v && typeof v === "object" && "why" in v) { whyNot.set(x, v.why); return typeof v.value === "number" && isFinite(v.value) ? v.value : null; } return typeof v === "number" && !isFinite(v) ? null : v; };
  const val = x => x === null || x === undefined ? null : typeof x === "number" || typeof x === "boolean" ? x : x.measure ? take(x) : null;
  // a measure that can't be had, said by its name and, where the measure knows, why
  const cant = (x, what) => { const w = x && x.measure ? `${MEASURES[x.measure] || x.measure} can't be measured yet` : `${what} can't be measured yet`; return whyNot.get(x) ? `${w}: ${whyNot.get(x)}` : w; };
  const out = { ...r, have: null, need: null, basis: null, margin: null, status: OPEN, said: "" };
  out.basis = r.basis ? val(r.basis) : null;
  if (r.need && r.need.rule) {
    if (r.basis && out.basis == null) { out.said = `its basis: ${cant(r.basis, "the basis")}`; }
    else {
      let err = null; const n = (() => { try { return r.need.rule(out.basis); } catch (e) { err = e; return null; } })();
      out.need = typeof n === "number" && isFinite(n) ? n : typeof n === "boolean" ? n : null;
      if (out.need === null) out.said = err ? `its rule failed for ${fmt(out.basis)}: ${String(err.message || err).split("\n")[0]}` : typeof n === "number" ? `its rule gave ${n} for ${fmt(out.basis)}, not a number to meet` : `its rule gave no number${out.basis != null ? " for " + fmt(out.basis) : ""}`;
    }
  } else out.need = val(r.need);
  out.have = val(r.have);
  const num = x => typeof x === "number" && isFinite(x);
  if (num(out.have) && num(out.need)) {
    const ok = r.atMost ? out.have <= out.need + 1e-9 : out.have >= out.need - 1e-9;
    out.margin = r.atMost ? out.need - out.have : out.have - out.need;
    out.status = ok ? MET : NOT_MET;
    // how far off, in the requirement's own unit: what a person deciding wants to know first
    const gap = Math.abs(roundLike(out.margin, out)), by = !(gap >= 0.005) ? "" : ok ? `, ${fmt(gap)} to spare` : `, ${fmt(gap)} ${r.atMost ? "over" : "short"}`;
    out.said = out.need === 0 && !r.atMost ? "none needed at this size" : `${r.atMost ? "at most" : "at least"} ${fmt(out.need)}${r.unit ? " " + r.unit : ""}; the design has ${fmt(out.have)}${by}`;
  } else if (typeof out.have === "boolean" && (out.need === null || out.need === true)) {
    out.status = out.have ? MET : NOT_MET; out.said = out.have ? "holds" : "doesn't hold";
  } else if (r.need === null && r.have === null) {
    // a written status: passed true or false, or where its verification stands
    out.status = r.passed === "checked, passed" ? MET : r.passed === "checked, failed" ? NOT_MET : OPEN;
    out.said = r.passed === "checked, passed" ? `verified by ${r.verify}` : r.passed === "checked, failed" ? `${r.verify} says it doesn't hold` : OPEN_WORDS[r.passed] || r.passed;
    if (r.passed === "not applicable") out.status = MET;
  } else if (!out.said) {
    out.said = out.have == null && r.have != null ? `the design's value: ${cant(r.have, "it")}` : out.need == null && r.need != null ? `the need: ${cant(r.need, "it")}`
      : r.have == null ? "it says what is needed, but not what the design has (have)" : r.need == null ? "it says what the design has, but not what is needed (need)" : "nothing to compare it with";
  }
  return out;
}
const safe = f => { try { return f(); } catch (e) { return null; } };
// a margin rounded as the numbers beside it are (fmt rounds 100 and up to whole numbers), so 198 against 180 reads 18
// over, not 17.62
const roundLike = (m, r) => Math.max(Math.abs(r.need), Math.abs(r.have)) >= 100 ? Math.round(m) : Math.round(m * 100) / 100;
// the margin as a signed number for a table: + past what is needed, − short of it, 0 exactly on it
export const marginText = r => { if (r.margin == null) return "—"; const m = roundLike(r.margin, r); return m === 0 ? "0" : (m < 0 ? "−" : "+") + fmt(Math.abs(m)); };
export const fmt = x => typeof x === "boolean" ? (x ? "yes" : "no") : Math.abs(x) >= 100 ? Math.round(x).toLocaleString("en-CA") : String(Math.round(x * 100) / 100);

// all of them: each judged, then parents rolled up from the requirements that trace to them. One that traces to an
// id nothing has is said so (a typo in from would otherwise quietly make it a need of its own).
export function evaluate(reqs, measure) {
  const rows = (reqs || []).map(r => judge(r, measure)), byId = new Map(); for (const r of rows) if (!byId.has(r.id)) byId.set(r.id, r);
  for (const r of rows) { r.children = rows.filter(c => c.from === r.id && c !== r).map(c => c.id); if (r.from && !byId.has(r.from)) { r.orphan = true; r.said += `; it traces to ${r.from}, which no requirement here has as its id`; } }
  const roll = (r, seen = new Set()) => {
    if (seen.has(r.id) || !r.children.length) return r.status; seen.add(r.id);
    const kids = r.children.map(id => byId.get(id)), st = kids.map(k => roll(k, seen));
    if (r.need === null && r.have === null && r.passed === "not checked") {
      r.status = st.includes(NOT_MET) ? NOT_MET : st.includes(OPEN) ? OPEN : MET; r.parent = true;
      // which ones beneath hold it back, by id, so the need says where to look
      const name = s => kids.filter((k, i) => st[i] === s).map(k => k.id), bad = name(NOT_MET), open = name(OPEN), list = ids => ids.length > 3 ? ids.slice(0, 3).join(", ") + ` and ${ids.length - 3} more` : ids.join(", ");
      r.said = `${st.filter(s => s === MET).length} of ${st.length} beneath it met${bad.length ? `; not met: ${list(bad)}` : ""}${open.length ? `; open: ${list(open)}` : ""}`;
    }
    return r.status;
  };
  for (const r of rows) roll(r);
  return rows;
}
export function summary(rows) {
  const leaf = rows.filter(r => !r.parent), n = s => leaf.filter(r => r.status === s).length;
  return { total: leaf.length, met: n(MET), notMet: n(NOT_MET), open: n(OPEN), failing: leaf.filter(r => r.status === NOT_MET), notApplicable: leaf.filter(r => r.passed === "not applicable" && r.need === null && r.have === null).length, untraced: leaf.filter(r => !r.source).length };
}
