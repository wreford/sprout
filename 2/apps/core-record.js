import * as S from '../host/store.js';
import {me} from '../../engine/trust.js';
import {activeWorkspace,HARBOUR} from '../host/project-workspace.js';
import {ownerURL,ownerOf} from '../host/core-directory.js';
import {editable,validate,changed as activityChanged} from './schedule-studio-model.js';
import {appendLink,removeLink,splitLinks,externalURL,recordHref,resolveLinkTargets,fieldType,readValue,changes,checkedDraft,editField,protectedFields} from './core-record-model.js';
const $=id=>document.getElementById(id), p=new URLSearchParams(location.search), kind=p.get('kind')||'', id=p.get('id')||p.get('show')||'';
const make=(tag,t,cls)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e};
const btn=(label,fn,cls)=>{const b=make('button',label,cls);b.type='button';b.onclick=fn;return b};
const anchor=(href,label)=>{const a=make('a',label);a.href=href;return a};
const json=v=>JSON.stringify(v,null,2);
const visible=(v,n=800)=>{const s=typeof v==='string'?v:json(v);return s?.length>n?s.slice(0,n)+' … ('+s.length.toLocaleString('en-CA')+' characters; Edit for full value)':s??'Not present'};
const textValue=v=>typeof v==='string'?v:json(v);
const state={base:null,draft:null,revision:null,pos:null,stale:false,busy:false,editing:null,linkGeneration:0,searchGeneration:0,reviewed:null,diffs:[],linkCache:null};
const workspace=activeWorkspace();
const locked=kind==='meta'||kind==='schedule-baselines';
const msg=(t,err=false)=>{$('status').textContent=t;$('status').classList.toggle('error',err)};
const dirty=()=>state.base?state.diffs:[];
const canEdit=()=>!!state.base&&!locked&&!state.stale&&!state.busy&&S.lasting;
function controls(){
 $('review').disabled=!canEdit()||!dirty().length;$('add-field').disabled=!canEdit();$('raw').disabled=!canEdit();$('link-form').querySelector('button').disabled=!canEdit();$('link-input').disabled=!canEdit();
 $('reload').disabled=state.busy;$('save').disabled=!canEdit();
}
function setDraft(next){if(!canEdit())throw Error('Reload current source before editing.');checkedDraft(state.base,next);state.draft=next;state.diffs=changes(state.base,next);state.reviewed=null;render();msg(dirty().length+' field change'+(dirty().length===1?'':'s')+' staged. Nothing saved.')}
function renderFields(){
 const q=$('find-field').value.trim().toLowerCase(),changed=new Map(dirty().map(c=>[c.field,c]));
 const keys=[...new Set([...Object.keys(state.draft),...Object.keys(state.base)])].sort((a,b)=>a==='id'?-1:b==='id'?1:a.localeCompare(b)).filter(k=>k.toLowerCase().includes(q));
 $('field-count').textContent=keys.length+' shown · '+dirty().length+' changed';
 const dl=make('dl');
 for(const key of keys){
  const has=Object.hasOwn(state.draft,key),v=has?state.draft[key]:state.base[key],change=changed.get(key),row=make('div',undefined,'cr-field'+(change?' changed':'')+(!has?' removed':''));
  const name=make('dt',key);name.append(make('small',fieldType(v)+(protectedFields.has(key)?' · protected':change?' · '+change.op:'')));const value=make('dd',visible(v),'cr-field-value');if(typeof v==='string'&&externalURL(v)){const a=anchor(externalURL(v),visible(v));a.rel='noopener noreferrer';a.target='_blank';value.replaceChildren(a)}
  const actions=make('dd');const b=btn(!has?'Restore':'Edit',()=>{if(!has)setDraft(editField(state.draft,key,state.base[key]));else fieldDialog(key)},'cr-field-action');b.disabled=!canEdit()||protectedFields.has(key);actions.append(b);row.append(name,value,actions);dl.append(row);
 }
 $('fields').replaceChildren(dl);
}
async function renderLinks(){
 const n=++state.linkGeneration,ls=splitLinks(state.draft.links),list=$('links');list.replaceChildren();
 let lookup;const key=JSON.stringify(ls);
 try{if(state.linkCache?.key!==key)state.linkCache={key,promise:resolveLinkTargets(S.query,ls)};
 lookup=await state.linkCache.promise}catch(e){if(n===state.linkGeneration){state.linkCache=null;list.append(make('li','Link lookup unavailable: '+e.message))}return}
 if(n!==state.linkGeneration)return;
 for(const l of ls){const li=make('li'),u=externalURL(l),target=lookup.get(l);let a;if(u){a=anchor(u,l);a.rel='noopener noreferrer';a.target='_blank'}else if(target)a=anchor(recordHref(target.kind,target.id,workspace),target.title+' · '+target.kind);else a=make('span',l+' · '+(lookup.has(l)?'ambiguous ID':'unresolved record'));
  const b=btn('Remove',()=>setDraft(removeLink(state.draft,l)));b.disabled=!canEdit();li.append(a,b);list.append(li)}
 if(!ls.length)list.append(make('li','No explicit links.'));
}
function render(){renderFields();controls();renderLinks();}
function fieldDialog(key=null){
 if(!canEdit())return;state.editing=key;
 const d=$('field-dialog');$('field-dialog-title').textContent=key===null?'Add a field':'Edit '+key;
 $('key').value=key??'';$('key').readOnly=key!==null;$('type').value=key===null?'string':fieldType(state.draft[key]);
 $('value').value=key===null?'':textValue(state.draft[key]);$('value').readOnly=$('type').value==='null';$('field-error').textContent='';
 const old=d.querySelector('#field-remove');if(old)old.remove();
 if(key!==null){const b=btn('Remove field',()=>{try{setDraft(editField(state.draft,key,undefined,true));d.close()}catch(e){$('field-error').textContent=e.message}});b.id='field-remove';d.querySelector('.cr-row').prepend(b)}
 d.showModal();(key===null?$('key'):$('value')).focus();
}
$('type').onchange=()=>{if($('type').value==='null')$('value').value='null';$('value').readOnly=$('type').value==='null'};
$('field-apply').onclick=()=>{try{
 const key=state.editing===null?$('key').value.trim():state.editing;if(state.editing===null&&Object.hasOwn(state.draft,key))throw Error('That field exists; use its Edit button.');
 const value=readValue($('type').value,$('value').value);setDraft(editField(state.draft,key,value));$('field-dialog').close()
 }catch(e){$('field-error').textContent=e.message}};
