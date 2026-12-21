"""Exercises shared store, native schedule, real SITE associations and guarded draft/apply."""
import argparse, os, json
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser()
a.add_argument("--base",default="http://127.0.0.1:8824")
a.add_argument("--chromium",default="/tmp/taskiap-browser-package/chromium")
args=a.parse_args()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=args.chromium,args=["--no-sandbox","--disable-gpu"])
 page=b.new_page(viewport={"width":1440,"height":900})
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.goto(args.base+"/2/apps/crew-capacity.html?project=harbour-island",wait_until="domcontentloaded")
 page.locator("#cc-work").wait_for(state="visible",timeout=150000)
 assert "70 activities" in page.locator("#cc-status").inner_text()
 assert page.locator("#cc-source").input_value()=="activity-hi-t2-structure"
 assert page.locator("#cc-target").input_value()=="activity-hi-t3-structure"
 assert "8 of 9" in page.locator("#cc-map-note").inner_text()
 assert page.locator('[data-element="hi-tower-t2"]').count()==1
 page.locator("#cc-map-fit").click()
 assert page.locator("#cc-map-fit").inner_text()=="Focus proposal"
 page.locator("#cc-map-fit").click()
 # Drag the source card onto the exact T3 geometry. Dispatch matching native
 # drag events because card and map are vertically separated on the screen.
 page.evaluate("""() => {const a=document.querySelector('[data-id="activity-hi-t2-structure"]'),b=document.querySelector('[data-element="hi-tower-t3"]'),dt=new DataTransfer();a.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));b.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));b.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}))}""")
 assert page.locator("#cc-source").input_value()=="activity-hi-t2-structure"
 assert page.locator("#cc-target").input_value()=="activity-hi-t3-structure"
 assert page.locator("#cc-map-reset").is_visible()
 page.locator("#cc-map-reset").click()
 # Actual desktop drag/drop from T3 to T2; then reverse through touch-friendly buttons.
 page.locator('[data-id="activity-hi-t3-structure"]').drag_to(page.locator('[data-id="activity-hi-t2-structure"]'))
 assert page.locator("#cc-source").input_value()=="activity-hi-t3-structure"
 assert page.locator("#cc-target").input_value()=="activity-hi-t2-structure"
 page.locator('[data-id="activity-hi-t2-structure"]').get_by_role("button",name="Source:",exact=False).click()
 page.locator('[data-id="activity-hi-t3-structure"]').get_by_role("button",name="Destination:",exact=False).click()
 assert page.locator("#cc-source").input_value()=="activity-hi-t2-structure"
 assert page.locator("#cc-target").input_value()=="activity-hi-t3-structure"
 page.locator("#cc-capacity").fill("400");page.locator("#cc-hours").fill("8");page.locator('input[value="linear"]').check()
 def preview():
  page.locator("#cc-preview").click();page.locator("#cc-results").wait_for(state="visible",timeout=120000)
  t=page.locator("#cc-results").inner_text()
  assert "166 → 203" in t and "247 → 205" in t and "$40,171,200" in t
 preview()
 for width,height in [(1440,900),(390,844),(844,390),(1920,1080)]:
  page.set_viewport_size({"width":width,"height":height});page.wait_for_timeout(100)
  assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,height)
 page.set_viewport_size({"width":390,"height":844})
 page.locator("#cc-review-open").click();page.locator("#cc-reviewer").fill("Crew planning audit");page.locator("#cc-reason").fill("Review two workfaces")
 page.locator("#cc-save-draft").click();page.locator("#cc-review").wait_for(state="hidden",timeout=60000)
 page.wait_for_function("document.getElementById('cc-status').textContent.includes('Draft saved.')",timeout=120000)
 read="""async () => {
  const S=await import('/2/host/store.js');
  return (await S.query("select kind,id,data from records where (kind='activities' and id in ('activity-hi-t2-structure','activity-hi-t3-structure')) or (kind='changes' and id like 'change-crew-%')")).map(x=>({...x,data:JSON.parse(x.data)}))
 }"""
 draft=page.evaluate(read)
 acts={r["id"]:r["data"] for r in draft if r["kind"]=="activities"}
 assert acts["activity-hi-t2-structure"]["size"]==110 and acts["activity-hi-t3-structure"]["size"]==95
 changes=[r["data"] for r in draft if r["kind"]=="changes"];assert len(changes)==1 and not changes[0]["crewCapacity"]["staffingApplied"]
 preview()
 page.locator("#cc-review-open").click();page.locator("#cc-reviewer").fill("Crew planning audit");page.locator("#cc-reason").fill("Review and apply planned staffing/durations")
 page.locator("#cc-apply").click();page.locator("#cc-review").wait_for(state="hidden",timeout=60000)
 page.wait_for_function("document.getElementById('cc-status').textContent.includes('Reviewed activity plan and draft saved.')",timeout=120000)
 applied=page.evaluate(read);aa={r["id"]:r["data"] for r in applied if r["kind"]=="activities"}
 assert aa["activity-hi-t2-structure"]["size"]==90 and aa["activity-hi-t3-structure"]["size"]==115
 assert aa["activity-hi-t2-structure"]["remaining-days"]==203 and aa["activity-hi-t3-structure"]["remaining-days"]==205
 for key in aa:
  assert aa[key]["pct"]==acts[key]["pct"] and aa[key]["start"]==acts[key]["start"] and aa[key]["finish"]==acts[key]["finish"]
 assert len([r for r in applied if r["kind"]=="changes" and r["data"]["crewCapacity"]["staffingApplied"]])==1
 page.reload(wait_until="domcontentloaded");page.locator("#cc-work").wait_for(state="visible",timeout=120000)
 assert "90" in page.locator('[data-id="activity-hi-t2-structure"]').inner_text()
 assert not errors,errors
 print("PASS: actual map, DnD, touch-friendly selection, native forecast, 4 viewports, draft preserves activity records, guarded apply writes both plans and persists after refresh. Zero page errors.")
 b.close()
