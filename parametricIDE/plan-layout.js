// TaskIAP Interactive Planning's screen, as small blocks put together: which go in the main area and which in the side panel, in
// what order, which are hidden, and how the frame around them looks. Pure functions over a plain object, so a layout
// can be saved, shared as text, and tested. plan.js draws each block; this decides where it goes.

// every block, in the order the standard layout has them. areas: where it may go ("main" alone for the board, whose
// arrows are drawn over the main area); need: it can move but not be hidden (the room can't go on without it)
export const BLOCKS = [
  { id: "scope", label: "Scope: the model", hint: "a picture of what is being built, from Xtrůd", areas: ["side", "main"] },
  { id: "status", label: "Status bars", hint: "replay, paused, frozen and trying changes, when they're on", areas: ["main", "side"] },
  { id: "banner", label: "Round and verdict", hint: "the round's name, what to do in it, on time or late", areas: ["main", "side"] },
  { id: "verdict", label: "Verdict, big", hint: "on time or late, in big type for the back of the room", areas: ["main", "side"] },
  { id: "finish", label: "Finish and chance", hint: "the finish date, the due date and the chance of making it, as tiles", areas: ["main", "side"] },
  { id: "poll", label: "Room vote", hint: "shows while the room votes", areas: ["main", "side"] },
  { id: "spot", label: "Spotlight", hint: "shows while a piece of work is spotlighted", areas: ["main", "side"] },
  { id: "viewbar", label: "View controls", hint: "timeline or network, grouping, zoom, look-ahead", areas: ["main", "side"] },
  { id: "welcome", label: "Welcome", hint: "the big join code, in the lobby before anyone joins", areas: ["main", "side"] },
  { id: "results", label: "Results", hint: "the session's results, at the end", areas: ["main", "side"] },
  { id: "board", label: "The board", hint: "the work on a timeline, or as a network", areas: ["main"], need: true },
  { id: "crews", label: "People on site", hint: "people on site by week, by trade", areas: ["main", "side"] },
  { id: "join", label: "Join", hint: "the join code and the ways in", areas: ["side", "main"] },
  { id: "code", label: "Room code, big", hint: "the code alone, large", areas: ["side", "main"] },
  { id: "clock", label: "Clock, big", hint: "the round's clock, large, when it runs", areas: ["side", "main"] },
  { id: "people", label: "Who's in the room", hint: "names, trades, ready or not, hands up", areas: ["side", "main"] },
  { id: "assistant", label: "Make-the-date assistant", hint: "in the Plan round, when a milestone is late", areas: ["side", "main"] },
  { id: "checks", label: "Checks", hint: "loose ends, crews over their limit, constraints", areas: ["side", "main"] },
  { id: "feed", label: "Activity", hint: "the latest changes from the phones", areas: ["side", "main"] },
  { id: "ready", label: "Ready count", hint: "how many phones are ready", areas: ["side", "main"] },
  { id: "tools", label: "Room controls", hint: "clock, back, undo, freeze, pause, try it, vote, more", areas: ["side", "main"] },
  { id: "details", label: "One click deeper", hint: "checks, the latest changes, crews, the numbers and the room's controls, each a click away", areas: ["side", "main"] },
  { id: "next", label: "Next round", hint: "the button that moves the room on", areas: ["side", "main"], need: true },
];
const BY = Object.fromEntries(BLOCKS.map(b => [b.id, b]));
export const blockInfo = id => BY[id];
// the buttons that can sit in the header, and the header's own parts
export const TOOLS = [["palette", "⌘", "Everything (Ctrl+K)"], ["find", "⌕", "Find a piece of work (/)"], ["layout", "⊞", "Layout: arrange the screen (E)"], ["present", "▭", "Presenter mode (P)"], ["dark", "☾", "Lights off (D)"], ["sound", "♪", "Chimes (S)"], ["voice", "🔇", "The announcer (A)"], ["full", "⛶", "Full screen (F)"], ["keys", "?", "Keys (?)"]];
export const HEADER = [["thumb", "Model picture"], ["title", "Session name"], ["phase", "Phase"], ["rounds", "Rounds"], ["timer", "Clock"], ["code", "Room code"]];

