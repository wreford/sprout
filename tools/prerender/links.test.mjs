import assert from "node:assert/strict";
import {rewriteUnscopedSelfLinks as rewrite} from "./links.mjs";
const cases = [
  ["/2/apps/app.html?name=rfi", "/2/apps/rfi.html"],
  ["/2/apps/app.html?name=rfi&amp;project=longlac-camp", "/2/apps/app.html?name=rfi&amp;project=longlac-camp"],
  ["/2/apps/app.html?name=rfi&amp;project=harbour-island&amp;record=17#notes", "/2/apps/app.html?name=rfi&amp;project=harbour-island&amp;record=17#notes"],
  ["/2/apps/app.html?name=rfi#notes", "/2/apps/app.html?name=rfi#notes"],
  ["/2/apps/app.html?name=rfi-other", "/2/apps/app.html?name=rfi-other"],
  ["https://other.example/2/apps/app.html?name=rfi", "https://other.example/2/apps/app.html?name=rfi"]
];
for(const [before,after] of cases) for(const q of ['"',"'"]) {
  assert.equal(rewrite(`<a href=${q}${before}${q}>Open</a>`,"rfi"),`<a href=${q}${after}${q}>Open</a>`);
}
console.log("Unscoped conversion and scoped query/fragment preservation passed");
