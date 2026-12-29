import {PARALLEL_HISTORIES,parallelHistory,chooseParallel} from './parallel-histories.js?v=99-settlers-arrive-20261229';
// Small presentation layer: preset/size selection and explicit, editable setup.
// Artwork is resized from the existing game paintings, not a second large
// download of each portrait. Simulation and save state remain unchanged.
import {SCENARIOS,START_ERAS,DIFFICULTIES,VICTORIES} from './scenarios.js?v=99-settlers-arrive-20261229';
import {WORLD_SIZES,worldSize} from './world-geometry.js?v=99-settlers-arrive-20261229';
import {PACES} from './pace.js?v=99-settlers-arrive-20261229';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const densityNames={off:'None',sparse:'Sparse',normal:'Normal',dense:'Many'};
export const scenarioArt=key=>SCENARIOS.some(q=>q.id===key)?'art/scenario-'+key+'-v85.webp':null;
export function scenarioTimeEstimate(x){
 const room=worldSize(x.size),pace=PACES[x.pace]||PACES.marathon,seconds=({compact:40,large:65,grand:95,huge:150})[room.id]||60,turns=x.turnLimit*pace.turnScale,minutes=turns*seconds/60;
 if(x.victory==='sandbox')return 'Open-ended · choose jump length in Saga';
 return '≈ '+(minutes<60?Math.round(minutes)+' min':(Math.round(minutes/6)/10)+' h')+' at '+seconds+' s/turn if all '+turns+' turns played'
}
export function scenarioSummary(x,regions=[]){
 const room=worldSize(x.size),pace=PACES[x.pace]||PACES.marathon;
 return [
 ['World',room.name+' · '+(room.w*room.h).toLocaleString('en-US')+' hexes'],
 ['Rivals',String(x.rivals)],
 ['Region',x.region==='random'?'Random region':regions.find(r=>r.key===x.region)?.name||x.region],
 ['Starting era',START_ERAS[x.era]?.name||'Random age'],
 ...(x.parallel?[['Divergence',parallelHistory(x.parallel)?.name||'Seeded random Earth']]:[]),
 ['Pace',pace.name],
 ...(x.parallel?[]:[['Difficulty',DIFFICULTIES[x.difficulty]?.name||'Standard']]),
 ['Victory',VICTORIES[x.victory]||VICTORIES.all],
 ['Estimated play time',scenarioTimeEstimate(x)],
 ['Turn limit',x.victory==='sandbox'?'No deadline':String(x.turnLimit*pace.turnScale)+' turns'],
 ['Founding traditions',(x.pantheonStrength||1)+'× benefits'],
 ['Independent cities',densityNames[x.cityStateDensity]||'Normal'],
 ['City-state benefits',x.cityStateDensity==='off'?'Disabled':(x.cityStateStrength||1)+'× benefits']
 ]
}
export function scenarioSummaryLine(x){
 const room=worldSize(x.size),pace=PACES[x.pace]||PACES.marathon;
 return room.name+(x.parallel?' · Parallel Earth':'')+' · '+x.rivals+(x.rivals===1?' rival':' rivals')+' · '+pace.name+' · '+(x.victory==='sandbox'?'No deadline':x.turnLimit*pace.turnScale+' turns')+(x.pantheonStrength>1?' · '+x.pantheonStrength+'× traditions':'')+(x.cityStateDensity!=='off'&&x.cityStateStrength>1?' · '+x.cityStateStrength+'× city-state':'');
}
const img=(key,cls)=>'<img class="'+cls+'" src="'+scenarioArt(key)+'" alt="" width="256" height="144" decoding="async">';
const options=(values,v)=>values.map(([k,n])=>'<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('');
export const SCENARIO_FIELDS=['region','era','difficulty','pace','rivals','victory','turnLimit','pantheonStrength','cityStateDensity','cityStateStrength','parallel'];
export function scenarioSetupHtml(x,seed,regions,expanded=false){
 const p=SCENARIOS.find(q=>q.id===x.id)||SCENARIOS[0],room=worldSize(x.size);
 const select=(key,label,values)=>'<label'+(key==='difficulty'?' data-ordinary-difficulty'+(x.parallel?' hidden':''):'')+'>'+esc(label)+'<select id="scenario-'+key+'">'+options(values,key==='parallel'?x.parallel||'off':x[key])+'</select></label>';
 const cards=SCENARIOS.map(q=>'<button class="scenario-preset" data-do="scenario-preset" data-key="'+q.id+'" aria-pressed="'+(x.id===q.id)+'">'+img(q.id,'scenario-picture')+'<b>'+esc(q.name)+'</b></button>').join('');
 const sizes=Object.values(WORLD_SIZES).map(q=>'<button class="world-size" data-do="scenario-size" data-key="'+q.id+'" aria-pressed="'+(room===q)+'"><b>'+esc(q.name)+'</b><small>'+(q.w*q.h).toLocaleString('en-US')+' hexes · '+q.maxRivals+' rivals max</small></button>').join('');
 return '<div class="scenario-body"><h2>New journey</h2><div class="scenario-feature">'+img(p.id,'scenario-feature-art')+'<div><h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p></div></div><div class="scenario-presets" role="group" aria-label="Scenarios">'+cards+'</div><h3 class="world-size-title">World size</h3><div class="world-sizes" role="group" aria-label="World size">'+sizes+'</div><div class="scenario-fields">'+select('parallel','Parallel Earth',[['off','Ordinary history'],['random','Random divergence'],...PARALLEL_HISTORIES.map(h=>[h.id,h.name])])+'</div><details class="scenario-settings" '+(expanded?'open':'')+'><summary>Customize world</summary><div class="scenario-fields">'+
 select('region','Region',[['random','Random'],...regions.map(r=>[r.key,r.name])])+select('era','Starting era',Object.entries(START_ERAS).map(([k,o])=>[k,o.name]))+select('difficulty','Difficulty',Object.entries(DIFFICULTIES).map(([k,o])=>[k,o.name]))+select('pace','Campaign pace',Object.entries(PACES).map(([k,o])=>[k,o.name]))+select('rivals','Rival civilizations',Array.from({length:room.maxRivals},(_,i)=>[i+1,String(i+1)]))+select('pantheonStrength','Pantheon benefits',[[1,'1× normal'],[3,'3× powerful'],[10,'10× wild']])+select('cityStateDensity','Independent cities',Object.entries(densityNames))+select('cityStateStrength','City-state benefits',[[1,'1× normal'],[3,'3× powerful'],[10,'10× wild']])+select('victory','Victory',Object.entries(VICTORIES))+select('turnLimit','Base turn limit',[80,100,120,150,200].map(n=>[n,n+' turns']))+
 '<label>World seed<input id="scenario-seed" type="number" required min="0" max="2147483646" value="'+esc(seed)+'"></label><button class="quiet-action" data-do="scenario-roll">Randomize seed</button></div></details></div>'+
 '<div class="scenario-footer"><p id="scenario-summary">'+esc(scenarioSummaryLine(x))+'</p><div class="scenario-actions"><button class="choice primary" data-do="scenario-review"><span>Begin journey</span><span>›</span></button><button class="choice" data-do="scenario-watch"><span>Watch world</span><span>▶</span></button></div></div>';
}
export function scenarioReviewHtml(x,seed,practice,regions=[]){
 const p=SCENARIOS.find(q=>q.id===x.id)||SCENARIOS[0],h=chooseParallel(seed,x.parallel,x.era);
 return '<div class="scenario-body"><h2>'+esc(h?.name||p.name)+'</h2><div class="scenario-review-art">'+(h?'<img class="scenario-review-image" src="art/'+esc(h.art)+'" alt="" decoding="async">':img(p.id,'scenario-review-image'))+'</div>'+(h?'<p><b>'+esc(h.cause)+'</b></p><p class="small-note">'+esc(h.effect)+'</p>':'')+'<dl class="scenario-review-grid">'+scenarioSummary(x,regions).map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl><p class="small-note">Time is a planning estimate. Victory can come earlier; automation and Watch are usually faster.</p><p class="small-note">Seed '+esc(seed)+'. '+(practice?'This replaces only your practice save. Your main journey stays untouched.':'Starting a new journey replaces the active local save and its timelines. Your earned Atlas mastery and travel marks are retained on this device. Download a backup to keep the playable timelines.')+'</p></div><div class="scenario-footer"><div class="scenario-actions"><button class="choice primary" data-do="confirm-new"><span>'+(practice?'Replace practice and begin':'Replace save and begin')+'</span><span>›</span></button><button class="choice" data-do="scenario-back"><span>Back</span><span>‹</span></button></div></div>';
}