const base = () => ({ v: 1, main: [], side: [], hidden: [], sideAt: "right", sideW: 340, density: "normal", panelText: 1, header: Object.fromEntries(HEADER.map(([k]) => [k, true])), tools: TOOLS.map(t => t[0]) });
const split = (main, side) => ({ main, side, hidden: BLOCKS.map(b => b.id).filter(id => !main.includes(id) && !side.includes(id)) });
// ready-made layouts for the common rooms
export const PRESETS = {
  simple: { label: "Simple", note: "the wall and who's in the room; the checks, numbers and controls one click deeper",
    header: { thumb: false, title: true, phase: false, rounds: true, timer: true, code: false }, tools: ["palette", "find", "full"],
    ...split(["status", "banner", "poll", "spot", "viewbar", "welcome", "results", "board"], ["scope", "join", "people", "ready", "next", "details"]) },
  standard: { label: "Standard", note: "the board, with the room and its controls beside it",
    ...split(["status", "banner", "poll", "spot", "viewbar", "welcome", "results", "board", "crews"], ["scope", "join", "people", "assistant", "checks", "feed", "ready", "tools", "next"]) },
  run: { label: "Run the room", note: "the controls first, the assistant and checks close at hand",
    ...split(["status", "banner", "viewbar", "poll", "spot", "welcome", "results", "board", "crews"], ["ready", "tools", "next", "assistant", "checks", "people", "join", "feed"]) },
  wall: { label: "Wall screen", note: "big type for a far screen: the verdict, the board, the code and the clock", density: "roomy", panelText: 1.25,
    header: { thumb: true, title: true, phase: false, rounds: true, timer: false, code: false }, tools: ["layout", "full"],
    ...split(["status", "verdict", "poll", "spot", "welcome", "results", "board"], ["code", "clock", "people", "next"]) },
  board: { label: "Board only", note: "nearly all screen for the work; one narrow panel", sideW: 240, density: "compact",
    ...split(["status", "banner", "poll", "spot", "welcome", "results", "board"], ["ready", "next"]) },
  numbers: { label: "Numbers", note: "the finish, the chance, crews and checks beside the board",
    ...split(["status", "finish", "poll", "spot", "viewbar", "welcome", "results", "board"], ["crews", "checks", "people", "ready", "tools", "next"]) },
  left: { label: "Panel on the left", note: "the standard layout, mirrored", sideAt: "left",
    ...split(["status", "banner", "poll", "spot", "viewbar", "welcome", "results", "board", "crews"], ["next", "tools", "ready", "join", "people", "assistant", "checks", "feed"]) },
};
export function preset(name) { const p = PRESETS[name] || PRESETS.standard, out = { ...base(), ...JSON.parse(JSON.stringify(p)), preset: name in PRESETS ? name : "standard" }; delete out.label; delete out.note; return normalize(out); }

// a layout made whole: every block in exactly one place it may go, the blocks the room needs shown, known values only.
// A block added to the room after a layout was saved goes where the standard layout has it.
export function normalize(l) {
  const b = base(), out = { ...b, ...(l && typeof l === "object" ? l : {}) }, seen = new Set(), std = PRESETS.standard;
  for (const k of ["main", "side", "hidden"]) out[k] = (Array.isArray(out[k]) ? out[k] : []).filter(id => BY[id] && !seen.has(id) && seen.add(id));
  for (const k of ["main", "side"]) out[k] = out[k].filter(id => BY[id].areas.includes(k) || (out.hidden.push(id), false));
  for (const blk of BLOCKS) if (!seen.has(blk.id) && !out.hidden.includes(blk.id)) { const area = std.main.includes(blk.id) ? "main" : std.side.includes(blk.id) ? "side" : "hidden"; out[area].push(blk.id); }
  for (const id of [...out.hidden]) if (BY[id].need) { out.hidden = out.hidden.filter(x => x !== id); out[BY[id].areas[0]].push(id); }
  out.sideAt = out.sideAt === "left" ? "left" : "right"; out.sideW = Math.max(220, Math.min(560, Math.round(+out.sideW || 340)));
  out.density = ["compact", "normal", "roomy"].includes(out.density) ? out.density : "normal"; out.panelText = Math.max(0.8, Math.min(1.6, Math.round((+out.panelText || 1) * 20) / 20));
  out.header = { ...b.header, ...(out.header || {}) }; for (const k of Object.keys(out.header)) if (!b.header.hasOwnProperty(k)) delete out.header[k]; else out.header[k] = !!out.header[k];
  out.tools = (Array.isArray(out.tools) ? out.tools : b.tools).filter((t, i, a) => TOOLS.some(x => x[0] === t) && a.indexOf(t) === i); if (!out.tools.includes("layout") && !out.tools.includes("palette")) out.tools.unshift("layout");   // a way back to this
  out.v = 1; return out;
}
const where = (l, id) => ["main", "side", "hidden"].find(k => l[k].includes(id));
const clone = l => JSON.parse(JSON.stringify(l));
// one step up or down within its area
export function nudge(l, id, dir) { l = clone(l); const k = where(l, id); if (!k || k === "hidden") return l; const a = l[k], i = a.indexOf(id), j = i + dir; if (j < 0 || j >= a.length) return l; [a[i], a[j]] = [a[j], a[i]]; return custom(l); }
// to an area (main, side or hidden), before another block there, or at the end
export function place(l, id, area, before = null) {
  l = clone(l); if (!BY[id] || (area !== "hidden" && !BY[id].areas.includes(area)) || (area === "hidden" && BY[id].need)) return l;
  for (const k of ["main", "side", "hidden"]) l[k] = l[k].filter(x => x !== id);
  const a = l[area], i = before ? a.indexOf(before) : -1; i >= 0 ? a.splice(i, 0, id) : a.push(id); return custom(l);
}
export const swap = (l, id) => place(l, id, where(l, id) === "main" ? "side" : "main");
export const hide = (l, id) => place(l, id, "hidden");
export const show = (l, id) => place(l, id, BY[id].areas[0]);
export const areaOf = where;
const custom = l => { l.preset = "custom"; return l; };
// a layout as a line of text to send someone, and back
export const encode = l => "TASKIAP-LAYOUT:" + btoa(unescape(encodeURIComponent(JSON.stringify(normalize(l)))));
// (spaces and line breaks are ignored: a layout sent by email often comes back wrapped)
export function decode(text) { const m = String(text || "").replace(/\s+/g, "").match(/^TASKIAP-LAYOUT:([A-Za-z0-9+/=]+)$/); if (!m) return null; try { return normalize(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); } catch (e) { return null; } }
