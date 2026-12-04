// Xtrůd's big model test, on its button only (it is heavy): Xtrůd opens in a frame on this page, builds a synthetic tower
// of about 11,000 parts (parametricIDE/perf-big.js), and its rows join the table above, so Copy as text has them too.
// ?xtrud=small runs the small tower, for the test suite.
(() => { const b = $("#xtrud"), say = t => { $("#xstatus").textContent = t; }, size = /[?&]xtrud=small\b/.test(location.search) ? "small" : "big";
  b.onclick = () => {
    if (!$("#t").dataset.done) return say("Wait for the tests above to finish first, so the two don't share the device.");
    b.disabled = true; delete b.dataset.done; say("Xtrůd is loading and building the tower: a few minutes on a phone, most of it the store taking the rows out at the end…");
    const f = document.createElement("iframe"); f.src = `../parametricIDE/?perf=${size}`; f.title = "Xtrůd running its big model test"; $("#xframe").replaceChildren(f); f.scrollIntoView({ block: "center" });
    const heard = e => { if (e.source !== f.contentWindow || !e.data || e.data.xtrud === undefined) return; const m = e.data.xtrud;
      if (m !== "done") return add(m);
      removeEventListener("message", heard); f.remove(); b.disabled = false; b.dataset.done = "1"; say("Finished: its rows are at the end of the table."); };
    addEventListener("message", heard);
  };
})();
