// Files that are not Sprout (ACE whitepaper §9): the original file stays the truth and is read through a prototype
// chosen by its type, so the model can use it by its bare name with no import line: a CSV answers its rows and its
// columns, an image its width and height. Each says plainly what it cannot do here (its loss flag), and Convert to
// Sprout is offered where there is something to carry across, stating first what does not come with it.
// Exports to outside formats say what the target loses, the same way in reverse (EXPORT_LOSSES).

const ext = path => ((/\.([a-z0-9]+)$/i.exec(path) || [])[1] || "").toLowerCase();
export const cellName = path => path.split("/").pop().replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^(\d)/, "file-$1") || "file";
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^(\d)/, "col-$1") || "column";
const KINDS = { csv: "table", tsv: "table", png: "image", jpg: "image", jpeg: "image", webp: "image", gif: "image", stl: "mesh", obj: "mesh", step: "step", stp: "step", tif: "map", tiff: "map", pdf: "document", dxf: "drawing", svg: "drawing" };
export const kindOf = path => KINDS[ext(path)] || "file";
// where an added file goes in the model's folder, by its kind
export const FOLDER = { table: "data", image: "images", mesh: "meshes", step: "meshes", map: "site", document: "documents", drawing: "drawings", file: "files" };

// a CSV (or TSV) read as text: quoted fields, doubled quotes, commas inside quotes; first row the header
export function readTable(text, tab = false) {
  const rows = [], sep = tab ? "\t" : ","; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; continue; }
    if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); cell = ""; if (row.some(x => x !== "")) rows.push(row); row = []; } else cell += c;
  }
  row.push(cell); if (row.some(x => x !== "")) rows.push(row);
  const head = rows.shift() || [], used = new Map();
  const names = head.map(h => { let n = slug(h), k = 2; while (used.has(n)) n = slug(h) + "-" + k++; used.set(n, 1); return n; });
  const cols = names.map((n, j) => { const vals = rows.map(r => (r[j] === undefined ? "" : r[j]).trim()); const num = vals.every(v => v === "" || /^-?\d+(\.\d+)?(e-?\d+)?$/i.test(v)); return { name: n, heading: head[j], numbers: num, values: num ? vals.map(v => v === "" ? 0 : +v) : vals, blanks: vals.filter(v => v === "").length }; });
  return { names, cols, rows: rows.length, ragged: rows.filter(r => r.length !== head.length).length };
}
const sproutValue = v => typeof v === "number" ? String(+v.toPrecision(12)) : JSON.stringify(String(v)).replace(/\\u[0-9a-f]{4}/gi, "");

// what each kind can and cannot do here: the loss flag
function lossOf(kind, path, info) {
  const n = path.split("/").pop();
  switch (kind) {
    case "table": return `${n}: read-only data; its rows and columns can be used by name, but it has no formulas here, and a change to it is made in the CSV, not in Xtrůd`;
    case "image": return `${n}: a picture, read-only; its width and height can be used, but it can't be edited, priced or scheduled, and it is not yet drawn as a texture`;
    case "mesh": return `${n}: read-only geometry; no parameters, no draggable numbers, no design intent; can't be priced or scheduled by its parts`;
    case "step": return `${n}: a STEP file can't be read in Xtrůd yet: no geometry, no parameters, nothing to price or schedule; it rides along in the model untouched`;
    case "map": return `${n}: site imagery or terrain, read-only; it can't be placed under the model until the geographic anchor exists`;
    case "document": return `${n}: a document that rides along; nothing in it can be used by the model`;
    case "drawing": return `${n}: a drawing that rides along; Import turns its outlines into Sprout shapes`;
    default: return `${n}: kept with the model, unread`;
  }
}