$('add-field').onclick=()=>{$('value').readOnly=false;fieldDialog()};
$('raw').onclick=()=>{$('raw-error').textContent='';$('raw-value').value=json(state.draft);$('raw-dialog').showModal()};
$('raw-apply').onclick=()=>{try{const d=JSON.parse($('raw-value').value);setDraft(d);$('raw-dialog').close()}catch(e){$('raw-error').textContent=e.message}};
$('find-field').oninput=()=>state.base&&renderFields();
async function addLink(value){
 const s=String(value).trim();if(!s)return;
 if(!externalURL(s)){const rows=await S.query("select kind,id from records where id=? and kind<>'meta'",[s]);if(rows.length!==1)throw Error(rows.length?'That ID is ambiguous.':'No such record.');}
 if(!canEdit())throw Error('Reload current source before changing links.');
 setDraft(appendLink(state.draft,s));$('link-input').value='';$('link-results').replaceChildren();state.searchGeneration++;
}
$('link-form').onsubmit=async e=>{e.preventDefault();try{await addLink($('link-input').value)}catch(err){msg(err.message,true)}};
let timer;
$('link-input').oninput=()=>{clearTimeout(timer);const request=++state.searchGeneration,q=$('link-input').value.trim();$('link-results').replaceChildren();if(q.length<2||externalURL(q))return;timer=setTimeout(async()=>{
 try{const rows=await S.search(q,{limit:8});if(request!==state.searchGeneration)return;const ul=make('ul');for(const r of rows.filter(r=>r.id!==id&&r.kind!=='meta')){const li=make('li');li.append(make('span',(r.title||r.id)+' · '+r.kind),btn('Link',()=>addLink(r.id).catch(e=>msg(e.message,true))));ul.append(li)}$('link-results').replaceChildren(ul)}
 catch(e){if(request===state.searchGeneration)$('link-results').textContent='Search unavailable';}
 },180)};
