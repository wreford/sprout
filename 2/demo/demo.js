// The demonstration project as CORE's records: the lists the trackers own (apps.js) and the ones the special views own
// (projects, milestones, the WBS, activities, the model), from data.js. Written into 2.0's own store once, in one
// transaction, by whichever 2.0 page opens it first, so none later lays its own copy over another's changes. Copied
// from 1.0's (workspace/demo.js) on 13DEC2026, with data.js and apps.js beside it; 2.0's own from then (decision 105).
import * as D from "./data.js";
import { APPS } from "./apps.js";
import { MODEL } from "./harbour-island.js";
import {expandModel} from "./harbour-island/detail-model.js";
import {expandPlanning} from "./harbour-island/detail-planning.js";
import {expandAssurance} from "./harbour-island/detail-assurance.js";
import {expandField} from "./harbour-island/detail-field.js";
import {expandFieldNext} from "./harbour-island/detail-field-next.js";
import {expandCommercial} from "./harbour-island/detail-commercial.js";
import {expandSupport} from "./harbour-island/detail-support.js";
import {deliverableRows} from "./harbour-island/deliverables.js";
import {expandModelNext} from "./harbour-island/detail-model-next.js";
import {expandDesign} from "./harbour-island/detail-design.js";
import {expandPlanningNext} from "./harbour-island/detail-planning-next.js";
import {expandAssuranceNext} from "./harbour-island/detail-assurance-next.js";
import {expandCommercialNext} from "./harbour-island/detail-commercial-next.js";
// each list and the app that owns it (the WBS comes first, so the project itself, not the WBS element of the same code,
// answers to "harbour-island")
// the one project, always in view (decision 148)
export const PROJECT = "harbour-island";   // the headline: Harbour Island, one project made of areas (the owner, 18DEC2026; decision 142)
// The demonstration's version, kept on its meta row: bump it whenever the seed changes. A store an older version wrote
// is written again when nothing in its log is a person's (BY_A_PERSON: a change after the seed's meta, of a kind other than
// the read marks and what pages keep for themselves as they open); else its records are kept and its pages say so,
// with Start again under the apps (worker.js seedDemo, tab.js, frame.js)
export const COMPACT_DEMO_VERSION = 7;
export const DEPTH_DEMO_VERSION = 8;
export const DELIVERABLE_DEMO_VERSION = 9;
export const DEMO_VERSION = 10;
export const BY_A_PERSON = "select 1 from changes where n > (select min(n) from changes where kind = 'meta') and kind not in ('seen', 'meta', 'layouts', 'announcements', 'model-sites', 'model-elements', 'surfaces', 'laydown', 'daily', 'toolbox-talks') limit 1";
export const SOURCES = { wbs: "wbs", ...Object.fromEntries(APPS.filter(a => a.data && a.data !== "wbs").map(a => [a.data, a.id])), portfolios: "portfolio", projects: "portfolio", milestones: "portfolio", components: "model", "model-sites": "site", "model-elements": "site", surfaces: "site", laydown: "site", "round-plans": "rounds" , deliverables: "contract-blackout" };
// A compact snapshot remains useful for old fixed-data Lab experiments and
// stable unit fixtures; the actual demo project always starts enriched.
export const freshCompact = () => {
 const data=Object.fromEntries(Object.keys(SOURCES).map(k => [k, structuredClone((k === "field-reports" ? D.fieldReports : MODEL[k] || D[k]) || [])]));
 const ids=new Map(data["model-elements"].map(e=>[e.id,e]));
 for(const r of data["field-reports"])for(const a of r.about||[]){
  const e=a.model===PROJECT&&ids.get("hi-"+a.element);if(e){a.element=e.element;a.elementId=e.id}
 }
 return data;
};
// Generate owned snapshots, not process-wide copies of the entire project.
// A browser seeds once; caching every generated record retains a second copy
// of the model, commercial and field datasets for the lifetime of its worker.
// The caller owns the returned records, so there is no additional deep clone.
function buildDetails(base,{wave1Only=false}={}){
  const extra={}, ids=new Map(Object.entries(base).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,new Set(v.map(r=>r.id))]));
  const append=(expand,context)=>{
    const rows=expand(context);
    for(const [kind,records] of Object.entries(rows)){
      if(!Array.isArray(records))throw Error("Invalid detail records: "+kind);
      if(!ids.has(kind))ids.set(kind,new Set());
      for(const r of records){if(!r.id||ids.get(kind).has(r.id))throw Error("Duplicate demonstration detail: "+kind+" / "+r.id);ids.get(kind).add(r.id);(extra[kind]??=[]).push(r);}
    }
  };
  for(const expand of [expandPlanning,expandModel,expandAssurance,expandCommercial,expandField,expandSupport])append(expand,base);
  const wave1={...base};for(const [kind,records] of Object.entries(extra))wave1[kind]=[...(base[kind]||[]),...records];
  if(wave1Only)return wave1;
  for(const expand of [expandModelNext,expandPlanningNext,expandAssuranceNext,expandCommercialNext,expandFieldNext])append(expand,wave1);
  const full={...base};for(const [kind,records] of Object.entries(extra))full[kind]=[...(base[kind]||[]),...records];
  append(db=>({deliverables:deliverableRows(Object.entries(db).flatMap(([k,rs])=>rs.map((r,i)=>[k,r.id,r,i]))).map(x=>x[2])}),full);
  // Model design studies are appended last, so existing planning/assurance/contract
  // generation sees exactly its previous data and cannot multiply its output.
  append(expandDesign,full);
  return extra;
}
export function freshWave1(){return buildDetails(freshCompact(),{wave1Only:true});}
export function detailRecords(){return buildDetails(freshCompact());}
export const fresh = ({detail=true}={}) => {
  const base=freshCompact();if(detail)for(const [kind,rows] of Object.entries(buildDetails(base)))(base[kind]??=[]).push(...rows);return base;
};
// Version 7 -> 9 (and 8 -> 9) is strictly additive even for a browser that has edited the
// demonstration. Do not resurrect a deleted row or overwrite a person's data.
// Skip new rows whose required canonical relationship is no longer present.
export function depthUpgradeRows(have, history=[], {onlyKinds=null}={}){
  const compact=freshCompact(),extra=detailRecords(),key=(k,id)=>k+"\0"+id;
  // Earlier waves must not bypass the stricter paired-design migration.
  for(const k of ["components","model-elements"])extra[k]=extra[k].filter(r=>!r.designFamily);
  const existing=new Set(have.map(([k,id])=>key(k,id))), ever=new Set([...have,...history].map(([k,id])=>key(k,id)));
  if(!existing.has(key("projects",PROJECT)))return [];
  const allIds=new Map();
  for(const [kind,rs] of Object.entries(compact))if(Array.isArray(rs))for(const r of rs){const a=allIds.get(r.id)||[];a.push(key(kind,r.id));allIds.set(r.id,a)}
  for(const [kind,rs] of Object.entries(extra))for(const r of rs){const a=allIds.get(r.id)||[];a.push(key(kind,r.id));allIds.set(r.id,a)}
  const additions=[];
  for(const [kind,rs] of Object.entries(extra))if(!onlyKinds||onlyKinds.includes(kind))rs.forEach((r,i)=>{if(!ever.has(key(kind,r.id)))additions.push([kind,r.id,r,(compact[kind]?.length||0)+i])});
  // Only explicit and known IDs are relational. Human-readable notes and
  // named owners are not treated as IDs. Resolve typed IDs where possible.
  const dependencies=(kind,r)=>{
    const required=[];
    const add=(field,k)=>{if(typeof r[field]==="string"&&r[field]&&allIds.has(r[field]))required.push(k?[key(k,r[field])]:allIds.get(r[field]))};
    add("parent","wbs");add("wbs","wbs");add("activity","activities");if(kind==="deliverables"){add("contract","commitments");add("milestone","milestones");add("obligation","requirements");}add("control","activities");add("cwp","wbs");add("pwp","wbs");
    if(kind==="model-elements"){add("detailOf","model-elements");add("macroOf","model-elements");}
    else if(kind==="components"){add("detailOf","components");add("macroOf","components");}
    add("component","components");add("modelElement","model-elements");add("org","orgs");add("contact","contacts");add("standard","standards");add("set","activities");add("firm","orgs");add("factory","orgs");add("scope",null);add("at",null);add("owner",null);add("from",null);
    for(const field of ["links","after","with","predecessors"]){const refs=Array.isArray(r[field])?r[field]:String(r[field]||"").split(/[,;]/);for(const ref of refs){const id=String(ref).trim();if(allIds.has(id))required.push(allIds.get(id))}}
    return required;
  };
  let remaining=additions;
  for(;;){const available=new Set([...existing,...remaining.map(([k,id])=>key(k,id))]);const next=remaining.filter(([kind,,r])=>dependencies(kind,r).every(choices=>choices.some(x=>available.has(x))));if(next.length===remaining.length)break;remaining=next}
  return remaining;
}
// Version 9 -> 10 additive design migration. The caller must already have a
// verified v9 Harbour Island store. If any parent, macro, activity, WBS or model
// was removed, skip its study. If either paired row has ever existed, do not
// recreate either (including a deleted member of a former pair).
export function designUpgradeRows(have, history=[]){
 const key=(k,id)=>k+"\0"+id,present=new Set(have.map(([k,id])=>key(k,id))),ever=new Set([...have,...history].map(([k,id])=>key(k,id)));
 if(!present.has(key("projects",PROJECT))||!present.has(key("model-sites",PROJECT)))return [];
 const full=fresh(),els=full["model-elements"],comps=full.components;
 const paired=new Map(comps.map((r,pos)=>[r.id,{r,pos}]));
 const payloads=new Map(have.filter(x=>x.length>=3).map(([k,id,r])=>[key(k,id),typeof r==="string"?JSON.parse(r):r]));
 if(payloads.get(key("model-sites",PROJECT))?.project!==PROJECT)return [];
 const elementById=new Map(els.map(r=>[r.id,r])),componentById=new Map(comps.map(r=>[r.id,r]));
 const matches=(k,id,reference,fields)=>{
  const actual=payloads.get(key(k,id));
  return !!actual&&!!reference&&fields.every(f=>JSON.stringify(actual[f])===JSON.stringify(reference[f]));
 };
 const out=[];
 els.forEach((r,pos)=>{
  if(!r.designFamily)return;
  const mate=paired.get(r.component);if(!mate)return;const c=mate.r;
  if(ever.has(key("model-elements",r.id))||ever.has(key("components",c.id)))return;
  if(![["model-elements",r.detailOf],["model-elements",r.macroOf],["components",c.detailOf],["components",c.macroOf],["activities",c.activity],["wbs",c.wbs]].every(([k,id])=>present.has(key(k,id))))return;
  // Require actual stored source payloads, not just IDs, before adding geometry.
  // A changed parent geometry/link is a different design, even if the ID survived.
  if(!matches("model-elements",r.detailOf,elementById.get(r.detailOf),["project","model","box","shapes","component","detailOf"])||
     !matches("model-elements",r.macroOf,elementById.get(r.macroOf),["project","model","box","shapes"])||
     !matches("components",c.detailOf,componentById.get(c.detailOf),["project","part","activity","wbs","modelElement","detailOf"]))return;
  if(payloads.get(key("activities",c.activity))?.project!==PROJECT||payloads.get(key("wbs",c.wbs))?.project!==PROJECT)return;
  out.push(["model-elements",r.id,r,pos],["components",c.id,c,mate.pos]);
 });
 return out;
}
// what's written the first time: every list, then meta (CORE's list of kinds, and the version) last, so a change after it is an edit;
// field reports PULSE kept before are kept, after the demonstration's
export function seedRows(stored, {detail=true}={}) {
  const db = fresh({detail}), had = (stored && stored["field-reports"]) || [];
  db["field-reports"].push(...had.filter(r => !db["field-reports"].some(d => d.id === r.id)));
  const lists = Object.keys(db).filter(k => Array.isArray(db[k]));
  return [...lists.flatMap(k => db[k].map((r, i) => [k, r.id, r, i])), ...orgRows().filter(([k]) => k !== "contacts"), ["meta", "kinds", { id: "kinds", list: lists, version: detail?DEMO_VERSION:COMPACT_DEMO_VERSION }, 0]];
}
// The org chart (decision 103), kinds 2.0 added after stores were first written: positions and grants, and the company's
// own people among the contacts (the ones whose ids are words), each [kind, id, record, place]. A new store gets them
// with the rest (seedRows); orgMissing gives the ones a store written before them lacks, to add once without touching
// anything it holds: have is that store's [kind, id] of these three kinds. A store with any position is left alone.
export const orgRows = () => [...D.contacts.map((r, i) => ["contacts", r.id, r, i]).filter(([, id]) => !/\d$/.test(id)), ...D.positions.map((r, i) => ["positions", r.id, r, i]), ...D.grants.map((r, i) => ["grants", r.id, r, i])].map(x => structuredClone(x));
export const orgMissing = have => have.some(([k]) => k === "positions") ? [] : orgRows().filter(([k, id]) => !have.some(h => h[0] === k && h[1] === id));
// The demonstration's past, for the change log (decision 94): each record's versions, oldest first, the last one the
// record as written, each [at, kind, id, json, who], dated 09:00 on a day of the demonstration's own calendar, so a page
// can be shown as it was on a date. A record of a project's is added on its earliest date (04JAN2027 at the soonest,
// today at the latest); the rest (the projects themselves, firms, people) and one with no date, on 04JAN2027; an RFI answered or closed was open first, answered by whom it was sent to on
// its due date and closed two days after; an activity was planned on 15FEB2027 (or when added), then made progress; the
// gravel pad slipped two working days on 08APR2027; a punch item closed was open until 15APR2027. Who made a version:
// the person who raised it or owns it, else its project's manager (raised can be a date, never a who). Made up. Meta,
// CORE's list of kinds, comes last, so a change after it is an edit.
export function past(rows,serialize=JSON.stringify) {
  const FIRST = "2027-01-04", PLAN = "2027-02-15", timestamps=new Map(), at = d => { if(!timestamps.has(d)){const [y, m, n] = d.split("-").map(Number);timestamps.set(d,new Date(y, m - 1, n, 9).getTime());} return timestamps.get(d); };
  const within = d => d < FIRST ? FIRST : d > D.TODAY ? D.TODAY : d, after = (d, n) => new Date(Date.UTC(...d.split("-").map((x, i) => +x - (i === 1))) + n * 864e5).toISOString().slice(0, 10);
  const out = [], pm = Object.fromEntries(rows.filter(([k]) => k === "projects").map(([, id, r]) => [id, r.pm])), person = v => typeof v === "string" && !/^\d{4}-\d\d-\d\d$/.test(v) ? v : null;
  for (const [k, id, r] of rows) {
    const born = r.project ? within(Object.values(r).filter(v => typeof v === "string" && /^\d{4}-\d\d-\d\d(?:$|T)/.test(v)).map(v=>v.slice(0,10)).sort()[0] ?? FIRST) : FIRST;
    let vs = [[k === "meta" ? D.TODAY : born, r, person(r.raised) || person(r.owner) || pm[r.project] || null]];
    if (k === "rfis" && /Answered|Closed/.test(r.status)) { const said = within(r.due < born ? born : r.due);
      vs = [[born, { ...r, status: "Open", answer: "", court: "Designer" }, r.raised], [said, { ...r, status: "Answered", court: "Contractor" }, r.to]];
      if (r.status === "Closed") vs.push([within(after(said, 2)), r, r.raised]); }
    if (k === "activities") { const plan = born > PLAN ? PLAN : born, slip = id === "activity-hi-quay-pad";
      vs = [[plan, { ...r, pct: 0, ...(slip ? { finish: "2027-04-09" } : {}) }, r.owner]];
      if (slip) vs.push(["2027-04-08", { ...r, pct: 50 }, r.owner]);
      if (r.pct > 0 || slip) vs.push([within(r.finish < r.start ? r.start : r.finish), r, r.owner]); }
    if (k === "punch" && r.status === "Closed") vs = [[born, { ...r, status: "Open" }, null], ["2027-04-15", r, null]];
    if (k === "positions") { const was = D.positionsPast.filter(p => p[0] === id);   // who held it before, then its holder now, on the day they took it
      vs = [...was.map(([, c, from, to, by]) => [within(from), { ...r, "held-by": c, "held-from": from, "held-to": to }, by]), [within(r["held-from"] || FIRST), r, was.length ? was.at(-1)[4] : null]]; }
    for (const [d, v, who] of vs) out.push([at(d), k, id, serialize(v), who || null]);
  }
  // Array.sort is stable, preserving original history order for equal timestamps.
  return out.sort((a,b)=>a[0]-b[0]);
}
