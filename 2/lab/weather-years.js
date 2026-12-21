// Fixed illustrative weather exposure, never a visitor's live project store.
import { weatherYears, maskOf, WEATHER, YEARS } from '../../engine/fmc.js';
import { dayOf, weekday, MON, validDate, fdate } from '../../engine/time.js';
export const title='Thirty years of weather';
const FIRST='harbour-island';
const KINDS=[['wind',WEATHER.wind,'--s1'],['rain',WEATHER.rain,'--num'],['cold',WEATHER.cold,'--s2']];
const MONTH_STARTS=[0,31,59,90,120,151,181,212,243,273,304,334];
const doyOf=d=>{const t=new Date(d*864e5);return Math.round((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5)};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=name=>getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const nfmt=n=>Number(n).toLocaleString('en-CA',{maximumFractionDigits:1});
const point=(x,r)=>[r*Math.cos(x),r*Math.sin(x)];
const angle=d=>d/366*Math.PI*2-Math.PI/2;
// The old page built an entire SQLite store merely to read these two compact
// fixture lists. They are owned by data.js, which seedRows(detail:false) copies.
export async function read(){
 const {projects,activities}=await import('../demo/data.js');
 return structuredClone({projects,activities});
}
// Count each calendar weekday using the exact same day-of-year mapping as
// fmc. Accumulate frequency by day-of-year once instead of repeating dates
// in all 30 simulations. Invalid dated records are excluded and disclosed.
export function exposure(activities,project,years=weatherYears()){
 const acts=[],excluded=[];
 for(const a of activities.filter(a=>a.project===project&&maskOf(a.weather))){
  const mask=maskOf(a.weather);
  if(!validDate(a.start)||!validDate(a.finish)||a.finish<a.start){excluded.push({id:a.id,name:a.name});continue}
  const s=dayOf(a.start),f=dayOf(a.finish),days=new Uint32Array(366);let working=0;
  for(let d=s;d<=f;d++)if(weekday(d)%6){days[doyOf(d)]++;working++}
  const met=years.map(y=>days.reduce((n,count,d)=>n+(y[d]&mask?count:0),0)),sorted=met.slice().sort((p,q)=>p-q),h=sorted.length>>1;
  const kinds=KINDS.filter(([,bit])=>mask&bit).map(([k])=>k),median=sorted.length?(sorted.length%2?sorted[h]:(sorted[h-1]+sorted[h])/2):0;
  acts.push({...a,mask,kinds,kind:kinds[0],working,calendar:f-s+1,from:doyOf(s),to:doyOf(f),met,min:sorted[0]??0,median,max:sorted.at(-1)??0,share:working?median/working:0});
 }
 return {acts,excluded};
}
export const meets=(activities,project,years=weatherYears())=>exposure(activities,project,years).acts;
export const yearly=(years=weatherYears())=>KINDS.map(([k,bit])=>[k,years.length?years.reduce((n,y)=>n+y.reduce((m,v)=>m+(v&bit?1:0),0),0)/years.length:0]);
export function visibleActs(acts,kind='',sort='median'){
 const selected=acts.filter(a=>!kind||a.kinds.includes(kind));
 const compare=sort==='plan'?((a,b)=>a.start.localeCompare(b.start)):sort==='share'?((a,b)=>b.share-a.share):((a,b)=>b.median-a.median);
 return selected.sort((a,b)=>compare(a,b)||a.start.localeCompare(b.start)||a.id.localeCompare(b.id));
}
export function ringLayout(size,years=YEARS){
 const R=size/2-5,outer=R-25,inner=outer*.25,ring=(outer-inner)/Math.max(1,years);
 return {size,R,outer,inner,ring};
}
export function ringAt(size,x,y,years=YEARS){
 const {inner,outer,ring}=ringLayout(size,years),r=Math.hypot(x-size/2,y-size/2);
 return r>=inner&&r<outer?Math.floor((r-inner)/ring):-1;
}
// Keep all thirty rings almost full-radius; only the selected activity takes
// one outer band's space. Canvas hit testing uses CSS pixels, not device pixels.
export function draw(canvas,activity=null,years=weatherYears(),highlight=-1){
 const size=Math.max(1,Math.min(canvas.parentElement.clientWidth||640,640)),dpr=Math.min(devicePixelRatio||1,2),g=canvas.getContext('2d');
 if(!g)return;
 const {R,outer,inner,ring}=ringLayout(size,years.length);if(outer<=inner)return;
 canvas.width=Math.round(size*dpr);canvas.height=Math.round(size*dpr);canvas.style.width=canvas.style.height=size+'px';
 g.scale(dpr,dpr);g.translate(size/2,size/2);
 const colours=Object.fromEntries(KINDS.map(([k,,v])=>[k,css(v)]));
 const clear=css('--mutbg'),bg=css('--bg'),fg=css('--fg'),muted=css('--muted'),sans=css('--sans')||'system-ui';
 g.clearRect(-size/2,-size/2,size,size);
 for(let i=0;i<years.length;i++){
  const y=years[i],r=inner+(i+.5)*ring;
  g.globalAlpha=highlight<0||highlight===i?1:.2;g.lineWidth=ring*.86;
  g.strokeStyle=clear;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
  // Batch like-coloured intervals into one stroke per weather kind and ring.
  for(const [k,bit] of KINDS){g.strokeStyle=colours[k];g.beginPath();for(let d=0;d<366;){if(!(y[d]&bit)){d++;continue}let e=d+1;while(e<366&&y[e]&bit)e++;g.moveTo(...point(angle(d),r));g.arc(0,0,r,angle(d),angle(e));d=e}g.stroke()}
 }
 g.globalAlpha=1;g.lineWidth=.7;g.strokeStyle=bg;g.fillStyle=muted;g.font=`${size<420?10:12}px ${sans}`;g.textAlign='center';g.textBaseline='middle';
 MONTH_STARTS.forEach((d,m)=>{const a=angle(d);g.beginPath();g.moveTo(...point(a,inner));g.lineTo(...point(a,outer));g.stroke();g.fillText(MON[m],...point(angle(d+15),R-5))});
 if(activity){const from=angle(activity.from),to=activity.calendar>=366?from+Math.PI*2:angle(activity.to+1);g.strokeStyle=fg;g.lineWidth=3;g.beginPath();g.arc(0,0,outer+7,from,to);g.stroke()}
 if(highlight>=0&&highlight<years.length){g.strokeStyle=fg;g.lineWidth=.7;g.beginPath();g.arc(0,0,inner+highlight*ring+.3,0,Math.PI*2);g.stroke();g.beginPath();g.arc(0,0,inner+(highlight+1)*ring-.3,0,Math.PI*2);g.stroke()}
 g.fillStyle=fg;g.font=`${size<420?11:15}px ${sans}`;g.fillText(highlight<0?'30 years':`Year ${highlight+1}`,0,-5);g.fillStyle=muted;g.font=`${size<420?8:10}px ${sans}`;g.fillText('simulated',0,9);g.setTransform(1,0,0,1,0,0);
}
const dot=k=>`<i class="weather-dot" style="background:var(${KINDS.find(x=>x[0]===k)[2]})" aria-hidden="true"></i>`;
export const legend=()=>KINDS.map(([k])=>`<li>${dot(k)}${k}</li>`).join('')+`<li><i style="background:var(--mutbg)"></i>no tagged weather</li><li><i style="background:var(--fg)"></i>selected span</li>`;
export function table(acts,project,selected='',year=-1){
 if(!acts.length)return `<p class="weather-note">No matching weather-tagged activity in ${esc(project?.title||'this project')}.</p>`;
 const row=a=>`<tr class="${a.id===selected?'active':''}"><td><button type="button" data-activity="${esc(a.id)}" aria-pressed="${a.id===selected}">${esc(a.name)}<small>${a.kinds.map(k=>dot(k)+k).join(' · ')}</small></button></td><td>${year<0?nfmt(a.min):nfmt(a.met[year])}</td><td>${nfmt(a.median)}</td><td>${nfmt(a.max)}</td></tr>`;
 return `<table class="weather-table"><thead><tr><th scope="col">Activity</th><th scope="col">${year<0?'Fewest':`Year ${year+1}`}</th><th scope="col">Median</th><th scope="col">Most</th></tr></thead><tbody>${acts.map(row).join('')}</tbody></table>`;
}
export function createWeatherView({projects,activities,years=weatherYears()},doc=document){
 const $=s=>doc.querySelector(s),order=[...projects.filter(p=>p.id===FIRST),...projects.filter(p=>p.id!==FIRST)],project=$('#project'),year=$('#year'),kind=$('#kind'),sort=$('#sort'),chart=$('#rings'),tableEl=$('#table');
 let selected='',result={acts:[],excluded:[]},shown=[],currentProject,paintQueued=false;
 project.innerHTML=order.map(p=>`<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('');
 $('#project-control').hidden=order.length<2;year.innerHTML='<option value="">All 30</option>'+years.map((_,i)=>`<option value="${i}">Year ${i+1}</option>`).join('');
 $('#climate').textContent='Average days per synthetic year: '+yearly(years).map(([k,n])=>`${Math.round(n)} ${k}`).join(' · ')+'. Types may overlap.';$('#legend').innerHTML=legend();
 const yearIndex=()=>year.value===''?-1:Number(year.value);
 const selectedAct=()=>shown.find(a=>a.id===selected)||null;
 function paint(){paintQueued=false;draw(chart,selectedAct(),years,yearIndex())}
 function requestPaint(){if(paintQueued)return;paintQueued=true;requestAnimationFrame(paint)}
 function detail(){
  const a=selectedAct(),yi=yearIndex();$('#activity-detail').hidden=!a;if(!a)return;
  $('#activity-name').textContent=a.name;$('#activity-span').textContent=`${fdate(a.start)} – ${fdate(a.finish)} · ${a.working.toLocaleString('en-CA')} planned weekdays · ${a.kinds.join(', ')}`;
  $('#activity-stats').innerHTML=[['Fewest',a.min],['Median',a.median],['Most',a.max]].map(([l,v])=>`<span>${l}<b>${nfmt(v)}</b></span>`).join('');
  $('#year-summary').textContent=yi>=0?`Year ${yi+1}: ${nfmt(a.met[yi])} affected weekdays in this span; ${nfmt(a.working?100*a.met[yi]/a.working:0)}% of planned weekdays.`:`Median exposure is ${nfmt(a.share*100)}% of planned weekdays. Select a simulated year to see its exact count.`;
 }
 function refreshSelection(){detail();requestPaint()}
 function updateList(){
  shown=visibleActs(result.acts,kind.value,sort.value);
  if(!shown.some(a=>a.id===selected))selected=shown[0]?.id||'';
  $('#results').textContent=`${shown.length} of ${result.acts.length} activities · counts in affected weekdays`;
  tableEl.innerHTML=table(shown,currentProject,selected,yearIndex());
  refreshSelection();
 }
 function compute(){
  currentProject=order.find(p=>p.id===project.value)||order[0];if(!currentProject){$('#head').textContent='No compact demonstration project.';return}
  result=exposure(activities,currentProject.id,years);selected='';
  $('#head').textContent=`${currentProject.title} · ${result.acts.length} weather-tagged activities with valid spans${result.excluded.length?` · ${result.excluded.length} invalid spans excluded`:''}.`;
  updateList()
 }
 project.onchange=compute;kind.onchange=sort.onchange=updateList;year.onchange=updateList;
 tableEl.onclick=e=>{const b=e.target.closest?.('[data-activity]');if(!b||!shown.some(a=>a.id===b.dataset.activity))return;selected=b.dataset.activity;for(const n of tableEl.querySelectorAll('[data-activity]')){const on=n.dataset.activity===selected;n.setAttribute('aria-pressed',String(on));n.closest('tr').classList.toggle('active',on)}refreshSelection()};
 chart.onclick=e=>{const b=chart.getBoundingClientRect(),i=ringAt(b.width,e.clientX-b.left,e.clientY-b.top,years.length);if(i>=0){year.value=String(i);updateList()}};
 const resize=new ResizeObserver(requestPaint);resize.observe(chart.parentElement);
 const theme=new MutationObserver(requestPaint);theme.observe(doc.documentElement,{attributes:true,attributeFilter:['data-theme']});
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',requestPaint);
 compute();return {dispose(){resize.disconnect();theme.disconnect()},get selected(){return selected},get exposed(){return result.acts}};
}
export async function show(){
 try{const fixture=await read();createWeatherView(fixture)}catch(e){document.querySelector('#head').textContent='Could not open the weather example: '+e.message;document.querySelector('#head').classList.add('weather-error');console.error(e)}
 finally{document.body.dataset.done='1'}
}
