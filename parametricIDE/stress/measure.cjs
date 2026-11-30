// node stress/measure.cjs FILE.sp: load a big model into the blank model of a served Xtrůd and time each stage
// load a big Sprout model into the blank model and measure each stage
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist","--js-flags=--expose-gc"]});const p=await b.newPage({viewport:{width:1440,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem("pide.seen.new",JSON.stringify("2026-11-30b"));});
await p.goto((process.env.PIDE_URL||'http://localhost:8893/parametricIDE/')+'#blank');await p.waitForFunction(()=>window.PIDE&&PIDE.ready&&PIDE.model,null,{timeout:90000});
const file=process.argv[2];
const r=await p.evaluate(async file=>{const out={};const T=()=>performance.now();const code=await (await fetch(file)).text();out.lines=code.split("\n").length;
 let t=T(); PIDE.setCode(code); await new Promise(r=>{const w=()=>{if(PIDE.model&&PIDE.model.parts.length>3||PIDE.broken)r();else setTimeout(w,50)};w()}); out.build=Math.round(T()-t);
 out.broken=PIDE.broken?JSON.stringify(PIDE.broken).slice(0,300):null; const m=PIDE.model; out.notes=m.notes.slice(0,3).map(n=>String(n.text||n).slice(0,120)); out.parts=m.parts.length; out.comps=m.assembly?m.assembly.comps.length:0; out.mates=m.assembly?m.assembly.mates.length:0;
 out.packages=PIDE.schedule?PIDE.schedule.rows.length:0; out.gates=PIDE.schedule?PIDE.schedule.gates.length:0; out.problems=PIDE.schedule?PIDE.schedule.problems.length:0;
 if(!PIDE.schedule)return out; t=T(); const s=await import("./schedule.js"); const f=s.forecast(PIDE.schedule,2000,1); out.forecast2000=Math.round(T()-t); out.p50=s.dayISO(f.p50); out.p80=s.dayISO(f.p80); out.planned=s.dayISO(PIDE.schedule.last);
 t=T(); PIDE.toggleEstimate(true); out.estimatePanel=Math.round(T()-t); const e=PIDE.estimate; out.total=Math.round(e.total); out.costP50=e.spread&&Math.round(e.spread.p50); out.costP80=e.spread&&Math.round(e.spread.p80); PIDE.toggleEstimate(false);
 t=T(); PIDE.toggleGantt(true); out.gantt=Math.round(T()-t); out.ganttNodes=document.querySelectorAll("#ganttBody *").length;
 t=T(); PIDE.planDay(PIDE.schedule.first+400,false); out.dayChange=Math.round(T()-t); PIDE.toggleGantt(false);
 const v=PIDE.view; t=T(); for(let i=0;i<10;i++)v.render(); out.frame=Math.round((T()-t)/10);
 t=T(); PIDE.rebuild(false); await new Promise(r=>setTimeout(r,50)); out.keptRebuild=Math.round(T()-t);
 out.heapMB=performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null; localStorage.removeItem("pide.code.blank"); return out;},file);
console.log(JSON.stringify(r,null,0), errs.slice(0,3)); await b.close();})();
