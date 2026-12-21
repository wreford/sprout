import {activeWorkspace} from '../host/project-workspace.js';
import {highlightSprout} from '../host/sprout-highlight.js';
import * as Store from '../host/store.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {recordURL} from '../host/core-directory.js';
import {make as ideLink} from '../ide/link.js';
import {openCreator,MAX_ROWS} from '../host/sprout-context.js';
import {DATASETS,EXAMPLES,MAX_RECORDS,MAX_CODE,MAX_OUTPUT,program,projectRows,localCommand,promptFor} from './app-creator-model.js';
const $=s=>document.querySelector(s), el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e};
const params=new URL(location.href).searchParams;
let project=params.get('project')||activeWorkspace(), recipe={...EXAMPLES[0].recipe},selected=params.getAll('id').filter(s=>s&&s.length<=240).slice(0,100),selectedExample=0,records=[],loaded='',job=0,worker=null,timer=null,level='blocks',proposalRecipe=null,dirty=false;
const source=$('#source'),syntax=highlightSprout(source),state=$('#state');
function opt(sel,values,value,empty){sel.replaceChildren();if(empty!==undefined)sel.append(new Option(empty,''));for(const x of values){const [id,label]=Array.isArray(x)?x:[x,x];sel.append(new Option(label,id))}sel.value=value||''}
function note(text){$('#block-note').textContent=text}
function scope(text){$('#scope').textContent=text}
function fmt(n){return typeof n==='number'&&Number.isFinite(n)?n.toLocaleString('en-CA',{maximumFractionDigits:2}):String(n??'Not measured')}
function restore(ask=true){if(ask&&dirty&&!confirm('Replace manual code edits with the current block recipe?'))return false;source.value=program(recipe);syntax.refresh();dirty=false;note('Blocks and code are synchronized.');updateIDE();return true}
function updateIDE(){$('#ide').disabled=dirty;$('#ide-cells').disabled=dirty||!records.length||records.length>MAX_ROWS;$('#code-note').textContent=dirty?'Download your edited program. Opening with project cells is restricted to block-generated programs.':'Open the generated program with up to 100 selected local cells. This snapshot cannot be shared as a page link. Code-only handoff is in export options.'}
function setLevel(next){level=next;for(const b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(b.dataset.level===level));$('#blocks').hidden=level!=='blocks';$('#code-panel').hidden=level==='blocks';syntax.refresh();$('#hal-panel').hidden=level!=='hal'}
function inputs(){
 const d=DATASETS[recipe.dataset];$('#dataset').value=recipe.dataset;
 opt($('#filter-field'),d.fields,recipe.filter,'No filter');$('#filter-op').value=recipe.op;$('#filter-value').value=recipe.value;
 opt($('#group'),d.groups,recipe.group,'No grouping');$('#metric').value=recipe.metric;opt($('#amount'),d.numeric,recipe.field,'Select numeric field');$('#display').value=recipe.display;
 $('#data-label').textContent=d.label;$('#data-fields').textContent=d.fields.join(' · ');
 $('#amount').disabled=recipe.metric==='count';$('#filter-op').disabled=$('#filter-value').disabled=!recipe.filter;
 values();for(const b of document.querySelectorAll('[data-example]'))b.setAttribute('aria-current',String(Number(b.dataset.example)===selectedExample));$('#example-detail').textContent=selectedExample>=0?EXAMPLES[selectedExample].summary:'Custom dataset or recipe.';
}
function values(){const f=$('#filter-field').value;const xs=[...new Set(records.map(r=>r[f]).filter(x=>x!==undefined))].slice(0,80);$('#values').replaceChildren(...xs.map(x=>new Option('',String(x))))}
function readRecipe(){return {...recipe,filter:$('#filter-field').value,op:$('#filter-op').value,value:$('#filter-value').value,group:$('#group').value,metric:$('#metric').value,field:$('#amount').value,display:$('#display').value}}
function saveURL(){const u=new URL(location.href);u.searchParams.set('project',project);u.searchParams.set('kind',recipe.dataset);u.searchParams.delete('id');for(const id of selected)u.searchParams.append('id',id);history.replaceState(null,'',u)}
function stop(){job++;if(worker)worker.terminate();worker=null;clearTimeout(timer);$('#run-code').disabled=$('#build').disabled=false}
function error(text){state.textContent='Stopped';$('#result').replaceChildren(el('p',text,'ac-error'))}
function payload(fields){return fields.map(f=>"'"+f+"',json_extract(data,'$."+f+"')").join(',')}
async function loadCells(){
 const target=project,kind=recipe.dataset,ids=[...selected],key=JSON.stringify([target,kind,ids]);
 if(key===loaded)return records;
 const d=DATASETS[kind];if(!d)throw Error('Dataset is not exposed.');
 const bind=[kind,target,...ids],select='select json_object('+payload(d.fields)+') as data from records where kind=? and json_extract(data,\'$.project\')=?'+(ids.length?' and id in ('+ids.map(()=>'?').join(',')+')':'')+' order by pos limit '+(MAX_RECORDS+1);
 await Store.idle();
 const rows=await Store.query(select,bind);
 if(rows.length>MAX_RECORDS)throw Error('Dataset exceeds '+MAX_RECORDS.toLocaleString()+' cells. Open a smaller record selection; no partial result shown.');
 if(ids.length&&rows.length!==ids.length)throw Error('One or more selected records do not exist in this project/dataset. Choose the entire dataset explicitly.');
 const projected=projectRows(rows.map(r=>JSON.parse(r.data)),kind);if(project!==target||recipe.dataset!==kind||JSON.stringify(ids)!==JSON.stringify(selected))throw Error('Dataset changed; run again.');
 records=projected;loaded=key;updateIDE();scope((ids.length?'Selected ':'')+fmt(records.length)+' project cells · '+d.label+' · local snapshot');$('#all-records').hidden=!ids.length;values();saveURL();return projected;
}
function showResult(r,ms) {
 if(!r||typeof r.title!=='string'||!['bars','table'].includes(r.display)||!Number.isFinite(r.count)||!Number.isFinite(r['measured-count'])||!Array.isArray(r.rows)||!Array.isArray(r.groups))throw Error('Returned cell needs title, display, count, measured-count, metric, groups and rows.');
 $('#view-title').textContent=r.title;state.textContent='Sprout · '+ms+' ms';
 const box=$('#result'),stat=el('div',undefined,'ac-stat');
 stat.append(el('strong',r['measured-count']===0&&r.unit!=='records'?'—':fmt(r.metric)),el('span',r.unit||'metric'));box.replaceChildren(stat);
 box.append(el('p',fmt(r.count)+' matching cells · '+fmt(r['measured-count'])+' measured · '+fmt(records.length)+' loaded','ac-muted'));
 const groups=r.groups.filter(g=>g&&Number.isFinite(g.value)&&['string','number'].includes(typeof g.label)).slice(0,80);
 if(groups.length&&r.display==='bars'){
  const bars=el('div',undefined,'ac-bars'),max=Math.max(1,...groups.map(g=>Math.abs(g.value)));
  for(const g of groups.sort((a,b)=>b.value-a.value)){const row=el('div',undefined,'ac-bar'),track=el('div',undefined,'ac-track'),fill=el('div',undefined,'ac-fill');fill.style.width=Math.abs(g.value)/max*100+'%';track.append(fill);row.append(el('span',g.label),track,el('b',fmt(g.value)));bars.append(row)}box.append(bars);
 }
 if(r.groups.length>80)box.append(el('p','Only first 80 groups displayed.','ac-muted'));
 if(groups.length&&r.display==='table'){
  const list=el('div',undefined,'ac-bars');for(const g of groups)list.append(el('div',g.label+' · '+fmt(g.value)));box.append(list)
 }
 const rs=r.rows.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)).slice(0,MAX_OUTPUT);
 if(!rs.length){box.append(el('p','No matching table rows.','ac-muted'));return}
 const fields=DATASETS[recipe.dataset].fields.filter(k=>rs.some(x=>x[k]!==undefined));
 const table=el('table',undefined,'ac-table'),head=el('thead'),hr=el('tr'),body=el('tbody');
 const selectHeader=el('th','Select');hr.append(selectHeader);fields.forEach(f=>hr.append(el('th',f)));head.append(hr);table.append(head,body);
 const validIds=new Set(records.map(x=>x.id)),chosen=new Set();
 const pickButton=el('button','Use selected cells (0)');pickButton.type='button';pickButton.disabled=true;
 pickButton.onclick=()=>{stop();selected=[...chosen];loaded='';setLevel('sprout');run()};
 function updatePick(){pickButton.textContent='Use selected cells ('+chosen.size+')';pickButton.disabled=!chosen.size;}
 for(const r0 of rs){const row=el('tr'),pick=el('td');pick.className='ac-pick';
 if(validIds.has(r0.id)){const checkbox=el('input');checkbox.type='checkbox';checkbox.setAttribute('aria-label','Select '+r0.id);checkbox.onchange=()=>{checkbox.checked?chosen.add(r0.id):chosen.delete(r0.id);updatePick()};pick.append(checkbox)}row.append(pick);
 for(const f of fields){const td=el('td');if(f==='id'&&validIds.has(r0.id)){
 const a=el('a',r0.id);a.href='../apps/'+recordURL(recipe.dataset,r0.id,{project});td.append(a);
 }else{const v=r0[f];td.textContent=['string','number','boolean'].includes(typeof v)?fmt(v).slice(0,500):''}row.append(td)}body.append(row)}
 const wrap=el('div',undefined,'ac-table-wrap');wrap.append(table);box.append(el('p','Source cells shown: '+rs.length+' (preview limit '+MAX_OUTPUT+')','ac-muted'),pickButton,wrap);
 if(recipe.dataset==='components'||recipe.dataset==='commitments'||recipe.dataset==='risks')box.append(el('p','Stored amounts only. Linked or nested rows may overlap; this is not a reconciled cost roll-up or expected risk exposure.','ac-muted'));
}
async function run(){
 stop();const token=job;state.textContent='Reading local cells…';$('#run-code').disabled=$('#build').disabled=true;
 try{
  const data=await loadCells();if(token!==job)return;
  const text=source.value;if(text.length>MAX_CODE)throw Error('Program is too long; 20,000 character limit.');
  state.textContent='Running Sprout…';
  worker=new Worker(new URL('./app-creator-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{if(token!==job)return;try{if(data.error)error(data.error);else showResult(data.result,data.ms)}catch(e){error(e.message)}finally{stop()}};
  worker.onerror=e=>{if(token!==job)return;error(e.message||'Worker failed');stop()};
  timer=setTimeout(()=>{if(token!==job)return;error('Sprout preview exceeded five seconds and was stopped. Simplify the program.');stop()},5000);
  worker.postMessage({source:text,records:data});
 }catch(e){if(token===job){error(e.message);stop()}}
}
function chooseExample(n){
 if(dirty&&!confirm('Replace manual code edits with this example?'))return;
 stop();selected=[];selectedExample=n;recipe={...EXAMPLES[n].recipe};loaded='';records=[];inputs();restore(false);run()
}
for(const [i,x] of EXAMPLES.entries()){const b=el('button');b.type='button';b.dataset.example=i;b.setAttribute('aria-label',x.name+' — '+x.summary);b.append(el('b',x.name),el('span',x.summary));b.onclick=()=>chooseExample(i);$('#examples').append(b)}
for(const b of document.querySelectorAll('[data-ac-view]'))if(b.tagName==='BUTTON')b.onclick=()=>{document.querySelector('.ac-workbench').dataset.acView=b.dataset.acView;document.querySelectorAll('button[data-ac-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};
for(const b of document.querySelectorAll('[data-level]'))b.onclick=()=>setLevel(b.dataset.level);
opt($('#dataset'),Object.entries(DATASETS).map(([k,d])=>[k,d.label]),recipe.dataset);
$('#dataset').onchange=()=>{const next=$('#dataset').value;if(dirty&&!confirm('Replace manual code edits and load the selected dataset?')){$('#dataset').value=recipe.dataset;return}stop();selected=[];loaded='';records=[];selectedExample=-1;recipe={...recipe,dataset:next,filter:'',value:'',op:'eq',group:DATASETS[next].groups[0]||'',field:'',metric:'count'};inputs();restore(false);run()};
$('#project').onchange=()=>{stop();project=$('#project').value;selected=[];loaded='';records=[];run()};
$('#all-records').onclick=()=>{stop();selected=[];loaded='';run()};
for(const id of ['filter-field','filter-op','filter-value','group','metric','amount','display'])$('#'+id).oninput=()=>{selectedExample=-1;$('#example-detail').textContent='Custom recipe. Generate & run to update.';document.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-current','false'));$('#amount').disabled=$('#metric').value==='count';$('#filter-op').disabled=$('#filter-value').disabled=!$('#filter-field').value;values();note('Block changes pending. Generate & run to apply.');};
$('#build').onclick=()=>{try{const next=readRecipe();program(next);if(dirty&&!confirm('Replace manual code edits with this block program?'))return;recipe=next;restore(false);run()}catch(e){note(e.message)}};
source.oninput=()=>{dirty=source.value!==program(recipe);note(dirty?'Manual code differs from the block recipe. Generating again replaces edits.':'Blocks and code are synchronized.');updateIDE()};
$('#restore').onclick=()=>{if(restore())run()};$('#run-code').onclick=run;
$('#download').onclick=()=>{const u=URL.createObjectURL(new Blob([source.value],{type:'text/plain'})),a=el('a');a.href=u;a.download='taskiap-'+recipe.dataset+'-app.sp';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)};
$('#ide').onclick=async()=>{if(dirty)return;const got=await ideLink('app-'+recipe.dataset,source.value+'\n-- Supply your own input cells; project data stays in the Lab.\napp []\n',new URL('../ide/index.html',location.href).href);if(got.address){try{sessionStorage.setItem('taskiap.ide.entry',new URL(got.address).hash);location.href=got.address}catch(e){$('#code-note').textContent='Cannot open IDE: browser storage unavailable.'}}else $('#code-note').textContent='Program too long for IDE handoff. Download .sp instead.'};
$('#ide-cells').onclick=async()=>{if(dirty)return;try{const data=await loadCells();if(data.length>MAX_ROWS)throw Error('Select up to 100 input cells using the preview checkboxes.');openCreator({records:data,kind:recipe.dataset,project,generated:source.value,recipe});}catch(e){$('#code-note').textContent=e.message}};
function proposal(text,config=null){proposalRecipe=config;$('#proposal').value=text;$('#hal-proposal').hidden=false;$('#hal-note').textContent='Review the proposal. Apply only if it is what you want.'}
function local(){try{if(dirty)throw Error('Local commands modify block-generated code only. For manual code, prepare an LLM prompt or edit Sprout directly.');const next=localCommand(recipe,$('#hal-request').value);proposal(program(next),next)}catch(e){$('#hal-note').textContent=e.message}}
$('#hal-local').onclick=local;for(const b of document.querySelectorAll('[data-command]'))b.onclick=()=>{$('#hal-request').value=b.dataset.command;local()};
$('#hal-prompt').onclick=()=>{$('#prompt').value=promptFor({source:source.value,dataset:recipe.dataset,request:$('#hal-request').value});$('#hal-external').hidden=false;$('#hal-note').textContent='Prompt includes schema, request and current code. No project rows are added automatically; review code for any private values before sharing with an external model.'}
$('#copy-prompt').onclick=async()=>{try{await navigator.clipboard.writeText($('#prompt').value);$('#hal-note').textContent='Prompt copied. Paste into your chosen model.'}catch{ $('#prompt').select();$('#hal-note').textContent='Select and copy the prompt.'}};
$('#review').onclick=()=>{const code=$('#llm-response').value.trim();if(code.length&&code.length<=MAX_CODE)proposal(code);else $('#hal-note').textContent='Paste a program up to 20,000 characters.'};
$('#proposal').oninput=()=>{if(proposalRecipe&&$('#proposal').value!==program(proposalRecipe))proposalRecipe=null};
$('#apply').onclick=()=>{if(proposalRecipe){recipe=proposalRecipe;inputs()}source.value=$('#proposal').value;syntax.refresh();dirty=source.value!==program(recipe);updateIDE();$('#hal-proposal').hidden=true;$('#hal-note').textContent='Code applied to the local preview only.';run()};
async function start(){
 try{
  await Store.idle();if(!(await Store.query('select 1 from records limit 1')).length){scope('Opening the standard fictional demonstration…');const rows=seedRows({});await Store.seed(rows,past(rows));await Store.idle()}
  const ps=(await Store.query("select id,data from records where kind='projects' order by pos")).map(r=>({id:r.id,...JSON.parse(r.data)}));
  opt($('#project'),ps.map(p=>[p.id,p.title||p.name||p.id]),project);
  if(!ps.some(p=>p.id===project))throw Error('Requested project does not exist. Choose an available project.');
  const kind=params.get('kind');if(DATASETS[kind]){recipe={...recipe,dataset:kind,group:DATASETS[kind].groups[0]||''};selectedExample=-1}
  else if(selected.length){const kinds=(await Store.query("select distinct kind from records where json_extract(data,'$.project')=? and id in ("+selected.map(()=>'?').join(',')+")",[project,...selected])).map(r=>r.kind).filter(k=>DATASETS[k]);if(kinds.length!==1)throw Error('Record selection is ambiguous or not exposed. Select a dataset to start a new app.');recipe={...recipe,dataset:kinds[0],group:DATASETS[kinds[0]].groups[0]||''};selectedExample=-1}
  inputs();restore(false);if(selected.length)setLevel('sprout');await run();
 }catch(e){scope(e.message);error(e.message);$('#all-records').hidden=!selected.length;inputs();restore(false)}
}
start();

const chooser=document.querySelector('.ac-examples');
if(matchMedia('(max-width:850px)').matches)chooser.open=false;
document.querySelector('#examples').addEventListener('click',e=>{
 const button=e.target.closest('[data-example]');if(!button)return;
 const item=EXAMPLES[Number(button.dataset.example)];
 if(item)document.querySelector('#example-choice').textContent=' · '+item.name;
 if(matchMedia('(max-width:850px)').matches)chooser.open=false;
});
