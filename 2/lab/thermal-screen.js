import {parseScenario,screen,schema} from './thermal-screen-model.js';
const $=id=>document.getElementById(id), fmt=(v,d=1)=>v===null||v===undefined?'—':new Intl.NumberFormat('en-CA',{maximumFractionDigits:d}).format(v);
const node=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e};
function table(headers,rows){const t=node('table'),h=t.createTHead().insertRow(),b=t.createTBody(),wrap=node('div');wrap.className='scroll';wrap.tabIndex=0;
 for(const v of headers){const th=node('th',v);th.scope='col';h.append(th)}
 for(const row of rows){const tr=b.insertRow();for(const [i,v] of row.entries()){const cell=node(i===0?'th':'td',v);if(i===0)cell.scope='row';tr.append(cell)}}
 wrap.append(t);return wrap}
const example={schema,name:'Fictional thermal comparison',notes:'Fictional inputs to demonstrate the controls. Not project benchmarks.',common:{generationMW:100,gridMW:45,computeLimitMW:45,itMW:32,pue:1.12,electricityCADMWh:65,fuelCADGJ:8,boilerEfficiency:.9,discountRate:.07,years:25},seasons:[
 {name:'Cold',hours:3200,load:1,lakeC:5,returnScreenC:13,heatDemandMW:22},{name:'Mild',hours:5560,load:.85,lakeC:8,returnScreenC:17,heatDemandMW:5}],options:[
 {name:'Shared spine',flowM3s:1.15,heatTransferMW:28,directFraction:.52,liftSourceMW:8,heatingCOP:4,lossFraction:.1,pumpMW:1.7,fixedCADm:27,variableCADmPerITMW:.22,annualCADm:.7},
 {name:'Standalone modules',flowM3s:1.05,heatTransferMW:26,directFraction:.50,liftSourceMW:8,heatingCOP:4,lossFraction:.03,pumpMW:1.3,fixedCADm:13,variableCADmPerITMW:.75,annualCADm:.9}]};
let scenario=null, sequence=0;
const status=text=>{$('status').textContent=text};
const fields={generationMW:'Generation · MW',gridMW:'Reserved for grid · MW',computeLimitMW:'Compute allocation ceiling · MW',itMW:'Installed IT · MW'};
function render(){
 $('workspace').hidden=!scenario;$('save').disabled=$('clear').disabled=!scenario;
 if(!scenario){for(const id of ['name','notes','scale','summary','results'])$(id).replaceChildren();$('source').value='';return}
 $('name').textContent=scenario.name;$('notes').textContent=scenario.notes;
 $('source').value=JSON.stringify(scenario,null,2);$('scale').replaceChildren();
 for(const [key,title] of Object.entries(fields)){
  const label=node('label',title+' '),input=node('input');input.type='number';input.min='0';input.step='any';input.value=scenario.common[key]??'';
  input.onchange=()=>{try{const changed=structuredClone(scenario);changed.common[key]=input.value===''?null:input.valueAsNumber;set(JSON.stringify(changed),'Scale updated.')}catch(e){status(e.message)}};
  label.append(input);$('scale').append(label)
 }
 const {results,power}=screen(scenario), baseline=results[1];
 $('summary').replaceChildren(node('p','Available power after grid reservation and allocation ceiling: '+fmt(power)+' MW.'),table(['Option','Screen','Capital · CAD M','Annual · CAD M','Present cost · CAD M'],results.map(r=>[r.name,r.gate,fmt(r.capex,2),fmt(r.annual,2),fmt(r.pv,2)])));
 if(results.every(r=>r.gate==='Within entered screens'&&r.pv!==null)){
  const delta=results[0].pv-baseline.pv;
  $('summary').append(node('p',results[0].name+' minus '+baseline.name+': '+fmt(delta,2)+' M CAD in modeled present cost.'))
 }
 $('results').replaceChildren(...results.map(r=>{
  const section=node('section');section.append(node('h2',r.name),table(['Period','Hours','Heat recovered for use · MW','Supplemental heat · MW','Lake load · MW','Return · °C','Return margin · °C','Power margin · MW'],r.rows.map(p=>[p.name,fmt(p.hours,0),fmt(p.delivered),fmt(p.heatGap),fmt(p.lake),fmt(p.returnC),fmt(p.returnMargin),fmt(p.powerMargin)])));return section;
 }));
}
function set(text,message){scenario=parseScenario(text);render();status(message)}
$('file').onchange=async e=>{
 const token=++sequence,f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{if(f.size>100000)throw Error('Choose a JSON scenario smaller than 100 kB.');const text=await f.text();if(token===sequence)set(text,'Loaded locally. No file was uploaded.')}
 catch(err){if(token===sequence)status('File not loaded. '+err.message)}
};
$('example').onclick=()=>{++sequence;set(JSON.stringify(example),'Fictional example loaded.')};
$('apply').onclick=()=>{++sequence;try{set($('source').value,'Assumptions updated locally.')}catch(e){status(e.message)}};
$('clear').onclick=()=>{++sequence;scenario=null;render();status('Cleared from this tab. Downloaded files are unchanged.')};
$('save').onclick=()=>{if(!scenario)return;const url=URL.createObjectURL(new Blob([JSON.stringify(scenario,null,2)+'\n'],{type:'application/json'})),link=node('a');link.href=url;link.download='thermal-scenario.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
