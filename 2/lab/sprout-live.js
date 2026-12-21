import {highlightSprout} from '../host/sprout-highlight.js';
import {EXAMPLES} from './sprout-live-examples.js';
const $=id=>document.getElementById(id), make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=String(text);if(cls)el.className=cls;return el};
const draw=(tag,attrs={})=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
const svg=(label,w=420,h=225)=>draw('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':label});
const svgText=(parent,x,y,t,attrs={})=>{const e=draw('text',{x,y,...attrs});e.textContent=String(t);parent.append(e)};
const isnum=n=>typeof n==='number'&&Number.isFinite(n), clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const display=n=>isnum(n)?n.toLocaleString('en-CA',{maximumFractionDigits:2}):String(n??'—');
const date=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?Date.parse(d+'T00:00:00Z')/86400000:NaN;
const list=Array.isArray;
function section(v){
 const w=v.width,h=v.length,hole=v.opening;
 if(![w,h,hole].every(isnum)||w<=0||h<=0||hole<0||hole>Math.min(w,h))return make('p','Choose positive dimensions and an opening within the footing.','empty');
 const z=Math.min(310/w,165/h),a=w*z,b=h*z,x=(420-a)/2,y=(225-b)/2,cut=hole*z;
 const s=svg('Footing plan with square opening, based on current dimensions');
 // Grid and section are vector linework derived from source values.
 for(let i=25;i<420;i+=25)s.append(draw('line',{x1:i,x2:i,y1:17,y2:208,stroke:'var(--line)','stroke-opacity':.5}));
 for(let i=25;i<215;i+=25)s.append(draw('line',{x1:32,x2:388,y1:i,y2:i,stroke:'var(--line)','stroke-opacity':.5}));
 s.append(draw('rect',{x,y,width:a,height:b,rx:2,fill:'var(--green)','fill-opacity':.18,stroke:'var(--green)','stroke-width':2}));
 if(cut>0)s.append(draw('rect',{x:(420-cut)/2,y:(225-cut)/2,width:cut,height:cut,fill:'var(--code)',stroke:'var(--pink)','stroke-width':2}));
 s.append(draw('line',{x1:x,x2:x+a,y1:y-10,y2:y-10,stroke:'var(--mut)'}),draw('line',{x1:x,x2:x,y1:y-15,y2:y-5,stroke:'var(--mut)'}),draw('line',{x1:x+a,x2:x+a,y1:y-15,y2:y-5,stroke:'var(--mut)'}));
 svgText(s,210,y-15,display(w)+' mm',{'text-anchor':'middle'});
 svgText(s,x+a+14,112,display(h)+' mm',{transform:`rotate(90 ${x+a+14} 112)`,'text-anchor':'middle'});
 if(cut>20)svgText(s,210,117,display(hole),{'text-anchor':'middle'});
 return s;
}
function schedule(v){
 const rows=(list(v.rows)?v.rows:[]).filter(r=>r&&Number.isFinite(date(r.start))&&Number.isFinite(date(r.finish))).slice(0,100);
 if(!rows.length)return make('p','No scheduled activities in the result.','empty');
 const lo=Math.min(...rows.map(r=>date(r.start))),hi=Math.max(...rows.map(r=>date(r.finish))),span=Math.max(1,hi-lo+1);
 const chart=make('div',undefined,'schedule-list');
 for(const row of rows){
  const el=make('div',undefined,'activity'+(row.critical?' critical':''));
  const name=make('span',row.id),track=make('div',undefined,'track');
  const start=100*(date(row.start)-lo)/span,width=100*Math.max(0,date(row.finish)-date(row.start)+(row.days===0?0:1))/span;
  track.style.setProperty('--start',clamp(start,0,100)+'%');track.style.setProperty('--width',clamp(width,0,100)+'%');track.title=`${row.start} to ${row.finish} · float ${row.float} days`;
  track.setAttribute('aria-label',track.title);track.setAttribute('role','img');
  el.append(name,track);chart.append(el);
 }
 const l=make('div',undefined,'legend');l.append(make('span',new Date(lo*86400000).toISOString().slice(0,10)),make('i','Critical'),make('span',v.finish));chart.append(l);return chart;
}
function histogram(v){
 const values=(list(v.samples)?v.samples:[]).filter(isnum).slice(0,20000);
 if(!values.length)return make('p','No numeric samples returned.','empty');
 const min=Math.min(...values),max=Math.max(...values),span=Math.max(1,max-min),n=26,bins=Array(n).fill(0),s=svg('Distribution of actual Sprout samples');
 for(const x of values)bins[Math.min(n-1,Math.floor((x-min)/span*n))]++;
 const top=Math.max(...bins,1),base=188,w=360/n;
 bins.forEach((x,i)=>{const h=150*x/top;s.append(draw('rect',{x:30+i*w+1,y:base-h,width:w-2,height:h,rx:2,fill:min+(i+.5)*span/n<=(v.target??-Infinity)?'var(--green)':'var(--pink)','fill-opacity':.8}))});
 if(isnum(v.target)){const x=30+clamp((v.target-min)/span,0,1)*360;s.append(draw('line',{x1:x,x2:x,y1:18,y2:base,stroke:'var(--amber)','stroke-width':2,'stroke-dasharray':'5 3'}));svgText(s,clamp(x,65,355),13,'Target '+display(v.target),{'text-anchor':'middle'})}
 svgText(s,30,207,display(min));svgText(s,390,207,display(max)+' min',{'text-anchor':'end'});return s;
}
function curve(v){
 const pts=(list(v.points)?v.points:[]).filter(p=>list(p)&&p.length>=2&&p.slice(0,2).every(isnum)).slice(0,4000);
 if(pts.length<2)return make('p','Return at least two [x, y] points.','empty');
 const max=Math.max(1,...pts.flat().map(x=>Math.abs(x))),s=svg('Vector curve derived from current Sprout code');
 for(let x=40;x<420;x+=34)s.append(draw('line',{x1:x,x2:x,y1:17,y2:208,stroke:'var(--line)','stroke-opacity':.5}));
 for(let y=18;y<225;y+=34)s.append(draw('line',{x1:32,x2:388,y1:y,y2:y,stroke:'var(--line)','stroke-opacity':.5}));
 const line=pts.map(p=>[210+p[0]/max*100,112-p[1]/max*100]);
 s.append(draw('polyline',{points:line.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' '),fill:'none',stroke:'var(--green)','stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'}));
 const last=line.at(-1);s.append(draw('circle',{cx:last[0],cy:last[1],r:4,fill:'var(--pink)'}));return s;
}
function table(v){
 const wrap=make('div',undefined,'table-scroll'),t=make('table'),thead=make('thead'),tr=make('tr');
 for(const c of (list(v.columns)?v.columns:[]).slice(0,16))tr.append(make('th',c));thead.append(tr);t.append(thead);const tb=make('tbody');
 for(const row of (list(v.rows)?v.rows:[]).slice(0,100)){if(!list(row))continue;const r=make('tr');for(const cell of row.slice(0,16))r.append(make('td',display(cell)));tb.append(r)}
 if(!tb.children.length){const r=make('tr');const c=make('td','No matching records.');c.colSpan=Math.max(1,tr.children.length);r.append(c);tb.append(r)}
 t.append(tb);wrap.append(t);return wrap;
}
function render(v){
 const root=$('view');root.replaceChildren();
 if(v&&typeof v==='object'&&!list(v)&&typeof v.title==='string')root.append(make('p',v.title,'result-title'));
 const f={section,schedule,histogram,curve,table}[v?.kind];
 try{root.append(f?f(v):make('pre',JSON.stringify(v,null,2)))}catch{root.append(make('pre',JSON.stringify(v,null,2)))}
 if(list(v?.metrics)){const grid=make('div',undefined,'metric-grid');for(const pair of v.metrics.slice(0,9)){if(!list(pair)||pair.length<2)continue;const item=make('div',undefined,'metric');let value=display(pair[1]);if(pair[0]==='CAD estimate'&&isnum(pair[1]))value=pair[1].toLocaleString('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0});item.append(make('strong',value),make('span',pair[0]));grid.append(item)}root.append(grid)}
}
const textarea=$('source'),syntax=highlightSprout(textarea),K='taskiap.lab.sprout-live.';
let active=EXAMPLES[0],revision=0,submitted=0,worker=null,debounce=0,watch=0,busy=false,warm=false,hasResult=false;
const saved=id=>{try{return localStorage.getItem(K+id)}catch{return null}};
function save(){try{localStorage.setItem(K+active.id,textarea.value)}catch{$('storage-note').textContent='Draft storage is unavailable.'}}
function stale(yes){$('view').querySelector('.stale')?.remove();if(yes&&hasResult)$('view').append(make('span','Previous valid result','stale'))}
function status(s){$('status').textContent=s}
function syncKnobs(){
 for(const label of $('knobs').children){const input=label.querySelector('input'),output=label.querySelector('output'),name=input.dataset.key,m=textarea.value.match(new RegExp('^'+name+'\\s*:\\s*(-?\\d+(?:\\.\\d+)?)\\s*$','m')),value=m?Number(m[1]):NaN;
  input.disabled=!isnum(value)||value<Number(input.min)||value>Number(input.max);if(!input.disabled)input.value=String(value);output.value=isnum(value)?display(value):'Edit source';
 }
}
function knobs(){
 $('knobs').replaceChildren();for(const [key,title,min,max,step] of active.knobs){const label=make('label'),head=make('span',title),out=make('output'),input=make('input');input.type='range';input.min=min;input.max=max;input.step=step;input.dataset.key=key;input.setAttribute('aria-label',title);head.append(out);label.append(head,input);$('knobs').append(label);
  input.addEventListener('input',()=>{const re=new RegExp('^('+key+'\\s*:\\s*)-?\\d+(?:\\.\\d+)?(\\s*)$','m');textarea.value=textarea.value.replace(re,(_,a,b)=>a+input.value+b);edited(110)})
 }
 syncKnobs();
}
function error(message,line){status('Cannot run');$('diagnostic').hidden=false;$('diagnostic').textContent=(line?'Line '+line+' · ':'')+message;stale(true);if(!hasResult)$('view').replaceChildren(make('p','Fix the source, then run again.','empty'))}
function terminate(){worker?.terminate();worker=null;clearTimeout(watch);busy=false;warm=false}
function startWorker(){
 const w=new Worker(new URL('./sprout-live-worker.js',import.meta.url),{type:'module'});
 w.onmessage=({data})=>{
  if(worker!==w)return;clearTimeout(watch);busy=false;warm=true;$('run').disabled=false;
  if(data.revision===revision){if(data.error)error(data.error,data.line);else{$('diagnostic').hidden=true;hasResult=true;render(data.value);status('Updated · '+Math.round(data.ms)+' ms')}}
  if(revision!==data.revision&&$('auto').checked)run();
 };
 w.onerror=()=>{if(worker===w){terminate();$('run').disabled=false;error('The Sprout worker could not start. Try Run again.')}};
 return w;
}
function run(){
 clearTimeout(debounce);if(busy)return;
 try{worker??=startWorker()}catch(e){error(e.message);return}
 busy=true;submitted=revision;$('run').disabled=true;status(warm?'Running…':'Loading Sprout…');$('diagnostic').hidden=true;stale(true);worker.postMessage({revision:submitted,source:textarea.value});
 watch=setTimeout(()=>{terminate();$('run').disabled=false;if(submitted===revision)error('The program took too long. Simplify it and try Run again.');else if($('auto').checked)run()},warm?3000:15000);
}
function edited(delay=240){syntax.refresh();revision++;save();syncKnobs();stale(true);clearTimeout(debounce);if($('auto').checked){status('Editing…');debounce=setTimeout(run,delay)}else status('Changes not run')}
function choose(e){
 terminate();clearTimeout(debounce);active=e;revision++;hasResult=false;$('run').disabled=false;textarea.value=saved(e.id)??e.source;syntax.refresh();$('example-name').textContent=e.title;$('tag').textContent=e.tag;$('description').textContent=e.detail;$('hint').textContent=e.hints;$('diagnostic').hidden=true;$('view').replaceChildren(make('p','Running the example…','empty'));
 for(const b of $('examples').children)b.setAttribute('aria-current',String(b.dataset.id===e.id));
 const u=new URL(location.href);u.searchParams.set('example',e.id);history.replaceState(null,'',u);knobs();run();
}
for(const e of EXAMPLES){const b=make('button');b.dataset.id=e.id;b.append(make('span',e.tag),document.createTextNode(e.title));b.onclick=()=>choose(e);$('examples').append(b)}
textarea.addEventListener('input',()=>edited());textarea.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();if(!busy)run()}
});
$('run').onclick=run;$('auto').onchange=()=>{if($('auto').checked)run();else clearTimeout(debounce)};
$('reset').onclick=()=>{textarea.value=active.source;edited(0);if(!$('auto').checked)run()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(textarea.value);$('copy').textContent='Copied';setTimeout(()=>$('copy').textContent='Copy code',1300)}catch{textarea.focus();textarea.select();status('Code selected. Copy it from the editor.')}};
choose(EXAMPLES.find(e=>e.id===new URLSearchParams(location.search).get('example'))||EXAMPLES[0]);
