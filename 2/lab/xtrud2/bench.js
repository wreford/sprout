// Xtrůd 2.0, the seed: the gap study's three benchmark models (docs/XTRUD-GAP.md, section 5), each a Sprout 2.0 page,
// built, timed and checked against a volume worked out by hand. From Node: node 2/lab/xtrud2/bench.js
import { sprout, text, once, K, ms, cli } from "../lab.js";
import { build, treeOf, free } from "./build.js";
import { loadKernel } from "./cad.js";

const PI = Math.PI, flats = n => n / (2 * PI) * Math.sin(2 * PI / n);   // an n-sided circle's area over a true circle's
// Each model: its page, the one number changed for the rebuild, and its volume by hand in mm³: `hand` with true circles
// (the answer a B-rep kernel would give), `mesh` the same sum with every circle as the flats this kernel makes of it
// (cad.js's segs: 24 for a Ø9 hole, 48 for Ø18, 56 for Ø20, 64 for Ø24; 96 for a revolve, a fillet's quarter circle as 6 chords), which the kernel
// should match to rounding.
export const MODELS = [
  { id: "bracket", title: "Bracket", change: ["thickness : 8", "thickness : 10"],
    sums: ["the L's outline 80 × 8 + 8 × 52 = 1,056 mm², × 60 wide = 63,360", "less four Ø9 holes through 8: 4 × π × 4.5² × 8 = 2,035.75",
      "less two rounded edges 60 long, R4 and R3: (1 − π/4) × (4² + 3²) × 60 = 321.90"],
    hand: 63360 - 4 * PI * 4.5 ** 2 * 8 - (1 - PI / 4) * 25 * 60,
    mesh: 63360 - 4 * PI * 4.5 ** 2 * 8 * flats(24) - (1 - 3 * Math.sin(PI / 12)) * 25 * 60 },
  { id: "spool", title: "Flanged pipe spool", change: ["bolts : 12", "bolts : 16"],
    sums: ["two flanges π × (110² − 50²) × 24 = 230,400π each", "the pipe between them π × (57² − 50²) × 352 = 263,648π",
      "less 24 bolt holes Ø18 through 24: 24 × π × 9² × 24 = 46,656π", "(460,800 + 263,648 − 46,656) × π = 677,792π"],
    hand: 677792 * PI, mesh: 724448 * PI * flats(96) - 46656 * PI * flats(48) },
  { id: "rack", title: "Rack assembly, 200 instances", change: ["post-height : 2980", "post-height : 3480"],
    sums: ["20 base plates 300 × 300 × 20 less four Ø24 holes: 20 × (1,800,000 − 4 × π × 12² × 20) = 35,276,177", "20 posts 100 × 100 × 2,980 = 596,000,000",
      "80 anchor bolts π × 10² × 150 = 3,769,911", "20 cross beams 100 × 2,300 × 200 = 920,000,000", "60 stringers 1,500 × 80 × 120 = 864,000,000"],
    hand: 20 * (1.8e6 - 4 * PI * 144 * 20) + 596e6 + 80 * PI * 100 * 150 + 920e6 + 864e6,
    mesh: 20 * (1.8e6 - 4 * PI * 144 * 20 * flats(64)) + 596e6 + 80 * PI * 100 * 150 * flats(56) + 920e6 + 864e6 },
];
export const pct = x => (x >= 0 ? "+" : "−") + Math.abs(x * 100).toFixed(4) + "%";

// build each model: first (nothing kept), then with one number changed (the solids kept from the first), then as
// written again for the answer. `each(model, result)` is told as each finishes; gives the rows.
export async function measure(each = () => {}) {
  const S = await sprout(), words = await text("2/lab/xtrud2/words.sp"), [kernel] = await once(loadKernel), rows = [];
  for (const m of MODELS) {
    const source = await text(`2/lab/xtrud2/${m.id}.sp`), cache = new Map();
    if (!source.includes(m.change[0])) throw new Error(`${m.id}.sp has no "${m.change[0]}" to change`);
    const go = async src => { const [read, tree] = await once(() => treeOf(S, words, src, m.id + ".sp")), [made, built] = await once(() => build(tree, cache)); return { read, made, built }; };
    const first = await go(source), again = await go(source.replace(m.change[0], m.change[1])), back = await go(source), b = back.built;
    const row = { ...m, source, kernel, first, again, built: b, error: b.volume / m.hand - 1, off: b.volume / m.mesh - 1 };
    row.ok = Math.abs(row.off) < 1e-6 && Math.abs(row.error) < 1e-3 && again.built.volume !== b.volume;
    rows.push(row); await each(row, cache);
  }
  return rows;
}

export const title = "Xtrůd 2.0, the seed";
export async function run(say) {
  const rows = await measure();
  say("The kernel", `Manifold, a mesh kernel in WebAssembly, ready in ${ms(rows[0].kernel)}`);
  for (const r of rows) {
    say(r.title, `${K(r.built.instances)} instance${r.built.instances > 1 ? "s" : ""} of ${r.built.parts.length} part${r.built.parts.length > 1 ? "s" : ""}, ${K(r.built.triangles)} triangles`);
    say("  first build", `${ms(r.first.read + r.first.made)} (Sprout ${ms(r.first.read)}, kernel ${ms(r.first.made)})`);
    say(`  rebuild after ${r.change[1]}`, `${ms(r.again.read + r.again.made)} (Sprout ${ms(r.again.read)}, kernel ${ms(r.again.made)}; ${r.again.built.made} solid${r.again.built.made === 1 ? "" : "s"} made again)`);
    for (const s of r.sums) say("    " + s);
    say("  volume by hand", `${K(r.hand)} mm³; built ${K(r.built.volume)} mm³, ${pct(r.error)}; against the same sum with circles as flats ${pct(r.off)}: ${r.ok ? "passed" : "FAILED"}`);
  }
  if (!rows.every(r => r.ok)) throw new Error("a model's volume is off");
}
await cli(import.meta.url, { title, run });
