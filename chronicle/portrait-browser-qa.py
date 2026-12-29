"""Optional browser regression for the actual game on iPhone 16 and wide screens.

Usage: python portrait-browser-qa.py --browser /path/to/chromium
Requires Playwright in the developer environment; the game itself has no dependency.
Run against a local immutable release entry, never the user's actual saved journey.
"""
import argparse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import json
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DEVICES = [(393, 852, 3), (393, 700, 3), (320, 568, 2), (760, 800, 1), (1150, 768, 1)]
METRICS = """() => {
  const box = e => {const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom}};
  const q = s => box(document.querySelector(s));
  return {nav:q('.nav'),panel:q('.inspector'),hud:q('.hud'),sheet:q('#sheet'),
    toggle:q('#sheet-toggle'),next:q('#next'),width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
    cells:[...document.querySelectorAll('.hud>div:not([hidden])')].map(e=>({text:e.innerText,overflow:e.scrollWidth>e.clientWidth})),
    tabs:[...document.querySelectorAll('.nav>button')].map(box),
    actions:[...document.querySelectorAll('.inspector:not(.collapsed) .quick-action')].map(box)};
}"""


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *_):
        pass


def check(browser, url, device, count, output):
    w, h, dpr = device
    context = browser.new_context(
        viewport={"width": w, "height": h}, device_scale_factor=dpr,
        is_mobile=w < 760, has_touch=w < 760,
    )
    try:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        page.locator("#home-play:not([disabled])").wait_for(timeout=30000)
        page.locator("#home-play").click()
        page.locator("#next").click()
        page.get_by_role("button", name="Welcome the artisans", exact=False).click()
        metrics = page.evaluate(METRICS)
        assert metrics["nav"]["bottom"] <= (46 if w >= 1150 else 90)
        assert metrics["scrollWidth"] == w, metrics
        assert not any(c["overflow"] for c in metrics["cells"]), metrics
        assert len(metrics["cells"]) == 5
        assert all(t["h"] >= 44 for t in metrics["tabs"])
        if w < 760:
            assert metrics["toggle"]["w"] == metrics["toggle"]["h"] == 44
            assert all(a["bottom"] <= metrics["panel"]["bottom"] + 1 for a in metrics["actions"]), metrics
            page.locator("#sheet-toggle").click()
            assert page.locator(".inspector.collapsed").is_visible()
            page.locator("#sheet-toggle").click()
            assert not page.locator(".inspector.collapsed").count()
        # Verify dense synthetic text without mutating the game or saved data.
        ids = ["gold", "science", "culture", "prestige", "gold-rate", "science-rate", "culture-rate"]
        original = page.evaluate("ids => ids.map(id=>[id,document.getElementById(id).textContent])", ids)
        page.evaluate("""ids => ids.forEach(id=>document.getElementById(id).textContent=id.endsWith('-rate')?'+1234':'12345')""", ids)
        assert not any(c["overflow"] for c in page.evaluate(METRICS)["cells"])
        page.evaluate("rows=>rows.forEach(([id,text])=>document.getElementById(id).textContent=text)", original)
        page.locator("#more").click()
        page.get_by_role("button", name="Settings", exact=True).click()
        assert page.get_by_role("button", name="Audio").is_visible()
        page.locator("#close-dialog").click()
        if w < 760:
            page.locator("#map-tools-toggle").click()
            assert page.locator("#zoom-in").is_visible()
            page.locator("#map-tools-toggle").click()
        if output:
            page.screenshot(path=str(output / f"map-{w}x{h}@{dpr}x.png"))
        page.locator("#tab-research").click()
        page.get_by_role("button", name="Planner ›").click()
        catalogue = page.get_by_role("combobox", name="Explore a discovery")
        assert catalogue.locator("option").count() == count
        assert not errors, errors
        print(json.dumps({"viewport": [w, h], "deviceScale": dpr, "header": metrics["nav"]["bottom"],
                          "selectionHeight": metrics["panel"]["h"], "discoveries": count, "errors": errors}))
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", help="Optional installed headless Chromium executable")
    parser.add_argument("--entry", default="chronicle/index.html")
    parser.add_argument("--discoveries", type=int, default=62)
    parser.add_argument("--screenshots", type=Path, help="Optional screenshot output directory")
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
    Thread(target=server.serve_forever, daemon=True).start()
    local = f"http://127.0.0.1:{server.server_port}/{args.entry}?practice=1&seed=824233&scenario=random&size=compact&region=nile"
    try:
        with sync_playwright() as player:
            browser = player.chromium.launch(executable_path=args.browser)
            try:
                for device in DEVICES:
                    check(browser, local, device, args.discoveries, args.screenshots)
            finally:
                browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
