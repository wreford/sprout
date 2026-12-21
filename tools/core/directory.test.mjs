// No dependencies: node tools/core/directory.test.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { REGISTERS, CORE_REGISTER_ROUTES, REGISTER_BY_KIND, REGISTER_BY_ROUTE, OWNER_BY_KIND, ownerURL, coreKindURL } from "../../2/host/core-directory.js";
const catalog=readFileSync(new URL("../../2/apps/index.html",import.meta.url),"utf8");
assert.equal(REGISTER_BY_KIND.size,REGISTERS.length,"register kinds must be unique");
assert.equal(REGISTER_BY_ROUTE.size,REGISTERS.length,"register pages must be unique");
for(const r of OWNER_BY_KIND.values()){
  assert(existsSync(new URL("../../2/apps/"+r.route+".html",import.meta.url)),r.route+" must have a working page");
  assert(catalog.includes('href="'+r.route+'.html"'),r.route+" must be discoverable in the app catalogue");
}
for(const route of CORE_REGISTER_ROUTES)assert(REGISTER_BY_ROUTE.has(route),route+" is hidden from launcher only if CORE lists it");
assert(!CORE_REGISTER_ROUTES.has("requirements"),"TRACE stays a primary tool");
assert.equal(ownerURL("rfis","rfi-hi-01"),"rfi.html?show=rfi-hi-01");
assert.equal(ownerURL("activities","act-01"),"schedule.html?show=act-01");
assert.equal(ownerURL("actions","action-hi-01"),"actions.html?show=action-hi-01");
// minutes.sp now consumes show and tests exact meeting selection.
assert.equal(ownerURL("meetings","meeting-hi-01"),"minutes.html?show=meeting-hi-01");
assert.equal(ownerURL("opportunities","opp-01"),"pipeline.html?show=opp-01");
assert.equal(coreKindURL("rfis"),"atlas.html#kind=rfis");
assert.equal(ownerURL("unknown"),"");
console.log(REGISTERS.length+" registers, "+OWNER_BY_KIND.size+" explicit record owners verified");