async function openRecord(){
 state.busy=true;state.stale=false;state.linkCache=null;state.linkGeneration++;state.searchGeneration++;clearTimeout(timer);
 $('link-results').replaceChildren();$('link-input').value='';$('work').hidden=true;controls();msg('Opening record…');
 try{
  if(!kind||!id||kind==='meta')throw Error('Choose a project record from CORE.');
  await S.idle();const n=await S.query('select count(*) n from records');if(!Number(n[0]?.n)){if(workspace===HARBOUR){const {seedRows,past}=await import('../demo/demo.js');const rows=seedRows({});await S.seed(rows,past(rows))}else await S.seed([],[]);await S.idle()}
  const rows=await S.query('select data,pos,(select coalesce(max(n),0) from changes) revision from records where kind=? and id=?',[kind,id]);
  if(rows.length!==1)throw Error('Record not found.');
  const row=rows[0],r=JSON.parse(row.data);if(r.id!==id)throw Error('Record identity does not match its stored key.');
  state.base=r;state.draft=structuredClone(r);state.diffs=[];state.pos=row.pos;state.revision=Number(row.revision);state.reviewed=null;
  const context=new URL(location.href);context.searchParams.set('workspace',workspace);context.searchParams.set('project',r.project||'@shared');window.history.replaceState(null,'',context);
  $('title').textContent=r.title||r.name||r.summary||r.id;$('identity').textContent=kind+' · '+id+' · '+(r.project||'Shared');
  const returnURL='atlas.html?'+new URLSearchParams({project:r.project||'@shared',workspace})+'#rec='+encodeURIComponent(kind)+'/'+encodeURIComponent(id);
  $('record-nav').replaceChildren(anchor(returnURL,'Record & relationships'));const owner=ownerURL(kind,id,r.project||'@shared');if(owner){const url=new URL(owner,location.href);url.searchParams.set('workspace',workspace);$('record-nav').append(anchor(url.href,ownerOf(kind)?.label||'Owning workspace'))}
  const history=await S.query('select n,at,who from changes where kind=? and id=? order by n desc limit 20',[kind,id]);const ul=make('ul');for(const h of history){const d=Number(h.at);ul.append(make('li',(Number.isFinite(d)?new Date(d).toLocaleString('en-CA'):String(h.at||''))+' · '+(h.who||'Unnamed')+' · #'+h.n))}$('history').replaceChildren(ul);
  $('work').hidden=false;
  msg(locked?'Immutable baseline: manage it in PATH Baselines.':!S.lasting?'Read-only: persistent SQLite is unavailable.':'Stored record loaded. Edits stay in your draft until reviewed.');
  return true;
 }catch(e){msg('Cannot open record: '+e.message,true);$('work').hidden=true;state.base=null;return false}
 finally{state.busy=false;if(state.base)render();else controls()}
}
$('reload').onclick=()=>{if(!dirty().length||confirm('Discard the current draft and reload?'))openRecord()};
function drawReview(){
 const root=$('diff');root.replaceChildren();for(const c of dirty()){
 const d=make('div',undefined,'cr-diff');d.append(make('p',c.field+' · '+c.op));if(c.op!=='add')d.append(make('p','Before','cr-muted'),make('pre',visible(c.before,16000)));if(c.op!=='remove')d.append(make('p','After','cr-muted'),make('pre',visible(c.after,16000)));root.append(d)}
 $('who').value=me();$('review-error').textContent='';state.reviewed=structuredClone(state.draft);$('review-dialog').showModal();
}
$('review').onclick=()=>{try{checkedDraft(state.base,state.draft);if(dirty().length)drawReview()}catch(e){msg(e.message,true)}};
async function validateDomain(draft){
 // The universal editor exposes underlying data; do not create invalid schedule
 // logic or silently change the record's identity. Domain operations still own
 // more detailed previews, approval criteria, and baseline semantics.
 if(kind==='activities'){
 const base=state.base,d=editable(draft);if(activityChanged(base,d)){
 const rows=await S.query("select data from records where kind='activities' and coalesce(json_extract(data,'$.project'),'')=? order by pos",[base.project||'']);const rs=rows.map(x=>JSON.parse(x.data));const v=validate(rs,new Map([[id,d]]));if(v.errors.length)throw Error(v.errors.join(' '));
 }}
 if(draft.project!==state.base.project&&draft.project){const rs=await S.query("select 1 from records where kind='projects' and id=?",[draft.project]);if(!rs.length)throw Error('Choose an existing project ID.')}
 if(kind==='risks'){
  for(const key of ['p','i'])if(draft[key]!==state.base[key]&&(!Number.isInteger(draft[key])||draft[key]<1||draft[key]>5))throw Error(key+' requires a numeric integer from 1 to 5.');
  for(const key of ['cost','days'])if(draft[key]!==state.base[key]&&draft[key]!==''&&draft[key]!==null&&draft[key]!==undefined&&(typeof draft[key]!=='number'||!Number.isFinite(draft[key])||draft[key]<0))throw Error(key+' requires a nonnegative number or an empty value.');
 }
 if(changes(state.base,draft).some(c=>c.field==='links'&&c.op!=='remove')&&typeof draft.links!=='string'&&!(Array.isArray(draft.links)&&draft.links.every(x=>typeof x==='string')))throw Error('Links must be text or an array of text addresses.');
 // A newly added explicit reference must resolve (or be an HTTPS bookmark).
 const before=new Set(splitLinks(state.base.links)),added=splitLinks(draft.links).filter(link=>!before.has(link)&&!externalURL(link));
 if(added.includes(id))throw Error('A record cannot link to itself.');
 const resolved=await resolveLinkTargets(S.query,added);
 for(const link of added)if(!resolved.get(link))throw Error('Missing or ambiguous record link: '+link);
}
$('save').onclick=async()=>{
 if(!canEdit()||!state.reviewed)return;
 const who=$('who').value.trim();if(!who){$('review-error').textContent='Enter the reviewer name.';return}
 state.busy=true;controls();$('review-error').textContent='Saving reviewed fields…';
 try{
  const draft=checkedDraft(state.base,state.reviewed);await validateDomain(draft);
  const count=await S.guardedWrite([[kind,id,draft,state.pos]],state.revision,who);if(count!==1)throw Error('Unexpected saved record count.');
  const check=await S.query('select data from records where kind=? and id=?',[kind,id]);if(check.length!==1||changes(draft,JSON.parse(check[0].data)).length)throw Error('Saved record changed before readback. Reload to inspect.');
  $('review-dialog').close();if(await openRecord())msg('Saved and verified. TRACE history contains the change.');else msg('Saved and verified, but reload could not open the record. Refresh the page.',true);
 }catch(e){$('review-error').textContent=e.message;state.stale=/changed since preview|revision|readback/i.test(e.message);msg('Save not confirmed: '+e.message,true)}
 finally{state.busy=false;if(state.base)render();else controls()}
};
S.heard(()=>{if(!state.base)return;if(dirty().length||state.busy){state.stale=true;controls();msg('Project records changed in another tab. Reload before saving.',true);if($('review-dialog').open)$('review-error').textContent='Source changed. Go back and reload.'}else openRecord()});
addEventListener('beforeunload',event=>{if(dirty().length&&!state.busy){event.preventDefault();event.returnValue=''}});
openRecord();
