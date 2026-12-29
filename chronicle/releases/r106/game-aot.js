// Emitted by build-aot.mjs from the actual Sprout compiler and game fixtures.
export default [
[["R","K","s","tail","let v, X;\nv = \"Sprout's standard library (ring 1), written in Sprout on the core's few words. Ring 2 (ext.sp) runs inside this file's cell, and pages inside the top ring's, so they see every name here. A kind's words are extended by making its cell again: literal-number : literal-number .. [ … ]; inside a kind's word, the value itself goes by the kind's name (number, text, boolean, cell). Each word's #note ends with an example and what it gives, and the suite runs every one.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Sprout's standard library (ring 1), written in Sprout on the core's few words. Ring 2 (ext.sp) runs inside this file's cell, and pages inside the top ring's, so they see every name here. A kind's words are extended by making its cell again: literal-number : literal-number .. [ … ]; inside a kind's word, the value itself goes by the kind's name (number, text, boolean, cell). Each word's #note ends with an example and what it gives, and the suite runs every one."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Words that read as English in a sentence (round 32, 10DEC2026), each the long way it replaces written once: is-in and has-any for keep … count > 0, else for if (v = none), find and place-of for (keep …) 1, sort-by and reversed for a hand-written comparison, total-of for fold [0, …] (not a bare total, which pages use as a name for their own: xs total would take the word), take-until for a take that stops at a test. Kept together so the next round can find them.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Words that read as English in a sentence (round 32, 10DEC2026), each the long way it replaces written once: is-in and has-any for keep … count > 0, else for if (v = none), find and place-of for (keep …) 1, sort-by and reversed for a hand-written comparison, total-of for fold [0, …] (not a bare total, which pages use as a name for their own: xs total would take the word), take-until for a take that stops at a test. Kept together so the next round can find them."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"if gives its test, and true picks the first field of the cell sent to it, false the second; only that one is worked out. Example: if (2 < 3) [10, 20] gives 10\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "if gives its test, and true picks the first field of the cell sent to it, false the second; only that one is worked out. Example: if (2 < 3) [10, 20] gives 10"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.make(K[0].c, s); X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.make(K[0].c, s); X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"value match [key, result, key, result, …] gives the result after the first key equal to the value; any matches everything; only that result is worked out. No match without any, or an odd number of items, is an error. Example: 2 match [1, 10, 2, 20] gives 20\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "value match [key, result, key, result, …] gives the result after the first key equal to the value; any matches everything; only that result is worked out. No match without any, or an odd number of items, is an error. Example: 2 match [1, 10, 2, 20] gives 20"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the key in match that matches everything. Example: 7 match [1, 10, any, 20] gives 20\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the key in match that matches everything. Example: 7 match [1, 10, any, 20] gives 20"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.name(s, K[0]); X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.name(s, K[0]); X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"what a word gives where there is nothing to give (get on a field that isn't there); test for it with = none. Example: [a : 1] get \\\"b\\\" = none gives true\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "what a word gives where there is nothing to give (get on a field that isn't there); test for it with = none. Example: [a : 1] get \"b\" = none gives true"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"when (test) [value]: the value when the test is true, else none (an if with nothing to give otherwise: problem 9); the value is worked out only when it is given. Example: [when (2 < 3) [10] else 0, when (2 > 3) [10] else 0] gives [10, 0]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "when (test) [value]: the value when the test is true, else none (an if with nothing to give otherwise: problem 9); the value is worked out only when it is given. Example: [when (2 < 3) [10] else 0, when (2 > 3) [10] else 0] gives [10, 0]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"match-in [value, pairs]: what each kind's match is made of. Example: match-in [2, [1, 10, 2, 20]] gives 20\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "match-in [value, pairs]: what each kind's match is made of. Example: match-in [2, [1, 10, 2, 20]] gives 20"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"literal-boolean\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["literal-boolean"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"spread [a, b, f]: the cells f gives for each number from a to b, joined; split in halves, so a long cell never goes deep. Example: spread [1, 3, [i | [i * 10]]] gives [10, 20, 30]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "spread [a, b, f]: the cells f gives for each number from a to b, joined; split in halves, so a long cell never goes deep. Example: spread [1, 3, [i | [i * 10]]] gives [10, 20, 30]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"literal-cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["literal-cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"#count\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"#count\") } else v = R.next(v, K[1], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("#count") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("#count") } else v = R.next(v, K[1], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[1].c.items[0].chain, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[1].c.items[0].chain, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"#count\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"#count\") } else v = R.next(v, K[1], s, X, false) };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 0, K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("#count") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("#count") } else v = R.next(v, K[1], s, X, false) };
if (R.plain(v, "=", s)) { v = R.op("=", v, 0, K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"pairs\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"pairs\") } else v = R.next(v, K[1], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"each\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"each\") } else v = R.next(v, K[2], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[3].c, s), K[4], s, tail); X = null } else v = R.next(v, K[5], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("pairs") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("pairs") } else v = R.next(v, K[1], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("each") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("each") } else v = R.next(v, K[2], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[3].c, s), K[4], s, tail); X = null } else v = R.next(v, K[5], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"fold\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"fold\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("fold") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("fold") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.round(K[0], s); X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.round(K[0], s); X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"literal-number\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["literal-number"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 100, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "/", s)) { v = R.op("/", v, 100, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"literal-text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["literal-text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\\n\", K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "\n", K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \" \", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"keep\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"keep\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, " ", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("keep") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("keep") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"count\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"count\") } else v = R.next(v, K[1], s, X, false) };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 0, K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("count") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("count") } else v = R.next(v, K[1], s, X, false) };
if (R.plain(v, "=", s)) { v = R.op("=", v, 0, K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\", K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "", K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"cases [pattern, step, pattern, step, …]: one word made from several shapes (Elixir's), for records: a record sent to it goes to the step after the first pattern whose fields it all has, equal (a pattern [status : \\\"Open\\\"] matches any record whose status is Open); any matches every record. No pattern matching is an error that names the record. Example: (ball : cases [[status : \\\"Open\\\"], [r | r trade], [status : \\\"Done\\\"], [r | \\\"us\\\"], any, [r | \\\"\\\"]], [ball [status : \\\"Open\\\", trade : \\\"Drywall\\\"], ball [status : \\\"Done\\\"], ball [status : \\\"Void\\\"]]) gives [\\\"Drywall\\\", \\\"us\\\", \\\"\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "cases [pattern, step, pattern, step, …]: one word made from several shapes (Elixir's), for records: a record sent to it goes to the step after the first pattern whose fields it all has, equal (a pattern [status : \"Open\"] matches any record whose status is Open); any matches every record. No pattern matching is an error that names the record. Example: (ball : cases [[status : \"Open\"], [r | r trade], [status : \"Done\"], [r | \"us\"], any, [r | \"\"]], [ball [status : \"Open\", trade : \"Drywall\"], ball [status : \"Done\"], ball [status : \"Void\"]]) gives [\"Drywall\", \"us\", \"\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"allowed texts: a field's allowed texts said once (Gleam's exhaustive cases), so a status can't be misspelt: is-allowed asks, every-case makes a word from a result for each text and stops at once when a text has no result (the writer's line, the missing text named), and the word it makes stops on a text that isn't allowed. Example: (statuses : allowed [\\\"Draft\\\", \\\"Open\\\", \\\"Closed\\\"], rank : (statuses every-case [\\\"Open\\\", 1, \\\"Draft\\\", 2, \\\"Closed\\\", 3]), [rank \\\"Draft\\\", statuses is-allowed \\\"Aproved\\\"]) gives [2, false]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "allowed texts: a field's allowed texts said once (Gleam's exhaustive cases), so a status can't be misspelt: is-allowed asks, every-case makes a word from a result for each text and stops at once when a text has no result (the writer's line, the missing text named), and the word it makes stops on a text that isn't allowed. Example: (statuses : allowed [\"Draft\", \"Open\", \"Closed\"], rank : (statuses every-case [\"Open\", 1, \"Draft\", 2, \"Closed\", 3]), [rank \"Draft\", statuses is-allowed \"Aproved\"]) gives [2, false]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Sprout's extended library (ring 2): general extras. It runs inside the standard library's cell (lib.sp), so it sees every name there and nothing above; ring 3 (batteries.sp) runs inside this file's cell. Each word's #note ends with an example and what it gives, and the suite runs every one.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Sprout's extended library (ring 2): general extras. It runs inside the standard library's cell (lib.sp), so it sees every name there and nothing above; ring 3 (batteries.sp) runs inside this file's cell. Each word's #note ends with an example and what it gives, and the suite runs every one."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"A small example of units (after Frink): a quantity is an amount in metres and its power (1 a length, 2 an area). A unit makes a length from a number, and * multiplies, so 3.6 m * (2.4 m) is an area. Adding different powers is an error.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "A small example of units (after Frink): a quantity is an amount in metres and its power (1 a length, 2 an area). A unit makes a length from a number, and * multiplies, so 3.6 m * (2.4 m) is an area. Adding different powers is an error."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"measure [amount, power]: a quantity of that amount in metres to that power. Example: (measure [2, 1] + (3 m)) amount gives 5\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "measure [amount, power]: a quantity of that amount in metres to that power. Example: (measure [2, 1] + (3 m)) amount gives 5"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the words a quantity answers (a gene, joined onto the words cells answer below): * multiplies two, + adds two of one power. Reads amount and power. An uncertain number's * and + are here too (sample by sample), since a cell has one * and one +. Example: (2 m * (3 m)) power gives 2\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the words a quantity answers (a gene, joined onto the words cells answer below): * multiplies two, + adds two of one power. Reads amount and power. An uncertain number's * and + are here too (sample by sample), since a cell has one * and one +. Example: (2 m * (3 m)) power gives 2"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"quantity [number, scale]: a length of number times scale metres. Example: quantity [3, 0.01] amount gives 0.03\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "quantity [number, scale]: a length of number times scale metres. Example: quantity [3, 0.01] amount gives 0.03"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Uncertain numbers (the owner's rulings of 12DEC2026; docs/PROPOSAL-UNCERTAIN-NUMBERS.md, decision 107): a number that carries its doubt as samples, a cell of plain numbers, each one way things could turn out. It is plain data ([#kind : \\\"uncertain\\\", is-certain : false, samples : …]); its words are a gene (uncertain, joined onto the words cells answer below, as quantities is). Arithmetic is sample by sample: the 37th sample of a + b is a's 37th plus b's, so the same name used twice is the same doubt (x - x is exactly 0) and something used in two places moves both. A plain number mixes in on either side (x + 2, 2 + x, 100 / x: the core makes the plain one an uncertain number of the same samples first). The reading words give plain numbers (p50, p80, p-at, mean, odds-under, odds-over) and a text (shown); a page's own name of one of these spellings still means its value after a word waiting for its message (r .. shown, xs each named). p-at keeps its dash: a one-letter p on every cell would take the place of a name p in xs p. Comparing one (< > <= >=, on either side), = against a number, if and match are errors that point to its odds: a yes or no would hide them. Shown in a view or in a text (\\\"{x}\\\"), one gives its range, never a single figure. Ring 3 makes them from shapes: tri, pert, ± and normal.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Uncertain numbers (the owner's rulings of 12DEC2026; docs/PROPOSAL-UNCERTAIN-NUMBERS.md, decision 107): a number that carries its doubt as samples, a cell of plain numbers, each one way things could turn out. It is plain data ([#kind : \"uncertain\", is-certain : false, samples : …]); its words are a gene (uncertain, joined onto the words cells answer below, as quantities is). Arithmetic is sample by sample: the 37th sample of a + b is a's 37th plus b's, so the same name used twice is the same doubt (x - x is exactly 0) and something used in two places moves both. A plain number mixes in on either side (x + 2, 2 + x, 100 / x: the core makes the plain one an uncertain number of the same samples first). The reading words give plain numbers (p50, p80, p-at, mean, odds-under, odds-over) and a text (shown); a page's own name of one of these spellings still means its value after a word waiting for its message (r .. shown, xs each named). p-at keeps its dash: a one-letter p on every cell would take the place of a name p in xs p. Comparing one (< > <= >=, on either side), = against a number, if and match are errors that point to its odds: a yes or no would hide them. Shown in a view or in a text (\"{x}\"), one gives its range, never a single figure. Ring 3 makes them from shapes: tri, pert, ± and normal."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"how many samples an uncertain number drawn from a shape carries: the one setting. A P50 and a P80 are steady at 500; a P99 is not. Example: sample-count gives 500\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "how many samples an uncertain number drawn from a shape carries: the one setting. A P50 and a P80 are steady at 500; a P99 is not. Example: sample-count gives 500"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 500; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 500; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"sampled xs: an uncertain number from its samples (a forecast's runs, or measurements). Example: sampled [1, 2, 3, 4] p50 gives 3\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "sampled xs: an uncertain number from its samples (a forecast's runs, or measurements). Example: sampled [1, 2, 3, 4] p50 gives 3"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"samples-of [a, word]: an uncertain number's samples; for any other cell the error it had before these words came, word being the one written. Example: samples-of [sampled [4, 5], \\\"p50\\\"] gives [4, 5]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "samples-of [a, word]: an uncertain number's samples; for any other cell the error it had before these words came, word being the one written. Example: samples-of [sampled [4, 5], \"p50\"] gives [4, 5]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"paired [xs, ys, f]: f of the two samples at each place (numbers in, numbers out, so the numbers strategy wasm can run it). Example: paired [[1, 2], [10, 20], [x y | x + y]] gives [11, 22]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "paired [xs, ys, f]: f of the two samples at each place (numbers in, numbers out, so the numbers strategy wasm can run it). Example: paired [[1, 2], [10, 20], [x y | x + y]] gives [11, 22]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"each-with [xs, y, f]: f of each sample and the plain number y. Example: each-with [[1, 2], 10, [x y | x * y]] gives [10, 20]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "each-with [xs, y, f]: f of each sample and the plain number y. Example: each-with [[1, 2], 10, [x y | x * y]] gives [10, 20]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"sample-by-sample [a, b, f, word]: the uncertain number whose every sample is f of a's and b's at the same place (of b itself, when b is a plain number): what + - * / max and min on an uncertain number are; word is the one written, for the error. Two with different numbers of samples don't line up, an error. Example: (sample-by-sample [sampled [1, 2], sampled [10, 20], [x y | x + y], \\\"+\\\"]) samples gives [11, 22]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "sample-by-sample [a, b, f, word]: the uncertain number whose every sample is f of a's and b's at the same place (of b itself, when b is a plain number): what + - * / max and min on an uncertain number are; word is the one written, for the error. Two with different numbers of samples don't line up, an error. Example: (sample-by-sample [sampled [1, 2], sampled [10, 20], [x y | x + y], \"+\"]) samples gives [11, 22]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"no-yes-or-no [b, word, odds]: what the error for comparing an uncertain number says (the owner's ruling: a yes or no that hides a 62% is how schedules lie): it points to the odds and to a percentile. Example: no-yes-or-no [21, \\\"<\\\", \\\"odds-under\\\"] gives the number on the left is uncertain, so < 21 has no yes or no. Ask its odds: x odds-under 21, or compare a percentile: x p80 < 21\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "no-yes-or-no [b, word, odds]: what the error for comparing an uncertain number says (the owner's ruling: a yes or no that hides a 62% is how schedules lie): it points to the odds and to a percentile. Example: no-yes-or-no [21, \"<\", \"odds-under\"] gives the number on the left is uncertain, so < 21 has no yes or no. Ask its odds: x odds-under 21, or compare a percentile: x p80 < 21"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the words an uncertain number answers (a gene, joined onto the words cells answer below; * and + are with quantities'). Reads samples. Example: (sampled [4, 6] - (sampled [1, 2])) samples gives [3, 4]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the words an uncertain number answers (a gene, joined onto the words cells answer below; * and + are with quantities'). Reads samples. Example: (sampled [4, 6] - (sampled [1, 2])) samples gives [3, 4]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"p-at\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"p-at\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 50, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("p-at") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("p-at") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 50, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"p-at\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"p-at\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 80, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("p-at") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("p-at") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 80, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"samples-of\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["samples-of"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"samples-of\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"sort\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"sort\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["samples-of"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("sort") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("sort") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"sampled\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[1].c.items[0].chain, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["sampled"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[1].c.items[0].chain, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"sample-count\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"times\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"times\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["sample-count"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("times") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("times") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"i\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"i\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.name(s, K[1]); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "i": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "i", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.name(s, K[1]); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"quantity\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["quantity"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 719468, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 719468, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"fail\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[4], s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.round(K[7], s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }\nelse { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["fail"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[4], s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.round(K[7], s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }
else { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \">\", s)) { v = R.op(\">\", v, 709.78, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, ">", s)) { v = R.op(">", v, 709.78, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"up\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[4].c, s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"fail\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[8], s), K[9], s, tail); X1 = null } else v1 = R.next(v1, K[10], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }\nelse { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["up"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[4].c, s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["fail"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[8], s), K[9], s, tail); X1 = null } else v1 = R.next(v1, K[10], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }
else { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \">\", s)) { v = R.op(\">\", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, ">", s)) { v = R.op(">", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"floor\") } else v = R.next(v, K[1], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("floor") } else v = R.next(v, K[1], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 0.5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"floor\") } else v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, 0.5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("floor") } else v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 100, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[5].c.items[0].chain, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 100, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[5].c.items[0].chain, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3.141592653589793, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 180, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3.141592653589793, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "/", s)) { v = R.op("/", v, 180, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 180, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 3.141592653589793, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 180, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "/", s)) { v = R.op("/", v, 3.141592653589793, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 6.283185307179586; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 6.283185307179586; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "-", s)) { v = R.op("-", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1.5707963267948966, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"sin\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"sin\") } else v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1.5707963267948966, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("sin") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("sin") } else v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"sin\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"sin\") } else v = R.next(v, K[1], s, X, false) };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, R.run1(K[2].c.items[0].chain, s), K[3], s); if (X) X.p = null } else { v = R.next(v, K[4], s, X, false); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("sin") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("sin") } else v = R.next(v, K[1], s, X, false) };
if (R.plain(v, "/", s)) { v = R.op("/", v, R.run1(K[2].c.items[0].chain, s), K[3], s); if (X) X.p = null } else { v = R.next(v, K[4], s, X, false); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \"<\", s)) { v = R.op(\"<\", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, "<", s)) { v = R.op("<", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"fail\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[4], s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"number\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"atan2\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"atan2\") } else v1 = R.next(v1, K[8], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.run1(K[9].c.items[0].chain, s), K[10], s, tail); X1 = null } else v1 = R.next(v1, K[11], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[12], s, X, tail) }\nelse { v = R.next(v, K[13], s, X); v = R.next(v, K[14], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["fail"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[4], s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["number"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("atan2") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("atan2") } else v1 = R.next(v1, K[8], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.run1(K[9].c.items[0].chain, s), K[10], s, tail); X1 = null } else v1 = R.next(v1, K[11], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[12], s, X, tail) }
else { v = R.next(v, K[13], s, X); v = R.next(v, K[14], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\nif (R.plain(v, \">\", s)) { v = R.op(\">\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"or\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"or\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[5].c.items[0].chain, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
if (R.plain(v, ">", s)) { v = R.op(">", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("or") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("or") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[5].c.items[0].chain, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"fail\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[4], s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1.5707963267948966; X1 = null;\nif (R.plain(v1, \"-\", s)) { v1 = R.op(\"-\", v1, R.run1(K[7].c.items[0].chain, s), K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }\nelse { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["fail"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[4], s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1.5707963267948966; X1 = null;
if (R.plain(v1, "-", s)) { v1 = R.op("-", v1, R.run1(K[7].c.items[0].chain, s), K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }
else { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 100, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 0.5, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"floor\") } else v = R.next(v, K[7], s, X, false) };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 100, K[8], s); if (X) X.p = null } else { v = R.next(v, K[9], s, X, false); v = R.next(v, K[10], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
if (R.plain(v, "/", s)) { v = R.op("/", v, 100, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, 0.5, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("floor") } else v = R.next(v, K[7], s, X, false) };
if (R.plain(v, "*", s)) { v = R.op("*", v, 100, K[8], s); if (X) X.p = null } else { v = R.next(v, K[9], s, X, false); v = R.next(v, K[10], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"number\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[2].c.items[0].chain, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["number"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[2].c.items[0].chain, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"literal-cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[1], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"quantities\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"quantities\") } else v = R.next(v, K[2], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[3], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"uncertain\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"uncertain\") } else v = R.next(v, K[4], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[5], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[6].c, s), K[7], s, tail); X = null } else v = R.next(v, K[8], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["literal-cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[1], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("quantities") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("quantities") } else v = R.next(v, K[2], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[3], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("uncertain") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("uncertain") } else v = R.next(v, K[4], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[5], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[6].c, s), K[7], s, tail); X = null } else v = R.next(v, K[8], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the 26 letters as pairs, capital and small, for small and capitalized. Example: letters 4 gives [\\\"D\\\", \\\"d\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the 26 letters as pairs, capital and small, for small and capitalized. Example: letters 4 gives [\"D\", \"d\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 26; X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"times\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"times\") } else v = R.next(v, K[0], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 26; X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("times") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("times") } else v = R.next(v, K[0], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"i\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"i\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "i": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "i", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"ABCDEFGHIJKLMNOPQRSTUVWXYZ\"; X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[0], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\", K[1], s, false); X = null } else v = R.next(v, K[2], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"i\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"i\") } else v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[0], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "", K[1], s, false); X = null } else v = R.next(v, K[2], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("i") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("i") } else v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = ""; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"abcdefghijklmnopqrstuvwxyz\"; X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[0], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\", K[1], s, false); X = null } else v = R.next(v, K[2], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"i\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"i\") } else v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "abcdefghijklmnopqrstuvwxyz"; X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[0], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "", K[1], s, false); X = null } else v = R.next(v, K[2], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("i") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("i") } else v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"A date is kept as a text like 2026-12-05 (year, month, day: so dates sort as texts and compare with < and >), and shown as 05DEC2026. These words read such a text; they don't check it's a real day.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "A date is kept as a text like 2026-12-05 (year, month, day: so dates sort as texts and compare with < and >), and shown as 05DEC2026. These words read such a text; they don't check it's a real day."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"letters\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"from-pairs\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"from-pairs\") } else v = R.next(v, K[1], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["letters"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("from-pairs") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("from-pairs") } else v = R.next(v, K[1], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"fold\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"fold\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("fold") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("fold") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"letters\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"each\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"each\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"from-pairs\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"from-pairs\") } else v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["letters"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("each") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("each") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("from-pairs") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("from-pairs") } else v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"p\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"p\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "p": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "p", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"p\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[1], s, tail); X = null } else v = R.next(v, K[2], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["p"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[1], s, tail); X = null } else v = R.next(v, K[2], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 2; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 2; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"p\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[1], s, tail); X = null } else v = R.next(v, K[2], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["p"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[1], s, tail); X = null } else v = R.next(v, K[2], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 1; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 1; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"small\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"small\") } else v = R.next(v, K[1], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[2], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\", K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"each\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"each\") } else v = R.next(v, K[5], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[6].c, s), K[7], s, false); X = null } else v = R.next(v, K[8], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"join\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"join\") } else v = R.next(v, K[9], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\", K[10], s, false); X = null } else v = R.next(v, K[11], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"words\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"words\") } else v = R.next(v, K[12], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("small") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("small") } else v = R.next(v, K[1], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[2], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "", K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("each") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("each") } else v = R.next(v, K[5], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[6].c, s), K[7], s, false); X = null } else v = R.next(v, K[8], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("join") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("join") } else v = R.next(v, K[9], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "", K[10], s, false); X = null } else v = R.next(v, K[11], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("words") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("words") } else v = R.next(v, K[12], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"-\", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"each\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"each\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "-", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("each") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("each") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, tail); X = null } else v = R.next(v, K[7], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.make(K[0].c, s); X = null;\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[1].c.items[0].chain, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.make(K[0].c, s); X = null;
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[1].c.items[0].chain, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"day-number\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"day-number\") } else v = R.next(v, K[1], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"mod\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"mod\") } else v = R.next(v, K[2], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 7, K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("day-number") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("day-number") } else v = R.next(v, K[1], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("mod") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("mod") } else v = R.next(v, K[2], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 7, K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"split\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"split\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"-\", K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("split") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("split") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "-", K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"text\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"words\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"words\") } else v = R.next(v, K[1], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["text"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("words") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("words") } else v = R.next(v, K[1], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Sprout's batteries-included library (ring 3): construction and project work. It runs inside the extended library's cell (ext.sp), so it sees every name in rings 1 and 2 and nothing above; a page runs inside this file's cell. Its words come as the catalogue is settled (docs/SPROUT-LIBRARY.md), each when a second app needs it. Each word's #note ends with an example and what it gives, and the suite runs every one.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Sprout's batteries-included library (ring 3): construction and project work. It runs inside the extended library's cell (ext.sp), so it sees every name in rings 1 and 2 and nothing above; a page runs inside this file's cell. Its words come as the catalogue is settled (docs/SPROUT-LIBRARY.md), each when a second app needs it. Each word's #note ends with an example and what it gives, and the suite runs every one."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Genes (the owner, 06DEC2026: composable behaviours, not classifications): a gene is a plain cell of words that read the fields they need. This ring joins its genes onto the words every cell answers (literal-cell, at the end of this note's group), so any record with the fields answers them: r is-late today, r ball. Inside a gene's word the cell's fields are names, so are the cells' other words (on the same cell), and the cell itself is cell. A word whose field is missing says which it needs and which the cell has.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Genes (the owner, 06DEC2026: composable behaviours, not classifications): a gene is a plain cell of words that read the fields they need. This ring joins its genes onto the words every cell answers (literal-cell, at the end of this note's group), so any record with the fields answers them: r is-late today, r ball. Inside a gene's word the cell's fields are names, so are the cells' other words (on the same cell), and the cell itself is cell. A word whose field is missing says which it needs and which the cell has."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"a record with a due date and a status (and, for days-open, the date it was raised: on), and CORE's late rule. Reads due, status, on. Example: [due : \\\"2027-04-12\\\", status : \\\"Open\\\"] is-late \\\"2027-04-19\\\" gives true\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "a record with a due date and a status (and, for days-open, the date it was raised: on), and CORE's late rule. Reads due, status, on. Example: [due : \"2027-04-12\", status : \"Open\"] is-late \"2027-04-19\" gives true"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[3]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[4]); X1 = { p: [\"cell\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"get\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"get\") } else v1 = R.next(v1, K[5], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.bang1(R.run1(K[6].c.items[0].chain, s), K[7], s), K[8], s, false); X1 = null } else v1 = R.next(v1, K[9], s, X1, false);\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"else\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"else\") } else v1 = R.next(v1, K[10], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, \"\", K[11], s, tail); X1 = null } else v1 = R.next(v1, K[12], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[13], s, X, tail) }\nelse { v = R.next(v, K[14], s, X); v = R.next(v, K[15], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[3]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[4]); X1 = { p: ["cell"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("get") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("get") } else v1 = R.next(v1, K[5], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.bang1(R.run1(K[6].c.items[0].chain, s), K[7], s), K[8], s, false); X1 = null } else v1 = R.next(v1, K[9], s, X1, false);
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("else") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("else") } else v1 = R.next(v1, K[10], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, "", K[11], s, tail); X1 = null } else v1 = R.next(v1, K[12], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[13], s, X, tail) }
else { v = R.next(v, K[14], s, X); v = R.next(v, K[15], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"due-field\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, \"due\", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["due-field"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, "due", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"who has to act next, by the fields a record has (an RFI's, a punch item's, a submittal's ball, made one). Reads status, court and to (an RFI), else, as it needs, trade (or an action item's owner), reviewer or from when it has them. Example: [[court : \\\"Designer\\\", to : \\\"Rui Costa\\\"] ball, [status : \\\"Open\\\", trade : \\\"Carpentry\\\"] ball, [status : \\\"Under review\\\", reviewer : \\\"\\\"] ball, [status : \\\"Open\\\", owner : \\\"Marc Tremblay\\\"] ball] gives [\\\"Rui Costa\\\", \\\"Carpentry\\\", \\\"the reviewer\\\", \\\"Marc Tremblay\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "who has to act next, by the fields a record has (an RFI's, a punch item's, a submittal's ball, made one). Reads status, court and to (an RFI), else, as it needs, trade (or an action item's owner), reviewer or from when it has them. Example: [[court : \"Designer\", to : \"Rui Costa\"] ball, [status : \"Open\", trade : \"Carpentry\"] ball, [status : \"Under review\", reviewer : \"\"] ball, [status : \"Open\", owner : \"Marc Tremblay\"] ball] gives [\"Rui Costa\", \"Carpentry\", \"the reviewer\", \"Marc Tremblay\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = \"\"; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[4], v1.fn); v1 = R.run1(K[5].c.items[0].chain, s); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[6]); X2 = { p: [\"court\"] };\n{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push(\"match\") } else v2 = R.next(v2, K[7], s, X2, false) };\nif (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, R.make(K[8].c, s), K[9], s, tail); X2 = null } else v2 = R.next(v2, K[10], s, X2, tail); v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[11]); X2 = { p: [\"status\"] };\n{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push(\"match\") } else v2 = R.next(v2, K[12], s, X2, false) };\nif (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, R.make(K[13].c, s), K[14], s, tail); X2 = null } else v2 = R.next(v2, K[15], s, X2, tail); v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[16], s, X1, tail) }\nelse { v1 = R.next(v1, K[17], s, X1); v1 = R.next(v1, K[18], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[19], s, X, tail) }\nelse { v = R.next(v, K[20], s, X); v = R.next(v, K[21], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = ""; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[4], v1.fn); v1 = R.run1(K[5].c.items[0].chain, s); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[6]); X2 = { p: ["court"] };
{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push("match") } else v2 = R.next(v2, K[7], s, X2, false) };
if (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, R.make(K[8].c, s), K[9], s, tail); X2 = null } else v2 = R.next(v2, K[10], s, X2, tail); v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[11]); X2 = { p: ["status"] };
{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push("match") } else v2 = R.next(v2, K[12], s, X2, false) };
if (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, R.make(K[13].c, s), K[14], s, tail); X2 = null } else v2 = R.next(v2, K[15], s, X2, tail); v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[16], s, X1, tail) }
else { v1 = R.next(v1, K[17], s, X1); v1 = R.next(v1, K[18], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[19], s, X, tail) }
else { v = R.next(v, K[20], s, X); v = R.next(v, K[21], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"get\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"get\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"status\", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"else\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"else\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, \"\", K[5], s, false); X = null } else v = R.next(v, K[6], s, X, false);\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, \"Closed\", K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("get") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("get") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "status", K[2], s, false); X = null } else v = R.next(v, K[3], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("else") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("else") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, "", K[5], s, false); X = null } else v = R.next(v, K[6], s, X, false);
if (R.plain(v, "=", s)) { v = R.op("=", v, "Closed", K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"records put in order, what needs acting on first: by rank, then by due date. Reads status and due (and closed-statuses, a word of dated). Example: [[id : \\\"a\\\", status : \\\"Closed\\\", due : \\\"2027-04-01\\\"], [id : \\\"b\\\", status : \\\"Draft\\\", due : \\\"\\\"], [id : \\\"c\\\", status : \\\"Open\\\", due : \\\"2027-04-09\\\"], [id : \\\"d\\\", status : \\\"Open\\\", due : \\\"2027-04-02\\\"]] sort [x y | x before y] each [x | x id] gives [\\\"d\\\", \\\"c\\\", \\\"b\\\", \\\"a\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "records put in order, what needs acting on first: by rank, then by due date. Reads status and due (and closed-statuses, a word of dated). Example: [[id : \"a\", status : \"Closed\", due : \"2027-04-01\"], [id : \"b\", status : \"Draft\", due : \"\"], [id : \"c\", status : \"Open\", due : \"2027-04-09\"], [id : \"d\", status : \"Open\", due : \"2027-04-02\"]] sort [x y | x before y] each [x | x id] gives [\"d\", \"c\", \"b\", \"a\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"status\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"match\") } else v1 = R.next(v1, K[4], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[5].c, s), K[6], s, tail); X1 = null } else v1 = R.next(v1, K[7], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }\nelse { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["status"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("match") } else v1 = R.next(v1, K[4], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[5].c, s), K[6], s, tail); X1 = null } else v1 = R.next(v1, K[7], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }
else { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"status\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"is-in\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"is-in\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.bang1(R.run1(K[2].c.items[0].chain, s), K[3], s), K[4], s, tail); X = null } else v = R.next(v, K[5], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["status"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("is-in") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("is-in") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.bang1(R.run1(K[2].c.items[0].chain, s), K[3], s), K[4], s, tail); X = null } else v = R.next(v, K[5], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the words an uncertain number drawn from a shape answers (tri, pert, ± and normal, with the schedule's curves below). Reads curve, numbers, seed, stream. Example: tri [8, 10, 16] named \\\"pour\\\" seeded 7 seed gives 7\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the words an uncertain number drawn from a shape answers (tri, pert, ± and normal, with the schedule's curves below). Reads curve, numbers, seed, stream. Example: tri [8, 10, 16] named \"pour\" seeded 7 seed gives 7"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"literal-cell\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[1], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"dated\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"dated\") } else v = R.next(v, K[2], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[3], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"ball-in-court\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"ball-in-court\") } else v = R.next(v, K[4], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[5], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"ranked\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"ranked\") } else v = R.next(v, K[6], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"..\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"..\") } else v = R.next(v, K[7], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"drawn\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"drawn\") } else v = R.next(v, K[8], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["literal-cell"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[1], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("dated") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("dated") } else v = R.next(v, K[2], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[3], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("ball-in-court") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("ball-in-court") } else v = R.next(v, K[4], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[5], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("ranked") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("ranked") } else v = R.next(v, K[6], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("..") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("..") } else v = R.next(v, K[7], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("drawn") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("drawn") } else v = R.next(v, K[8], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"is-late [record, today]: the record's own is-late (the gene dated), for the pages that send it this way until they move to r is-late today. Example: is-late [[status : \\\"Open\\\", due : \\\"2027-04-12\\\"], \\\"2027-04-19\\\"] gives true\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "is-late [record, today]: the record's own is-late (the gene dated), for the pages that send it this way until they move to r is-late today. Example: is-late [[status : \"Open\", due : \"2027-04-12\"], \"2027-04-19\"] gives true"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"in-view [records, view]: the records CORE shows with view's project in view (CORE's rule, workspace/core.js inProject): everything for ALL; else a record with no project (the company's), the project's own, and for a project its portfolio's shared ones, for a portfolio its projects'. view is what the host's view-of gives: project, projects, portfolios. Example: in-view [[[id : \\\"a\\\", project : \\\"p\\\"], [id : \\\"b\\\", project : \\\"q\\\"], [id : \\\"c\\\", project : \\\"\\\"], [id : \\\"d\\\", project : \\\"f\\\"]], [project : \\\"p\\\", projects : [[id : \\\"p\\\", portfolio : \\\"f\\\"], [id : \\\"q\\\", portfolio : \\\"g\\\"]], portfolios : []]] each [r | r id] gives [\\\"a\\\", \\\"c\\\", \\\"d\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "in-view [records, view]: the records CORE shows with view's project in view (CORE's rule, workspace/core.js inProject): everything for ALL; else a record with no project (the company's), the project's own, and for a project its portfolio's shared ones, for a portfolio its projects'. view is what the host's view-of gives: project, projects, portfolios. Example: in-view [[[id : \"a\", project : \"p\"], [id : \"b\", project : \"q\"], [id : \"c\", project : \"\"], [id : \"d\", project : \"f\"]], [project : \"p\", projects : [[id : \"p\", portfolio : \"f\"], [id : \"q\", portfolio : \"g\"]], portfolios : []]] each [r | r id] gives [\"a\", \"c\", \"d\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"project-for view: the project a new record belongs to: the one in view, or none (\\\"\\\") with everything in view. Example: [project-for [project : \\\"p\\\"], project-for [project : \\\"ALL\\\"]] gives [\\\"p\\\", \\\"\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "project-for view: the project a new record belongs to: the one in view, or none (\"\") with everything in view. Example: [project-for [project : \"p\"], project-for [project : \"ALL\"]] gives [\"p\", \"\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"filters-set [state, plain, names]: how many of the fields named (a page's filters) differ from the plain state, as a Filter button says. Example: filters-set [[a : \\\"x\\\", b : \\\"all\\\"], [a : \\\"all\\\", b : \\\"all\\\"], [\\\"a\\\", \\\"b\\\"]] gives 1\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "filters-set [state, plain, names]: how many of the fields named (a page's filters) differ from the plain state, as a Filter button says. Example: filters-set [[a : \"x\", b : \"all\"], [a : \"all\", b : \"all\"], [\"a\", \"b\"]] gives 1"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"held [records, r]: the records with r in the place of the one with its id, or r at the end when none has it (a record changed or added, as the app's state holds it). Example: held [[[id : \\\"a\\\", n : 1]], [id : \\\"a\\\", n : 2]] 1 n gives 2\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "held [records, r]: the records with r in the place of the one with its id, or r at the end when none has it (a record changed or added, as the app's state holds it). Example: held [[[id : \"a\", n : 1]], [id : \"a\", n : 2]] 1 n gives 2"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"latest-revisions records: each one's latest revision, the record with no later rev of the same number (a submittal resubmitted, a daily report corrected: every revision kept as its own record). Example: latest-revisions [[number : \\\"a\\\", rev : 0], [number : \\\"a\\\", rev : 1], [number : \\\"b\\\", rev : 0]] each [r | r rev] gives [1, 0]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "latest-revisions records: each one's latest revision, the record with no later rev of the same number (a submittal resubmitted, a daily report corrected: every revision kept as its own record). Example: latest-revisions [[number : \"a\", rev : 0], [number : \"a\", rev : 1], [number : \"b\", rev : 0]] each [r | r rev] gives [1, 0]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"revisions-before [versions, r]: the last version of each revision of r before its own (rev 0, 1, …), oldest first, from every version of it in the log (the host's history: a record kept as one, its revisions in the log, as CORE keeps a submittal). Example: revisions-before [[[id : \\\"a\\\", rev : 0, status : \\\"Submitted\\\"], [id : \\\"b\\\", rev : 0, status : \\\"Submitted\\\"], [id : \\\"a\\\", rev : 0, status : \\\"Rejected\\\"], [id : \\\"a\\\", rev : 1, status : \\\"Submitted\\\"]], [id : \\\"a\\\", rev : 1]] each [v | v status] gives [\\\"Rejected\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "revisions-before [versions, r]: the last version of each revision of r before its own (rev 0, 1, …), oldest first, from every version of it in the log (the host's history: a record kept as one, its revisions in the log, as CORE keeps a submittal). Example: revisions-before [[[id : \"a\", rev : 0, status : \"Submitted\"], [id : \"b\", rev : 0, status : \"Submitted\"], [id : \"a\", rev : 0, status : \"Rejected\"], [id : \"a\", rev : 1, status : \"Submitted\"]], [id : \"a\", rev : 1]] each [v | v status] gives [\"Rejected\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"earlier-revisions [records, r]: the revisions of r's number before r, oldest first. Example: earlier-revisions [[[number : \\\"a\\\", rev : 1], [number : \\\"a\\\", rev : 0]], [number : \\\"a\\\", rev : 2]] each [x | x rev] gives [0, 1]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "earlier-revisions [records, r]: the revisions of r's number before r, oldest first. Example: earlier-revisions [[[number : \"a\", rev : 1], [number : \"a\", rev : 0]], [number : \"a\", rev : 2]] each [x | x rev] gives [0, 1]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"The shared list (decision 137): every kind of record in one list, with one filter bar and one search. The filter reads each record through record-facts, which never stops on a field a record lacks: a contact has no status, a permit no due date, a proposal keeps a state.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "The shared list (decision 137): every kind of record in one list, with one filter bar and one search. The filter reads each record through record-facts, which never stops on a field a record lacks: a contact has no status, a permit no due date, a proposal keeps a state."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"record-facts [kind, r, today]: what the filter bar reads of any record, each \\\"\\\" where the record says nothing: type, its kind; owner, its owner, else its trade, else who raised it (an RFI's only: raised is a date on other kinds); place, its area, else level, else WBS, else CWP; status, its status, else stage, else state; open, true unless that status ends it (closed-statuses); due, the field due-field names; late, due, passed and open; soon, due in the next 7 days and open; waiting, who has the ball, for a record with a status. Example: [record-facts [\\\"rfis\\\", [status : \\\"Open\\\", court : \\\"Contractor\\\", raised : \\\"Luc Gagnon\\\", due : \\\"2027-04-16\\\", level : \\\"Upper\\\"], \\\"2027-04-19\\\"], record-facts [\\\"permits\\\", [status : \\\"Applied\\\"], \\\"2027-04-19\\\"] due, record-facts [\\\"contacts\\\", [name : \\\"Rui Costa\\\"], \\\"2027-04-19\\\"] status, record-facts [\\\"proposals\\\", [state : \\\"waiting\\\"], \\\"2027-04-19\\\"] status] gives [[type : \\\"rfis\\\", owner : \\\"Luc Gagnon\\\", place : \\\"Upper\\\", status : \\\"Open\\\", open : true, due : \\\"2027-04-16\\\", late : true, soon : false, waiting : \\\"us\\\"], \\\"\\\", \\\"\\\", \\\"waiting\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "record-facts [kind, r, today]: what the filter bar reads of any record, each \"\" where the record says nothing: type, its kind; owner, its owner, else its trade, else who raised it (an RFI's only: raised is a date on other kinds); place, its area, else level, else WBS, else CWP; status, its status, else stage, else state; open, true unless that status ends it (closed-statuses); due, the field due-field names; late, due, passed and open; soon, due in the next 7 days and open; waiting, who has the ball, for a record with a status. Example: [record-facts [\"rfis\", [status : \"Open\", court : \"Contractor\", raised : \"Luc Gagnon\", due : \"2027-04-16\", level : \"Upper\"], \"2027-04-19\"], record-facts [\"permits\", [status : \"Applied\"], \"2027-04-19\"] due, record-facts [\"contacts\", [name : \"Rui Costa\"], \"2027-04-19\"] status, record-facts [\"proposals\", [state : \"waiting\"], \"2027-04-19\"] status] gives [[type : \"rfis\", owner : \"Luc Gagnon\", place : \"Upper\", status : \"Open\", open : true, due : \"2027-04-16\", late : true, soon : false, waiting : \"us\"], \"\", \"\", \"waiting\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"found-by [r, typed]: true when the words typed are in the record's text, in that order, capitals or not (its id, title, name, question, answer, owner, to, raised, trade, location, discipline and summary; never a field that holds a cell); nothing typed finds every record. Example: [found-by [[id : \\\"rfi-002\\\", title : \\\"Stair risers over 180 mm\\\"], \\\"stair  RISERS\\\"], found-by [[id : \\\"rfi-002\\\", title : \\\"Stair risers over 180 mm\\\"], \\\"risers stair\\\"], found-by [[name : \\\"Rui Costa\\\"], \\\" \\\"]] gives [true, false, true]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "found-by [r, typed]: true when the words typed are in the record's text, in that order, capitals or not (its id, title, name, question, answer, owner, to, raised, trade, location, discipline and summary; never a field that holds a cell); nothing typed finds every record. Example: [found-by [[id : \"rfi-002\", title : \"Stair risers over 180 mm\"], \"stair  RISERS\"], found-by [[id : \"rfi-002\", title : \"Stair risers over 180 mm\"], \"risers stair\"], found-by [[name : \"Rui Costa\"], \" \"]] gives [true, false, true]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the filter bar as it starts: nothing typed, every type, owner, place and who it's waiting on, any due date, open records only. Example: no-filter status gives open\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the filter bar as it starts: nothing typed, every type, owner, place and who it's waiting on, any due date, open records only. Example: no-filter status gives open"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.bang1(R.run1(K[0].c.items[0].chain, s), K[1], s); X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.bang1(R.run1(K[0].c.items[0].chain, s), K[1], s); X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"kept-by [records, filter, facts-of]: the records the filter lets through, in their order: the facts of each (facts-of r, as a rule record-facts; a page can give its own open and late) pass every part, and found-by finds what's typed in find. type, owner, place and waiting are any or the value; status is any, open or the status; due is any, late, week (due in the next 7 days) or none (no due date); a part the filter leaves out is any. Example: (records : [[id : \\\"a\\\", status : \\\"Open\\\", due : \\\"2027-04-12\\\"], [id : \\\"b\\\", status : \\\"Closed\\\", due : \\\"2027-04-12\\\"], [id : \\\"c\\\", status : \\\"Applied\\\", title : \\\"Road occupancy\\\"]], facts : [r | record-facts [\\\"permits\\\", r, \\\"2027-04-19\\\"]], [kept-by [records, no-filter, facts], kept-by [records, no-filter .. [due := \\\"late\\\"], facts], kept-by [records, no-filter .. [status := \\\"any\\\", find := \\\"ROAD\\\"], facts]] each [kept | kept each [r | r id]]) gives [[\\\"a\\\", \\\"c\\\"], [\\\"a\\\"], [\\\"c\\\"]]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "kept-by [records, filter, facts-of]: the records the filter lets through, in their order: the facts of each (facts-of r, as a rule record-facts; a page can give its own open and late) pass every part, and found-by finds what's typed in find. type, owner, place and waiting are any or the value; status is any, open or the status; due is any, late, week (due in the next 7 days) or none (no due date); a part the filter leaves out is any. Example: (records : [[id : \"a\", status : \"Open\", due : \"2027-04-12\"], [id : \"b\", status : \"Closed\", due : \"2027-04-12\"], [id : \"c\", status : \"Applied\", title : \"Road occupancy\"]], facts : [r | record-facts [\"permits\", r, \"2027-04-19\"]], [kept-by [records, no-filter, facts], kept-by [records, no-filter .. [due := \"late\"], facts], kept-by [records, no-filter .. [status := \"any\", find := \"ROAD\"], facts]] each [kept | kept each [r | r id]]) gives [[\"a\", \"c\"], [\"a\"], [\"c\"]]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"name-in [value, records]: what a pick calls a value: the name (else the title) of the record whose id it is, else the value as it is (a name typed in, a status). Send it each value once, never each record. Example: [name-in [\\\"contact-01\\\", [[id : \\\"contact-01\\\", name : \\\"Rui Costa\\\"]]], name-in [\\\"Marc Tremblay\\\", [[id : \\\"contact-01\\\", name : \\\"Rui Costa\\\"]]]] gives [\\\"Rui Costa\\\", \\\"Marc Tremblay\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "name-in [value, records]: what a pick calls a value: the name (else the title) of the record whose id it is, else the value as it is (a name typed in, a status). Send it each value once, never each record. Example: [name-in [\"contact-01\", [[id : \"contact-01\", name : \"Rui Costa\"]]], name-in [\"Marc Tremblay\", [[id : \"contact-01\", name : \"Rui Costa\"]]]] gives [\"Rui Costa\", \"Marc Tremblay\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"filter-choices [facts, people]: what each pick of the filter bar offers, from the facts of the records listed (record-facts): for type, owner, place, status and waiting, each value found once (not \\\"\\\"), as [value, words], the words from name-in with people, in the order of the words. Example: filter-choices [[[type : \\\"rfis\\\", owner : \\\"contact-01\\\", place : \\\"\\\", status : \\\"Open\\\", waiting : \\\"us\\\"], [type : \\\"actions\\\", owner : \\\"Marc Tremblay\\\", place : \\\"\\\", status : \\\"Open\\\", waiting : \\\"contact-01\\\"], [type : \\\"actions\\\", owner : \\\"Marc Tremblay\\\", place : \\\"\\\", status : \\\"Done\\\", waiting : \\\"\\\"]], [[id : \\\"contact-01\\\", name : \\\"Rui Costa\\\"]]] gives [type : [[\\\"actions\\\", \\\"actions\\\"], [\\\"rfis\\\", \\\"rfis\\\"]], owner : [[\\\"Marc Tremblay\\\", \\\"Marc Tremblay\\\"], [\\\"contact-01\\\", \\\"Rui Costa\\\"]], place : [], status : [[\\\"Done\\\", \\\"Done\\\"], [\\\"Open\\\", \\\"Open\\\"]], waiting : [[\\\"contact-01\\\", \\\"Rui Costa\\\"], [\\\"us\\\", \\\"us\\\"]]]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "filter-choices [facts, people]: what each pick of the filter bar offers, from the facts of the records listed (record-facts): for type, owner, place, status and waiting, each value found once (not \"\"), as [value, words], the words from name-in with people, in the order of the words. Example: filter-choices [[[type : \"rfis\", owner : \"contact-01\", place : \"\", status : \"Open\", waiting : \"us\"], [type : \"actions\", owner : \"Marc Tremblay\", place : \"\", status : \"Open\", waiting : \"contact-01\"], [type : \"actions\", owner : \"Marc Tremblay\", place : \"\", status : \"Done\", waiting : \"\"]], [[id : \"contact-01\", name : \"Rui Costa\"]]] gives [type : [[\"actions\", \"actions\"], [\"rfis\", \"rfis\"]], owner : [[\"Marc Tremblay\", \"Marc Tremblay\"], [\"contact-01\", \"Rui Costa\"]], place : [], status : [[\"Done\", \"Done\"], [\"Open\", \"Open\"]], waiting : [[\"contact-01\", \"Rui Costa\"], [\"us\", \"us\"]]]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"The schedule's core (FMC: when to do what): one working calendar, the critical path, and Monte Carlo over the same network, ported from 1.0's engine (engine/time.js, engine/fmc.js) with its definitions, so both give the same dates. Days are working-day numbers; a network's numbers (early-starts, late-starts, monte-carlo) are plain arithmetic over numbers and cells of numbers, so the numbers strategy wasm can run them.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "The schedule's core (FMC: when to do what): one working calendar, the critical path, and Monte Carlo over the same network, ported from 1.0's engine (engine/time.js, engine/fmc.js) with its definitions, so both give the same dates. Days are working-day numbers; a network's numbers (early-starts, late-starts, monte-carlo) are plain arithmetic over numbers and cells of numbers, so the numbers strategy wasm can run them."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"ontario-holidays year: the nine statutory holidays of Ontario's Employment Standards Act that year, as day numbers, one on a weekend moved to the Monday or Tuesday after (as 1.0's lab works them out). Collective agreements add their own, such as the Civic Holiday. Example: ontario-holidays 2026 3 date gives 2026-04-03\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "ontario-holidays year: the nine statutory holidays of Ontario's Employment Standards Act that year, as day numbers, one on a weekend moved to the Monday or Tuesday after (as 1.0's lab works them out). Collective agreements add their own, such as the Civic Holiday. Example: ontario-holidays 2026 3 date gives 2026-04-03"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"day-number-of date: the date's day-number, as a word of the library's own, so its answers are remembered (decision 99): a calendar reads each date once, however often it is asked. Example: day-number-of \\\"2026-12-05\\\" gives 20792\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "day-number-of date: the date's day-number, as a word of the library's own, so its answers are remembered (decision 99): a calendar reads each date once, however often it is asked. Example: day-number-of \"2026-12-05\" gives 20792"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"calendar holidays: working days, Monday to Friday, less the holidays given (day numbers). Its words: index date (its working-day number; a day off counts as the working day after it, as 1.0's engine counts them), date-at n (the date of working day n), add [date, n] (n working days after it, or before when n is less than 0), working-days [from, to] (how many, both counted; 0 when to comes first) and is-working date. Example: calendar [] working-days [\\\"2026-12-04\\\", \\\"2026-12-14\\\"] gives 7\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "calendar holidays: working days, Monday to Friday, less the holidays given (day numbers). Its words: index date (its working-day number; a day off counts as the working day after it, as 1.0's engine counts them), date-at n (the date of working day n), add [date, n] (n working days after it, or before when n is less than 0), working-days [from, to] (how many, both counted; 0 when to comes first) and is-working date. Example: calendar [] working-days [\"2026-12-04\", \"2026-12-14\"] gives 7"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the calendar of 1.0's engine: Monday to Friday, no holidays. Example: weekdays add [\\\"2026-12-04\\\", 1] gives 2026-12-07\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the calendar of 1.0's engine: Monday to Friday, no holidays. Example: weekdays add [\"2026-12-04\", 1] gives 2026-12-07"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"calendar\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["calendar"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[1].c, s), K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"holidays\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"week-index\": if (i <= 0) return; if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"off\": if (i <= 1) return; if (f) $2 = f.v; else return { v: $2 }; return; } };\n$0 = m === undefined ? R.missing(d, \"holidays\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); last = $1 = v }\ni = 1;\n{ let v, X; v = $0; X = { p: [\"holidays\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"each\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"each\") } else v = R.next(v, K[3], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[4].c, s), K[5], s, false); X = null } else v = R.next(v, K[6], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"sort\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"sort\") } else v = R.next(v, K[7], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[8].c, s), K[9], s, false); X = null } else v = R.next(v, K[10], s, X, false);\nif (v?.t) v = R.force(v); last = $2 = v }\ni = 2;\n{ let v, X; v = R.make(K[12].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "holidays": if (f) $0 = f.v; else return { v: $0 }; return;
    case "week-index": if (i <= 0) return; if (f) $1 = f.v; else return { v: $1 }; return;
    case "off": if (i <= 1) return; if (f) $2 = f.v; else return { v: $2 }; return; } };
$0 = m === undefined ? R.missing(d, "holidays", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); last = $1 = v }
i = 1;
{ let v, X; v = $0; X = { p: ["holidays"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("each") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("each") } else v = R.next(v, K[3], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[4].c, s), K[5], s, false); X = null } else v = R.next(v, K[6], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("sort") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("sort") } else v = R.next(v, K[7], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[8].c, s), K[9], s, false); X = null } else v = R.next(v, K[10], s, X, false);
if (v?.t) v = R.force(v); last = $2 = v }
i = 2;
{ let v, X; v = R.make(K[12].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"ontario [from, to]: the calendar with Ontario's statutory holidays in those years. Example: ontario [2026, 2026] add [\\\"2026-12-24\\\", 1] gives 2026-12-29\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "ontario [from, to]: the calendar with Ontario's statutory holidays in those years. Example: ontario [2026, 2026] add [\"2026-12-24\", 1] gives 2026-12-29"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"An activity is commenced when a start has been recorded or legacy reported progress is positive. Example: started-of [pct : 0, actual-start : \\\"2027-04-19\\\"] gives true\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "An activity is commenced when a start has been recorded or legacy reported progress is positive. Example: started-of [pct : 0, actual-start : \"2027-04-19\"] gives true"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Explicit activity type distinguishes a one-day task with no crew from a milestone; legacy rows retain old convention. Example: milestone-of [activity-type : \\\"Task\\\", start : \\\"2027-04-19\\\", finish : \\\"2027-04-19\\\"] gives false\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Explicit activity type distinguishes a one-day task with no crew from a milestone; legacy rows retain old convention. Example: milestone-of [activity-type : \"Task\", start : \"2027-04-19\", finish : \"2027-04-19\"] gives false"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Only a reported start on begun work replaces planned start in CPM; old project rows without actuals keep their original dates. Example: actual-start-of [pct : 20, start : \\\"2027-04-19\\\", actual-start : \\\"2027-04-20\\\"] gives 2027-04-20\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Only a reported start on begun work replaces planned start in CPM; old project rows without actuals keep their original dates. Example: actual-start-of [pct : 20, start : \"2027-04-19\", actual-start : \"2027-04-20\"] gives 2027-04-20"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Completed work with explicit actual dates uses those dates. Otherwise keep the planned duration and existing progress rule. Example: actual-days-of [pct : 100, length : 5, actual-start : \\\"2027-04-19\\\", actual-finish : \\\"2027-04-21\\\"] gives 3\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Completed work with explicit actual dates uses those dates. Otherwise keep the planned duration and existing progress rule. Example: actual-days-of [pct : 100, length : 5, actual-start : \"2027-04-19\", actual-finish : \"2027-04-21\"] gives 3"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"levels-pass [waits, levels]: one pass toward each activity's level (1 more than the highest of those it waits for; 0 for one that waits for none): waits gives, for each, the places of those it waits for (p); one placed before it is read from this pass, the rest from levels. network repeats it until nothing changes, which takes one pass when activities come mostly in order. Example: levels-pass [[[p : [2]], [p : []], [p : [1]]], [0, 0, 0]] gives [1, 0, 2]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "levels-pass [waits, levels]: one pass toward each activity's level (1 more than the highest of those it waits for; 0 for one that waits for none): waits gives, for each, the places of those it waits for (p); one placed before it is read from this pass, the rest from levels. network repeats it until nothing changes, which takes one pass when activities come mostly in order. Example: levels-pass [[[p : [2]], [p : []], [p : [1]]], [0, 0, 0]] gives [1, 0, 2]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"network [activities, calendar, today]: a schedule's activities as numbers, each after what it waits for. An activity: id, start (its planned start, a date), days (working days; 0 a milestone) and, if wanted, low and high (its fastest and slowest, in working days; as 1.0 assumes when not given: 0.9 and 1.4 times days, rounded, 1 at least), curve (\\\"pert\\\"; else triangular), done (a percent), held-until (a date: an open item holding it clears that day, so if not started it starts the working day after, as 1.0's engine gates it), after (the ids it starts after the finish of), with (the ids it starts with) and finish-after (FF), finish-with (SF), not-before and finish-by (working dates), and lag (working days, by id: [b : 2]). A completed activity stays at its reported dates when available. Started work runs on from today, explicit remaining-days replacing the progress-derived duration when supplied. When retained is true, remaining work waits for incoming logic and held dates; SS/SF from the retained activity read its historical actual start instead of its resumption; the rest start no sooner than planned and today. Example: network [[[id : \\\"b\\\", start : \\\"2026-12-07\\\", days : 2, after : [\\\"a\\\"]], [id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3]], weekdays, \\\"2026-12-07\\\"] ids gives [\\\"a\\\", \\\"b\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "network [activities, calendar, today]: a schedule's activities as numbers, each after what it waits for. An activity: id, start (its planned start, a date), days (working days; 0 a milestone) and, if wanted, low and high (its fastest and slowest, in working days; as 1.0 assumes when not given: 0.9 and 1.4 times days, rounded, 1 at least), curve (\"pert\"; else triangular), done (a percent), held-until (a date: an open item holding it clears that day, so if not started it starts the working day after, as 1.0's engine gates it), after (the ids it starts after the finish of), with (the ids it starts with) and finish-after (FF), finish-with (SF), not-before and finish-by (working dates), and lag (working days, by id: [b : 2]). A completed activity stays at its reported dates when available. Started work runs on from today, explicit remaining-days replacing the progress-derived duration when supplied. When retained is true, remaining work waits for incoming logic and held dates; SS/SF from the retained activity read its historical actual start instead of its resumption; the rest start no sooner than planned and today. Example: network [[[id : \"b\", start : \"2026-12-07\", days : 2, after : [\"a\"]], [id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"] ids gives [\"a\", \"b\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"length [activity, drawn, added]: the working days an activity of a network takes when its whole length comes out as drawn and risks that fire add days: what's left of it plus those days, rounded to whole days (1 at least, unless a milestone), after the days it has run already (as 1.0's engine). Example: length [[likely : 5, left : 0.5, begun : 2], 4.6, 3] gives 7\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "length [activity, drawn, added]: the working days an activity of a network takes when its whole length comes out as drawn and risks that fire add days: what's left of it plus those days, rounded to whole days (1 at least, unless a milestone), after the days it has run already (as 1.0's engine). Example: length [[likely : 5, left : 0.5, begun : 2], 4.6, 3] gives 7"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Relationship offset in working days, shared by forward, backward and Monte Carlo passes. Type 0 SS, 1 FS, 2 SF, 3 FF; finish events are inclusive, milestones have zero offset. Positive lag delays and negative lag leads. Example: relation-offset [5, 3, 3, 2] gives 4\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Relationship offset in working days, shared by forward, backward and Monte Carlo passes. Type 0 SS, 1 FS, 2 SF, 3 FF; finish events are inclusive, milestones have zero offset. Positive lag delays and negative lag leads. Example: relation-offset [5, 3, 3, 2] gives 4"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"early-starts [acts, days]: each activity's earliest start, a working-day number: no sooner than its start, nor than what it waits for allows (finish to start: the day after that one's finish, plus the lag; start to start: that one's start, plus the lag). acts as network gives them; days, each one's length. Example: early-starts [[[start : 1, pred : [], pred-fs : [], pred-lag : []], [start : 0, pred : [1], pred-fs : [1], pred-lag : [2]]], [3, 4]] gives [1, 6]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "early-starts [acts, days]: each activity's earliest start, a working-day number: no sooner than its start, nor than what it waits for allows (finish to start: the day after that one's finish, plus the lag; start to start: that one's start, plus the lag). acts as network gives them; days, each one's length. Example: early-starts [[[start : 1, pred : [], pred-fs : [], pred-lag : []], [start : 0, pred : [1], pred-fs : [1], pred-lag : [2]]], [3, 4]] gives [1, 6]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"finish-of [starts, days]: the last working day of any activity or the actual date of a zero-duration milestone. A milestone consumes no working time in the forward pass. Example: finish-of [[1, 6], [3, 4]] gives 9\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "finish-of [starts, days]: the last working day of any activity or the actual date of a zero-duration milestone. A milestone consumes no working time in the forward pass. Example: finish-of [[1, 6], [3, 4]] gives 9"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"late-starts [acts, days, finish]: each activity's latest start that doesn't move the finish, worked back from the last. Example: late-starts [[[succ : [2], succ-fs : [1], succ-lag : [2]], [succ : [], succ-fs : [], succ-lag : []]], [3, 4], 9] gives [1, 6]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "late-starts [acts, days, finish]: each activity's latest start that doesn't move the finish, worked back from the last. Example: late-starts [[[succ : [2], succ-fs : [1], succ-lag : [2]], [succ : [], succ-fs : [], succ-lag : []]], [3, 4], 9] gives [1, 6]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Normalize old numeric fixtures once before a run; real networks already carry the numeric deadline. Example: with-deadlines [[start : 0]] 1 deadline gives 1000000000\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Normalize old numeric fixtures once before a run; real networks already carry the numeric deadline. Example: with-deadlines [[start : 0]] 1 deadline gives 1000000000"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Numeric backward pass, with a deadline on every activity. Example: late-starts-core [[[deadline : 5, succ : [], succ-fs : [], succ-lag : []]], [3], 9] gives [3]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Numeric backward pass, with a deadline on every activity. Example: late-starts-core [[[deadline : 5, succ : [], succ-fs : [], succ-lag : []]], [3], 9] gives [3]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"schedule network: the critical path: each activity's early and late start and finish (dates), its float (the working days it can slip without moving the finish) and whether it's critical (no float), with the finish; as working-day numbers too, for drawing (at, an activity's early start, and days, its length; end, the finish; today). Example: schedule (network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3], [id : \\\"b\\\", start : \\\"2026-12-07\\\", days : 2, after : [\\\"a\\\"]], [id : \\\"c\\\", start : \\\"2026-12-07\\\", days : 1, after : [\\\"a\\\"]]], weekdays, \\\"2026-12-07\\\"]) activities 3 float gives 1\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "schedule network: the critical path: each activity's early and late start and finish (dates), its float (the working days it can slip without moving the finish) and whether it's critical (no float), with the finish; as working-day numbers too, for drawing (at, an activity's early start, and days, its length; end, the finish; today). Example: schedule (network [[[id : \"a\", start : \"2026-12-07\", days : 3], [id : \"b\", start : \"2026-12-07\", days : 2, after : [\"a\"]], [id : \"c\", start : \"2026-12-07\", days : 1, after : [\"a\"]]], weekdays, \"2026-12-07\"]) activities 3 float gives 1"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"triangular [low, likely, high, u]: the length at u (0 to 1) along the triangle from low to high, highest at likely: its cumulative turned round, as 1.0's engine draws. Example: triangular [2, 4, 8, 0.5] * 1000 floor gives 4535\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "triangular [low, likely, high, u]: the length at u (0 to 1) along the triangle from low to high, highest at likely: its cumulative turned round, as 1.0's engine draws. Example: triangular [2, 4, 8, 0.5] * 1000 floor gives 4535"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"pert-table [low, likely, high]: PERT's curve (a beta, weighted four to one toward likely) as its cumulative turned round, at 101 evenly spaced points from low to high, for from-table: worked out once, so a draw is two numbers and the straight line between them. Example: pert-table [2, 4, 8] 51 * 1000 floor gives 4254\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "pert-table [low, likely, high]: PERT's curve (a beta, weighted four to one toward likely) as its cumulative turned round, at 101 evenly spaced points from low to high, for from-table: worked out once, so a draw is two numbers and the straight line between them. Example: pert-table [2, 4, 8] 51 * 1000 floor gives 4254"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"from-table [table, u]: the value at u (0 to 1) in a table of evenly spaced points, on the straight line between the two around it. Example: from-table [[2, 4, 8], 0.75] gives 6\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "from-table [table, u]: the value at u (0 to 1) in a table of evenly spaced points, on the straight line between the two around it. Example: from-table [[2, 4, 8], 0.75] gives 6"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"curve [activity, u]: an activity's whole length at u (0 to 1): from its PERT table when it has one, else triangular from low, likely and high. Example: curve [[low : 2, likely : 4, high : 8, shape : []], 0.5] * 1000 floor gives 4535\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "curve [activity, u]: an activity's whole length at u (0 to 1): from its PERT table when it has one, else triangular from low, likely and high. Example: curve [[low : 2, likely : 4, high : 8, shape : []], 0.5] * 1000 floor gives 4535"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"draws seed: the library's own draws, a cell [run k | …] giving a number between 0 and 1 for each run and each activity, the same every time for the same seed (rounds of squaring modulo the prime 67,108,859: plain arithmetic, so the numbers strategy wasm can run it). 1.0's engine hashes with bit operations, which Sprout has none of; to match its numbers, hand monte-carlo a cell that gives them. Example: draws 7 [3, 2] * 1000 floor gives 243\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "draws seed: the library's own draws, a cell [run k | …] giving a number between 0 and 1 for each run and each activity, the same every time for the same seed (rounds of squaring modulo the prime 67,108,859: plain arithmetic, so the numbers strategy wasm can run it). 1.0's engine hashes with bit operations, which Sprout has none of; to match its numbers, hand monte-carlo a cell that gives them. Example: draws 7 [3, 2] * 1000 floor gives 243"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Uncertain numbers from shapes (ring 2's gene uncertain gives them their words): tri, pert, ± and normal each give a number that carries sample-count samples, drawn from its curve with the library's own draws (draws seed, at the number's own stream). It keeps where it came from (curve, numbers), its stream and its seed; named and seeded (the gene drawn) give it drawn again. The seed is the page's own unless seeded says: page-seed, which the host gives each page (2026 when it gives none), so a page gives the same answer every run and a what-if rolls the same dice as the real one.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Uncertain numbers from shapes (ring 2's gene uncertain gives them their words): tri, pert, ± and normal each give a number that carries sample-count samples, drawn from its curve with the library's own draws (draws seed, at the number's own stream). It keeps where it came from (curve, numbers), its stream and its seed; named and seeded (the gene drawn) give it drawn again. The seed is the page's own unless seeded says: page-seed, which the host gives each page (2026 when it gives none), so a page gives the same answer every run and a what-if rolls the same dice as the real one."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"stream-of name: the number that keeps a name's draws its own (its letters hashed; capitals as small letters), so adding an input never changes another's draws. Example: [stream-of \\\"pour\\\", stream-of \\\"Pour\\\" = (stream-of \\\"pour\\\")] gives [16191597, true]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "stream-of name: the number that keeps a name's draws its own (its letters hashed; capitals as small letters), so adding an input never changes another's draws. Example: [stream-of \"pour\", stream-of \"Pour\" = (stream-of \"pour\")] gives [16191597, true]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"shaped [curve, numbers, seed, stream]: an uncertain number drawn from a curve (\\\"tri\\\", \\\"pert\\\", \\\"normal\\\"); without a seed, the page's (page-seed); without a stream, its curve and numbers hashed, so two written the same are the same samples until each is given a name (named). Example: (shaped [\\\"tri\\\", [8, 10, 16]]) seed gives 2026\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "shaped [curve, numbers, seed, stream]: an uncertain number drawn from a curve (\"tri\", \"pert\", \"normal\"); without a seed, the page's (page-seed); without a stream, its curve and numbers hashed, so two written the same are the same samples until each is given a name (named). Example: (shaped [\"tri\", [8, 10, 16]]) seed gives 2026"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"shape-samples [curve, numbers, seed, stream]: the samples of a curve: for each of sample-count runs, the curve's value at draws seed [run, stream]. A curve of no width is its likely value every time. Example: shape-samples [\\\"tri\\\", [8, 10, 16], 2026, 5] count gives 500\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "shape-samples [curve, numbers, seed, stream]: the samples of a curve: for each of sample-count runs, the curve's value at draws seed [run, stream]. A curve of no width is its likely value every time. Example: shape-samples [\"tri\", [8, 10, 16], 2026, 5] count gives 500"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"triangle-samples [[low, likely, high], n, draw, stream]: n samples of the triangle, sample r at draw [r, stream] (numbers in, numbers out, so the numbers strategy wasm runs it). Example: triangle-samples [[2, 4, 8], 2, [r k | r / 4], 1] each [x | x * 1000 floor] gives [3732, 4535]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "triangle-samples [[low, likely, high], n, draw, stream]: n samples of the triangle, sample r at draw [r, stream] (numbers in, numbers out, so the numbers strategy wasm runs it). Example: triangle-samples [[2, 4, 8], 2, [r k | r / 4], 1] each [x | x * 1000 floor] gives [3732, 4535]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"table-samples [table, n, draw, stream]: n samples read from a curve's table (pert-table's), sample r at draw [r, stream]. Example: table-samples [[2, 4, 8], 2, [r k | r / 4], 1] gives [3, 4]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "table-samples [table, n, draw, stream]: n samples read from a curve's table (pert-table's), sample r at draw [r, stream]. Example: table-samples [[2, 4, 8], 2, [r k | r / 4], 1] gives [3, 4]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"three-guesses [low, likely, high, word]: the three guesses, or an error when they aren't in order. Example: three-guesses [8, 10, 16, \\\"tri\\\"] gives [8, 10, 16]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "three-guesses [low, likely, high, word]: the three guesses, or an error when they aren't in order. Example: three-guesses [8, 10, 16, \"tri\"] gives [8, 10, 16]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"tri [low, likely, high]: an uncertain number from three guesses, a triangle highest at likely (as the schedule draws an activity's days). Example: [tri [8, 10, 16] p50 * 1000 floor, tri [8, 10, 16] odds-under 12] gives [11169, 0.644]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "tri [low, likely, high]: an uncertain number from three guesses, a triangle highest at likely (as the schedule draws an activity's days). Example: [tri [8, 10, 16] p50 * 1000 floor, tri [8, 10, 16] odds-under 12] gives [11169, 0.644]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"pert [low, likely, high]: as tri, on PERT's curve (weighted four to one toward likely, so its tails are thinner). Example: pert [8, 10, 16] odds-under 12 gives 0.836\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "pert [low, likely, high]: as tri, on PERT's curve (weighted four to one toward likely, so its tails are thinner). Example: pert [8, 10, 16] odds-under 12 gives 0.836"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"normal-at u: how many standard deviations from the mean a normal curve is at u (0 to 1, neither end): its cumulative turned round (after Peter Acklam's rational approximation, free to use; good to nine digits). Example: [normal-at 0.5, normal-at 0.975 * 1000 floor] gives [0, 1959]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "normal-at u: how many standard deviations from the mean a normal curve is at u (0 to 1, neither end): its cumulative turned round (after Peter Acklam's rational approximation, free to use; good to nine digits). Example: [normal-at 0.5, normal-at 0.975 * 1000 floor] gives [0, 1959]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"normal [mean, sd]: an uncertain number on the bell curve, sd its standard deviation (0 or more): two thirds of it within one sd of the mean, and no end either side, so it can go below 0. Example: normal [100, 15] p50 + 0.5 floor gives 101\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "normal [mean, sd]: an uncertain number on the bell curve, sd its standard deviation (0 or more): two thirds of it within one sd of the mean, and no end either side, so it can go below 0. Example: normal [100, 15] p50 + 0.5 floor gives 101"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"risk-chance likelihood: a risk's likelihood (1 to 5, as CORE's risks give it) as its chance in a run: the middle of each fifth (1.0's forecast). Example: risk-chance 3 gives 0.5\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "risk-chance likelihood: a risk's likelihood (1 to 5, as CORE's risks give it) as its chance in a run: the middle of each fifth (1.0's forecast). Example: risk-chance 3 gives 0.5"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"hedge [network, risks, cost]: the network with what may go wrong and what time costs (Hedge, decision 65). risks: each [id, chance (0 to 1), days, cost, on (an activity's id, or \\\"\\\" for the finish itself)], taken in order of id as 1.0's engine takes them, so risk j is drawn at draw [run, activities + j] (one on an activity done adds nothing, as in 1.0); the network keeps them as numbers only, four a risk (chance, days, cost, and on: the activity's place, 0 for the finish), so the numbers strategy wasm runs the runs; cost: [base (the budget or its forecast), per-day (what a working day later costs), planned (the finish planned, a date)]. Example: hedge [network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3]], weekdays, \\\"2026-12-07\\\"], [[id : \\\"r\\\", chance : 0.5, days : 2, cost : 100, on : \\\"a\\\"]], [base : 0, per-day : 0, planned : \\\"2026-12-09\\\"]] risks gives [0.5, 2, 100, 1]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "hedge [network, risks, cost]: the network with what may go wrong and what time costs (Hedge, decision 65). risks: each [id, chance (0 to 1), days, cost, on (an activity's id, or \"\" for the finish itself)], taken in order of id as 1.0's engine takes them, so risk j is drawn at draw [run, activities + j] (one on an activity done adds nothing, as in 1.0); the network keeps them as numbers only, four a risk (chance, days, cost, and on: the activity's place, 0 for the finish), so the numbers strategy wasm runs the runs; cost: [base (the budget or its forecast), per-day (what a working day later costs), planned (the finish planned, a date)]. Example: hedge [network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], [[id : \"r\", chance : 0.5, days : 2, cost : 100, on : \"a\"]], [base : 0, per-day : 0, planned : \"2026-12-09\"]] risks gives [0.5, 2, 100, 1]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"fired [risks, n, run, draw]: the days each risk adds in that run (risks as hedge keeps them, four numbers a risk): its days when its draw (draw [run, n + j], n the network's activities) comes under its chance, else 0. Example: fired [[0.5, 3, 0, 1, 0.1, 9, 0, 0], 1, 1, [r k | 0.3]] gives [3, 0]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "fired [risks, n, run, draw]: the days each risk adds in that run (risks as hedge keeps them, four numbers a risk): its days when its draw (draw [run, n + j], n the network's activities) comes under its chance, else 0. Example: fired [[0.5, 3, 0, 1, 0.1, 9, 0, 0], 1, 1, [r k | 0.3]] gives [3, 0]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"run-lengths [acts, risks, run, draw]: each activity's working days in that run, its curve at its draw with the days of its risks that fire; and one more at the end: the days of the risks on the finish itself that fire. Example: run-lengths [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [1]]], [0.5, 3, 0, 1, 0.5, 2, 0, 0], 1, [r k | 0.25]] gives [7, 2]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "run-lengths [acts, risks, run, draw]: each activity's working days in that run, its curve at its draw with the days of its risks that fire; and one more at the end: the days of the risks on the finish itself that fire. Example: run-lengths [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [1]]], [0.5, 3, 0, 1, 0.5, 2, 0, 0], 1, [r k | 0.25]] gives [7, 2]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"monte-carlo [acts, risks, runs, draw]: the finish (a working-day number) of each of so many runs, each activity's length drawn from its curve at draw [run, activity] with its risks that fire (run-lengths), then the forward pass, then the days of risks on the finish itself. Example: monte-carlo [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : []]], [], 2, [r k | r / 4]] gives [3, 4]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "monte-carlo [acts, risks, runs, draw]: the finish (a working-day number) of each of so many runs, each activity's length drawn from its curve at draw [run, activity] with its risks that fire (run-lengths), then the forward pass, then the days of risks on the finish itself. Example: monte-carlo [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : []]], [], 2, [r k | r / 4]] gives [3, 4]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"risk-costs [risks, n, runs, draw]: in each run, what the risks that fire cost (the same draws as monte-carlo). Example: risk-costs [[0.5, 3, 100, 0], 1, 2, [r k | r / 4]] gives [100, 0]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "risk-costs [risks, n, runs, draw]: in each run, what the risks that fire cost (the same draws as monte-carlo). Example: risk-costs [[0.5, 3, 100, 0], 1, 2, [r k | r / 4]] gives [100, 0]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"activity-odds [acts, risks, runs, draw]: how each activity fares in the runs (the same draws as monte-carlo), as counts in one cell of numbers, 65 for each activity: the runs it was critical in (no float, against the finish before the days of risks on the finish itself: 1.0 counts those days as everyone's float, so the last activity seldom looked critical), then how many finished 16 or more working days before its early finish in the plan without draws, 15 before, … on it, … 47 or more after (1.0's engine's finish spread). Example: activity-odds [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [], 2, [r k | r / 4]] keep [x | x > 0] gives [2, 1, 1]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "activity-odds [acts, risks, runs, draw]: how each activity fares in the runs (the same draws as monte-carlo), as counts in one cell of numbers, 65 for each activity: the runs it was critical in (no float, against the finish before the days of risks on the finish itself: 1.0 counts those days as everyone's float, so the last activity seldom looked critical), then how many finished 16 or more working days before its early finish in the plan without draws, 15 before, … on it, … 47 or more after (1.0's engine's finish spread). Example: activity-odds [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [], 2, [r k | r / 4]] keep [x | x > 0] gives [2, 1, 1]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Fused numeric run over normalized deadline-bearing activities: same counts as activity-odds. Example: activity-odds-core [[[start : 0, deadline : 1000000000, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [], 2, [r k | r / 4]] keep [x | x > 0] gives [2, 1, 1]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Fused numeric run over normalized deadline-bearing activities: same counts as activity-odds. Example: activity-odds-core [[[start : 0, deadline : 1000000000, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [], 2, [r k | r / 4]] keep [x | x > 0] gives [2, 1, 1]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"odds-of [counts, acts, calendar]: what activity-odds counted, said: for each activity, how often it was critical (0 to 1) and the dates by which half and four in five of the runs finished it. Example: odds-of [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] .. (47 times [i | 0]), [[start : 0, likely : 1, left : 1, begun : 0, pred : [], pred-fs : [], pred-lag : []]], weekdays] 1 p50 gives 1969-12-29\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "odds-of [counts, acts, calendar]: what activity-odds counted, said: for each activity, how often it was critical (0 to 1) and the dates by which half and four in five of the runs finished it. Example: odds-of [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] .. (47 times [i | 0]), [[start : 0, likely : 1, left : 1, begun : 0, pred : [], pred-fs : [], pred-lag : []]], weekdays] 1 p50 gives 1969-12-29"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"forecast-said [calendar, finishes, costs]: what runs say: the P10, P50, P80 and P90 finish (one in ten, half, four in five and nine in ten of the runs finish by them; finishes are working-day numbers), the same for the cost to the dollar, how sure each P80 is (band: plus or minus, the 95% interval's half width, 1.0's), and the runs. Example: forecast-said [weekdays, [1, 2, 3, 4], [10, 20, 30, 40]] cost p80 gives 40\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "forecast-said [calendar, finishes, costs]: what runs say: the P10, P50, P80 and P90 finish (one in ten, half, four in five and nine in ten of the runs finish by them; finishes are working-day numbers), the same for the cost to the dollar, how sure each P80 is (band: plus or minus, the 95% interval's half width, 1.0's), and the runs. Example: forecast-said [weekdays, [1, 2, 3, 4], [10, 20, 30, 40]] cost p80 gives 40"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"forecast [network, runs, draw]: when it finishes and what it costs, run after run (the network as hedge gives it, or as network does: no risks, no cost): forecast-said's P10 to P90 of both, with each run's finish (finishes) and cost (costs). Example: forecast [network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3]], weekdays, \\\"2026-12-07\\\"], 10, draws 1] p80 gives 2026-12-10\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "forecast [network, runs, draw]: when it finishes and what it costs, run after run (the network as hedge gives it, or as network does: no risks, no cost): forecast-said's P10 to P90 of both, with each run's finish (finishes) and cost (costs). Example: forecast [network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], 10, draws 1] p80 gives 2026-12-10"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"What goes into the runs (Hedge): CORE's own records turned into hedge's risks and network's held-until, by 1.0's rules (workspace/forecast.js, workspace/schedule.js and procedure-07, Log every constraint). Weather isn't in yet: 1.0 draws its thirty years with bit operations.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "What goes into the runs (Hedge): CORE's own records turned into hedge's risks and network's held-until, by 1.0's rules (workspace/forecast.js, workspace/schedule.js and procedure-07, Log every constraint). Weather isn't in yet: 1.0 draws its thirty years with bit operations."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"bears-on [record, activities]: the activities a record bears on (one step: the activities it names, those in a work package it names or is, by its links, from, wbs, cwp and pwp; holds-through goes on through a component or a requirement), earliest start first. Example: bears-on [[id : \\\"rfi-1\\\", links : \\\"a, w\\\"], [[id : \\\"a\\\", start : \\\"2027-04-20\\\", wbs : \\\"\\\"], [id : \\\"b\\\", start : \\\"2027-04-19\\\", wbs : \\\"w\\\"], [id : \\\"c\\\", start : \\\"2027-04-18\\\", wbs : \\\"\\\"]]] each [a | a id] gives [\\\"b\\\", \\\"a\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "bears-on [record, activities]: the activities a record bears on (one step: the activities it names, those in a work package it names or is, by its links, from, wbs, cwp and pwp; holds-through goes on through a component or a requirement), earliest start first. Example: bears-on [[id : \"rfi-1\", links : \"a, w\"], [[id : \"a\", start : \"2027-04-20\", wbs : \"\"], [id : \"b\", start : \"2027-04-19\", wbs : \"w\"], [id : \"c\", start : \"2027-04-18\", wbs : \"\"]]] each [a | a id] gives [\"b\", \"a\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"holds-work [kind, record]: whether an open record of that kind holds the work it bears on, as procedure-07 (Log every constraint) says: an RFI open or in draft, a submittal not approved, a permit not issued, materials ordered and not all here or on hold, late or not ordered, a design package not issued for construction or tender, a requirement not met (not a need), an issue open, a commitment on hold, late, in tender or pending, an installation work package constrained. Example: [holds-work [\\\"rfis\\\", [status : \\\"Open\\\"]], holds-work [\\\"submittals\\\", [status : \\\"Approved\\\"]]] gives [true, false]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "holds-work [kind, record]: whether an open record of that kind holds the work it bears on, as procedure-07 (Log every constraint) says: an RFI open or in draft, a submittal not approved, a permit not issued, materials ordered and not all here or on hold, late or not ordered, a design package not issued for construction or tender, a requirement not met (not a need), an issue open, a commitment on hold, late, in tender or pending, an installation work package constrained. Example: [holds-work [\"rfis\", [status : \"Open\"]], holds-work [\"submittals\", [status : \"Approved\"]]] gives [true, false]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"needed-by [kind, record]: the day an open item clears in the runs: its own Expected to clear, else the day it's needed by for its kind (1.0's forecast: an RFI's or a submittal's or an issue's due, materials' need, a design package's forecast, a permit's expected); \\\"\\\" when it has neither (a dark item: no date is invented for it). Example: needed-by [\\\"inventory\\\", [need : \\\"2027-04-26\\\", expected : \\\"\\\"]] gives 2027-04-26\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "needed-by [kind, record]: the day an open item clears in the runs: its own Expected to clear, else the day it's needed by for its kind (1.0's forecast: an RFI's or a submittal's or an issue's due, materials' need, a design package's forecast, a permit's expected); \"\" when it has neither (a dark item: no date is invented for it). Example: needed-by [\"inventory\", [need : \"2027-04-26\", expected : \"\"]] gives 2027-04-26"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"holds-through [record, activities, kinds]: the activities a record holds and through what, following the links the records carry one step: those it bears on itself (bears-on), then those that build a component it names (the component's activity), then those that build a component of a requirement it names; kinds is [components : records, requirements : records] (either may be missing). Each [id, by (the ids it goes through; none when it names the activity or its work package itself)], earliest start first, each activity once, by the first way found. Example: holds-through [[id : \\\"rfi-1\\\", links : \\\"component-stair\\\"], [[id : \\\"a\\\", start : \\\"2027-04-20\\\", wbs : \\\"\\\"]], [components : [[id : \\\"component-stair\\\", activity : \\\"a\\\"]]]] 1 by gives [\\\"component-stair\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "holds-through [record, activities, kinds]: the activities a record holds and through what, following the links the records carry one step: those it bears on itself (bears-on), then those that build a component it names (the component's activity), then those that build a component of a requirement it names; kinds is [components : records, requirements : records] (either may be missing). Each [id, by (the ids it goes through; none when it names the activity or its work package itself)], earliest start first, each activity once, by the first way found. Example: holds-through [[id : \"rfi-1\", links : \"component-stair\"], [[id : \"a\", start : \"2027-04-20\", wbs : \"\"]], [components : [[id : \"component-stair\", activity : \"a\"]]]] 1 by gives [\"component-stair\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"The open-item join indexes component and requirement IDs once. It chooses only cited rows, in original row order, so the first reason and every hold stay identical to holds-through. Example: holds-through-indexed [[id : \\\"rfi-1\\\", links : \\\"component-stair\\\"], [[id : \\\"a\\\", start : \\\"2027-04-20\\\", wbs : \\\"\\\"]], [[id : \\\"component-stair\\\", activity : \\\"a\\\"]], [], [component-stair : 1], []] 1 by gives [\\\"component-stair\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "The open-item join indexes component and requirement IDs once. It chooses only cited rows, in original row order, so the first reason and every hold stay identical to holds-through. Example: holds-through-indexed [[id : \"rfi-1\", links : \"component-stair\"], [[id : \"a\", start : \"2027-04-20\", wbs : \"\"]], [[id : \"component-stair\", activity : \"a\"]], [], [component-stair : 1], []] 1 by gives [\"component-stair\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"open-items [kinds, activities]: the open items holding these activities, whatever their kind: kinds is [kind : records, …] (with components, when given, an item is found through a component too: holds-through); each item [id, kind, date (needed-by), holds (the ids of the activities not done it holds), by (for each of those, the ids it holds it through)], by id. Example: open-items [[rfis : [[id : \\\"rfi-1\\\", status : \\\"Open\\\", due : \\\"2027-04-22\\\", links : \\\"a\\\"]]], [[id : \\\"a\\\", start : \\\"2027-04-20\\\", pct : 0, wbs : \\\"\\\"]]] 1 holds gives [\\\"a\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "open-items [kinds, activities]: the open items holding these activities, whatever their kind: kinds is [kind : records, …] (with components, when given, an item is found through a component too: holds-through); each item [id, kind, date (needed-by), holds (the ids of the activities not done it holds), by (for each of those, the ids it holds it through)], by id. Example: open-items [[rfis : [[id : \"rfi-1\", status : \"Open\", due : \"2027-04-22\", links : \"a\"]]], [[id : \"a\", start : \"2027-04-20\", pct : 0, wbs : \"\"]]] 1 holds gives [\"a\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"risks-in [risks, activities]: CORE's risks as hedge takes them (1.0's forecast): those not closed with days or cost, each with its chance (risk-chance of its likelihood p) on the first activity not done it bears on, or on the finish itself (\\\"\\\"). Example: risks-in [[[id : \\\"risk-1\\\", p : 3, days : 2, cost : 500, status : \\\"Open\\\", links : \\\"a\\\"]], [[id : \\\"a\\\", start : \\\"2027-04-20\\\", pct : 0, wbs : \\\"\\\"]]] 1 on gives a\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "risks-in [risks, activities]: CORE's risks as hedge takes them (1.0's forecast): those not closed with days or cost, each with its chance (risk-chance of its likelihood p) on the first activity not done it bears on, or on the finish itself (\"\"). Example: risks-in [[[id : \"risk-1\", p : 3, days : 2, cost : 500, status : \"Open\", links : \"a\"]], [[id : \"a\", start : \"2027-04-20\", pct : 0, wbs : \"\"]]] 1 on gives a"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"the kinds of record that can hold work (procedure-07's), each read with \\\"rfis\\\" records for open-items. Example: holding-kinds 1 gives rfis\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "the kinds of record that can hold work (procedure-07's), each read with \"rfis\" records for open-items. Example: holding-kinds 1 gives rfis"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"cost-basis [project, activities]: what the forecast's cost rests on (1.0's forecast): base, the project's forecast (or its budget); per-day, what a working day later costs: the likely of its delay's parts that count when someone gave them (time-related costs always, liquidated damages and lost revenue when switched on), else its indirect rate, else worked out by rule: of base, 9% (general conditions) or 65% for temporary facilities serving another project (it has a host), spread over its working days from its start to its finish, to the nearest $10, $10 at least; planned, the latest finish of its activities; day, per-day as a range [low, likely, high]: those parts' own, added up, when someone gave them, else the one figure three times. Example: cost-basis [[budget : 100000, start : \\\"2027-04-05\\\", finish : \\\"2027-04-30\\\", host : \\\"\\\"], [[finish : \\\"2027-04-30\\\"]]] per-day gives 450\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "cost-basis [project, activities]: what the forecast's cost rests on (1.0's forecast): base, the project's forecast (or its budget); per-day, what a working day later costs: the likely of its delay's parts that count when someone gave them (time-related costs always, liquidated damages and lost revenue when switched on), else its indirect rate, else worked out by rule: of base, 9% (general conditions) or 65% for temporary facilities serving another project (it has a host), spread over its working days from its start to its finish, to the nearest $10, $10 at least; planned, the latest finish of its activities; day, per-day as a range [low, likely, high]: those parts' own, added up, when someone gave them, else the one figure three times. Example: cost-basis [[budget : 100000, start : \"2027-04-05\", finish : \"2027-04-30\", host : \"\"], [[finish : \"2027-04-30\"]]] per-day gives 450"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"What waiting costs (the cost of not acting; the owner, 12DEC2026), one definition for PATH, the project home, TODAY and the monthly report. An open item holding work costs nothing a day while the work it holds has float; once that is used up, each working day of waiting moves the finish a day, and costs what a day of delay costs. So for each item: free until a day (the last day it can clear without moving the finish, on the plan with no open item holding anything: an item clearing on a day lets what it holds start the working day after), then so much a day. Today's figure counts only the items past that day, and counts a day once however many of them wait: the finish moves one day a day. The range comes from the runs: each run draws what a day costs (cost-basis's day) and has its own float (the lengths drawn, the risks that fire).\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "What waiting costs (the cost of not acting; the owner, 12DEC2026), one definition for PATH, the project home, TODAY and the monthly report. An open item holding work costs nothing a day while the work it holds has float; once that is used up, each working day of waiting moves the finish a day, and costs what a day of delay costs. So for each item: free until a day (the last day it can clear without moving the finish, on the plan with no open item holding anything: an item clearing on a day lets what it holds start the working day after), then so much a day. Today's figure counts only the items past that day, and counts a day once however many of them wait: the finish moves one day a day. The range comes from the runs: each run draws what a day costs (cost-basis's day) and has its own float (the lengths drawn, the risks that fire)."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"float-ends [acts, days, held]: for each open item (held: each [p : the places of the activities not begun it holds]), the last working day it can clear without moving the finish: the day before the earliest late start of those; the finish itself for one holding none. acts as network gives them; days, each one's length. Example: float-ends [[[start : 0, pred : [], pred-fs : [], pred-lag : [], succ : [2], succ-fs : [1], succ-lag : [0]], [start : 0, pred : [1], pred-fs : [1], pred-lag : [0], succ : [], succ-fs : [], succ-lag : []], [start : 0, pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [3, 4, 2], [[p : [2]], [p : [3]], [p : []]]] gives [2, 4, 6]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "float-ends [acts, days, held]: for each open item (held: each [p : the places of the activities not begun it holds]), the last working day it can clear without moving the finish: the day before the earliest late start of those; the finish itself for one holding none. acts as network gives them; days, each one's length. Example: float-ends [[[start : 0, pred : [], pred-fs : [], pred-lag : [], succ : [2], succ-fs : [1], succ-lag : [0]], [start : 0, pred : [1], pred-fs : [1], pred-lag : [0], succ : [], succ-fs : [], succ-lag : []], [start : 0, pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [3, 4, 2], [[p : [2]], [p : [3]], [p : []]]] gives [2, 4, 6]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Numeric hold-release slack using normalized deadlines. Example: float-ends-core [[[start : 0, deadline : 5, pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [3], [[p : [1]]]] gives [-1]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Numeric hold-release slack using normalized deadlines. Example: float-ends-core [[[start : 0, deadline : 5, pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [3], [[p : [1]]]] gives [-1]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"held-places [network, items]: for each open item, the places in the network of the activities it holds that have not begun (one begun is no longer waiting for it), as [p : places]. Example: held-places [network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3, done : 20], [id : \\\"b\\\", start : \\\"2026-12-07\\\", days : 2]], weekdays, \\\"2026-12-07\\\"], [[holds : [\\\"a\\\", \\\"b\\\", \\\"x\\\"]]]] gives [[p : [2]]]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "held-places [network, items]: for each open item, the places in the network of the activities it holds that have not begun (one begun is no longer waiting for it), as [p : places]. Example: held-places [network [[[id : \"a\", start : \"2026-12-07\", days : 3, done : 20], [id : \"b\", start : \"2026-12-07\", days : 2]], weekdays, \"2026-12-07\"], [[holds : [\"a\", \"b\", \"x\"]]]] gives [[p : [2]]]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"wait-runs [acts, risks, held, day, runs, draw]: what the runs say about waiting, as numbers in one cell (so the numbers strategy wasm runs it, as it does monte-carlo), for each run one more than the items: what a day of delay costs in it (triangular over day, [low, likely, high], at a draw of its own, one past the activities' and the risks'), then each item's float-ends with the run's lengths (the same draws as monte-carlo). acts and risks: of the network with no open item holding anything. Example: (n : network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3]], weekdays, \\\"2026-12-07\\\"], wait-runs [n acts, n risks, [[p : [1]]], [650, 650, 650], 2, [r k | 0.5]] 1) gives 650\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "wait-runs [acts, risks, held, day, runs, draw]: what the runs say about waiting, as numbers in one cell (so the numbers strategy wasm runs it, as it does monte-carlo), for each run one more than the items: what a day of delay costs in it (triangular over day, [low, likely, high], at a draw of its own, one past the activities' and the risks'), then each item's float-ends with the run's lengths (the same draws as monte-carlo). acts and risks: of the network with no open item holding anything. Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], wait-runs [n acts, n risks, [[p : [1]]], [650, 650, 650], 2, [r k | 0.5]] 1) gives 650"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Fused numeric waiting-cost sample, using normalized deadlines. Example: (n : network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3]], weekdays, \\\"2026-12-07\\\"], wait-runs-core [n acts, n risks, [[p : [1]]], [650, 650, 650], 2, [r k | 0.5]] 1) gives 650\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Fused numeric waiting-cost sample, using normalized deadlines. Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], wait-runs-core [n acts, n risks, [[p : [1]]], [650, 650, 650], 2, [r k | 0.5]] 1) gives 650"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"wait-said [network, items, rows]: what waiting costs, from wait-runs' numbers (kept in it as rows, so more may be joined on and said again; a page that only shows it may drop them). day: what a day of delay costs, P50 and P80. items: each open item with free (the last day it can clear free, on the plan: every activity at its likely length), under-way (nothing it holds is still to begin), costing (today is past free) and p50 and p80, what waiting on it costs a day today (nothing unless costing; then, run by run, the day's cost where the run's float is used up too). today: the same for all of them at once, a day counted once. next: the earliest free day still to come (\\\"\\\" when none). Example: (n : network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3], [id : \\\"b\\\", start : \\\"2026-12-07\\\", days : 1]], weekdays, \\\"2026-12-08\\\"], its : [[id : \\\"rfi-1\\\", holds : [\\\"a\\\"]], [id : \\\"rfi-2\\\", holds : [\\\"b\\\"]]], w : wait-said [n, its, wait-runs [n acts, n risks, held-places [n, its], [400, 400, 400], 4, draws 1]], [w items each [i | [i free, i costing, i p80]], w today p80, w next]) gives [[[\\\"2026-12-07\\\", true, 400], [\\\"2026-12-09\\\", false, 0]], 400, \\\"2026-12-09\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "wait-said [network, items, rows]: what waiting costs, from wait-runs' numbers (kept in it as rows, so more may be joined on and said again; a page that only shows it may drop them). day: what a day of delay costs, P50 and P80. items: each open item with free (the last day it can clear free, on the plan: every activity at its likely length), under-way (nothing it holds is still to begin), costing (today is past free) and p50 and p80, what waiting on it costs a day today (nothing unless costing; then, run by run, the day's cost where the run's float is used up too). today: the same for all of them at once, a day counted once. next: the earliest free day still to come (\"\" when none). Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3], [id : \"b\", start : \"2026-12-07\", days : 1]], weekdays, \"2026-12-08\"], its : [[id : \"rfi-1\", holds : [\"a\"]], [id : \"rfi-2\", holds : [\"b\"]]], w : wait-said [n, its, wait-runs [n acts, n risks, held-places [n, its], [400, 400, 400], 4, draws 1]], [w items each [i | [i free, i costing, i p80]], w today p80, w next]) gives [[[\"2026-12-07\", true, 400], [\"2026-12-09\", false, 0]], 400, \"2026-12-09\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"cost-of-waiting [network, items, day, runs, draw]: what waiting on the open items costs (wait-said of wait-runs): network, the one with no open item holding anything (hedge's, so its risks fire); items as open-items gives them; day, what a day of delay costs as [low, likely, high]. Example: (n : network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3]], weekdays, \\\"2026-12-08\\\"], cost-of-waiting [n, [[id : \\\"rfi-1\\\", holds : [\\\"a\\\"]]], [300, 400, 600], 50, draws 1] today p80 > 400) gives true\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "cost-of-waiting [network, items, day, runs, draw]: what waiting on the open items costs (wait-said of wait-runs): network, the one with no open item holding anything (hedge's, so its risks fire); items as open-items gives them; day, what a day of delay costs as [low, likely, high]. Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-08\"], cost-of-waiting [n, [[id : \"rfi-1\", holds : [\"a\"]]], [300, 400, 600], 50, draws 1] today p80 > 400) gives true"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"money-range [p50, p80]: a forecast's range in dollars to the nearest $100, and one figure when both come to the same: never X to X. Example: [money-range [18170, 20260], money-range [18000, 18040]] gives [\\\"$18,200 to $20,300\\\", \\\"$18,000\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "money-range [p50, p80]: a forecast's range in dollars to the nearest $100, and one figure when both come to the same: never X to X. Example: [money-range [18170, 20260], money-range [18000, 18040]] gives [\"$18,200 to $20,300\", \"$18,000\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"wait-line [item, wait]: what waiting on one open item costs, in words (item, one of wait-said's; wait, the whole of it): free until its day, then what a day costs; past it, what a day costs now; no dollars when a day has no cost (several projects in view). Example: (n : network [[[id : \\\"a\\\", start : \\\"2026-12-07\\\", days : 3], [id : \\\"b\\\", start : \\\"2026-12-07\\\", days : 1]], weekdays, \\\"2026-12-08\\\"], w : cost-of-waiting [n, [[id : \\\"rfi-1\\\", holds : [\\\"a\\\"]], [id : \\\"rfi-2\\\", holds : [\\\"b\\\"]]], [400, 400, 400], 4, draws 1], w items each [i | wait-line [i, w]]) gives [\\\"its float ran out 07DEC2026: $400 a day now\\\", \\\"free until 09DEC2026, then $400 a day\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "wait-line [item, wait]: what waiting on one open item costs, in words (item, one of wait-said's; wait, the whole of it): free until its day, then what a day costs; past it, what a day costs now; no dollars when a day has no cost (several projects in view). Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3], [id : \"b\", start : \"2026-12-07\", days : 1]], weekdays, \"2026-12-08\"], w : cost-of-waiting [n, [[id : \"rfi-1\", holds : [\"a\"]], [id : \"rfi-2\", holds : [\"b\"]]], [400, 400, 400], 4, draws 1], w items each [i | wait-line [i, w]]) gives [\"its float ran out 07DEC2026: $400 a day now\", \"free until 09DEC2026, then $400 a day\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"wait-today wait: today's figure in words, to follow Waiting costs (a heading gives it a capital): what a day of waiting costs today on everything past its float, as a range, or one figure, or that nothing costs today; \\\"\\\" when a day has no cost (several projects in view). Example: wait-today [day : [p50 : 400, p80 : 400], today : [p50 : 0, p80 : 0]] gives nothing a day today\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "wait-today wait: today's figure in words, to follow Waiting costs (a heading gives it a capital): what a day of waiting costs today on everything past its float, as a range, or one figure, or that nothing costs today; \"\" when a day has no cost (several projects in view). Example: wait-today [day : [p50 : 400, p80 : 400], today : [p50 : 0, p80 : 0]] gives nothing a day today"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"holds-said [item, activities]: what an open item holds and through what, in words: each activity by its name (its id when it isn't among them), with the ids it is held through. Example: holds-said [[holds : [\\\"a\\\", \\\"b\\\"], by : [[\\\"component-stair\\\"], []]], [[id : \\\"a\\\", name : \\\"Stair\\\"]]] gives holds Stair through component-stair, b\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "holds-said [item, activities]: what an open item holds and through what, in words: each activity by its name (its id when it isn't among them), with the ids it is held through. Example: holds-said [[holds : [\"a\", \"b\"], by : [[\"component-stair\"], []]], [[id : \"a\", name : \"Stair\"]]] gives holds Stair through component-stair, b"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"CORE's kinds of record (workspace/apps.js), each read with \\\"rfis\\\" records: what a record's links can name. Example: record-kinds 8 gives rfis\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "CORE's kinds of record (workspace/apps.js), each read with \"rfis\" records: what a record's links can name. Example: record-kinds 8 gives rfis"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"link-ids record: the ids a record names, CORE's way: what it came from, then its links (written as an array of whole values or \\\"rfi-002, requirement-201\\\"), each once. Example: link-ids [from : \\\"meeting-13\\\", links : \\\"rfi-002, requirement-201\\\"] gives [\\\"meeting-13\\\", \\\"rfi-002\\\", \\\"requirement-201\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "link-ids record: the ids a record names, CORE's way: what it came from, then its links (written as an array of whole values or \"rfi-002, requirement-201\"), each once. Example: link-ids [from : \"meeting-13\", links : \"rfi-002, requirement-201\"] gives [\"meeting-13\", \"rfi-002\", \"requirement-201\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"links-to [records, r]: the records r names (link-ids), in its order; an id no record has comes as [id : …] alone (CORE's components live in the model). Example: links-to [[[id : \\\"a\\\", title : \\\"A\\\"]], [links : \\\"a, b\\\"]] each [x | x get \\\"title\\\"] gives [\\\"A\\\", [#none : true]]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "links-to [records, r]: the records r names (link-ids), in its order; an id no record has comes as [id : …] alone (CORE's components live in the model). Example: links-to [[[id : \"a\", title : \"A\"]], [links : \"a, b\"]] each [x | x get \"title\"] gives [\"A\", [#none : true]]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"linked-from [records, id]: the records that name that id (CORE's Linked from: worked out each time, never stored). Example: linked-from [[[id : \\\"a\\\", links : \\\"b\\\"], [id : \\\"c\\\", from : \\\"b\\\"], [id : \\\"d\\\"]], \\\"b\\\"] each [x | x id] gives [\\\"a\\\", \\\"c\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "linked-from [records, id]: the records that name that id (CORE's Linked from: worked out each time, never stored). Example: linked-from [[[id : \"a\", links : \"b\"], [id : \"c\", from : \"b\"], [id : \"d\"]], \"b\"] each [x | x id] gives [\"a\", \"c\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"link-refusal [all, record, other]: why the id other can't be linked from the record, CORE's way (no record in all has it, it is the record itself, or the record links to it already), else \\\"\\\". Example: [link-refusal [[[id : \\\"a\\\"], [id : \\\"b\\\"]], [id : \\\"a\\\", links : \\\"b\\\"], \\\"b\\\"], link-refusal [[[id : \\\"a\\\"]], [id : \\\"a\\\"], \\\"c\\\"], link-refusal [[[id : \\\"a\\\"], [id : \\\"b\\\"]], [id : \\\"a\\\"], \\\"b\\\"]] gives [\\\"a links to b already.\\\", \\\"There is no other record called c to link to.\\\", \\\"\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "link-refusal [all, record, other]: why the id other can't be linked from the record, CORE's way (no record in all has it, it is the record itself, or the record links to it already), else \"\". Example: [link-refusal [[[id : \"a\"], [id : \"b\"]], [id : \"a\", links : \"b\"], \"b\"], link-refusal [[[id : \"a\"]], [id : \"a\"], \"c\"], link-refusal [[[id : \"a\"], [id : \"b\"]], [id : \"a\"], \"b\"]] gives [\"a links to b already.\", \"There is no other record called c to link to.\", \"\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"link-added [record, other]: the record with the id other added to its own links (CORE's \\\"a, b\\\"). Example: [(link-added [[links : \\\"a\\\"], \\\"b\\\"]) links, (link-added [[id : \\\"c\\\"], \\\"b\\\"]) links] gives [\\\"a, b\\\", \\\"b\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "link-added [record, other]: the record with the id other added to its own links (CORE's \"a, b\"). Example: [(link-added [[links : \"a\"], \"b\"]) links, (link-added [[id : \"c\"], \"b\"]) links] gives [\"a, b\", \"b\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"link-taken-off [record, other]: the record with the id other taken out of its own links (what it came from stays). Example: (link-taken-off [[links : \\\"a, b, c\\\"], \\\"b\\\"]) links gives a, c\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "link-taken-off [record, other]: the record with the id other taken out of its own links (what it came from stays). Example: (link-taken-off [[links : \"a, b, c\"], \"b\"]) links gives a, c"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"own-links record: the ids in the record's own links, the ones that can be taken off (not what it came from). Example: own-links [from : \\\"m\\\", links : \\\"a, b\\\"] gives [\\\"a\\\", \\\"b\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "own-links record: the ids in the record's own links, the ones that can be taken off (not what it came from). Example: own-links [from : \"m\", links : \"a, b\"] gives [\"a\", \"b\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"changed-fields [before, after, labels]: what changed from one version of a record to the next, as sentences (CORE's Status: Open → Answered); a field is called by its label in labels, else its name with a capital; nothing shows as —, a date as 26APR2027; links say what was linked or taken off; the log's own logged and logged-by are left out; in the order of the fields' names. Example: changed-fields [[status : \\\"Open\\\", due : \\\"\\\"], [status : \\\"Answered\\\", due : \\\"2027-04-26\\\"], [status : \\\"Status\\\"]] gives [\\\"Due: — → 26APR2027\\\", \\\"Status: Open → Answered\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "changed-fields [before, after, labels]: what changed from one version of a record to the next, as sentences (CORE's Status: Open → Answered); a field is called by its label in labels, else its name with a capital; nothing shows as —, a date as 26APR2027; links say what was linked or taken off; the log's own logged and logged-by are left out; in the order of the fields' names. Example: changed-fields [[status : \"Open\", due : \"\"], [status : \"Answered\", due : \"2027-04-26\"], [status : \"Status\"]] gives [\"Due: — → 26APR2027\", \"Status: Open → Answered\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"history-of [versions, labels]: a record's history from the change log (the host's history: each version with logged, its date and time, and logged-by, who; logged \\\"\\\" for one this page has just kept), newest first, each [when, who, what]: the first version says Added, each later one what changed (changed-fields). Example: history-of [[[id : \\\"a\\\", status : \\\"Open\\\", logged : \\\"2027-04-12 09:30\\\", logged-by : \\\"\\\"], [id : \\\"a\\\", status : \\\"Closed\\\", logged : \\\"\\\", logged-by : \\\"Rui Costa\\\"]], []] each [h | [h when, h who, h what]] gives [[\\\"just now\\\", \\\"Rui Costa\\\", [\\\"Status: Open → Closed\\\"]], [\\\"12APR2027 09:30\\\", \\\"\\\", [\\\"Added\\\"]]]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "history-of [versions, labels]: a record's history from the change log (the host's history: each version with logged, its date and time, and logged-by, who; logged \"\" for one this page has just kept), newest first, each [when, who, what]: the first version says Added, each later one what changed (changed-fields). Example: history-of [[[id : \"a\", status : \"Open\", logged : \"2027-04-12 09:30\", logged-by : \"\"], [id : \"a\", status : \"Closed\", logged : \"\", logged-by : \"Rui Costa\"]], []] each [h | [h when, h who, h what]] gives [[\"just now\", \"Rui Costa\", [\"Status: Open → Closed\"]], [\"12APR2027 09:30\", \"\", [\"Added\"]]]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"change-said [id, before, after, who]: one change to a record in a line (what changed since, a receipt: the editor's changes as sentences, for records). [] is a version that isn't there (added, or taken out); a record is called by its name, else its id; a new status says itself, a finish moved says by how many working days, else the first of changed-fields says it, with how many more. Example: change-said [\\\"rfi-004\\\", [id : \\\"rfi-004\\\", status : \\\"Open\\\"], [id : \\\"rfi-004\\\", status : \\\"Answered\\\"], \\\"Aiko Tanaka\\\"] gives rfi-004 answered by Aiko Tanaka\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "change-said [id, before, after, who]: one change to a record in a line (what changed since, a receipt: the editor's changes as sentences, for records). [] is a version that isn't there (added, or taken out); a record is called by its name, else its id; a new status says itself, a finish moved says by how many working days, else the first of changed-fields says it, with how many more. Example: change-said [\"rfi-004\", [id : \"rfi-004\", status : \"Open\"], [id : \"rfi-004\", status : \"Answered\"], \"Aiko Tanaka\"] gives rfi-004 answered by Aiko Tanaka"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"The org chart (decision 103): a position is its own record (id, project or none for the company, title, reports-to: another position's id or none at the top, held-by: a contact's id or none when vacant, held-from, held-to). Structure and who holds what, never a ranking. Who may approve follows it; a delegation is a grants record (from a position, to a contact, what for, project, starts, ends; decision 59's shape), honoured while in date.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "The org chart (decision 103): a position is its own record (id, project or none for the company, title, reports-to: another position's id or none at the top, held-by: a contact's id or none when vacant, held-from, held-to). Structure and who holds what, never a ranking. Who may approve follows it; a delegation is a grants record (from a position, to a contact, what for, project, starts, ends; decision 59's shape), honoured while in date."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"position-of [positions, contact, project]: the position a person (a contact's id) holds on a project, else the one they hold for the company (no project), else none. Example: (position-of [[[id : \\\"a\\\", project : \\\"\\\", held-by : \\\"c-1\\\"], [id : \\\"b\\\", project : \\\"p\\\", held-by : \\\"c-1\\\"]], \\\"c-1\\\", \\\"p\\\"]) id gives b\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "position-of [positions, contact, project]: the position a person (a contact's id) holds on a project, else the one they hold for the company (no project), else none. Example: (position-of [[[id : \"a\", project : \"\", held-by : \"c-1\"], [id : \"b\", project : \"p\", held-by : \"c-1\"]], \"c-1\", \"p\"]) id gives b"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"chain-above [positions, id]: the ids of the positions above one, nearest first, following reports-to; it stops at the top, at an id no position has, and where the chain would come back on itself. Example: chain-above [[[id : \\\"a\\\", reports-to : \\\"\\\"], [id : \\\"b\\\", reports-to : \\\"a\\\"], [id : \\\"c\\\", reports-to : \\\"b\\\"]], \\\"c\\\"] gives [\\\"b\\\", \\\"a\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "chain-above [positions, id]: the ids of the positions above one, nearest first, following reports-to; it stops at the top, at an id no position has, and where the chain would come back on itself. Example: chain-above [[[id : \"a\", reports-to : \"\"], [id : \"b\", reports-to : \"a\"], [id : \"c\", reports-to : \"b\"]], \"c\"] gives [\"b\", \"a\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"would-loop [positions, id, boss]: whether the position id reporting to boss would make a loop: to itself, or to one that reports up to it. Example: (ps : [[id : \\\"a\\\", reports-to : \\\"\\\"], [id : \\\"b\\\", reports-to : \\\"a\\\"]], [would-loop [ps, \\\"a\\\", \\\"b\\\"], would-loop [ps, \\\"b\\\", \\\"a\\\"], would-loop [ps, \\\"a\\\", \\\"a\\\"]]) gives [true, false, true]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "would-loop [positions, id, boss]: whether the position id reporting to boss would make a loop: to itself, or to one that reports up to it. Example: (ps : [[id : \"a\", reports-to : \"\"], [id : \"b\", reports-to : \"a\"]], [would-loop [ps, \"a\", \"b\"], would-loop [ps, \"b\", \"a\"], would-loop [ps, \"a\", \"a\"]]) gives [true, false, true]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"supervisor-of [positions, id]: the position that supervises one: the first above it that someone holds, walking up past vacancies; none when nobody above holds one. Example: (supervisor-of [[[id : \\\"a\\\", reports-to : \\\"\\\", held-by : \\\"c-1\\\"], [id : \\\"b\\\", reports-to : \\\"a\\\", held-by : \\\"\\\"], [id : \\\"c\\\", reports-to : \\\"b\\\", held-by : \\\"c-3\\\"]], \\\"c\\\"]) id gives a\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "supervisor-of [positions, id]: the position that supervises one: the first above it that someone holds, walking up past vacancies; none when nobody above holds one. Example: (supervisor-of [[[id : \"a\", reports-to : \"\", held-by : \"c-1\"], [id : \"b\", reports-to : \"a\", held-by : \"\"], [id : \"c\", reports-to : \"b\", held-by : \"c-3\"]], \"c\"]) id gives a"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"grants-from [grants, position, what, project, today]: the delegations a position has made that are in date: from that position, for that (what, as \\\"time approval\\\"), on that project (a grant with no project covers every one), today on or after starts and on or before ends (no ends: until it's taken back). Example: grants-from [[[id : \\\"g-1\\\", from : \\\"a\\\", to : \\\"c-2\\\", what : \\\"time approval\\\", project : \\\"p\\\", starts : \\\"2027-04-12\\\", ends : \\\"2027-04-30\\\"], [id : \\\"g-2\\\", from : \\\"a\\\", to : \\\"c-3\\\", what : \\\"time approval\\\", project : \\\"p\\\", starts : \\\"2027-03-01\\\", ends : \\\"2027-03-31\\\"]], \\\"a\\\", \\\"time approval\\\", \\\"p\\\", \\\"2027-04-19\\\"] each [g | g id] gives [\\\"g-1\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "grants-from [grants, position, what, project, today]: the delegations a position has made that are in date: from that position, for that (what, as \"time approval\"), on that project (a grant with no project covers every one), today on or after starts and on or before ends (no ends: until it's taken back). Example: grants-from [[[id : \"g-1\", from : \"a\", to : \"c-2\", what : \"time approval\", project : \"p\", starts : \"2027-04-12\", ends : \"2027-04-30\"], [id : \"g-2\", from : \"a\", to : \"c-3\", what : \"time approval\", project : \"p\", starts : \"2027-03-01\", ends : \"2027-03-31\"]], \"a\", \"time approval\", \"p\", \"2027-04-19\"] each [g | g id] gives [\"g-1\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"delegates-of [grants, position, what, project, today]: the contacts a position has delegated something to, by its grants in date (grants-from), each once. Example: delegates-of [[[from : \\\"a\\\", to : \\\"c-2\\\", what : \\\"time approval\\\", project : \\\"\\\", starts : \\\"2027-04-12\\\", ends : \\\"\\\"]], \\\"a\\\", \\\"time approval\\\", \\\"p\\\", \\\"2027-04-19\\\"] gives [\\\"c-2\\\"]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "delegates-of [grants, position, what, project, today]: the contacts a position has delegated something to, by its grants in date (grants-from), each once. Example: delegates-of [[[from : \"a\", to : \"c-2\", what : \"time approval\", project : \"\", starts : \"2027-04-12\", ends : \"\"]], \"a\", \"time approval\", \"p\", \"2027-04-19\"] gives [\"c-2\"]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"approvers [positions, grants, contact, project, what, today]: who may approve for a person (a contact's id) on a project, by the org chart: position, the one that supervises theirs (supervisor-of: the first held above it, past vacancies; \\\"\\\" when they hold none or nobody above does); holder, the contact holding it; delegates, those it has delegated what to by grants in date (delegates-of), and grants, each of those as [to, id], so an approval can name the grant it was given under; may, the holder and the delegates, never the person themselves. Example: (ps : [[id : \\\"pm\\\", project : \\\"p\\\", reports-to : \\\"\\\", held-by : \\\"c-1\\\"], [id : \\\"super\\\", project : \\\"p\\\", reports-to : \\\"pm\\\", held-by : \\\"\\\"], [id : \\\"fore\\\", project : \\\"p\\\", reports-to : \\\"super\\\", held-by : \\\"c-3\\\"]], a : approvers [ps, [[from : \\\"pm\\\", to : \\\"c-2\\\", what : \\\"time approval\\\", project : \\\"p\\\", starts : \\\"2027-04-12\\\", ends : \\\"\\\"]], \\\"c-3\\\", \\\"p\\\", \\\"time approval\\\", \\\"2027-04-19\\\"], [a position, a holder, a may]) gives [\\\"pm\\\", \\\"c-1\\\", [\\\"c-1\\\", \\\"c-2\\\"]]\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "approvers [positions, grants, contact, project, what, today]: who may approve for a person (a contact's id) on a project, by the org chart: position, the one that supervises theirs (supervisor-of: the first held above it, past vacancies; \"\" when they hold none or nobody above does); holder, the contact holding it; delegates, those it has delegated what to by grants in date (delegates-of), and grants, each of those as [to, id], so an approval can name the grant it was given under; may, the holder and the delegates, never the person themselves. Example: (ps : [[id : \"pm\", project : \"p\", reports-to : \"\", held-by : \"c-1\"], [id : \"super\", project : \"p\", reports-to : \"pm\", held-by : \"\"], [id : \"fore\", project : \"p\", reports-to : \"super\", held-by : \"c-3\"]], a : approvers [ps, [[from : \"pm\", to : \"c-2\", what : \"time approval\", project : \"p\", starts : \"2027-04-12\", ends : \"\"]], \"c-3\", \"p\", \"time approval\", \"2027-04-19\"], [a position, a holder, a may]) gives [\"pm\", \"c-1\", [\"c-1\", \"c-2\"]]"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"Chronicle: deterministic 4X economy and strategy rules. Each word receives one value or a cell of inputs.\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "Chronicle: deterministic 4X economy and strategy rules. Each word receives one value or a cell of inputs."; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"veteran\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kind\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"veteran\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"kind\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return;
    case "veteran": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kind", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "veteran", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["kind"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X, n = 0, last;\n{ v = R.head(s, K[1]); X = { p: [\"match-in\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; s.names.set(++n, { v }); last = v }\nreturn last"],function(R,K,s,tail){
let v, X, n = 0, last;
{ v = R.head(s, K[1]); X = { p: ["match-in"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; s.names.set(++n, { v }); last = v }
return last
}],
[["R","K","s","tail","let v, X, n = 0, last;\n{ v = R.mineHead(s, \"pairs\", K[1]); X = { p: [\"pairs\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"#count\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"#count\") } else v = R.next(v, K[2], s, X, false) };\nif (v?.t) v = R.force(v); R.setName(s.names, \"n\", { v }); last = v }\n{ v = R.head(s, K[4]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[5], v.fn); v = R.run1(K[6].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"fail\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[8], s), K[9], s, false); X1 = null } else v1 = R.next(v1, K[10], s, X1, false); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, false) }\nelse { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, false) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; R.idle(v, K[3]); s.names.set(++n, { v }); last = v }\n{ v = R.make(K[15].c, s); X = null;\nif (v?.t) v = R.force(v); R.setName(s.names, \"go\", { v }); last = v }\n{ v = R.mineHead(s, \"go\", K[17]); X = { p: [\"go\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[18], s, tail); X = null } else v = R.next(v, K[19], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; s.names.set(++n, { v }); last = v }\nreturn last"],function(R,K,s,tail){
let v, X, n = 0, last;
{ v = R.mineHead(s, "pairs", K[1]); X = { p: ["pairs"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("#count") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("#count") } else v = R.next(v, K[2], s, X, false) };
if (v?.t) v = R.force(v); R.setName(s.names, "n", { v }); last = v }
{ v = R.head(s, K[4]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[5], v.fn); v = R.run1(K[6].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["fail"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.parts(K[8], s), K[9], s, false); X1 = null } else v1 = R.next(v1, K[10], s, X1, false); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, false) }
else { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, false) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; R.idle(v, K[3]); s.names.set(++n, { v }); last = v }
{ v = R.make(K[15].c, s); X = null;
if (v?.t) v = R.force(v); R.setName(s.names, "go", { v }); last = v }
{ v = R.mineHead(s, "go", K[17]); X = { p: ["go"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[18], s, tail); X = null } else v = R.next(v, K[19], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; s.names.set(++n, { v }); last = v }
return last
}],
[["R","K","s","tail","let v, X;\nv = R.mineHead(s, \"n\", K[0]); X = { p: [\"n\"] };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"floor\") } else v = R.next(v, K[4], s, X, false) };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, false) };\nif (R.plain(v, \"!=\", s)) { v = R.op(\"!=\", v, R.mine(s, \"n\", K[8]), K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.mineHead(s, "n", K[0]); X = { p: ["n"] };
if (R.plain(v, "/", s)) { v = R.op("/", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("floor") } else v = R.next(v, K[4], s, X, false) };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, false) };
if (R.plain(v, "!=", s)) { v = R.op("!=", v, R.mine(s, "n", K[8]), K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"i\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"i\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"i\"] };\nif (R.plain(v1, \">\", s)) { v1 = R.op(\">\", v1, R.name(s, K[3]), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"fail\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (\"nothing matched \" + R.text((() => { let v2, X2; v2 = R.name(s, K[8]); X2 = null; return v2?.t ? R.force(v2) : v2 })(), s, K[9]) + \", and there is no any\"), K[10], s, tail); X1 = null } else v1 = R.next(v1, K[11], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.round(K[12], s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[13], s, X, tail) }\nelse { v = R.next(v, K[14], s, X); v = R.next(v, K[15], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "i": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "i", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["i"] };
if (R.plain(v1, ">", s)) { v1 = R.op(">", v1, R.name(s, K[3]), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["fail"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, ("nothing matched " + R.text((() => { let v2, X2; v2 = R.name(s, K[8]); X2 = null; return v2?.t ? R.force(v2) : v2 })(), s, K[9]) + ", and there is no any"), K[10], s, tail); X1 = null } else v1 = R.next(v1, K[11], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.round(K[12], s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[13], s, X, tail) }
else { v = R.next(v, K[14], s, X); v = R.next(v, K[15], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"pairs\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"i\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"i\") } else v = R.next(v, K[1], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["pairs"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("i") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("i") } else v = R.next(v, K[1], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"maps\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "maps"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"pairs\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.run1(K[4].c.items[0].chain, s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"go\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.run1(K[8].c.items[0].chain, s), K[9], s, tail); X1 = null } else v1 = R.next(v1, K[10], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }\nelse { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["pairs"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.run1(K[4].c.items[0].chain, s), K[5], s, tail); X1 = null } else v1 = R.next(v1, K[6], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["go"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.run1(K[8].c.items[0].chain, s), K[9], s, tail); X1 = null } else v1 = R.next(v1, K[10], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }
else { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"k\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"or\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"or\") } else v = R.next(v, K[5], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[6].c.items[0].chain, s), K[7], s, tail); X = null } else v = R.next(v, K[8], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["k"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("or") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("or") } else v = R.next(v, K[5], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[6].c.items[0].chain, s), K[7], s, tail); X = null } else v = R.next(v, K[8], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X, n = 0, last;\n{ v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = R.bang1(R.run1(K[3].c.items[0].chain, s), K[4], s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[5]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[6]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[7], s, X, tail) }\nelse { v = R.next(v, K[8], s, X); v = R.next(v, K[9], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; s.names.set(++n, { v }); last = v }\nreturn last"],function(R,K,s,tail){
let v, X, n = 0, last;
{ v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = R.bang1(R.run1(K[3].c.items[0].chain, s), K[4], s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[5]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[6]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[7], s, X, tail) }
else { v = R.next(v, K[8], s, X); v = R.next(v, K[9], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) return v; s.names.set(++n, { v }); last = v }
return last
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"k\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["k"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"i\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["i"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 3; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 3; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"i\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["i"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"market\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "market"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 8; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 8; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"veteran\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["veteran"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"scholars\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "scholars"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;\ns.fn = (n, f) => { switch (n) {\n    case \"gold\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"science\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"fresh\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"focus\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"gw\": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"sw\": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"mw\": if (i <= 2) return; if (f) $6 = f.v; else return { v: $6 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"gold\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"science\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"fresh\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"commerce\", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }\nelse { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[10]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"science\", K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, false) }\nelse { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, false) };\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[19]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"expansion\", K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[24], s, X, false) }\nelse { v = R.next(v, K[25], s, X); v = R.next(v, K[26], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 3;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $4, K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false, $4) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"science\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $5, K[31], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[32], s, X1, false); v1 = R.next(v1, K[33], s, X1, false, $5) }; return v1?.t ? R.force(v1) : v1 })(), K[34], s); if (X) X.p = null } else { v = R.next(v, K[35], s, X, false); v = R.next(v, K[36], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"fresh\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $6, K[37], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[38], s, X1, false); v1 = R.next(v1, K[39], s, X1, false, $6) }; return v1?.t ? R.force(v1) : v1 })(), K[40], s); if (X) X.p = null } else { v = R.next(v, K[41], s, X, false); v = R.next(v, K[42], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;
s.fn = (n, f) => { switch (n) {
    case "gold": if (f) $0 = f.v; else return { v: $0 }; return;
    case "science": if (f) $1 = f.v; else return { v: $1 }; return;
    case "fresh": if (f) $2 = f.v; else return { v: $2 }; return;
    case "focus": if (f) $3 = f.v; else return { v: $3 }; return;
    case "gw": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;
    case "sw": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return;
    case "mw": if (i <= 2) return; if (f) $6 = f.v; else return { v: $6 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "gold", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "science", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "fresh", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "commerce", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }
else { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };
if (v?.t) v = R.force(v); last = $4 = v }
i = 1;
{ let v, X; v = R.head(s, K[10]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "science", K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, false) }
else { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, false) };
if (v?.t) v = R.force(v); last = $5 = v }
i = 2;
{ let v, X; v = R.head(s, K[19]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "expansion", K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[24], s, X, false) }
else { v = R.next(v, K[25], s, X); v = R.next(v, K[26], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 3;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["gold"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $4, K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false, $4) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["science"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $5, K[31], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[32], s, X1, false); v1 = R.next(v1, K[33], s, X1, false, $5) }; return v1?.t ? R.force(v1) : v1 })(), K[34], s); if (X) X.p = null } else { v = R.next(v, K[35], s, X, false); v = R.next(v, K[36], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["fresh"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $6, K[37], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[38], s, X1, false); v1 = R.next(v1, K[39], s, X1, false, $6) }; return v1?.t ? R.force(v1) : v1 })(), K[40], s); if (X) X.p = null } else { v = R.next(v, K[41], s, X, false); v = R.next(v, K[42], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"choice\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"active\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"market\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"library\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"road\": if (i <= 0) return; if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"record\": if (i <= 1) return; if (f) $9 = f.v; else return { v: $9 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"choice\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"active\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"market\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"library\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: [\"choice\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"roads\", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[6]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v2.fn); v2 = (() => { let v3, X3; v3 = $5; X3 = { p: [\"active\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, 1, K[8], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[9], s, X3, false); v3 = R.next(v3, K[10], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null;\nif (R.plain(v3, \"+\", s)) { v3 = R.op(\"+\", v3, $6, K[11], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[12], s, X3, false); v3 = R.next(v3, K[13], s, X3, false, $6) }; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = $6; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[14], s, X2, false) }\nelse { v2 = R.next(v2, K[15], s, X2); v2 = R.next(v2, K[16], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[17], s, X, false) }\nelse { v = R.next(v, K[18], s, X); v = R.next(v, K[19], s, X, false) };\nif (v?.t) v = R.force(v); last = $8 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[21]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[22], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: [\"choice\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"records\", K[23], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[24], s, X1, false); v1 = R.next(v1, K[25], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[26]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[27], v2.fn); v2 = (() => { let v3, X3; v3 = $5; X3 = { p: [\"active\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, 1, K[28], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[29], s, X3, false); v3 = R.next(v3, K[30], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null;\nif (R.plain(v3, \"+\", s)) { v3 = R.op(\"+\", v3, $7, K[31], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[32], s, X3, false); v3 = R.next(v3, K[33], s, X3, false, $7) }; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = $7; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[34], s, X2, false) }\nelse { v2 = R.next(v2, K[35], s, X2); v2 = R.next(v2, K[36], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[37], s, X, false) }\nelse { v = R.next(v, K[38], s, X); v = R.next(v, K[39], s, X, false) };\nif (v?.t) v = R.force(v); last = $9 = v }\ni = 2;\n{ let v, X; v = R.make(K[41].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "choice": if (f) $4 = f.v; else return { v: $4 }; return;
    case "active": if (f) $5 = f.v; else return { v: $5 }; return;
    case "market": if (f) $6 = f.v; else return { v: $6 }; return;
    case "library": if (f) $7 = f.v; else return { v: $7 }; return;
    case "road": if (i <= 0) return; if (f) $8 = f.v; else return { v: $8 }; return;
    case "record": if (i <= 1) return; if (f) $9 = f.v; else return { v: $9 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "choice", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "active", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "market", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "library", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: ["choice"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "roads", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[6]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v2.fn); v2 = (() => { let v3, X3; v3 = $5; X3 = { p: ["active"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, 1, K[8], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[9], s, X3, false); v3 = R.next(v3, K[10], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null;
if (R.plain(v3, "+", s)) { v3 = R.op("+", v3, $6, K[11], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[12], s, X3, false); v3 = R.next(v3, K[13], s, X3, false, $6) }; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = $6; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[14], s, X2, false) }
else { v2 = R.next(v2, K[15], s, X2); v2 = R.next(v2, K[16], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[17], s, X, false) }
else { v = R.next(v, K[18], s, X); v = R.next(v, K[19], s, X, false) };
if (v?.t) v = R.force(v); last = $8 = v }
i = 1;
{ let v, X; v = R.head(s, K[21]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[22], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: ["choice"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "records", K[23], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[24], s, X1, false); v1 = R.next(v1, K[25], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[26]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[27], v2.fn); v2 = (() => { let v3, X3; v3 = $5; X3 = { p: ["active"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, 1, K[28], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[29], s, X3, false); v3 = R.next(v3, K[30], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null;
if (R.plain(v3, "+", s)) { v3 = R.op("+", v3, $7, K[31], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[32], s, X3, false); v3 = R.next(v3, K[33], s, X3, false, $7) }; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = $7; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[34], s, X2, false) }
else { v2 = R.next(v2, K[35], s, X2); v2 = R.next(v2, K[36], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[37], s, X, false) }
else { v = R.next(v, K[38], s, X); v = R.next(v, K[39], s, X, false) };
if (v?.t) v = R.force(v); last = $9 = v }
i = 2;
{ let v, X; v = R.make(K[41].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gold\"] };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[5]), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[9], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[10], s, tail); X = null } else v = R.next(v, K[11], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gold"] };
if (R.plain(v, "-", s)) { v = R.op("-", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[5]), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[9], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[10], s, tail); X = null } else v = R.next(v, K[11], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"active\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["active"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 0; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 0; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"n\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"n\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"number\"] };\nif (R.plain(v1, \">\", s)) { v1 = R.op(\">\", v1, $0, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $0) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[7]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }\nelse { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "n": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "n", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["number"] };
if (R.plain(v1, ">", s)) { v1 = R.op(">", v1, $0, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $0) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[7]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }
else { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"science\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["science"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;\ns.fn = (n, f) => { switch (n) {\n    case \"gold\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"science\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"turns\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"cost\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"focus\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"trade-weight\": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"learn-weight\": if (i <= 1) return; if (f) $6 = f.v; else return { v: $6 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"gold\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"science\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"turns\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"cost\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"commerce\", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }\nelse { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[10]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"science\", K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, false) }\nelse { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 2;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"gold\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $5, K[19], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[20], s, X2, false); v2 = R.next(v2, K[21], s, X2, false, $5) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = $1; X2 = { p: [\"science\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $6, K[22], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[23], s, X2, false); v2 = R.next(v2, K[24], s, X2, false, $6) }; return v2?.t ? R.force(v2) : v2 })(), K[25], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[26], s, X1, false); v1 = R.next(v1, K[27], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, $2, K[28], s); if (X) X.p = null } else { v = R.next(v, K[29], s, X, false); v = R.next(v, K[30], s, X, false, $2) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, $3, K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false, $3) };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 0.5, K[34], s); if (X) X.p = null } else { v = R.next(v, K[35], s, X, false); v = R.next(v, K[36], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;
s.fn = (n, f) => { switch (n) {
    case "gold": if (f) $0 = f.v; else return { v: $0 }; return;
    case "science": if (f) $1 = f.v; else return { v: $1 }; return;
    case "turns": if (f) $2 = f.v; else return { v: $2 }; return;
    case "cost": if (f) $3 = f.v; else return { v: $3 }; return;
    case "focus": if (f) $4 = f.v; else return { v: $4 }; return;
    case "trade-weight": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return;
    case "learn-weight": if (i <= 1) return; if (f) $6 = f.v; else return { v: $6 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "gold", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "science", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "turns", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "cost", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "commerce", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }
else { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };
if (v?.t) v = R.force(v); last = $5 = v }
i = 1;
{ let v, X; v = R.head(s, K[10]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "science", K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, false) }
else { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 2;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["gold"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $5, K[19], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[20], s, X2, false); v2 = R.next(v2, K[21], s, X2, false, $5) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = $1; X2 = { p: ["science"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $6, K[22], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[23], s, X2, false); v2 = R.next(v2, K[24], s, X2, false, $6) }; return v2?.t ? R.force(v2) : v2 })(), K[25], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[26], s, X1, false); v1 = R.next(v1, K[27], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, $2, K[28], s); if (X) X.p = null } else { v = R.next(v, K[29], s, X, false); v = R.next(v, K[30], s, X, false, $2) };
if (R.plain(v, "-", s)) { v = R.op("-", v, $3, K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false, $3) };
if (R.plain(v, "*", s)) { v = R.op("*", v, 0.5, K[34], s); if (X) X.p = null } else { v = R.next(v, K[35], s, X, false); v = R.next(v, K[36], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"target\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"stored\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"target\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"stored\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"target\"] };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $1, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $1) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[7], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[8], s, tail); X = null } else v = R.next(v, K[9], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "target": if (f) $0 = f.v; else return { v: $0 }; return;
    case "stored": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "target", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "stored", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["target"] };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $1, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $1) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[7], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[8], s, tail); X = null } else v = R.next(v, K[9], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"choice\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"granary\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"market\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"provision\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"relief\": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"choice\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"granary\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"market\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"provision\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"choice\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 1;\n{ let v, X; v = $0; X = { p: [\"food\"] };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, 3, K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $5, K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, false, $5) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[12], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[13], s, tail); X = null } else v = R.next(v, K[14], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "choice": if (f) $1 = f.v; else return { v: $1 }; return;
    case "granary": if (f) $2 = f.v; else return { v: $2 }; return;
    case "market": if (f) $3 = f.v; else return { v: $3 }; return;
    case "provision": if (f) $4 = f.v; else return { v: $4 }; return;
    case "relief": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "choice", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "granary", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "market", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "provision", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["choice"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $5 = v }
i = 1;
{ let v, X; v = $0; X = { p: ["food"] };
if (R.plain(v, "-", s)) { v = R.op("-", v, 3, K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $5, K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, false, $5) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[12], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[13], s, tail); X = null } else v = R.next(v, K[14], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"reserve\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "reserve"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"trade\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "trade"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }\nelse { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }
else { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"granary\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["granary"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"market\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["market"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"provision\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["provision"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"relief\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"turns\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"cost\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"relief\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"turns\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"cost\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"relief\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $1) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, $2, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false, $2) };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 0.5, K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "relief": if (f) $0 = f.v; else return { v: $0 }; return;
    case "turns": if (f) $1 = f.v; else return { v: $1 }; return;
    case "cost": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "relief", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "turns", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "cost", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["relief"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $1) };
if (R.plain(v, "-", s)) { v = R.op("-", v, $2, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false, $2) };
if (R.plain(v, "*", s)) { v = R.op("*", v, 0.5, K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"strength\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"strength\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "strength": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "strength", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"food\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["food"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"prod\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["prod"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gold\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gold"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"science\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["science"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"count\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"amount\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"strength\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"bonus\": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kind\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"count\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"amount\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"strength\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"count\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, $2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $2) };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, $3, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false, $3) };\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 1;\n{ let v, X; v = R.make(K[8].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return;
    case "count": if (f) $1 = f.v; else return { v: $1 }; return;
    case "amount": if (f) $2 = f.v; else return { v: $2 }; return;
    case "strength": if (f) $3 = f.v; else return { v: $3 }; return;
    case "bonus": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kind", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "count", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "amount", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "strength", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["count"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, $2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $2) };
if (R.plain(v, "*", s)) { v = R.op("*", v, $3, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false, $3) };
if (v?.t) v = R.force(v); last = $4 = v }
i = 1;
{ let v, X; v = R.make(K[8].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[3]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[4], s, X, tail) }\nelse { v = R.next(v, K[5], s, X); v = R.next(v, K[6], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[3]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[4], s, X, tail) }
else { v = R.next(v, K[5], s, X); v = R.next(v, K[6], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"kind\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["kind"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"kind\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["kind"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"kind\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["kind"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"kind\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["kind"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;\ns.fn = (n, f) => { switch (n) {\n    case \"base\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"size\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"wide\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"cities\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"scale\": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"spread\": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"base\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"size\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"wide\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"cities\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"size\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[6]); X = { p: [\"if\"] };\nv = R.sendName(v, K[7], s, X, false, $2);\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[8].c, s), K[9], s, false); X = null } else v = R.next(v, K[10], s, X, false);\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 2;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"base\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $4, K[12], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[13], s, X2, false); v2 = R.next(v2, K[14], s, X2, false, $4) };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $5, K[15], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[16], s, X2, false); v2 = R.next(v2, K[17], s, X2, false, $5) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, 0.5, K[18], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[19], s, X2, false); v2 = R.next(v2, K[20], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"floor\") } else v1 = R.next(v1, K[21], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[22], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"size\"] };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, 1, K[23], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[24], s, X1, false); v1 = R.next(v1, K[25], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[26], s, tail); X = null } else v = R.next(v, K[27], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;
s.fn = (n, f) => { switch (n) {
    case "base": if (f) $0 = f.v; else return { v: $0 }; return;
    case "size": if (f) $1 = f.v; else return { v: $1 }; return;
    case "wide": if (f) $2 = f.v; else return { v: $2 }; return;
    case "cities": if (f) $3 = f.v; else return { v: $3 }; return;
    case "scale": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;
    case "spread": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "base", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "size", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "wide", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "cities", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["size"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $4 = v }
i = 1;
{ let v, X; v = R.head(s, K[6]); X = { p: ["if"] };
v = R.sendName(v, K[7], s, X, false, $2);
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[8].c, s), K[9], s, false); X = null } else v = R.next(v, K[10], s, X, false);
if (v?.t) v = R.force(v); last = $5 = v }
i = 2;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["base"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $4, K[12], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[13], s, X2, false); v2 = R.next(v2, K[14], s, X2, false, $4) };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $5, K[15], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[16], s, X2, false); v2 = R.next(v2, K[17], s, X2, false, $5) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, 0.5, K[18], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[19], s, X2, false); v2 = R.next(v2, K[20], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("floor") } else v1 = R.next(v1, K[21], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[22], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $1; X1 = { p: ["size"] };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, 1, K[23], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[24], s, X1, false); v1 = R.next(v1, K[25], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[26], s, tail); X = null } else v = R.next(v, K[27], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"x\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"x\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "x": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "x", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"cities\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 0.13, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 0.7, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["cities"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 0.13, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, 0.7, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"size\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["size"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"gold\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"size\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"share\": if (i <= 0) return; if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"least\": if (i <= 1) return; if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"gold\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"size\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"size\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $2 = v }\ni = 1;\n{ let v, X; v = $1; X = { p: [\"size\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[6], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[7].c, s), K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);\nif (v?.t) v = R.force(v); last = $3 = v }\ni = 2;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"gold\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $2, K[11], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[12], s, X2, false); v2 = R.next(v2, K[13], s, X2, false, $2) };\nif (R.plain(v2, \"/\", s)) { v2 = R.op(\"/\", v2, 10, K[14], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[15], s, X2, false); v2 = R.next(v2, K[16], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"floor\") } else v1 = R.next(v1, K[17], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 10, K[18], s); if (X) X.p = null } else { v = R.next(v, K[19], s, X, false); v = R.next(v, K[20], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[21], s, X, false) };\nv = R.sendName(v, K[22], s, X, tail, $3);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "gold": if (f) $0 = f.v; else return { v: $0 }; return;
    case "size": if (f) $1 = f.v; else return { v: $1 }; return;
    case "share": if (i <= 0) return; if (f) $2 = f.v; else return { v: $2 }; return;
    case "least": if (i <= 1) return; if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "gold", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "size", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["size"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $2 = v }
i = 1;
{ let v, X; v = $1; X = { p: ["size"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[6], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[7].c, s), K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);
if (v?.t) v = R.force(v); last = $3 = v }
i = 2;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["gold"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $2, K[11], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[12], s, X2, false); v2 = R.next(v2, K[13], s, X2, false, $2) };
if (R.plain(v2, "/", s)) { v2 = R.op("/", v2, 10, K[14], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[15], s, X2, false); v2 = R.next(v2, K[16], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("floor") } else v1 = R.next(v1, K[17], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, 10, K[18], s); if (X) X.p = null } else { v = R.next(v, K[19], s, X, false); v = R.next(v, K[20], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[21], s, X, false) };
v = R.sendName(v, K[22], s, X, tail, $3);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 0.5; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 0.5; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 80; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 80; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"size\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"size\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"size\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "size": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "size", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["size"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"prestige\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"times\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"prestige\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"times\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"prestige\"] };\nif (R.plain(v2, \"/\", s)) { v2 = R.op(\"/\", v2, (() => { let v3, X3; v3 = $1; X3 = { p: [\"times\"] };\nif (R.plain(v3, \"+\", s)) { v3 = R.op(\"+\", v3, 1, K[1], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[2], s, X3, false); v3 = R.next(v3, K[3], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"floor\") } else v1 = R.next(v1, K[7], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[8], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[9], s, tail); X = null } else v = R.next(v, K[10], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "prestige": if (f) $0 = f.v; else return { v: $0 }; return;
    case "times": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "prestige", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "times", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["prestige"] };
if (R.plain(v2, "/", s)) { v2 = R.op("/", v2, (() => { let v3, X3; v3 = $1; X3 = { p: ["times"] };
if (R.plain(v3, "+", s)) { v3 = R.op("+", v3, 1, K[1], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[2], s, X3, false); v3 = R.next(v3, K[3], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("floor") } else v1 = R.next(v1, K[7], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[8], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[9], s, tail); X = null } else v = R.next(v, K[10], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"prestige\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"gift\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"value\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"pace\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"term\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"need\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"fit\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"margin\": if (i <= 0) return; if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"prestige\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"gift\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"value\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"pace\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"term\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"need\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"fit\", m, t);\ni = 0;\n{ let v, X; v = 1.6; X = null;\nif (v?.t) v = R.force(v); last = $7 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[2]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[3], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: [\"pace\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $4, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $4) };\nif (R.plain(v1, \"<\", s)) { v1 = R.op(\"<\", v1, (() => { let v2, X2; v2 = $5; X2 = { p: [\"need\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $7, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $7) }; return v2?.t ? R.force(v2) : v2 })(), K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = { p: [\"prestige\"] };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = $1; X2 = { p: [\"gift\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $2, K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false, $2) };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 0.12, K[16], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[17], s, X2, false); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, $6, K[22], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[23], s, X1, false); v1 = R.next(v1, K[24], s, X1, tail, $6) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[25], s, X, tail) }\nelse { v = R.next(v, K[26], s, X); v = R.next(v, K[27], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "prestige": if (f) $0 = f.v; else return { v: $0 }; return;
    case "gift": if (f) $1 = f.v; else return { v: $1 }; return;
    case "value": if (f) $2 = f.v; else return { v: $2 }; return;
    case "pace": if (f) $3 = f.v; else return { v: $3 }; return;
    case "term": if (f) $4 = f.v; else return { v: $4 }; return;
    case "need": if (f) $5 = f.v; else return { v: $5 }; return;
    case "fit": if (f) $6 = f.v; else return { v: $6 }; return;
    case "margin": if (i <= 0) return; if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "prestige", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "gift", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "value", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "pace", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "term", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "need", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "fit", m, t);
i = 0;
{ let v, X; v = 1.6; X = null;
if (v?.t) v = R.force(v); last = $7 = v }
i = 1;
{ let v, X; v = R.head(s, K[2]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[3], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: ["pace"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $4, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $4) };
if (R.plain(v1, "<", s)) { v1 = R.op("<", v1, (() => { let v2, X2; v2 = $5; X2 = { p: ["need"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $7, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $7) }; return v2?.t ? R.force(v2) : v2 })(), K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = { p: ["prestige"] };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = $1; X2 = { p: ["gift"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $2, K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false, $2) };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 0.12, K[16], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[17], s, X2, false); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, $6, K[22], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[23], s, X1, false); v1 = R.next(v1, K[24], s, X1, tail, $6) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[25], s, X, tail) }
else { v = R.next(v, K[26], s, X); v = R.next(v, K[27], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"kept\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"broken\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kept\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"broken\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"kept\"] };\nif (R.plain(v1, \"-\", s)) { v1 = R.op(\"-\", v1, (() => { let v2, X2; v2 = $1; X2 = { p: [\"broken\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 2, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[7], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, -3, K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[10], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[11], s, tail); X = null } else v = R.next(v, K[12], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "kept": if (f) $0 = f.v; else return { v: $0 }; return;
    case "broken": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kept", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "broken", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["kept"] };
if (R.plain(v1, "-", s)) { v1 = R.op("-", v1, (() => { let v2, X2; v2 = $1; X2 = { p: ["broken"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 2, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[7], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, -3, K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[10], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[11], s, tail); X = null } else v = R.next(v, K[12], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = -3; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = -3; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 3; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 3; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"n\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"n\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"number\"] };\nif (R.plain(v1, \"<\", s)) { v1 = R.op(\"<\", v1, $0, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $0) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[7]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }\nelse { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "n": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "n", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["number"] };
if (R.plain(v1, "<", s)) { v1 = R.op("<", v1, $0, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $0) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[7]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }
else { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"most\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"done\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"need\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"most\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"done\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"need\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"most\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, (() => { let v3, X3; v3 = $2; X3 = { p: [\"need\"] };\nif (R.plain(v3, \"-\", s)) { v3 = R.op(\"-\", v3, $1, K[1], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[2], s, X3, false); v3 = R.next(v3, K[3], s, X3, false, $1) }; return v3?.t ? R.force(v3) : v3 })(), K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) };\nif (R.plain(v2, \"/\", s)) { v2 = R.op(\"/\", v2, $2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $2) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, 0.5, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"floor\") } else v1 = R.next(v1, K[13], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[14], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[15], s, tail); X = null } else v = R.next(v, K[16], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "most": if (f) $0 = f.v; else return { v: $0 }; return;
    case "done": if (f) $1 = f.v; else return { v: $1 }; return;
    case "need": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "most", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "done", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "need", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["most"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, (() => { let v3, X3; v3 = $2; X3 = { p: ["need"] };
if (R.plain(v3, "-", s)) { v3 = R.op("-", v3, $1, K[1], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[2], s, X3, false); v3 = R.next(v3, K[3], s, X3, false, $1) }; return v3?.t ? R.force(v3) : v3 })(), K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) };
if (R.plain(v2, "/", s)) { v2 = R.op("/", v2, $2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $2) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, 0.5, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("floor") } else v1 = R.next(v1, K[13], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[14], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[15], s, tail); X = null } else v = R.next(v, K[16], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"improved\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"buildings\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"young\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"people\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"kinds\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"capital\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"worlds\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"guarded\": if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"treaties\": if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"learning\": if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"port\": if (f) $11 = f.v; else return { v: $11 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kind\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"improved\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"buildings\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"young\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"people\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"kinds\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"capital\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"worlds\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"guarded\", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, \"treaties\", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, \"learning\", m, t); $11 = g[11] ? R.force(g[11]) : R.missing(d, \"port\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"kind\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return;
    case "improved": if (f) $1 = f.v; else return { v: $1 }; return;
    case "buildings": if (f) $2 = f.v; else return { v: $2 }; return;
    case "young": if (f) $3 = f.v; else return { v: $3 }; return;
    case "people": if (f) $4 = f.v; else return { v: $4 }; return;
    case "kinds": if (f) $5 = f.v; else return { v: $5 }; return;
    case "capital": if (f) $6 = f.v; else return { v: $6 }; return;
    case "worlds": if (f) $7 = f.v; else return { v: $7 }; return;
    case "guarded": if (f) $8 = f.v; else return { v: $8 }; return;
    case "treaties": if (f) $9 = f.v; else return { v: $9 }; return;
    case "learning": if (f) $10 = f.v; else return { v: $10 }; return;
    case "port": if (f) $11 = f.v; else return { v: $11 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kind", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "improved", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "buildings", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "young", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "people", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "kinds", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "capital", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "worlds", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "guarded", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, "treaties", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, "learning", m, t); $11 = g[11] ? R.force(g[11]) : R.missing(d, "port", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["kind"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"soil\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "soil"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"floor\") } else v = R.next(v, K[1], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("floor") } else v = R.next(v, K[1], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"improved\"] };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["improved"] };
if (R.plain(v, "/", s)) { v = R.op("/", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"beams\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "beams"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 4, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 4, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"buildings\"] };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["buildings"] };
if (R.plain(v, "/", s)) { v = R.op("/", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 4; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 4; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"kin\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "kin"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"people\"] };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["people"] };
if (R.plain(v, "/", s)) { v = R.op("/", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"doors\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "doors"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"young\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"young\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("young") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("young") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"learn\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "learn"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"learning\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["learning"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"roads\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "roads"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"port\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"port\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("port") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("port") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"edge\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "edge"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"kinds\"] };\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["kinds"] };
if (R.plain(v, "/", s)) { v = R.op("/", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"stones\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "stones"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"capital\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"capital\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("capital") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("capital") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"worlds\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 6, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["worlds"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 6, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 6; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 6; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"lamp\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "lamp"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"drill\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "drill"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"guarded\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"guarded\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("guarded") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("guarded") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"watch\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "watch"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"hand\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "hand"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"treaties\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["treaties"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"terrain\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"resource\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"improvement\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"irrigation\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"base\": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"food\": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"prod\": if (i <= 2) return; if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"gold\": if (i <= 3) return; if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"terrain\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"resource\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"improvement\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"irrigation\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"terrain\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 1;\n{ let v, X; v = $4; X = { p: [\"base\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[6], s, false); X = null } else v = R.next(v, K[7], s, X, false);\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[8]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[9], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"resource\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"grain\", K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[13], s, X1, false) }\nelse { v1 = R.next(v1, K[14], s, X1); v1 = R.next(v1, K[15], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[19]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"resource\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"fish\", K[21], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[22], s, X2, false); v2 = R.next(v2, K[23], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[24], s, X1, false) }\nelse { v1 = R.next(v1, K[25], s, X1); v1 = R.next(v1, K[26], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[27], s); if (X) X.p = null } else { v = R.next(v, K[28], s, X, false); v = R.next(v, K[29], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[30]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[31], v1.fn); v1 = (() => { let v2, X2; v2 = $2; X2 = { p: [\"improvement\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"farm\", K[32], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[33], s, X2, false); v2 = R.next(v2, K[34], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, $3, K[35], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[36], s, X2, false); v2 = R.next(v2, K[37], s, X2, false, $3) }; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[38], s, X1, false) }\nelse { v1 = R.next(v1, K[39], s, X1); v1 = R.next(v1, K[40], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[41], s); if (X) X.p = null } else { v = R.next(v, K[42], s, X, false); v = R.next(v, K[43], s, X, false) };\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 2;\n{ let v, X; v = $4; X = { p: [\"base\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[45], s, false); X = null } else v = R.next(v, K[46], s, X, false);\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[47]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[48], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"resource\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"ore\", K[49], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[50], s, X2, false); v2 = R.next(v2, K[51], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[52], s, X1, false) }\nelse { v1 = R.next(v1, K[53], s, X1); v1 = R.next(v1, K[54], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[55], s); if (X) X.p = null } else { v = R.next(v, K[56], s, X, false); v = R.next(v, K[57], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[58]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[59], v1.fn); v1 = (() => { let v2, X2; v2 = $2; X2 = { p: [\"improvement\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"mine\", K[60], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[61], s, X2, false); v2 = R.next(v2, K[62], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[63], s, X1, false) }\nelse { v1 = R.next(v1, K[64], s, X1); v1 = R.next(v1, K[65], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[66], s); if (X) X.p = null } else { v = R.next(v, K[67], s, X, false); v = R.next(v, K[68], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 3;\n{ let v, X; v = $4; X = { p: [\"base\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[70], s, false); X = null } else v = R.next(v, K[71], s, X, false);\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[72]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[73], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"resource\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"gems\", K[74], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[75], s, X2, false); v2 = R.next(v2, K[76], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 3; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[77], s, X1, false) }\nelse { v1 = R.next(v1, K[78], s, X1); v1 = R.next(v1, K[79], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[80], s); if (X) X.p = null } else { v = R.next(v, K[81], s, X, false); v = R.next(v, K[82], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[83]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[84], v1.fn); v1 = (() => { let v2, X2; v2 = $2; X2 = { p: [\"improvement\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"trade\", K[85], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[86], s, X2, false); v2 = R.next(v2, K[87], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[88], s, X1, false) }\nelse { v1 = R.next(v1, K[89], s, X1); v1 = R.next(v1, K[90], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[91], s); if (X) X.p = null } else { v = R.next(v, K[92], s, X, false); v = R.next(v, K[93], s, X, false) };\nif (v?.t) v = R.force(v); last = $7 = v }\ni = 4;\n{ let v, X; v = R.make(K[95].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "terrain": if (f) $0 = f.v; else return { v: $0 }; return;
    case "resource": if (f) $1 = f.v; else return { v: $1 }; return;
    case "improvement": if (f) $2 = f.v; else return { v: $2 }; return;
    case "irrigation": if (f) $3 = f.v; else return { v: $3 }; return;
    case "base": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;
    case "food": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return;
    case "prod": if (i <= 2) return; if (f) $6 = f.v; else return { v: $6 }; return;
    case "gold": if (i <= 3) return; if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "terrain", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "resource", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "improvement", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "irrigation", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["terrain"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $4 = v }
i = 1;
{ let v, X; v = $4; X = { p: ["base"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[6], s, false); X = null } else v = R.next(v, K[7], s, X, false);
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[8]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[9], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["resource"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "grain", K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[13], s, X1, false) }
else { v1 = R.next(v1, K[14], s, X1); v1 = R.next(v1, K[15], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[19]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["resource"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "fish", K[21], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[22], s, X2, false); v2 = R.next(v2, K[23], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[24], s, X1, false) }
else { v1 = R.next(v1, K[25], s, X1); v1 = R.next(v1, K[26], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[27], s); if (X) X.p = null } else { v = R.next(v, K[28], s, X, false); v = R.next(v, K[29], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[30]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[31], v1.fn); v1 = (() => { let v2, X2; v2 = $2; X2 = { p: ["improvement"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "farm", K[32], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[33], s, X2, false); v2 = R.next(v2, K[34], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, $3, K[35], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[36], s, X2, false); v2 = R.next(v2, K[37], s, X2, false, $3) }; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[38], s, X1, false) }
else { v1 = R.next(v1, K[39], s, X1); v1 = R.next(v1, K[40], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[41], s); if (X) X.p = null } else { v = R.next(v, K[42], s, X, false); v = R.next(v, K[43], s, X, false) };
if (v?.t) v = R.force(v); last = $5 = v }
i = 2;
{ let v, X; v = $4; X = { p: ["base"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[45], s, false); X = null } else v = R.next(v, K[46], s, X, false);
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[47]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[48], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["resource"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "ore", K[49], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[50], s, X2, false); v2 = R.next(v2, K[51], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[52], s, X1, false) }
else { v1 = R.next(v1, K[53], s, X1); v1 = R.next(v1, K[54], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[55], s); if (X) X.p = null } else { v = R.next(v, K[56], s, X, false); v = R.next(v, K[57], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[58]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[59], v1.fn); v1 = (() => { let v2, X2; v2 = $2; X2 = { p: ["improvement"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "mine", K[60], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[61], s, X2, false); v2 = R.next(v2, K[62], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[63], s, X1, false) }
else { v1 = R.next(v1, K[64], s, X1); v1 = R.next(v1, K[65], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[66], s); if (X) X.p = null } else { v = R.next(v, K[67], s, X, false); v = R.next(v, K[68], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 3;
{ let v, X; v = $4; X = { p: ["base"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[70], s, false); X = null } else v = R.next(v, K[71], s, X, false);
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[72]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[73], v1.fn); v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["resource"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "gems", K[74], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[75], s, X2, false); v2 = R.next(v2, K[76], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 3; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[77], s, X1, false) }
else { v1 = R.next(v1, K[78], s, X1); v1 = R.next(v1, K[79], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[80], s); if (X) X.p = null } else { v = R.next(v, K[81], s, X, false); v = R.next(v, K[82], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[83]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[84], v1.fn); v1 = (() => { let v2, X2; v2 = $2; X2 = { p: ["improvement"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "trade", K[85], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[86], s, X2, false); v2 = R.next(v2, K[87], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[88], s, X1, false) }
else { v1 = R.next(v1, K[89], s, X1); v1 = R.next(v1, K[90], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[91], s); if (X) X.p = null } else { v = R.next(v, K[92], s, X, false); v = R.next(v, K[93], s, X, false) };
if (v?.t) v = R.force(v); last = $7 = v }
i = 4;
{ let v, X; v = R.make(K[95].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"grass\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "grass"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"forest\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "forest"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"hill\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "hill"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"desert\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "desert"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"water\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "water"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"pop\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"granary\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"workshop\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"market\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"library\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"trade\": if (f) $8 = f.v; else return { v: $8 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"pop\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"granary\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"workshop\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"market\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"library\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"trade\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "pop": if (f) $3 = f.v; else return { v: $3 }; return;
    case "granary": if (f) $4 = f.v; else return { v: $4 }; return;
    case "workshop": if (f) $5 = f.v; else return { v: $5 }; return;
    case "market": if (f) $6 = f.v; else return { v: $6 }; return;
    case "library": if (f) $7 = f.v; else return { v: $7 }; return;
    case "trade": if (f) $8 = f.v; else return { v: $8 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "pop", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "granary", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "workshop", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "market", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "library", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "trade", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"food\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["food"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"granary\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["granary"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"prod\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["prod"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"workshop\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["workshop"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gold\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[5]), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gold"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[5]), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"market\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["market"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"pop\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["pop"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"library\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["library"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"stock\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"pop\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"needed\": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"available\": if (i <= 1) return; if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"stock\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"pop\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"growth-needed\"] };\nv = R.sendName(v, K[2], s, X, false, $2);\nif (v?.t) v = R.force(v); last = $3 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[4]); X = { p: [\"growth-stock\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, false); X = null } else v = R.next(v, K[7], s, X, false);\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[9]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[10], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: [\"available\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, $3, K[11], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[12], s, X1, false); v1 = R.next(v1, K[13], s, X1, false, $3) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[14].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[15].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[16], s, X, tail) }\nelse { v = R.next(v, K[17], s, X); v = R.next(v, K[18], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "stock": if (f) $1 = f.v; else return { v: $1 }; return;
    case "pop": if (f) $2 = f.v; else return { v: $2 }; return;
    case "needed": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return;
    case "available": if (i <= 1) return; if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "stock", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "pop", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["growth-needed"] };
v = R.sendName(v, K[2], s, X, false, $2);
if (v?.t) v = R.force(v); last = $3 = v }
i = 1;
{ let v, X; v = R.head(s, K[4]); X = { p: ["growth-stock"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, false); X = null } else v = R.next(v, K[7], s, X, false);
if (v?.t) v = R.force(v); last = $4 = v }
i = 2;
{ let v, X; v = R.head(s, K[9]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[10], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: ["available"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, $3, K[11], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[12], s, X1, false); v1 = R.next(v1, K[13], s, X1, false, $3) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[14].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[15].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[16], s, X, tail) }
else { v = R.next(v, K[17], s, X); v = R.next(v, K[18], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"pop\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"pop\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"pop\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 8, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "pop": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "pop", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["pop"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, 8, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"stock\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"pop\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"stock\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"pop\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"stock\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $0) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"pop\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[10], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[11], s, tail); X = null } else v = R.next(v, K[12], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "stock": if (f) $1 = f.v; else return { v: $1 }; return;
    case "pop": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "stock", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "pop", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["stock"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, $0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $0) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["pop"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[10], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[11], s, tail); X = null } else v = R.next(v, K[12], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"stock\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"income\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"cost\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"available\": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"stock\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"income\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"cost\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"stock\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $1) };\nif (v?.t) v = R.force(v); last = $3 = v }\ni = 1;\n{ let v, X; v = R.make(K[5].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "stock": if (f) $0 = f.v; else return { v: $0 }; return;
    case "income": if (f) $1 = f.v; else return { v: $1 }; return;
    case "cost": if (f) $2 = f.v; else return { v: $2 }; return;
    case "available": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "stock", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "income", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "cost", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["stock"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $1) };
if (v?.t) v = R.force(v); last = $3 = v }
i = 1;
{ let v, X; v = R.make(K[5].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"available\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["available"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"available\"] };\nif (R.plain(v1, \"-\", s)) { v1 = R.op(\"-\", v1, R.name(s, K[4]), K[5], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[6], s, X1, false); v1 = R.next(v1, K[7], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[8]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[9], s, X, tail) }\nelse { v = R.next(v, K[10], s, X); v = R.next(v, K[11], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["available"] };
if (R.plain(v1, "-", s)) { v1 = R.op("-", v1, R.name(s, K[4]), K[5], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[6], s, X1, false); v1 = R.next(v1, K[7], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.name(s, K[8]); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[9], s, X, tail) }
else { v = R.next(v, K[10], s, X); v = R.next(v, K[11], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"terrain\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"road\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"sailing\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"terrain\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"road\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"sailing\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = R.bang1((() => { let v1, X1; v1 = $1; X1 = null; return v1?.t ? R.force(v1) : v1 })(), K[3], s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = { p: [\"terrain\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"match\") } else v1 = R.next(v1, K[4], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[5].c, s), K[6], s, tail); X1 = null } else v1 = R.next(v1, K[7], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }\nelse { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "terrain": if (f) $0 = f.v; else return { v: $0 }; return;
    case "road": if (f) $1 = f.v; else return { v: $1 }; return;
    case "sailing": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "terrain", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "road", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "sailing", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = R.bang1((() => { let v1, X1; v1 = $1; X1 = null; return v1?.t ? R.force(v1) : v1 })(), K[3], s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = { p: ["terrain"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("match") } else v1 = R.next(v1, K[4], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[5].c, s), K[6], s, tail); X1 = null } else v1 = R.next(v1, K[7], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, tail) }
else { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.bang1(R.run1(K[2].c.items[0].chain, s), K[3], s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 99; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[4], s, X, tail) }\nelse { v = R.next(v, K[5], s, X); v = R.next(v, K[6], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.bang1(R.run1(K[2].c.items[0].chain, s), K[3], s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 99; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[4], s, X, tail) }
else { v = R.next(v, K[5], s, X); v = R.next(v, K[6], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"canal\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"library\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"aqueduct\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"rail\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"grid\": if (f) $8 = f.v; else return { v: $8 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"canal\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"library\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"aqueduct\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"rail\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"grid\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "canal": if (f) $4 = f.v; else return { v: $4 }; return;
    case "library": if (f) $5 = f.v; else return { v: $5 }; return;
    case "aqueduct": if (f) $6 = f.v; else return { v: $6 }; return;
    case "rail": if (f) $7 = f.v; else return { v: $7 }; return;
    case "grid": if (f) $8 = f.v; else return { v: $8 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "canal", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "library", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "aqueduct", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "rail", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "grid", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"food\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[5].c.items[0].chain, s), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["food"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[5].c.items[0].chain, s), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"canal\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["canal"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"aqueduct\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["aqueduct"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"prod\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[5].c.items[0].chain, s), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["prod"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[5].c.items[0].chain, s), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"rail\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["rail"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"grid\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["grid"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gold\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gold"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"science\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["science"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"library\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["library"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"farms\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"mines\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"routes\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"peaks\": if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"farms\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"mines\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"routes\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"peaks\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "farms": if (f) $4 = f.v; else return { v: $4 }; return;
    case "mines": if (f) $5 = f.v; else return { v: $5 }; return;
    case "routes": if (f) $6 = f.v; else return { v: $6 }; return;
    case "peaks": if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "farms", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "mines", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "routes", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "peaks", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"food\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["food"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"prod\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["prod"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gold\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gold"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"dist\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"dist\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"food\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"prod\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 3, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, $3, K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, tail, $3) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "dist": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "dist", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["food"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["prod"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 3, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["gold"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, $3, K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, tail, $3) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"tier\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"tier\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"tier\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 8, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 8, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "tier": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "tier", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["tier"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 8, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, 8, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"cities\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"population\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"discoveries\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"wonders\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"treaties\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"cities\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"population\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"discoveries\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"wonders\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"treaties\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"cities\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 12, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"population\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"discoveries\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 6, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"wonders\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 20, K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"treaties\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 5, K[22], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[23], s, X1, false); v1 = R.next(v1, K[24], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[25], s); if (X) X.p = null } else { v = R.next(v, K[26], s, X, false); v = R.next(v, K[27], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "cities": if (f) $0 = f.v; else return { v: $0 }; return;
    case "population": if (f) $1 = f.v; else return { v: $1 }; return;
    case "discoveries": if (f) $2 = f.v; else return { v: $2 }; return;
    case "wonders": if (f) $3 = f.v; else return { v: $3 }; return;
    case "treaties": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "cities", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "population", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "discoveries", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "wonders", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "treaties", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["cities"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 12, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["population"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["discoveries"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 6, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["wonders"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 20, K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $4; X1 = { p: ["treaties"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 5, K[22], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[23], s, X1, false); v1 = R.next(v1, K[24], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[25], s); if (X) X.p = null } else { v = R.next(v, K[26], s, X, false); v = R.next(v, K[27], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"cities\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"tier\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"cities\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"tier\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"cities\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"tier\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "cities": if (f) $0 = f.v; else return { v: $0 }; return;
    case "tier": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "cities", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "tier", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["cities"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["tier"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"distance\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"pop\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"monument\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"distance\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"pop\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"monument\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"pop\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"monument\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 4, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $0; X1 = { p: [\"distance\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 3, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "distance": if (f) $0 = f.v; else return { v: $0 }; return;
    case "pop": if (f) $1 = f.v; else return { v: $1 }; return;
    case "monument": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "distance", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "pop", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "monument", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["pop"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["monument"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 4, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $0; X1 = { p: ["distance"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 3, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"strength\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"hp\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"defense\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"cover\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"bonus\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"strength\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"hp\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"defense\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"cover\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"bonus\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"strength\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $1, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $1) };\nif (R.plain(v2, \"/\", s)) { v2 = R.op(\"/\", v2, 100, K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $2) };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $3, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false, $3) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, $4, K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false, $4) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, 0.5, K[16], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[17], s, X2, false); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"floor\") } else v1 = R.next(v1, K[19], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[20], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 8, K[21], s, tail); X = null } else v = R.next(v, K[22], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "strength": if (f) $0 = f.v; else return { v: $0 }; return;
    case "hp": if (f) $1 = f.v; else return { v: $1 }; return;
    case "defense": if (f) $2 = f.v; else return { v: $2 }; return;
    case "cover": if (f) $3 = f.v; else return { v: $3 }; return;
    case "bonus": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "strength", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "hp", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "defense", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "cover", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "bonus", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["strength"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $1, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $1) };
if (R.plain(v2, "/", s)) { v2 = R.op("/", v2, 100, K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $2) };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $3, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false, $3) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, $4, K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false, $4) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, 0.5, K[16], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[17], s, X2, false); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("floor") } else v1 = R.next(v1, K[19], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[20], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 8, K[21], s, tail); X = null } else v = R.next(v, K[22], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 8; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 8; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"strength\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"hp\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"defense\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"strength\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"hp\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"defense\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"strength\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, $1, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $1) };\nif (R.plain(v2, \"/\", s)) { v2 = R.op(\"/\", v2, 100, K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $2) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, 0.5, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"floor\") } else v1 = R.next(v1, K[13], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[14], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 5, K[15], s, tail); X = null } else v = R.next(v, K[16], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "strength": if (f) $0 = f.v; else return { v: $0 }; return;
    case "hp": if (f) $1 = f.v; else return { v: $1 }; return;
    case "defense": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "strength", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "hp", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "defense", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["strength"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, $1, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $1) };
if (R.plain(v2, "/", s)) { v2 = R.op("/", v2, 100, K[4], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[5], s, X2, false); v2 = R.next(v2, K[6], s, X2, false) };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false, $2) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, 0.5, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("floor") } else v1 = R.next(v1, K[13], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[14], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 5, K[15], s, tail); X = null } else v = R.next(v, K[16], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 5; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 5; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"focus\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"focus\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "focus", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["focus"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"military\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "military"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"category\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"priority\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"focus\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"category\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"priority\", m, t);\ni = 0;\n{ let v, X; v = $2; X = { p: [\"priority\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: [\"strategy-weight\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[2].c, s), K[3], s, false); X1 = null } else v1 = R.next(v1, K[4], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return;
    case "category": if (f) $1 = f.v; else return { v: $1 }; return;
    case "priority": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "focus", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "category", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "priority", m, t);
i = 0;
{ let v, X; v = $2; X = { p: ["priority"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: ["strategy-weight"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[2].c, s), K[3], s, false); X1 = null } else v1 = R.next(v1, K[4], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"category\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"weights\": if (i <= 0) return; if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"index\": if (i <= 1) return; if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"focus\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"category\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"strategy-weights\"] };\nv = R.sendName(v, K[2], s, X, false, $0);\nif (v?.t) v = R.force(v); last = $2 = v }\ni = 1;\n{ let v, X; v = $1; X = { p: [\"category\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[4], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, false); X = null } else v = R.next(v, K[7], s, X, false);\nif (v?.t) v = R.force(v); last = $3 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[9]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[10], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: [\"index\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, 0, K[11], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[12], s, X1, false); v1 = R.next(v1, K[13], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $2; X1 = { p: [\"weights\"] };\nv1 = R.sendName(v1, K[14], s, X1, tail, $3); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, tail) }\nelse { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return;
    case "category": if (f) $1 = f.v; else return { v: $1 }; return;
    case "weights": if (i <= 0) return; if (f) $2 = f.v; else return { v: $2 }; return;
    case "index": if (i <= 1) return; if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "focus", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "category", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["strategy-weights"] };
v = R.sendName(v, K[2], s, X, false, $0);
if (v?.t) v = R.force(v); last = $2 = v }
i = 1;
{ let v, X; v = $1; X = { p: ["category"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[4], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[5].c, s), K[6], s, false); X = null } else v = R.next(v, K[7], s, X, false);
if (v?.t) v = R.force(v); last = $3 = v }
i = 2;
{ let v, X; v = R.head(s, K[9]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[10], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: ["index"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, 0, K[11], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[12], s, X1, false); v1 = R.next(v1, K[13], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $2; X1 = { p: ["weights"] };
v1 = R.sendName(v1, K[14], s, X1, tail, $3); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, tail) }
else { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"growth\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "growth"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"industry\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "industry"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"science\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "science"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"tier\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"early\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"tier\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"early\", m, t);\ni = 0;\n{ let v, X; v = 20; X = null;\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $0; X1 = { p: [\"tier\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[8], s, X1, false, $1);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[9].c, s), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "tier": if (f) $0 = f.v; else return { v: $0 }; return;
    case "early": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "tier", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "early", m, t);
i = 0;
{ let v, X; v = 20; X = null;
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $0; X1 = { p: ["tier"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[8], s, X1, false, $1);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[9].c, s), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"key\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"war\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"pop\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"cities\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"settlers\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"builders\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"base\": if (i <= 0) return; if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"military\": if (i <= 1) return; if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"military-boost\": if (i <= 2) return; if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"granary-boost\": if (i <= 3) return; if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"workshop-boost\": if (i <= 4) return; if (f) $11 = f.v; else return { v: $11 }; return;\n    case \"settler-boost\": if (i <= 5) return; if (f) $12 = f.v; else return { v: $12 }; return;\n    case \"builder-boost\": if (i <= 6) return; if (f) $13 = f.v; else return { v: $13 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kind\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"key\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"war\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"pop\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"cities\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"settlers\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"builders\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"kind\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $7 = v }\ni = 1;\n{ let v, X; v = $1; X = { p: [\"key\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[6], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[7].c, s), K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);\nif (v?.t) v = R.force(v); last = $8 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[11]); X = { p: [\"if\"] };\nv = R.sendName(v, K[12], s, X, false, $8);\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[13].c, s), K[14], s, false); X = null } else v = R.next(v, K[15], s, X, false);\nif (v?.t) v = R.force(v); last = $9 = v }\ni = 3;\n{ let v, X; v = R.head(s, K[17]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[18], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: [\"key\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"granary\", K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[22]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[23], v1.fn); v1 = (() => { let v2, X2; v2 = $3; X2 = { p: [\"pop\"] };\nif (R.plain(v2, \"<\", s)) { v2 = R.op(\"<\", v2, 5, K[24], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[25], s, X2, false); v2 = R.next(v2, K[26], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 6; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[27], s, X1, false) }\nelse { v1 = R.next(v1, K[28], s, X1); v1 = R.next(v1, K[29], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[30], s, X, false) }\nelse { v = R.next(v, K[31], s, X); v = R.next(v, K[32], s, X, false) };\nif (v?.t) v = R.force(v); last = $10 = v }\ni = 4;\n{ let v, X; v = R.head(s, K[34]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[35], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: [\"key\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"workshop\", K[36], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[37], s, X1, false); v1 = R.next(v1, K[38], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[39], s, X, false) }\nelse { v = R.next(v, K[40], s, X); v = R.next(v, K[41], s, X, false) };\nif (v?.t) v = R.force(v); last = $11 = v }\ni = 5;\n{ let v, X; v = R.head(s, K[43]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[44], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: [\"key\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"settler\", K[45], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[46], s, X1, false); v1 = R.next(v1, K[47], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[48]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[49], v1.fn); v1 = (() => { let v2, X2; v2 = $4; X2 = { p: [\"cities\"] };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, $5, K[50], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[51], s, X2, false); v2 = R.next(v2, K[52], s, X2, false, $5) };\nif (R.plain(v2, \"<\", s)) { v2 = R.op(\"<\", v2, 3, K[53], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[54], s, X2, false); v2 = R.next(v2, K[55], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 16; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 6; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[56], s, X1, false) }\nelse { v1 = R.next(v1, K[57], s, X1); v1 = R.next(v1, K[58], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[59], s, X, false) }\nelse { v = R.next(v, K[60], s, X); v = R.next(v, K[61], s, X, false) };\nif (v?.t) v = R.force(v); last = $12 = v }\ni = 6;\n{ let v, X; v = R.head(s, K[63]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[64], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: [\"key\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"builder\", K[65], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[66], s, X1, false); v1 = R.next(v1, K[67], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[68]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[69], v1.fn); v1 = (() => { let v2, X2; v2 = $6; X2 = { p: [\"builders\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, 0, K[70], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[71], s, X2, false); v2 = R.next(v2, K[72], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 12; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 4; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[73], s, X1, false) }\nelse { v1 = R.next(v1, K[74], s, X1); v1 = R.next(v1, K[75], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[76], s, X, false) }\nelse { v = R.next(v, K[77], s, X); v = R.next(v, K[78], s, X, false) };\nif (v?.t) v = R.force(v); last = $13 = v }\ni = 7;\n{ let v, X; v = $7; X = { p: [\"base\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $9, K[80], s); if (X) X.p = null } else { v = R.next(v, K[81], s, X, false); v = R.next(v, K[82], s, X, false, $9) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $10, K[83], s); if (X) X.p = null } else { v = R.next(v, K[84], s, X, false); v = R.next(v, K[85], s, X, false, $10) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $11, K[86], s); if (X) X.p = null } else { v = R.next(v, K[87], s, X, false); v = R.next(v, K[88], s, X, false, $11) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $12, K[89], s); if (X) X.p = null } else { v = R.next(v, K[90], s, X, false); v = R.next(v, K[91], s, X, false, $12) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $13, K[92], s); if (X) X.p = null } else { v = R.next(v, K[93], s, X, false); v = R.next(v, K[94], s, X, tail, $13) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return;
    case "key": if (f) $1 = f.v; else return { v: $1 }; return;
    case "war": if (f) $2 = f.v; else return { v: $2 }; return;
    case "pop": if (f) $3 = f.v; else return { v: $3 }; return;
    case "cities": if (f) $4 = f.v; else return { v: $4 }; return;
    case "settlers": if (f) $5 = f.v; else return { v: $5 }; return;
    case "builders": if (f) $6 = f.v; else return { v: $6 }; return;
    case "base": if (i <= 0) return; if (f) $7 = f.v; else return { v: $7 }; return;
    case "military": if (i <= 1) return; if (f) $8 = f.v; else return { v: $8 }; return;
    case "military-boost": if (i <= 2) return; if (f) $9 = f.v; else return { v: $9 }; return;
    case "granary-boost": if (i <= 3) return; if (f) $10 = f.v; else return { v: $10 }; return;
    case "workshop-boost": if (i <= 4) return; if (f) $11 = f.v; else return { v: $11 }; return;
    case "settler-boost": if (i <= 5) return; if (f) $12 = f.v; else return { v: $12 }; return;
    case "builder-boost": if (i <= 6) return; if (f) $13 = f.v; else return { v: $13 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kind", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "key", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "war", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "pop", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "cities", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "settlers", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "builders", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["kind"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $7 = v }
i = 1;
{ let v, X; v = $1; X = { p: ["key"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[6], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[7].c, s), K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);
if (v?.t) v = R.force(v); last = $8 = v }
i = 2;
{ let v, X; v = R.head(s, K[11]); X = { p: ["if"] };
v = R.sendName(v, K[12], s, X, false, $8);
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[13].c, s), K[14], s, false); X = null } else v = R.next(v, K[15], s, X, false);
if (v?.t) v = R.force(v); last = $9 = v }
i = 3;
{ let v, X; v = R.head(s, K[17]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[18], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: ["key"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "granary", K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[22]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[23], v1.fn); v1 = (() => { let v2, X2; v2 = $3; X2 = { p: ["pop"] };
if (R.plain(v2, "<", s)) { v2 = R.op("<", v2, 5, K[24], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[25], s, X2, false); v2 = R.next(v2, K[26], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 6; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[27], s, X1, false) }
else { v1 = R.next(v1, K[28], s, X1); v1 = R.next(v1, K[29], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[30], s, X, false) }
else { v = R.next(v, K[31], s, X); v = R.next(v, K[32], s, X, false) };
if (v?.t) v = R.force(v); last = $10 = v }
i = 4;
{ let v, X; v = R.head(s, K[34]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[35], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: ["key"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "workshop", K[36], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[37], s, X1, false); v1 = R.next(v1, K[38], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[39], s, X, false) }
else { v = R.next(v, K[40], s, X); v = R.next(v, K[41], s, X, false) };
if (v?.t) v = R.force(v); last = $11 = v }
i = 5;
{ let v, X; v = R.head(s, K[43]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[44], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: ["key"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "settler", K[45], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[46], s, X1, false); v1 = R.next(v1, K[47], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[48]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[49], v1.fn); v1 = (() => { let v2, X2; v2 = $4; X2 = { p: ["cities"] };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, $5, K[50], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[51], s, X2, false); v2 = R.next(v2, K[52], s, X2, false, $5) };
if (R.plain(v2, "<", s)) { v2 = R.op("<", v2, 3, K[53], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[54], s, X2, false); v2 = R.next(v2, K[55], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 16; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 6; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[56], s, X1, false) }
else { v1 = R.next(v1, K[57], s, X1); v1 = R.next(v1, K[58], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[59], s, X, false) }
else { v = R.next(v, K[60], s, X); v = R.next(v, K[61], s, X, false) };
if (v?.t) v = R.force(v); last = $12 = v }
i = 6;
{ let v, X; v = R.head(s, K[63]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[64], v.fn); v = (() => { let v1, X1; v1 = $1; X1 = { p: ["key"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "builder", K[65], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[66], s, X1, false); v1 = R.next(v1, K[67], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[68]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[69], v1.fn); v1 = (() => { let v2, X2; v2 = $6; X2 = { p: ["builders"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, 0, K[70], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[71], s, X2, false); v2 = R.next(v2, K[72], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 12; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 4; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[73], s, X1, false) }
else { v1 = R.next(v1, K[74], s, X1); v1 = R.next(v1, K[75], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[76], s, X, false) }
else { v = R.next(v, K[77], s, X); v = R.next(v, K[78], s, X, false) };
if (v?.t) v = R.force(v); last = $13 = v }
i = 7;
{ let v, X; v = $7; X = { p: ["base"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, $9, K[80], s); if (X) X.p = null } else { v = R.next(v, K[81], s, X, false); v = R.next(v, K[82], s, X, false, $9) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $10, K[83], s); if (X) X.p = null } else { v = R.next(v, K[84], s, X, false); v = R.next(v, K[85], s, X, false, $10) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $11, K[86], s); if (X) X.p = null } else { v = R.next(v, K[87], s, X, false); v = R.next(v, K[88], s, X, false, $11) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $12, K[89], s); if (X) X.p = null } else { v = R.next(v, K[90], s, X, false); v = R.next(v, K[91], s, X, false, $12) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $13, K[92], s); if (X) X.p = null } else { v = R.next(v, K[93], s, X, false); v = R.next(v, K[94], s, X, tail, $13) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"megaproject\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "megaproject"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"building\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "building"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 7; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 7; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"warrior\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "warrior"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"archer\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "archer"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"cavalry\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "cavalry"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"war\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"war\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("war") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("war") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 28; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 28; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 20; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 20; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"resource\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"delta\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"cost\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"resource\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"delta\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"cost\", m, t);\ni = 0;\n{ let v, X; v = 12; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[2], s, X1, false, $0);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[3].c, s), K[4], s, false); X1 = null } else v1 = R.next(v1, K[5], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"delta\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"cost\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[15], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[16], s, X1, false); v1 = R.next(v1, K[17], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[18], s); if (X) X.p = null } else { v = R.next(v, K[19], s, X, false); v = R.next(v, K[20], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "resource": if (f) $0 = f.v; else return { v: $0 }; return;
    case "delta": if (f) $1 = f.v; else return { v: $1 }; return;
    case "cost": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "resource", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "delta", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "cost", m, t);
i = 0;
{ let v, X; v = 12; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[2], s, X1, false, $0);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[3].c, s), K[4], s, false); X1 = null } else v1 = R.next(v1, K[5], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["delta"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["cost"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[15], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[16], s, X1, false); v1 = R.next(v1, K[17], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[18], s); if (X) X.p = null } else { v = R.next(v, K[19], s, X, false); v = R.next(v, K[20], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"fresh\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"cost\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"site\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"fresh\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"cost\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"site\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"fresh\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 8, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, $1, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false, $1) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[8], s, X1, false, $2);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[9].c, s), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "fresh": if (f) $0 = f.v; else return { v: $0 }; return;
    case "cost": if (f) $1 = f.v; else return { v: $1 }; return;
    case "site": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "fresh", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "cost", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "site", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["fresh"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 8, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, $1, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false, $1) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[8], s, X1, false, $2);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[9].c, s), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"damage\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"counter\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"killed\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"damage\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"counter\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"killed\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"damage\"] };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $1) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[4]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[5], s, X1, false, $2);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[6].c, s), K[7], s, false); X1 = null } else v1 = R.next(v1, K[8], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "damage": if (f) $0 = f.v; else return { v: $0 }; return;
    case "counter": if (f) $1 = f.v; else return { v: $1 }; return;
    case "killed": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "damage", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "counter", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "killed", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["damage"] };
if (R.plain(v, "-", s)) { v = R.op("-", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false, $1) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[4]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[5], s, X1, false, $2);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[6].c, s), K[7], s, false); X1 = null } else v1 = R.next(v1, K[8], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 50; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 50; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"kind\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"weights\": if (i <= 0) return; if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"m\": if (i <= 1) return; if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"industry\": if (i <= 2) return; if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"expansion\": if (i <= 3) return; if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"commerce\": if (i <= 4) return; if (f) $6 = f.v; else return { v: $6 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"focus\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"kind\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"strategy-weights\"] };\nv = R.sendName(v, K[2], s, X, false, $0);\nif (v?.t) v = R.force(v); last = $2 = v }\ni = 1;\n{ let v, X; v = $2; X = { p: [\"weights\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[4], s, false); X = null } else v = R.next(v, K[5], s, X, false);\nif (v?.t) v = R.force(v); last = $3 = v }\ni = 2;\n{ let v, X; v = $2; X = { p: [\"weights\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[7], s, false); X = null } else v = R.next(v, K[8], s, X, false);\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 3;\n{ let v, X; v = $2; X = { p: [\"weights\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 5, K[10], s, false); X = null } else v = R.next(v, K[11], s, X, false);\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 4;\n{ let v, X; v = $2; X = { p: [\"weights\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 6, K[13], s, false); X = null } else v = R.next(v, K[14], s, X, false);\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 5;\n{ let v, X; v = $1; X = { p: [\"kind\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[16], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[17].c, s), K[18], s, tail); X = null } else v = R.next(v, K[19], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return;
    case "kind": if (f) $1 = f.v; else return { v: $1 }; return;
    case "weights": if (i <= 0) return; if (f) $2 = f.v; else return { v: $2 }; return;
    case "m": if (i <= 1) return; if (f) $3 = f.v; else return { v: $3 }; return;
    case "industry": if (i <= 2) return; if (f) $4 = f.v; else return { v: $4 }; return;
    case "expansion": if (i <= 3) return; if (f) $5 = f.v; else return { v: $5 }; return;
    case "commerce": if (i <= 4) return; if (f) $6 = f.v; else return { v: $6 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "focus", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "kind", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["strategy-weights"] };
v = R.sendName(v, K[2], s, X, false, $0);
if (v?.t) v = R.force(v); last = $2 = v }
i = 1;
{ let v, X; v = $2; X = { p: ["weights"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 1, K[4], s, false); X = null } else v = R.next(v, K[5], s, X, false);
if (v?.t) v = R.force(v); last = $3 = v }
i = 2;
{ let v, X; v = $2; X = { p: ["weights"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[7], s, false); X = null } else v = R.next(v, K[8], s, X, false);
if (v?.t) v = R.force(v); last = $4 = v }
i = 3;
{ let v, X; v = $2; X = { p: ["weights"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 5, K[10], s, false); X = null } else v = R.next(v, K[11], s, X, false);
if (v?.t) v = R.force(v); last = $5 = v }
i = 4;
{ let v, X; v = $2; X = { p: ["weights"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 6, K[13], s, false); X = null } else v = R.next(v, K[14], s, X, false);
if (v?.t) v = R.force(v); last = $6 = v }
i = 5;
{ let v, X; v = $1; X = { p: ["kind"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[16], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[17].c, s), K[18], s, tail); X = null } else v = R.next(v, K[19], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"settler\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "settler"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"builder\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "builder"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"scout\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "scout"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"envoy\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "envoy"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 7; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 7; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15;\ns.fn = (n, f) => { switch (n) {\n    case \"pop\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"food\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"prod\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"gold\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"reserve-gold\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"reserve-science\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"stock\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"techs\": if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"wonders\": if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"units\": if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"growth-w\": if (f) $11 = f.v; else return { v: $11 }; return;\n    case \"industry-w\": if (f) $12 = f.v; else return { v: $12 }; return;\n    case \"science-w\": if (f) $13 = f.v; else return { v: $13 }; return;\n    case \"commerce-w\": if (f) $14 = f.v; else return { v: $14 }; return;\n    case \"wonders-w\": if (f) $15 = f.v; else return { v: $15 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"pop\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"food\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"prod\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"gold\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"reserve-gold\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"reserve-science\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"stock\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"techs\", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, \"wonders\", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, \"units\", m, t); $11 = g[11] ? R.force(g[11]) : R.missing(d, \"growth-w\", m, t); $12 = g[12] ? R.force(g[12]) : R.missing(d, \"industry-w\", m, t); $13 = g[13] ? R.force(g[13]) : R.missing(d, \"science-w\", m, t); $14 = g[14] ? R.force(g[14]) : R.missing(d, \"commerce-w\", m, t); $15 = g[15] ? R.force(g[15]) : R.missing(d, \"wonders-w\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"pop\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, (() => { let v1, X1; v1 = 4; X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = $11; X2 = { p: [\"growth-w\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 0.3, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"food\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 1; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $11; X3 = { p: [\"growth-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.15, K[10], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[11], s, X3, false); v3 = R.next(v3, K[12], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"prod\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 3; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $12; X3 = { p: [\"industry-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.22, K[22], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[23], s, X3, false); v3 = R.next(v3, K[24], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[25], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[26], s, X2, false); v2 = R.next(v2, K[27], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"science\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 2; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $13; X3 = { p: [\"science-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.2, K[34], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[35], s, X3, false); v3 = R.next(v3, K[36], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[37], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[38], s, X2, false); v2 = R.next(v2, K[39], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[40], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[41], s, X1, false); v1 = R.next(v1, K[42], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[43], s); if (X) X.p = null } else { v = R.next(v, K[44], s, X, false); v = R.next(v, K[45], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 0.65; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $14; X3 = { p: [\"commerce-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.09, K[46], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[47], s, X3, false); v3 = R.next(v3, K[48], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[49], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[50], s, X2, false); v2 = R.next(v2, K[51], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[52], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[53], s, X1, false); v1 = R.next(v1, K[54], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[55], s); if (X) X.p = null } else { v = R.next(v, K[56], s, X, false); v = R.next(v, K[57], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $5; X1 = { p: [\"reserve-gold\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 0.1; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $14; X3 = { p: [\"commerce-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.025, K[58], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[59], s, X3, false); v3 = R.next(v3, K[60], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[61], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[62], s, X2, false); v2 = R.next(v2, K[63], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[64], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[65], s, X1, false); v1 = R.next(v1, K[66], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[67], s); if (X) X.p = null } else { v = R.next(v, K[68], s, X, false); v = R.next(v, K[69], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $6; X1 = { p: [\"reserve-science\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 0.11, K[70], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[71], s, X1, false); v1 = R.next(v1, K[72], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[73], s); if (X) X.p = null } else { v = R.next(v, K[74], s, X, false); v = R.next(v, K[75], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $7; X1 = { p: [\"stock\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 0.14, K[76], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[77], s, X1, false); v1 = R.next(v1, K[78], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[79], s); if (X) X.p = null } else { v = R.next(v, K[80], s, X, false); v = R.next(v, K[81], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $8; X1 = { p: [\"techs\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 5; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $13; X3 = { p: [\"science-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.4, K[82], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[83], s, X3, false); v3 = R.next(v3, K[84], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[85], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[86], s, X2, false); v2 = R.next(v2, K[87], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[88], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[89], s, X1, false); v1 = R.next(v1, K[90], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[91], s); if (X) X.p = null } else { v = R.next(v, K[92], s, X, false); v = R.next(v, K[93], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $9; X1 = { p: [\"wonders\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 12; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $15; X3 = { p: [\"wonders-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.6, K[94], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[95], s, X3, false); v3 = R.next(v3, K[96], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[97], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[98], s, X2, false); v2 = R.next(v2, K[99], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[100], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[101], s, X1, false); v1 = R.next(v1, K[102], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[103], s); if (X) X.p = null } else { v = R.next(v, K[104], s, X, false); v = R.next(v, K[105], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $10, K[106], s); if (X) X.p = null } else { v = R.next(v, K[107], s, X, false); v = R.next(v, K[108], s, X, tail, $10) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15;
s.fn = (n, f) => { switch (n) {
    case "pop": if (f) $0 = f.v; else return { v: $0 }; return;
    case "food": if (f) $1 = f.v; else return { v: $1 }; return;
    case "prod": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "gold": if (f) $4 = f.v; else return { v: $4 }; return;
    case "reserve-gold": if (f) $5 = f.v; else return { v: $5 }; return;
    case "reserve-science": if (f) $6 = f.v; else return { v: $6 }; return;
    case "stock": if (f) $7 = f.v; else return { v: $7 }; return;
    case "techs": if (f) $8 = f.v; else return { v: $8 }; return;
    case "wonders": if (f) $9 = f.v; else return { v: $9 }; return;
    case "units": if (f) $10 = f.v; else return { v: $10 }; return;
    case "growth-w": if (f) $11 = f.v; else return { v: $11 }; return;
    case "industry-w": if (f) $12 = f.v; else return { v: $12 }; return;
    case "science-w": if (f) $13 = f.v; else return { v: $13 }; return;
    case "commerce-w": if (f) $14 = f.v; else return { v: $14 }; return;
    case "wonders-w": if (f) $15 = f.v; else return { v: $15 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "pop", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "food", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "prod", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "gold", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "reserve-gold", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "reserve-science", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "stock", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "techs", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, "wonders", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, "units", m, t); $11 = g[11] ? R.force(g[11]) : R.missing(d, "growth-w", m, t); $12 = g[12] ? R.force(g[12]) : R.missing(d, "industry-w", m, t); $13 = g[13] ? R.force(g[13]) : R.missing(d, "science-w", m, t); $14 = g[14] ? R.force(g[14]) : R.missing(d, "commerce-w", m, t); $15 = g[15] ? R.force(g[15]) : R.missing(d, "wonders-w", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["pop"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, (() => { let v1, X1; v1 = 4; X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = $11; X2 = { p: ["growth-w"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 0.3, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["food"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 1; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $11; X3 = { p: ["growth-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.15, K[10], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[11], s, X3, false); v3 = R.next(v3, K[12], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["prod"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 3; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $12; X3 = { p: ["industry-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.22, K[22], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[23], s, X3, false); v3 = R.next(v3, K[24], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[25], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[26], s, X2, false); v2 = R.next(v2, K[27], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["science"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 2; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $13; X3 = { p: ["science-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.2, K[34], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[35], s, X3, false); v3 = R.next(v3, K[36], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[37], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[38], s, X2, false); v2 = R.next(v2, K[39], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[40], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[41], s, X1, false); v1 = R.next(v1, K[42], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[43], s); if (X) X.p = null } else { v = R.next(v, K[44], s, X, false); v = R.next(v, K[45], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $4; X1 = { p: ["gold"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 0.65; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $14; X3 = { p: ["commerce-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.09, K[46], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[47], s, X3, false); v3 = R.next(v3, K[48], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[49], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[50], s, X2, false); v2 = R.next(v2, K[51], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[52], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[53], s, X1, false); v1 = R.next(v1, K[54], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[55], s); if (X) X.p = null } else { v = R.next(v, K[56], s, X, false); v = R.next(v, K[57], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $5; X1 = { p: ["reserve-gold"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 0.1; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $14; X3 = { p: ["commerce-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.025, K[58], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[59], s, X3, false); v3 = R.next(v3, K[60], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[61], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[62], s, X2, false); v2 = R.next(v2, K[63], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[64], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[65], s, X1, false); v1 = R.next(v1, K[66], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[67], s); if (X) X.p = null } else { v = R.next(v, K[68], s, X, false); v = R.next(v, K[69], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $6; X1 = { p: ["reserve-science"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 0.11, K[70], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[71], s, X1, false); v1 = R.next(v1, K[72], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[73], s); if (X) X.p = null } else { v = R.next(v, K[74], s, X, false); v = R.next(v, K[75], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $7; X1 = { p: ["stock"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 0.14, K[76], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[77], s, X1, false); v1 = R.next(v1, K[78], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[79], s); if (X) X.p = null } else { v = R.next(v, K[80], s, X, false); v = R.next(v, K[81], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $8; X1 = { p: ["techs"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 5; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $13; X3 = { p: ["science-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.4, K[82], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[83], s, X3, false); v3 = R.next(v3, K[84], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[85], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[86], s, X2, false); v2 = R.next(v2, K[87], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[88], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[89], s, X1, false); v1 = R.next(v1, K[90], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[91], s); if (X) X.p = null } else { v = R.next(v, K[92], s, X, false); v = R.next(v, K[93], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $9; X1 = { p: ["wonders"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 12; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $15; X3 = { p: ["wonders-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.6, K[94], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[95], s, X3, false); v3 = R.next(v3, K[96], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[97], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[98], s, X2, false); v2 = R.next(v2, K[99], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[100], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[101], s, X1, false); v1 = R.next(v1, K[102], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[103], s); if (X) X.p = null } else { v = R.next(v, K[104], s, X, false); v = R.next(v, K[105], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $10, K[106], s); if (X) X.p = null } else { v = R.next(v, K[107], s, X, false); v = R.next(v, K[108], s, X, tail, $10) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14;\ns.fn = (n, f) => { switch (n) {\n    case \"tech\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"mega\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"buildings\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"units\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"children\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"cities\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"scouts\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"growth-w\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"industry-w\": if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"commerce-w\": if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"wonders-w\": if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"base\": if (i <= 0) return; if (f) $11 = f.v; else return { v: $11 }; return;\n    case \"irrigation\": if (i <= 1) return; if (f) $12 = f.v; else return { v: $12 }; return;\n    case \"sailing\": if (i <= 2) return; if (f) $13 = f.v; else return { v: $13 }; return;\n    case \"astronomy\": if (i <= 3) return; if (f) $14 = f.v; else return { v: $14 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"tech\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"mega\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"buildings\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"units\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"children\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"cities\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"scouts\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"growth-w\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"industry-w\", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, \"commerce-w\", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, \"wonders-w\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"mega\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, (() => { let v1, X1; v1 = 4; X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = $10; X2 = { p: [\"wonders-w\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 0.35, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"buildings\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 4; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $8; X3 = { p: [\"industry-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.2, K[10], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[11], s, X3, false); v3 = R.next(v3, K[12], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"units\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 2; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $9; X3 = { p: [\"commerce-w\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.2, K[22], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[23], s, X3, false); v3 = R.next(v3, K[24], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[25], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[26], s, X2, false); v2 = R.next(v2, K[27], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"children\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[37], s); if (X) X.p = null } else { v = R.next(v, K[38], s, X, false); v = R.next(v, K[39], s, X, false) };\nif (v?.t) v = R.force(v); last = $11 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[41]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[42], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"tech\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"irrigation\", K[43], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[44], s, X1, false); v1 = R.next(v1, K[45], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $5; X1 = { p: [\"cities\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[46], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[47], s, X1, false); v1 = R.next(v1, K[48], s, X1, false) };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = $7; X2 = { p: [\"growth-w\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 0.25, K[49], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[50], s, X2, false); v2 = R.next(v2, K[51], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[52], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[53], s, X1, false); v1 = R.next(v1, K[54], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[55], s, X, false) }\nelse { v = R.next(v, K[56], s, X); v = R.next(v, K[57], s, X, false) };\nif (v?.t) v = R.force(v); last = $12 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[59]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[60], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"tech\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"sailing\", K[61], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[62], s, X1, false); v1 = R.next(v1, K[63], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $6; X1 = { p: [\"scouts\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[64], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[65], s, X1, false); v1 = R.next(v1, K[66], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[67], s, X, false) }\nelse { v = R.next(v, K[68], s, X); v = R.next(v, K[69], s, X, false) };\nif (v?.t) v = R.force(v); last = $13 = v }\ni = 3;\n{ let v, X; v = R.head(s, K[71]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[72], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"tech\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"astronomy\", K[73], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[74], s, X1, false); v1 = R.next(v1, K[75], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[76]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[77], v1.fn); v1 = (() => { let v2, X2; v2 = $5; X2 = { p: [\"cities\"] };\nif (R.plain(v2, \">=\", s)) { v2 = R.op(\">=\", v2, 3, K[78], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[79], s, X2, false); v2 = R.next(v2, K[80], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 14; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[81], s, X1, false) }\nelse { v1 = R.next(v1, K[82], s, X1); v1 = R.next(v1, K[83], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[84], s, X, false) }\nelse { v = R.next(v, K[85], s, X); v = R.next(v, K[86], s, X, false) };\nif (v?.t) v = R.force(v); last = $14 = v }\ni = 4;\n{ let v, X; v = $11; X = { p: [\"base\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $12, K[88], s); if (X) X.p = null } else { v = R.next(v, K[89], s, X, false); v = R.next(v, K[90], s, X, false, $12) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $13, K[91], s); if (X) X.p = null } else { v = R.next(v, K[92], s, X, false); v = R.next(v, K[93], s, X, false, $13) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $14, K[94], s); if (X) X.p = null } else { v = R.next(v, K[95], s, X, false); v = R.next(v, K[96], s, X, tail, $14) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14;
s.fn = (n, f) => { switch (n) {
    case "tech": if (f) $0 = f.v; else return { v: $0 }; return;
    case "mega": if (f) $1 = f.v; else return { v: $1 }; return;
    case "buildings": if (f) $2 = f.v; else return { v: $2 }; return;
    case "units": if (f) $3 = f.v; else return { v: $3 }; return;
    case "children": if (f) $4 = f.v; else return { v: $4 }; return;
    case "cities": if (f) $5 = f.v; else return { v: $5 }; return;
    case "scouts": if (f) $6 = f.v; else return { v: $6 }; return;
    case "growth-w": if (f) $7 = f.v; else return { v: $7 }; return;
    case "industry-w": if (f) $8 = f.v; else return { v: $8 }; return;
    case "commerce-w": if (f) $9 = f.v; else return { v: $9 }; return;
    case "wonders-w": if (f) $10 = f.v; else return { v: $10 }; return;
    case "base": if (i <= 0) return; if (f) $11 = f.v; else return { v: $11 }; return;
    case "irrigation": if (i <= 1) return; if (f) $12 = f.v; else return { v: $12 }; return;
    case "sailing": if (i <= 2) return; if (f) $13 = f.v; else return { v: $13 }; return;
    case "astronomy": if (i <= 3) return; if (f) $14 = f.v; else return { v: $14 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "tech", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "mega", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "buildings", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "units", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "children", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "cities", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "scouts", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "growth-w", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "industry-w", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, "commerce-w", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, "wonders-w", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["mega"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, (() => { let v1, X1; v1 = 4; X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = $10; X2 = { p: ["wonders-w"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 0.35, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["buildings"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 4; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $8; X3 = { p: ["industry-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.2, K[10], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[11], s, X3, false); v3 = R.next(v3, K[12], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["units"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 2; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $9; X3 = { p: ["commerce-w"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.2, K[22], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[23], s, X3, false); v3 = R.next(v3, K[24], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[25], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[26], s, X2, false); v2 = R.next(v2, K[27], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $4; X1 = { p: ["children"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[37], s); if (X) X.p = null } else { v = R.next(v, K[38], s, X, false); v = R.next(v, K[39], s, X, false) };
if (v?.t) v = R.force(v); last = $11 = v }
i = 1;
{ let v, X; v = R.head(s, K[41]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[42], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["tech"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "irrigation", K[43], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[44], s, X1, false); v1 = R.next(v1, K[45], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $5; X1 = { p: ["cities"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[46], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[47], s, X1, false); v1 = R.next(v1, K[48], s, X1, false) };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = $7; X2 = { p: ["growth-w"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 0.25, K[49], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[50], s, X2, false); v2 = R.next(v2, K[51], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[52], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[53], s, X1, false); v1 = R.next(v1, K[54], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[55], s, X, false) }
else { v = R.next(v, K[56], s, X); v = R.next(v, K[57], s, X, false) };
if (v?.t) v = R.force(v); last = $12 = v }
i = 2;
{ let v, X; v = R.head(s, K[59]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[60], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["tech"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "sailing", K[61], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[62], s, X1, false); v1 = R.next(v1, K[63], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $6; X1 = { p: ["scouts"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[64], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[65], s, X1, false); v1 = R.next(v1, K[66], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[67], s, X, false) }
else { v = R.next(v, K[68], s, X); v = R.next(v, K[69], s, X, false) };
if (v?.t) v = R.force(v); last = $13 = v }
i = 3;
{ let v, X; v = R.head(s, K[71]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[72], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["tech"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "astronomy", K[73], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[74], s, X1, false); v1 = R.next(v1, K[75], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[76]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[77], v1.fn); v1 = (() => { let v2, X2; v2 = $5; X2 = { p: ["cities"] };
if (R.plain(v2, ">=", s)) { v2 = R.op(">=", v2, 3, K[78], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[79], s, X2, false); v2 = R.next(v2, K[80], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 14; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[81], s, X1, false) }
else { v1 = R.next(v1, K[82], s, X1); v1 = R.next(v1, K[83], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[84], s, X, false) }
else { v = R.next(v, K[85], s, X); v = R.next(v, K[86], s, X, false) };
if (v?.t) v = R.force(v); last = $14 = v }
i = 4;
{ let v, X; v = $11; X = { p: ["base"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, $12, K[88], s); if (X) X.p = null } else { v = R.next(v, K[89], s, X, false); v = R.next(v, K[90], s, X, false, $12) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $13, K[91], s); if (X) X.p = null } else { v = R.next(v, K[92], s, X, false); v = R.next(v, K[93], s, X, false, $13) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $14, K[94], s); if (X) X.p = null } else { v = R.next(v, K[95], s, X, false); v = R.next(v, K[96], s, X, tail, $14) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"priority\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"delta\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"horizon\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"turns\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"complete\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"priority\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"delta\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"horizon\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"turns\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"complete\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"delta\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $0; X1 = { p: [\"priority\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 0.55, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[7]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[8], s, X1, false, $4);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[9].c, s), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "priority": if (f) $0 = f.v; else return { v: $0 }; return;
    case "delta": if (f) $1 = f.v; else return { v: $1 }; return;
    case "horizon": if (f) $2 = f.v; else return { v: $2 }; return;
    case "turns": if (f) $3 = f.v; else return { v: $3 }; return;
    case "complete": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "priority", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "delta", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "horizon", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "turns", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "complete", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["delta"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $0; X1 = { p: ["priority"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 0.55, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[7]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[8], s, X1, false, $4);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[9].c, s), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 0.35, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, 0.35, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"horizon\"] };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["horizon"] };
if (R.plain(v, "-", s)) { v = R.op("-", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15;\ns.fn = (n, f) => { switch (n) {\n    case \"cities\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"rivals-left\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"celestial\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"wonders\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"techs\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"prestige\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"treaties\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"gold\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"navigation\": if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"worlds\": if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"gate-target\": if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"conquest\": if (i <= 0) return; if (f) $11 = f.v; else return { v: $11 }; return;\n    case \"celestial-win\": if (i <= 1) return; if (f) $12 = f.v; else return { v: $12 }; return;\n    case \"federation\": if (i <= 2) return; if (f) $13 = f.v; else return { v: $13 }; return;\n    case \"discovery\": if (i <= 3) return; if (f) $14 = f.v; else return { v: $14 }; return;\n    case \"heritage\": if (i <= 4) return; if (f) $15 = f.v; else return { v: $15 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"cities\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"rivals-left\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"celestial\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"wonders\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"techs\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"prestige\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"treaties\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"gold\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"navigation\", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, \"worlds\", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, \"gate-target\", m, t);\ni = 0;\n{ let v, X; v = $1; X = { p: [\"rivals-left\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (v?.t) v = R.force(v); last = $11 = v }\ni = 1;\n{ let v, X; v = $0; X = { p: [\"cities\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 3, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[8], s, X, false) };\nv = R.sendName(v, K[9], s, X, false, $2);\nif (v?.t) v = R.force(v); last = $12 = v }\ni = 2;\n{ let v, X; v = $0; X = { p: [\"cities\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 3, K[11], s); if (X) X.p = null } else { v = R.next(v, K[12], s, X, false); v = R.next(v, K[13], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[14], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $6; X1 = { p: [\"treaties\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 3, K[15], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[16], s, X1, false); v1 = R.next(v1, K[17], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[18], s, false); X = null } else v = R.next(v, K[19], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[20], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $7; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 180, K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[24], s, false); X = null } else v = R.next(v, K[25], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[26], s, X, false) };\nv = R.sendName(v, K[27], s, X, false, $8);\nif (v?.t) v = R.force(v); last = $13 = v }\ni = 3;\n{ let v, X; v = $0; X = { p: [\"cities\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 3, K[29], s); if (X) X.p = null } else { v = R.next(v, K[30], s, X, false); v = R.next(v, K[31], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[32], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"techs\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 5, K[33], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[34], s, X1, false); v1 = R.next(v1, K[35], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[36], s, false); X = null } else v = R.next(v, K[37], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[38], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $10; X1 = { p: [\"gate-target\"] };\nif (R.plain(v1, \">\", s)) { v1 = R.op(\">\", v1, 0, K[39], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[40], s, X1, false); v1 = R.next(v1, K[41], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[42], s, false); X = null } else v = R.next(v, K[43], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[44], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $9; X1 = { p: [\"worlds\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, $10, K[45], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[46], s, X1, false); v1 = R.next(v1, K[47], s, X1, false, $10) }; return v1?.t ? R.force(v1) : v1 })(), K[48], s, false); X = null } else v = R.next(v, K[49], s, X, false);\nif (v?.t) v = R.force(v); last = $14 = v }\ni = 4;\n{ let v, X; v = $0; X = { p: [\"cities\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 3, K[51], s); if (X) X.p = null } else { v = R.next(v, K[52], s, X, false); v = R.next(v, K[53], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[54], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"wonders\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 4, K[55], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[56], s, X1, false); v1 = R.next(v1, K[57], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[58], s, false); X = null } else v = R.next(v, K[59], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[60], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"techs\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 5, K[61], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[62], s, X1, false); v1 = R.next(v1, K[63], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[64], s, false); X = null } else v = R.next(v, K[65], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[66], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $5; X1 = { p: [\"prestige\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 180, K[67], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[68], s, X1, false); v1 = R.next(v1, K[69], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[70], s, false); X = null } else v = R.next(v, K[71], s, X, false);\nif (v?.t) v = R.force(v); last = $15 = v }\ni = 5;\n{ let v, X; v = R.make(K[73].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15;
s.fn = (n, f) => { switch (n) {
    case "cities": if (f) $0 = f.v; else return { v: $0 }; return;
    case "rivals-left": if (f) $1 = f.v; else return { v: $1 }; return;
    case "celestial": if (f) $2 = f.v; else return { v: $2 }; return;
    case "wonders": if (f) $3 = f.v; else return { v: $3 }; return;
    case "techs": if (f) $4 = f.v; else return { v: $4 }; return;
    case "prestige": if (f) $5 = f.v; else return { v: $5 }; return;
    case "treaties": if (f) $6 = f.v; else return { v: $6 }; return;
    case "gold": if (f) $7 = f.v; else return { v: $7 }; return;
    case "navigation": if (f) $8 = f.v; else return { v: $8 }; return;
    case "worlds": if (f) $9 = f.v; else return { v: $9 }; return;
    case "gate-target": if (f) $10 = f.v; else return { v: $10 }; return;
    case "conquest": if (i <= 0) return; if (f) $11 = f.v; else return { v: $11 }; return;
    case "celestial-win": if (i <= 1) return; if (f) $12 = f.v; else return { v: $12 }; return;
    case "federation": if (i <= 2) return; if (f) $13 = f.v; else return { v: $13 }; return;
    case "discovery": if (i <= 3) return; if (f) $14 = f.v; else return { v: $14 }; return;
    case "heritage": if (i <= 4) return; if (f) $15 = f.v; else return { v: $15 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "cities", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "rivals-left", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "celestial", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "wonders", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "techs", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "prestige", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "treaties", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "gold", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "navigation", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, "worlds", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, "gate-target", m, t);
i = 0;
{ let v, X; v = $1; X = { p: ["rivals-left"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (v?.t) v = R.force(v); last = $11 = v }
i = 1;
{ let v, X; v = $0; X = { p: ["cities"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 3, K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[8], s, X, false) };
v = R.sendName(v, K[9], s, X, false, $2);
if (v?.t) v = R.force(v); last = $12 = v }
i = 2;
{ let v, X; v = $0; X = { p: ["cities"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 3, K[11], s); if (X) X.p = null } else { v = R.next(v, K[12], s, X, false); v = R.next(v, K[13], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[14], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $6; X1 = { p: ["treaties"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 3, K[15], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[16], s, X1, false); v1 = R.next(v1, K[17], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[18], s, false); X = null } else v = R.next(v, K[19], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[20], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $7; X1 = { p: ["gold"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 180, K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[24], s, false); X = null } else v = R.next(v, K[25], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[26], s, X, false) };
v = R.sendName(v, K[27], s, X, false, $8);
if (v?.t) v = R.force(v); last = $13 = v }
i = 3;
{ let v, X; v = $0; X = { p: ["cities"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 3, K[29], s); if (X) X.p = null } else { v = R.next(v, K[30], s, X, false); v = R.next(v, K[31], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[32], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $4; X1 = { p: ["techs"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 5, K[33], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[34], s, X1, false); v1 = R.next(v1, K[35], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[36], s, false); X = null } else v = R.next(v, K[37], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[38], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $10; X1 = { p: ["gate-target"] };
if (R.plain(v1, ">", s)) { v1 = R.op(">", v1, 0, K[39], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[40], s, X1, false); v1 = R.next(v1, K[41], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[42], s, false); X = null } else v = R.next(v, K[43], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[44], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $9; X1 = { p: ["worlds"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, $10, K[45], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[46], s, X1, false); v1 = R.next(v1, K[47], s, X1, false, $10) }; return v1?.t ? R.force(v1) : v1 })(), K[48], s, false); X = null } else v = R.next(v, K[49], s, X, false);
if (v?.t) v = R.force(v); last = $14 = v }
i = 4;
{ let v, X; v = $0; X = { p: ["cities"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 3, K[51], s); if (X) X.p = null } else { v = R.next(v, K[52], s, X, false); v = R.next(v, K[53], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[54], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $3; X1 = { p: ["wonders"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 4, K[55], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[56], s, X1, false); v1 = R.next(v1, K[57], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[58], s, false); X = null } else v = R.next(v, K[59], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[60], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $4; X1 = { p: ["techs"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 5, K[61], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[62], s, X1, false); v1 = R.next(v1, K[63], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[64], s, false); X = null } else v = R.next(v, K[65], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[66], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, (() => { let v1, X1; v1 = $5; X1 = { p: ["prestige"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 180, K[67], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[68], s, X1, false); v1 = R.next(v1, K[69], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[70], s, false); X = null } else v = R.next(v, K[71], s, X, false);
if (v?.t) v = R.force(v); last = $15 = v }
i = 5;
{ let v, X; v = R.make(K[73].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"treaties\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["treaties"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gold\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 180, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gold"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 180, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"techs\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["techs"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gate-target\"] };\nif (R.plain(v, \">\", s)) { v = R.op(\">\", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gate-target"] };
if (R.plain(v, ">", s)) { v = R.op(">", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"worlds\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["worlds"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"wonders\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["wonders"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"prestige\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 180, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["prestige"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 180, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"xp\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"xp\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"xp\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 10, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v1.fn); v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"xp\"] };\nif (R.plain(v2, \">=\", s)) { v2 = R.op(\">=\", v2, 6, K[8], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[9], s, X2, false); v2 = R.next(v2, K[10], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[11]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v2.fn); v2 = (() => { let v3, X3; v3 = $0; X3 = { p: [\"xp\"] };\nif (R.plain(v3, \">=\", s)) { v3 = R.op(\">=\", v3, 3, K[13], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[14], s, X3, false); v3 = R.next(v3, K[15], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[16], s, X2, tail) }\nelse { v2 = R.next(v2, K[17], s, X2); v2 = R.next(v2, K[18], s, X2, tail) }; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[19], s, X1, tail) }\nelse { v1 = R.next(v1, K[20], s, X1); v1 = R.next(v1, K[21], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[22], s, X, tail) }\nelse { v = R.next(v, K[23], s, X); v = R.next(v, K[24], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "xp": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "xp", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["xp"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 10, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v1.fn); v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["xp"] };
if (R.plain(v2, ">=", s)) { v2 = R.op(">=", v2, 6, K[8], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[9], s, X2, false); v2 = R.next(v2, K[10], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[11]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v2.fn); v2 = (() => { let v3, X3; v3 = $0; X3 = { p: ["xp"] };
if (R.plain(v3, ">=", s)) { v3 = R.op(">=", v3, 3, K[13], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[14], s, X3, false); v3 = R.next(v3, K[15], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[16], s, X2, tail) }
else { v2 = R.next(v2, K[17], s, X2); v2 = R.next(v2, K[18], s, X2, tail) }; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[19], s, X1, tail) }
else { v1 = R.next(v1, K[20], s, X1); v1 = R.next(v1, K[21], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[22], s, X, tail) }
else { v = R.next(v, K[23], s, X); v = R.next(v, K[24], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"xp\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"attacking\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"defeated\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"xp\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"attacking\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"defeated\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"xp\"] };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = R.head(s, K[1]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v2.fn); v2 = R.bang1((() => { let v3, X3; v3 = $1; X3 = null; return v3?.t ? R.force(v3) : v3 })(), K[3], s); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 2; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[4], s, X2, false) }\nelse { v2 = R.next(v2, K[5], s, X2); v2 = R.next(v2, K[6], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[7], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[8], s, X1, false); v1 = R.next(v1, K[9], s, X1, false) };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = R.head(s, K[10]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v2.fn); v2 = R.bang1((() => { let v3, X3; v3 = $2; X3 = null; return v3?.t ? R.force(v3) : v3 })(), K[12], s); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 2; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[13], s, X2, false) }\nelse { v2 = R.next(v2, K[14], s, X2); v2 = R.next(v2, K[15], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[19], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 12, K[20], s, tail); X = null } else v = R.next(v, K[21], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "xp": if (f) $0 = f.v; else return { v: $0 }; return;
    case "attacking": if (f) $1 = f.v; else return { v: $1 }; return;
    case "defeated": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "xp", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "attacking", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "defeated", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["xp"] };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = R.head(s, K[1]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v2.fn); v2 = R.bang1((() => { let v3, X3; v3 = $1; X3 = null; return v3?.t ? R.force(v3) : v3 })(), K[3], s); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 2; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[4], s, X2, false) }
else { v2 = R.next(v2, K[5], s, X2); v2 = R.next(v2, K[6], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[7], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[8], s, X1, false); v1 = R.next(v1, K[9], s, X1, false) };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = R.head(s, K[10]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v2.fn); v2 = R.bang1((() => { let v3, X3; v3 = $2; X3 = null; return v3?.t ? R.force(v3) : v3 })(), K[12], s); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 2; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[13], s, X2, false) }
else { v2 = R.next(v2, K[14], s, X2); v2 = R.next(v2, K[15], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[19], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 12, K[20], s, tail); X = null } else v = R.next(v, K[21], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 12; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 12; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"navigation\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"market\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"library\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"granary\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kind\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"navigation\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"market\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"library\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"granary\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"kind\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return;
    case "navigation": if (f) $1 = f.v; else return { v: $1 }; return;
    case "market": if (f) $2 = f.v; else return { v: $2 }; return;
    case "library": if (f) $3 = f.v; else return { v: $3 }; return;
    case "granary": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kind", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "navigation", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "market", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "library", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "granary", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["kind"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"commerce\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "commerce"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"knowledge\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "knowledge"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 1; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 1; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"foundry\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"ore\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"press\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"library\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"waterworks\": if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"pop\": if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"archive\": if (f) $10 = f.v; else return { v: $10 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"foundry\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"ore\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"press\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"library\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"waterworks\", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, \"pop\", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, \"archive\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "foundry": if (f) $4 = f.v; else return { v: $4 }; return;
    case "ore": if (f) $5 = f.v; else return { v: $5 }; return;
    case "press": if (f) $6 = f.v; else return { v: $6 }; return;
    case "library": if (f) $7 = f.v; else return { v: $7 }; return;
    case "waterworks": if (f) $8 = f.v; else return { v: $8 }; return;
    case "pop": if (f) $9 = f.v; else return { v: $9 }; return;
    case "archive": if (f) $10 = f.v; else return { v: $10 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "foundry", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "ore", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "press", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "library", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "waterworks", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, "pop", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, "archive", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"waterworks\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["waterworks"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"foundry\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["foundry"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 2; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 2; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"ore\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["ore"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"waterworks\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[7], s, X, tail) }\nelse { v = R.next(v, K[8], s, X); v = R.next(v, K[9], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["waterworks"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[7], s, X, tail) }
else { v = R.next(v, K[8], s, X); v = R.next(v, K[9], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"pop\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["pop"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"science\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[5].c.items[0].chain, s), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["science"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[5].c.items[0].chain, s), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"press\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["press"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 3; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 3; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"archive\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["archive"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 1; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 1; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"press\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["press"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"leader\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"treaties\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"war\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"pop\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"hills\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"water\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"library\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"monument\": if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"leader\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"treaties\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"war\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"pop\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"hills\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"water\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"library\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"monument\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"leader\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "leader": if (f) $0 = f.v; else return { v: $0 }; return;
    case "treaties": if (f) $1 = f.v; else return { v: $1 }; return;
    case "war": if (f) $2 = f.v; else return { v: $2 }; return;
    case "pop": if (f) $3 = f.v; else return { v: $3 }; return;
    case "hills": if (f) $4 = f.v; else return { v: $4 }; return;
    case "water": if (f) $5 = f.v; else return { v: $5 }; return;
    case "library": if (f) $6 = f.v; else return { v: $6 }; return;
    case "monument": if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "leader", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "treaties", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "war", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "pop", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "hills", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "water", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "library", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "monument", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["leader"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"hatshepsut\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "hatshepsut"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"ashoka\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "ashoka"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"mansa\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "mansa"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"sejong\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "sejong"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"pachacuti\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "pachacuti"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"qin\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "qin"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"cyrus\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "cyrus"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"wu\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "wu"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"suleiman\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "suleiman"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"nzinga\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "nzinga"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"kamehameha\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "kamehameha"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"water\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["water"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"tokugawa\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "tokugawa"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }\nelse { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }
else { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"treaties\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["treaties"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"saladin\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "saladin"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"hills\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["hills"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"library\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"library\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("library") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("library") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"ahuizotl\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "ahuizotl"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"water\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["water"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"water\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["water"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"eleanor\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "eleanor"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"monument\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"monument\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("monument") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("monument") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"treaties\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["treaties"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"storehouse\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"farms\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"academy\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"library\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"hospice\": if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"pop\": if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"steelworks\": if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"ore\": if (f) $11 = f.v; else return { v: $11 }; return;\n    case \"foundry\": if (f) $12 = f.v; else return { v: $12 }; return;\n    case \"mint\": if (f) $13 = f.v; else return { v: $13 }; return;\n    case \"market\": if (f) $14 = f.v; else return { v: $14 }; return;\n    case \"treaties\": if (f) $15 = f.v; else return { v: $15 }; return;\n    case \"broadcast\": if (f) $16 = f.v; else return { v: $16 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"storehouse\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"farms\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"academy\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"library\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"hospice\", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, \"pop\", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, \"steelworks\", m, t); $11 = g[11] ? R.force(g[11]) : R.missing(d, \"ore\", m, t); $12 = g[12] ? R.force(g[12]) : R.missing(d, \"foundry\", m, t); $13 = g[13] ? R.force(g[13]) : R.missing(d, \"mint\", m, t); $14 = g[14] ? R.force(g[14]) : R.missing(d, \"market\", m, t); $15 = g[15] ? R.force(g[15]) : R.missing(d, \"treaties\", m, t); $16 = g[16] ? R.force(g[16]) : R.missing(d, \"broadcast\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "storehouse": if (f) $4 = f.v; else return { v: $4 }; return;
    case "farms": if (f) $5 = f.v; else return { v: $5 }; return;
    case "academy": if (f) $6 = f.v; else return { v: $6 }; return;
    case "library": if (f) $7 = f.v; else return { v: $7 }; return;
    case "hospice": if (f) $8 = f.v; else return { v: $8 }; return;
    case "pop": if (f) $9 = f.v; else return { v: $9 }; return;
    case "steelworks": if (f) $10 = f.v; else return { v: $10 }; return;
    case "ore": if (f) $11 = f.v; else return { v: $11 }; return;
    case "foundry": if (f) $12 = f.v; else return { v: $12 }; return;
    case "mint": if (f) $13 = f.v; else return { v: $13 }; return;
    case "market": if (f) $14 = f.v; else return { v: $14 }; return;
    case "treaties": if (f) $15 = f.v; else return { v: $15 }; return;
    case "broadcast": if (f) $16 = f.v; else return { v: $16 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "storehouse", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "farms", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "academy", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "library", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "hospice", m, t); $9 = g[9] ? R.force(g[9]) : R.missing(d, "pop", m, t); $10 = g[10] ? R.force(g[10]) : R.missing(d, "steelworks", m, t); $11 = g[11] ? R.force(g[11]) : R.missing(d, "ore", m, t); $12 = g[12] ? R.force(g[12]) : R.missing(d, "foundry", m, t); $13 = g[13] ? R.force(g[13]) : R.missing(d, "mint", m, t); $14 = g[14] ? R.force(g[14]) : R.missing(d, "market", m, t); $15 = g[15] ? R.force(g[15]) : R.missing(d, "treaties", m, t); $16 = g[16] ? R.force(g[16]) : R.missing(d, "broadcast", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"storehouse\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["storehouse"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"hospice\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["hospice"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 4; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }\nelse { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 4; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }
else { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"pop\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["pop"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"steelworks\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["steelworks"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 3; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[4].c.items[0].chain, s), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 3; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[4].c.items[0].chain, s), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"foundry\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["foundry"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"mint\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["mint"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 2; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[4]), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 2; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[4]), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"academy\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["academy"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"broadcast\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["broadcast"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"academy\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["academy"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"crops\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"craft\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"trade\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"study\": if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"crops\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"craft\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"trade\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"study\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "crops": if (f) $4 = f.v; else return { v: $4 }; return;
    case "craft": if (f) $5 = f.v; else return { v: $5 }; return;
    case "trade": if (f) $6 = f.v; else return { v: $6 }; return;
    case "study": if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "crops", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "craft", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "trade", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "study", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"science\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"gold\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"injury\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"legacy\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"focus\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"preference\": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"lasting\": if (i <= 1) return; if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"immediate\": if (i <= 2) return; if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"science\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"gold\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"injury\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"legacy\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = $4; X = { p: [\"focus\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[6]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: [\"legacy\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"\", K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 8; X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = R.head(s, K[11]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v2.fn); v2 = (() => { let v3, X3; v3 = $3; X3 = { p: [\"legacy\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, $5, K[13], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[14], s, X3, false); v3 = R.next(v3, K[15], s, X3, false, $5) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 8; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[16], s, X2, false) }\nelse { v2 = R.next(v2, K[17], s, X2); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[22], s, X, false) }\nelse { v = R.next(v, K[23], s, X); v = R.next(v, K[24], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[26]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[27], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"science\", K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[31]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[32], v1.fn); v1 = (() => { let v2, X2; v2 = $4; X2 = { p: [\"focus\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"commerce\", K[33], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[34], s, X2, false); v2 = R.next(v2, K[35], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = $1; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[36], s, X1, false) }\nelse { v1 = R.next(v1, K[37], s, X1); v1 = R.next(v1, K[38], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[39], s, X, false) }\nelse { v = R.next(v, K[40], s, X); v = R.next(v, K[41], s, X, false) };\nif (v?.t) v = R.force(v); last = $7 = v }\ni = 3;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"science\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[43], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[44], s, X1, false); v1 = R.next(v1, K[45], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $1, K[46], s); if (X) X.p = null } else { v = R.next(v, K[47], s, X, false); v = R.next(v, K[48], s, X, false, $1) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, $2, K[49], s); if (X) X.p = null } else { v = R.next(v, K[50], s, X, false); v = R.next(v, K[51], s, X, false, $2) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $7, K[52], s); if (X) X.p = null } else { v = R.next(v, K[53], s, X, false); v = R.next(v, K[54], s, X, false, $7) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $6, K[55], s); if (X) X.p = null } else { v = R.next(v, K[56], s, X, false); v = R.next(v, K[57], s, X, tail, $6) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "science": if (f) $0 = f.v; else return { v: $0 }; return;
    case "gold": if (f) $1 = f.v; else return { v: $1 }; return;
    case "injury": if (f) $2 = f.v; else return { v: $2 }; return;
    case "legacy": if (f) $3 = f.v; else return { v: $3 }; return;
    case "focus": if (f) $4 = f.v; else return { v: $4 }; return;
    case "preference": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return;
    case "lasting": if (i <= 1) return; if (f) $6 = f.v; else return { v: $6 }; return;
    case "immediate": if (i <= 2) return; if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "science", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "gold", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "injury", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "legacy", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = $4; X = { p: ["focus"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $5 = v }
i = 1;
{ let v, X; v = R.head(s, K[6]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: ["legacy"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "", K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 8; X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = R.head(s, K[11]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v2.fn); v2 = (() => { let v3, X3; v3 = $3; X3 = { p: ["legacy"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, $5, K[13], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[14], s, X3, false); v3 = R.next(v3, K[15], s, X3, false, $5) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 8; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[16], s, X2, false) }
else { v2 = R.next(v2, K[17], s, X2); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[22], s, X, false) }
else { v = R.next(v, K[23], s, X); v = R.next(v, K[24], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 2;
{ let v, X; v = R.head(s, K[26]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[27], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "science", K[28], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[29], s, X1, false); v1 = R.next(v1, K[30], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[31]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[32], v1.fn); v1 = (() => { let v2, X2; v2 = $4; X2 = { p: ["focus"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "commerce", K[33], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[34], s, X2, false); v2 = R.next(v2, K[35], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = $1; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[36], s, X1, false) }
else { v1 = R.next(v1, K[37], s, X1); v1 = R.next(v1, K[38], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[39], s, X, false) }
else { v = R.next(v, K[40], s, X); v = R.next(v, K[41], s, X, false) };
if (v?.t) v = R.force(v); last = $7 = v }
i = 3;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["science"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[43], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[44], s, X1, false); v1 = R.next(v1, K[45], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, $1, K[46], s); if (X) X.p = null } else { v = R.next(v, K[47], s, X, false); v = R.next(v, K[48], s, X, false, $1) };
if (R.plain(v, "-", s)) { v = R.op("-", v, $2, K[49], s); if (X) X.p = null } else { v = R.next(v, K[50], s, X, false); v = R.next(v, K[51], s, X, false, $2) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $7, K[52], s); if (X) X.p = null } else { v = R.next(v, K[53], s, X, false); v = R.next(v, K[54], s, X, false, $7) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $6, K[55], s); if (X) X.p = null } else { v = R.next(v, K[56], s, X, false); v = R.next(v, K[57], s, X, tail, $6) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"attacker\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"target\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"city\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"attacker\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"target\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"city\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"attacker\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "attacker": if (f) $0 = f.v; else return { v: $0 }; return;
    case "target": if (f) $1 = f.v; else return { v: $1 }; return;
    case "city": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "attacker", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "target", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "city", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["attacker"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"spearman\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "spearman"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 14; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }\nelse { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 14; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }
else { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"or\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"or\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[2].c.items[0].chain, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("or") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("or") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[2].c.items[0].chain, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"target\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, \"cavalry\", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["target"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, "cavalry", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"target\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, \"knight\", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["target"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, "knight", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"swordsman\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "swordsman"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"crossbow\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "crossbow"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"knight\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "knight"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"trebuchet\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "trebuchet"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"musketeer\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "musketeer"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"cannon\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "cannon"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"city\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"city\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("city") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("city") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 25; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 25; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"war\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"attack\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"defense\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"range\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"cost\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"matching\": if (f) $6 = f.v; else return { v: $6 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kind\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"war\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"attack\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"defense\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"range\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"cost\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"matching\", m, t);\ni = 0;\n{ let v, X; v = 7; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[2], s, X1, false, $1);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[3].c, s), K[4], s, false); X1 = null } else v1 = R.next(v1, K[5], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $2; X2 = { p: [\"attack\"] };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, $3, K[9], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[10], s, X2, false); v2 = R.next(v2, K[11], s, X2, false, $3) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"/\", s)) { v1 = R.op(\"/\", v1, 12, K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[15], s); if (X) X.p = null } else { v = R.next(v, K[16], s, X, false); v = R.next(v, K[17], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"range\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[18], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[19], s, X1, false); v1 = R.next(v1, K[20], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[21], s); if (X) X.p = null } else { v = R.next(v, K[22], s, X, false); v = R.next(v, K[23], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $5; X1 = { p: [\"cost\"] };\nif (R.plain(v1, \"/\", s)) { v1 = R.op(\"/\", v1, 9, K[24], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[25], s, X1, false); v1 = R.next(v1, K[26], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[27], s); if (X) X.p = null } else { v = R.next(v, K[28], s, X, false); v = R.next(v, K[29], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $6; X1 = { p: [\"matching\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 5, K[30], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[31], s, X1, false); v1 = R.next(v1, K[32], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[33], s); if (X) X.p = null } else { v = R.next(v, K[34], s, X, false); v = R.next(v, K[35], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return;
    case "war": if (f) $1 = f.v; else return { v: $1 }; return;
    case "attack": if (f) $2 = f.v; else return { v: $2 }; return;
    case "defense": if (f) $3 = f.v; else return { v: $3 }; return;
    case "range": if (f) $4 = f.v; else return { v: $4 }; return;
    case "cost": if (f) $5 = f.v; else return { v: $5 }; return;
    case "matching": if (f) $6 = f.v; else return { v: $6 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kind", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "war", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "attack", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "defense", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "range", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "cost", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "matching", m, t);
i = 0;
{ let v, X; v = 7; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[2], s, X1, false, $1);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[3].c, s), K[4], s, false); X1 = null } else v1 = R.next(v1, K[5], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[6], s); if (X) X.p = null } else { v = R.next(v, K[7], s, X, false); v = R.next(v, K[8], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $2; X2 = { p: ["attack"] };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, $3, K[9], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[10], s, X2, false); v2 = R.next(v2, K[11], s, X2, false, $3) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "/", s)) { v1 = R.op("/", v1, 12, K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[15], s); if (X) X.p = null } else { v = R.next(v, K[16], s, X, false); v = R.next(v, K[17], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $4; X1 = { p: ["range"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[18], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[19], s, X1, false); v1 = R.next(v1, K[20], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[21], s); if (X) X.p = null } else { v = R.next(v, K[22], s, X, false); v = R.next(v, K[23], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $5; X1 = { p: ["cost"] };
if (R.plain(v1, "/", s)) { v1 = R.op("/", v1, 9, K[24], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[25], s, X1, false); v1 = R.next(v1, K[26], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[27], s); if (X) X.p = null } else { v = R.next(v, K[28], s, X, false); v = R.next(v, K[29], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $6; X1 = { p: ["matching"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 5, K[30], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[31], s, X1, false); v1 = R.next(v1, K[32], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[33], s); if (X) X.p = null } else { v = R.next(v, K[34], s, X, false); v = R.next(v, K[35], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"attack\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"defense\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"range\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"focus\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"attack\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"defense\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"range\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"attack\"] };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, $2, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $2) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"/\", s)) { v1 = R.op(\"/\", v1, 8, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $3, K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false, $3) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[10]); X2 = { p: [\"strategy-weights\"] };\nv2 = R.sendName(v2, K[11], s, X2, false, $0); return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 1, K[12], s, false); X1 = null } else v1 = R.next(v1, K[13], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[14], s); if (X) X.p = null } else { v = R.next(v, K[15], s, X, false); v = R.next(v, K[16], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return;
    case "attack": if (f) $1 = f.v; else return { v: $1 }; return;
    case "defense": if (f) $2 = f.v; else return { v: $2 }; return;
    case "range": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "focus", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "attack", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "defense", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "range", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["attack"] };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, $2, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $2) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "/", s)) { v1 = R.op("/", v1, 8, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, $3, K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false, $3) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[10]); X2 = { p: ["strategy-weights"] };
v2 = R.sendName(v2, K[11], s, X2, false, $0); return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 1, K[12], s, false); X1 = null } else v1 = R.next(v1, K[13], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[14], s); if (X) X.p = null } else { v = R.next(v, K[15], s, X, false); v = R.next(v, K[16], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"old-cost\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"new-cost\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"old-cost\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"new-cost\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"new-cost\"] };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $0, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $0) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[7], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 10, K[8], s, tail); X = null } else v = R.next(v, K[9], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "old-cost": if (f) $0 = f.v; else return { v: $0 }; return;
    case "new-cost": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "old-cost", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "new-cost", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["new-cost"] };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $0, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false, $0) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[7], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 10, K[8], s, tail); X = null } else v = R.next(v, K[9], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 10; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 10; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"terrain\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"mounted\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"fortified\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"base\": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"terrain\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"mounted\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"fortified\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"terrain\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $3 = v }\ni = 1;\n{ let v, X; v = (() => { let v1, X1; v1 = R.head(s, K[6]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[7], s, X1, false, $1);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[8].c, s), K[9], s, false); X1 = null } else v1 = R.next(v1, K[10], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[11]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[12], s, X1, false, $2);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[13].c, s), K[14], s, false); X1 = null } else v1 = R.next(v1, K[15], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "terrain": if (f) $0 = f.v; else return { v: $0 }; return;
    case "mounted": if (f) $1 = f.v; else return { v: $1 }; return;
    case "fortified": if (f) $2 = f.v; else return { v: $2 }; return;
    case "base": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "terrain", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "mounted", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "fortified", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["terrain"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $3 = v }
i = 1;
{ let v, X; v = (() => { let v1, X1; v1 = R.head(s, K[6]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[7], s, X1, false, $1);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[8].c, s), K[9], s, false); X1 = null } else v1 = R.next(v1, K[10], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[11]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[12], s, X1, false, $2);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[13].c, s), K[14], s, false); X1 = null } else v1 = R.next(v1, K[15], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 11; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 11; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 9; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 9; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"neighbors\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"bond\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"neighbors\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"bond\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"neighbors\"] };\n{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push(\"min\") } else v2 = R.next(v2, K[1], s, X2, false) };\nif (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 2, K[2], s, false); X2 = null } else v2 = R.next(v2, K[3], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 3, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"bond\"] };\n{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push(\"min\") } else v2 = R.next(v2, K[7], s, X2, false) };\nif (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 3, K[8], s, false); X2 = null } else v2 = R.next(v2, K[9], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "neighbors": if (f) $0 = f.v; else return { v: $0 }; return;
    case "bond": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "neighbors", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "bond", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["neighbors"] };
{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push("min") } else v2 = R.next(v2, K[1], s, X2, false) };
if (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 2, K[2], s, false); X2 = null } else v2 = R.next(v2, K[3], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 3, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["bond"] };
{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push("min") } else v2 = R.next(v2, K[7], s, X2, false) };
if (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 3, K[8], s, false); X2 = null } else v2 = R.next(v2, K[9], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"cities\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"quality\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"travel\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"war\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"cities\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"quality\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"travel\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"war\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = 3; X3 = null;\nif (R.plain(v3, \"-\", s)) { v3 = R.op(\"-\", v3, $0, K[1], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[2], s, X3, false); v3 = R.next(v3, K[3], s, X3, false, $0) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push(\"max\") } else v2 = R.next(v2, K[4], s, X2, false) };\nif (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 0, K[5], s, false); X2 = null } else v2 = R.next(v2, K[6], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 22, K[7], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[8], s, X1, false); v1 = R.next(v1, K[9], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: [\"quality\"] };\n{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push(\"min\") } else v2 = R.next(v2, K[10], s, X2, false) };\nif (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 70, K[11], s, false); X2 = null } else v2 = R.next(v2, K[12], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 0.45, K[13], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[14], s, X1, false); v1 = R.next(v1, K[15], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"travel\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[22], s); if (X) X.p = null } else { v = R.next(v, K[23], s, X, false); v = R.next(v, K[24], s, X, false) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = R.head(s, K[25]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[26], s, X1, false, $3);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[27].c, s), K[28], s, false); X1 = null } else v1 = R.next(v1, K[29], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[30], s); if (X) X.p = null } else { v = R.next(v, K[31], s, X, false); v = R.next(v, K[32], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[33], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[34], s, tail); X = null } else v = R.next(v, K[35], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "cities": if (f) $0 = f.v; else return { v: $0 }; return;
    case "quality": if (f) $1 = f.v; else return { v: $1 }; return;
    case "travel": if (f) $2 = f.v; else return { v: $2 }; return;
    case "war": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "cities", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "quality", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "travel", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "war", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = 3; X3 = null;
if (R.plain(v3, "-", s)) { v3 = R.op("-", v3, $0, K[1], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[2], s, X3, false); v3 = R.next(v3, K[3], s, X3, false, $0) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push("max") } else v2 = R.next(v2, K[4], s, X2, false) };
if (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 0, K[5], s, false); X2 = null } else v2 = R.next(v2, K[6], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 22, K[7], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[8], s, X1, false); v1 = R.next(v1, K[9], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $1; X2 = { p: ["quality"] };
{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push("min") } else v2 = R.next(v2, K[10], s, X2, false) };
if (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 70, K[11], s, false); X2 = null } else v2 = R.next(v2, K[12], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 0.45, K[13], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[14], s, X1, false); v1 = R.next(v1, K[15], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[16], s); if (X) X.p = null } else { v = R.next(v, K[17], s, X, false); v = R.next(v, K[18], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["travel"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[19], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[20], s, X1, false); v1 = R.next(v1, K[21], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[22], s); if (X) X.p = null } else { v = R.next(v, K[23], s, X, false); v = R.next(v, K[24], s, X, false) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = R.head(s, K[25]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[26], s, X1, false, $3);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[27].c, s), K[28], s, false); X1 = null } else v1 = R.next(v1, K[29], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[30], s); if (X) X.p = null } else { v = R.next(v, K[31], s, X, false); v = R.next(v, K[32], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[33], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[34], s, tail); X = null } else v = R.next(v, K[35], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 70; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 70; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"specialty\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"specialty\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"specialty\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "specialty": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "specialty", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["specialty"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"vanguard\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "vanguard"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"guardian\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "guardian"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"ranged\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"wounded\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"focus\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"ranged\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"wounded\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nv = R.sendName(v, K[2], s, X, false, $2);\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[3].c, s), K[4], s, tail); X = null } else v = R.next(v, K[5], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return;
    case "ranged": if (f) $1 = f.v; else return { v: $1 }; return;
    case "wounded": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "focus", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "ranged", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "wounded", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
v = R.sendName(v, K[2], s, X, false, $2);
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[3].c, s), K[4], s, tail); X = null } else v = R.next(v, K[5], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }\nelse { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }
else { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"or\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"or\") } else v = R.next(v, K[1], s, X, false) };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"ranged\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"ranged\") } else v = R.next(v, K[2], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("or") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("or") } else v = R.next(v, K[1], s, X, false) };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("ranged") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("ranged") } else v = R.next(v, K[2], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"focus\"] };\nif (R.plain(v, \"=\", s)) { v = R.op(\"=\", v, \"military\", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["focus"] };
if (R.plain(v, "=", s)) { v = R.op("=", v, "military", K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"edge\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"duration\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"edge\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"duration\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"edge\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 8, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"-\", s)) { v1 = R.op(\"-\", v1, (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $1; X3 = { p: [\"duration\"] };\n{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push(\"min\") } else v3 = R.next(v3, K[4], s, X3, false) };\nif (v3?.fn && !v3.recv && !v3.whole && !v3.fn.holds) { v3 = R.direct(v3, 10, K[5], s, false); X3 = null } else v3 = R.next(v3, K[6], s, X3, false); return v3?.t ? R.force(v3) : v3 })(); X2 = null;\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[13], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[14], s, false); X = null } else v = R.next(v, K[15], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[16], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 60, K[17], s, tail); X = null } else v = R.next(v, K[18], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "edge": if (f) $0 = f.v; else return { v: $0 }; return;
    case "duration": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "edge", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "duration", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["edge"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 8, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "-", s)) { v1 = R.op("-", v1, (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $1; X3 = { p: ["duration"] };
{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push("min") } else v3 = R.next(v3, K[4], s, X3, false) };
if (v3?.fn && !v3.recv && !v3.whole && !v3.fn.holds) { v3 = R.direct(v3, 10, K[5], s, false); X3 = null } else v3 = R.next(v3, K[6], s, X3, false); return v3?.t ? R.force(v3) : v3 })(); X2 = null;
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 2, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[13], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[14], s, false); X = null } else v = R.next(v, K[15], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[16], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 60, K[17], s, tail); X = null } else v = R.next(v, K[18], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 60; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 60; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"gardens\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"pyramid\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"farms\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"monument\": if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"gardens\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"pyramid\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"farms\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"monument\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "gardens": if (f) $4 = f.v; else return { v: $4 }; return;
    case "pyramid": if (f) $5 = f.v; else return { v: $5 }; return;
    case "farms": if (f) $6 = f.v; else return { v: $6 }; return;
    case "monument": if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "gardens", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "pyramid", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "farms", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "monument", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gardens\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gardens"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"farms\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["farms"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"pyramid\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["pyramid"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"ours\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"theirs\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"cost\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"ours\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"theirs\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"cost\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $0; X3 = { p: [\"ours\"] };\n{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push(\"min\") } else v3 = R.next(v3, K[1], s, X3, false) };\nv3 = R.sendName(v3, K[2], s, X3, false, $2); return v3?.t ? R.force(v3) : v3 })(); X2 = null;\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, (() => { let v3, X3; v3 = $1; X3 = { p: [\"theirs\"] };\n{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push(\"min\") } else v3 = R.next(v3, K[3], s, X3, false) };\nv3 = R.sendName(v3, K[4], s, X3, false, $2); return v3?.t ? R.force(v3) : v3 })(), K[5], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[6], s, X2, false); v2 = R.next(v2, K[7], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 0.6, K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[11], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, -36, K[12], s, false); X = null } else v = R.next(v, K[13], s, X, false);\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[14], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 24, K[15], s, tail); X = null } else v = R.next(v, K[16], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "ours": if (f) $0 = f.v; else return { v: $0 }; return;
    case "theirs": if (f) $1 = f.v; else return { v: $1 }; return;
    case "cost": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "ours", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "theirs", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "cost", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $0; X3 = { p: ["ours"] };
{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push("min") } else v3 = R.next(v3, K[1], s, X3, false) };
v3 = R.sendName(v3, K[2], s, X3, false, $2); return v3?.t ? R.force(v3) : v3 })(); X2 = null;
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, (() => { let v3, X3; v3 = $1; X3 = { p: ["theirs"] };
{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push("min") } else v3 = R.next(v3, K[3], s, X3, false) };
v3 = R.sendName(v3, K[4], s, X3, false, $2); return v3?.t ? R.force(v3) : v3 })(), K[5], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[6], s, X2, false); v2 = R.next(v2, K[7], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 0.6, K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[11], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, -36, K[12], s, false); X = null } else v = R.next(v, K[13], s, X, false);
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[14], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 24, K[15], s, tail); X = null } else v = R.next(v, K[16], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = -36; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = -36; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 24; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 24; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"turn\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"previous\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"milestones\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"turn\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"previous\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"milestones\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $0; X3 = { p: [\"turn\"] };\n{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push(\"max\") } else v3 = R.next(v3, K[1], s, X3, false) };\nv3 = R.sendName(v3, K[2], s, X3, false, $1); return v3?.t ? R.force(v3) : v3 })(); X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $2; X3 = { p: [\"milestones\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 5, K[3], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[4], s, X3, false); v3 = R.next(v3, K[5], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"min\") } else v1 = R.next(v1, K[9], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $0; X2 = { p: [\"turn\"] };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, 10, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[13], s, false); X1 = null } else v1 = R.next(v1, K[14], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "turn": if (f) $0 = f.v; else return { v: $0 }; return;
    case "previous": if (f) $1 = f.v; else return { v: $1 }; return;
    case "milestones": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "turn", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "previous", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "milestones", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $0; X3 = { p: ["turn"] };
{ const f = v3 instanceof Object && v3.f instanceof R.Fields ? v3.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v3 = f.v; if (X3?.p) X3.p.push("max") } else v3 = R.next(v3, K[1], s, X3, false) };
v3 = R.sendName(v3, K[2], s, X3, false, $1); return v3?.t ? R.force(v3) : v3 })(); X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $2; X3 = { p: ["milestones"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 5, K[3], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[4], s, X3, false); v3 = R.next(v3, K[5], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("min") } else v1 = R.next(v1, K[9], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $0; X2 = { p: ["turn"] };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, 10, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[13], s, false); X1 = null } else v1 = R.next(v1, K[14], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"turn\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 10, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["turn"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 10, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"prod\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["prod"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"science\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["science"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;\ns.fn = (n, f) => { switch (n) {\n    case \"grain\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"fish\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"ore\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"gems\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"exports\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"pacts\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"navigation\": if (f) $6 = f.v; else return { v: $6 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"grain\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"fish\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"ore\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"gems\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"exports\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"pacts\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"navigation\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;
s.fn = (n, f) => { switch (n) {
    case "grain": if (f) $0 = f.v; else return { v: $0 }; return;
    case "fish": if (f) $1 = f.v; else return { v: $1 }; return;
    case "ore": if (f) $2 = f.v; else return { v: $2 }; return;
    case "gems": if (f) $3 = f.v; else return { v: $3 }; return;
    case "exports": if (f) $4 = f.v; else return { v: $4 }; return;
    case "pacts": if (f) $5 = f.v; else return { v: $5 }; return;
    case "navigation": if (f) $6 = f.v; else return { v: $6 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "grain", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "fish", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "ore", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "gems", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "exports", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "pacts", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "navigation", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"grain\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[4].c.items[0].chain, s), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["grain"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[4].c.items[0].chain, s), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"fish\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["fish"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"ore\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["ore"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"gems\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[4]), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[8].c.items[0].chain, s), K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["gems"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[4]), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[8].c.items[0].chain, s), K[9], s); if (X) X.p = null } else { v = R.next(v, K[10], s, X, false); v = R.next(v, K[11], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"pacts\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["pacts"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"food\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"prod\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"gold\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"science\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"weights\": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"focus\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"food\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"prod\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"gold\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"science\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"strategy-weights\"] };\nv = R.sendName(v, K[2], s, X, false, $0);\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 1;\n{ let v, X; v = $1; X = { p: [\"food\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, (() => { let v1, X1; v1 = 1; X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $5; X3 = { p: [\"weights\"] };\nif (v3?.fn && !v3.recv && !v3.whole && !v3.fn.holds) { v3 = R.direct(v3, 2, K[4], s, false); X3 = null } else v3 = R.next(v3, K[5], s, X3, false); return v3?.t ? R.force(v3) : v3 })(); X2 = null;\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 0.25, K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"prod\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 2; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: [\"weights\"] };\nif (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 3, K[15], s, false); X4 = null } else v4 = R.next(v4, K[16], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.25, K[17], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[18], s, X3, false); v3 = R.next(v3, K[19], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[20], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[21], s, X2, false); v2 = R.next(v2, K[22], s, X2, false) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: [\"weights\"] };\nif (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 1, K[23], s, false); X4 = null } else v4 = R.next(v4, K[24], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.08, K[25], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[26], s, X3, false); v3 = R.next(v3, K[27], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[28], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[29], s, X2, false); v2 = R.next(v2, K[30], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[31], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[32], s, X1, false); v1 = R.next(v1, K[33], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[34], s); if (X) X.p = null } else { v = R.next(v, K[35], s, X, false); v = R.next(v, K[36], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 1; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: [\"weights\"] };\nif (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 6, K[37], s, false); X4 = null } else v4 = R.next(v4, K[38], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.15, K[39], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[40], s, X3, false); v3 = R.next(v3, K[41], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[42], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[43], s, X2, false); v2 = R.next(v2, K[44], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[45], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[46], s, X1, false); v1 = R.next(v1, K[47], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[48], s); if (X) X.p = null } else { v = R.next(v, K[49], s, X, false); v = R.next(v, K[50], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"science\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = 1; X2 = null;\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: [\"weights\"] };\nif (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 4, K[51], s, false); X4 = null } else v4 = R.next(v4, K[52], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 0.25, K[53], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[54], s, X3, false); v3 = R.next(v3, K[55], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[56], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[57], s, X2, false); v2 = R.next(v2, K[58], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[59], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[60], s, X1, false); v1 = R.next(v1, K[61], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[62], s); if (X) X.p = null } else { v = R.next(v, K[63], s, X, false); v = R.next(v, K[64], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return;
    case "food": if (f) $1 = f.v; else return { v: $1 }; return;
    case "prod": if (f) $2 = f.v; else return { v: $2 }; return;
    case "gold": if (f) $3 = f.v; else return { v: $3 }; return;
    case "science": if (f) $4 = f.v; else return { v: $4 }; return;
    case "weights": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "focus", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "food", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "prod", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "gold", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "science", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["strategy-weights"] };
v = R.sendName(v, K[2], s, X, false, $0);
if (v?.t) v = R.force(v); last = $5 = v }
i = 1;
{ let v, X; v = $1; X = { p: ["food"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, (() => { let v1, X1; v1 = 1; X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = (() => { let v3, X3; v3 = $5; X3 = { p: ["weights"] };
if (v3?.fn && !v3.recv && !v3.whole && !v3.fn.holds) { v3 = R.direct(v3, 2, K[4], s, false); X3 = null } else v3 = R.next(v3, K[5], s, X3, false); return v3?.t ? R.force(v3) : v3 })(); X2 = null;
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 0.25, K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[12], s); if (X) X.p = null } else { v = R.next(v, K[13], s, X, false); v = R.next(v, K[14], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["prod"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 2; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: ["weights"] };
if (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 3, K[15], s, false); X4 = null } else v4 = R.next(v4, K[16], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.25, K[17], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[18], s, X3, false); v3 = R.next(v3, K[19], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[20], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[21], s, X2, false); v2 = R.next(v2, K[22], s, X2, false) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: ["weights"] };
if (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 1, K[23], s, false); X4 = null } else v4 = R.next(v4, K[24], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.08, K[25], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[26], s, X3, false); v3 = R.next(v3, K[27], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[28], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[29], s, X2, false); v2 = R.next(v2, K[30], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[31], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[32], s, X1, false); v1 = R.next(v1, K[33], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[34], s); if (X) X.p = null } else { v = R.next(v, K[35], s, X, false); v = R.next(v, K[36], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["gold"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 1; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: ["weights"] };
if (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 6, K[37], s, false); X4 = null } else v4 = R.next(v4, K[38], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.15, K[39], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[40], s, X3, false); v3 = R.next(v3, K[41], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[42], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[43], s, X2, false); v2 = R.next(v2, K[44], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[45], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[46], s, X1, false); v1 = R.next(v1, K[47], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[48], s); if (X) X.p = null } else { v = R.next(v, K[49], s, X, false); v = R.next(v, K[50], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $4; X1 = { p: ["science"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = 1; X2 = null;
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = (() => { let v4, X4; v4 = $5; X4 = { p: ["weights"] };
if (v4?.fn && !v4.recv && !v4.whole && !v4.fn.holds) { v4 = R.direct(v4, 4, K[51], s, false); X4 = null } else v4 = R.next(v4, K[52], s, X4, false); return v4?.t ? R.force(v4) : v4 })(); X3 = null;
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 0.25, K[53], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[54], s, X3, false); v3 = R.next(v3, K[55], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[56], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[57], s, X2, false); v2 = R.next(v2, K[58], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[59], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[60], s, X1, false); v1 = R.next(v1, K[61], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[62], s); if (X) X.p = null } else { v = R.next(v, K[63], s, X, false); v = R.next(v, K[64], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"stock\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"pact\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"stock\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"pact\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"stock\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, 0, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[7], s, X1, false, $1);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[8].c, s), K[9], s, tail); X1 = null } else v1 = R.next(v1, K[10], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }\nelse { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "stock": if (f) $0 = f.v; else return { v: $0 }; return;
    case "pact": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "stock", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "pact", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["stock"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, 0, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[7], s, X1, false, $1);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[8].c, s), K[9], s, tail); X1 = null } else v1 = R.next(v1, K[10], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[11], s, X, tail) }
else { v = R.next(v, K[12], s, X); v = R.next(v, K[13], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"grain\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"fish\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"ore\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"gems\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"grain\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"fish\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"ore\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"gems\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"grain\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"fish\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 5, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"ore\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 8, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"gems\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 6, K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "grain": if (f) $0 = f.v; else return { v: $0 }; return;
    case "fish": if (f) $1 = f.v; else return { v: $1 }; return;
    case "ore": if (f) $2 = f.v; else return { v: $2 }; return;
    case "gems": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "grain", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "fish", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "ore", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "gems", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["grain"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["fish"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 5, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["ore"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 8, K[10], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[11], s, X1, false); v1 = R.next(v1, K[12], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[13], s); if (X) X.p = null } else { v = R.next(v, K[14], s, X, false); v = R.next(v, K[15], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["gems"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 6, K[16], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[17], s, X1, false); v1 = R.next(v1, K[18], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[19], s); if (X) X.p = null } else { v = R.next(v, K[20], s, X, false); v = R.next(v, K[21], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"income\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"travel\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"cities\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"income\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"travel\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"cities\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"income\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 0.8, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = $3; X3 = { p: [\"cities\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 4, K[4], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[5], s, X3, false); v3 = R.next(v3, K[6], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, (() => { let v3, X3; v3 = R.head(s, K[10]); X3 = { p: [\"if\"] };\nif (v3?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v3.fn); v3 = (() => { let v4, X4; v4 = $2; X4 = { p: [\"gold\"] };\nif (R.plain(v4, \">=\", s)) { v4 = R.op(\">=\", v4, 12, K[12], s); if (X4) X4.p = null } else { v4 = R.next(v4, K[13], s, X4, false); v4 = R.next(v4, K[14], s, X4, false) }; return v4?.t ? R.force(v4) : v4 })(); X3 = null;\n  if (v3 === true) { const s4 = s; { const s = { names: R.NONE, up: s4, depth: s4.depth, through: true, kup: s4 }; let v4, X4; v4 = 10; X4 = null; v3 = v4?.t ? R.force(v4) : v4 } } else if (v3 === false) { const s4 = s; { const s = { names: R.NONE, up: s4, depth: s4.depth, through: true, kup: s4 }; let v4, X4; v4 = 0; X4 = null; v3 = v4?.t ? R.force(v4) : v4 } } else v3 = R.next(v3, K[15], s, X3, false) }\nelse { v3 = R.next(v3, K[16], s, X3); v3 = R.next(v3, K[17], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[18], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[19], s, X2, false); v2 = R.next(v2, K[20], s, X2, false) };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, (() => { let v3, X3; v3 = $1; X3 = { p: [\"travel\"] };\nif (R.plain(v3, \"*\", s)) { v3 = R.op(\"*\", v3, 1.2, K[21], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[22], s, X3, false); v3 = R.next(v3, K[23], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[24], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[25], s, X2, false); v2 = R.next(v2, K[26], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"max\") } else v1 = R.next(v1, K[27], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 0, K[28], s, false); X1 = null } else v1 = R.next(v1, K[29], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[30], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 54, K[31], s, tail); X = null } else v = R.next(v, K[32], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "income": if (f) $0 = f.v; else return { v: $0 }; return;
    case "travel": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "cities": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "income", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "travel", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "cities", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["income"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 0.8, K[1], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[2], s, X2, false); v2 = R.next(v2, K[3], s, X2, false) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = $3; X3 = { p: ["cities"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 4, K[4], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[5], s, X3, false); v3 = R.next(v3, K[6], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, (() => { let v3, X3; v3 = R.head(s, K[10]); X3 = { p: ["if"] };
if (v3?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v3.fn); v3 = (() => { let v4, X4; v4 = $2; X4 = { p: ["gold"] };
if (R.plain(v4, ">=", s)) { v4 = R.op(">=", v4, 12, K[12], s); if (X4) X4.p = null } else { v4 = R.next(v4, K[13], s, X4, false); v4 = R.next(v4, K[14], s, X4, false) }; return v4?.t ? R.force(v4) : v4 })(); X3 = null;
  if (v3 === true) { const s4 = s; { const s = { names: R.NONE, up: s4, depth: s4.depth, through: true, kup: s4 }; let v4, X4; v4 = 10; X4 = null; v3 = v4?.t ? R.force(v4) : v4 } } else if (v3 === false) { const s4 = s; { const s = { names: R.NONE, up: s4, depth: s4.depth, through: true, kup: s4 }; let v4, X4; v4 = 0; X4 = null; v3 = v4?.t ? R.force(v4) : v4 } } else v3 = R.next(v3, K[15], s, X3, false) }
else { v3 = R.next(v3, K[16], s, X3); v3 = R.next(v3, K[17], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[18], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[19], s, X2, false); v2 = R.next(v2, K[20], s, X2, false) };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, (() => { let v3, X3; v3 = $1; X3 = { p: ["travel"] };
if (R.plain(v3, "*", s)) { v3 = R.op("*", v3, 1.2, K[21], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[22], s, X3, false); v3 = R.next(v3, K[23], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(), K[24], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[25], s, X2, false); v2 = R.next(v2, K[26], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("max") } else v1 = R.next(v1, K[27], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 0, K[28], s, false); X1 = null } else v1 = R.next(v1, K[29], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[30], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 54, K[31], s, tail); X = null } else v = R.next(v, K[32], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 54; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 54; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"gold\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"gold\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \"<\", s)) { v1 = R.op(\"<\", v1, 50, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: [\"gold-reminder-step\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[7].c, s), K[8], s, tail); X1 = null } else v1 = R.next(v1, K[9], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[10], s, X, tail) }\nelse { v = R.next(v, K[11], s, X); v = R.next(v, K[12], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "gold": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "gold", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["gold"] };
if (R.plain(v1, "<", s)) { v1 = R.op("<", v1, 50, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: ["gold-reminder-step"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[7].c, s), K[8], s, tail); X1 = null } else v1 = R.next(v1, K[9], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[10], s, X, tail) }
else { v = R.next(v, K[11], s, X); v = R.next(v, K[12], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"gold\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"level\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"gold\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"level\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, (() => { let v2, X2; v2 = $1; X2 = { p: [\"level\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 2, K[3], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[4], s, X2, false); v2 = R.next(v2, K[5], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[6], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[7], s, X1, false); v1 = R.next(v1, K[8], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[9]); X1 = { p: [\"gold-reminder-step\"] };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[10].c, s), K[11], s, tail); X1 = null } else v1 = R.next(v1, K[12], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[13], s, X, tail) }\nelse { v = R.next(v, K[14], s, X); v = R.next(v, K[15], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "gold": if (f) $0 = f.v; else return { v: $0 }; return;
    case "level": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "gold", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "level", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["gold"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, (() => { let v2, X2; v2 = $1; X2 = { p: ["level"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 2, K[3], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[4], s, X2, false); v2 = R.next(v2, K[5], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[6], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[7], s, X1, false); v1 = R.next(v1, K[8], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[9]); X1 = { p: ["gold-reminder-step"] };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[10].c, s), K[11], s, tail); X1 = null } else v1 = R.next(v1, K[12], s, X1, tail); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[13], s, X, tail) }
else { v = R.next(v, K[14], s, X); v = R.next(v, K[15], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"level\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["level"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"science\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"academy\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"science\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"academy\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"science\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $1, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail, $1) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "science": if (f) $0 = f.v; else return { v: $0 }; return;
    case "academy": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "science", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "academy", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["science"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $1, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail, $1) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"count\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"observatory\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"count\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"observatory\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"count\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"min\") } else v1 = R.next(v1, K[1], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 4, K[2], s, false); X1 = null } else v1 = R.next(v1, K[3], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, (() => { let v1, X1; v1 = 1; X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, $1, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $1) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "count": if (f) $0 = f.v; else return { v: $0 }; return;
    case "observatory": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "count", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "observatory", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["count"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("min") } else v1 = R.next(v1, K[1], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 4, K[2], s, false); X1 = null } else v1 = R.next(v1, K[3], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, (() => { let v1, X1; v1 = 1; X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, $1, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $1) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;\ns.fn = (n, f) => { switch (n) {\n    case \"terrain\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"irrigation\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"masonry\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"currency\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"dry\": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"farm\": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"mine\": if (i <= 2) return; if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"trade\": if (i <= 3) return; if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"timber\": if (i <= 4) return; if (f) $8 = f.v; else return { v: $8 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"terrain\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"irrigation\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"masonry\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"currency\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"terrain\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 1;\n{ let v, X; v = $0; X = { p: [\"terrain\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[6], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[7].c, s), K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[11]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"terrain\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"hill\", K[13], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[14], s, X1, false); v1 = R.next(v1, K[15], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[16], s, X, false) }\nelse { v = R.next(v, K[17], s, X); v = R.next(v, K[18], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 3;\n{ let v, X; v = R.head(s, K[20]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[21], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"terrain\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"desert\", K[22], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[23], s, X1, false); v1 = R.next(v1, K[24], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $3; X1 = { p: [\"currency\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $4, K[25], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[26], s, X1, false); v1 = R.next(v1, K[27], s, X1, false, $4) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[28], s, X, false) }\nelse { v = R.next(v, K[29], s, X); v = R.next(v, K[30], s, X, false) };\nif (v?.t) v = R.force(v); last = $7 = v }\ni = 4;\n{ let v, X; v = R.head(s, K[32]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[33], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"terrain\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"forest\", K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[37], s, X, false) }\nelse { v = R.next(v, K[38], s, X); v = R.next(v, K[39], s, X, false) };\nif (v?.t) v = R.force(v); last = $8 = v }\ni = 5;\n{ let v, X; v = R.make(K[41].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;
s.fn = (n, f) => { switch (n) {
    case "terrain": if (f) $0 = f.v; else return { v: $0 }; return;
    case "irrigation": if (f) $1 = f.v; else return { v: $1 }; return;
    case "masonry": if (f) $2 = f.v; else return { v: $2 }; return;
    case "currency": if (f) $3 = f.v; else return { v: $3 }; return;
    case "dry": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;
    case "farm": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return;
    case "mine": if (i <= 2) return; if (f) $6 = f.v; else return { v: $6 }; return;
    case "trade": if (i <= 3) return; if (f) $7 = f.v; else return { v: $7 }; return;
    case "timber": if (i <= 4) return; if (f) $8 = f.v; else return { v: $8 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "terrain", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "irrigation", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "masonry", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "currency", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["terrain"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $4 = v }
i = 1;
{ let v, X; v = $0; X = { p: ["terrain"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[6], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[7].c, s), K[8], s, false); X = null } else v = R.next(v, K[9], s, X, false);
if (v?.t) v = R.force(v); last = $5 = v }
i = 2;
{ let v, X; v = R.head(s, K[11]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["terrain"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "hill", K[13], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[14], s, X1, false); v1 = R.next(v1, K[15], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[16], s, X, false) }
else { v = R.next(v, K[17], s, X); v = R.next(v, K[18], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 3;
{ let v, X; v = R.head(s, K[20]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[21], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["terrain"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "desert", K[22], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[23], s, X1, false); v1 = R.next(v1, K[24], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $3; X1 = { p: ["currency"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $4, K[25], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[26], s, X1, false); v1 = R.next(v1, K[27], s, X1, false, $4) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[28], s, X, false) }
else { v = R.next(v, K[29], s, X); v = R.next(v, K[30], s, X, false) };
if (v?.t) v = R.force(v); last = $7 = v }
i = 4;
{ let v, X; v = R.head(s, K[32]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[33], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["terrain"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "forest", K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[37], s, X, false) }
else { v = R.next(v, K[38], s, X); v = R.next(v, K[39], s, X, false) };
if (v?.t) v = R.force(v); last = $8 = v }
i = 5;
{ let v, X; v = R.make(K[41].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"mountain\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "mountain"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"prod\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["prod"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"pop\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"surplus\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"within-work\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"food-weight\": if (i <= 0) return; if (f) $6 = f.v; else return { v: $6 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"pop\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"surplus\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"within-work\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: [\"pop\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 12, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0.25; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v1.fn); v1 = (() => { let v2, X2; v2 = $4; X2 = { p: [\"surplus\"] };\nif (R.plain(v2, \"<=\", s)) { v2 = R.op(\"<=\", v2, 1, K[8], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[9], s, X2, false); v2 = R.next(v2, K[10], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1.6; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[11], s, X1, false) }\nelse { v1 = R.next(v1, K[12], s, X1); v1 = R.next(v1, K[13], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[14], s, X, false) }\nelse { v = R.next(v, K[15], s, X); v = R.next(v, K[16], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 1;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"food\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $6, K[18], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[19], s, X1, false); v1 = R.next(v1, K[20], s, X1, false, $6) };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, $1, K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false, $1) };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, $2, K[24], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[25], s, X1, false); v1 = R.next(v1, K[26], s, X1, false, $2) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, (() => { let v1, X1; v1 = R.head(s, K[27]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[28], s, X1, false, $5);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[29].c, s), K[30], s, false); X1 = null } else v1 = R.next(v1, K[31], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[32], s); if (X) X.p = null } else { v = R.next(v, K[33], s, X, false); v = R.next(v, K[34], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "pop": if (f) $3 = f.v; else return { v: $3 }; return;
    case "surplus": if (f) $4 = f.v; else return { v: $4 }; return;
    case "within-work": if (f) $5 = f.v; else return { v: $5 }; return;
    case "food-weight": if (i <= 0) return; if (f) $6 = f.v; else return { v: $6 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "pop", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "surplus", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "within-work", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $3; X1 = { p: ["pop"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 12, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0.25; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[6]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v1.fn); v1 = (() => { let v2, X2; v2 = $4; X2 = { p: ["surplus"] };
if (R.plain(v2, "<=", s)) { v2 = R.op("<=", v2, 1, K[8], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[9], s, X2, false); v2 = R.next(v2, K[10], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1.6; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 1; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[11], s, X1, false) }
else { v1 = R.next(v1, K[12], s, X1); v1 = R.next(v1, K[13], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[14], s, X, false) }
else { v = R.next(v, K[15], s, X); v = R.next(v, K[16], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 1;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["food"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $6, K[18], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[19], s, X1, false); v1 = R.next(v1, K[20], s, X1, false, $6) };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, $1, K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false, $1) };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, $2, K[24], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[25], s, X1, false); v1 = R.next(v1, K[26], s, X1, false, $2) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, (() => { let v1, X1; v1 = R.head(s, K[27]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[28], s, X1, false, $5);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[29].c, s), K[30], s, false); X1 = null } else v1 = R.next(v1, K[31], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[32], s); if (X) X.p = null } else { v = R.next(v, K[33], s, X, false); v = R.next(v, K[34], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;\ns.fn = (n, f) => { switch (n) {\n    case \"role\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"farms\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"industry\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"trade\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"academy\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"press\": if (f) $5 = f.v; else return { v: $5 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"role\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"farms\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"industry\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"trade\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"academy\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"press\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"role\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;
s.fn = (n, f) => { switch (n) {
    case "role": if (f) $0 = f.v; else return { v: $0 }; return;
    case "farms": if (f) $1 = f.v; else return { v: $1 }; return;
    case "industry": if (f) $2 = f.v; else return { v: $2 }; return;
    case "trade": if (f) $3 = f.v; else return { v: $3 }; return;
    case "academy": if (f) $4 = f.v; else return { v: $4 }; return;
    case "press": if (f) $5 = f.v; else return { v: $5 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "role", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "farms", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "industry", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "trade", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "academy", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "press", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["role"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"industry\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["industry"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"stock\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"stock\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = $1; X1 = { p: [\"stock\"] };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, $0, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false, $0) };\nif (R.plain(v1, \"-\", s)) { v1 = R.op(\"-\", v1, 24, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"max\") } else v1 = R.next(v1, K[7], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 0, K[8], s, false); X1 = null } else v1 = R.next(v1, K[9], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[10], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 68, K[11], s, tail); X = null } else v = R.next(v, K[12], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "stock": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "stock", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = $1; X1 = { p: ["stock"] };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, $0, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false, $0) };
if (R.plain(v1, "-", s)) { v1 = R.op("-", v1, 24, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false) };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("max") } else v1 = R.next(v1, K[7], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 0, K[8], s, false); X1 = null } else v1 = R.next(v1, K[9], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[10], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 68, K[11], s, tail); X = null } else v = R.next(v, K[12], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 68; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 68; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"prod\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"pop\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"current\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"upkeep\": if (i <= 0) return; if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"food-value\": if (i <= 1) return; if (f) $7 = f.v; else return { v: $7 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"prod\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"pop\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"current\", m, t);\ni = 0;\n{ let v, X; v = $4; X = { p: [\"pop\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 1;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"food\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"min\") } else v1 = R.next(v1, K[5], s, X1, false) };\nv1 = R.sendName(v1, K[6], s, X1, false, $6); return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 3, K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"food\"] };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $6, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false, $6) };\n{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push(\"max\") } else v2 = R.next(v2, K[13], s, X2, false) };\nif (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 0, K[14], s, false); X2 = null } else v2 = R.next(v2, K[15], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = R.head(s, K[16]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[17], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: [\"pop\"] };\nif (R.plain(v3, \">=\", s)) { v3 = R.op(\">=\", v3, 12, K[18], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[19], s, X3, false); v3 = R.next(v3, K[20], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0.25; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1.25; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[21], s, X2, false) }\nelse { v2 = R.next(v2, K[22], s, X2); v2 = R.next(v2, K[23], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[24], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[25], s, X1, false); v1 = R.next(v1, K[26], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[27], s); if (X) X.p = null } else { v = R.next(v, K[28], s, X, false); v = R.next(v, K[29], s, X, false) };\nif (v?.t) v = R.force(v); last = $7 = v }\ni = 2;\n{ let v, X; v = $7; X = { p: [\"food-value\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $1, K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false, $1) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 0.75, K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[37], s); if (X) X.p = null } else { v = R.next(v, K[38], s, X, false); v = R.next(v, K[39], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $3, K[40], s); if (X) X.p = null } else { v = R.next(v, K[41], s, X, false); v = R.next(v, K[42], s, X, false, $3) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[43]); X1 = { p: [\"if\"] };\nv1 = R.sendName(v1, K[44], s, X1, false, $5);\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[45].c, s), K[46], s, false); X1 = null } else v1 = R.next(v1, K[47], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[48], s); if (X) X.p = null } else { v = R.next(v, K[49], s, X, false); v = R.next(v, K[50], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "prod": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "pop": if (f) $4 = f.v; else return { v: $4 }; return;
    case "current": if (f) $5 = f.v; else return { v: $5 }; return;
    case "upkeep": if (i <= 0) return; if (f) $6 = f.v; else return { v: $6 }; return;
    case "food-value": if (i <= 1) return; if (f) $7 = f.v; else return { v: $7 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "prod", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "pop", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "current", m, t);
i = 0;
{ let v, X; v = $4; X = { p: ["pop"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 1;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["food"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("min") } else v1 = R.next(v1, K[5], s, X1, false) };
v1 = R.sendName(v1, K[6], s, X1, false, $6); return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, 3, K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["food"] };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $6, K[10], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[11], s, X2, false); v2 = R.next(v2, K[12], s, X2, false, $6) };
{ const f = v2 instanceof Object && v2.f instanceof R.Fields ? v2.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v2 = f.v; if (X2?.p) X2.p.push("max") } else v2 = R.next(v2, K[13], s, X2, false) };
if (v2?.fn && !v2.recv && !v2.whole && !v2.fn.holds) { v2 = R.direct(v2, 0, K[14], s, false); X2 = null } else v2 = R.next(v2, K[15], s, X2, false); return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = R.head(s, K[16]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[17], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: ["pop"] };
if (R.plain(v3, ">=", s)) { v3 = R.op(">=", v3, 12, K[18], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[19], s, X3, false); v3 = R.next(v3, K[20], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0.25; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1.25; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[21], s, X2, false) }
else { v2 = R.next(v2, K[22], s, X2); v2 = R.next(v2, K[23], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[24], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[25], s, X1, false); v1 = R.next(v1, K[26], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[27], s); if (X) X.p = null } else { v = R.next(v, K[28], s, X, false); v = R.next(v, K[29], s, X, false) };
if (v?.t) v = R.force(v); last = $7 = v }
i = 2;
{ let v, X; v = $7; X = { p: ["food-value"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, $1, K[31], s); if (X) X.p = null } else { v = R.next(v, K[32], s, X, false); v = R.next(v, K[33], s, X, false, $1) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["gold"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 0.75, K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[37], s); if (X) X.p = null } else { v = R.next(v, K[38], s, X, false); v = R.next(v, K[39], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $3, K[40], s); if (X) X.p = null } else { v = R.next(v, K[41], s, X, false); v = R.next(v, K[42], s, X, false, $3) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[43]); X1 = { p: ["if"] };
v1 = R.sendName(v1, K[44], s, X1, false, $5);
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, R.make(K[45].c, s), K[46], s, false); X1 = null } else v1 = R.next(v1, K[47], s, X1, false); return v1?.t ? R.force(v1) : v1 })(), K[48], s); if (X) X.p = null } else { v = R.next(v, K[49], s, X, false); v = R.next(v, K[50], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 1.5; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 1.5; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"links\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"railway\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"links\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"railway\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "links": if (f) $0 = f.v; else return { v: $0 }; return;
    case "railway": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "links", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "railway", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"links\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["links"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"links\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["links"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 3, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"fish\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"lighthouse\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"fish\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"lighthouse\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "fish": if (f) $0 = f.v; else return { v: $0 }; return;
    case "lighthouse": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "fish", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "lighthouse", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"fish\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"min\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["fish"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("min") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 2, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"links\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"lighthouse\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"links\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"lighthouse\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"links\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"min\") } else v1 = R.next(v1, K[1], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 2, K[2], s, false); X1 = null } else v1 = R.next(v1, K[3], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, (() => { let v1, X1; v1 = 2; X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, $1, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $1) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "links": if (f) $0 = f.v; else return { v: $0 }; return;
    case "lighthouse": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "links", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "lighthouse", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["links"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("min") } else v1 = R.next(v1, K[1], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, 2, K[2], s, false); X1 = null } else v1 = R.next(v1, K[3], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, (() => { let v1, X1; v1 = 2; X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, $1, K[4], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[5], s, X1, false); v1 = R.next(v1, K[6], s, X1, false, $1) }; return v1?.t ? R.force(v1) : v1 })(), K[7], s); if (X) X.p = null } else { v = R.next(v, K[8], s, X, false); v = R.next(v, K[9], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"water\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"fish\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"focus\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"water\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"fish\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"water\"] };\nif (R.plain(v1, \">\", s)) { v1 = R.op(\">\", v1, 0, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = $1; X2 = { p: [\"fish\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 3, K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = R.head(s, K[12]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v2.fn); v2 = (() => { let v3, X3; v3 = $2; X3 = { p: [\"focus\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, \"commerce\", K[14], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[15], s, X3, false); v3 = R.next(v3, K[16], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 5; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[17], s, X2, false) }\nelse { v2 = R.next(v2, K[18], s, X2); v2 = R.next(v2, K[19], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[20], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[21], s, X1, false); v1 = R.next(v1, K[22], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[23], s, X, tail) }\nelse { v = R.next(v, K[24], s, X); v = R.next(v, K[25], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "water": if (f) $0 = f.v; else return { v: $0 }; return;
    case "fish": if (f) $1 = f.v; else return { v: $1 }; return;
    case "focus": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "water", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "fish", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["water"] };
if (R.plain(v1, ">", s)) { v1 = R.op(">", v1, 0, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = $1; X2 = { p: ["fish"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 3, K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = R.head(s, K[12]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v2.fn); v2 = (() => { let v3, X3; v3 = $2; X3 = { p: ["focus"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, "commerce", K[14], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[15], s, X3, false); v3 = R.next(v3, K[16], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 5; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[17], s, X2, false) }
else { v2 = R.next(v2, K[18], s, X2); v2 = R.next(v2, K[19], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[20], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[21], s, X1, false); v1 = R.next(v1, K[22], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[23], s, X, tail) }
else { v = R.next(v, K[24], s, X); v = R.next(v, K[25], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"wayfinder\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"scholar\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"guardian\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"artificer\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"wayfinder\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"scholar\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"guardian\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"artificer\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "wayfinder": if (f) $0 = f.v; else return { v: $0 }; return;
    case "scholar": if (f) $1 = f.v; else return { v: $1 }; return;
    case "guardian": if (f) $2 = f.v; else return { v: $2 }; return;
    case "artificer": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "wayfinder", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "scholar", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "guardian", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "artificer", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"wayfinder\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["wayfinder"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"scholar\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["scholar"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"guardian\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["guardian"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"artificer\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["artificer"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;\ns.fn = (n, f) => { switch (n) {\n    case \"science\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"gold\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"injury\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"scholar\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"guardian\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"artificer\": if (f) $5 = f.v; else return { v: $5 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"science\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"gold\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"injury\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"scholar\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"guardian\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"artificer\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;
s.fn = (n, f) => { switch (n) {
    case "science": if (f) $0 = f.v; else return { v: $0 }; return;
    case "gold": if (f) $1 = f.v; else return { v: $1 }; return;
    case "injury": if (f) $2 = f.v; else return { v: $2 }; return;
    case "scholar": if (f) $3 = f.v; else return { v: $3 }; return;
    case "guardian": if (f) $4 = f.v; else return { v: $4 }; return;
    case "artificer": if (f) $5 = f.v; else return { v: $5 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "science", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "gold", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "injury", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "scholar", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "guardian", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "artificer", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 4; X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 4; X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"max\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"max\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("max") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("max") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, 0, K[2], s, tail); X = null } else v = R.next(v, K[3], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"injury\"] };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["injury"] };
if (R.plain(v, "-", s)) { v = R.op("-", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 6; X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 6; X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 8; X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 8; X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;\ns.fn = (n, f) => { switch (n) {\n    case \"wayfinder\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"scholar\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"guardian\": if (f) $2 = f.v; else return { v: $2 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"wayfinder\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"scholar\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"guardian\", m, t);\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2;
s.fn = (n, f) => { switch (n) {
    case "wayfinder": if (f) $0 = f.v; else return { v: $0 }; return;
    case "scholar": if (f) $1 = f.v; else return { v: $1 }; return;
    case "guardian": if (f) $2 = f.v; else return { v: $2 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "wayfinder", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "scholar", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "guardian", m, t);
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 12; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 12; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 40; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 40; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[0].c.items[0].chain, s), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 20; X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 20; X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 2; X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 2; X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"count\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"family\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"focus\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"preference\": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"count\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"family\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = $2; X = { p: [\"focus\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);\nif (v?.t) v = R.force(v); last = $3 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[6]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"count\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, 2, K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[11]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v2.fn); v2 = (() => { let v3, X3; v3 = $0; X3 = { p: [\"count\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, 1, K[13], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[14], s, X3, false); v3 = R.next(v3, K[15], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 12; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 4; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[16], s, X2, false) }\nelse { v2 = R.next(v2, K[17], s, X2); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = R.head(s, K[19]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v2.fn); v2 = (() => { let v3, X3; v3 = $1; X3 = { p: [\"family\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, $3, K[21], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[22], s, X3, false); v3 = R.next(v3, K[23], s, X3, false, $3) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 6; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[24], s, X2, false) }\nelse { v2 = R.next(v2, K[25], s, X2); v2 = R.next(v2, K[26], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[27], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[28], s, X1, false); v1 = R.next(v1, K[29], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[30], s, X, tail) }\nelse { v = R.next(v, K[31], s, X); v = R.next(v, K[32], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "count": if (f) $0 = f.v; else return { v: $0 }; return;
    case "family": if (f) $1 = f.v; else return { v: $1 }; return;
    case "focus": if (f) $2 = f.v; else return { v: $2 }; return;
    case "preference": if (i <= 0) return; if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "count", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "family", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = $2; X = { p: ["focus"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, false); X = null } else v = R.next(v, K[4], s, X, false);
if (v?.t) v = R.force(v); last = $3 = v }
i = 1;
{ let v, X; v = R.head(s, K[6]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[7], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["count"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, 2, K[8], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[9], s, X1, false); v1 = R.next(v1, K[10], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = R.head(s, K[11]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[12], v2.fn); v2 = (() => { let v3, X3; v3 = $0; X3 = { p: ["count"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, 1, K[13], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[14], s, X3, false); v3 = R.next(v3, K[15], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 12; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 4; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[16], s, X2, false) }
else { v2 = R.next(v2, K[17], s, X2); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = R.head(s, K[19]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v2.fn); v2 = (() => { let v3, X3; v3 = $1; X3 = { p: ["family"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, $3, K[21], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[22], s, X3, false); v3 = R.next(v3, K[23], s, X3, false, $3) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 6; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[24], s, X2, false) }
else { v2 = R.next(v2, K[25], s, X2); v2 = R.next(v2, K[26], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[27], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[28], s, X1, false); v1 = R.next(v1, K[29], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[30], s, X, tail) }
else { v = R.next(v, K[31], s, X); v = R.next(v, K[32], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"scholar\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "scholar"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"amount\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"health\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"injury\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"capital\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"food\": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"production\": if (i <= 1) return; if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"heal\": if (i <= 2) return; if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"survey\": if (i <= 3) return; if (f) $8 = f.v; else return { v: $8 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"kind\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"amount\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"health\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"injury\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"capital\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"kind\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"food\", K[3], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[4], s, X2, false); v2 = R.next(v2, K[5], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"and\") } else v1 = R.next(v1, K[6], s, X1, false) };\nv1 = R.sendName(v1, K[7], s, X1, false, $4); return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, false) }\nelse { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, false) };\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[12]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"kind\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"production\", K[14], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[15], s, X2, false); v2 = R.next(v2, K[16], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"and\") } else v1 = R.next(v1, K[17], s, X1, false) };\nv1 = R.sendName(v1, K[18], s, X1, false, $4); return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[19], s, X, false) }\nelse { v = R.next(v, K[20], s, X); v = R.next(v, K[21], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[23]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[24], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"kind\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"heal\", K[25], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[26], s, X1, false); v1 = R.next(v1, K[27], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = { p: [\"amount\"] };\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"min\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"min\") } else v1 = R.next(v1, K[28], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = 100; X2 = null;\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $2, K[29], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[30], s, X2, false); v2 = R.next(v2, K[31], s, X2, false, $2) };\nif (R.plain(v2, \"+\", s)) { v2 = R.op(\"+\", v2, $3, K[32], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[33], s, X2, false); v2 = R.next(v2, K[34], s, X2, false, $3) }; return v2?.t ? R.force(v2) : v2 })(), K[35], s, false); X1 = null } else v1 = R.next(v1, K[36], s, X1, false); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[37], s, X, false) }\nelse { v = R.next(v, K[38], s, X); v = R.next(v, K[39], s, X, false) };\nif (v?.t) v = R.force(v); last = $7 = v }\ni = 3;\n{ let v, X; v = R.head(s, K[41]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[42], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"kind\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"survey\", K[43], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[44], s, X1, false); v1 = R.next(v1, K[45], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[46], s, X, false) }\nelse { v = R.next(v, K[47], s, X); v = R.next(v, K[48], s, X, false) };\nif (v?.t) v = R.force(v); last = $8 = v }\ni = 4;\n{ let v, X; v = R.make(K[50].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return;
    case "amount": if (f) $1 = f.v; else return { v: $1 }; return;
    case "health": if (f) $2 = f.v; else return { v: $2 }; return;
    case "injury": if (f) $3 = f.v; else return { v: $3 }; return;
    case "capital": if (f) $4 = f.v; else return { v: $4 }; return;
    case "food": if (i <= 0) return; if (f) $5 = f.v; else return { v: $5 }; return;
    case "production": if (i <= 1) return; if (f) $6 = f.v; else return { v: $6 }; return;
    case "heal": if (i <= 2) return; if (f) $7 = f.v; else return { v: $7 }; return;
    case "survey": if (i <= 3) return; if (f) $8 = f.v; else return { v: $8 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "kind", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "amount", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "health", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "injury", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "capital", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["kind"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "food", K[3], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[4], s, X2, false); v2 = R.next(v2, K[5], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("and") } else v1 = R.next(v1, K[6], s, X1, false) };
v1 = R.sendName(v1, K[7], s, X1, false, $4); return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[8], s, X, false) }
else { v = R.next(v, K[9], s, X); v = R.next(v, K[10], s, X, false) };
if (v?.t) v = R.force(v); last = $5 = v }
i = 1;
{ let v, X; v = R.head(s, K[12]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["kind"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "production", K[14], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[15], s, X2, false); v2 = R.next(v2, K[16], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("and") } else v1 = R.next(v1, K[17], s, X1, false) };
v1 = R.sendName(v1, K[18], s, X1, false, $4); return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[19], s, X, false) }
else { v = R.next(v, K[20], s, X); v = R.next(v, K[21], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 2;
{ let v, X; v = R.head(s, K[23]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[24], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["kind"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "heal", K[25], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[26], s, X1, false); v1 = R.next(v1, K[27], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = { p: ["amount"] };
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("min") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("min") } else v1 = R.next(v1, K[28], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = 100; X2 = null;
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $2, K[29], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[30], s, X2, false); v2 = R.next(v2, K[31], s, X2, false, $2) };
if (R.plain(v2, "+", s)) { v2 = R.op("+", v2, $3, K[32], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[33], s, X2, false); v2 = R.next(v2, K[34], s, X2, false, $3) }; return v2?.t ? R.force(v2) : v2 })(), K[35], s, false); X1 = null } else v1 = R.next(v1, K[36], s, X1, false); v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[37], s, X, false) }
else { v = R.next(v, K[38], s, X); v = R.next(v, K[39], s, X, false) };
if (v?.t) v = R.force(v); last = $7 = v }
i = 3;
{ let v, X; v = R.head(s, K[41]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[42], v.fn); v = (() => { let v1, X1; v1 = $0; X1 = { p: ["kind"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "survey", K[43], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[44], s, X1, false); v1 = R.next(v1, K[45], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = $1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[46], s, X, false) }
else { v = R.next(v, K[47], s, X); v = R.next(v, K[48], s, X, false) };
if (v?.t) v = R.force(v); last = $8 = v }
i = 4;
{ let v, X; v = R.make(K[50].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 100; X = null;\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.name(s, K[4]), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 100; X = null;
if (R.plain(v, "-", s)) { v = R.op("-", v, R.name(s, K[0]), K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, R.name(s, K[4]), K[5], s); if (X) X.p = null } else { v = R.next(v, K[6], s, X, false); v = R.next(v, K[7], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"production\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"heal\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"revealed\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"recruit\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"count\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"kind\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"charge\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"focus\": if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"food-weight\": if (i <= 0) return; if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"prod-weight\": if (i <= 1) return; if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"scout-weight\": if (i <= 2) return; if (f) $11 = f.v; else return { v: $11 }; return;\n    case \"desired\": if (i <= 3) return; if (f) $12 = f.v; else return { v: $12 }; return;\n    case \"shortage\": if (i <= 4) return; if (f) $13 = f.v; else return { v: $13 }; return;\n    case \"fit\": if (i <= 5) return; if (f) $14 = f.v; else return { v: $14 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"production\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"heal\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"revealed\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"recruit\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"count\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"kind\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"charge\", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $8; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"growth\", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }\nelse { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };\nif (v?.t) v = R.force(v); last = $9 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[10]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = $8; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"industry\", K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, false) }\nelse { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, false) };\nif (v?.t) v = R.force(v); last = $10 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[19]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v.fn); v = (() => { let v1, X1; v1 = $8; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"expansion\", K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[24], s, X, false) }\nelse { v = R.next(v, K[25], s, X); v = R.next(v, K[26], s, X, false) };\nif (v?.t) v = R.force(v); last = $11 = v }\ni = 3;\n{ let v, X; v = $8; X = { p: [\"focus\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[28], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[29].c, s), K[30], s, false); X = null } else v = R.next(v, K[31], s, X, false);\nif (v?.t) v = R.force(v); last = $12 = v }\ni = 4;\n{ let v, X; v = R.head(s, K[33]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[34], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: [\"recruit\"] };\nif (R.plain(v1, \">\", s)) { v1 = R.op(\">\", v1, 0, K[35], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[36], s, X1, false); v1 = R.next(v1, K[37], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[38]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[39], v1.fn); v1 = (() => { let v2, X2; v2 = $5; X2 = { p: [\"count\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, 0, K[40], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[41], s, X2, false); v2 = R.next(v2, K[42], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 18; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[43]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[44], v2.fn); v2 = (() => { let v3, X3; v3 = $5; X3 = { p: [\"count\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, 1, K[45], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[46], s, X3, false); v3 = R.next(v3, K[47], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 7; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[48], s, X2, false) }\nelse { v2 = R.next(v2, K[49], s, X2); v2 = R.next(v2, K[50], s, X2, false) }; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[51], s, X1, false) }\nelse { v1 = R.next(v1, K[52], s, X1); v1 = R.next(v1, K[53], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[54], s, X, false) }\nelse { v = R.next(v, K[55], s, X); v = R.next(v, K[56], s, X, false) };\nif (v?.t) v = R.force(v); last = $13 = v }\ni = 5;\n{ let v, X; v = R.head(s, K[58]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[59], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $4; X2 = { p: [\"recruit\"] };\nif (R.plain(v2, \">\", s)) { v2 = R.op(\">\", v2, 0, K[60], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[61], s, X2, false); v2 = R.next(v2, K[62], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"and\") } else v1 = R.next(v1, K[63], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $6; X2 = { p: [\"kind\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, $12, K[64], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[65], s, X2, false); v2 = R.next(v2, K[66], s, X2, false, $12) }; return v2?.t ? R.force(v2) : v2 })(), K[67], s, false); X1 = null } else v1 = R.next(v1, K[68], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 15; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[69], s, X, false) }\nelse { v = R.next(v, K[70], s, X); v = R.next(v, K[71], s, X, false) };\nif (v?.t) v = R.force(v); last = $14 = v }\ni = 6;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"food\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $9, K[73], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[74], s, X1, false); v1 = R.next(v1, K[75], s, X1, false, $9) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"production\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $10, K[76], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[77], s, X1, false); v1 = R.next(v1, K[78], s, X1, false, $10) }; return v1?.t ? R.force(v1) : v1 })(), K[79], s); if (X) X.p = null } else { v = R.next(v, K[80], s, X, false); v = R.next(v, K[81], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $2, K[82], s); if (X) X.p = null } else { v = R.next(v, K[83], s, X, false); v = R.next(v, K[84], s, X, false, $2) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"revealed\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $11, K[85], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[86], s, X1, false); v1 = R.next(v1, K[87], s, X1, false, $11) }; return v1?.t ? R.force(v1) : v1 })(), K[88], s); if (X) X.p = null } else { v = R.next(v, K[89], s, X, false); v = R.next(v, K[90], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"recruit\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 2, K[91], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[92], s, X1, false); v1 = R.next(v1, K[93], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[94], s); if (X) X.p = null } else { v = R.next(v, K[95], s, X, false); v = R.next(v, K[96], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $13, K[97], s); if (X) X.p = null } else { v = R.next(v, K[98], s, X, false); v = R.next(v, K[99], s, X, false, $13) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $14, K[100], s); if (X) X.p = null } else { v = R.next(v, K[101], s, X, false); v = R.next(v, K[102], s, X, false, $14) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $7; X2 = { p: [\"charge\"] };\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, 1, K[103], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[104], s, X2, false); v2 = R.next(v2, K[105], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 15, K[106], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[107], s, X1, false); v1 = R.next(v1, K[108], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[109], s); if (X) X.p = null } else { v = R.next(v, K[110], s, X, false); v = R.next(v, K[111], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "production": if (f) $1 = f.v; else return { v: $1 }; return;
    case "heal": if (f) $2 = f.v; else return { v: $2 }; return;
    case "revealed": if (f) $3 = f.v; else return { v: $3 }; return;
    case "recruit": if (f) $4 = f.v; else return { v: $4 }; return;
    case "count": if (f) $5 = f.v; else return { v: $5 }; return;
    case "kind": if (f) $6 = f.v; else return { v: $6 }; return;
    case "charge": if (f) $7 = f.v; else return { v: $7 }; return;
    case "focus": if (f) $8 = f.v; else return { v: $8 }; return;
    case "food-weight": if (i <= 0) return; if (f) $9 = f.v; else return { v: $9 }; return;
    case "prod-weight": if (i <= 1) return; if (f) $10 = f.v; else return { v: $10 }; return;
    case "scout-weight": if (i <= 2) return; if (f) $11 = f.v; else return { v: $11 }; return;
    case "desired": if (i <= 3) return; if (f) $12 = f.v; else return { v: $12 }; return;
    case "shortage": if (i <= 4) return; if (f) $13 = f.v; else return { v: $13 }; return;
    case "fit": if (i <= 5) return; if (f) $14 = f.v; else return { v: $14 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "production", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "heal", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "revealed", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "recruit", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "count", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "kind", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "charge", m, t); $8 = g[8] ? R.force(g[8]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $8; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "growth", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }
else { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };
if (v?.t) v = R.force(v); last = $9 = v }
i = 1;
{ let v, X; v = R.head(s, K[10]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = $8; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "industry", K[12], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[13], s, X1, false); v1 = R.next(v1, K[14], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[15], s, X, false) }
else { v = R.next(v, K[16], s, X); v = R.next(v, K[17], s, X, false) };
if (v?.t) v = R.force(v); last = $10 = v }
i = 2;
{ let v, X; v = R.head(s, K[19]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[20], v.fn); v = (() => { let v1, X1; v1 = $8; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "expansion", K[21], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[22], s, X1, false); v1 = R.next(v1, K[23], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[24], s, X, false) }
else { v = R.next(v, K[25], s, X); v = R.next(v, K[26], s, X, false) };
if (v?.t) v = R.force(v); last = $11 = v }
i = 3;
{ let v, X; v = $8; X = { p: ["focus"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[28], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[29].c, s), K[30], s, false); X = null } else v = R.next(v, K[31], s, X, false);
if (v?.t) v = R.force(v); last = $12 = v }
i = 4;
{ let v, X; v = R.head(s, K[33]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[34], v.fn); v = (() => { let v1, X1; v1 = $4; X1 = { p: ["recruit"] };
if (R.plain(v1, ">", s)) { v1 = R.op(">", v1, 0, K[35], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[36], s, X1, false); v1 = R.next(v1, K[37], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[38]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[39], v1.fn); v1 = (() => { let v2, X2; v2 = $5; X2 = { p: ["count"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, 0, K[40], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[41], s, X2, false); v2 = R.next(v2, K[42], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 18; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = R.head(s, K[43]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[44], v2.fn); v2 = (() => { let v3, X3; v3 = $5; X3 = { p: ["count"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, 1, K[45], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[46], s, X3, false); v3 = R.next(v3, K[47], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 7; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[48], s, X2, false) }
else { v2 = R.next(v2, K[49], s, X2); v2 = R.next(v2, K[50], s, X2, false) }; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[51], s, X1, false) }
else { v1 = R.next(v1, K[52], s, X1); v1 = R.next(v1, K[53], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[54], s, X, false) }
else { v = R.next(v, K[55], s, X); v = R.next(v, K[56], s, X, false) };
if (v?.t) v = R.force(v); last = $13 = v }
i = 5;
{ let v, X; v = R.head(s, K[58]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[59], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $4; X2 = { p: ["recruit"] };
if (R.plain(v2, ">", s)) { v2 = R.op(">", v2, 0, K[60], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[61], s, X2, false); v2 = R.next(v2, K[62], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("and") } else v1 = R.next(v1, K[63], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $6; X2 = { p: ["kind"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, $12, K[64], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[65], s, X2, false); v2 = R.next(v2, K[66], s, X2, false, $12) }; return v2?.t ? R.force(v2) : v2 })(), K[67], s, false); X1 = null } else v1 = R.next(v1, K[68], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 15; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[69], s, X, false) }
else { v = R.next(v, K[70], s, X); v = R.next(v, K[71], s, X, false) };
if (v?.t) v = R.force(v); last = $14 = v }
i = 6;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["food"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $9, K[73], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[74], s, X1, false); v1 = R.next(v1, K[75], s, X1, false, $9) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["production"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $10, K[76], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[77], s, X1, false); v1 = R.next(v1, K[78], s, X1, false, $10) }; return v1?.t ? R.force(v1) : v1 })(), K[79], s); if (X) X.p = null } else { v = R.next(v, K[80], s, X, false); v = R.next(v, K[81], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $2, K[82], s); if (X) X.p = null } else { v = R.next(v, K[83], s, X, false); v = R.next(v, K[84], s, X, false, $2) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["revealed"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $11, K[85], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[86], s, X1, false); v1 = R.next(v1, K[87], s, X1, false, $11) }; return v1?.t ? R.force(v1) : v1 })(), K[88], s); if (X) X.p = null } else { v = R.next(v, K[89], s, X, false); v = R.next(v, K[90], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $4; X1 = { p: ["recruit"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 2, K[91], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[92], s, X1, false); v1 = R.next(v1, K[93], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[94], s); if (X) X.p = null } else { v = R.next(v, K[95], s, X, false); v = R.next(v, K[96], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $13, K[97], s); if (X) X.p = null } else { v = R.next(v, K[98], s, X, false); v = R.next(v, K[99], s, X, false, $13) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $14, K[100], s); if (X) X.p = null } else { v = R.next(v, K[101], s, X, false); v = R.next(v, K[102], s, X, false, $14) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $7; X2 = { p: ["charge"] };
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, 1, K[103], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[104], s, X2, false); v2 = R.next(v2, K[105], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 15, K[106], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[107], s, X1, false); v1 = R.next(v1, K[108], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[109], s); if (X) X.p = null } else { v = R.next(v, K[110], s, X, false); v = R.next(v, K[111], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;\ns.fn = (n, f) => { switch (n) {\n    case \"cities\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"techs\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"worlds\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"target\": if (f) $3 = f.v; else return { v: $3 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"cities\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"techs\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"worlds\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"target\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: [\"cities\"] };\nif (R.plain(v2, \">=\", s)) { v2 = R.op(\">=\", v2, 2, K[3], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[4], s, X2, false); v2 = R.next(v2, K[5], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"and\") } else v1 = R.next(v1, K[6], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $1; X2 = { p: [\"techs\"] };\nif (R.plain(v2, \">=\", s)) { v2 = R.op(\">=\", v2, 5, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false);\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"and\") } else v1 = R.next(v1, K[12], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $2; X2 = { p: [\"worlds\"] };\nif (R.plain(v2, \">=\", s)) { v2 = R.op(\">=\", v2, $3, K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false, $3) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s, false); X1 = null } else v1 = R.next(v1, K[17], s, X1, false);\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"and\") } else v1 = R.next(v1, K[18], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $3; X2 = { p: [\"target\"] };\nif (R.plain(v2, \">\", s)) { v2 = R.op(\">\", v2, 0, K[19], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[20], s, X2, false); v2 = R.next(v2, K[21], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[22], s, false); X1 = null } else v1 = R.next(v1, K[23], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[24], s, X, tail) }\nelse { v = R.next(v, K[25], s, X); v = R.next(v, K[26], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3;
s.fn = (n, f) => { switch (n) {
    case "cities": if (f) $0 = f.v; else return { v: $0 }; return;
    case "techs": if (f) $1 = f.v; else return { v: $1 }; return;
    case "worlds": if (f) $2 = f.v; else return { v: $2 }; return;
    case "target": if (f) $3 = f.v; else return { v: $3 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "cities", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "techs", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "worlds", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "target", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $0; X2 = { p: ["cities"] };
if (R.plain(v2, ">=", s)) { v2 = R.op(">=", v2, 2, K[3], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[4], s, X2, false); v2 = R.next(v2, K[5], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("and") } else v1 = R.next(v1, K[6], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $1; X2 = { p: ["techs"] };
if (R.plain(v2, ">=", s)) { v2 = R.op(">=", v2, 5, K[7], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[8], s, X2, false); v2 = R.next(v2, K[9], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[10], s, false); X1 = null } else v1 = R.next(v1, K[11], s, X1, false);
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("and") } else v1 = R.next(v1, K[12], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $2; X2 = { p: ["worlds"] };
if (R.plain(v2, ">=", s)) { v2 = R.op(">=", v2, $3, K[13], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[14], s, X2, false); v2 = R.next(v2, K[15], s, X2, false, $3) }; return v2?.t ? R.force(v2) : v2 })(), K[16], s, false); X1 = null } else v1 = R.next(v1, K[17], s, X1, false);
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("and") } else v1 = R.next(v1, K[18], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $3; X2 = { p: ["target"] };
if (R.plain(v2, ">", s)) { v2 = R.op(">", v2, 0, K[19], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[20], s, X2, false); v2 = R.next(v2, K[21], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[22], s, false); X1 = null } else v1 = R.next(v1, K[23], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[24], s, X, tail) }
else { v = R.next(v, K[25], s, X); v = R.next(v, K[26], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"target\"] };\nif (R.plain(v, \">\", s)) { v = R.op(\">\", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["target"] };
if (R.plain(v, ">", s)) { v = R.op(">", v, 0, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"kind\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"kind\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"kind\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "kind": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "kind", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["kind"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"eloi\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "eloi"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"plateau\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "plateau"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"barsoom\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "barsoom"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"roc\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "roc"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"sight\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"food\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"craft\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"defense\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"focus\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"sight\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"food\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"craft\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"defense\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"sight\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = R.head(s, K[1]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: [\"focus\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, \"expansion\", K[3], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[4], s, X3, false); v3 = R.next(v3, K[5], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 12; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 4; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[6], s, X2, false) }\nelse { v2 = R.next(v2, K[7], s, X2); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"food\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = R.head(s, K[12]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: [\"focus\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, \"growth\", K[14], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[15], s, X3, false); v3 = R.next(v3, K[16], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 3; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[17], s, X2, false) }\nelse { v2 = R.next(v2, K[18], s, X2); v2 = R.next(v2, K[19], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[20], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[21], s, X1, false); v1 = R.next(v1, K[22], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[23], s); if (X) X.p = null } else { v = R.next(v, K[24], s, X, false); v = R.next(v, K[25], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"craft\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = R.head(s, K[26]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[27], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: [\"focus\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, \"industry\", K[28], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[29], s, X3, false); v3 = R.next(v3, K[30], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 3; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[31], s, X2, false) }\nelse { v2 = R.next(v2, K[32], s, X2); v2 = R.next(v2, K[33], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[37], s); if (X) X.p = null } else { v = R.next(v, K[38], s, X, false); v = R.next(v, K[39], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"defense\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, (() => { let v2, X2; v2 = R.head(s, K[40]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[41], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: [\"focus\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, \"military\", K[42], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[43], s, X3, false); v3 = R.next(v3, K[44], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 2; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0.5; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[45], s, X2, false) }\nelse { v2 = R.next(v2, K[46], s, X2); v2 = R.next(v2, K[47], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[48], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[49], s, X1, false); v1 = R.next(v1, K[50], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[51], s); if (X) X.p = null } else { v = R.next(v, K[52], s, X, false); v = R.next(v, K[53], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "sight": if (f) $0 = f.v; else return { v: $0 }; return;
    case "food": if (f) $1 = f.v; else return { v: $1 }; return;
    case "craft": if (f) $2 = f.v; else return { v: $2 }; return;
    case "defense": if (f) $3 = f.v; else return { v: $3 }; return;
    case "focus": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "sight", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "food", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "craft", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "defense", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["sight"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = R.head(s, K[1]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: ["focus"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, "expansion", K[3], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[4], s, X3, false); v3 = R.next(v3, K[5], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 12; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 4; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[6], s, X2, false) }
else { v2 = R.next(v2, K[7], s, X2); v2 = R.next(v2, K[8], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["food"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = R.head(s, K[12]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: ["focus"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, "growth", K[14], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[15], s, X3, false); v3 = R.next(v3, K[16], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 3; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[17], s, X2, false) }
else { v2 = R.next(v2, K[18], s, X2); v2 = R.next(v2, K[19], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[20], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[21], s, X1, false); v1 = R.next(v1, K[22], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[23], s); if (X) X.p = null } else { v = R.next(v, K[24], s, X, false); v = R.next(v, K[25], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["craft"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = R.head(s, K[26]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[27], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: ["focus"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, "industry", K[28], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[29], s, X3, false); v3 = R.next(v3, K[30], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 3; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 1; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[31], s, X2, false) }
else { v2 = R.next(v2, K[32], s, X2); v2 = R.next(v2, K[33], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[34], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[35], s, X1, false); v1 = R.next(v1, K[36], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[37], s); if (X) X.p = null } else { v = R.next(v, K[38], s, X, false); v = R.next(v, K[39], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["defense"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, (() => { let v2, X2; v2 = R.head(s, K[40]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[41], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: ["focus"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, "military", K[42], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[43], s, X3, false); v3 = R.next(v3, K[44], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 2; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0.5; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[45], s, X2, false) }
else { v2 = R.next(v2, K[46], s, X2); v2 = R.next(v2, K[47], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[48], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[49], s, X1, false); v1 = R.next(v1, K[50], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[51], s); if (X) X.p = null } else { v = R.next(v, K[52], s, X, false); v = R.next(v, K[53], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"mode\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"guardian\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"mode\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"guardian\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"mode\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "mode": if (f) $0 = f.v; else return { v: $0 }; return;
    case "guardian": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "mode", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "guardian", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["mode"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"rally\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "rally"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"ward\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "ward"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"guardian\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"guardian\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("guardian") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("guardian") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"mode\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"attacks\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"threatened\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"wounded\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"focus\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"mode\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"attacks\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"threatened\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"wounded\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"mode\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "mode": if (f) $0 = f.v; else return { v: $0 }; return;
    case "attacks": if (f) $1 = f.v; else return { v: $1 }; return;
    case "threatened": if (f) $2 = f.v; else return { v: $2 }; return;
    case "wounded": if (f) $3 = f.v; else return { v: $3 }; return;
    case "focus": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "mode", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "attacks", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "threatened", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "wounded", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["mode"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"attacks\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["attacks"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 10; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 8; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }\nelse { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 10; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 8; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }
else { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"threatened\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 6, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["threatened"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 6, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"wounded\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["wounded"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;\ns.fn = (n, f) => { switch (n) {\n    case \"base\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"factor\": if (f) $1 = f.v; else return { v: $1 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"base\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"factor\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"base\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail, $1) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1;
s.fn = (n, f) => { switch (n) {
    case "base": if (f) $0 = f.v; else return { v: $0 }; return;
    case "factor": if (f) $1 = f.v; else return { v: $1 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "base", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "factor", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["base"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, $1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail, $1) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"stock\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"pop\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"factor\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"needed\": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"available\": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"stock\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"pop\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"factor\", m, t);\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: [\"growth-needed\"] };\nv1 = R.sendName(v1, K[2], s, X1, false, $2); return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, $3, K[3], s); if (X) X.p = null } else { v = R.next(v, K[4], s, X, false); v = R.next(v, K[5], s, X, false, $3) };\nif (v?.t) v = R.force(v); last = $4 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[7]); X = { p: [\"growth-stock\"] };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[8].c, s), K[9], s, false); X = null } else v = R.next(v, K[10], s, X, false);\nif (v?.t) v = R.force(v); last = $5 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[12]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v.fn); v = (() => { let v1, X1; v1 = $5; X1 = { p: [\"available\"] };\nif (R.plain(v1, \">=\", s)) { v1 = R.op(\">=\", v1, $4, K[14], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[15], s, X1, false); v1 = R.next(v1, K[16], s, X1, false, $4) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[17].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[18].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[19], s, X, tail) }\nelse { v = R.next(v, K[20], s, X); v = R.next(v, K[21], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "stock": if (f) $1 = f.v; else return { v: $1 }; return;
    case "pop": if (f) $2 = f.v; else return { v: $2 }; return;
    case "factor": if (f) $3 = f.v; else return { v: $3 }; return;
    case "needed": if (i <= 0) return; if (f) $4 = f.v; else return { v: $4 }; return;
    case "available": if (i <= 1) return; if (f) $5 = f.v; else return { v: $5 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "stock", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "pop", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "factor", m, t);
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = R.head(s, K[1]); X1 = { p: ["growth-needed"] };
v1 = R.sendName(v1, K[2], s, X1, false, $2); return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "*", s)) { v = R.op("*", v, $3, K[3], s); if (X) X.p = null } else { v = R.next(v, K[4], s, X, false); v = R.next(v, K[5], s, X, false, $3) };
if (v?.t) v = R.force(v); last = $4 = v }
i = 1;
{ let v, X; v = R.head(s, K[7]); X = { p: ["growth-stock"] };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[8].c, s), K[9], s, false); X = null } else v = R.next(v, K[10], s, X, false);
if (v?.t) v = R.force(v); last = $5 = v }
i = 2;
{ let v, X; v = R.head(s, K[12]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[13], v.fn); v = (() => { let v1, X1; v1 = $5; X1 = { p: ["available"] };
if (R.plain(v1, ">=", s)) { v1 = R.op(">=", v1, $4, K[14], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[15], s, X1, false); v1 = R.next(v1, K[16], s, X1, false, $4) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[17].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.make(K[18].c, s); X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[19], s, X, tail) }
else { v = R.next(v, K[20], s, X); v = R.next(v, K[21], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"pop\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["pop"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 1, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"available\"] };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["available"] };
if (R.plain(v, "-", s)) { v = R.op("-", v, R.name(s, K[1]), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"base\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"base\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"base\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 0.3, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"floor\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"floor\") } else v = R.next(v, K[4], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "base": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "base", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["base"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 0.3, K[1], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[2], s, X1, false); v1 = R.next(v1, K[3], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("floor") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("floor") } else v = R.next(v, K[4], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"saving\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"saving\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"saving\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 1.5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "saving": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "saving", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["saving"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 1.5, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13;\ns.fn = (n, f) => { switch (n) {\n    case \"food\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"production\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gold\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"science\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"recruit\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"cost\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"count\": if (f) $6 = f.v; else return { v: $6 }; return;\n    case \"focus\": if (f) $7 = f.v; else return { v: $7 }; return;\n    case \"food-weight\": if (i <= 0) return; if (f) $8 = f.v; else return { v: $8 }; return;\n    case \"prod-weight\": if (i <= 1) return; if (f) $9 = f.v; else return { v: $9 }; return;\n    case \"gold-weight\": if (i <= 2) return; if (f) $10 = f.v; else return { v: $10 }; return;\n    case \"science-weight\": if (i <= 3) return; if (f) $11 = f.v; else return { v: $11 }; return;\n    case \"prefer\": if (i <= 4) return; if (f) $12 = f.v; else return { v: $12 }; return;\n    case \"recruit-value\": if (i <= 5) return; if (f) $13 = f.v; else return { v: $13 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"food\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"production\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gold\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"science\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"recruit\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"cost\", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, \"count\", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, \"focus\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $7; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"growth\", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }\nelse { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };\nif (v?.t) v = R.force(v); last = $8 = v }\ni = 1;\n{ let v, X; v = R.head(s, K[10]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $7; X2 = { p: [\"focus\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"industry\", K[12], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[13], s, X2, false); v2 = R.next(v2, K[14], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\n{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get(\"or\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push(\"or\") } else v1 = R.next(v1, K[15], s, X1, false) };\nif (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $7; X2 = { p: [\"focus\"] };\nif (R.plain(v2, \"=\", s)) { v2 = R.op(\"=\", v2, \"wonders\", K[16], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[17], s, X2, false); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[19], s, false); X1 = null } else v1 = R.next(v1, K[20], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[21], s, X, false) }\nelse { v = R.next(v, K[22], s, X); v = R.next(v, K[23], s, X, false) };\nif (v?.t) v = R.force(v); last = $9 = v }\ni = 2;\n{ let v, X; v = R.head(s, K[25]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[26], v.fn); v = (() => { let v1, X1; v1 = $7; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"commerce\", K[27], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[28], s, X1, false); v1 = R.next(v1, K[29], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0.7; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[30], s, X, false) }\nelse { v = R.next(v, K[31], s, X); v = R.next(v, K[32], s, X, false) };\nif (v?.t) v = R.force(v); last = $10 = v }\ni = 3;\n{ let v, X; v = R.head(s, K[34]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[35], v.fn); v = (() => { let v1, X1; v1 = $7; X1 = { p: [\"focus\"] };\nif (R.plain(v1, \"=\", s)) { v1 = R.op(\"=\", v1, \"science\", K[36], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[37], s, X1, false); v1 = R.next(v1, K[38], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[39], s, X, false) }\nelse { v = R.next(v, K[40], s, X); v = R.next(v, K[41], s, X, false) };\nif (v?.t) v = R.force(v); last = $11 = v }\ni = 4;\n{ let v, X; v = $7; X = { p: [\"focus\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[43], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[44].c, s), K[45], s, false); X = null } else v = R.next(v, K[46], s, X, false);\nif (v?.t) v = R.force(v); last = $12 = v }\ni = 5;\n{ let v, X; v = R.head(s, K[48]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[49], v.fn); v = (() => { let v1, X1; v1 = $5; X1 = { p: [\"cost\"] };\nif (R.plain(v1, \">\", s)) { v1 = R.op(\">\", v1, 0, K[50], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[51], s, X1, false); v1 = R.next(v1, K[52], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = $5; X2 = { p: [\"cost\"] };\nif (R.plain(v2, \"*\", s)) { v2 = R.op(\"*\", v2, 1.5, K[53], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[54], s, X2, false); v2 = R.next(v2, K[55], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = R.head(s, K[56]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[57], v2.fn); v2 = (() => { let v3, X3; v3 = $6; X3 = { p: [\"count\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, 0, K[58], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[59], s, X3, false); v3 = R.next(v3, K[60], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 6; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[61], s, X2, false) }\nelse { v2 = R.next(v2, K[62], s, X2); v2 = R.next(v2, K[63], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[64], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[65], s, X1, false); v1 = R.next(v1, K[66], s, X1, false) };\nif (R.plain(v1, \"+\", s)) { v1 = R.op(\"+\", v1, (() => { let v2, X2; v2 = R.head(s, K[67]); X2 = { p: [\"if\"] };\nif (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[68], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: [\"recruit\"] };\nif (R.plain(v3, \"=\", s)) { v3 = R.op(\"=\", v3, $12, K[69], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[70], s, X3, false); v3 = R.next(v3, K[71], s, X3, false, $12) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;\n  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 22; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[72], s, X2, false) }\nelse { v2 = R.next(v2, K[73], s, X2); v2 = R.next(v2, K[74], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[75], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[76], s, X1, false); v1 = R.next(v1, K[77], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[78], s, X, false) }\nelse { v = R.next(v, K[79], s, X); v = R.next(v, K[80], s, X, false) };\nif (v?.t) v = R.force(v); last = $13 = v }\ni = 6;\n{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: [\"food\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $8, K[82], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[83], s, X1, false); v1 = R.next(v1, K[84], s, X1, false, $8) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $1; X1 = { p: [\"production\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $9, K[85], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[86], s, X1, false); v1 = R.next(v1, K[87], s, X1, false, $9) }; return v1?.t ? R.force(v1) : v1 })(), K[88], s); if (X) X.p = null } else { v = R.next(v, K[89], s, X, false); v = R.next(v, K[90], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $2; X1 = { p: [\"gold\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $10, K[91], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[92], s, X1, false); v1 = R.next(v1, K[93], s, X1, false, $10) }; return v1?.t ? R.force(v1) : v1 })(), K[94], s); if (X) X.p = null } else { v = R.next(v, K[95], s, X, false); v = R.next(v, K[96], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"science\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, $11, K[97], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[98], s, X1, false); v1 = R.next(v1, K[99], s, X1, false, $11) }; return v1?.t ? R.force(v1) : v1 })(), K[100], s); if (X) X.p = null } else { v = R.next(v, K[101], s, X, false); v = R.next(v, K[102], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $13, K[103], s); if (X) X.p = null } else { v = R.next(v, K[104], s, X, false); v = R.next(v, K[105], s, X, tail, $13) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13;
s.fn = (n, f) => { switch (n) {
    case "food": if (f) $0 = f.v; else return { v: $0 }; return;
    case "production": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gold": if (f) $2 = f.v; else return { v: $2 }; return;
    case "science": if (f) $3 = f.v; else return { v: $3 }; return;
    case "recruit": if (f) $4 = f.v; else return { v: $4 }; return;
    case "cost": if (f) $5 = f.v; else return { v: $5 }; return;
    case "count": if (f) $6 = f.v; else return { v: $6 }; return;
    case "focus": if (f) $7 = f.v; else return { v: $7 }; return;
    case "food-weight": if (i <= 0) return; if (f) $8 = f.v; else return { v: $8 }; return;
    case "prod-weight": if (i <= 1) return; if (f) $9 = f.v; else return { v: $9 }; return;
    case "gold-weight": if (i <= 2) return; if (f) $10 = f.v; else return { v: $10 }; return;
    case "science-weight": if (i <= 3) return; if (f) $11 = f.v; else return { v: $11 }; return;
    case "prefer": if (i <= 4) return; if (f) $12 = f.v; else return { v: $12 }; return;
    case "recruit-value": if (i <= 5) return; if (f) $13 = f.v; else return { v: $13 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "food", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "production", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gold", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "science", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "recruit", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "cost", m, t); $6 = g[6] ? R.force(g[6]) : R.missing(d, "count", m, t); $7 = g[7] ? R.force(g[7]) : R.missing(d, "focus", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $7; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "growth", K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[6], s, X, false) }
else { v = R.next(v, K[7], s, X); v = R.next(v, K[8], s, X, false) };
if (v?.t) v = R.force(v); last = $8 = v }
i = 1;
{ let v, X; v = R.head(s, K[10]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[11], v.fn); v = (() => { let v1, X1; v1 = (() => { let v2, X2; v2 = $7; X2 = { p: ["focus"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "industry", K[12], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[13], s, X2, false); v2 = R.next(v2, K[14], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
{ const f = v1 instanceof Object && v1.f instanceof R.Fields ? v1.f.get("or") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v1 = f.v; if (X1?.p) X1.p.push("or") } else v1 = R.next(v1, K[15], s, X1, false) };
if (v1?.fn && !v1.recv && !v1.whole && !v1.fn.holds) { v1 = R.direct(v1, (() => { let v2, X2; v2 = $7; X2 = { p: ["focus"] };
if (R.plain(v2, "=", s)) { v2 = R.op("=", v2, "wonders", K[16], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[17], s, X2, false); v2 = R.next(v2, K[18], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[19], s, false); X1 = null } else v1 = R.next(v1, K[20], s, X1, false); return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[21], s, X, false) }
else { v = R.next(v, K[22], s, X); v = R.next(v, K[23], s, X, false) };
if (v?.t) v = R.force(v); last = $9 = v }
i = 2;
{ let v, X; v = R.head(s, K[25]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[26], v.fn); v = (() => { let v1, X1; v1 = $7; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "commerce", K[27], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[28], s, X1, false); v1 = R.next(v1, K[29], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 2; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0.7; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[30], s, X, false) }
else { v = R.next(v, K[31], s, X); v = R.next(v, K[32], s, X, false) };
if (v?.t) v = R.force(v); last = $10 = v }
i = 3;
{ let v, X; v = R.head(s, K[34]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[35], v.fn); v = (() => { let v1, X1; v1 = $7; X1 = { p: ["focus"] };
if (R.plain(v1, "=", s)) { v1 = R.op("=", v1, "science", K[36], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[37], s, X1, false); v1 = R.next(v1, K[38], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[39], s, X, false) }
else { v = R.next(v, K[40], s, X); v = R.next(v, K[41], s, X, false) };
if (v?.t) v = R.force(v); last = $11 = v }
i = 4;
{ let v, X; v = $7; X = { p: ["focus"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[43], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[44].c, s), K[45], s, false); X = null } else v = R.next(v, K[46], s, X, false);
if (v?.t) v = R.force(v); last = $12 = v }
i = 5;
{ let v, X; v = R.head(s, K[48]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[49], v.fn); v = (() => { let v1, X1; v1 = $5; X1 = { p: ["cost"] };
if (R.plain(v1, ">", s)) { v1 = R.op(">", v1, 0, K[50], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[51], s, X1, false); v1 = R.next(v1, K[52], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = $5; X2 = { p: ["cost"] };
if (R.plain(v2, "*", s)) { v2 = R.op("*", v2, 1.5, K[53], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[54], s, X2, false); v2 = R.next(v2, K[55], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = R.head(s, K[56]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[57], v2.fn); v2 = (() => { let v3, X3; v3 = $6; X3 = { p: ["count"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, 0, K[58], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[59], s, X3, false); v3 = R.next(v3, K[60], s, X3, false) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 6; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[61], s, X2, false) }
else { v2 = R.next(v2, K[62], s, X2); v2 = R.next(v2, K[63], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[64], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[65], s, X1, false); v1 = R.next(v1, K[66], s, X1, false) };
if (R.plain(v1, "+", s)) { v1 = R.op("+", v1, (() => { let v2, X2; v2 = R.head(s, K[67]); X2 = { p: ["if"] };
if (v2?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[68], v2.fn); v2 = (() => { let v3, X3; v3 = $4; X3 = { p: ["recruit"] };
if (R.plain(v3, "=", s)) { v3 = R.op("=", v3, $12, K[69], s); if (X3) X3.p = null } else { v3 = R.next(v3, K[70], s, X3, false); v3 = R.next(v3, K[71], s, X3, false, $12) }; return v3?.t ? R.force(v3) : v3 })(); X2 = null;
  if (v2 === true) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 22; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else if (v2 === false) { const s3 = s; { const s = { names: R.NONE, up: s3, depth: s3.depth, through: true, kup: s3 }; let v3, X3; v3 = 0; X3 = null; v2 = v3?.t ? R.force(v3) : v3 } } else v2 = R.next(v2, K[72], s, X2, false) }
else { v2 = R.next(v2, K[73], s, X2); v2 = R.next(v2, K[74], s, X2, false) }; return v2?.t ? R.force(v2) : v2 })(), K[75], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[76], s, X1, false); v1 = R.next(v1, K[77], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[78], s, X, false) }
else { v = R.next(v, K[79], s, X); v = R.next(v, K[80], s, X, false) };
if (v?.t) v = R.force(v); last = $13 = v }
i = 6;
{ let v, X; v = (() => { let v1, X1; v1 = $0; X1 = { p: ["food"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $8, K[82], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[83], s, X1, false); v1 = R.next(v1, K[84], s, X1, false, $8) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $1; X1 = { p: ["production"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $9, K[85], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[86], s, X1, false); v1 = R.next(v1, K[87], s, X1, false, $9) }; return v1?.t ? R.force(v1) : v1 })(), K[88], s); if (X) X.p = null } else { v = R.next(v, K[89], s, X, false); v = R.next(v, K[90], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $2; X1 = { p: ["gold"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $10, K[91], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[92], s, X1, false); v1 = R.next(v1, K[93], s, X1, false, $10) }; return v1?.t ? R.force(v1) : v1 })(), K[94], s); if (X) X.p = null } else { v = R.next(v, K[95], s, X, false); v = R.next(v, K[96], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["science"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, $11, K[97], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[98], s, X1, false); v1 = R.next(v1, K[99], s, X1, false, $11) }; return v1?.t ? R.force(v1) : v1 })(), K[100], s); if (X) X.p = null } else { v = R.next(v, K[101], s, X, false); v = R.next(v, K[102], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $13, K[103], s); if (X) X.p = null } else { v = R.next(v, K[104], s, X, false); v = R.next(v, K[105], s, X, tail, $13) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 0; X = null;\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, 22, K[0], s); if (X) X.p = null } else { v = R.next(v, K[1], s, X, false); v = R.next(v, K[2], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 0; X = null;
if (R.plain(v, "-", s)) { v = R.op("-", v, 22, K[0], s); if (X) X.p = null } else { v = R.next(v, K[1], s, X, false); v = R.next(v, K[2], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"expansion\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "expansion"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 0; X = null;\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, 12, K[0], s); if (X) X.p = null } else { v = R.next(v, K[1], s, X, false); v = R.next(v, K[2], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 0; X = null;
if (R.plain(v, "-", s)) { v = R.op("-", v, 12, K[0], s); if (X) X.p = null } else { v = R.next(v, K[1], s, X, false); v = R.next(v, K[2], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"wonders\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "wonders"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;\ns.fn = (n, f) => { switch (n) {\n    case \"focus\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"other\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"gap\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"shared\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"wars\": if (f) $4 = f.v; else return { v: $4 }; return;\n    case \"nature\": if (f) $5 = f.v; else return { v: $5 }; return;\n    case \"crowd\": if (i <= 0) return; if (f) $6 = f.v; else return { v: $6 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"focus\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"other\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"gap\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"shared\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"wars\", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, \"nature\", m, t);\ni = 0;\n{ let v, X; v = R.head(s, K[1]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $2; X1 = { p: [\"gap\"] };\nif (R.plain(v1, \"<\", s)) { v1 = R.op(\"<\", v1, 9, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = 9; X2 = null;\nif (R.plain(v2, \"-\", s)) { v2 = R.op(\"-\", v2, $2, K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false, $2) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 4, K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[12], s, X, false) }\nelse { v = R.next(v, K[13], s, X); v = R.next(v, K[14], s, X, false) };\nif (v?.t) v = R.force(v); last = $6 = v }\ni = 1;\n{ let v, X; v = (() => { let v1, X1; v1 = R.head(s, K[16]); X1 = { p: [\"rival-temper\"] };\nv1 = R.sendName(v1, K[17], s, X1, false, $0); return v1?.t ? R.force(v1) : v1 })(); X = null;\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = R.head(s, K[18]); X1 = { p: [\"rival-temper\"] };\nv1 = R.sendName(v1, K[19], s, X1, false, $1); return v1?.t ? R.force(v1) : v1 })(), K[20], s); if (X) X.p = null } else { v = R.next(v, K[21], s, X, false); v = R.next(v, K[22], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, (() => { let v1, X1; v1 = $3; X1 = { p: [\"shared\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 24, K[23], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[24], s, X1, false); v1 = R.next(v1, K[25], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[26], s); if (X) X.p = null } else { v = R.next(v, K[27], s, X, false); v = R.next(v, K[28], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, $5, K[29], s); if (X) X.p = null } else { v = R.next(v, K[30], s, X, false); v = R.next(v, K[31], s, X, false, $5) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, $6, K[32], s); if (X) X.p = null } else { v = R.next(v, K[33], s, X, false); v = R.next(v, K[34], s, X, false, $6) };\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, (() => { let v1, X1; v1 = $4; X1 = { p: [\"wars\"] };\nif (R.plain(v1, \"*\", s)) { v1 = R.op(\"*\", v1, 14, K[35], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[36], s, X1, false); v1 = R.next(v1, K[37], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[38], s); if (X) X.p = null } else { v = R.next(v, K[39], s, X, false); v = R.next(v, K[40], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4, $5, $6;
s.fn = (n, f) => { switch (n) {
    case "focus": if (f) $0 = f.v; else return { v: $0 }; return;
    case "other": if (f) $1 = f.v; else return { v: $1 }; return;
    case "gap": if (f) $2 = f.v; else return { v: $2 }; return;
    case "shared": if (f) $3 = f.v; else return { v: $3 }; return;
    case "wars": if (f) $4 = f.v; else return { v: $4 }; return;
    case "nature": if (f) $5 = f.v; else return { v: $5 }; return;
    case "crowd": if (i <= 0) return; if (f) $6 = f.v; else return { v: $6 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "focus", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "other", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "gap", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "shared", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "wars", m, t); $5 = g[5] ? R.force(g[5]) : R.missing(d, "nature", m, t);
i = 0;
{ let v, X; v = R.head(s, K[1]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[2], v.fn); v = (() => { let v1, X1; v1 = $2; X1 = { p: ["gap"] };
if (R.plain(v1, "<", s)) { v1 = R.op("<", v1, 9, K[3], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[4], s, X1, false); v1 = R.next(v1, K[5], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = (() => { let v2, X2; v2 = 9; X2 = null;
if (R.plain(v2, "-", s)) { v2 = R.op("-", v2, $2, K[6], s); if (X2) X2.p = null } else { v2 = R.next(v2, K[7], s, X2, false); v2 = R.next(v2, K[8], s, X2, false, $2) }; return v2?.t ? R.force(v2) : v2 })(); X1 = null;
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 4, K[9], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[10], s, X1, false); v1 = R.next(v1, K[11], s, X1, false) }; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[12], s, X, false) }
else { v = R.next(v, K[13], s, X); v = R.next(v, K[14], s, X, false) };
if (v?.t) v = R.force(v); last = $6 = v }
i = 1;
{ let v, X; v = (() => { let v1, X1; v1 = R.head(s, K[16]); X1 = { p: ["rival-temper"] };
v1 = R.sendName(v1, K[17], s, X1, false, $0); return v1?.t ? R.force(v1) : v1 })(); X = null;
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = R.head(s, K[18]); X1 = { p: ["rival-temper"] };
v1 = R.sendName(v1, K[19], s, X1, false, $1); return v1?.t ? R.force(v1) : v1 })(), K[20], s); if (X) X.p = null } else { v = R.next(v, K[21], s, X, false); v = R.next(v, K[22], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, (() => { let v1, X1; v1 = $3; X1 = { p: ["shared"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 24, K[23], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[24], s, X1, false); v1 = R.next(v1, K[25], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[26], s); if (X) X.p = null } else { v = R.next(v, K[27], s, X, false); v = R.next(v, K[28], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, $5, K[29], s); if (X) X.p = null } else { v = R.next(v, K[30], s, X, false); v = R.next(v, K[31], s, X, false, $5) };
if (R.plain(v, "-", s)) { v = R.op("-", v, $6, K[32], s); if (X) X.p = null } else { v = R.next(v, K[33], s, X, false); v = R.next(v, K[34], s, X, false, $6) };
if (R.plain(v, "-", s)) { v = R.op("-", v, (() => { let v1, X1; v1 = $4; X1 = { p: ["wars"] };
if (R.plain(v1, "*", s)) { v1 = R.op("*", v1, 14, K[35], s); if (X1) X1.p = null } else { v1 = R.next(v1, K[36], s, X1, false); v1 = R.next(v1, K[37], s, X1, false) }; return v1?.t ? R.force(v1) : v1 })(), K[38], s); if (X) X.p = null } else { v = R.next(v, K[39], s, X, false); v = R.next(v, K[40], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;\ns.fn = (n, f) => { switch (n) {\n    case \"standing\": if (f) $0 = f.v; else return { v: $0 }; return;\n    case \"mood\": if (f) $1 = f.v; else return { v: $1 }; return;\n    case \"strength\": if (f) $2 = f.v; else return { v: $2 }; return;\n    case \"seasons\": if (f) $3 = f.v; else return { v: $3 }; return;\n    case \"lost\": if (f) $4 = f.v; else return { v: $4 }; return; } };\nconst g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, \"standing\", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, \"mood\", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, \"strength\", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, \"seasons\", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, \"lost\", m, t);\ni = 0;\n{ let v, X; v = $0; X = { p: [\"standing\"] };\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"match\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"match\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0, $1, $2, $3, $4;
s.fn = (n, f) => { switch (n) {
    case "standing": if (f) $0 = f.v; else return { v: $0 }; return;
    case "mood": if (f) $1 = f.v; else return { v: $1 }; return;
    case "strength": if (f) $2 = f.v; else return { v: $2 }; return;
    case "seasons": if (f) $3 = f.v; else return { v: $3 }; return;
    case "lost": if (f) $4 = f.v; else return { v: $4 }; return; } };
const g = R.gather(d, m, depth, t); $0 = g[0] ? R.force(g[0]) : R.missing(d, "standing", m, t); $1 = g[1] ? R.force(g[1]) : R.missing(d, "mood", m, t); $2 = g[2] ? R.force(g[2]) : R.missing(d, "strength", m, t); $3 = g[3] ? R.force(g[3]) : R.missing(d, "seasons", m, t); $4 = g[4] ? R.force(g[4]) : R.missing(d, "lost", m, t);
i = 0;
{ let v, X; v = $0; X = { p: ["standing"] };
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("match") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("match") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.make(K[2].c, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = \"peace\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "peace"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: [\"if\"] };\nif (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[4], v1.fn); v1 = R.run1(K[5].c.items[0].chain, s); X1 = null;\n  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[6], s, X1, tail) }\nelse { v1 = R.next(v1, K[7], s, X1); v1 = R.next(v1, K[8], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[9], s, X, tail) }\nelse { v = R.next(v, K[10], s, X); v = R.next(v, K[11], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 1; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = R.head(s, K[3]); X1 = { p: ["if"] };
if (v1?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[4], v1.fn); v1 = R.run1(K[5].c.items[0].chain, s); X1 = null;
  if (v1 === true) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 2; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else if (v1 === false) { const s2 = s; { const s = { names: R.NONE, up: s2, depth: s2.depth, through: true, kup: s2 }; let v2, X2; v2 = 0; X2 = null; v1 = v2?.t ? R.force(v2) : v2 } } else v1 = R.next(v1, K[6], s, X1, tail) }
else { v1 = R.next(v1, K[7], s, X1); v1 = R.next(v1, K[8], s, X1, tail) }; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[9], s, X, tail) }
else { v = R.next(v, K[10], s, X); v = R.next(v, K[11], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\n{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get(\"and\") : undefined;\n  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push(\"and\") } else v = R.next(v, K[1], s, X, false) };\nif (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[2].c.items[0].chain, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
{ const f = v instanceof Object && v.f instanceof R.Fields ? v.f.get("and") : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { v = f.v; if (X?.p) X.p.push("and") } else v = R.next(v, K[1], s, X, false) };
if (v?.fn && !v.recv && !v.whole && !v.fn.holds) { v = R.direct(v, R.run1(K[2].c.items[0].chain, s), K[3], s, tail); X = null } else v = R.next(v, K[4], s, X, tail);
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"mood\"] };\nif (R.plain(v, \"<=\", s)) { v = R.op(\"<=\", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["mood"] };
if (R.plain(v, "<=", s)) { v = R.op("<=", v, R.run1(K[1].c.items[0].chain, s), K[2], s); if (X) X.p = null } else { v = R.next(v, K[3], s, X, false); v = R.next(v, K[4], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = 0; X = null;\nif (R.plain(v, \"-\", s)) { v = R.op(\"-\", v, 30, K[0], s); if (X) X.p = null } else { v = R.next(v, K[1], s, X, false); v = R.next(v, K[2], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 0; X = null;
if (R.plain(v, "-", s)) { v = R.op("-", v, 30, K[0], s); if (X) X.p = null } else { v = R.next(v, K[1], s, X, false); v = R.next(v, K[2], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"strength\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 1.2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["strength"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 1.2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"mood\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 26, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["mood"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 26, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"war\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "war"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"if\"] };\nif (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;\n  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }\nelse { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["if"] };
if (v?.fn?.same && !R.hooks.step) { R.deeper(s.depth, K[1], v.fn); v = R.run1(K[2].c.items[0].chain, s); X = null;
  if (v === true) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 3; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else if (v === false) { const s1 = s; { const s = { names: R.NONE, up: s1, depth: s1.depth, through: true, kup: s1 }; let v1, X1; v1 = 0; X1 = null; v = v1?.t ? R.force(v1) : v1 } } else v = R.next(v, K[3], s, X, tail) }
else { v = R.next(v, K[4], s, X); v = R.next(v, K[5], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"lost\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["lost"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"seasons\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 24, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["seasons"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 24, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"seasons\"] };\nif (R.plain(v, \">=\", s)) { v = R.op(\">=\", v, 9, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["seasons"] };
if (R.plain(v, ">=", s)) { v = R.op(">=", v, 9, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"strength\"] };\nif (R.plain(v, \"<\", s)) { v = R.op(\"<\", v, 0.75, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["strength"] };
if (R.plain(v, "<", s)) { v = R.op("<", v, 0.75, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = \"pact\"; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = "pact"; X = null;
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"mood\"] };\nif (R.plain(v, \"<\", s)) { v = R.op(\"<\", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["mood"] };
if (R.plain(v, "<", s)) { v = R.op("<", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"partners\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"partners\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "partners": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "partners", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"partners\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["partners"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 2, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"limit\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"limit\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = R.make(K[1].c, s); X = null;\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "limit": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "limit", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = R.make(K[1].c, s); X = null;
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
if (R.plain(v, "/", s)) { v = R.op("/", v, 4, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"limit\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["limit"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 3, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.run1(K[0].c.items[0].chain, s); X = null;\nif (R.plain(v, \"/\", s)) { v = R.op(\"/\", v, 16, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.run1(K[0].c.items[0].chain, s); X = null;
if (R.plain(v, "/", s)) { v = R.op("/", v, 16, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","s","tail","let v, X;\nv = R.head(s, K[0]); X = { p: [\"limit\"] };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 15, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = R.head(s, K[0]); X = { p: ["limit"] };
if (R.plain(v, "+", s)) { v = R.op("+", v, 15, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, tail) };
return v?.t ? R.force(v) : v
}],
[["R","K","d","env","m","callee","t","depth","const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;\ns.fn = (n, f) => { switch (n) {\n    case \"restored\": if (f) $0 = f.v; else return { v: $0 }; return; } };\n$0 = m === undefined ? R.missing(d, \"restored\", m, t) : m?.t ? R.force(m) : m;\ni = 0;\n{ let v, X; v = $0; X = { p: [\"restored\"] };\nif (R.plain(v, \"*\", s)) { v = R.op(\"*\", v, 60, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };\nif (R.plain(v, \"+\", s)) { v = R.op(\"+\", v, 120, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };\nif (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }\ni = 1e9; return R.close(s, last, t)"],function(R,K,d,env,m,callee,t,depth){
const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, $0;
s.fn = (n, f) => { switch (n) {
    case "restored": if (f) $0 = f.v; else return { v: $0 }; return; } };
$0 = m === undefined ? R.missing(d, "restored", m, t) : m?.t ? R.force(m) : m;
i = 0;
{ let v, X; v = $0; X = { p: ["restored"] };
if (R.plain(v, "*", s)) { v = R.op("*", v, 60, K[1], s); if (X) X.p = null } else { v = R.next(v, K[2], s, X, false); v = R.next(v, K[3], s, X, false) };
if (R.plain(v, "+", s)) { v = R.op("+", v, 120, K[4], s); if (X) X.p = null } else { v = R.next(v, K[5], s, X, false); v = R.next(v, K[6], s, X, tail) };
if (v?.t) v = R.force(v); if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v } last = v }
i = 1e9; return R.close(s, last, t)
}],
[["R","K","s","tail","let v, X;\nv = 30; X = null;\nreturn v?.t ? R.force(v) : v"],function(R,K,s,tail){
let v, X;
v = 30; X = null;
return v?.t ? R.force(v) : v
}]
];