// an outside file read through its prototype: { path, name, kind, loss, fields (what it answers), sprout (its cell as a
// Sprout record, for the model's names), convert (if it can become Sprout) }
export async function readOutside(f) {
  const kind = kindOf(f.path), name = cellName(f.path), bytes = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data || []);
  const out = { path: f.path, name, kind, bytes: bytes.length, fields: [], loss: lossOf(kind, f.path), sprout: null, convert: null };
  const rec = pairs => `[${pairs.map(([k, v]) => `${k} : ${v}`).join(", ")}]`;
  if (kind === "table") {
    const t = readTable(new TextDecoder().decode(bytes), ext(f.path) === "tsv");
    out.table = t; out.fields = ["rows", "columns", ...t.names];
    out.sprout = rec([["file", JSON.stringify(f.path)], ["rows", t.rows], ["columns", `[${t.names.map(n => JSON.stringify(n)).join(", ")}]`], ...t.cols.map(c => [c.name, `[${c.values.map(sproutValue).join(", ")}]`])]);
    out.summary = `${t.rows} row${t.rows === 1 ? "" : "s"} × ${t.cols.length} column${t.cols.length === 1 ? "" : "s"}`;
    out.convert = () => tableToSprout(f.path, name, t);
  } else if (kind === "image") {
    let w = 0, h = 0; try { const bm = await createImageBitmap(new Blob([bytes])); w = bm.width; h = bm.height; bm.close && bm.close(); } catch (e) { out.loss += "; this browser could not read it"; }
    out.fields = ["width", "height", "pixels", "aspect"];
    out.sprout = rec([["file", JSON.stringify(f.path)], ["width", w], ["height", h], ["pixels", w * h], ["aspect", h ? +(w / h).toFixed(4) : 0]]);
    out.summary = `${w} × ${h} px`;
  } else {
    out.fields = ["bytes"]; out.sprout = rec([["file", JSON.stringify(f.path)], ["bytes", bytes.length]]);
    out.summary = bytes.length >= 1e6 ? (bytes.length / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(bytes.length / 1e3)) + " kB";
  }
  return out;
}
// the Sprout text that gives every readable outside file its bare name, loaded beside the model (never inside it, so
// the model's own lines keep their numbers)
export const outsideSprout = cells => cells.filter(c => c.sprout).map(c => `${c.name} : ${c.sprout}`).join("\n") + "\n";

// Convert to Sprout: a table becomes a Sprout file of the same name, each column a list; first, what doesn't come across
function tableToSprout(path, name, t) {
  const lost = ["anything a spreadsheet would keep beside the values: formulas, formatting, cell types"];
  const text = t.cols.filter(c => !c.numbers); if (text.length) lost.push(`${text.length} column${text.length === 1 ? "" : "s"} of text (${text.map(c => c.name).join(", ")}) ${text.length === 1 ? "stays" : "stay"} text: dates and units are not read`);
  const blank = t.cols.filter(c => c.numbers && c.blanks); if (blank.length) lost.push(`blank cells in ${blank.map(c => c.name).join(", ")} become 0`);
  if (t.ragged) lost.push(`${t.ragged} row${t.ragged === 1 ? " is" : "s are"} short or long: missing cells become blank`);
  const renamed = t.cols.filter(c => c.name !== c.heading); if (renamed.length) lost.push(`headings made into names: ${renamed.slice(0, 5).map(c => `"${c.heading}" is ${c.name}`).join(", ")}${renamed.length > 5 ? "…" : ""}`);
  const sp = `-- ${name}: converted from ${path}, ${t.rows} rows. The CSV is no longer the truth: this file is.\n${name} : [\n  file : ${JSON.stringify(path.replace(/\.[^.]+$/, ".sp"))},\n  rows : ${t.rows},\n  columns : [${t.names.map(n => JSON.stringify(n)).join(", ")}],\n` +
    t.cols.map(c => `  ${c.name} : [${c.values.map(sproutValue).join(", ")}]`).join(",\n") + `\n]\n`;
  return { path: path.replace(/\.[^.]+$/, ".sp"), text: sp, lost };
}

// what each export leaves behind, said the same way
export const EXPORT_LOSSES = {
  stl: "STL keeps only triangles: no parameters, no names, no colours, no assembly, no units (millimetres assumed)",
  parts: "keeps one STL per part, triangles only: how the parts go together is lost",
  obj: "OBJ keeps triangles and part names: no parameters, no mates, colours only as plain materials",
  usdz: "USDZ keeps meshes, colours and the scene: no parameters, no schedule, no costs",
  png: "keeps a picture: nothing in it can be measured or changed",
  numbers: "CSV keeps the numbers as text in cells: no formulas, no ranges, no sources",
  xer: "XER keeps activities, links, dates and costs: not the geometry, the ranges, the drivers or the risks",
  "schedule-csv": "CSV keeps the activities' dates and costs: no links, no ranges, no geometry",
  ifc: "IFC4 keeps each element's triangles, class, storey, tag, UniFormat code and what Xtrůd knows of it: not the parameters, the features, the mates, the ranges or the schedule",
  geojson: "GeoJSON keeps each footprint as a rectangle on the Earth with its properties: not the shapes, the heights as geometry, or anything in plan smaller than the box round a part",
  kml: "KML keeps each footprint as a block from the ground to its top on the Earth, with its class, storey and tag, and the lot: not the true shapes, the colours, or the gap under anything that stands clear of the ground",
  cobie: "COBie keeps a row for each element, each type and each storey: not the geometry, the costs or the schedule",
  "estimate-csv": "CSV keeps the lines and totals: not the ranges' shapes, the drivers or what each number rests on",
};
