import {MODS,makeMod,CHECKS,MAX_SOURCE} from './mods.js?v=31-sprout-studio-20261227';
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function openProgramming({dialog,base,active,branchCount,apply}){
 let draft=active,name='Custom rules',validated=null,tab='source',busy=false,worker=null,seq=0,closed=false;
 const markup='<div class="ide"><header><div><h2>Sprout Studio</h2><p>Mod your civilization. Every applied ruleset starts a separate timeline.</p></div><span class="ide-chip">.sp</span></header><div class="ide-tabs" role="tablist">'+[['source','Source'],['mods','Premade mods'],['console','Console']].map(([k,label])=>'<button role="tab" data-ide-tab="'+k+'">'+label+'</button>').join('')+'</div><section id="ide-pane"></section><div class="ide-status" id="ide-status" role="status">No changes to your campaign.</div><div class="ide-actions"><button id="ide-validate">Validate</button><button id="ide-apply" class="primary" disabled>Fork &amp; play</button></div><small class="ide-note">'+branchCount+'/8 timelines · Local files only · Rules run in the actual Sprout engine</small></div>';
 dialog(markup);const dlg=document.getElementById('dialog');dlg.classList.add('programming-workspace');
 const $=id=>document.getElementById(id),pane=$('ide-pane');
 function status(text,bad=false){const el=$('ide-status');if(el){el.textContent=text;el.classList.toggle('warning',bad)}}
 function enable(){const a=$('ide-apply'),v=$('ide-validate');if(a)a.disabled=busy||validated!==draft||branchCount>=8;if(v)v.disabled=busy}
 function stop(){closed=true;seq++;worker?.terminate();worker=null;dlg.classList.remove('programming-workspace')}
 dlg.addEventListener('close',stop,{once:true});
 function changed(){validated=null;seq++;worker?.terminate();worker=null;busy=false;enable();status('Draft changed. Validate before playing.')}
 function setDraft(s,label){draft=s;name=label;changed();show('source')}
 function exportFile(){const url=URL.createObjectURL(new Blob([draft],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=(name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'chrono-rules')+'.sp';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
 function show(which){
  tab=which;for(const b of dlg.querySelectorAll('[data-ide-tab]')){b.setAttribute('aria-selected',String(b.dataset.ideTab===tab));b.classList.toggle('active',b.dataset.ideTab===tab)}
  if(tab==='source'){
   pane.innerHTML='<div class="ide-tools"><button id="ide-import">Import .sp</button><button id="ide-export">Export .sp</button><button id="ide-base">Original</button><button id="ide-active">Active</button><input id="ide-file" type="file" accept=".sp,text/plain" hidden></div><div class="ide-filename">'+esc(name)+' · <span id="ide-count"></span></div><div class="ide-editor"><pre id="ide-lines" aria-hidden="true"></pre><textarea id="ide-source" spellcheck="false" autocapitalize="off" autocorrect="off" wrap="off" aria-label="Sprout source code"></textarea></div>';
   const t=$('ide-source'),lines=$('ide-lines');t.value=draft;
   const refresh=()=>{const n=t.value.split('\n').length;lines.textContent=Array.from({length:n},(_,i)=>i+1).join('\n');lines.scrollTop=t.scrollTop;$('ide-count').textContent=n+' lines';};
   t.oninput=()=>{draft=t.value;name='Custom rules';changed();refresh()};t.onscroll=()=>{lines.scrollTop=t.scrollTop};t.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}if(e.key==='Tab'){e.preventDefault();t.setRangeText('  ',t.selectionStart,t.selectionEnd,'end');t.oninput()}};refresh();
   $('ide-import').onclick=()=>$('ide-file').click();$('ide-file').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>MAX_SOURCE){status('File is larger than 256 KiB.',true);return}try{const text=await f.text();if(!closed)setDraft(text,f.name.replace(/\.sp$/i,''))}catch(err){status(err.message,true)}};
   $('ide-export').onclick=exportFile;$('ide-base').onclick=()=>setDraft(base,'Original rules');$('ide-active').onclick=()=>setDraft(active,'Active rules');
  }else if(tab==='mods'){
   pane.innerHTML='<p class="ide-hint">Each pack changes real game rules, not just a label. Loading a pack replaces the editor draft, never your saved campaign.</p>'+MODS.map(m=>'<button class="ide-mod" data-mod="'+m.id+'"><strong>'+esc(m.name)+'</strong><small>'+esc(m.desc)+'</small><span>Load into editor ›</span></button>').join('');
   for(const b of pane.querySelectorAll('[data-mod]'))b.onclick=()=>{const m=MODS.find(m=>m.id===b.dataset.mod);try{setDraft(makeMod(base,m.id),m.name)}catch(err){status(err.message,true)}};
  }else{
   pane.innerHTML='<p class="ide-hint">Call a Sprout rule with a JSON value or tuple. Runs in an isolated worker, with a time limit.</p><label>Rule <select id="ide-word">'+CHECKS.map(([w])=>'<option>'+esc(w)+'</option>').join('')+'</select></label><label>Input (JSON)<textarea id="ide-input" rows="3" spellcheck="false"></textarea></label><button id="ide-run">Run message</button><pre id="ide-output" class="ide-output" aria-live="polite">Ready.</pre>';
   const word=$('ide-word');const choose=()=>$('ide-input').value=JSON.stringify(CHECKS.find(([x])=>x===word.value)?.[1]);word.onchange=choose;choose();$('ide-run').onclick=()=>{try{run(word.value,JSON.parse($('ide-input').value))}catch(e){status('Invalid JSON: '+e.message,true)}};
  }
  enable();
 }
 function run(word,input){
  if(busy||closed)return;
  const ticket=++seq,src=draft;busy=true;worker?.terminate();enable();status('Compiling and checking 26 actual rule contracts…');
  const finish=(data)=>{if(ticket!==seq||closed)return;clearTimeout(timer);worker?.terminate();worker=null;busy=false;if(data.ok&&src===draft){validated=src;status('Validated '+data.results.length+' rule contracts. '+(branchCount>=8?'Eight timelines already exist.':'Ready to fork a new timeline.'));const output=$('ide-output');if(output)output.textContent=word?JSON.stringify(data.value,null,2):data.results.map(r=>r.word+' → '+JSON.stringify(r.value)).join('\n')}else{validated=null;status('Rejected: '+(data.error||'Draft changed'),true)}enable()};
  const timer=setTimeout(()=>finish({ok:false,error:'Rule execution exceeded 8 seconds.'}),8000);
  try{worker=new Worker(new URL('./programming-worker.js?v=31-sprout-studio-20261227',import.meta.url),{type:'module'});worker.onmessage=e=>finish(e.data);worker.onerror=e=>finish({ok:false,error:e.message||'Compiler worker failed'});worker.postMessage({source:src,word,input})}catch(e){finish({ok:false,error:e.message})}
 }
 for(const b of dlg.querySelectorAll('[data-ide-tab]'))b.onclick=()=>show(b.dataset.ideTab);
 $('ide-validate').onclick=()=>run();$('ide-apply').onclick=()=>{if(validated!==draft||busy)return;try{apply(draft,name);dlg.close()}catch(err){status(err.message,true)}};
 show('source');
}
