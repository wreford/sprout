// The stage has no network or storage writes. Report and walkdown exist only in this page.
(() => {
  const $ = id => document.getElementById(id);
  const startingNote = $("note").value;
  const scenes = [
    {no:"01 / FIELD", title:"Stop first. Then report.", caption:"Maya, the foreperson, steps back to the protected side of the barricade. She can see the access problem without entering the work zone.", app:"PULSE", device:"Phone preview", captionPlace:"Harbour Island · Staging Area 5", time:"06:42", image:"pulse-rounds-field.svg", alt:"Illustration of a foreperson standing behind the barricade at Staging Area 5"},
    {no:"02 / PULSE", title:"Give the next person context.", caption:"Show where the access is blocked, what is already in place, and what drivers are asking. Attach the sample photo from the safe side, then post.", app:"PULSE", device:"Phone preview", captionPlace:"Harbour Island · East gate", time:"06:42", image:"pulse-rounds-field.svg", alt:"Illustrative field attachment showing a blocked gate and a barricade"},
    {no:"03 / ROUNDS", title:"Go look, together.", caption:"The planning team follows the source observation back to Maya. The walkdown adds a question you can’t answer from a map: can a driver see the traffic control person from the delivery staging area?", app:"ROUNDS", device:"Tablet / PCC preview", captionPlace:"Harbour Island · Walkdown brief", time:"06:56", image:"pulse-rounds-map.svg", alt:"Schematic showing the safe-side meeting point separate from the closed access area"}
  ];
  const panels = [...document.querySelectorAll("[data-panel]")], tabs = [...document.querySelectorAll("[data-stage]")];
  let unlocked = 0, attached = false, posted = null, scheduled = null;
  function show(n, receipt, focus = true) {
    const s = scenes[n];
    if (!s || n > unlocked) return;
    panels.forEach((p, i) => { p.hidden = i !== n; if (i === n) {p.classList.remove("animate"); void p.offsetWidth; p.classList.add("animate");} });
    tabs.forEach((t, i) => { t.disabled = i > unlocked; if(i === n) t.setAttribute("aria-current","step"); else t.removeAttribute("aria-current"); });
    $("number").textContent=s.no; $("scene-title").textContent=s.title; $("scene-caption").textContent=s.caption;
    $("app-name").querySelector("b").textContent=s.app; $("app-name").querySelector(".app-mark").hidden=s.app!=="PULSE"; $("device").textContent=s.device;
    $("camera").textContent=s.captionPlace; $("time").textContent=s.time;
    if ($("view").getAttribute("src") !== s.image) $("view").src=s.image;
    $("view").alt=s.alt;
    if(receipt) $("receipt").textContent=receipt;
    if(focus) { tabs[n].focus({preventScroll:true}); panels[n].scrollIntoView({block:"nearest",behavior:"instant"}); }
  }
  function photo(){ $("proof").hidden=!attached; $("attach").textContent=attached?"Remove photo":"Take sample photo"; $("attach").setAttribute("aria-pressed",String(attached)); }
  function plan(){ $("walk-state").textContent=scheduled?"ROUNDS · Scheduled":"ROUNDS · Proposed stop"; $("walk-saved").hidden=!scheduled; $("walk-saved").textContent=scheduled?scheduled+" · Maya Singh and the utilities lead · East gate safe-side muster. Access remains constrained.":""; $("add-stop").textContent=scheduled?"Update demo walkdown":"Schedule walkdown in demo"; }
  tabs.forEach((tab,i)=>tab.addEventListener("click",()=>show(i)));
  $("safe").addEventListener("click",()=>{unlocked=Math.max(1,unlocked);show(1,"Safe stop confirmed. You can now capture the observation.");});
  $("attach").addEventListener("click",()=>{attached=!attached;photo();});
  $("report").addEventListener("submit",e=>{
    e.preventDefault();
    const note=$("note").value.trim();
    if(!note){$("note").setCustomValidity("Describe what you found.");$("note").reportValidity();return;}
    posted={note,attached};$("posted-note").textContent=posted.note;$("posted-photo").textContent=posted.attached?"Illustrative photo":"No photo attached";
    scheduled=null;plan();unlocked=2;show(2,"OBS-005 posted in the demo. Now plan the ROUNDS walkdown.");
  });
  $("note").addEventListener("input",()=>$("note").setCustomValidity(""));
  $("view-report").addEventListener("click",()=>show(1,"Showing the source observation. Posting again replaces this demo’s observation."));
  $("walk").addEventListener("submit",e=>{
    e.preventDefault();if(!posted)return;
    scheduled=$("slot").value; plan(); $("receipt").textContent="Walkdown scheduled in the demo at "+scheduled+". No project schedule was changed.";
  });
  $("reset").addEventListener("click",()=>{
    unlocked=0;attached=false;posted=null;scheduled=null;
    $("note").value=startingNote;$("note").setCustomValidity("");$("slot").value="07:20";
    photo();plan();show(0,"This demo stays in your browser tab.");window.scrollTo(0,0);
  });
  show(0,null,false);
})();
