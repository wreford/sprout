import * as S from '../host/store.js';
import {me} from '../../engine/trust.js';
import {recordURL} from '../host/core-directory.js';
export const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n};
export const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
export const p=text=>el('p',text,'cf-muted'),heading=(text)=>el('h3',text);
export const name=r=>r?.title||r?.name||r?.id||'—', money=v=>v===undefined||v===null||v===''?'—':new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:2}).format(Number(v));
export const href=(kind,r)=>{
 const id=typeof r==='string'?r:r.id,project=typeof r==='string'?'':r.project,query=(v)=>new URLSearchParams({...v,...project?{project}:{}});
 if(kind==='commitments')return 'commitment-workspace.html?'+query({show:id});
 if(['quotes','invoices','changes'].includes(kind))return 'commercial-controls.html?'+query({mode:kind==='quotes'?'procurement':kind,show:id});
 if(kind==='transmittals')return 'transmittal-workspace.html?'+query({show:id});
 if(['documents','packages','submittals','deliverables'].includes(kind))return 'document-workspace.html?'+query({kind,show:id});
 return recordURL(kind,id,{project})||('core-record.html?'+query({kind,id}));
};
export const link=(text,url)=>{const a=el('a',text);a.href=url;return a};
export const newId=kind=>kind.replace(/s$/,'')+'-'+crypto.randomUUID();
export const core=(kind,id)=>link('CORE record','core-record.html?'+new URLSearchParams({kind,id}));
export function section(title){const n=el('section',undefined,'cf-section');n.append(heading(title));return n}
export function statCards(items){const n=el('div',undefined,'cf-kpis');for(const [title,value,note] of items){const d=el('div');d.append(el('small',title),el('strong',value),p(note||''));n.append(d)}return n}
export function facts(items){const n=el('dl',undefined,'cf-facts');for(const [label,value] of items){const d=el('div');d.append(el('dt',label),el('dd',value===undefined||value===null||value===''?'—':value));n.append(d)}return n}
export function table(headers,rows,{kind=null,action=null,selected=''}={}){
 const wrap=el('div',undefined,'cf-table-wrap'),t=el('table'),head=el('thead'),tr=el('tr'),body=el('tbody');
 for(const h of headers){const th=el('th',h);th.scope='col';tr.append(th)}head.append(tr);t.append(head);
 for(const row of rows){const r=el('tr');if(row.id){r.dataset.recordId=row.id;if(kind)r.dataset.recordKind=typeof kind==='function'?kind(row):kind;r.dataset.active=String(row.id===selected)}
  for(const [i,v] of row.cells.entries()){const td=el('td');td.dataset.label=headers[i];if(i===0&&action)td.append(btn(v,()=>action(row.id),'cf-row'));else if(v instanceof Node)td.append(v);else td.textContent=v??'—';r.append(td)}body.append(r)
 }t.append(body);wrap.append(t);return wrap
}
export function selectOptions(select,rows,{empty='All',value=select.value}={}){
 select.replaceChildren(...(empty!==null?[new Option(empty,'')]:[]),...rows.map(x=>new Option(Array.isArray(x)?x[1]:x,Array.isArray(x)?x[0]:x)));
 if([...select.options].some(o=>o.value===String(value??'')))select.value=String(value??'')
}
export function form(fields,values,onSubmit,{label='Review changes',cancel,recorded=true}={}){
 const f=el('form',undefined,'cf-form');
 for(const field of fields){const [key,title,type='text',config={}]=field,lab=el('label',title,config.wide?'cf-wide':'');let input;
  if(type==='select'){input=el('select');selectOptions(input,config.options||[],{empty:config.empty??'Choose…',value:values[key]});if(values[key]&&!Array.from(input.options).some(o=>o.value===String(values[key]))){input.add(new Option(String(values[key]),String(values[key])));input.value=String(values[key])}}
  else if(type==='textarea'){input=el('textarea');input.value=values[key]??''}
  else{input=el('input');input.type=type;if(type==='checkbox'){input.checked=!!values[key];lab.classList.add('cf-check','cf-wide')}else input.value=values[key]??'';if(type==='number'){input.step=config.step||'.01';if(config.min!==undefined)input.min=config.min}}
  input.name=key;input.required=!!config.required;if(config.placeholder)input.placeholder=config.placeholder;if(config.readonly)input.readOnly=true;lab.append(input);f.append(lab)
 }
 if(recorded){const lab=el('label','Recorded by (change log)','cf-wide'),i=el('input');i.name='recordedBy';i.value=me();i.required=true;i.maxLength=80;lab.append(i);f.append(lab)}
 const actions=el('div',undefined,'cf-actions cf-wide'),submit=el('button',label,'comm-primary');submit.type='submit';if(cancel)actions.append(btn('Cancel',cancel));actions.append(submit);f.append(actions);
 f.onsubmit=e=>{e.preventDefault();const d={...Object.fromEntries(new FormData(f))};for(const i of f.querySelectorAll('[type=checkbox]'))d[i.name]=i.checked;onSubmit(d)};
 return f
}
export async function snapshot(kinds){
 await S.idle();if(!(await S.query('select 1 from records limit 1')).length){const {seedRows,past}=await import('../demo/demo.js');const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
 const keep=[...new Set(['projects','orgs','wbs',...kinds])],rows=await S.query(`select kind,id,pos,case when kind='wbs' then json_object('id',id,'name',data->>'name','project',data->>'project','type',data->>'type') else data end data,(select coalesce(max(n),0) from changes) revision from records where kind in (select value from json_each(?)) order by kind,pos,id`,[JSON.stringify(keep)]);
 const all=rows.map(r=>({kind:r.kind,id:r.id,pos:r.pos,r:JSON.parse(r.data)})),db={};for(const x of all)(db[x.kind]??=[]).push(x.r);return {all,db,revision:Number(rows[0]?.revision||0)}
}
export function puts(snapshot,changes){
 const positions=new Map();return changes.map(([kind,r])=>{const row=snapshot.all.find(x=>x.kind===kind&&x.id===r.id);let pos=row?.pos;
  if(pos===undefined){if(!positions.has(kind))positions.set(kind,Math.max(-1,...snapshot.all.filter(x=>x.kind===kind).map(x=>x.pos)));pos=positions.get(kind)+1;positions.set(kind,pos)}
  return [kind,r.id,r,pos]
 })
}
export function preview(root,snap,changes,recorder,commit,onError){
 if(!String(recorder||'').trim())throw Error('Enter the person recording this change.');
 const n=section('Review staged changes');n.classList.add('cf-review');
 for(const [kind,r] of changes){const previous=snap.all.find(x=>x.kind===kind&&x.id===r.id)?.r||{},h=el('h4',kind+' · '+name(r));n.append(h);const list=el('ul');
  const display=v=>v===undefined?'—':typeof v==='object'?JSON.stringify(v):String(v);
  for(const k of new Set([...Object.keys(previous),...Object.keys(r)]))if(JSON.stringify(previous[k])!==JSON.stringify(r[k])){const li=el('li',k+': '+display(previous[k])+' → '+display(r[k]));list.append(li)}
  if(!list.children.length)list.append(el('li','No field difference'));n.append(list)
 }
 n.append(p('This is a local, attributed project-record transaction. No payment, legal authority, external communication or execution release is performed.'));
 const save=btn('Save reviewed transaction',async()=>{save.disabled=true;try{await commit(changes,recorder)}catch(e){save.disabled=false;onError(e)}} ,'comm-primary');
 n.append(save);root.replaceChildren(n);n.scrollIntoView({block:'nearest'})
}
export const write=async(snap,changes,who)=>{const q=puts(snap,changes),n=await S.guardedWrite(q,snap.revision,String(who||'').trim());if(n!==q.length)throw Error('The store did not confirm all reviewed records.');return n};
export const heard=S.heard;
