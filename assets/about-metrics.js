const $=id=>document.getElementById(id),number=n=>Number(n).toLocaleString('en-CA'),ms=n=>number(n)+' ms';
function rows(target,values,total){
 const el=$(target);
 for(const [name,count] of Object.entries(values).sort((a,b)=>b[1]-a[1])){
  const row=document.createElement('li'),label=document.createElement('span'),value=document.createElement('strong'),bar=document.createElement('i');
  label.textContent=name;value.textContent=number(count);bar.setAttribute('aria-hidden','true');bar.style.setProperty('--share',String(count/total*100)+'%');row.append(label,value,bar);el.append(row)
 }
}
function metric(label,value,sub){const el=document.createElement('div'),h=document.createElement('span'),v=document.createElement('strong'),p=document.createElement('small');h.textContent=label;v.textContent=value;p.textContent=sub;el.append(h,v,p);return el}
fetch(new URL('./about-metrics.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('unavailable');return r.json()}).then(d=>{
 $('metric-total').textContent=number(d.total);$('metric-files').textContent=number(d.files)+' source files · '+number(d.ignoredGenerated)+' generated app snapshots excluded';
 $('metric-scope').textContent=d.scope;rows('metric-languages',d.languages,d.total);rows('metric-groups',d.groups,d.total);
 const p=d.performance;
 if(p.legalProvisions)$('metric-bench').append(metric('Ontario legal references',number(p.legalProvisions)+' provisions',number(p.legalInstruments)+' listed instruments · '+(p.legalCompressedBytes/1048576).toFixed(2)+' MiB lazy-loaded dated corpus'));
 if(p.projectRecords)$('metric-bench').append(metric('Harbour Island dataset',number(p.projectRecords)+' rows',number(p.modelElements)+' geometric elements · '+number(p.workDetails)+' work details'+(p.deliverables?' · '+number(p.deliverables)+' deliverables':'')),metric('SQLite seed + index',ms(p.seedMs),'Full project and history · in-memory benchmark'));
 $('metric-bench').append(metric('Field history join',ms(p.joinMs),number(p.reportCount)+' observations · '+number(p.activityCount)+' activities'),metric('Activity filter',ms(p.filterMs),'Same joined field history'),metric('Map grouping',ms(p.mapMs),number(p.mapRows)+' observations → '+number(p.mapGroups)+' groups at 390px'),metric('CPM forecast',ms(p.cpmMs),p.cpmActivities+' Harbour Island activities · warm engine'));
 if(p.multiverse){const m=p.multiverse,median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)],j=median(m.jsWarmMs),w=median(m.wasmWarmMs);$('metric-bench').append(metric('MULTIVERSE · Sprout WASM',ms(w),(j/w).toFixed(1)+'× faster · '+m.runs+' runs, '+m.activities+' activities · exact JS parity'),metric('MULTIVERSE cold forecast',ms(m.wasmColdMs),ms(m.jsColdMs)+' JS · fresh process · measured '+m.measuredAt))}
 if(p.coreDirectory){const c=p.coreDirectory;const reduction=(100*(1-c.projectedChars/c.fullChars)).toFixed(1);$('metric-bench').append(metric('CORE directory transfer',reduction+'% less',number(c.fullChars)+' → '+number(c.projectedChars)+' JSON characters · '+number(c.records)+' identical records'),metric('CORE directory processing',ms(c.projectedMedianMs),ms(c.fullMedianMs)+' full read + relationship graph · Node SQLite median of four, not browser startup'))}
 if(p.registerStartup){const r=p.registerStartup;for(const [label,before,after] of r.samples)$('metric-bench').append(metric(label+' first idle',ms(after),ms(before)+' before · warm headless Chrome, same Harbour Island fixture; exact detail parity'))}
 $('metric-date').textContent='Measured '+d.performance.measuredAt.slice(0,10)+' · '+p.environment+' · field/CPM medians of five runs; seed is one fresh SQLite write. Not page/network latency.';
 if(p.quietHotPaths){const h=p.quietHotPaths;for(const r of h.sort)$('metric-bench').append(metric(r.project+' record sort',ms(r.afterMs),number(r.records)+' rows · '+ms(r.beforeMs)+' before · '+(r.beforeMs/r.afterMs).toFixed(1)+'× · exact order'));const f=h.fieldRefresh,m=h.selectionProjection;$('metric-bench').append(metric('Field-only model update',ms(f.afterMs),ms(f.beforeMs)+' before · '+(f.avoidedKiB/1024).toFixed(1)+' MiB unchanged geometry transfer avoided'),metric('Model selection projection','<0.01 ms',ms(m.beforeMs)+' before · cached geometry · CPU projection only'));}
 if(p.beforeMs){$('metric-before').textContent='Field join: '+ms(p.beforeMs)+' → '+ms(p.comparisonAfterMs||p.joinMs)+' ('+number(Math.round(p.beforeMs/(p.comparisonAfterMs||p.joinMs)))+'× faster), same synthetic records and exact relationships. Before median of three runs; after median of five.';$('metric-before').hidden=false}
 $('metric-loading').hidden=true;$('metric-body').hidden=false;
}).catch(()=>{$('metric-loading').textContent='The source measurement report is temporarily unavailable.'});
const run=$('metric-run'),result=$('metric-local');let worker;
run.addEventListener('click',()=>{
 if(worker)return;run.disabled=true;result.textContent='Running locally…';
 try{worker=new Worker(new URL('../2/lab/performance-worker.js',import.meta.url),{type:'module'});const finish=()=>{worker?.terminate();worker=null;run.disabled=false};
 const timeout=setTimeout(()=>{result.textContent='Benchmark did not finish in 45 seconds.';finish()},45000);
 worker.onmessage=({data})=>{clearTimeout(timeout);finish();result.textContent=data.error?'Benchmark unavailable: '+data.error:'This device: '+ms(data.result.joinMs)+' field join · '+ms(data.result.filterMs)+' filter · '+ms(data.result.mapMs)+' map grouping. Median of '+data.result.reps+' runs.'};
 worker.onerror=()=>{clearTimeout(timeout);finish();result.textContent='The local worker could not start.'};worker.postMessage('run')}catch{worker=null;run.disabled=false;result.textContent='This browser cannot start a benchmark worker.'}
});
